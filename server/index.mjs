import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {resolve,sep} from 'node:path'
import {each,manifest,resource,distinct,cleanStream} from './addons.mjs'
import * as tmdb from './tmdb.mjs'

function supports(m,kind,type,id){
  return m.resources?.some(r=>{
    if(typeof r==='string')return r===kind&&(!m.types||m.types.includes(type))&&(!m.idPrefixes||m.idPrefixes.some(p=>id.startsWith(p)))
    return r.name===kind&&(!(r.types||m.types)||(r.types||m.types).includes(type))&&(!(r.idPrefixes||m.idPrefixes)||(r.idPrefixes||m.idPrefixes).some(p=>id.startsWith(p)))
  })
}
const listKey=x=>[x.imdb_id||x.imdbId||(/^tt\d+$/.test(x.id)?x.id:null),x.tmdbId&&'tmdb:'+x.tmdbId,x.type+':'+String(x.name).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ') +':'+(x.year||x.releaseInfo||'')]
const root=fileURLToPath(new URL('../assets/',import.meta.url))
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml'}
const catalogCache=new Map()
const streamLookups=new Map()
const imdbLookups=new Map()
function sharedLookup(cache,key,load,ttl){
  const prior=cache.get(key)
  if(prior&&prior.until>Date.now())return prior.value
  if(cache.size>=256)cache.delete(cache.keys().next().value)
  const entry={until:Date.now()+30000}
  entry.value=Promise.resolve().then(load).then(value=>{
    if(value?.length)entry.until=Date.now()+ttl
    else if(cache.get(key)===entry)cache.delete(key)
    return value
  }).catch(error=>{
    if(cache.get(key)===entry)cache.delete(key)
    throw error
  })
  cache.set(key,entry)
  return entry.value
}
async function catalog(type,section){
  const group=await each(async a=>{
    if(section==='asian'?a.name!=='asian':!['platform','cinemeta'].includes(a.name))return []
    const m=await manifest(a)
    const entries=(m.catalogs||[]).filter(c=>c.type===type&&!c.extra?.some(e=>e.isRequired)).slice(0,16)
    const rows=await Promise.allSettled(entries.map(async c=>({
      name:c.name||c.id,items:((await resource(a,'catalog',type,c.id)).metas||[]).slice(0,40)
        .filter(x=>x.name&&x.id&&!x.adult).map(x=>({
          id:x.id,imdb_id:x.imdb_id,tmdbId:x.tmdbId,name:x.name,type:x.type||type,
          poster:x.poster,background:x.background,description:x.description,
          year:x.year||x.releaseInfo,imdbRating:x.imdbRating,genre:x.genre
        }))
    })))
    return rows.flatMap(r=>r.status==='fulfilled'?[r.value]:[])
  })
  const rows=group.flat()
  const metas=distinct(rows.flatMap(r=>r.items),listKey)
  return {rows,metas}
}
async function api(url){
  const [, , action,type,id]=url.pathname.split('/').map(decodeURIComponent)
  if(action==='search'){
    const q=(url.searchParams.get('q')||'').trim().slice(0,120)
    if(!q)return {metas:[]}
    const local=[...catalogCache.values()].flatMap(x=>x.data.metas).filter(x=>x.name.toLowerCase().includes(q.toLowerCase()))
    const preferred=await tmdb.search(q).catch(()=>[])
    if(preferred.length)return {metas:distinct([...preferred,...local],listKey)}
    const fallback=await each(async a=>{
      if(a.name!=='cinemeta')return []
      const m=await manifest(a)
      const searchable=(m.catalogs||[]).filter(c=>c.extra?.some(e=>e.name==='search')).slice(0,4)
      const out=await Promise.allSettled(searchable.map(async c=>((await resource(a,'catalog',c.type,c.id,'search='+encodeURIComponent(q))).metas||[])
        .filter(x=>x.name&&x.id&&!x.adult).map(x=>({id:x.id,type:x.type||c.type,name:x.name,poster:x.poster,
          background:x.background,description:x.description,year:x.year||x.releaseInfo,imdbRating:x.imdbRating}))))
      return out.flatMap(r=>r.status==='fulfilled'?r.value:[])
    })
    return {metas:distinct([...local,...fallback.flat()],listKey)}
  }
  if(!['movie','series'].includes(type))throw Error('Invalid media type')
  if(action==='catalog'){
    const section=url.searchParams.get('section')==='asian'?'asian':'main',key=section+type
    const cached=catalogCache.get(key)
    if(cached&&cached.until>Date.now())return cached.data
    const data=await catalog(type,section)
    if(data.metas.length)catalogCache.set(key,{data,until:Date.now()+120000})
    return data.metas.length?data:cached?.data||data
  }
  if(!id || !/^[\w:.-]{1,180}$/.test(id))throw Error('Invalid title')
  if(action==='meta'){
    const [preferred,results]=await Promise.all([
      tmdb.meta(type,id).catch(()=>null),
      each(async a=>supports(await manifest(a),'meta',type,id)?(await resource(a,'meta',type,id)).meta:null)
    ])
    const fallback=results.find(x=>x&&!x.adult)
    return {meta:preferred?{...fallback,...Object.fromEntries(Object.entries(preferred).filter(([,v])=>v!=null&&v!==''&&(!Array.isArray(v)||v.length)))}:fallback||null}
  }
  if(action==='stream'){
    let streamId=id
    if(id.startsWith('tmdb:')){
      const [,base,...episode]=id.split(':')
      const imdbId=await sharedLookup(imdbLookups,type+':'+base,()=>tmdb.imdbId(type,base),600000).catch(()=>null)
      if(!imdbId)return {streams:[]}
      streamId=[imdbId,...episode].join(':')
    }
    const lang=(url.searchParams.get('lang')||'english').toLowerCase()
    const streams=await sharedLookup(streamLookups,type+':'+streamId+':'+lang,async()=>{
      // Config separates discovery sources from stream sources. Query the stream
      // route directly so a cold manifest request cannot double startup time.
      const batches=await each(async a=>{
        if(a.role==='catalog')return []
        const data=await resource(a,'stream',type,streamId,'',4800)
        return (data.streams||[]).slice(0,150).map(s=>cleanStream(s,a,lang)).filter(Boolean)
      })
      const items=batches.flat().sort((a,b)=>b.availability-a.availability||
      (!a.availability?b.seeders-a.seeders:0)||b.audioCount-a.audioCount||
      Number(b.preferred)-Number(a.preferred)||b.quality-a.quality||a.priority-b.priority)
      return distinct(items,s=>[s.url,s.infoHash&&s.infoHash+':'+(s.fileIdx??'')]).slice(0,80)
    },20000)
    return {streams}
  }
  throw Error('Unknown endpoint')
}
export async function handle(req,res){
  if(req.method!=='GET'){res.writeHead(405).end();return}
  try{
    const url=new URL(req.url,'http://localhost')
    if(url.pathname.startsWith('/api/')){
      const data=await api(url)
      const headers={'Content-Type':'application/json','Cache-Control':'no-store'}
      if(/^\/api\/catalog\/(movie|series)$/.test(url.pathname) &&
          url.searchParams.get('section')!=='asian' && data.metas?.length)
        headers['Vercel-CDN-Cache-Control']='public, s-maxage=90, stale-while-revalidate=300'
      res.writeHead(200,headers).end(JSON.stringify(data))
      return
    }
    const path=resolve(root,url.pathname==='/'?'index.html':'.'+decodeURIComponent(url.pathname))
    const extension=path.slice(path.lastIndexOf('.'))
    if(!path.startsWith(resolve(root)+sep)||!types[extension]){res.writeHead(404).end();return}
    if(path===resolve(root,'providers.js')||path===resolve(root,'manifests.js')){
      const body=path.endsWith('providers.js')?'const manifestUrls=[null,null]':
        'const bundledManifests=[{name:"Server sources",catalogs:[]},{name:"Personal source",catalogs:[]}]'
      res.writeHead(200,{'Content-Type':types['.js']}).end(body)
      return
    }
    const body=await readFile(path)
    res.writeHead(200,{'Content-Type':types[extension],'X-Content-Type-Options':'nosniff'}).end(body)
  }catch{
    res.writeHead(404,{'Content-Type':'application/json'}).end(JSON.stringify({error:'Resource unavailable'}))
  }
}
if (!process.env.VERCEL) {
  createServer(handle).listen(Number(process.env.PORT||4173),process.env.HOST||'127.0.0.1')
}
