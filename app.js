const $ = selector => document.querySelector(selector)
const icon = name => '<i data-lucide="'+name+'"></i>'
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const format = s => esc(s).replace(/\|([^|]+)\|/g,'<code>$1</code>')
const key = 'pypath-v1'
const state = JSON.parse(localStorage.getItem(key)||'null') || {current:0,drafts:{},notes:{},days:[],name:'Learner'}
const save = () => localStorage.setItem(key, JSON.stringify(state))
const count = () => Object.keys(state.notes).length
const total = lessons.length
const number = i => String(i+1).padStart(2,'0')
const unit = () => units.findLastIndex(u=>u[2]<=state.current)
const opened = new Set([unit()])
let page='Home', worker, timer, passed=false
const currentKey = () => page==='Playground'?'free':state.current
const starter = () => page==='Playground'?'print("Hello, Python!")':''
function day(offset=0){
  const d = new Date()
  d.setDate(d.getDate()-offset)
  return d.toDateString()
}
function streak(){
  let n=0, offset=state.days.includes(day())?0:1
  while(state.days.includes(day(n+offset))) n++
  return n
}
function header(){
  $('header').innerHTML = `<div class="bar">
    <button class="brand" data-page="Home"><img src="duck.svg" alt="">Py<span>Path</span></button>
    <nav>${Object.keys(routes).map((p,i)=>`<button data-page="${p}" class="${p===page?'active':''}">${icon(['house','book-open','square-terminal','notebook-pen','trophy'][i])}${p}</button>`).join('')}</nav>
    <div class="user"><span title="Consecutive days of successful practice">${icon('flame')}${streak()} day streak</span><button id="profile" title="Profile and progress">${esc(state.name[0].toUpperCase())}</button></div></div>`
}
function sidebar(){
  const {title,start:begin,end}=activeTrack()
  const done=completed(begin,end), size=end-begin, pct=Math.round(done/size*100)
  return `<aside><div class="progress"><h2>${title}</h2>
  <div>${done} of ${size} lessons completed <b>${pct}%</b></div>
  <progress value="${done}" max="${size}"></progress></div>
  ${units.map(([name,symbol,start],j)=>{
    if(start<begin||start>=end)return ""
    const open=opened.has(j)
    return `<section><button class="unit" data-unit="${j}" aria-expanded="${open}"><span>${icon(symbol)}</span>${name}${icon(open?'chevron-up':'chevron-down')}</button>
    ${open?'<div class="rows">'+lessons.slice(start,units[j+1]?.[2]).map(([title],k)=>{
      const i=k+start
      return `<button class="row ${state.current===i?'selected':''} ${state.notes[i]?'done':''}" data-lesson="${i}"><span>${state.notes[i]?icon('check'):i+1-begin}</span>${title}${state.current===i?icon('play'):''}</button>`
    }).join('')+'</div>':''}</section>`
  }).join('')}</aside>`
}
function editor(){
 return `<div class="editor"><div class="tools"><img src="python.svg" alt="">main.py
 <button id="reset" title="Reset code" aria-label="Reset code">${icon('rotate-ccw')}</button>
 <button id="run" title="Ctrl + Enter">${icon('play')}Run code</button></div>
 <div class="source"><pre id="lines"></pre><pre id="highlight" aria-hidden="true"></pre><textarea id="code" wrap="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Python code"></textarea></div>
 <div class="console"><div>${icon('terminal')}Output<button id="clear" title="Clear output" aria-label="Clear output">${icon('trash-2')}</button></div><pre id="result" aria-live="polite"></pre></div></div>`
}
function learn(){
 const i=state.current,[title]=lessons[i]
 return sidebar()+`<article class="${lessons[i][3]?"advanced":""}"><button id="course">${icon('list')}Course lessons ${icon('chevron-down')}</button>
 <div class="hero"><div><strong>Lesson ${number(i-activeTrack().start)}</strong>${icon('clock-3')}${i<5?5:i<15?8:12} min</div><h1>${title}</h1></div>
 ${instruction(i)}
 ${editor()}<div id="feedback" role="status"></div>
 <div class="actions"><button id="hint" aria-expanded="false">${icon('lightbulb')}Show hint</button>
 <button id="complete" class="primary">${state.notes[i]?'Continue':'Complete lesson'} ${icon('arrow-right')}</button></div>
 <div id="tip" hidden>${esc(lessons[i][5])}${lessons[i][7]?`<details><summary>View worked solution</summary><pre>${esc(lessons[i][7])}</pre></details>`:""}</div></article>`
}
function notes(){
 return `<article class="single"><div class="title"><h1>My Notes</h1>${count()?'<button class="primary" id="download">'+icon('download')+'Export notes</button>':''}</div>
 ${count()?Object.entries(state.notes).map(([i,n])=>`<section class="note"><button data-lesson="${i}">${activeTrack(+i).title} · ${number(+i-activeTrack(+i).start)} ${icon('arrow-up-right')}</button><h2>${lessons[i][0]}</h2><p>${format(lessons[i][1])}</p><pre>${esc(n.code)}</pre><b>Output</b><pre>${esc(n.output)}</pre><label>My thoughts<textarea data-note="${i}" placeholder="Add a reminder…">${esc(n.memo||'')}</textarea></label></section>`).join(''):
 '<div class="empty"><img src="duck.svg" width="72" alt=""><h2>Your notebook is ready</h2><p>Finish a lesson to save its key idea, your code and the output here automatically.</p><button data-page="Learn" class="primary">Go to lessons '+icon('arrow-right')+'</button></div>'}</article>`
}
function render(){
 stop()
 $('main').classList.remove('expanded')
 header()
 $('main').innerHTML=page==='Leaderboard'?leaderboard():page==='Home'?home():page==='Learn'?learn():page==='My Notes'?notes():`<article class="single playground"><h1>Playground</h1><p>Try your own Python code. Your draft is saved in this browser.</p>${editor()}</article>`
 lucide.createIcons()
 if($('#code')){
  const input=$('#code')
  input.value=state.drafts[currentKey()]??starter()
  input.placeholder='Write your Python code here…'
  input.onblur=()=>input.setAttribute('placeholder','Write your Python code here…')
  input.onfocus=()=>input.removeAttribute('placeholder')
  input.oninput=()=>{stop();state.drafts[currentKey()]=input.value;save();paint();clearResult()}
  input.onscroll=()=>{ $('#lines').scrollTop=$('#highlight').scrollTop=input.scrollTop; $('#highlight').scrollLeft=input.scrollLeft }
  input.onkeydown=e=>{
    if(e.key==='Backspace' && input.selectionStart===input.selectionEnd && /^(    )+$/.test(input.value.slice(0,input.selectionStart).split('\n').pop())){
      e.preventDefault()
      input.setRangeText('',input.selectionStart-4,input.selectionStart,'end')
      input.oninput()
    }
    else if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();run(false)}
    else if(e.key==='Enter'){
      const line=input.value.slice(0,input.selectionStart).split('\n').pop()
      e.preventDefault()
      input.setRangeText('\n'+line.match(/^ */)[0]+(line.trimEnd().endsWith(':')?'    ':''),input.selectionStart,input.selectionEnd,'end')
      input.oninput()
    }
  }
  paint();clearResult()
 }
}
function paint(){
 const code=$('#code').value
 $('#lines').textContent=code.split('\n').map((_,i)=>i+1).join('\n')+'\n'
 $('#highlight').innerHTML=esc(code).replace(/("[^"\n]*"|'[^'\n]*'|#.*|\b(?:print|len|range|if|else|def|for|in|return|False|True|\d+)\b)/g,m=>'<span class="'+(m.startsWith('#')?'comment':/^['"]/.test(m)?'string':/^(print|len|range)$/.test(m)?'fun':'keyword')+'">'+m+'</span>')+'\n'
 $('#code').onscroll()
}
function stop(){
 clearTimeout(timer)
 worker?.terminate()
 worker=null
 if($('#run')) $('#run').disabled=false
}
function clearResult(){
 passed=false
 $('#result').className='placeholder'
 $('#result').textContent='Your output will appear here'
 if($('#feedback')) $('#feedback').textContent=''
}
function run(finish){
 if(worker)return
 const code=$('#code').value, lesson=page==='Learn'?lessons[state.current]:null
 const result=$('#result')
 clearResult()
 if(lesson && (!code.trim() || code.includes('___') && lesson[3])){
  result.className='error'
  result.textContent=code.trim()?'Replace ___ with your own code. See the hint below if you get stuck.':'Type your code in the editor first. Use the example above as a guide.'
  result.scrollIntoView({block:'nearest'})
  return
 }
 result.textContent='Running Python…'
 $('#run').disabled=true
 worker=new Worker('runner.js')
 function show({error,output,valid,detail}){
  stop()
  result.className=error?'error':''
  result.textContent=error||output||'Finished with no output.'
  if(error){
   const tips={IndentationError:'Indent lines inside a block by four spaces.',SyntaxError:'Check your quotes, parentheses and colons.',NameError:'Check spelling and define names before using them. Put text in quotes.',TypeError:'Check what kind of value each operation needs.',IndexError:'List positions start at 0 and stop one before the length.'}
   for(const [name,tip] of Object.entries(tips))if(error.includes(name)){result.textContent+='\n'+tip;break}
   result.scrollIntoView({block:'nearest'})
   return
  }
  if(!lesson)return
  passed=valid&&output===lesson[4]
  $('#feedback').className=passed?'success':'retry'
  $('#feedback').textContent=passed?'Correct! '+(state.notes[state.current]?'Your notes are up to date.':'Complete the lesson to save your notes.'):detail?detail:output===lesson[4]?'The output matches. Try using the approach in the hint.':'Try again. Expected output:\n'+lesson[4]
  $('#feedback').scrollIntoView({block:'nearest'})
  if(passed && (finish||state.notes[state.current]))complete(finish)
 }
 worker.onmessage=e=>show(e.data)
 worker.onerror=()=>show({error:'Python could not start. Refresh the page and try again.'})
 timer=setTimeout(()=>show({error:'Time limit reached. Check for a loop that never ends.'}),12000)
 worker.postMessage({code,rule:lesson?.[6]})
}
function modal(content){
 $('dialog').innerHTML='<button id="close" aria-label="Close">'+icon('x')+'</button>'+content
 lucide.createIcons()
 $('dialog').showModal()
}
function complete(advance=true){
 const i=state.current
 const fresh=!state.notes[i]
 const locked=badges().filter(a=>a[3]<a[4]).map(a=>a[1])
 if(!passed&&!state.notes[i])return run(true)
 if(passed){
  state.notes[i]={...state.notes[i],code:$('#code').value,output:$('#result').textContent}
  if(!state.days.includes(day()))state.days.push(day())
  state.longest=Math.max(state.longest||0,streak())
  save()
  if(fresh)syncScore()
 }
 if(!advance){header();lucide.createIcons();return}
 const next=lessons.findIndex((_,j)=>j>i&&!state.notes[j])
 const target=next<0?lessons.findIndex((_,j)=>!state.notes[j]):next
 render()
 const unlocked=badges().filter(a=>locked.includes(a[1])&&a[3]>=a[4]).map(a=>a[1])
 modal(`<img src="duck.svg" width="66" alt=""><h2>${target<0?'Course complete!':'Lesson complete!'}</h2>${fresh?'<p class="earned">+10 XP · '+xp()+' XP total</p>':''}${unlocked.length?'<p>Unlocked '+unlocked.join(', ')+'</p>':''}<p>Your code, output and key takeaway are saved in My Notes.</p><button class="primary" ${target<0?'data-page="My Notes"':'data-lesson="'+target+'"'}>${target<0?'Review notes':'Next lesson'} ${icon('arrow-right')}</button>`)
}
document.addEventListener('input',e=>{
 if(e.target.hasAttribute('data-note')){state.notes[e.target.dataset.note].memo=e.target.value;save()}
})
document.onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 const {page:p,unit:u,lesson:l}=b.dataset
 if(p||l!=null){
  $('dialog').close()
  navigate(p||'Learn',l==null?state.current:+l)
 }else if(u!=null){
  if(opened.has(+u))opened.delete(+u);else opened.add(+u)
  $('aside').outerHTML=sidebar();lucide.createIcons()
 }else switch(b.id){
 case 'course':$('main').classList.toggle('expanded');break
 case 'run':run(false);break
 case 'complete':complete();break
 case 'clear':stop();clearResult();break
 case 'scaffold':
  if(!$('#code').value.trim()||confirm('Replace your draft with starter code?')){
   const input=$('#code')
   input.value=lessons[state.current][3]
   input.oninput()
   input.focus()
   const pos=input.value.indexOf('___')
   input.setSelectionRange(pos,pos+3)
   input.scrollTop=Math.max(0,(input.value.slice(0,pos).split('\n').length-4)*26)
   input.onscroll()
  }
  break
 case 'reset':if($('#code').value===starter()||confirm('Reset this editor? Your current draft will be lost.')){$('#code').value=starter();$('#code').oninput()}break
 case 'hint':
  $('#tip').hidden=!$('#tip').hidden
  b.setAttribute('aria-expanded',!$('#tip').hidden)
  b.lastChild.textContent=$('#tip').hidden?'Show hint':'Hide hint'
  if(!$('#tip').hidden)$('#tip').scrollIntoView({block:'nearest'})
  break
 case 'close':$('dialog').close();break
 case 'profile':
  modal(`<h2>Learning profile</h2><p>${count()} of ${total} lessons complete · ${streak()} day streak</p><p>Complete a lesson or rerun a correct solution each day to keep your streak. Your notes stay in this browser. If you join the leaderboard, your name and scores are shared.</p><label>Display name<input maxlength="32"></label><button id="save" class="primary">Save</button>`)
  $('dialog input').value=state.name;break
 case 'save':
  state.name=$('dialog input').value.trim()||state.name;save();$('dialog').close();header();lucide.createIcons();syncScore();break
 case 'download':{
  const md=Object.entries(state.notes).map(([i,n])=>['## '+lessons[i][0],lessons[i][1].replaceAll('|','`'),'```python\n'+n.code+'\n```','Output\n\n```\n'+n.output+'\n```',n.memo].join('\n\n')).join('\n\n')
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([md],{type:'text/markdown'}));a.download='PyPath-notes.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
 }
}
state.longest=Math.max(state.longest||0,streak())
window.addEventListener("hashchange",route)
route()
if(page!=="Leaderboard")scores()
