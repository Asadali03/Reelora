// Full-height title detail screen: artwork, play button, cast, trailers,
// seasons, episode cards and show details.
let detailState = null
const metaCache = new Map()

function details(show, playNow = false) {
  openDetail(show, playNow)
}

function openDetail(show, playNow = false, sync = null) {
  if (modal.open) modal.close()
  if (currentPlayback) stopSelection()
  detailState = {
    show, playNow, sync, page,
    meta: null, episodes: null, upcoming: [],
    current: null, loading: true, season: null, failed: false,
    panel: el('div', null, '', 'player-panel detail-playback')
  }
  detailState.panel.hidden = true
  settingsView = null
  document.body.classList.add('detail-open')
  paintBoardNavigation(page)
  paintDetail()
  window.scrollTo(0, 0)
  loadDetailMeta()
}

function closeDetail() {
  if (!detailState) return false
  const back = detailState.page || 'Home'
  detailState = null
  if (currentPlayback) stopSelection()
  document.body.classList.remove('detail-open')
  render(back)
  return true
}

function watchKey(show) { return 'watch:' + (show.id || show.title) }

function shortEp(ep) {
  if (!ep || ep.season == null) return ''
  return 'S' + ep.season + ' E' + ep.number
}

function listOf(value) {
  if (Array.isArray(value)) return value.filter(item => item != null && item !== '').map(String)
  if (value == null || value === '') return []
  return [String(value)]
}

function formatDate(value) {
  if (!value) return ''
  const date = new Date(value)
  if (isNaN(date)) return String(value)
  try { return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) }
  catch { return date.toDateString() }
}

function initials(name) {
  const label = typeof name === 'string' ? name : (name?.name || '')
  const parts = String(label || '?').trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  const first = parts[0][0] || ''
  const last = parts.length > 1 ? parts[parts.length - 1][0] : ''
  return (first + last).toUpperCase() || '?'
}

function avatarColor(name) {
  let hash = 0
  for (let i = 0; i < String(name).length; i++) hash = (hash * 31 + String(name).charCodeAt(i)) % 360
  return 'hsl(' + hash + ' 42% 26%)'
}

function detailEpisodes(show, meta) {
  const now = Date.now()
  // Personal catalog entries carry their own episode list.
  if (show.episodes && show.episodes.length) {
    const episodes = show.episodes.map((ep, index) => ({
      ...ep, id: String(index), season: 1, number: index + 1,
      title: ep.title || 'Episode ' + (index + 1),
      label: episodeName(show, index)
    }))
    return { episodes, upcoming: [] }
  }
  // Movies, live TV and add-on entries with a default video play as one item.
  if (show.type === 'movie' || show.type === 'tv' || show.video) {
    return {
      episodes: [{
        id: show.video || meta?.imdbId || show.id,
        season: 1, number: 1,
        title: meta?.name || show.title || '',
        label: meta?.name || show.title || ''
      }],
      upcoming: []
    }
  }
  const list = (meta?.videos || []).filter(video => video.id).map((video, index) => ({
    id: video.id,
    season: Number(video.season ?? 1),
    number: Number(video.episode ?? (index + 1)),
    title: video.title || video.name || 'Episode ' + (index + 1),
    overview: video.overview || video.description || '',
    thumbnail: valid(video.thumbnail) ? video.thumbnail : '',
    released: video.released || video.firstAired || '',
    rating: Number(video.rating) > 0 ? video.rating : 0,
    label: ''
  }))
  list.sort((a, b) => ((a.season || Infinity) - (b.season || Infinity)) || (a.number - b.number))
  for (const ep of list) ep.label = 'S' + ep.season + ' E' + ep.number + ' · ' + ep.title
  const upcoming = list.filter(ep => ep.released && Date.parse(ep.released) > now)
  const episodes = list.filter(ep => !ep.released || Date.parse(ep.released) <= now)
  if (!episodes.length) {
    episodes.push({
      id: meta?.behaviorHints?.defaultVideoId || show.video || show.id,
      season: 1, number: 1, title: meta?.name || show.title || '',
      overview: '', thumbnail: '', released: '', rating: 0, label: ''
    })
  }
  return { episodes, upcoming }
}

async function loadDetailMeta() {
  const st = detailState
  if (!st) return
  const show = st.show
  if ((show.episodes && show.episodes.length) || !show.id) {
    const built = detailEpisodes(show, null)
    st.episodes = built.episodes
    st.upcoming = built.upcoming || []
    st.loading = false
    afterDetailMeta()
    return
  }
  const cacheKey = (show.type || 'movie') + ':' + show.id
  if (metaCache.has(cacheKey)) {
    const meta = metaCache.get(cacheKey)
    st.meta = meta
    const built = detailEpisodes(show, meta)
    st.episodes = built.episodes
    st.upcoming = built.upcoming || []
    st.loading = false
    afterDetailMeta()
    return
  }
  try {
    const provider = providers[show.provider] || cinemeta
    const data = await (backendOrigin ? proxyRequest('meta/'+encodeURIComponent(show.type)+'/'+encodeURIComponent(show.id)).then(data=>data?.meta?data:webProxy?data:resource(provider,'meta',show.type,show.id)).catch(error=>{if(webProxy)throw error;return resource(provider,'meta',show.type,show.id)}) : resource(provider, 'meta', show.type, show.id))
    if (!data?.meta) throw Error()
    metaCache.set(cacheKey, data.meta)
    if (detailState !== st) return
    st.meta = data.meta
    const built = detailEpisodes(show, data.meta)
    st.episodes = built.episodes
    st.upcoming = built.upcoming || []
  } catch {
    if (detailState !== st) return
    st.failed = true
    const built = detailEpisodes(show, null)
    st.episodes = built.episodes
    st.upcoming = []
  }
  st.loading = false
  afterDetailMeta()
}

function initialEpisode(st) {
  const previous = pref('rememberPosition') ? read(watchKey(st.show)) : {}
  const resumed = (st.episodes || []).find(ep => ep.id === previous.episode)
  if (resumed && (st.season == null || resumed.season === st.season)) return resumed
  if (st.season != null) {
    const inSeason = (st.episodes || []).find(ep => ep.season === st.season)
    if (inSeason) return inSeason
  }
  return (st.episodes || [])[0]
}

function playLabel(st) {
  if (st.loading) return 'Loading…'
  if (!st.episodes || !st.episodes.length) return 'Play'
  const ep = initialEpisode(st)
  if (!ep) return 'Play'
  const previous = pref('rememberPosition') ? read(watchKey(st.show)) : {}
  const resuming = previous.position > 0 && previous.episode === ep.id
  const single = st.episodes.length === 1 && (st.show.type === 'movie' || st.show.type === 'tv' || !ep.season)
  if (single) return resuming ? 'Resume' : 'Play'
  return (resuming ? 'Resume ' : 'Play ') + shortEp(ep)
}

function afterDetailMeta() {
  const st = detailState
  if (!st) return
  if (st.season == null && st.episodes.length) st.season = initialEpisode(st)?.season ?? 1
  paintDetail()
  if (st.sync) {
    const sync = st.sync
    st.sync = null
    const ep = st.episodes.find(item => item.id === sync.episodeId) ||
      (sync.episodeId ? null : st.episodes[0])
    if (ep) playEpisode(ep, sync.position || 0)
    else notify('That episode is not available here')
    return
  }
  if (st.playNow) {
    st.playNow = false
    const ep = initialEpisode(st)
    if (ep) playEpisode(ep)
  }
}

function openTrailer(videoId) {
  if (!/^[\w-]{11}$/.test(videoId)) return
  if (window.Android?.trailer) return Android.trailer(videoId)
  window.open('https://www.youtube.com/watch?v=' + videoId, '_blank', 'noopener')
}

function paintDetail() {
  const st = detailState
  if (!st) return
  const show = st.show
  const meta = st.meta || {}
  const title = meta.name || show.title || ''
  main.replaceChildren()
  const view = el('div', main, '', 'detail')

  /* Hero artwork */
  const hero = el('div', view, '', 'detail-hero')
  const backdrop = [meta.background, show.background, show.poster].find(valid)
  if (backdrop) {
    const image = el('img', hero, '', 'detail-backdrop')
    image.alt = ''
    image.src = backdrop
    image.onerror = () => { image.onerror = null; if (valid(show.poster)) image.src = show.poster }
  }
  el('div', hero, '', 'detail-shade')
  const backButton = el('button', hero, '‹  Back', 'detail-back')
  backButton.setAttribute('aria-label', 'Back')
  backButton.onclick = () => closeDetail()
  const head = el('div', hero, '', 'detail-head')
  if (valid(meta.logo)) {
    const logo = el('img', head, '', 'detail-logo')
    logo.alt = title
    logo.src = meta.logo
    logo.onerror = () => {
      const fallback = document.createElement('h1')
      fallback.textContent = title
      logo.replaceWith(fallback)
    }
  } else {
    el('h1', head, title)
  }
  const kind = { movie:'Movie', series:'Series', tv:'Live TV', other:'Video' }[show.type] || ''
  const rating = meta.imdbRating || show.rating
  const genres = listOf(meta.genres || meta.genre || show.genre).slice(0, 3)
  const line = [kind, meta.releaseInfo || meta.year || show.year, rating && '★ ' + rating, meta.runtime, meta.status, genres.join(', ')]
  el('p', head, line.filter(Boolean).join('  ·  '), 'detail-meta-line')

  const actions = el('div', head, '', 'detail-actions')
  const playBtn = button(actions, playLabel(st), () => {
    const latest = detailState
    if (!latest || latest.loading || !latest.episodes || !latest.episodes.length) return
    playEpisode(initialEpisode(latest))
  }, 'primary', 'Play')
  playBtn.disabled = st.loading || !st.episodes || !st.episodes.length

  function paintSaved(target, active) {
    target.replaceChildren()
    target.append(document.createTextNode(active ? 'Saved' : 'My list'))
    icon(target, active ? 'Added' : 'Plus')
  }
  const listBtn = button(actions, '', () => {
    const active = saved.includes(show.title)
    saved = active ? saved.filter(name => name !== show.title) : saved.concat(show.title)
    write('saved', saved)
    paintSaved(listBtn, !active)
    notify(!active ? 'Added to My list' : 'Removed from My list')
  }, 'secondary')
  paintSaved(listBtn, saved.includes(show.title))

  if (show.episodes && show.episodes.length) {
    button(actions, 'Download all', () => queue(show), 'secondary', 'Downloads')
  }

  /* Playback panel (kept alive across repaints while playing) */
  view.append(st.panel)

  const synopsis=meta.description||show.description
  if(synopsis){
    el('h2',view,'Synopsis')
    el('p',view,synopsis,'board-synopsis')
  }
  const tabs=el('div',view,'','board-chips detail-tabs')
  const section=(label,selector)=>button(tabs,label,()=>{
    for(const item of tabs.children)item.classList.toggle('selected',item.textContent===label)
    view.querySelector(selector)?.scrollIntoView({behavior:'smooth',block:'start'})
  })
  section('Details','.board-synopsis,.facts').classList.add('selected')
  if(show.type==='series')section('Episodes','.episode-list,.season-bar')
  if((meta.trailers||meta.trailerStreams||[]).length) section('Trailers','.trailer-rail')
  section('More Like This','.board-related')
  /* Cast */
  if (pref('detailCast') && Array.isArray(meta.cast) && meta.cast.length) {
    el('h2', view, 'Cast')
    const rail = el('div', view, '', 'cast-rail')
    for (const entry of meta.cast.slice(0, 14)) {
      const name = typeof entry === 'string' ? entry : (entry?.name || '')
      if (!name) continue
      const card = el('div', rail, '', 'cast-card')
      const avatar = el('div', card, initials(name), 'cast-avatar')
      avatar.style.background = avatarColor(name)
      el('span', card, name)
    }
  }

  /* Trailers */
  const trailers = (meta.trailers || meta.trailerStreams || [])
    .map(item => item.source || item.ytId)
    .filter(id => id && /^[\w-]{11}$/.test(id))
  if (pref('detailTrailers') && trailers.length) {
    el('h2', view, 'Trailers')
    const rail = el('div', view, '', 'trailer-rail')
    trailers.slice(0, 8).forEach((id, index) => {
      const card = el('button', rail, '', 'trailer-card')
      card.setAttribute('aria-label', 'Play trailer ' + (index + 1))
      const image = el('img', card)
      image.alt = ''
      image.loading = 'lazy'
      image.src = 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'
      image.onerror = () => { image.onerror = null; image.src = 'https://i.ytimg.com/vi/' + id + '/mqdefault.jpg' }
      el('span', card, 'Trailer ' + (index + 1))
      card.onclick = () => openTrailer(id)
    })
  }

  /* Episodes */
  renderDetailEpisodes(view, st)

  /* Upcoming episodes with reminders */
  if (pref('alerts') && st.upcoming && st.upcoming.length) {
    el('h2', view, 'Upcoming')
    for (const ep of st.upcoming) {
      const card = el('div', view, '', 'episode-card upcoming')
      const body = el('div', card, '', 'episode-body')
      const top = el('div', body, '', 'episode-top')
      el('b', top, shortEp(ep))
      el('span', top, formatDate(ep.released))
      el('h3', body, ep.title)
      if (ep.overview) el('p', body, ep.overview)
      const tools = el('div', body, '', 'episode-tools')
      const active = reminderActive(ep)
      const remind = button(tools, active ? 'Reminder set' : 'Remind me', (event) => {
        event.stopPropagation()
        toggleReminder(show, ep)
        paintDetail()
      }, 'secondary')
      if (active) remind.classList.add('active')
    }
  }

  /* Show details */
  el('h2', view, 'Details')
  const facts = el('div', view, '', 'facts')
  const rows = [
    ['Director', listOf(meta.director).join(', ')],
    ['Writer', listOf(meta.writer).join(', ')],
    ['Country', meta.country],
    ['Status', meta.status],
    ['Awards', meta.awards],
    ['Released', formatDate(meta.released)],
    ['Genres', listOf(meta.genres || meta.genre || show.genre).join(', ')]
  ]
  for (const [label, value] of rows) {
    if (!value) continue
    const fact = el('div', facts)
    el('b', fact, label)
    el('span', fact, Array.isArray(value) ? value.join(', ') : String(value))
  }
  if (!facts.children.length) facts.remove()
  const related=el('section',view,'','board-related')
  const genre=genres[0]
  const others=titles().filter(item=>item.title!==show.title&&item.type===show.type)
  boardShelf(related,'More Like This',others.sort((a,b)=>Number(matchesGenre(b,genre))-Number(matchesGenre(a,genre))).slice(0,12))
  if (st.failed) el('p', view, 'Some details could not be loaded right now. Check your connection and try again.', 'set-hint')
}

function renderDetailEpisodes(view, st) {
  const episodes = st.episodes || []
  if (!episodes.length) return
  const show = st.show
  const single = episodes.length === 1 && (show.type === 'movie' || show.type === 'tv' || !episodes[0].season)
  if (single) return
  el('h2', view, 'Episode Previews')
  const seasons = [...new Set(episodes.map(ep => ep.season).filter(season => season != null))]
  if (seasons.length > 1) {
    const bar = el('div', view, '', 'season-bar')
    for (const season of seasons) {
      const pill = button(bar, season === 0 ? 'Specials' : 'Season ' + season, () => {
        const latest = detailState
        if (!latest) return
        latest.season = season
        paintDetail()
      }, '')
      pill.classList.toggle('active', season === st.season)
    }
  }
  const list = el('div', view, '', 'episode-list')
  for (const ep of episodes) {
    if (seasons.length > 1 && ep.season !== st.season) continue
    const card = el('div', list, '', 'episode-card' + (st.current && st.current.id === ep.id ? ' playing' : ''))
    card.dataset.ep = String(ep.id)
    if (pref('detailImages') && valid(ep.thumbnail)) {
      const image = el('img', card)
      image.alt = ''
      image.loading = 'lazy'
      image.src = ep.thumbnail
      image.onerror = () => image.remove()
    }
    const body = el('div', card, '', 'episode-body')
    const top = el('div', body, '', 'episode-top')
    el('b', top, shortEp(ep))
    if (ep.rating) el('span', top, '★ ' + ep.rating)
    if (ep.released) el('span', top, formatDate(ep.released))
    el('h3', body, ep.title || '')
    if (ep.overview) el('p', body, ep.overview)
    const tools = el('div', body, '', 'episode-tools')
    button(tools, st.current && st.current.id === ep.id ? 'Playing' : 'Play', (event) => {
      event.stopPropagation()
      playEpisode(ep)
    }, 'secondary','Play')
    if (ep.url) {
      const index = Number(ep.id)
      button(tools, 'Download', (event) => {
        event.stopPropagation()
        queue(show, index)
      }, 'secondary')
    }
    card.onclick = () => playEpisode(ep)
  }
}

function playEpisode(ep, position) {
  const st = detailState
  if (!st || !st.episodes || !ep) return
  st.current = ep
  if (!st.episodes.some(item => item.id === ep.id)) st.episodes.push(ep)
  const index = st.episodes.indexOf(ep)
  const next = st.episodes[index + 1] || null
  st.panel.hidden = false
  const options = {}
  if (position !== undefined) options.startPos = position
  if (next) options.playNext = () => { if (detailState === st) playEpisode(next) }
  startPlayback(st.panel, st.show, ep, next, options)
  try { st.panel.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }
  catch { st.panel.scrollIntoView() }
  document.querySelectorAll('.episode-card').forEach(node => {
    node.classList.toggle('playing', node.dataset.ep === String(ep.id))
  })
}
