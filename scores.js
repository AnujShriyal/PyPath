let period='xp', board=null, loading=true, scoreError=false
const xp=()=>count()*10
const badges=()=>[
 ['sprout','First steps','Finish your first lesson',count(),1],
 ['flame','On a roll','Practice 3 days in a row',state.longest||0,3],
 ['code-xml','Python pro','Finish Python Basics',completed(0,17),17],
 ['braces','Beyond basics','Finish Essentials',completed(17,26),9],
 ['network','Problem solver','Solve 5 DSA lessons',completed(26,total),5],
 ['trophy','Path complete','Finish every lesson',count(),total]
]
function leaderboard(){
 const list=badges()
 const level=Math.floor(xp()/100)+1
 return `<div class="league">
 <div class="leagueHead"><div><h1>Leaderboard</h1><p>Earn 10 XP for each new lesson you complete.</p></div>
 <button class="primary" data-page="Learn">Keep learning ${icon('arrow-right')}</button></div>
 <div class="leagueGrid"><div class="standings">
 <div class="tabs">${Object.entries({xp:'All time',week:'This week',dsa:'DSA'}).map(([id,label])=>`<button data-period="${id}" aria-pressed="${period===id}">${label}</button>`).join('')}</div>
 <div id="ranks">${rankTable()}</div></div>
 <div class="side"><section class="level"><div>${icon('zap')}Level ${level}<b>${xp()} XP</b></div>
 <progress value="${xp()%100}" max="100"></progress>${100-xp()%100} XP to level ${level+1}</section>
 <section class="awards"><h2>Achievements <small>${list.filter(a=>a[3]>=a[4]).length} / ${list.length}</small></h2>
 ${list.map(([symbol,title,desc,n,goal])=>`<div class="award ${n>=goal?'won':''}"><span>${icon(symbol)}</span><div><b>${title}</b><small>${desc}</small></div>${n>=goal?icon('circle-check'):'<small>'+n+'/'+goal+'</small>'}</div>`).join('')}</section></div></div></div>`
}
function rankTable(){
 if(loading&&!board)return '<p>Loading leaderboard…</p>'
 if(!board)return '<p>Shared rankings are unavailable. Your XP and achievements are saved locally.</p><button id="refresh">Try again</button>'
 const sorted=board.rows.slice().sort((a,b)=>b[period]-a[period])
 let place=0
 const rows=sorted.map((r,i)=>{
  if(!i||sorted[i-1][period]!==r[period])place=i+1
  return `<div class="rankRow ${r.mine?'mine':''}"><b>${r[period]?place:'–'}</b><span>${esc(r.name[0].toUpperCase())}</span><strong>${esc(r.name)}${r.mine?' (you)':''}</strong><b>${r[period]} XP</b></div>`
 }).join('')
 return `<div class="boardInfo"><span>${period==='week'?'New lessons synced since Monday, 00:00 UTC':period==='dsa'?'Data Structures & Algorithms lessons only':'All completed lessons across the three paths'}</span><button id="refresh" aria-label="Refresh scores">${icon('refresh-cw')}</button></div>
 ${scoreError?'<p role="alert">Could not update scores. Try refreshing.</p>':''}
 ${rows?'<div class="rankLabels"><span>Rank</span><span>Learner</span><span>Score</span></div>'+rows:'<div class="noRanks">'+icon('trophy')+'<h2>No learners yet</h2><p>Be the first to join this leaderboard.</p></div>'}
 <div class="joinBox">${board.joined?'<span>Your scores are visible to other learners on this server.</span><button id="leave">Leave leaderboard</button>':'<span>Share your display name and scores with other learners on this server.</span><button class="primary" id="join">Join leaderboard</button>'}</div>`
}
function refreshRanks(){
 if(page!=='Leaderboard'||!$('#ranks'))return
 $('#ranks').innerHTML=rankTable()
 lucide.createIcons()
}
let pending=Promise.resolve()
function scores(action){
 pending=pending.then(async()=>{
  loading=true
  try{
   const response=await fetch('api/scores',action?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(action==='leave'?{action}:{action,name:state.name,ids:Object.keys(state.notes).map(Number)})}:{cache:'no-store'})
   if(!response.ok)throw Error()
   const data=await response.json()
   if(!Array.isArray(data.rows))throw Error()
   board=data
   scoreError=false
   if(!action&&board.joined&&board.rows.find(r=>r.mine)?.xp!==xp()&&board.rows.find(r=>r.mine)?.xp<xp())scores('sync')
  }catch{scoreError=true}
  loading=false
  refreshRanks()
 })
 return pending
}
function syncScore(){
 if(board?.joined)scores('sync')
 else if(!board)scores()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.period){
  period=b.dataset.period
  for(const t of document.querySelectorAll('[data-period]'))t.setAttribute('aria-pressed',String(t===b))
  refreshRanks()
 }
 if(b.id==='refresh')scores()
 if(b.id==='join'){
  modal('<h2>Join leaderboard</h2><p>Other learners will see this name and your scores. The server saves completed lesson IDs to count points once. Your code and notes stay here.</p><p>Earlier lessons count for all-time and DSA scores. Weekly XP starts when you join.</p><label>Display name<input maxlength="32"></label><button class="primary" id="confirmJoin">Join and share scores</button>')
  $('dialog input').value=state.name
 }
 if(b.id==='confirmJoin'){
  state.name=$('dialog input').value.trim()||state.name
  save();header();lucide.createIcons();$('dialog').close();scores('join')
 }
 if(b.id==='leave')scores('leave')
})
