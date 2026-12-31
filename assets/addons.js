const webProxy = /^https?:$/.test(location.protocol)
const backendOrigin = webProxy ? location.origin : window.Android ? 'https://reelora-web.vercel.app' : ''
const proxyRequest = path => requestJson(backendOrigin + '/api/' + path)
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
      const timer = setTimeout(()=>resolveAddon(id,''),url.includes('/api/stream/')?16000:55000)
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
  if(webProxy){provider.status="Configured on server";return}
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
  el('h2',parent,'Connected add-ons')
  for (const provider of providers) {
    const catalogs = provider.info.catalogs
    const line = row(parent,provider.info.name,provider.status)
    line.querySelector('small').id = 'provider-'+provider.index
    if (provider===cnc) button(line,cnc.manifest?'Edit':'Set up',configureProfile,'secondary')
    if (catalogs.length) button(line,'Browse',()=>browse(provider),'secondary')
  }
  button(parent,'Refresh add-ons',()=>{
    providers.forEach(updateProvider)
    if (settingsView) paintSettings()
    else render(page)
  },'secondary')
}

function configureProfile() {
  popup('authorized add-on')
  el('p',modal,'Enter your authorized add-on profile manifest. This setting is saved on this device.')
  const input=el('input',modal)
  input.type='password'
  input.placeholder='https://example.org/manifest.json'
  const message=el('p',modal)
  const save=button(modal,'Connect',async()=>{
    const url=input.value.trim()
    if (!valid(url) || !new URL(url).pathname.endsWith('/manifest.json')) {
      message.textContent='Enter a authorized add-on profile manifest URL.'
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
    if (settingsView) paintSettings()
    else render(page)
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
  button(modal,'All add-ons',()=>openSettings('discovery'),'secondary')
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
      row(results,show.title,summary(show),()=>details(show,!!pref('tapPlays')),show)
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
  if (pref('preferHd')) {
    if (/1080p?|full.?hd/i.test(label)) score+=50
    else if (/720p?/i.test(label)) score+=34
    else if (/2160|4k/i.test(label)) score+=20
    else if (/480|360/i.test(label)) score-=15
  }
  const wanted = pref('quality') || 'auto'
  const wants1080 = wanted === '1080' && /1080p?|full.?hd/i.test(label)
  const wants720 = wanted === '720' && /720p?/i.test(label)
  const wants480 = wanted === '480' && /480|360/i.test(label)
  if (wants1080) score+=20
  else if (wants720) score+=20
  else if (wants480) score+=20
  else if (wanted === '720' && /1080p?/i.test(label)) score+=8
  else if (wanted === '1080' && /720p?/i.test(label)) score+=8
  if (/\.(m3u8|mpd)$/.test(path)) score+=32
  if (/\.mp4$/.test(path)) score+=25
  if (/x264|h\.?264|avc/i.test(label)) score+=15
  if (/x265|hevc|av1|remux|dolby.?vision/i.test(label)) score-=22
  if (/\b(cam|hdcam|telesync|trailer|sample)\b/i.test(label)) score-=100
  const downloadable = !Object.keys(headers).length && /\.(mp4|mkv|webm)$/.test(path)
  const audio = [stream.audioLanguages || stream.languages || stream.language,
    stream.title,stream.description,stream.behaviorHints?.filename,path].join(' ')
    .replace(/_/g,' ').replace(/\b(?:subtitles?|subs?)\s*[:=-]?[^\n|]*/gi,'')
  const names = ['english|eng|en','hindi|hin|hi','urdu|urd|ur','tamil|tam|ta',
    'telugu|tel|te','bengali|bangla|ben|bn','malayalam|mal|ml','kannada|kan|kn',
    'punjabi|pan|pa','marathi|mar|mr','spanish|spa|es','french|fre|fra|fr',
    'arabic|ara|ar','korean|kor|ko','japanese|jpn|ja','chinese|zho|zh',
    'german|deu|ger|de','russian|rus|ru','portuguese|por|pt','italian|ita|it']
  const count = names.filter(n=>new RegExp('\\b('+n+')\\b','i').test(audio)).length
  const explicit = audio.match(/\b(\d{1,2})\s*(?:audio tracks?|languages?)\b/i)
  const tracks = Math.max(count,Number(explicit?.[1] || 0),
    /\bmulti(?:[ .-]?(?:audio|lang(?:uage)?s?))?\b/i.test(audio)?3:
    /\bdual[ .-]?audio\b/i.test(audio)?2:0)
  return {url:stream.url,headers,score,downloadable,tracks}
}

let currentPlayback
let attemptNumber = 0
const successfulSources = new Map()
const failedUrls = new Map()

function orderSources(a,b,session){
  const winner=successfulSources.get(session.sourceKey)
  const recentlyWorked=item=>Number(winner?.url===item.url && winner.until>Date.now())
  const failures=item=>session.failures.get(item.source)||0
  const cooling=item=>Number((failedUrls.get(item.url)||0)>Date.now())
  return recentlyWorked(b)-recentlyWorked(a) ||
    cooling(a)-cooling(b) ||
    failures(a)-failures(b) ||
    (b.tracks||0)-(a.tracks||0) ||
    (b.preferred||0)-(a.preferred||0) ||
    (b.score||0)-(a.score||0) ||
    (a.serverRank||0)-(b.serverRank||0)
}

function stopSelection() {
  if (!currentPlayback) return
  clearTimeout(currentPlayback.timer)
  if(currentPlayback.nativeAttempt)Android.finishPlayback?.(currentPlayback.nativeAttempt)
  currentPlayback.video.pause()
  currentPlayback.video.removeAttribute('src')
  currentPlayback.video.load()
  currentPlayback.webControls?.remove()
  currentPlayback = null
}

function playbackEvent(id,event,position) {
  const session = currentPlayback
  if (!session || session.id!==id || !session.panel.isConnected) return
  if (event==='download') {
    if (session.choice?.downloadable && !session.personal) {
      queue({title:session.show.title,episodes:[{title:session.episode.title || session.episode.label || session.show.title,url:session.choice.url}]},0)
    } else toast('Download is not available for this stream')
    return
  }
  if (event==='duration') { session.duration=position; return }
  if (position>0) session.position=position
  if (pref('rememberPosition') && (event==='progress' || event==='playing' || event==='closed')) {
    write(session.key,{episode:session.episode.id,position:session.position,duration:session.duration})
  }
  if (event==='playing') {
    clearTimeout(session.timer)
    session.status.textContent=''
    session.status.hidden=true
    session.started=true
    if(successfulSources.size>=100) successfulSources.delete(successfulSources.keys().next().value)
    successfulSources.set(session.sourceKey,{url:session.choice.url,until:Date.now()+600000})
    session.download.hidden = !session.choice.downloadable || session.personal
    partyBroadcast('playing',session)
    trackPlayback('playing',session)
    return
  }
  if (event==='progress') { partyBroadcast('progress',session); return }
  clearTimeout(session.timer)
  session.id=null
  session.video.hidden=true
  if (session.webControls) session.webControls.hidden=true
  if (event==='next' && session.playNext) { session.playNext(); return }
  if (event==='alternate') { session.started=false; session.download.hidden=true; session.advance(true); return }
  if (event==='failed') {
    const source=session.choice.source
    session.failures.set(source,(session.failures.get(source)||0)+1)
    if(failedUrls.size>=150)failedUrls.delete(failedUrls.keys().next().value)
    failedUrls.set(session.choice.url,Date.now()+120000)
    if(successfulSources.get(session.sourceKey)?.url===session.choice.url)successfulSources.delete(session.sourceKey)
    session.download.hidden=true
    if(session.started){
      AndroidFinish(session)
      session.status.hidden=false
      session.status.textContent='Playback stopped. Tap Retry to try another source.'
      session.retry.onclick=()=>{session.started=false;session.retry.hidden=true;session.advance(true)}
      session.retry.hidden=false
      return
    }
    session.advance()
    return
  }
  if (event==='completed') {
    trackPlayback('completed',session)
    partyBroadcast('completed',session)
    if (pref('autoPlayNext') && session.next && session.playNext) {
      if (pref('rememberPosition')) write(session.key,{episode:session.next.id,position:0})
      session.playNext()
      return
    }
    if (pref('rememberPosition')) write(session.key,{episode:session.next?.id || session.episode.id,position:0})
    session.position=0
    session.status.textContent='Finished'
  } else {
    session.status.textContent='Playback stopped'
    trackPlayback('closed',session)
    partyBroadcast('closed',session)
  }
  AndroidFinish(session)
  session.status.hidden=false
  session.retry.textContent=event==='completed' ? 'Play again' : 'Resume'
  session.retry.hidden=false
}

function AndroidFinish(session){
  if(session.nativeAttempt)window.Android?.finishPlayback?.(session.nativeAttempt)
  session.nativeAttempt=0
}

function startPlayback(panel,show,episode,next,options={}) {
  stopSelection()
  panel.replaceChildren()
  const key = 'watch:'+(show.id || show.title)
  const previous = pref('rememberPosition') ? read(key) : {}
  const personal = Boolean(episode.url)
  const candidates = []
  const seen = new Set()
  const status = el('p',panel,'','meta playback-loading')
  const video = el('video',panel)
  video.controls=true
  video.playsInline=true
  video.hidden=true
  status.setAttribute('role','status')
  status.setAttribute('aria-label','Loading playback')
  const retry = button(panel,'Retry',()=>startPlayback(panel,show,episode,next,{...options,startPos:session.position}),'primary','Play')
  retry.hidden=true
  const download = button(panel,'Download',()=>{
    queue({title:show.title,episodes:[{title:episode.title || episode.label || show.title,url:session.choice.url}]},0)
  },'secondary','Downloads')
  download.hidden=true
  const session = {
    sourceKey:key+':'+episode.id, failures:new Map(),
    key,show,episode,next,panel,status,video,retry,download,personal,advance,
    playNext:options.playNext || null,
    duration:0,
    position:options.startPos!==undefined ? options.startPos : (previous.episode===episode.id ? previous.position || 0 : 0)
  }
  currentPlayback=session
  if (!window.Android?.play) session.webControls=mountBoardPlayer(panel,video,show,episode)
  const matches = personal ? [] : backendOrigin ? [null,...(!webProxy?providers.filter(provider=>supports(provider,'stream',show.type,episode.id)):[])] : providers.filter(provider=>supports(provider,'stream',show.type,episode.id))
  let outstanding=matches.length
  let backendPending=matches.includes(null)
  let tries=0
  function active() {
    return currentPlayback===session && panel.isConnected
  }
  function advance(manual=false) {
    if (!active() || session.id) return
    clearTimeout(session.timer)
    const limit = Math.min(3,Number(pref('maxTries')) || 3)
    if (manual) tries=0
    if (tries>=limit || (!candidates.length && !outstanding)) {
      AndroidFinish(session)
      status.hidden=false
      status.textContent='No playable source started. Tap Retry to try again.'
      retry.hidden=false
      return
    }
    if (!candidates.length) {
      status.textContent=''
      return
    }
    candidates.sort((a,b)=>orderSources(a,b,session))
    const choice=candidates.shift()
    session.choice=choice
    const id=++attemptNumber
    session.id=id
    tries++
    status.textContent=''
    status.hidden=false
    if (window.Android?.play) {
      session.nativeAttempt=id
      Android.play(id,choice.url,Math.floor(session.position),JSON.stringify({...choice.headers,title:[show.title,episode.label || episode.title].filter((v,i,a)=>v && a.indexOf(v)===i).join(" · "),source:choice.source||'Personal catalog',next:!!(next && session.playNext),autoNext:!!(next&&session.playNext&&pref('autoPlayNext')),alternate:!!(candidates.length || outstanding)}))
      return
    }
    video.hidden=false
    if (session.webControls) session.webControls.hidden=false
    video.onloadedmetadata=()=>{
      session.duration=video.duration || 0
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
    candidates.push({url:episode.url,headers:{},score:0,downloadable:false})
    advance()
    return
  }
  if (!outstanding) return advance()
  for (const provider of matches) {
    const streams=provider===null ? proxyRequest('stream/'+encodeURIComponent(show.type)+'/'+encodeURIComponent(episode.id)+'?lang='+encodeURIComponent(document.documentElement.lang==='hi'?'hindi':document.documentElement.lang==='ur'?'urdu':'english')) : resource(provider,'stream',show.type,episode.id)
    streams.then(data=>{
      if (!active() || !Array.isArray(data.streams)) return
      for (const stream of data.streams) {
        const item=candidate(stream)
        if (!item || seen.has(item.url)) continue
        seen.add(item.url)
        item.tracks=Math.max(item.tracks,Number(stream.audioCount)||0)
        item.preferred=Number(stream.preferred===true)
        item.source=(provider?.info?.name||stream.name||'Connected source').slice(0,80)
        item.serverRank=candidates.length
        candidates.push(item)
      }
    }).catch(()=>{}).finally(()=>{
      outstanding--
      if(provider===null)backendPending=false
      if (!active() || session.id || !retry.hidden) return
      if (!outstanding || tries || (candidates.length && !backendPending)) advance()
      else if (candidates.length && !session.timer) {
        session.timer=setTimeout(advance,1200)
      }
    })
  }
}
