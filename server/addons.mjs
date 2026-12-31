import {addons} from './config.mjs'
const cache=new Map()
export async function json(url,timeout=6000){
  const response=await fetch(url,{signal:AbortSignal.timeout(timeout),redirect:'error'})
  if(!response.ok) throw Error('Upstream unavailable')
  const reader=response.body.getReader()
  const chunks=[]
  let bytes=0
  try{
    for(;;){
      const {done,value}=await reader.read()
      if(done)break
      bytes+=value.length
      if(bytes>6_000_000)throw Error('Upstream response too large')
      chunks.push(value)
    }
  }finally{await reader.cancel().catch(()=>{})}
  return JSON.parse(Buffer.concat(chunks).toString())
}
export function manifest(addon){
  const old=cache.get(addon.name)
  if(old && old.expires>Date.now())return old.value
  const url=new URL(addon.manifest)
  if(url.protocol!=='https:' || url.username || url.password || !url.pathname.endsWith('/manifest.json')) throw Error('Invalid manifest')
  const value=json(url,addon.timeout).catch(e=>{cache.delete(addon.name);throw e})
  cache.set(addon.name,{value,expires:Date.now()+300000})
  return value
}
export function resource(addon,kind,type,id,extra=''){
  const segment=[kind,type,id].map(encodeURIComponent).join('/')
  return json(new URL(segment+(extra?'/'+extra:'')+'.json',addon.manifest),addon.timeout)
}
export async function each(fn){return (await Promise.allSettled(addons.map(a=>Promise.resolve().then(()=>fn(a))))).flatMap(r=>r.status==='fulfilled'?[r.value]:[])}
export function distinct(list,key){
  const seen=new Set()
  return list.filter(item=>{const keys=[key(item)].flat().filter(Boolean);if(keys.some(k=>seen.has(k)))return false;keys.forEach(k=>seen.add(k));return true})
}
export function cleanStream(stream,addon,language){
  const label=[stream.name,stream.title,stream.description,stream.behaviorHints?.filename].filter(Boolean).join(' ')
  const quality=Number(label.match(/\b(2160|1080|720|480)p?\b/i)?.[1]||(/\b4k\b/i.test(label)?2160:0))
  const languages=['English','Hindi','Urdu','Dual Audio','Multi Audio'].filter(x=>new RegExp('\\b'+x.replace(' ','[- .]')+'\\b','i').test(label))
  const url=typeof stream.url==='string'&&/^https?:\/\//i.test(stream.url)?stream.url:null
  const hash=/^[a-f0-9]{40}$/i.test(stream.infoHash??'')?stream.infoHash.toLowerCase():null
  if(!url&&!hash)return null
  // Never return download/provider authentication headers to the browser.
  if(url&&/cookie|authorization|api[-_]key/i.test(Object.keys(stream.behaviorHints?.proxyHeaders?.request||{}).join(' ')))return null
  return {name:addon.name,title:label,quality,languages,url,infoHash:hash,
    fileIdx:stream.fileIdx,availability:url?1:0,seeders:Number(label.match(/(?:👤|seeders?[: ]+)\s*(\d+)/i)?.[1]||0),
    preferred:languages.some(x=>x.toLowerCase()===language),priority:addon.priority,
    behaviorHints:{filename:stream.behaviorHints?.filename},externalUrl:null}
}
