const routes={Home:'home',Learn:'learn',Playground:'playground','My Notes':'notes',Leaderboard:'leaderboard'}
function navigate(p,i){
 const hash='#/'+routes[p]+(p==='Learn'?'/'+(i+1):'')
 if(location.hash===hash)route()
 else location.hash=hash
}
function route(){
 const [,slug,id]=location.hash.split('/')
 page=Object.keys(routes).find(p=>routes[p]===slug)||'Home'
 if(page==='Learn'){
  if(id && lessons[Number(id)-1])state.current=Number(id)-1
  opened.clear()
  opened.add(unit())
  save()
 }
 $('dialog').close()
 document.title=(page==='Home'?'Learn Python & DSA':page==='Learn'?lessons[state.current][0]:page)+' · PyPath'
 render()
 if(page==="Leaderboard")scores()
 window.scrollTo(0,0)
}
function activeTrack(i=state.current){return tracks.find(t=>i>=t.start&&i<t.end)}
function completed(start,end){return Object.keys(state.notes).filter(k=>+k>=start&&+k<end).length}
function resume(t){
 const next=lessons.findIndex((_,i)=>i>=t.start&&i<t.end&&!state.notes[i])
 if(t===activeTrack()&&!state.notes[state.current]&&state.drafts[state.current]?.trim())return state.current
 return next<0?t.start:next
}
function instruction(i){
 const [,idea,task,scaffold,expected,,,,example,result,why]=lessons[i]
 const call=scaffold.split('\n').at(-1)
 const signature=scaffold.split('\n').find(line=>line.startsWith('def solve('))
 return `<div class="intro">
 <h2>${icon('book-open')}How it works</h2>
 <p>${format(idea)}</p>
 <div class="demo"><div><strong>Example</strong><pre>${esc(example)}</pre></div><div><strong>Output</strong><pre>${esc(result)}</pre></div></div>
 <p>${format(why)}</p>
 </div>
 <div class="practice"><h2>${icon('pencil-line')}Your turn</h2>
 <p>${format(task)}</p>
 ${scaffold?`<p>Define <code>${esc(signature)}</code> and return the answer inside the function. Test it with this line outside the function.</p><pre>${esc(call)}</pre>`:''}
 <div class="expected"><b>Expected output</b><pre>${esc(expected)}</pre></div>
 ${scaffold?'<button id="scaffold">'+icon('list-plus')+'Use starter code</button>':''}</div>`
}
function home(){
 const start=!state.notes[state.current]?state.current:lessons.findIndex((_,i)=>i>state.current&&!state.notes[i])
 const target=start<0?Math.max(0,lessons.findIndex((_,i)=>!state.notes[i])):start
 const returning=count()||state.drafts[state.current]!=null||state.current>0
 return `<div class="home">
 <div class="welcome">
 <h1>${returning?'Continue learning':'Learn Python, step by step.'}</h1>
 <p>${returning?esc(lessons[target][0])+' · '+activeTrack(target).title:'Write real code in your browser, from your first print statement to graph algorithms. Get automatic notes after every lesson.'}</p>
 <button class="primary" data-lesson="${target}">${returning?'Resume lesson':'Start learning'}${icon('arrow-right')}</button>
 </div>
 <div class="title"><h2>Learning paths</h2><span>${count()} of ${total} lessons completed</span></div>
 <div class="cards">${tracks.map((t,j)=>{
  const done=completed(t.start,t.end),size=t.end-t.start
  return `<a href="#/learn/${resume(t)+1}" class="path"><div class="badge"><span>${icon(t.symbol)}</span>${t.level}</div>
  <h3>${t.title}</h3><p>${t.description}</p>
  <div class="meta">${icon('book-open')}${size} lessons <b>${done===size?'Review':done?'Continue':'Start path'} ${icon('arrow-right')}</b></div>
  <progress value="${done}" max="${size}" aria-label="${t.title} progress"></progress></a>`
 }).join('')}</div>
 <div class="title library"><h2>Lesson library</h2><label>${icon('search')}<input id="search" type="search" placeholder="Search Python & DSA" aria-label="Search lessons"></label></div>
 <div id="catalog">${catalog('')}</div>
 </div>`
}
function catalog(query){
 return tracks.map(t=>{
  const items=lessons.map(([title,info],i)=>{
   if(i<t.start||i>=t.end)return ''
   const category=units.findLast(u=>u[2]<=i)[0]
   if(![title,info,category,t.title,t.description].join(' ').toLowerCase().includes(query))return ''
   return `<a href="#/learn/${i+1}"><span>${state.notes[i]?'✓':number(i-t.start)}</span>${title}<small>${category}</small></a>`
  }).join('')
  return items?`<details ${query?'open':''}><summary>${t.title} <small>${completed(t.start,t.end)} / ${t.end-t.start}</small></summary>${items}</details>`:''
 }).join('')||'<p>No matching lessons. Try “lists” or “search”.</p>'
}
document.addEventListener('input',e=>{
 if(e.target.id==='search')$('#catalog').innerHTML=catalog(e.target.value.trim().toLowerCase())
})
