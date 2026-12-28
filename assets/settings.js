// Settings, profiles, reminders and tracking integrations.
const SETTINGS_KEY = 'reelora:settings'
const PROFILES_KEY = 'reelora:profiles'
const REMINDERS_KEY = 'reelora:reminders'
const TRAKT_KEY = 'reelora:trakt'

const DEFAULTS = {
  accent: 'red', theme: 'dark', lang: 'en', cardSize: 'standard',
  hero: true, homeContinue: true, homeSources: true, homeAddons: true,
  detailCast: true, detailTrailers: true, detailImages: true,
  preferHd: true, quality: 'auto', maxTries: 6,
  navSeries: true, navLibrary: true, navDownloads: true, tapPlays: false,
  autoPlayNext: true, rememberPosition: true,
  sourceMovies: true, sourceSeries: true,
  startupLastTab: false, autoRefresh: true, alerts: true
}
const ACCENTS = {
  red:    { label: 'Reelora Red',  color: '#ff243d' },
  blue:   { label: 'Ocean Blue',   color: '#3793ff' },
  violet: { label: 'Violet',       color: '#9d6bff' },
  green:  { label: 'Emerald',      color: '#27c27c' },
  amber:  { label: 'Amber',        color: '#ffa726' }
}
const THEMES = {
  dark:     { label: 'Dark',         bg: '#080809', panel: '#101012', card: '#131316', line: '#242428' },
  oled:     { label: 'OLED Black',   bg: '#000000', panel: '#08080a', card: '#0c0c0f', line: '#1b1b20' },
  midnight: { label: 'Midnight',     bg: '#0b0f1a', panel: '#101624', card: '#141b2c', line: '#212b40' },
  charcoal: { label: 'Charcoal',     bg: '#141416', panel: '#1b1b1f', card: '#202025', line: '#2e2e35' }
}

function loadPrefs() {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') } }
  catch { return { ...DEFAULTS } }
}
let prefs = loadPrefs()

function pref(name) { return prefs[name] }
function savePrefs() { localStorage.setItem(SETTINGS_KEY, JSON.stringify(prefs)) }
function setPref(name, value) {
  prefs[name] = value
  savePrefs()
  applyPrefs()
}
function resetPrefs() {
  prefs = { ...DEFAULTS }
  savePrefs()
  applyPrefs()
}
function applyPrefs() {
  const root = document.documentElement
  const accent = ACCENTS[prefs.accent] || ACCENTS.red
  const theme = THEMES[prefs.theme] || THEMES.dark
  root.style.setProperty('--red', accent.color)
  root.style.setProperty('--accent', accent.color)
  root.style.setProperty('--bg', theme.bg)
  root.style.setProperty('--panel', theme.panel)
  root.style.setProperty('--card', theme.card)
  root.style.setProperty('--line', theme.line)
  root.style.setProperty('--card-w',
    prefs.cardSize === 'compact' ? 'clamp(104px,29vw,140px)' :
    prefs.cardSize === 'large' ? 'clamp(150px,43vw,210px)' : 'clamp(124px,34vw,165px)')
  root.lang = prefs.lang
}

/* ---------- Language (navigation + Settings labels) ---------- */
const NAV_TEXT = {
  en: { Home:'Home', Series:'Series', Library:'Library', Downloads:'Downloads', Search:'Search' },
  hi: { Home:'होम', Series:'सीरीज़', Library:'लाइब्रेरी', Downloads:'डाउनलोड', Search:'खोज' },
  ur: { Home:'ہوم', Series:'سیریز', Library:'لائبریری', Downloads:'ڈاؤن لوڈز', Search:'تلاش' }
}
function navText(tab) { return NAV_TEXT[prefs.lang]?.[tab] || tab }
function tr(text) {
  if (!text) return ''
  if (typeof text === 'string') return text
  return text[prefs.lang] || text.en
}

const SETTINGS_TITLE = { en:'Settings', hi:'सेटिंग्स', ur:'سیٹنگز' }
const SECTIONS = [
  { id:'account', icon:'user',
    t:{ en:'Account', hi:'खाता', ur:'اکاؤنٹ' },
    s:{ en:'Account and sync status', hi:'खाता और सिंक स्थिति', ur:'اکاؤنٹ اور سنک اسٹیٹس' } },
  { id:'profiles', icon:'profiles',
    t:{ en:'Switch Profile', hi:'प्रोफ़ाइल बदलें', ur:'پروفائل تبدیل کریں' },
    s:{ en:'Change to a different profile.', hi:'दूसरी प्रोफ़ाइल पर जाएँ।', ur:'دوسری پروفائل پر جائیں۔' } },
  { id:'party', icon:'party',
    t:{ en:'Watch party', hi:'वॉच पार्टी', ur:'واچ پارٹی' },
    s:{ en:'Join friends with a party code', hi:'पार्टी कोड से दोस्तों के साथ देखें', ur:'پارٹی کوڈ سے دوستوں کے ساتھ دیکھیں' } },
  { id:'appearance', icon:'appearance',
    t:{ en:'Appearance', hi:'दिखावट', ur:'ظاہری شکل' },
    s:{ en:'Themes, app icon, and language', hi:'थीम, ऐप आइकन और भाषा', ur:'تھیمز، ایپ آئیکن اور زبان' } },
  { id:'layout', icon:'layout',
    t:{ en:'Layout', hi:'लेआउट', ur:'لے آؤٹ' },
    s:{ en:'Home, cards, details, streams, and navigation', hi:'होम, कार्ड, विवरण, स्ट्रीम और नेविगेशन', ur:'ہوم، کارڈز، تفصیلات، اسٹریمز اور نیویگیشن' } },
  { id:'discovery', icon:'discovery',
    t:{ en:'Content & Discovery', hi:'सामग्री और खोज', ur:'مواد اور دریافت' },
    s:{ en:'Manage addons and discovery sources.', hi:'ऐड-ऑन और खोज स्रोत प्रबंधित करें।', ur:'ایڈ آنز اور دریافت ذرائع کا انتظام کریں۔' } },
  { id:'playback', icon:'playback',
    t:{ en:'Playback', hi:'प्लेबैक', ur:'پلے بیک' },
    s:{ en:'Player, subtitles, and auto-play', hi:'प्लेयर, सब्टाइटल और ऑटो-प्ले', ur:'پلیئر، سب ٹائٹلز اور آٹو پلے' } },
  { id:'integrations', icon:'integrations',
    t:{ en:'Integrations', hi:'एकीकरण', ur:'انٹیگریشنز' },
    s:{ en:'Manage available integrations', hi:'उपलब्ध एकीकरण प्रबंधित करें', ur:'دستیاب انٹیگریشنز کا انتظام کریں' } },
  { id:'tracking', icon:'tracking',
    t:{ en:'Tracking', hi:'ट्रैकिंग', ur:'ٹریکنگ' },
    s:{ en:'Connect tracking providers and choose which one powers your Library and Continue Watching.',
        hi:'ट्रैकिंग प्रदाता जोड़ें और चुनें कौन आपकी लाइब्रेरी और कंटिन्यू वॉचिंग चलाए।',
        ur:'ٹریکنگ پرووائیڈرز جوڑیں اور منتخب کریں کون آپ کی لائبریری اور کنٹینیو واچنگ چلائے۔' } },
  { id:'notifications', icon:'notifications',
    t:{ en:'Notifications', hi:'सूचनाएँ', ur:'اطلاعات' },
    s:{ en:'Manage episode release alerts and send a test notification.',
        hi:'एपिसोड रिलीज़ अलर्ट प्रबंधित करें और टेस्ट सूचना भेजें।',
        ur:'ایپی سوڈ ریلیز الرٹس سنبھالیں اور ٹیسٹ نوٹیفکیشن بھیجیں۔' } },
  { id:'advanced', icon:'advanced',
    t:{ en:'Advanced', hi:'उन्नत', ur:'ایڈوانسڈ' },
    s:{ en:'Startup and profile behavior.', hi:'स्टार्टअप और प्रोफ़ाइल व्यवहार।', ur:'اسٹارٹ اپ اور پروفائل رویہ۔' } },
  { id:'about', icon:'about',
    t:{ en:'About', hi:'ऐप के बारे में', ur:'ایپ کے بارے میں' },
    s:{ en:'App info, updates, and acknowledgements', hi:'ऐप जानकारी, अपडेट और आभार', ur:'ایپ کی معلومات، اپڈیٹس اور تعریفیں' } }
]
const SETTINGS_GROUPS = [
  ['account', 'profiles', 'party'],
  ['appearance', 'layout'],
  ['discovery', 'playback'],
  ['integrations', 'tracking'],
  ['notifications', 'advanced', 'about']
]
const SETTING_ICONS = {
  user: 'M12 12A4 4 0 1 0 12 4A4 4 0 1 0 12 12ZM5 20C5 16.5 8 14.5 12 14.5C16 14.5 19 16.5 19 20',
  profiles: 'M9 11A3.5 3.5 0 1 0 9 4A3.5 3.5 0 1 0 9 11ZM2 20C2 16.5 5 14.5 9 14.5C13 14.5 16 16.5 16 20M16 4.6A3.5 3.5 0 0 1 16 11.3M18 14.8C20.4 15.5 22 17.3 22 20',
  party: 'M7 11A3 3 0 1 0 7 5A3 3 0 1 0 7 11ZM17 11A3 3 0 1 0 17 5A3 3 0 1 0 17 11ZM12 13A3 3 0 1 0 12 7A3 3 0 1 0 12 13ZM1.5 20C1.5 16.5 4.5 14.5 7.5 14.5M22.5 20C22.5 16.5 19.5 14.5 16.5 14.5M7.5 20C7.5 16 9.5 14 12 14C14.5 14 16.5 16 16.5 20',
  appearance: 'M12 3A9 9 0 1 0 12 21C13.5 21 14.2 19.8 14 18.5C13.7 17 15 16 16.5 16H18.5A2.5 2.5 0 0 0 21 13.5C21 7.7 17 3 12 3ZM7.5 11.5H7.51M10.5 8H10.51M14.5 8H14.51M17 11.5H17.01',
  layout: 'M4 4H10V10H4ZM14 4H20V10H14ZM4 14H10V20H4ZM14 14H20V20H14Z',
  discovery: 'M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3ZM15.5 8.5L13.5 13.5L8.5 15.5L10.5 10.5Z',
  playback: 'M6 3L21 12L6 21Z',
  integrations: 'M10 13A5 5 0 0 0 17 13L20 10A5 5 0 0 0 13 3L11.5 4.5M14 11A5 5 0 0 0 7 11L4 14A5 5 0 0 0 11 21L12.5 19.5',
  tracking: 'M20 12A8 8 0 1 1 17.6 6.3M20 3V8H15',
  notifications: 'M18 9A6 6 0 0 0 6 9C6 15 3.5 16.5 3.5 16.5H20.5C20.5 16.5 18 15 18 9ZM10 20A2.2 2.2 0 0 0 14 20',
  advanced: 'M14.7 6.3A4 4 0 0 0 8.9 8.2L3 14.1V21H9.9L15.8 15.1A4 4 0 0 0 17.7 9.3L20 7L17 4Z',
  about: 'M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3ZM12 11V16M12 7.5H12.01'
}
function svgIcon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  const path = document.createElementNS(svg.namespaceURI, 'path')
  path.setAttribute('d', SETTING_ICONS[name] || (typeof paths !== 'undefined' && paths[name]) || '')
  svg.append(path)
  return svg
}

/* ---------- Profiles (device-local) ---------- */
function readProfiles() {
  let data
  try { data = JSON.parse(localStorage.getItem(PROFILES_KEY) || 'null') } catch { data = null }
  if (!data || !Array.isArray(data.list) || !data.list.length) {
    let savedList = []
    try { savedList = JSON.parse(localStorage.getItem('saved') || '[]') } catch { savedList = [] }
    data = { active: 'p1', list: [{ id: 'p1', name: 'Guest', emoji: '🙂', saved: savedList, watch: collectWatch() }] }
    localStorage.setItem(PROFILES_KEY, JSON.stringify(data))
  }
  return data
}
function collectWatch() {
  const watch = {}
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key && key.startsWith('watch:')) watch[key] = localStorage.getItem(key)
  }
  return watch
}
function activeProfile() {
  const data = readProfiles()
  return data.list.find(item => item.id === data.active) || data.list[0]
}
function snapshotActiveProfile() {
  const data = readProfiles()
  const profile = data.list.find(item => item.id === data.active)
  if (!profile) return data
  try { profile.saved = JSON.parse(localStorage.getItem('saved') || '[]') } catch { profile.saved = [] }
  profile.watch = collectWatch()
  localStorage.setItem(PROFILES_KEY, JSON.stringify(data))
  return data
}
function mirrorProfileKey(key) {
  const data = readProfiles()
  const profile = data.list.find(item => item.id === data.active)
  if (!profile) return
  if (key === 'saved') {
    try { profile.saved = JSON.parse(localStorage.getItem('saved') || '[]') } catch { profile.saved = [] }
  } else if (key.startsWith('watch:')) {
    profile.watch = profile.watch || {}
    profile.watch[key] = localStorage.getItem(key)
  }
  localStorage.setItem(PROFILES_KEY, JSON.stringify(data))
}
function bootstrapProfiles() {
  const data = readProfiles()
  const profile = data.list.find(item => item.id === data.active) || data.list[0]
  localStorage.setItem('saved', JSON.stringify(profile.saved || []))
  for (let i = localStorage.length - 1; i >= 0; i--) {
    const key = localStorage.key(i)
    if (key && key.startsWith('watch:')) localStorage.removeItem(key)
  }
  for (const [key, value] of Object.entries(profile.watch || {})) {
    if (typeof value === 'string') localStorage.setItem(key, value)
  }
}
function switchProfile(id) {
  snapshotActiveProfile()
  const data = readProfiles()
  if (!data.list.some(item => item.id === id)) return
  data.active = id
  localStorage.setItem(PROFILES_KEY, JSON.stringify(data))
  location.reload()
}
function createProfile(name, emoji) {
  snapshotActiveProfile()
  const data = readProfiles()
  const id = 'p' + Date.now().toString(36)
  data.list.push({ id, name: name || 'Profile', emoji: emoji || '🙂', saved: [], watch: {} })
  data.active = id
  localStorage.setItem(PROFILES_KEY, JSON.stringify(data))
  location.reload()
}
function deleteProfile(id) {
  const data = readProfiles()
  if (data.list.length <= 1) return
  data.list = data.list.filter(item => item.id !== id)
  if (data.active === id) data.active = data.list[0].id
  localStorage.setItem(PROFILES_KEY, JSON.stringify(data))
  location.reload()
}

/* ---------- Helpers ---------- */
function watchEntry(show) {
  try { return JSON.parse(localStorage.getItem('watch:' + (show.id || show.title)) || 'null') }
  catch { return null }
}
function continueWatching(list) {
  return list.filter(show => {
    const entry = watchEntry(show)
    return entry && entry.position > 15000
  })
}
function countProgress() {
  let count = 0
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (!key || !key.startsWith('watch:')) continue
    try { if ((JSON.parse(localStorage.getItem(key)).position || 0) > 0) count++ } catch {}
  }
  return count
}
function storageSize() {
  let total = 0
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    total += (key.length + (localStorage.getItem(key) || '').length) * 2
  }
  return total
}
function formatBytes(n) {
  return n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'
}
function openExternal(url) {
  if (window.Android?.openLink) return Android.openLink(url)
  window.open(url, '_blank', 'noopener')
}
async function copyText(text, node) {
  const value = String(text == null ? '' : text)
  try { await navigator.clipboard.writeText(value); notify('Copied to clipboard'); return } catch {}
  try {
    let area = node && typeof node.select === 'function' ? node : null
    if (!area) {
      area = document.createElement('textarea')
      area.value = value
      area.setAttribute('readonly', '')
      area.style.position = 'fixed'
      area.style.opacity = '0'
      area.style.pointerEvents = 'none'
      document.body.append(area)
    }
    area.focus()
    area.select()
    if (area.setSelectionRange) area.setSelectionRange(0, area.value.length)
    const ok = document.execCommand('copy')
    if (!node || node !== area) area.remove()
    notify(ok ? 'Copied to clipboard' : 'Select the text and copy it')
  } catch {
    notify('Select the text and copy it')
  }
}
function pressAgain(node, label, action) {
  let armed = false
  let timer = null
  node.onclick = () => {
    if (armed) {
      clearTimeout(timer)
      armed = false
      node.textContent = label
      action()
      return
    }
    armed = true
    node.textContent = 'Tap again to confirm'
    timer = setTimeout(() => { armed = false; node.textContent = label }, 3000)
  }
  return node
}
function pageTitle(title) {
  const top = el('div', main, '', 'page-bar')
  button(top, '‹  Back', () => settingsBack(), 'ghost')
  el('h1', main, title, 'page-title')
}
function toggleRow(parent, title, sub, key, after) {
  const line = el('div', parent, '', 'set-row')
  const info = el('div', line, '', 'grow')
  el('b', info, title)
  if (sub) el('small', info, sub)
  const sw = el('button', line, '', 'switch' + (pref(key) ? ' on' : ''))
  sw.setAttribute('role', 'switch')
  sw.setAttribute('aria-checked', String(!!pref(key)))
  sw.setAttribute('aria-label', title)
  sw.onclick = () => {
    setPref(key, !pref(key))
    sw.classList.toggle('on', !!prefs[key])
    sw.setAttribute('aria-checked', String(!!prefs[key]))
    if (after) after(prefs[key])
  }
  return sw
}
function segments(parent, options, current, onPick) {
  const bar = el('div', parent, '', 'segments')
  for (const [value, label] of options) {
    const b = button(bar, label, () => {
      for (const child of bar.children) child.classList.toggle('active', child.dataset.value === String(value))
      onPick(value)
    }, '')
    b.dataset.value = String(value)
    b.classList.toggle('active', String(current) === String(value))
  }
  return bar
}
function statBox(parent, value, label) {
  const box = el('div', parent, '', 'stat')
  el('b', box, String(value))
  el('small', box, label)
  return box
}
function infoRow(parent, title, sub, pillText, pillClass) {
  const line = el('div', parent, '', 'set-row')
  const info = el('div', line, '', 'grow')
  el('b', info, title)
  if (sub) el('small', info, sub)
  if (pillText) el('span', line, pillText, 'pill' + (pillClass ? ' ' + pillClass : ''))
  return line
}

/* ---------- Backup ---------- */
const BACKUP_SKIP = ['discover', 'reelora:lastPage']
function backupData() {
  const data = {}
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (!key || BACKUP_SKIP.includes(key)) continue
    data[key] = localStorage.getItem(key)
  }
  return JSON.stringify({ app: 'Reelora', version: '1.5', exported: new Date().toISOString(), data }, null, 1)
}
function restoreData(text) {
  const parsed = JSON.parse(text)
  if (!parsed || parsed.app !== 'Reelora' || !parsed.data || typeof parsed.data !== 'object') throw Error('Invalid backup')
  for (const [key, value] of Object.entries(parsed.data)) {
    if (typeof value === 'string') localStorage.setItem(key, value)
  }
  location.reload()
}

/* ---------- Settings routing ---------- */
let settingsView = null

function openSettings(view = 'root') {
  if (modal.open) modal.close()
  if (currentPlayback) stopSelection()
  detailState = null
  document.body.classList.remove('detail-open')
  settingsView = view
  paintSettings()
}
function paintSettings() {
  if (!settingsView) return
  main.replaceChildren()
  $('nav').replaceChildren()
  window.scrollTo(0, 0)
  if (settingsView === 'root') renderSettingsHub()
  else renderSettingsPage(settingsView)
}
function settingsBack() {
  if (!settingsView) return false
  if (settingsView !== 'root') {
    settingsView = 'root'
    paintSettings()
    return true
  }
  settingsView = null
  render(page)
  return true
}
function renderSettingsPage(view) {
  const pages = {
    account: pageAccount, profiles: pageProfiles, party: pageParty,
    appearance: pageAppearance, layout: pageLayout, discovery: pageDiscovery,
    playback: pagePlayback, integrations: pageIntegrations, tracking: pageTracking,
    notifications: pageNotifications, advanced: pageAdvanced, about: pageAbout
  }
  const build = pages[view]
  if (!build) { settingsView = 'root'; renderSettingsHub(); return }
  build()
}
function renderSettingsHub() {
  const view = el('div', main, '', 'settings-page')
  el('h1', view, tr(SETTINGS_TITLE), 'settings-title')
  const box = el('label', view, '', 'settings-search')
  box.append(svgIcon('Search'))
  const input = el('input', box)
  input.placeholder = tr({ en:'Search settings...', hi:'सेटिंग्स खोजें...', ur:'سیٹنگز تلاش کریں...' })
  input.setAttribute('aria-label', input.placeholder)
  const cards = []
  for (const group of SETTINGS_GROUPS) {
    const card = el('section', view, '', 'settings-card')
    cards.push(card)
    for (const id of group) {
      const section = SECTIONS.find(item => item.id === id)
      if (!section) continue
      const line = el('button', card, '', 'setting-row')
      line.dataset.id = id
      line.dataset.search = (tr(section.t) + ' ' + tr(section.s) + ' ' + section.id).toLowerCase()
      const ico = el('span', line, '', 'setting-icon')
      ico.append(svgIcon(section.icon))
      const text = el('span', line, '', 'setting-text')
      el('b', text, tr(section.t))
      el('small', text, tr(section.s))
      el('span', line, '›', 'chevron')
      line.onclick = () => openSettings(id)
    }
  }
  const noResults = el('p', view, tr({ en:'No settings match your search.', hi:'कोई सेटिंग मेल नहीं खाती।', ur:'کوئی سیٹنگ مماثل نہیں۔' }), 'set-hint')
  noResults.hidden = true
  input.oninput = () => {
    const query = input.value.trim().toLowerCase()
    let matches = 0
    view.querySelectorAll('.setting-row').forEach(line => {
      line.hidden = Boolean(query) && !line.dataset.search.includes(query)
      if (!line.hidden) matches++
    })
    for (const card of cards) card.hidden = !card.querySelector('.setting-row:not([hidden])')
    noResults.hidden = matches > 0
  }
  const footer = el('div', view, '', 'settings-footer')
  const brand = el('div', footer, '', 'brand')
  brand.append(svgIcon('Play'))
  brand.append(document.createTextNode('REELORA'))
  el('small', footer, 'Reelora · Version 1.5 (7)')
  el('small', footer, tr({ en:'Made with ❤ by Asadali03', hi:'Asadali03 द्वारा ❤ से बनाया गया', ur:'Asadali03 کی طرف سے ❤ کے ساتھ' }))
}

/* ---------- Account ---------- */
function pageAccount() {
  pageTitle(tr(SECTIONS[0].t))
  const profile = activeProfile()
  const card = el('section', main, '', 'set-card')
  const head = el('div', card, '', 'account-head')
  el('div', head, profile.emoji || '🙂', 'avatar big')
  const who = el('div', head, '', 'grow')
  el('b', who, profile.name || 'Guest')
  el('small', who, 'Local device account · stored on this device')
  const nameInput = el('input', card)
  nameInput.placeholder = 'Display name'
  nameInput.maxLength = 24
  nameInput.value = profile.name || ''
  button(card, 'Save name', () => {
    const name = nameInput.value.trim().slice(0, 24) || 'Guest'
    const data = readProfiles()
    const item = data.list.find(entry => entry.id === data.active)
    if (item) { item.name = name; localStorage.setItem(PROFILES_KEY, JSON.stringify(data)) }
    notify('Profile name saved')
    paintSettings()
  }, 'primary')

  el('h2', main, 'Sync status')
  const sync = el('section', main, '', 'set-card')
  const syncRow = infoRow(sync, 'Cloud sync', 'Off — Reelora keeps everything on this device')
  el('span', syncRow, 'Local', 'pill')

  const stats = el('div', main, '', 'stats')
  statBox(stats, saved.length, 'In My list')
  statBox(stats, countProgress(), 'In progress')
  statBox(stats, jobs.length, 'Downloads')
  statBox(stats, readProfiles().list.length, 'Profiles')

  el('h2', main, 'Backup & restore')
  const backup = el('section', main, '', 'set-card')
  el('p', backup, 'Everything is stored on this phone. Copy a backup to keep your list, progress, settings and profiles safe, or paste one to restore them.', 'set-hint')
  const area = el('textarea', backup, '', 'set-backup')
  area.placeholder = 'Backup data appears here'
  const actions = el('div', backup, '', 'backup-actions')
  button(actions, 'Create backup', () => { area.value = backupData(); notify('Backup ready — copy the text') }, 'primary')
  button(actions, 'Copy', () => { if (!area.value) area.value = backupData(); copyText(area.value, area) }, 'secondary')
  button(actions, 'Restore from text', () => {
    try { restoreData(area.value) }
    catch { notify('Paste a valid Reelora backup first') }
  }, 'secondary')
  const erase = button(backup, 'Erase all local data', () => {}, 'secondary')
  pressAgain(erase, 'Erase all local data', () => {
    const keys = []
    for (let i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i))
    keys.filter(key => key && key !== SETTINGS_KEY).forEach(key => localStorage.removeItem(key))
    notify('Local data erased')
    setTimeout(() => location.reload(), 700)
  })
  el('p', main, 'Storage used: ' + formatBytes(storageSize()), 'set-hint')
}

/* ---------- Switch Profile ---------- */
function pageProfiles() {
  pageTitle(tr(SECTIONS[1].t))
  const data = readProfiles()
  const list = el('section', main, '', 'set-card')
  for (const item of data.list) {
    const line = el('div', list, '', 'set-row')
    el('div', line, item.emoji || '🙂', 'avatar')
    const info = el('div', line, '', 'grow')
    el('b', info, item.name || 'Guest')
    el('small', info, item.id === data.active ? 'Active on this device' : 'Tap switch to use this profile')
    if (item.id === data.active) el('span', line, 'Active', 'pill on')
    else button(line, 'Switch', () => switchProfile(item.id), 'secondary')
  }
  el('h2', main, 'New profile')
  const create = el('section', main, '', 'set-card')
  const nameInput = el('input', create)
  nameInput.placeholder = 'Profile name'
  nameInput.maxLength = 24
  const emojis = ['🙂','😎','🔥','🎬','🍿','🌙','🚀','🎮','💜','🐯']
  let chosen = emojis[0]
  const strip = el('div', create, '', 'emoji-strip')
  for (const symbol of emojis) {
    const pick = el('button', strip, symbol, 'emoji-pick' + (symbol === chosen ? ' active' : ''))
    pick.setAttribute('aria-label', 'Avatar ' + symbol)
    pick.onclick = () => {
      chosen = symbol
      strip.querySelectorAll('button').forEach(node => node.classList.toggle('active', node === pick))
    }
  }
  button(create, 'Create & switch', () => {
    const name = nameInput.value.trim().slice(0, 24) || 'Profile ' + (readProfiles().list.length + 1)
    createProfile(name, chosen)
  }, 'primary')
  el('p', main, 'Each profile keeps its own My list and watch progress. Downloads, add-ons and settings are shared on this device.', 'set-hint')
  if (data.list.length > 1) {
    el('h2', main, 'Remove a profile')
    const removeCard = el('section', main, '', 'set-card')
    for (const item of data.list) {
      if (item.id === data.active) continue
      const line = el('div', removeCard, '', 'set-row')
      const info = el('div', line, '', 'grow')
      el('b', info, item.name || 'Guest')
      el('small', info, 'My list entries and watch progress will be removed')
      const del = button(line, 'Remove', () => {}, 'secondary')
      pressAgain(del, 'Remove', () => deleteProfile(item.id))
    }
  }
}

/* ---------- Appearance ---------- */
function pageAppearance() {
  pageTitle(tr(SECTIONS[3].t))
  el('p', main, 'Accent colour', 'set-label')
  const swatches = el('div', main, '', 'swatches')
  for (const [key, item] of Object.entries(ACCENTS)) {
    const swatch = el('button', swatches, '', 'swatch' + (pref('accent') === key ? ' active' : ''))
    swatch.style.background = item.color
    swatch.setAttribute('aria-label', item.label)
    swatch.onclick = () => { setPref('accent', key); paintSettings() }
  }
  el('p', main, 'Background', 'set-label')
  segments(main, Object.entries(THEMES).map(([key, item]) => [key, item.label]), pref('theme'), value => {
    setPref('theme', value); paintSettings()
  })
  el('p', main, 'App icon', 'set-label')
  const iconCard = el('section', main, '', 'set-card icon-card')
  el('div', iconCard, '▶', 'app-icon')
  const iconInfo = el('div', iconCard, '', 'grow')
  el('b', iconInfo, 'Reelora')
  el('small', iconInfo, 'The launcher icon ships inside the APK. This build uses the red Reelora mark.')
  el('p', main, 'Language', 'set-label')
  segments(main, [['en', 'English'], ['hi', 'हिन्दी'], ['ur', 'اردو']], pref('lang'), value => {
    setPref('lang', value); paintSettings()
  })
  el('p', main, 'Language changes the navigation and Settings labels. Titles, posters and descriptions stay in their original language.', 'set-hint')
}

/* ---------- Layout ---------- */
function pageLayout() {
  pageTitle(tr(SECTIONS[4].t))
  el('p', main, 'Home', 'set-label')
  const home = el('section', main, '', 'set-card')
  toggleRow(home, 'Featured hero', 'Large artwork banner on Home', 'hero')
  toggleRow(home, 'Continue watching row', 'Resume in-progress titles from Home', 'homeContinue')
  toggleRow(home, 'My sources row', 'Series added from your personal catalog', 'homeSources')
  toggleRow(home, 'Add-on catalogs', 'Browse provider catalogs from Home', 'homeAddons')
  el('p', main, 'Cards', 'set-label')
  segments(main, [['compact', 'Compact'], ['standard', 'Standard'], ['large', 'Large']], pref('cardSize'), value => {
    setPref('cardSize', value)
  })
  el('p', main, 'Details', 'set-label')
  const detailsCard = el('section', main, '', 'set-card')
  toggleRow(detailsCard, 'Cast portraits', 'Show cast names on title pages', 'detailCast')
  toggleRow(detailsCard, 'Trailer cards', 'Open YouTube trailers from title pages', 'detailTrailers')
  toggleRow(detailsCard, 'Episode images', 'Show episode thumbnails', 'detailImages')
  el('p', main, 'Streams', 'set-label')
  const streams = el('section', main, '', 'set-card')
  toggleRow(streams, 'Prefer phone-friendly HD', 'Favour 1080p and 720p over 4K and remuxes', 'preferHd')
  el('p', streams, 'Preferred quality', 'set-label')
  segments(streams, [['auto', 'Auto'], ['1080', '1080p'], ['720', '720p'], ['480', '480p']], pref('quality'), value => {
    setPref('quality', value)
  })
  el('p', streams, 'Playback attempts', 'set-label')
  segments(streams, [[3, '3 tries'], [6, '6 tries'], [9, '9 tries']], pref('maxTries'), value => {
    setPref('maxTries', Number(value))
  })
  el('p', main, 'Navigation', 'set-label')
  const navigation = el('section', main, '', 'set-card')
  toggleRow(navigation, 'Series tab', 'Show the Series tab in the bottom bar', 'navSeries', () => {
    if (page === 'Series' && !pref('navSeries')) notify('Series tab hidden — reopen Home to refresh navigation')
  })
  toggleRow(navigation, 'Library tab', 'Show the Library tab in the bottom bar', 'navLibrary')
  toggleRow(navigation, 'Downloads tab', 'Show the Downloads tab in the bottom bar', 'navDownloads')
  el('p', main, 'Poster tap', 'set-label')
  segments(main, [['true', 'Play immediately'], ['false', 'Open details first']], String(pref('tapPlays')), value => {
    setPref('tapPlays', value === 'true')
  })
  el('p', main, 'Navigation changes apply the next time Home is drawn.', 'set-hint')
}

/* ---------- Content & Discovery ---------- */
function pageDiscovery() {
  pageTitle(tr(SECTIONS[5].t))
  el('p', main, 'Discovery sources', 'set-label')
  const sources = el('section', main, '', 'set-card')
  toggleRow(sources, 'Movies from Cinemeta', 'Popular movies catalog', 'sourceMovies', () => refreshTitles())
  toggleRow(sources, 'Series from Cinemeta', 'Popular series catalog', 'sourceSeries', () => refreshTitles())
  el('h2', main, 'Add-ons')
  const addonsCard = el('section', main, '', 'set-card')
  addonSettings(addonsCard)
  el('h2', main, 'Personal catalog')
  const personal = el('section', main, '', 'set-card')
  el('p', personal, 'Enter the HTTPS link to your catalog JSON. Refresh after adding new episodes.', 'set-hint')
  const input = el('input', personal)
  input.type = 'url'
  input.placeholder = 'https://example.com/catalog.json'
  input.value = localStorage.address || ''
  const message = el('p', personal, '', 'set-hint')
  message.id = 'result'
  const connect = button(personal, 'Load catalog', async () => {
    if (pending) return
    if (!valid(input.value)) {
      message.textContent = 'Enter a valid HTTPS URL.'
      return
    }
    pending = input.value
    connect.disabled = true
    message.textContent = 'Loading…'
    if (window.Android) return Android.catalog(pending)
    try {
      const response = await fetch(pending)
      receive(response.ok ? await response.text() : '')
    } catch { receive('') }
  }, 'primary')
  connect.id = 'connect'
}

/* ---------- Playback ---------- */
function pagePlayback() {
  pageTitle(tr(SECTIONS[6].t))
  const card = el('section', main, '', 'set-card')
  toggleRow(card, 'Auto-play next episode', 'Continue with the next episode when one finishes', 'autoPlayNext')
  toggleRow(card, 'Remember playback position', 'Resume titles where you stopped', 'rememberPosition')
  el('h2', main, 'Subtitles')
  const subs = el('section', main, '', 'set-card')
  el('p', subs, 'When a stream includes subtitle tracks, tap Subtitles in the player to pick a language or turn them off. The choice applies to the current playback.', 'set-hint')
  el('h2', main, 'Player')
  const playerCard = el('section', main, '', 'set-card')
  infoRow(playerCard, 'Native player', 'AndroidX Media3 ExoPlayer · full-screen landscape', 'Active', 'on')
  infoRow(playerCard, 'Player controls', 'Play/pause disc, seek bar, Audio, Subtitles, Quality and Download', 'Built in')
  infoRow(playerCard, 'Stream rules', 'Preferred quality and attempts live in Layout → Streams', 'Layout')
}

/* ---------- Integrations ---------- */
function pageIntegrations() {
  pageTitle(tr(SECTIONS[7].t))
  const card = el('section', main, '', 'set-card')
  const connected = providers.filter(item => item.status === 'Connected').length
  const addonsRow = infoRow(card, 'Stremio-compatible add-ons', connected + ' of ' + providers.length + ' connected')
  button(addonsRow, 'Manage', () => openSettings('discovery'), 'secondary')
  const metaRow = infoRow(card, 'Cinemeta metadata', 'Posters, episodes, cast and trailers')
  el('span', metaRow, 'Built in', 'pill on')
  const cncRow = infoRow(card, 'CNCVerse profile', cnc.manifest ? 'Profile manifest connected' : 'Needs your own profile manifest')
  button(cncRow, cnc.manifest ? 'Edit' : 'Set up', () => configureProfile(), 'secondary')
  const personalRow = infoRow(card, 'Personal catalog', localStorage.address || 'Not connected')
  button(personalRow, 'Manage', () => openSettings('discovery'), 'secondary')
  const relayRow = infoRow(card, 'Watch party relay', party?.relay ? party.relay.replace('https://', '') : 'ntfy.envs.net (public relay)')
  el('span', relayRow, party?.connected ? 'Connected' : 'Idle', 'pill' + (party?.connected ? ' on' : ''))
  const dlRow = infoRow(card, 'Android downloads', 'Saves files through DownloadManager into Download/Reelora')
  el('span', dlRow, window.Android ? 'Ready' : 'APK only', 'pill' + (window.Android ? ' on' : ''))
  const notifRow = infoRow(card, 'System notifications', 'Episode release alerts and reminders')
  el('span', notifRow, window.Android?.notify ? 'Ready' : 'In-app only', 'pill' + (window.Android?.notify ? ' on' : ''))
  el('p', main, 'Integrations connect Reelora to services you choose. Nothing here sends data to an account you did not set up.', 'set-hint')
}

/* ---------- Tracking (built-in + Trakt) ---------- */
function pageTracking() {
  pageTitle(tr(SECTIONS[8].t))
  const built = el('section', main, '', 'set-card')
  const head = infoRow(built, 'On this device', 'Built-in tracking · powers Library and Continue Watching')
  el('span', head, 'Active', 'pill on')
  const stats = el('div', main, '', 'stats')
  statBox(stats, saved.length, 'In Library')
  statBox(stats, countProgress(), 'Continue watching')
  el('p', main, 'Continue watching', 'set-label')
  const opts = el('section', main, '', 'set-card')
  toggleRow(opts, 'Continue watching row', 'Show in-progress titles on Home', 'homeContinue')
  toggleRow(opts, 'Watch history', 'Keep my watch progress on this device', 'rememberPosition')
  const histActions = el('div', opts, '', 'backup-actions')
  button(histActions, 'Copy watch history', () => {
    const data = {}
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (!key || !key.startsWith('watch:')) continue
      try { data[key] = JSON.parse(localStorage.getItem(key)) } catch {}
    }
    copyText(JSON.stringify({ app:'Reelora', watch:data }, null, 1))
  }, 'secondary')
  const clear = button(histActions, 'Clear watch history', () => {}, 'secondary')
  pressAgain(clear, 'Clear watch history', () => {
    const keys = []
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && key.startsWith('watch:')) keys.push(key)
    }
    keys.forEach(key => localStorage.removeItem(key))
    const data = readProfiles()
    data.list.forEach(item => { item.watch = {} })
    localStorage.setItem(PROFILES_KEY, JSON.stringify(data))
    notify('Watch history cleared')
    paintSettings()
  })

  el('h2', main, 'Trakt')
  const trakt = readTrakt()
  const card = el('section', main, '', 'set-card')
  if (trakt?.access) {
    const line = infoRow(card, 'Trakt connected', trakt.user ? 'Scrobbling as ' + trakt.user : 'Scrobbling playback to your Trakt account')
    el('span', line, 'Active', 'pill on')
    el('p', card, 'Reelora sends start and stop scrobbles for movies and episodes you play from Cinemeta titles.', 'set-hint')
    button(card, 'Disconnect Trakt', () => {
      saveTrakt(null)
      notify('Trakt disconnected')
      paintSettings()
    }, 'secondary')
  } else {
    el('p', card, 'Connect your own Trakt API app to scrobble playback. Create an app at app.trakt.tv/settings/apps and paste its Client ID here.', 'set-hint')
    button(card, 'Open Trakt API apps', () => openExternal('https://app.trakt.tv/settings/apps'), 'secondary')
    const input = el('input', card)
    input.placeholder = 'Trakt Client ID'
    input.autocapitalize = 'off'
    const box = el('div', card, '', 'trakt-box')
    button(card, 'Connect Trakt', () => traktBegin(input.value, box), 'primary')
  }
  el('p', main, 'Built-in tracking always powers Library and Continue Watching. External trackers are optional and receive only playback scrobbles.', 'set-hint')
}

function readTrakt() {
  try { return JSON.parse(localStorage.getItem(TRAKT_KEY) || 'null') } catch { return null }
}
function saveTrakt(value) {
  if (value) localStorage.setItem(TRAKT_KEY, JSON.stringify(value))
  else localStorage.removeItem(TRAKT_KEY)
}
const TRAKT_API = 'https://api.trakt.tv'
const TRAKT_AUTH = 'https://auth.trakt.tv'
async function traktFetch(path, options = {}) {
  const trakt = readTrakt()
  const headers = {
    'Content-Type': 'application/json',
    'trakt-api-version': '2',
    'trakt-api-key': trakt?.clientId || ''
  }
  if (trakt?.access) headers.Authorization = 'Bearer ' + trakt.access
  return fetch(TRAKT_API + path, {
    method: options.method || 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  })
}
async function traktRefresh() {
  const trakt = readTrakt()
  if (!trakt?.refresh) return false
  try {
    const res = await fetch(TRAKT_AUTH + '/oauth/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: trakt.refresh, client_id: trakt.clientId, grant_type: 'refresh_token' })
    })
    if (!res.ok) return false
    const data = await res.json()
    trakt.access = data.access_token
    trakt.refresh = data.refresh_token || trakt.refresh
    trakt.expires = Date.now() + (data.expires_in || 0) * 1000
    saveTrakt(trakt)
    return true
  } catch { return false }
}
let traktPending = null
async function traktBegin(rawClientId, box) {
  const clientId = String(rawClientId || '').trim()
  box.replaceChildren()
  const say = text => box.replaceChildren(el('p', box, text, 'set-hint'))
  if (!/^[a-f0-9]{20,64}$/i.test(clientId)) {
    say('Enter the Client ID from your Trakt API app.')
    return
  }
  say('Requesting a pairing code…')
  try {
    const res = await fetch(TRAKT_AUTH + '/oauth/device/code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_id: clientId })
    })
    if (!res.ok) throw Error()
    const data = await res.json()
    const verification = data.verification_url || data.verification_uri || 'https://auth.trakt.tv/activate'
    if (!data.device_code || !data.user_code) throw Error()
    box.replaceChildren()
    el('p', box, 'Enter this code on the Trakt activation page:', 'set-hint')
    el('div', box, data.user_code, 'party-code trakt-code')
    const actions = el('div', box, '', 'backup-actions')
    button(actions, 'Copy code', () => copyText(data.user_code), 'primary')
    button(actions, 'Open activation page', () => openExternal(verification), 'secondary')
    const status = el('p', box, 'Waiting for approval…', 'set-hint')
    copyText(data.user_code)
    if (traktPending?.timer) clearInterval(traktPending.timer)
    traktPending = { clientId, deviceCode: data.device_code, expires: Date.now() + (data.expires_in || 600) * 1000, timer: null }
    const interval = Math.max(5, Number(data.interval) || 5) * 1000
    traktPending.timer = setInterval(async () => {
      const pending = traktPending
      if (!pending) return
      if (Date.now() > pending.expires) {
        clearInterval(pending.timer)
        traktPending = null
        status.textContent = 'Pairing code expired — try connecting again.'
        return
      }
      try {
        const tokenRes = await fetch(TRAKT_AUTH + '/oauth/device/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: pending.deviceCode, client_id: pending.clientId })
        })
        if (tokenRes.status === 400 || tokenRes.status === 429) return
        if (!tokenRes.ok) {
          clearInterval(pending.timer)
          traktPending = null
          status.textContent = 'Trakt pairing was not approved. Try again.'
          return
        }
        const token = await tokenRes.json()
        clearInterval(pending.timer)
        traktPending = null
        saveTrakt({ clientId: pending.clientId, access: token.access_token, refresh: token.refresh_token, expires: Date.now() + (token.expires_in || 0) * 1000, user: '' })
        try {
          const me = await traktFetch('/users/settings')
          if (me.ok) {
            const profile = await me.json()
            const stored = readTrakt()
            if (stored) { stored.user = profile.user?.username || ''; saveTrakt(stored) }
          }
        } catch {}
        notify('Trakt connected')
        if (settingsView === 'tracking') paintSettings()
      } catch {}
    }, interval)
  } catch {
    say('Could not reach Trakt. Check the Client ID and connection.')
  }
}
let trackScrobbleAt = 0
function trackPlayback(event, session) {
  const trakt = readTrakt()
  if (!trakt?.access || !session?.show) return
  if (event !== 'playing' && event !== 'completed' && event !== 'closed') return
  const show = session.show
  if (!show.id || !String(show.id).startsWith('tt')) return
  const episode = session.episode || {}
  let pct = 0
  if (event === 'completed') pct = 100
  else if (session.duration > 0) pct = Math.max(0, Math.min(100, 100 * (session.position || 0) / (session.duration * 1000)))
  if (event === 'playing') {
    if (Date.now() - trackScrobbleAt < 4000) return
    trackScrobbleAt = Date.now()
    if (pct < 1) pct = 1
  }
  if (event === 'closed' && pct < 1) return
  const payload = { progress: Math.round(pct * 10) / 10 }
  if (show.type === 'movie') payload.movie = { ids: { imdb: show.id } }
  else {
    if (!episode.season || !episode.number) return
    payload.show = { ids: { imdb: show.id } }
    payload.episode = { season: episode.season, number: episode.number }
  }
  const endpoint = event === 'playing' ? '/scrobble/start' : '/scrobble/stop'
  if (trakt.expires && Date.now() > trakt.expires - 60000) traktRefresh()
  ;(async () => {
    try {
      let res = await traktFetch(endpoint, { method: 'POST', body: payload })
      if (res.status === 401 && await traktRefresh()) await traktFetch(endpoint, { method: 'POST', body: payload })
    } catch {}
  })()
}

/* ---------- Notifications & reminders ---------- */
function readReminders() {
  try { return JSON.parse(localStorage.getItem(REMINDERS_KEY) || '[]') } catch { return [] }
}
function writeReminders(list) { localStorage.setItem(REMINDERS_KEY, JSON.stringify(list)) }
function reminderActive(ep) { return readReminders().some(item => item.id === ep.id) }
function toggleReminder(show, ep) {
  const list = readReminders()
  const index = list.findIndex(item => item.id === ep.id)
  if (index >= 0) {
    list.splice(index, 1)
    notify('Reminder removed')
  } else {
    list.push({ id: ep.id, show: show.title || 'Reelora', label: (shortEp(ep) + ' · ' + ep.title).trim(), released: ep.released })
    notify('Reminder set for ' + formatDate(ep.released))
  }
  writeReminders(list)
}
function checkReminders() {
  const list = readReminders()
  if (!list.length) return
  const now = Date.now()
  const due = list.filter(item => item.released && Date.parse(item.released) <= now)
  if (!due.length) return
  writeReminders(list.filter(item => !due.includes(item)))
  if (!pref('alerts')) return
  for (const item of due.slice(0, 3)) {
    const text = (item.label || 'New episode') + ' is out now'
    if (window.Android?.notify) Android.notify(item.show || 'Reelora', text)
    else notify(item.show + ' · ' + text)
  }
}
function pageNotifications() {
  pageTitle(tr(SECTIONS[9].t))
  const card = el('section', main, '', 'set-card')
  toggleRow(card, 'Episode release alerts', 'Remind me on upcoming episodes and alert when they release', 'alerts', enabled => {
    if (enabled) {
      checkReminders()
      if (!readReminders().length) paintSettings()
    }
  })
  el('p', card, 'Upcoming episodes on a title page have a Remind me button. Reelora checks your reminders when it opens and posts a system notification for episodes that are out.', 'set-hint')
  button(card, 'Send a test notification', () => {
    if (window.Android?.notify) Android.notify('Reelora', 'Notifications are working')
    else notify('Notifications are working')
  }, 'primary')
  el('h2', main, 'Reminders')
  const list = readReminders()
  if (!list.length) el('p', main, 'No reminders yet. Open a series and tap Remind me on an upcoming episode.', 'set-hint')
  for (const item of list) {
    const line = el('div', main, '', 'set-row')
    const info = el('div', line, '', 'grow')
    el('b', info, item.show || 'Reminder')
    el('small', info, (item.label || '') + ' · ' + formatDate(item.released))
    button(line, 'Remove', () => {
      writeReminders(readReminders().filter(entry => entry.id !== item.id))
      paintSettings()
    }, 'secondary')
  }
}

/* ---------- Advanced ---------- */
function pageAdvanced() {
  pageTitle(tr(SECTIONS[10].t))
  el('p', main, 'Startup', 'set-label')
  const startup = el('section', main, '', 'set-card')
  toggleRow(startup, 'Reopen last tab on launch', 'Start on the tab you used last', 'startupLastTab')
  toggleRow(startup, 'Refresh catalog on launch', 'Fetch fresh Cinemeta catalogs at startup', 'autoRefresh')
  el('p', main, 'Profile behavior', 'set-label')
  const behaviour = el('section', main, '', 'set-card')
  toggleRow(behaviour, 'Keep watch progress', 'Remember positions across sessions', 'rememberPosition')
  toggleRow(behaviour, 'Continue watching row', 'Show in-progress titles on Home', 'homeContinue')
  el('p', main, 'Maintenance', 'set-label')
  const maintenance = el('section', main, '', 'set-card')
  button(maintenance, 'Clear catalog cache', () => {
    localStorage.removeItem('discover')
    metaCache.clear()
    discover = []
    loading = false
    notify('Catalog cache cleared')
    refreshTitles()
  }, 'secondary')
  button(maintenance, 'Reset all settings', () => {
    resetPrefs()
    notify('Settings reset to defaults')
    paintSettings()
  }, 'secondary')
  el('p', main, 'Info', 'set-label')
  const info = el('section', main, '', 'set-card')
  infoRow(info, 'Player engine', 'AndroidX Media3 1.4.1 (ExoPlayer)')
  infoRow(info, 'Storage used', formatBytes(storageSize()))
  infoRow(info, 'App version', '1.5 (build 7)')
}

/* ---------- About ---------- */
const APP_VERSION = '1.5'
const RELEASES_API = 'https://api.github.com/repos/Asadali03/Reelora/releases/latest'
const LATEST_APK = 'https://github.com/Asadali03/Reelora/releases/latest/download/Reelora.apk'

function versionParts(value) {
  const match = String(value || '').match(/(\d+)(?:\.(\d+))?/)
  return match ? [Number(match[1]), Number(match[2] || 0)] : [0, 0]
}
function isNewerVersion(remote, local) {
  const next = versionParts(remote), current = versionParts(local)
  return next[0] > current[0] || (next[0] === current[0] && next[1] > current[1])
}
function pageAbout() {
  pageTitle(tr(SECTIONS[11].t))
  const card = el('section', main, '', 'set-card about-card')
  el('div', card, '▶', 'app-icon')
  el('h2', card, 'Reelora')
  el('p', card, 'Version ' + APP_VERSION + ' · build 7', 'set-hint')
  el('p', card, 'An Android media player for movies and series with one-tap playback, audio and quality controls, a landscape player, watch progress and offline downloads.', 'set-hint')
  const updateHint = el('p', card, 'Updates install over your current app. Profiles, My list, settings and watch progress stay on this device.', 'set-hint')
  const updateBtn = button(card, 'Check for updates', async () => {
    updateBtn.disabled = true
    updateBtn.textContent = 'Checking…'
    updateBtn.setAttribute('aria-label', 'Checking for updates')
    try {
      const response = await fetch(RELEASES_API, { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store' })
      if (!response.ok) throw Error()
      const release = await response.json()
      const tag = String(release.tag_name || release.name || '').trim()
      if (isNewerVersion(tag, APP_VERSION)) {
        const asset = Array.isArray(release.assets) ? release.assets.find(item => item && item.name === 'Reelora.apk') : null
        const link = asset && valid(asset.browser_download_url) ? asset.browser_download_url : LATEST_APK
        updateHint.textContent = 'Update available: ' + tag + ' — you have v' + APP_VERSION + '. Download it, open the file and tap Install. Your data stays on this device.'
        updateBtn.textContent = 'Download ' + tag
        updateBtn.setAttribute('aria-label', 'Download ' + tag)
        updateBtn.onclick = () => openExternal(link)
        updateBtn.disabled = false
        notify('Update available: ' + tag)
        return
      }
      updateHint.textContent = 'You are on the latest version (v' + APP_VERSION + ').'
      notify('Reelora is up to date (v' + APP_VERSION + ')')
    } catch {
      updateHint.textContent = 'Could not check for updates right now. Check your internet connection, or open the latest release on GitHub.'
    }
    updateBtn.textContent = 'Check for updates'
    updateBtn.setAttribute('aria-label', 'Check for updates')
    updateBtn.disabled = false
  }, 'primary')
  button(card, 'GitHub repository', () => openExternal('https://github.com/Asadali03/Reelora'), 'secondary')
  button(card, 'Latest release', () => openExternal('https://github.com/Asadali03/Reelora/releases/latest'), 'secondary')
  el('h2', main, 'Acknowledgements')
  const ack = el('section', main, '', 'set-card')
  infoRow(ack, 'Cinemeta', 'Movie and series metadata, posters and episodes')
  infoRow(ack, 'AndroidX Media3', 'ExoPlayer playback engine')
  infoRow(ack, 'Stremio-compatible add-ons', 'Stream providers supplied by the community')
  infoRow(ack, 'ntfy', 'Public pub-sub relay for Watch party')
  infoRow(ack, 'Trakt', 'Optional scrobbling when you connect your own API app')
  el('p', main, 'Made with ❤ by Asadali03', 'about-foot')
}

// Apply stored profile data before app.js reads saved/watch state.
bootstrapProfiles()
