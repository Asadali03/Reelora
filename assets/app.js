const $ = selector => document.querySelector(selector)
const main = $('main')
const modal = $('dialog')
const paths = {
  Home:'M3 10L12 3L21 10V21H15V14H9V21H3Z',
  Profile:'M12 11A4 4 0 1 0 12 3A4 4 0 1 0 12 11M4 22V20A8 8 0 0 1 20 20V22',
  Library:'M5 3H19V21L12 16L5 21Z',
  Downloads:'M12 3V15M6 10L12 16L18 10M3 17V21H21V17',
  Series:'M2 7H22V21H2ZM8 2L12 7L16 2',
  Search:'M17 17L22 22M18 10A8 8 0 1 1 2 10A8 8 0 1 1 18 10',
  Sources:'M2 7H8M13 7H22M2 17H14M19 17H22M8 4H13V10H8ZM14 14H19V20H14Z',
  Play:'M6 3L21 12L6 21Z',
  Plus:'M12 4V20M4 12H20',
  Added:'M3 13L9 19L21 5',
  Settings:'M12 15A3 3 0 1 0 12 9A3 3 0 1 0 12 15ZM19.4 15A1.7 1.7 0 0 0 19.7 16.9L19.8 17L17 19.8L16.9 19.7A1.7 1.7 0 0 0 15 19.4A1.7 1.7 0 0 0 14 21V21.1H10V21A1.7 1.7 0 0 0 9 19.4A1.7 1.7 0 0 0 7.1 19.7L7 19.8L4.2 17L4.3 16.9A1.7 1.7 0 0 0 4.6 15A1.7 1.7 0 0 0 3 14H2.9V10H3A1.7 1.7 0 0 0 4.6 9A1.7 1.7 0 0 0 4.3 7.1L4.2 7L7 4.2L7.1 4.3A1.7 1.7 0 0 0 9 4.6A1.7 1.7 0 0 0 10 3V2.9H14V3A1.7 1.7 0 0 0 15 4.6A1.7 1.7 0 0 0 16.9 4.3L17 4.2L19.8 7L19.7 7.1A1.7 1.7 0 0 0 19.4 9A1.7 1.7 0 0 0 21 10H21.1V14H21A1.7 1.7 0 0 0 19.4 15Z'
}
function el(tag, parent, text, className) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text) node.textContent = text
  if (parent) parent.append(node)
  return node
}
function icon(button, name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','0 0 24 24')
  const path = document.createElementNS(svg.namespaceURI,'path')
  path.setAttribute('d',paths[name])
  svg.append(path)
  button.prepend(svg)
}
function button(parent, label, action, style, symbol) {
  const item = el('button', parent, label, style)
  item.onclick = action
  if (symbol) icon(item, symbol)
  item.setAttribute('aria-label', label || symbol)
  return item
}
const read = key => JSON.parse(localStorage.getItem(key) || '[]')
const write = (key,value) => {
  localStorage.setItem(key, JSON.stringify(value))
  if (typeof mirrorProfileKey === 'function') mirrorProfileKey(key)
}
let catalog = read('catalog')
let saved = read('saved')
let jobs = read('jobs')
let page = 'Home'
let pending = ''
let timer
let discover = read('discover')
let loading = false
let hostedRows=[]
let asianTitles=[]
function fromMeta(item,type){
  return {title:item.name,type:item.type||type,id:item.imdb_id||item.id,
    poster:valid(item.poster)?item.poster:'',background:valid(item.background)?item.background:'',
    description:item.description,year:item.year||item.releaseInfo,rating:item.imdbRating,genre:item.genre,episodes:[]}
}

async function refreshTitles() {
  if (loading) return
  const types = ['movie','series'].filter(type => pref(type === 'movie' ? 'sourceMovies' : 'sourceSeries'))
  if (!types.length) {
    discover = []
    if (!settingsView && !detailState && page === 'Home') render('Home')
    return
  }
  loading = true
  if(backendOrigin){
    const groups=await Promise.all(types.map(async type=>{
      const main=await proxyRequest('catalog/'+type).catch(()=>null)
      return {type,main}
    }))
    hostedRows=groups.flatMap(({type,main})=>(main?.rows||[]).map(row=>[row.name,row.items.map(item=>fromMeta(item,type))]))
    const items=groups.flatMap(({type,main})=>(main?.metas||[]).map(item=>fromMeta(item,type)))
    if(items.length){discover=items;try{write('discover',discover)}catch{}}
    loading=false
    if(!settingsView&&!detailState&&page==='Home')render(page)
    Promise.all(types.map(type=>proxyRequest('catalog/'+type+'?section=asian').catch(()=>null))).then(data=>{
      asianTitles=data.flatMap((r,i)=>(r?.metas||[]).map(item=>fromMeta(item,types[i])))
      if(asianTitles.length&&!detailState&&!settingsView&&page==='Home')render(page)
    })
    return
  }
  const groups = await Promise.all(types.map(async type=>{

    const controller = new AbortController()
    const timeout = setTimeout(()=>controller.abort(),15000)
    try {
      const response = await fetch('https://v3-cinemeta.strem.io/catalog/'+type+'/top.json',
        {signal:controller.signal})
      if (!response.ok) throw Error()
      const data = await response.json()
      const titles = data.metas.filter(item=>item.name && valid(item.poster)).map(item=>({
        title:item.name, type, id:item.imdb_id || item.id, poster:item.poster,
        background:valid(item.background) ? item.background : '',
        description:item.description, year:item.year, rating:item.imdbRating,
        genre:item.genre, episodes:[]
      }))
      if (titles.length) return titles
    } catch { /* Keep the last successful catalog during outages. */ }
    return discover.filter(item=>item.type===type)
  }))
  discover = groups.flat()
  loading = false
  try { write('discover',discover) } catch { notify('Catalog cache full') }
  if (!settingsView && !detailState) {
    if (page==='Home') render(page)
    else if ($('main input')) $('main input').oninput()
  }
}
function titles() {
  const combined = discover.slice()
  const extras = []
  for (const local of catalog) {
    const matches = combined.filter(item=>local.imdbId ? item.id===local.imdbId :
      item.title.toLowerCase()===local.title.toLowerCase())
    if (matches.length===1) {
      const match = matches[0]
      combined[combined.indexOf(match)] = {...match,episodes:local.episodes,poster:local.poster || match.poster}
    } else extras.push(local)
  }
  return extras.concat(combined)
}
function summary(show) {
  const kind = {movie:'Movie',series:'Series',tv:'Live TV',other:'Video'}[show.type] || 'Series'
  return [kind,show.year,show.rating && '★ '+show.rating,
    show.genre?.[0]].filter(Boolean).join('  ·  ')
}
function notify(text) {
  clearTimeout(timer)
  const toast = $('output')
  document.body.append(toast)
  toast.hidden = false
  toast.textContent = text
  timer = setTimeout(() => toast.hidden = true, 3500)
}
function toast(message) {
  if (window.Android?.downloadNotice) Android.downloadNotice(message)
  else notify(message)
}
function popup(title) {
  stopSelection()
  modal.replaceChildren()
  modal.scrollTop=0
  button(modal,'Close',()=>modal.close()).style.width = 'auto'
  el('h2',modal,title)
  if (!modal.open) modal.showModal()
}
modal.onclose = () => {
  if (modal.open) return
  stopSelection()
  modal.replaceChildren()
}
function valid(value) {
  try { return new URL(value).protocol === 'https:' } catch { return false }
}
function receive(raw) {
  try {
    const list = JSON.parse(raw).series
    if (!Array.isArray(list) || !list.length) throw Error()
    const clean = list.map(show => {
      if (!show.title?.trim() || !show.episodes?.length) throw Error()
      const episodes = show.episodes.map(ep => {
        const url = new URL(ep.url,pending)
        if (!ep.url || !valid(url.href) || /\.(m3u8|mpd)$/i.test(url.pathname)) throw Error()
        return {title:String(ep.title || ''),url:url.href}
      })
      return {title:show.title.trim(),imdbId:show.imdbId,poster:valid(show.poster) ? show.poster : '',episodes}
    })
    if (new Set(clean.map(s=>s.title)).size !== clean.length) throw Error()
    write('catalog',clean)
    catalog = clean
    localStorage.address = pending
    if (settingsView) paintSettings()
    else { if (modal.open) modal.close(); render('Home') }
  } catch {
    if ($('#result')) $('#result').textContent = 'Could not load catalog. Check the link, series names and direct video URLs.'
    else notify('Could not load catalog')
  } finally {
    pending = ''
    if ($('#connect')) $('#connect').disabled = false
  }
}
function bookmark(parent, show) {
  const active = saved.includes(show.title)
  button(parent, active ? 'Saved' : 'My list', () => {
    saved = active ? saved.filter(name=>name!==show.title) : saved.concat(show.title)
    write('saved',saved)
    render(page)
  },'secondary',active ? 'Added' : 'Plus')
}
function artwork(parent, show) {
  const image = el('img',parent)
  image.alt = ''
  image.loading = parent.className==='hero' ? 'eager' : 'lazy'
  if (parent.className==='hero' && show.background) {
    image.onerror = () => { image.onerror=null; image.src=show.poster }
    image.src = show.background
  } else if (show.poster) image.src = show.poster
}
function row(parent,title,subtitle,action,show) {
  const line = el('div',parent,'','row')
  if (show) artwork(line,show)
  const info = action ? button(line,title,action) : el('div',line,'','grow')
  info.replaceChildren()
  const labels = el('div',info)
  el('b',labels,title)
  el('small',labels,subtitle)
  return line
}
function episodeName(show,i) {
  return 'E'+String(i+1).padStart(3,'0')+' '+(show.episodes[i].title || 'Episode '+(i+1))
}
function queue(show,index) {
  if (modal.open) modal.close()
  if (!window.Android) return notify('Install the Android APK to save files.')
  let added = 0
  let failed = 0
  show.episodes.forEach((ep,i)=>{
    if (index !== undefined && i !== index) return
    const title = episodeName(show,i)
    const old = jobs.find(job=>job.folder===show.title && job.title===title)
    if (old && !['Failed','Missing'].includes(Android.status(old.id))) return
    const id = Android.save(ep.url,show.title,title)
    if (!id) { failed++; return }
    jobs = jobs.filter(job=>job!==old)
    jobs.push({id,title,folder:show.title})
    write('jobs',jobs)
    added++
  })
  if (page==='Downloads' && !detailState && !settingsView) render('Downloads')
  notify(added+' queued'+(failed ? ' · '+failed+' failed' : added ? '' : ' · Already in downloads'))
}
function refresh() {
  if (!window.Android || page!=='Downloads' || detailState || settingsView || document.hidden) return
  document.querySelectorAll('[data-job]').forEach(node=>{
    const state = Android.status(node.dataset.job)
    node.textContent = state
    node.disabled = state!=='Saved'
  })
}
function render(next) {
  settingsView = null
  detailState = null
  document.body.classList.remove('detail-open')
  page = next
  main.replaceChildren()
  $('nav').replaceChildren()
  try { localStorage.setItem('reelora:lastPage', page) } catch {}
  const tabs = [['Home','Home'],['Explore','Search'],['Library','Library'],['Profile','Profile']]
  for (const [label, tab] of tabs) {
    button($('nav'),label,()=>render(tab),page===tab?'active':'',tab)
  }
  if(page==='Profile') {
    const profile=activeProfile()
    el('h1',main,'Profile')
    row(main,profile.emoji+' '+profile.name,'Current profile',()=>openSettings('profiles'))
    for(const [label,view] of [['Switch profile','profiles'],['App settings','root'],['My sources','discovery'],['Notifications','notifications'],['Updates','about']])
      row(main,label,'',()=>openSettings(view))
    return
  }
  const list = titles()
  if (page==='Home') {
    const sources=el('div',main,'','actions');button(sources,'My sources',()=>openSettings('discovery'),'secondary','Sources');button(sources,'Downloads',()=>render('Downloads'),'secondary','Downloads')
    if (!list.length) {
      el('p',main,loading ? 'Loading movies and series…' : pref('sourceMovies')||pref('sourceSeries') ? 'Could not reach Cinemeta.' : 'Discovery sources are turned off in Settings.')
      if (!loading) button(main,'Retry',refreshTitles,'primary')
      return
    }
    const featured = list.find(item=>item.background) || list[0]
    if (pref('hero')) {
      const hero = el('div',main,'','hero')
      artwork(hero,featured)
      el('small',hero,summary(featured))
      el('h1',hero,featured.title)
      const actions = el('div',hero,'','actions')
      button(actions,'Play',()=>details(featured,true),'primary','Play')
      bookmark(actions,featured)
    }
    function shelf(title,items) {
      if (!items.length) return
      el('h2',main,title)
      const rail = el('div',main,'','rail')
      for (const show of items) {
        const tile = el('div',rail,'','tile')
        const card = button(tile,show.title,()=>details(show,!!pref('tapPlays')),'card')
        artwork(card,show)
        card.prepend(card.lastChild)
        button(tile,'i',()=>details(show,false),'info').setAttribute('aria-label','Details for '+show.title)
      }
    }
    if (pref('homeContinue')) shelf('Continue watching',continueWatching(list))
    if (pref('homeSources')) shelf('My sources',list.filter(show=>show.episodes.length))
    if (pref('sourceMovies')) shelf('Popular movies',list.filter(show=>show.type==='movie'))
    if (pref('sourceSeries')) shelf('Popular series',list.filter(show=>show.type==='series'))
    if(backendOrigin){
      for(const [name,items] of hostedRows)shelf(name,items)
      shelf('Asian / Drama',asianTitles)
    }
    if (pref('homeAddons')&&!webProxy) {
      el('h2',main,'Add-on catalogs')
      for (const provider of providers.filter(item=>item.info.catalogs.length)) {
        row(main,provider.info.name,'Browse catalogs',()=>browse(provider))
      }
    }
    el('p',main,'Catalog by Cinemeta','meta')
    if (!discover.length && !loading) button(main,'Retry Cinemeta',refreshTitles,'secondary')
    return
  }
  el('h1',main,page==='Series'?'All series':page==='Search'?navText('Search'):page)
  if (page==='Downloads') {
    el('p',main,'Phone storage / Download / Reelora')
    button(main,'Download a full series',()=>render('Series'),'primary','Series')
    for (const job of jobs) {
      const line = row(main,job.title,job.folder)
      const status = button(line,'…',()=>Android.open(job.id),'secondary')
      status.dataset.job = job.id
    }
    if (!jobs.length) el('h2',main,'No downloads yet')
    refresh()
    return
  }
  const input = el('input',main)
  input.placeholder = 'Search by title'
  const results = el('section',main)
  let queryVersion=0
  let searchTimer
  input.oninput = () => {
    const version=++queryVersion
    clearTimeout(searchTimer)
    if(backendOrigin&&page==='Search'&&input.value.trim())searchTimer=setTimeout(async()=>{
      const data=await proxyRequest('search?q='+encodeURIComponent(input.value.trim())).catch(()=>null)
      if(version!==queryVersion||!results.isConnected||!data?.metas?.length)return
      results.replaceChildren()
      for(const item of data.metas){const show=fromMeta(item,item.type);const line=row(results,show.title,summary(show),()=>details(show,false),show);bookmark(line,show)}
    },280)
    results.replaceChildren()
    for (const show of titles()) {
      if (page==='Series' && show.type==='movie') continue
      if (page==='Library' && !saved.includes(show.title)) continue
      if (!show.title.toLowerCase().includes(input.value.toLowerCase())) continue
      const count = show.episodes.length
      const line = row(results,show.title,count ? count+' episodes' : summary(show),()=>details(show,!!pref('tapPlays')),show)
      button(line,'i',()=>details(show,false),'info').setAttribute('aria-label','Details for '+show.title)
      if (page==='Series' && count) button(line,'All',()=>queue(show),'secondary','Downloads')
      else bookmark(line,show)
    }
    if (!results.children.length) el('p',results,'No titles here yet.')
  }
  input.oninput()
  if (page==='Search') {input.placeholder='Search movies and series';input.focus()}
  button(main,'Sources',()=>openSettings('discovery'),'secondary','Sources')
}
function back() {
  const releaseInfo=document.getElementById('releaseInfo')
  if(releaseInfo?.open){releaseInfo.close();return true}
  if(window.reelUpdates?.blocked())return false
  if (modal.open) { modal.close(); return true }
  if (settingsView) return settingsBack()
  if (detailState) return closeDetail()
  if(page!=='Home'){render('Home');return true}
  return false
}
icon($('#search'),'Search')
icon($('#settings'),'Settings')
$('#search').onclick = ()=>render('Search')
$('#settings').onclick = ()=>openSettings('root')
setInterval(refresh,2500)
applyPrefs()
providers.forEach(updateProvider)
if (pref('alerts')) checkReminders()
if (pref('startupLastTab')) {
  const last = localStorage.getItem('reelora:lastPage')
  if (['Home','Series','Library','Downloads','Search'].includes(last)) page = last
}
if (pref('autoRefresh')) refreshTitles()
initParty()
render(page)
window.addEventListener('online',refreshTitles)

const destination=location.hash.slice(1)
if(['Home','Library','Search','Downloads'].includes(destination)) render(destination)
else if(destination) openSettings(destination)
