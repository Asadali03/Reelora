let homeCategory='For You'
let heroIndex=0
let alphabetical=false

function syncBoardAvatar(){
  const avatar=document.getElementById('profileShortcut')
  if(!avatar)return
  avatar.textContent=activeProfile().emoji||'•'
  avatar.onclick=()=>render('Profile')
}
function paintBoardNavigation(current){
  const nav=$('nav')
  nav.replaceChildren()
  for(const [label,tab] of [['Home','Home'],['Explore','Search'],['Library','Library'],['Profile','Profile']]){
    const active=current===tab||(current==='Downloads'&&tab==='Library')
    const b=button(nav,label,()=>{if(currentPlayback)stopSelection();render(tab)},active?'active':'',tab)
    if(active)b.setAttribute('aria-current','page')
  }
}

function matchesGenre(show,genre){
  if(!genre||genre==='All')return true
  const normalize=value=>String(value||'').toLowerCase().replace(/[^a-z]/g,'').replace('sciencefiction','scifi')
  return normalize(show.genre).includes(normalize(genre))
}
function boardCard(parent,show,options={}){
  const tile=button(parent,'',()=>details(show,!!options.resume),'board-card')
  tile.setAttribute('aria-label',show.title)
  const cover=el('div',tile,'','board-cover')
  artwork(cover,options.wide?{...show,poster:show.background||show.poster}:show)
  if(options.rank)el('span',cover,String(options.rank),'board-rank')
  if(options.resume){
    el('span',cover,'▶','board-play')
    const watch=read(watchKey(show))
    if(watch.duration>0){
      const bar=el('progress',cover,'','board-progress')
      bar.max=watch.duration*1000
      bar.value=Math.min(bar.max,watch.position)
    }
  }
  el('b',tile,show.title)
  if(options.wide)el('small',tile,summary(show))
}
function boardShelf(parent,title,items,options={}){
  if(!items.length)return
  const head=el('div',parent,'','board-head')
  el('h2',head,title)
  button(head,'See all →',()=>{
    popup(title)
    const grid=el('div',modal,'','board-grid')
    items.forEach(show=>boardCard(grid,show))
  },'board-link')
  const rail=el('div',parent,'','board-rail'+(options.wide?' wide':''))
  items.slice(0,20).forEach((show,i)=>boardCard(rail,show,{...options,rank:options.rank?i+1:0}))
}
function boardTabs(parent,names,current,select){
  const bar=el('div',parent,'','board-chips')
  for(const name of names){
    const b=button(bar,name,()=>select(name),name===current?'selected':'')
    b.setAttribute('aria-pressed',String(name===current))
  }
}
function paintBoardHome(list){
  boardTabs(main,['For You','Movies','Series','Documentaries'],homeCategory,name=>{
    homeCategory=name;heroIndex=0;render('Home')
  })
  const visible=list.filter(show=>homeCategory==='For You'||(homeCategory==='Movies'?show.type==='movie':homeCategory==='Series'?show.type==='series':matchesGenre(show,'Documentary')))
  if(!visible.length){
    el('p',main,loading?'Loading catalog…':'No titles available in this category.','board-empty')
    if(!loading)button(main,'Refresh catalog',refreshTitles,'secondary')
  }else{
    const featured=[...visible].sort((a,b)=>Number(Boolean(b.background))-Number(Boolean(a.background))).slice(0,5)
    const show=featured[heroIndex%featured.length]
    if(pref('hero')){
      const hero=el('div',main,'','hero board-hero')
      const photo=el('div',hero,'','board-backdrop')
      artwork(photo,{...show,poster:show.background||show.poster})
      const copy=el('div',hero,'','board-hero-copy')
      el('small',copy,summary(show))
      el('h1',copy,show.title)
      const actions=el('div',copy,'','actions')
      button(actions,'Play',()=>details(show,true),'primary','Play')
      bookmark(actions,show)
      const dots=el('div',copy,'','board-dots')
      featured.forEach((item,i)=>{
        const dot=button(dots,'',()=>{heroIndex=i;render('Home')},item===show?'selected':'')
        dot.setAttribute('aria-label','Feature '+item.title)
      })
    }
    if(pref('homeContinue'))boardShelf(main,'Continue Watching',continueWatching(visible),{wide:true,resume:true})
    boardShelf(main,'Top 10',visible.slice(0,10),{rank:true})
    const trending=hostedRows.find(([name])=>/trending/i.test(name))
    if(trending&&homeCategory==='For You')boardShelf(main,'Trending Now',trending[1])
    const newest=visible.filter(item=>Number.parseInt(item.year,10)>=new Date().getFullYear()-1)
    boardShelf(main,'New Releases',newest)
    boardShelf(main,'Popular Movies',visible.filter(item=>item.type==='movie'))
    boardShelf(main,'Popular Series',visible.filter(item=>item.type==='series'))
    boardShelf(main,'Family Night',visible.filter(item=>matchesGenre(item,'Family')))
    boardShelf(main,'Critically Acclaimed',visible.filter(item=>Number(item.rating)>=8))
    if(backendOrigin){
      const ids=new Set(visible.map(item=>item.id))
      for(const [title,items] of hostedRows.filter(([title])=>title!==trending?.[0]))boardShelf(main,title,items.filter(item=>homeCategory==='For You'||ids.has(item.id)))
      if(homeCategory==='For You')boardShelf(main,'Asian / Drama',asianTitles)
    }
  }
  const actions=el('div',main,'','actions board-sources')
  button(actions,'My sources',()=>openSettings('discovery'),'secondary','Sources')
  button(actions,'Refresh',refreshTitles,'secondary')
}
function paintBoardLibrary(list,downloads){
  el('h1',main,'Library')
  boardTabs(main,['My List','Downloads'],downloads?'Downloads':'My List',name=>render(name==='Downloads'?'Downloads':'Library'))
  const head=el('div',main,'','board-head')
  if(downloads){
    el('h2',head,'Downloads ('+jobs.length+')')
    if(!window.Android){el('p',main,'Device downloads are available in the Android app.','board-empty');return}
    for(const job of jobs){
      const show=list.find(item=>item.title===job.folder)
      const line=row(main,job.title,job.folder,null,show)
      line.classList.add('board-library-row')
      const status=button(line,Android.status(job.id),()=>Android.open(job.id),'secondary')
      status.dataset.job=job.id
    }
    if(!jobs.length)el('p',main,'No downloads yet.','board-empty')
    refresh()
    return
  }
  const items=list.filter(show=>saved.includes(show.title))
  items.sort((a,b)=>alphabetical?a.title.localeCompare(b.title):saved.indexOf(b.title)-saved.indexOf(a.title))
  el('h2',head,'My List ('+items.length+')')
  button(head,alphabetical?'A–Z':'Recently Added',()=>{alphabetical=!alphabetical;render('Library')},'board-link')
  for(const show of items){
    const line=row(main,show.title,summary(show),()=>details(show,false),show)
    line.classList.add('board-library-row')
    const watch=read(watchKey(show))
    if(watch.duration>0){
      const progress=el('progress',line.querySelector('small').parentElement,'','board-list-progress')
      progress.max=watch.duration*1000
      progress.value=Math.min(progress.max,watch.position||0)
    }
    button(line,'',()=>details(show,true),'board-round','Play')
    const remove=button(line,'×',()=>{
      saved=saved.filter(title=>title!==show.title);write('saved',saved);render('Library')
    })
    remove.setAttribute('aria-label','Remove '+show.title)
  }
  if(!items.length)el('p',main,'Save a title to find it here.','board-empty')
  boardShelf(main,'Continue Watching',continueWatching(list),{wide:true,resume:true})
}
function paintBoardProfile(list){
  el('h1',main,'Profile')
  const profile=activeProfile()
  const identity=el('section',main,'','board-identity')
  button(identity,profile.emoji||'•',()=>openSettings('profiles'),'board-avatar')
  const copy=el('div',identity)
  el('h2',copy,profile.name)
  button(copy,'Switch profile',()=>openSettings('profiles'),'board-link')
  const settings=el('section',main,'','board-settings')
  for(const [label,caption,view,symbol] of [
    ['Viewing Preferences','Quality, autoplay and resume','playback','Play'],
    ['Language','App language and appearance','appearance','Series'],
    ['App Settings','Playback, quality and downloads','root','Settings'],
    ['Notifications','Release and episode alerts','notifications','Plus'],
    ['My sources','Catalog and add-on settings','discovery','Sources'],
    ['Updates','Version and release information','about','Downloads']
  ]){
    const line=row(settings,label,caption,()=>openSettings(view))
    icon(line.querySelector('button'),symbol)
    el('span',line,'›')
  }
  boardShelf(main,'Continue Watching',continueWatching(list),{wide:true,resume:true})
}

function mountBoardPlayer(panel,video,show,episode){
  const shell=el('section',panel,'','board-player')
  shell.hidden=true
  shell.append(video)
  video.controls=false
  const tools=el('div',shell,'','board-player-tools')
  const heading=el('div',tools,'','board-player-title')
  el('b',heading,[show.title,episode.label].filter((value,i,a)=>value&&a.indexOf(value)===i).join(' · '))
  button(heading,'⛶',()=>document.fullscreenElement?document.exitFullscreen().catch(()=>{}):shell.requestFullscreen?.().catch(()=>{})).setAttribute('aria-label','Fullscreen')
  const middle=el('div',tools,'','board-player-center')
  const seekBy=n=>{if(Number.isFinite(video.duration))video.currentTime=Math.max(0,Math.min(video.duration,video.currentTime+n))}
  button(middle,'↶ 10',()=>seekBy(-10)).setAttribute('aria-label','Back 10 seconds')
  const play=button(middle,'▶',()=>video.paused?video.play().catch(()=>{}):video.pause(),'board-player-toggle')
  play.setAttribute('aria-label','Play or pause')
  button(middle,'10 ↷',()=>seekBy(10)).setAttribute('aria-label','Forward 10 seconds')
  const bottom=el('div',tools,'','board-player-bottom')
  const timeRow=el('div',bottom,'','board-player-time')
  const current=el('small',timeRow,'0:00')
  const seek=el('input',timeRow)
  seek.type='range';seek.step='0.1';seek.min=0;seek.max=0;seek.value=0
  seek.setAttribute('aria-label','Seek')
  seek.oninput=()=>{if(Number.isFinite(video.duration))video.currentTime=Number(seek.value)}
  const duration=el('small',timeRow,'–:–')
  const clock=n=>Number.isFinite(n)?Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0'):'–:–'
  const sync=()=>{
    current.textContent=clock(video.currentTime)
    duration.textContent=clock(video.duration)
    seek.max=Number.isFinite(video.duration)?video.duration:0
    seek.value=video.currentTime
    play.textContent=video.paused?'▶':'Ⅱ'
  }
  for(const event of ['timeupdate','durationchange','play','pause'])video.addEventListener(event,sync)
  const panelButtons=el('div',bottom,'','board-player-buttons')
  const sheet=el('dialog',shell,'','board-player-sheet')
  function options(title,items){
    sheet.replaceChildren()
    const head=el('div',sheet,'','board-head')
    el('h2',head,title)
    button(head,'×',()=>sheet.close()).setAttribute('aria-label','Close')
    if(!items.length)el('p',sheet,'No tracks exposed by this stream and browser.')
    for(const [name,selected,action] of items){
      button(sheet,(selected?'◉  ':'○  ')+name,()=>{action();sheet.close()},selected?'secondary':'')
    }
    if(!sheet.open)sheet.showModal()
  }
  button(panelButtons,'Subtitles',()=>{
    const tracks=Array.from(video.textTracks)
    options('Subtitles',[['Off',tracks.every(t=>t.mode!=='showing'),()=>tracks.forEach(t=>t.mode='disabled')],
      ...tracks.map((t,i)=>[t.label||t.language||'Track '+(i+1),t.mode==='showing',()=>tracks.forEach(x=>x.mode=x===t?'showing':'disabled')])])
  })
  button(panelButtons,'Playback Speed',()=>options('Playback Speed',[.5,.75,1,1.25,1.5,2].map(n=>[n+'×',video.playbackRate===n,()=>video.playbackRate=n])))
  button(panelButtons,'Video Quality',()=>options('Video Quality',[[video.videoHeight?video.videoHeight+'p · Source':'Source quality',true,()=>{}]]))
  const lock=button(panelButtons,'Screen Lock',()=>{
    shell.classList.toggle('locked')
    lock.textContent=shell.classList.contains('locked')?'Unlock':'Screen Lock'
  })
  lock.classList.add('board-lock')
  button(panelButtons,'Audio & Language',()=>{
    const tracks=Array.from(video.audioTracks||[])
    options('Audio & Language',tracks.map((t,i)=>[t.label||t.language||'Track '+(i+1),t.enabled,()=>tracks.forEach(x=>x.enabled=x===t)]))
  })
  let hideTimer
  function reveal(){
    clearTimeout(hideTimer)
    shell.classList.remove('quiet')
    hideTimer=setTimeout(()=>{if(shell.isConnected&&!video.paused&&!sheet.open&&!shell.matches(':focus-within'))shell.classList.add('quiet')},3400)
  }
  for(const event of ['pointermove','pointerdown','focusin'])shell.addEventListener(event,reveal)
  video.addEventListener('play',reveal)
  return shell
}
