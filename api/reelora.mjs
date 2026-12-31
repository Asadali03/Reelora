import {handle} from '../server/index.mjs'

export default function handler(req,res) {
  const url=new URL(req.url,'https://reelora.local')
  const path=url.searchParams.get('__reelora_path')
  if(path){
    url.searchParams.delete('__reelora_path')
    req.url='/api/'+path+url.search
  }
  return handle(req,res)
}
