// Watch party: presence and playback sync over a public ntfy relay.
// Subscribes with EventSource (SSE) and falls back to JSON polling.
const PARTY_RELAYS = ['https://ntfy.envs.net', 'https://ntfy.adminforge.de', 'https://ntfy.mzte.de']
const PARTY_STORE = 'reelora:party'
let party = null

function partyClientId() {
  let id = ''
  try { id = sessionStorage.getItem('reelora:cid') || '' } catch {}
  if (!id) {
    id = Math.random().toString(36).slice(2, 10)
    try { sessionStorage.setItem('reelora:cid', id) } catch {}
  }
  return id
}

function partyName() {
  const profile = typeof activeProfile === 'function' ? activeProfile() : null
  if (!profile) return 'Guest'
  return (profile.emoji ? profile.emoji + ' ' : '') + (profile.name || 'Guest')
}

function makePartyCode() {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789'
  let code = ''
  for (let i = 0; i < 6; i++) code += alphabet[Math.floor(Math.random() * alphabet.length)]
  return code
}

function joinParty(code, host = false, relay, silent = false) {
  const clean = String(code || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12)
  if (clean.length < 4) {
    if (!silent) notify('Party code is too short')
    return
  }
  partyLeave(true)
  const base = PARTY_RELAYS.includes(relay) ? relay : PARTY_RELAYS[0]
  const me = partyClientId()
  party = {
    code: clean, topic: 'reelora-party-' + clean, relay: base, host,
    follow: !host, connected: 'connecting', joined: false, members: {}, now: null,
    seenIds: new Set(), lastState: null, lastFollowAttempt: 0,
    es: null, pollTimer: null, pingTimer: null, esFallback: null, polling: false,
    startedAt: Math.floor(Date.now() / 1000) - 30, sinceTs: Date.now() - 10000, since: ''
  }
  party.members[me] = { id: me, name: partyName(), ts: Date.now() }
  try { localStorage.setItem(PARTY_STORE, JSON.stringify({ code: clean, host, relay: base })) } catch {}
  partyConnect(party)
  if (settingsView === 'party') paintSettings()
  if (!silent) notify(host ? 'Party created · code ' + clean.toUpperCase() : 'Joined party ' + clean.toUpperCase())
}

function partyLeave(quiet) {
  const p = party
  if (!p) return
  const me = partyClientId()
  try {
    fetch(p.relay + '/' + p.topic, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      body: JSON.stringify({ y: 'bye', id: me, u: partyName(), ts: Date.now() })
    }).catch(() => {})
  } catch {}
  party = null
  try { localStorage.removeItem(PARTY_STORE) } catch {}
  clearInterval(p.pingTimer)
  clearTimeout(p.pollTimer)
  clearTimeout(p.esFallback)
  if (p.es) { try { p.es.close() } catch {} }
  if (!quiet && settingsView === 'party') paintSettings()
}

function partyConnect(p) {
  if (!p) return
  if (typeof EventSource === 'function') {
    try {
      const es = new EventSource(p.relay + '/' + p.topic + '/sse?since=' + p.startedAt)
      p.es = es
      es.onopen = () => {
        if (party !== p) return
        p.connected = 'connected'
        clearTimeout(p.esFallback)
        partyAnnounce(p)
        paintPartyLive()
      }
      es.onmessage = event => {
        if (party !== p) return
        try { partyEnvelope(JSON.parse(event.data)) } catch {}
      }
      const fallBack = () => {
        if (party !== p || p.es !== es) return
        if (p.connected === 'connected' && es.readyState !== 2) return
        try { es.close() } catch {}
        p.es = null
        partyStartPolling(p)
      }
      es.onerror = () => {
        if (party !== p) return
        p.connected = 'offline'
        paintPartyLive()
        if (es.readyState === 2) { fallBack(); return }
        // EventSource retries by itself; if it never comes back, switch to polling.
        clearTimeout(p.esFallback)
        p.esFallback = setTimeout(() => {
          if (party === p && p.connected !== 'connected' && p.es === es) fallBack()
        }, 7000)
      }
      // If SSE is blocked entirely it may sit in CONNECTING forever.
      p.esFallback = setTimeout(() => {
        if (party === p && p.connected !== 'connected' && p.es === es) fallBack()
      }, 6000)
      clearInterval(p.pingTimer)
      p.pingTimer = null
      startPartyPing(p)
      return
    } catch { /* fall back to polling below */ }
  }
  partyStartPolling(p)
  startPartyPing(p)
}

function partyAnnounce(p) {
  if (!p || p.joined) return
  p.joined = true
  partySend({ y: 'join' })
  partySend({ y: 'ping' })
}

function partyStartPolling(p) {
  if (!p || p.polling) return
  p.polling = true
  p.joined = false
  p.connected = 'connecting'
  clearInterval(p.pingTimer)
  p.pingTimer = null
  startPartyPing(p)
  const poll = async () => {
    if (party !== p) return
    let delay = 10000
    try {
      const since = p.since || String(p.startedAt)
      const res = await fetch(p.relay + '/' + p.topic + '/json?poll=1&since=' + encodeURIComponent(since), { cache: 'no-store' })
      if (!res.ok) throw Error()
      const text = await res.text()
      p.connected = 'connected'
      for (const line of text.split('\n')) {
        if (!line.trim()) continue
        let envelope
        try { envelope = JSON.parse(line) } catch { continue }
        if (envelope.id) p.since = envelope.id
        partyEnvelope(envelope)
      }
      partyAnnounce(p)
    } catch {
      p.connected = 'offline'
      delay = 15000
    }
    paintPartyLive()
    if (party === p) p.pollTimer = setTimeout(poll, delay)
  }
  poll()
}

function startPartyPing(p) {
  if (!p || p.pingTimer) return
  p.pingTimer = setInterval(() => {
    if (party !== p) return
    partySend({ y: 'ping' })
    partyPrune()
  }, p.polling ? 25000 : 15000)
}

function partyPrune() {
  const p = party
  if (!p) return
  const me = partyClientId()
  const now = Date.now()
  const ttl = p.polling ? 70000 : 45000
  let changed = false
  for (const [id, member] of Object.entries(p.members)) {
    if (id === me) continue
    if (now - member.ts > ttl) {
      delete p.members[id]
      changed = true
    }
  }
  if (changed) paintPartyLive()
}

function partySend(obj) {
  const p = party
  if (!p) return
  const body = JSON.stringify({ ...obj, id: partyClientId(), u: partyName(), ts: Date.now() })
  fetch(p.relay + '/' + p.topic, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
    body
  }).catch(() => {})
}

function partyEnvelope(envelope) {
  const p = party
  if (!p || !envelope || envelope.event !== 'message' || typeof envelope.message !== 'string') return
  if (envelope.id) {
    if (p.seenIds.has(envelope.id)) return
    p.seenIds.add(envelope.id)
    if (p.seenIds.size > 250) {
      const recent = [...p.seenIds].slice(-120)
      p.seenIds = new Set(recent)
    }
  }
  try { partyReceive(JSON.parse(envelope.message)) } catch {}
}

function partyReceive(msg) {
  const p = party
  if (!p || !msg || typeof msg !== 'object' || !msg.y) return
  if (!msg.id || msg.id === partyClientId()) return
  if (Number(msg.ts) && Number(msg.ts) < p.sinceTs) return
  const member = p.members[msg.id] || { id: msg.id, name: msg.u || 'Guest', ts: 0 }
  member.name = msg.u || member.name || 'Guest'
  member.ts = Date.now()
  p.members[msg.id] = member
  if (msg.y === 'bye') {
    delete p.members[msg.id]
    paintPartyLive()
    return
  }
  if (msg.y === 'join') {
    partySend({ y: 'ping' })
    if (p.lastState && Date.now() - (p.lastState.ts || 0) < 600000) partySend(p.lastState)
    paintPartyLive()
    return
  }
  if (msg.y === 'state' && msg.tid) {
    const entry = { ...msg, recv: Date.now() }
    if (!p.now || entry.recv >= (p.now.recv || 0)) p.now = entry
    paintPartyLive()
    if (p.follow && msg.playing && entry.recv - p.lastFollowAttempt > 15000) {
      p.lastFollowAttempt = entry.recv
      partyFollow(entry)
    }
    return
  }
  paintPartyLive()
}

// Called by addons.js while a title is playing in the current session.
function partyBroadcast(event, session) {
  const p = party
  if (!p || !session || session.personal) return
  const show = session.show
  if (!show || !String(show.id || '').startsWith('tt')) return
  if (event === 'progress') {
    if (!session.id) return
    if (Date.now() - (p.lastBroadcast || 0) < (p.polling ? 18000 : 9000)) return
  }
  const ep = session.episode || {}
  const msg = {
    y: 'state',
    tid: String(show.id),
    type: show.type === 'movie' ? 'movie' : 'series',
    title: show.title || '',
    poster: valid(show.poster) ? show.poster : '',
    background: valid(show.background) ? show.background : '',
    ep: { id: ep.id || show.id, s: ep.season || 0, n: ep.number || 0, t: ep.title || '', l: ep.label || '' },
    pos: Math.max(0, Math.floor(session.position || 0)),
    playing: event === 'playing' || event === 'progress',
    ts: Date.now()
  }
  p.lastBroadcast = Date.now()
  p.lastState = msg
  partySend(msg)
}

function partyFollow(msg) {
  const p = party
  if (!p || !p.follow || !msg || !msg.tid) return
  const playing = currentPlayback
  if (playing) {
    // Already playing this exact episode, or busy with another stream: don't interrupt.
    if (playing.id) return
  }
  if (settingsView && settingsView !== 'party') return
  partyWatch(msg)
}

function partyWatch(msg) {
  if (!msg || !msg.tid) return
  const elapsed = msg.playing ? Math.max(0, Date.now() - (msg.recv || Date.now())) : 0
  const position = Math.max(0, (Number(msg.pos) || 0) + elapsed)
  const show = {
    title: msg.title || 'Watch party', id: msg.tid, type: msg.type === 'movie' ? 'movie' : 'series',
    poster: valid(msg.poster) ? msg.poster : '', background: valid(msg.background) ? msg.background : '',
    episodes: []
  }
  if (modal.open) modal.close()
  openDetail(show, false, { episodeId: msg.ep?.id || '', position })
}

function partyWatchLabel(now) {
  const ep = now.ep || {}
  return ep.l || ep.t || (now.type === 'movie' ? 'Movie' : 'Episode')
}

function paintPartyLive() {
  const box = document.getElementById('party-live')
  const p = party
  if (!box || !p) return
  box.replaceChildren()
  const status = el('div', box, '', 'party-status')
  el('span', status, p.host ? 'Hosting' : 'Joined', 'pill on')
  el('span', status,
    p.connected === 'connected' ? 'Connected' : p.connected === 'connecting' ? 'Connecting…' : 'Reconnecting…',
    'pill' + (p.connected === 'connected' ? ' on' : ''))
  el('span', status, Object.keys(p.members).length + ' in party', 'pill')

  el('p', box, 'Members', 'set-label')
  const me = partyClientId()
  const list = el('div', box, '', 'party-members')
  const members = Object.values(p.members).sort((a, b) => (a.id === me ? -1 : b.id === me ? 1 : 0))
  for (const member of members) {
    el('span', list, member.name + (member.id === me ? ' (you)' : ''), 'member-chip' + (member.id === me ? ' me' : ''))
  }
  if (members.length <= 1) el('p', box, 'Share the party code so friends can join.', 'set-hint')

  const now = p.now
  if (now) {
    const card = el('div', box, '', 'party-now')
    el('b', card, now.title || 'Now watching')
    el('small', card, partyWatchLabel(now) + ' · ' + (now.playing ? 'Playing' : 'Stopped'))
    const active = currentPlayback
    const same = Boolean(active && active.id && active.show && active.show.id === now.tid &&
      active.episode && (!now.ep?.id || active.episode.id === now.ep.id))
    if (now.playing) {
      const watch = button(card, same ? 'Watching now' : 'Watch together', () => partyWatch(now), 'primary')
      if (same) watch.disabled = true
    }
    el('small', card, 'Shared by ' + (p.members[now.id]?.name || now.u || 'a friend'), 'set-hint')
  } else if (p.host) {
    el('p', box, 'Open any title and press Play — everyone in the party will see it here.', 'set-hint')
  } else {
    el('p', box, 'Waiting for someone to start a title…', 'set-hint')
  }
}

function pageParty() {
  pageTitle(tr(SECTIONS[2].t))
  if (!party) {
    const create = el('section', main, '', 'set-card')
    el('p', create, 'Start a watch party and share the 6-character code. Everyone who joins shows up in the member list, and friends can follow what you play.', 'set-hint')
    button(create, 'Create a party', () => joinParty(makePartyCode(), true), 'primary')

    el('h2', main, 'Join with a code')
    const join = el('section', main, '', 'set-card')
    const input = el('input', join)
    input.placeholder = 'Enter party code'
    input.maxLength = 12
    input.autocapitalize = 'characters'
    const msg = el('p', join, '', 'set-hint')
    function doJoin() {
      const code = input.value.trim().toLowerCase().replace(/[^a-z0-9]/g, '')
      if (code.length < 4) {
        msg.textContent = 'Enter the full party code from your friend.'
        return
      }
      joinParty(code, false)
    }
    input.onkeydown = event => { if (event.key === 'Enter') doJoin() }
    button(join, 'Join party', doJoin, 'primary')
  } else {
    const room = el('section', main, '', 'set-card party-room')
    el('p', room, 'Party code', 'set-label')
    const line = el('div', room, '', 'party-code-line')
    el('b', line, party.code.toUpperCase(), 'party-code')
    button(line, 'Copy code', () => copyText(party.code.toUpperCase()), 'secondary')
    const live = el('div', room, '', 'party-live')
    live.id = 'party-live'
    paintPartyLive()

    if (!party.host) {
      const followCard = el('section', main, '', 'set-card')
      const followRow = el('div', followCard, '', 'set-row')
      const info = el('div', followRow, '', 'grow')
      el('b', info, 'Follow playback')
      el('small', info, 'Open the episode automatically when someone in the party starts watching')
      const sw = el('button', followRow, '', 'switch' + (party.follow ? ' on' : ''))
      sw.setAttribute('role', 'switch')
      sw.setAttribute('aria-checked', String(!!party.follow))
      sw.setAttribute('aria-label', 'Follow playback')
      sw.onclick = () => {
        if (!party) return
        party.follow = !party.follow
        sw.classList.toggle('on', party.follow)
        sw.setAttribute('aria-checked', String(party.follow))
      }
    }

    const leave = el('button', main, 'Leave party', 'secondary')
    leave.style.marginTop = '4px'
    pressAgain(leave, 'Leave party', () => {
      partyLeave()
      notify('Left party')
    })
  }
  el('p', main, 'Parties use a public ntfy relay with a random code. Anyone with the code can see party activity, so share it only with friends. No account is needed.', 'set-hint')
}

function initParty() {
  let saved = null
  try { saved = JSON.parse(localStorage.getItem(PARTY_STORE) || 'null') } catch {}
  if (saved?.code) joinParty(saved.code, !!saved.host, saved.relay, true)
  setInterval(partyPrune, 10000)
  window.addEventListener('beforeunload', () => {
    if (!party) return
    try {
      const body = JSON.stringify({ y: 'bye', id: partyClientId(), u: partyName(), ts: Date.now() })
      if (navigator.sendBeacon) {
        navigator.sendBeacon(party.relay + '/' + party.topic, body)
      } else {
        fetch(party.relay + '/' + party.topic, { method: 'POST', body, keepalive: true, headers: { 'Content-Type': 'text/plain;charset=UTF-8' } }).catch(() => {})
      }
    } catch {}
  })
}
