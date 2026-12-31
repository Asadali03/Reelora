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
export function resource(addon,kind,type,id,extra='',timeout=addon.timeout){
  const segment=[kind,type,id].map(encodeURIComponent).join('/')
  return json(new URL(segment+(extra?'/'+extra:'')+'.json',addon.manifest),timeout)
}
export async function each(fn){return (await Promise.allSettled(addons.map(a=>Promise.resolve().then(()=>fn(a))))).flatMap(r=>r.status==='fulfilled'?[r.value]:[])}
export function distinct(list,key){
  const seen=new Set()
  return list.filter(item=>{const keys=[key(item)].flat().filter(Boolean);if(keys.some(k=>seen.has(k)))return false;keys.forEach(k=>seen.add(k));return true})
}
export function cleanStream(stream,addon,language){
  const label=[stream.name,stream.title,stream.description,stream.behaviorHints?.filename].filter(Boolean).join(' ')
  const quality=Number(label.match(/\b(2160|1080|720|480)p?\b/i)?.[1]||(/\b4k\b/i.test(label)?2160:0))
  const provided=stream.audioLanguages||stream.languages||stream.language||[]
  const audio=([provided].flat().join(' ')+' '+label.replace(/\b(?:subs?|subtitles?)\s*[:=-]?[^\n|]*/gi,'')).replace(/_/g,' ')
  const languages=Object.entries({
    English:'english|eng',Hindi:'hindi|hin',Urdu:'urdu|urd',Tamil:'tamil|tam',
    Telugu:'telugu|tel',Malayalam:'malayalam|mal',Kannada:'kannada|kan',
    Bengali:'bengali|bangla|ben',Punjabi:'punjabi|pan',Arabic:'arabic|ara',
    Spanish:'spanish|spa',French:'french|fra',Portuguese:'portuguese|por',
    German:'german|deu',Russian:'russian|rus',Japanese:'japanese|jpn',
    Korean:'korean|kor',Chinese:'chinese|mandarin|zho',Italian:'italian|ita'
  }).filter(([,aliases])=>new RegExp('\\b('+aliases+')\\b','i').test(audio)).map(([name])=>name)
  const explicit=audio.match(/\b(\d{1,2})\s*(?:audio tracks?|languages?)\b/i)
  const audioCount=Math.max(languages.length,Number(explicit?.[1]||0),
    /\bmulti[ .-]?(?:audio|lang(?:uage)?s?)\b/i.test(audio)?3:
    /\bdual[ .-]?audio\b/i.test(audio)?2:0)
  const url=typeof stream.url==='string'&&/^https:\/\//i.test(stream.url)?stream.url:null
  const hash=/^[a-f0-9]{40}$/i.test(stream.infoHash??'')?stream.infoHash.toLowerCase():null
  if(!url&&!hash)return null
  // Never return download/provider authentication headers to the browser.
  if(url&&/cookie|authorization|api[-_]key/i.test(Object.keys(stream.behaviorHints?.proxyHeaders?.request||{}).join(' ')))return null
  const requestHeaders={}
  for (const [name,value] of Object.entries(stream.behaviorHints?.proxyHeaders?.request||{})){
    const key=name.toLowerCase()
    if(['referer','origin','user-agent'].includes(key)&&typeof value==='string'&&!/[\r\n]/.test(value))
      requestHeaders[key]=value
  }
  return {name:addon.name,title:label,quality,languages,audioCount,url,infoHash:hash,
    fileIdx:stream.fileIdx,availability:url?1:0,seeders:Number(label.match(/(?:👤|seeders?[: ]+)\s*(\d+)/i)?.[1]||0),
    preferred:languages.some(x=>x.toLowerCase()===language),priority:addon.priority,
    behaviorHints:{filename:stream.behaviorHints?.filename,proxyHeaders:{request:requestHeaders}},externalUrl:null}
}
