(() => {
  const endpoint='https://raw.githubusercontent.com/Asadali03/Reelora/main/updates.json'
  const installed=Number(window.Android?.installedBuild?.() || 15)
  const bar=document.createElement('aside')
  bar.id='releaseBar'
  bar.hidden=true
  const details=document.createElement('dialog')
  details.id='releaseInfo'
  document.body.prepend(bar)
  document.body.append(details)
  let current, dismissed=0, pending, last=0, required=false
  const validRelease=r=>r && ['published','paused'].includes(r.status)
    && Number.isSafeInteger(r.build) && r.build>0 && Number.isSafeInteger(r.minimum)
    && r.minimum>=0 && r.minimum<=r.build && ['optional','mandatory'].includes(r.mode)
    && /^\d+\.\d+(\.\d+)?$/.test(r.version)
    && r.url==='https://github.com/Asadali03/Reelora/releases/download/v'+r.version+'/Reelora.apk'
  const size=r=>r.bytes>0?' · '+(r.bytes/1048576).toFixed(2)+' MB':''
  function action(parent,label,title,fn,style=''){
    const b=document.createElement('button')
    b.textContent=label
    b.className=style
    b.setAttribute('aria-label',title)
    b.onclick=fn
    parent.append(b)
    return b
  }
  function download(){
    if(!navigator.onLine){hint('Offline. Reconnect and tap Update to retry.');return}
    openExternal(current.url)
    hint('Open Reelora.apk and confirm Update. If interrupted, tap Update to retry.')
  }
  function hint(text){
    for(const parent of [bar,details]){
      const message=parent.querySelector('.releaseMessage')
      if(message) message.textContent=text
    }
  }
  function info(){
    details.replaceChildren()
    el('h2',details,current.title||'What’s new')
    el('p',details,'Version '+current.version+' · '+current.date+size(current))
    for(const [name,key] of [['What’s new','notes'],['New features','features'],['Bug fixes','fixes'],['Performance improvements','performance']]){
      if(current[key]){el('h3',details,name);el('p',details,current[key])}
    }
    el('p',details,'','releaseMessage')
    action(details,'Update','Download official APK',download,'releaseAction')
    action(details,'Close','Close details',()=>details.close())
    if(!details.open)details.showModal()
  }
  function draw(){
    const show=current?.status==='published' && current.build>installed && installed>0
    required=!!show && (current.mode==='mandatory'||installed<current.minimum)
    window.Android?.requireUpdate?.(required)
    bar.hidden=!show||(!required&&dismissed===current.build)
    bar.classList.toggle('required',required)
    document.body.classList.toggle('releaseGate',required)
    if(required && document.getElementById('player')) exitPlayer()
    if(document.getElementById('app'))document.getElementById('app').inert=required
    for(const node of document.querySelectorAll('header,main,nav,body>dialog:not(#releaseInfo)')){
      node.inert=required
      if(required&&node.open)node.close()
    }
    if(bar.hidden){details.close();return}
    bar.replaceChildren()
    const row=el('div',bar,'','releaseRow')
    el('span',row,'⇩','releaseIcon')
    const label=el('div',row,'','releaseLabel')
    el('b',label,required?'Update required':'Update available')
    el('small',label,'v'+current.version+size(current))
    action(row,'ⓘ','Update information',info)
    action(row,'Update','Download official APK',download,'releaseAction')
    if(!required)action(row,'×','Dismiss for this session',()=>{dismissed=current.build;draw()})
    el('small',bar,required?'Install this version to continue.':'','releaseMessage')
    if(required)action(bar,'Check again','Retry update check',()=>check(true))
    if(details.open)info()
  }
  async function check(manual=false){
    if(manual)dismissed=0
    if(pending)return pending
    last=Date.now()
    pending=(async()=>{
      try{
        const r=await requestJson(endpoint+'?check='+Date.now())
        if(!validRelease(r)||installed<=0)throw Error()
        current=r
        localStorage.setItem('reelora.release',JSON.stringify(r))
        draw()
        return r.status==='published'&&installed<r.build?'Update available · v'+r.version:'No published update available.'
      }catch{
        draw()
        hint('Unable to refresh. Check your connection and retry.')
        return 'Could not check for updates. Try again when connected.'
      }finally{pending=null}
    })()
    return pending
  }
  function resume(){if(Date.now()-last>500)check()}
  function alertsChanged(){
    const b=document.getElementById('releaseAlerts')
    if(b)b.textContent=Android.releaseAlerts()?'Disable background update alerts':'Enable background update alerts'
  }
  window.reelUpdates={check,resume,reopen(){dismissed=0;draw()},alertsChanged,blocked:()=>required}
  try{const r=JSON.parse(localStorage.getItem('reelora.release'));if(validRelease(r))current=r}catch{}
  draw()
  check()
  setInterval(()=>{if(!document.hidden)check()},300000)
  window.addEventListener('online',()=>check())
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)resume()})
})()
