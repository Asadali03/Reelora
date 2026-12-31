import {json} from './addons.mjs'
const key=process.env.TMDB_API_KEY?.trim()
const artwork=(path,size='w780')=>path?'https://image.tmdb.org/t/p/'+size+path:''
async function api(path,params={}){
  if(!key)throw Error('TMDB not configured')
  const url=new URL('https://api.themoviedb.org/3/'+path)
  url.search=new URLSearchParams({...params,api_key:key,include_adult:'false'})
  return json(url)
}
const mediaType=type=>type==='series'?'tv':'movie'
export async function imdbId(type,id){
  if(!/^\d+$/.test(id))return null
  const data=await api(mediaType(type)+'/'+id+'/external_ids')
  return /^tt\d+$/.test(data.imdb_id||'')?data.imdb_id:null
}
function shape(x,type,id){
  return {id,name:x.title||x.name,type,poster:artwork(x.poster_path),
    background:artwork(x.backdrop_path,'w1280'),description:x.overview,
    year:(x.release_date||x.first_air_date||'').slice(0,4),
    imdbRating:x.vote_average,genre:x.genres?.map(g=>g.name),runtime:x.runtime,
    cast:x.credits?.cast?.slice(0,20).map(c=>c.name),
    director:x.credits?.crew?.filter(c=>c.job==='Director').map(c=>c.name)}
}
export async function meta(type,id){
  const kind=mediaType(type)
  let found=id.startsWith('tmdb:')?id.slice(5):null
  if(!found){
    if(!/^tt\d+$/.test(id))return null
    const result=await api('find/'+id,{external_source:'imdb_id'})
    found=result[kind+'_results']?.[0]?.id
  }
  if(!found)return null
  const data=await api(kind+'/'+found,{append_to_response:'credits,external_ids'})
  if(data.adult)return null
  const imdb=data.external_ids?.imdb_id
  const result={...shape(data,type,id),imdbId:imdb,tmdbId:data.id}
  const seasons=(data.seasons||[]).filter(s=>s.season_number>0).slice(0,80)
  result.videos=[]
  for(let i=0;i<seasons.length;i+=8){
    const batch=await Promise.allSettled(seasons.slice(i,i+8).map(s=>api('tv/'+found+'/season/'+s.season_number)))
    for(const r of batch)if(r.status==='fulfilled')result.videos.push(...r.value.episodes.map(e=>({
      id:(imdb||id)+':'+e.season_number+':'+e.episode_number,
      season:e.season_number,episode:e.episode_number,title:e.name,
      overview:e.overview,thumbnail:artwork(e.still_path),released:e.air_date
    })))
  }
  return result
}
export async function search(query){
  const {results}=await api('search/multi',{query})
  return results.filter(x=>!x.adult&&['tv','movie'].includes(x.media_type))
    .map(x=>shape(x,x.media_type==='tv'?'series':'movie','tmdb:'+x.id))
}
