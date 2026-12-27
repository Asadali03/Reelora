// Run node catalog.mjs <media-root> after adding episodes. Serve that directory over HTTPS.
import {readdirSync, writeFileSync} from 'node:fs'
import {join, parse} from 'node:path'

const root = process.argv[2]
if (!root) throw Error('Usage: node catalog.mjs <media-root>')
const series = []
for (const folder of readdirSync(root, {withFileTypes:true})) {
  if (!folder.isDirectory()) continue
  const episodes = readdirSync(join(root, folder.name), {withFileTypes:true})
    .filter(file => file.isFile() && /\.(mp4|mkv|webm)$/i.test(file.name))
    .sort((a,b) => a.name.localeCompare(b.name,'en',{numeric:true}))
    .map(file => ({
      title:parse(file.name).name,
      url:'./'+encodeURIComponent(folder.name)+'/'+encodeURIComponent(file.name)
    }))
  if (episodes.length) series.push({title:folder.name, episodes})
}
if (!series.length) throw Error('Add video files inside one folder per series.')
writeFileSync(join(root,'catalog.json'),JSON.stringify({series},null,2))
