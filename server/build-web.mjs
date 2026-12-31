import {mkdir, readdir, copyFile, writeFile} from 'node:fs/promises'
import {join} from 'node:path'

await mkdir('public',{recursive:true})
const replacement={
  'providers.js':'const manifestUrls=[null,null]',
  'manifests.js':'const bundledManifests=[{name:"Server sources",catalogs:[]},{name:"Personal source",catalogs:[]}]'
}
for(const name of await readdir('assets')){
  if(!/\.(html|js|css|svg)$/.test(name))continue
  const target=join('public',name)
  if(Object.hasOwn(replacement,name))await writeFile(target,replacement[name])
  else await copyFile(join('assets',name),target)
}
