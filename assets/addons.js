const providers = manifestUrls.map((manifest, index) => ({
  manifest, index, info: bundledManifests[index], status: 'Built in'
}))
const cnc = providers[1]
if (localStorage.cncProfile) cnc.manifest = localStorage.cncProfile
const cinemeta = {manifest:'https://v3-cinemeta.strem.io/manifest.json'}
const requests = new Map()
let requestNumber = 0

function resolveAddon(id, raw) {
  const request = requests.get(id)
  if (!request) return
  requests.delete(id)
  clearTimeout(request.timer)
  try { request.resolve(JSON.parse(raw)) }
  catch { request.reject(new Error('Provider unavailable')) }
}

async function requestJson(url) {
  if (window.Android?.request) {
    return new Promise((resolve,reject)=>{
      const id = ++requestNumber
      const timer = setTimeout(()=>resolveAddon(id,''),55000)
      requests.set(id,{resolve,reject,timer})
      Android.request(url,id)
    })
  }
  const controller = new AbortController()
  const timer = setTimeout(()=>controller.abort(),35000)
  try {
    const response = await fetch(url,{signal:controller.signal})
    if (!response.ok) throw Error('Request failed')
    return await response.json()
  } finally { clearTimeout(timer) }
}

function resource(provider, kind, type, id, extra='') {
  const key = encodeURIComponent(id)
  const suffix = extra ? '/'+extra : ''
  return requestJson(new URL(kind+'/'+encodeURIComponent(type)+'/'+key+suffix+'.json',provider.manifest).href)
}

function supports(provider, kind, type, id) {
  const info = provider.info
  const rule = info.resources.find(item=>item===kind || item.name===kind)
  if (!rule || !(rule.types || info.types).includes(type)) return false
  const prefixes = rule.idPrefixes || info.idPrefixes
  return !prefixes?.length || prefixes.some(prefix=>id.startsWith(prefix))
}

async function updateProvider(provider) {
  if (!provider.manifest) {
    provider.status='Profile required'
    return
  }
  if (provider.status==='Checking…') return
  provider.status='Checking…'
  try {
    const info = await requestJson(provider.manifest)
    if (!info.name || !Array.isArray(info.types) || !Array.isArray(info.resources) ||
        !Array.isArray(info.catalogs)) throw Error()
    provider.info=info
    provider.status='Connected'
  } catch { provider.status='Using built-in settings' }
  const label = document.getElementById('provider-'+provider.index)
  if (label) label.textContent = provider.status
}

function addonSettings(parent) {
  el('h2',parent,'Built-in add-ons')
  for (const provider of providers) {
    const catalogs = provider.info.catalogs
    const line = row(parent,provider.info.name,provider.status)
    line.querySelector('small').id = 'provider-'+provider.index
    if (provider===cnc) button(line,cnc.manifest?'Edit':'Set up',configureProfile,'secondary')
    if (catalogs.length) button(line,'Browse',()=>browse(provider),'secondary')
  }
  button(parent,'Refresh add-ons',()=>{
    providers.forEach(updateProvider)
    sources()
  },'secondary')
}

function configureProfile() {
  popup('CNCVerse')
  el('p',modal,'Enter your CNCVerse profile manifest. This setting is saved on this device.')
  const input=el('input',modal)
  input.type='password'
  input.placeholder='https://cncverse.dpdns.org/u/…/manifest.json'
  const message=el('p',modal)
  const save=button(modal,'Connect',async()=>{
    const url=input.value.trim()
    if (!/^https:\/\/cncverse\.dpdns\.org\/u\/[\w-]+\/manifest\.json$/.test(url)) {
      message.textContent='Enter a CNCVerse profile manifest URL.'
      return
    }
    save.disabled=true
    message.textContent='Connecting…'
    const attempt={manifest:url}
    await updateProvider(attempt)
    if (!save.isConnected || !modal.open) return
    save.disabled=false
    if (attempt.status!=='Connected') {
      message.textContent='Profile unavailable. Check your link and try again.'
      return
    }
    localStorage.cncProfile=url
    Object.assign(cnc,attempt)
    modal.close()
    render(page)
  },'primary')
  if (cnc.manifest) button(modal,'Disconnect',()=>{
    localStorage.removeItem('cncProfile')
    location.reload()
  },'secondary')
}

function browse(provider) {
  popup(provider.info.name)
  for (const catalog of provider.info.catalogs) {
    row(modal,catalog.name || catalog.id,catalog.type,()=>openCatalog(provider,catalog))
  }
  button(modal,'All add-ons',sources,'secondary')
}

function openCatalog(provider,catalog) {
  popup(catalog.name || catalog.id)
  button(modal,'Back to catalogs',()=>browse(provider),'secondary')
  const search = catalog.extra?.find(item=>item.name==='search')
  const canPage = catalog.extra?.some(item=>item.name==='skip')
  const form = el('form',modal)
  const input = el('input',form)
  input.placeholder = search ? 'Search this catalog' : 'Filter titles'
  const results = el('section',modal)
  const status = el('p',modal)
  const more = button(modal,'Show more',()=>load(false),'secondary')
  let items = []
  let offset = 0
  let query = ''
  let version = 0
  function paint() {
    results.replaceChildren()
    const filtered = search ? items : items.filter(item=>item.name.toLowerCase().includes(input.value.toLowerCase()))
    for (const item of filtered.slice(0,offset)) {
      const show = {
        title:item.name,id:item.id,type:item.type || catalog.type,provider:provider.index,
        poster:valid(item.poster)?item.poster:'',background:valid(item.background)?item.background:'',
        description:item.description,year:item.releaseInfo,rating:item.imdbRating,
        video:item.behaviorHints?.defaultVideoId,episodes:[]
      }
      row(results,show.title,summary(show),()=>details(show),show)
    }
    status.textContent = filtered.length ? '' : 'No titles found.'
    more.hidden = offset>=filtered.length && (!canPage || !items.length)
  }
  async function load(reset) {
    const current = ++version
    if (reset) {
      items=[]
      offset=0
      results.replaceChildren()
      query=input.value.trim()
    }
    more.hidden=true
    if (offset>=items.length) {
      status.textContent='Loading…'
      const extras=[]
      if (query && search) extras.push('search='+encodeURIComponent(query))
      if (items.length) extras.push('skip='+items.length)
      try {
        const data = await resource(provider,'catalog',catalog.type,catalog.id,extras.join('&'))
        if (current!==version || !results.isConnected) return
        const seen = new Set(items.map(item=>item.id))
        const next = data.metas.filter(item=>item.id && item.name && !seen.has(item.id))
        if (!next.length) {
          status.textContent=items.length ? 'End of catalog' : 'No titles found.'
          return
        }
        items.push(...next)
      } catch {
        if (current!==version) return
        status.textContent='Catalog unavailable. Try again.'
        more.hidden=false
        return
      }
    }
    offset=Math.min(items.length,offset+50)
    paint()
  }
  if (search) {
    button(form,'Search',null,'primary','Search')
    form.onsubmit=event=>{event.preventDefault(); load(true)}
  } else {
    input.oninput=paint
    form.onsubmit=event=>event.preventDefault()
  }
  more.hidden=true
  if (!search?.isRequired) load(true)
  else input.focus()
}

// Prefer phone-compatible HD video over large remuxes or unsupported encodings.
function candidate(stream) {
  if (!valid(stream.url)) return null
  const path = new URL(stream.url).pathname.toLowerCase()
  if (/\.(?:html?|torrent|zip|rar|srt|vtt)$/.test(path)) return null
  const label = [stream.name,stream.title,stream.description,stream.behaviorHints?.filename,path].join(' ')
  const headers = {}
  for (const [name,value] of Object.entries(stream.behaviorHints?.proxyHeaders?.request || {})) {
    const key = name.toLowerCase()
    if (['user-agent','referer','origin'].includes(key)) headers[key] = String(value)
  }
  let score = 0
  if (/1080p?|full.?hd/i.test(label)) score+=50
  else if (/720p?/i.test(label)) score+=34
  else if (/2160|4k/i.test(label)) score+=20
  else if (/480|360/i.test(label)) score-=15
  if (/\.(m3u8|mpd)$/.test(path)) score+=32
  if (/\.mp4$/.test(path)) score+=25
  if (/x264|h\.?264|avc/i.test(label)) score+=15
  if (/x265|hevc|av1|remux|dolby.?vision/i.test(label)) score-=22
  if (/\b(cam|hdcam|telesync|trailer|sample)\b/i.test(label)) score-=100
  const downloadable = !Object.keys(headers).length && /\.(mp4|mkv|webm)$/.test(path)
  return {url:stream.url,headers,score,downloadable}
}

let currentPlayback
let attemptNumber = 0
function stopSelection() {
  if (!currentPlayback) return
  clearTimeout(currentPlayback.timer)
  currentPlayback.video.pause()
  currentPlayback.video.removeAttribute('src')
  currentPlayback.video.load()
  currentPlayback = null
}

function playbackEvent(id,event,position) {
  const session = currentPlayback
  if (!session || session.id!==id || !session.panel.isConnected) return
  if (position>0) session.position=position
  if (event==='progress' || event==='playing' || event==='closed') {
    write(session.key,{episode:session.episode.id,position:session.position})
  }
  if (event==='playing') {
    clearTimeout(session.timer)
    session.status.textContent='Playing'
    session.download.hidden = !session.choice.downloadable || session.personal
    return
  }
  if (event==='progress') return
  clearTimeout(session.timer)
  session.id=null
  session.video.hidden=true
  if (event==='failed') {
    session.download.hidden=true
    session.advance()
    return
  }
  if (event==='completed') {
    write(session.key,{episode:session.next?.id || session.episode.id,position:0})
    session.status.textContent='Finished'
  } else session.status.textContent='Playback stopped'
  session.retry.textContent=event==='completed' ? 'Play again' : 'Resume'
  session.retry.hidden=false
}

function startPlayback(panel,show,episode,next) {
  stopSelection()
  panel.replaceChildren()
  const key = 'watch:'+(show.id || show.title)
  const previous = read(key)
  const personal = Boolean(episode.url)
  const options = []
  const seen = new Set()
  const status = el('p',panel,'Finding the best stream…','meta')
  const video = el('video',panel)
  video.controls=true
  video.playsInline=true
  video.hidden=true
  const retry = button(panel,'Retry',()=>startPlayback(panel,show,episode,next),'primary','Play')
  retry.hidden=true
  const download = button(panel,'Download',()=>{
    queue({title:show.title,episodes:[{title:episode.label || show.title,url:session.choice.url}]},0)
  },'secondary','Downloads')
  download.hidden=true
  const session = {
    key,episode,next,panel,status,video,retry,download,personal,advance,
    position:previous.episode===episode.id ? previous.position || 0 : 0
  }
  currentPlayback=session
  const matches = personal ? [] : providers.filter(provider=>supports(provider,'stream',show.type,episode.id))
  let outstanding=matches.length
  let tries=0
  function active() {
    return currentPlayback===session && panel.isConnected && modal.open
  }
  function advance() {
    if (!active() || session.id) return
    clearTimeout(session.timer)
    if (tries>=6 || (!options.length && !outstanding)) {
      status.textContent='Playback unavailable. Try again later.'
      retry.hidden=false
      return
    }
    if (!options.length) {
      status.textContent='Checking availability…'
      return
    }
    options.sort((a,b)=>b.score-a.score)
    const choice=options.shift()
    session.choice=choice
    const id=++attemptNumber
    session.id=id
    status.textContent=tries++ ? 'Trying another stream…' : 'Starting playback…'
    if (window.Android?.play) {
      Android.play(id,choice.url,Math.floor(session.position),JSON.stringify(choice.headers))
      return
    }
    video.hidden=false
    video.onloadedmetadata=()=>{
      if (session.position && session.position<video.duration*1000) video.currentTime=session.position/1000
    }
    video.onplaying=()=>playbackEvent(id,'playing',video.currentTime*1000)
    video.ontimeupdate=()=>playbackEvent(id,'progress',video.currentTime*1000)
    video.onended=()=>playbackEvent(id,'completed',0)
    video.onerror=()=>playbackEvent(id,'failed',0)
    session.timer=setTimeout(()=>playbackEvent(id,'failed',0),15000)
    video.src=choice.url
    video.play().catch(error=>{
      if (error.name==='NotAllowedError') {
        clearTimeout(session.timer)
        status.textContent='Tap play to continue.'
      } else playbackEvent(id,'failed',0)
    })
  }
  if (personal) {
    options.push({url:episode.url,headers:{}})
    advance()
    return
  }
  if (!outstanding) return advance()
  for (const provider of matches) {
    resource(provider,'stream',show.type,episode.id).then(data=>{
      if (!active() || !Array.isArray(data.streams)) return
      for (const stream of data.streams) {
        const item=candidate(stream)
        if (!item || seen.has(item.url)) continue
        seen.add(item.url)
        options.push(item)
      }
    }).catch(()=>{}).finally(()=>{
      outstanding--
      if (!active() || session.id || !retry.hidden) return
      if (!outstanding || tries) advance()
      else if (options.length && !session.timer) {
        // Allow other providers a short window to return a better match.
        session.timer=setTimeout(advance,900)
      }
    })
  }
}

async function autoPlay(parent,show,playNow) {
  const panel=el('div',parent,'','player-panel')
  const personal=show.episodes.length>0
  const previous=read('watch:'+(show.id || show.title))
  let episodes=[]
  if (personal) {
    episodes=show.episodes.map((ep,index)=>({...ep,id:String(index),label:episodeName(show,index),season:1}))
  } else if (show.video || show.type==='movie' || show.type==='tv') {
    episodes=[{id:show.video || show.id}]
  } else {
    el('p',panel,'Loading episodes…','meta')
    try {
      const provider=providers[show.provider] || cinemeta
      const {meta}=await resource(provider,'meta',show.type,show.id)
      if (!parent.isConnected) return
      episodes=(meta.videos || []).filter(video=>video.id && (!video.released || !(Date.parse(video.released)>Date.now())))
        .map((video,index)=>({
          id:video.id,season:Number(video.season ?? 1),number:Number(video.episode ?? index+1),
          title:video.title || video.name || 'Episode'
        }))
      episodes.sort((a,b)=>(a.season || Infinity)-(b.season || Infinity) || a.number-b.number)
      for (const episode of episodes) episode.label='S'+episode.season+' E'+episode.number+' · '+episode.title
      if (!episodes.length) episodes=[{id:meta.behaviorHints?.defaultVideoId || show.id}]
    } catch {
      if (!parent.isConnected) return
      panel.replaceChildren()
      el('p',panel,'Could not load episodes.')
      button(panel,'Retry',()=>details(show),'secondary')
      return
    }
  }
  const initial=episodes.find(ep=>ep.id===previous.episode) || episodes[0]
  function play(ep) {
    const index=episodes.indexOf(ep)
    startPlayback(panel,show,ep,episodes[index+1])
    if (ep.label) panel.prepend(el('b',null,ep.label))
    panel.scrollIntoView({block:'nearest'})
  }
  panel.replaceChildren()
  if (playNow) play(initial)
  else button(panel,previous.position?'Resume':'Play',()=>play(initial),'primary','Play')
  if (!initial.label) return
  if (personal) button(parent,'Download all episodes',()=>queue(show),'primary','Downloads')
  const select=el('select',parent)
  select.setAttribute('aria-label','Season')
  for (const season of new Set(episodes.map(ep=>ep.season))) {
    const option=el('option',select,season===0?'Specials':'Season '+season)
    option.value=season
  }
  select.value=initial.season
  select.hidden=select.options.length<2
  const list=el('section',parent)
  select.onchange=()=>{
    list.replaceChildren()
    episodes.forEach((ep,index)=>{
      if (String(ep.season)!==select.value) return
      const line=row(list,ep.label,'Play',()=>play(ep))
      if (personal) button(line,'',()=>queue(show,index),'secondary','Downloads')
    })
  }
  select.onchange()
}
