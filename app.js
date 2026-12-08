
// Navigation is delegated at document level so tab switching remains functional
// even if a separate dashboard widget fails during initialization.
document.addEventListener("click", function(event) {
  const navButton = event.target.closest("nav button[data-view]");
  if (navButton) {
    event.preventDefault();
    const target = navButton.dataset.view;
    document.querySelectorAll(".view").forEach(view => {
      view.classList.toggle("active", view.id === target);
    });
    document.querySelectorAll("nav button[data-view]").forEach(button => {
      button.classList.toggle("active", button === navButton);
    });
    window.scrollTo(0, 0);
  }
});

const KEY="gate27_tracker_v1";
const defaultSubjects=[
["Engineering Mathematics",["Linear algebra","Calculus","Differential equations","Probability and statistics","Numerical methods"]],
["Engineering Mechanics",["Statics","Dynamics","Friction","Centroid and moment of inertia"]],
["Strength of Materials",["Stress and strain","SFD and BMD","Bending and shear stress","Torsion","Deflection","Columns"]],
["Structural Analysis",["Determinate structures","Trusses","Influence lines","Indeterminate structures","Slope deflection","Moment distribution"]],
["Geotechnical Engineering",["Soil properties","Index properties","Permeability","Effective stress","Compaction","Consolidation","Shear strength","Earth pressure","Bearing capacity","Slope stability"]],
["Fluid Mechanics",["Fluid properties","Hydrostatics","Fluid kinematics","Fluid dynamics","Dimensional analysis","Boundary layer","Pipe flow","Open channel flow"]],
["Environmental Engineering",["Water demand","Water treatment","Wastewater treatment","Sewerage","Air pollution","Solid waste"]],
["Transportation Engineering",["Highway materials","Geometric design","Traffic engineering","Pavement design","Railways","Airport engineering"]],
["Surveying",["Measurements and errors","Compass surveying","Levelling","Traversing","Tacheometry","Curves","Photogrammetry"]],
["RCC and Steel Structures",["Working stress and limit state","Flexure","Shear and bond","Columns","Footings","Steel tension members","Compression members","Beams","Connections"]],
["Hydrology and Irrigation",["Hydrologic cycle","Precipitation","Runoff","Infiltration","Floods","Groundwater","Canals"," dams and reservoirs"]]
];
const today=()=>new Date().toLocaleDateString("en-CA");
const dateObj=s=>new Date(s+"T12:00:00");
const fmtDate=s=>dateObj(s).toLocaleDateString(undefined,{day:"2-digit",month:"short",year:"numeric"});
const weekStart=d=>{let x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return x};
const dateKey=d=>{let x=new Date(d);return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0")};
let state=load();
function fresh(){return {weeklyTarget:21,dailyTarget:3,subjects:defaultSubjects.map(([name,topics])=>({name,topics:topics.map(t=>({name:t,status:"Not started"}))})),sessions:[],mocks:[]}}
function load(){try{return {...fresh(),...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch(e){return fresh()}}
function save(){localStorage.setItem(KEY,JSON.stringify(state));render()}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function mins(arr){return arr.reduce((a,x)=>a+Number(x.minutes||0),0)}
function hours(m){return Math.floor(m/60)+"h "+(m%60)+"m"}
function toast(s){let t=document.getElementById("toast");t.textContent=s;t.style.display="block";setTimeout(()=>t.style.display="none",2200)}
function weekSessions(offset=0){let start=weekStart(new Date());start.setDate(start.getDate()+offset*7);let end=new Date(start);end.setDate(end.getDate()+7);return state.sessions.filter(s=>{let d=dateObj(s.date);return d>=start&&d<end})}
function daySessions(d=today()){return state.sessions.filter(s=>s.date===d)}
function streakCount(){let n=0,d=new Date();while(true){let k=dateKey(d);if(mins(daySessions(k))>0){n++;d.setDate(d.getDate()-1)}else break}return n}
function fillSelect(el,includeAll=false){if(!el)return;el.innerHTML=(includeAll?'<option value="all">All subjects</option>':"")+state.subjects.map(s=>`<option>${esc(s.name)}</option>`).join("")}

const dailyQuotes = ['Show up today. Small efforts compound.', 'One solved problem is progress. One focused hour is progress.', 'Your rank is built in ordinary study sessions, not extraordinary moods.', 'Understand the concept. Practise the method. Repeat tomorrow.', 'Consistency is doing the work even when the day feels average.', 'Do not measure a session by its length alone; measure what you learned.', 'Every PYQ you analyse makes the next one less unfamiliar.', "Make today's effort useful to the person you want to become.", 'Discipline keeps your preparation moving when motivation is quiet.', 'Small, repeatable targets beat ambitious plans you cannot sustain.', 'Confusion is not failure. It is a signal to slow down and understand.', 'Revise what you studied; memory grows when you return to it.', 'Accuracy comes from careful thinking, not hurried attempts.', 'Treat mistakes as data. Find the gap, fix it, and try again.', "Your competition is yesterday's understanding. Improve it today.", 'Finish one topic properly before chasing ten new ones.', 'An honest study log is more valuable than an impressive one.', 'Protect your focus. Give each study session a clear purpose.', 'Progress may be quiet, but every completed session counts.', 'Do the next useful thing. Then repeat.', 'Master the basics; difficult questions are built on them.', 'Your preparation gets stronger each time you revisit a weak area.', 'Start before you feel ready. Clarity often follows effort.', 'Steady work today reduces pressure tomorrow.', 'Take breaks deliberately, then return with attention.', 'Do not confuse watching a lecture with mastering its topic. Practise.', 'Use your time with intention, not guilt.', 'A mock test is feedback, not a verdict.', 'Build a routine you can repeat on your least motivated day.', 'Keep the promise you made to yourself: study with focus today.'];
function renderDailyQuote(){
 const now=new Date();
 const dayNumber=Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000);
 const quote=dailyQuotes[((dayNumber%dailyQuotes.length)+dailyQuotes.length)%dailyQuotes.length];
 const quoteEl=document.getElementById("dailyQuote");
 const dateEl=document.getElementById("quoteDate");
 if(quoteEl) quoteEl.textContent=quote;
 if(dateEl) dateEl.textContent=now.toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short"});
}

function render(){
 renderDailyQuote();
 let now=today(),tm=mins(daySessions(now)),wm=mins(weekSessions()),wt=state.weeklyTarget*60;
 document.getElementById("todayLabel").textContent=new Date().toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short"});
 document.getElementById("todayHours").textContent=hours(tm);document.getElementById("todayTargetText").textContent="Target: "+state.dailyTarget+"h";
 document.getElementById("todayBar").style.width=Math.min(100,tm/(state.dailyTarget*60)*100)+"%";
 document.getElementById("weekHours").textContent=(wm/60).toFixed(1)+"h";document.getElementById("weekTargetText").textContent="Target: "+state.weeklyTarget+"h";
 document.getElementById("weekBar").style.width=Math.min(100,wm/wt*100)+"%";document.getElementById("weekPct").textContent=Math.round(wm/wt*100)+"%";document.getElementById("weekPctBar").style.width=Math.min(100,wm/wt*100)+"%";
 document.getElementById("streak").textContent=streakCount()+" days";document.getElementById("deficit").textContent=(Math.max(0,wt-wm)/60).toFixed(1)+"h";
 document.getElementById("weeklyTarget").value=state.weeklyTarget;document.getElementById("settingWeekly").value=state.weeklyTarget;document.getElementById("settingDaily").value=state.dailyTarget;
 ["quickSubject","logSubject","timerSubject"].forEach(id=>fillSelect(document.getElementById(id)));fillSelect(document.getElementById("logFilter"),true);
 const recent=[...state.sessions].sort((a,b)=>(b.date+b.id).localeCompare(a.date+a.id)).slice(0,4);
 document.getElementById("recentSessions").innerHTML=recent.length?recent.map(sessionHTML).join(""):'<div class="empty">No sessions yet. Log your first study session.</div>';
 let filter=document.getElementById("logFilter")?.value||"all";let logs=[...state.sessions].filter(s=>filter==="all"||s.subject===filter).sort((a,b)=>(b.date+b.id).localeCompare(a.date+a.id));
 document.getElementById("allSessions").innerHTML=logs.length?logs.map(sessionHTML).join(""):'<div class="empty">No matching study sessions.</div>';
 renderSubjects();renderAnalytics();
}
function sessionHTML(s){return `<div class="listitem"><div class="row"><strong>${esc(s.subject)}</strong><span class="small" style="color:var(--accent)">${hours(+s.minutes)}</span></div><div class="muted small">${esc(s.activity)} · ${fmtDate(s.date)}${s.topic?" · "+esc(s.topic):""}</div>${s.notes?`<div class="small" style="margin-top:4px">${esc(s.notes)}</div>`:""}<div class="row" style="justify-content:flex-end;margin-top:5px"><button class="btn secondary smallbtn" onclick="editSession('${s.id}')">Edit</button><button class="btn secondary smallbtn" onclick="deleteSession('${s.id}')">Delete</button></div></div>`}

window.editSession=id=>{
 let s=state.sessions.find(x=>x.id===id);if(!s)return;
 fillSelect(document.getElementById("editSubject"));
 document.getElementById("editId").value=s.id;
 document.getElementById("editDate").value=s.date;
 document.getElementById("editMinutes").value=s.minutes;
 document.getElementById("editSubject").value=s.subject;
 document.getElementById("editActivity").value=s.activity;
 document.getElementById("editTopic").value=s.topic||"";
 document.getElementById("editNotes").value=s.notes||"";
 document.getElementById("editDialog").showModal();
};
document.getElementById("closeEdit").onclick=()=>document.getElementById("editDialog").close();
document.getElementById("editForm").onsubmit=e=>{
 e.preventDefault();let id=document.getElementById("editId").value;
 let s=state.sessions.find(x=>x.id===id);if(!s)return;
 Object.assign(s,{date:document.getElementById("editDate").value,minutes:+document.getElementById("editMinutes").value,subject:document.getElementById("editSubject").value,activity:document.getElementById("editActivity").value,topic:document.getElementById("editTopic").value,notes:document.getElementById("editNotes").value});
 document.getElementById("editDialog").close();save();toast("Study session updated");
};

window.deleteSession=id=>{if(confirm("Delete this study session?")){state.sessions=state.sessions.filter(s=>s.id!==id);save();toast("Session deleted")}};

function renderSubjectManager(){
 const el=document.getElementById("manageSubjects");if(!el)return;
 el.innerHTML=state.subjects.map((s,i)=>`<div class="listitem"><div class="row"><div><strong>${esc(s.name)}</strong><div class="muted small">${s.topics.length} topics</div></div><div class="row"><button class="btn secondary smallbtn" onclick="renameSubject(${i})">Rename</button><button class="btn danger smallbtn" onclick="removeSubject(${i})">Delete</button></div></div></div>`).join("");
}
window.renameSubject=i=>{
 const s=state.subjects[i];if(!s)return;
 const name=prompt("Enter the new subject name:",s.name);if(!name||!name.trim())return;
 const clean=name.trim();
 if(state.subjects.some((x,j)=>j!==i&&x.name.toLowerCase()===clean.toLowerCase())){alert("A subject with this name already exists.");return}
 const old=s.name;s.name=clean;state.sessions.forEach(x=>{if(x.subject===old)x.subject=clean});
 save();toast("Subject renamed");
};
window.removeSubject=i=>{
 const s=state.subjects[i];if(!s)return;
 if(state.sessions.some(x=>x.subject===s.name)){alert("This subject has study sessions. Rename it instead, or delete its study sessions first.");return}
 if(!confirm("Delete subject '"+s.name+"' and its topic checklist?"))return;
 state.subjects.splice(i,1);if(!state.subjects.length)state.subjects.push({name:"New subject",topics:[]});
 save();toast("Subject deleted");
};
document.getElementById("addSubjectBtn").onclick=()=>{
 const name=prompt("Enter the subject name:");if(!name||!name.trim())return;
 const clean=name.trim();if(state.subjects.some(x=>x.name.toLowerCase()===clean.toLowerCase())){alert("This subject already exists.");return}
 const raw=prompt("Enter topics separated by commas (optional):","");
 const topics=(raw||"").split(",").map(x=>x.trim()).filter(Boolean).map(name=>({name,status:"Not started"}));
 state.subjects.push({name:clean,topics});save();toast("Subject added");
};

function renderSubjects(){
 renderSubjectManager();
 let selected=document.querySelector("#subjectTabs button.active")?.dataset.subject||state.subjects[0].name;
 document.getElementById("subjectTabs").innerHTML=state.subjects.map(s=>`<button data-subject="${esc(s.name)}" class="${s.name===selected?"active":""}">${esc(s.name)}</button>`).join("");
 document.querySelectorAll("#subjectTabs button").forEach(b=>b.onclick=()=>{document.querySelectorAll("#subjectTabs button").forEach(x=>x.classList.remove("active"));b.classList.add("active");renderTopicPanel(b.dataset.subject)});
 renderTopicPanel(selected);
 document.getElementById("subjectTime").innerHTML=state.subjects.map(s=>{let m=mins(state.sessions.filter(x=>x.subject===s.name));return `<div class="subject"><div class="grow"><strong>${esc(s.name)}</strong><div class="progress"><i style="width:${Math.min(100,m/600*100)}%"></i></div></div><small>${(m/60).toFixed(1)}h</small></div>`}).join("");
}
function renderTopicPanel(name){
 let s=state.subjects.find(x=>x.name===name)||state.subjects[0];if(!s)return;
 let done=s.topics.filter(t=>t.status==="Completed").length,rev=s.topics.filter(t=>t.status==="Revise").length;
 document.getElementById("topicPanel").innerHTML=`<div class="row"><div><h3>${esc(s.name)}</h3><span class="muted small">${done}/${s.topics.length} completed · ${rev} to revise</span></div><strong style="color:var(--accent)">${Math.round(done/Math.max(1,s.topics.length)*100)}%</strong></div><div class="progress" style="margin:10px 0 12px"><i style="width:${done/Math.max(1,s.topics.length)*100}%"></i></div>${s.topics.map((t,i)=>`<div class="subject"><div class="grow"><strong>${esc(t.name)}</strong></div><select data-topic="${i}" style="width:130px;padding:8px;font-size:12px"><option ${t.status==="Not started"?"selected":""}>Not started</option><option ${t.status==="In progress"?"selected":""}>In progress</option><option ${t.status==="Completed"?"selected":""}>Completed</option><option ${t.status==="Revise"?"selected":""}>Revise</option></select></div>`).join("")}`;
 document.querySelectorAll("#topicPanel select[data-topic]").forEach(el=>el.onchange=()=>{s.topics[+el.dataset.topic].status=el.value;save();document.querySelector(`#subjectTabs button[data-subject="${CSS.escape(name)}"]`)?.classList.add("active")});
}
function renderAnalytics(){
 let start=weekStart(new Date()),cells=[];start.setDate(start.getDate()-77);
 for(let i=0;i<84;i++){let d=new Date(start);d.setDate(start.getDate()+i);let m=mins(daySessions(dateKey(d))),v=m===0?0:m<60?1:m<120?2:m<240?3:4;cells.push(`<div class="heatcell" data-v="${v}" title="${dateKey(d)}: ${hours(m)}"></div>`)}
 document.getElementById("heatmap").innerHTML='<div class="heatlabels"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span></div><div class="heat">'+cells.join("")+'</div>';
 let rows=[];for(let i=7;i>=0;i--){let arr=weekSessions(-i),m=mins(arr),d=new Date();d.setDate(d.getDate()-((d.getDay()+6)%7)-i*7);rows.push(`<tr><td>${dateKey(d)}</td><td>${(m/60).toFixed(1)}h</td><td>${Math.round(m/(state.weeklyTarget*60)*100)}%</td></tr>`)}
 document.getElementById("weeklyTable").innerHTML=`<table><thead><tr><th>Week starting</th><th>Hours</th><th>Target</th></tr></thead><tbody>${rows.join("")}</tbody></table>`;
 let acts=["Lecture","Concept study","PYQ practice","Revision","Mock test","Test analysis"];document.getElementById("activityBreakdown").innerHTML=acts.map(a=>{let m=mins(state.sessions.filter(s=>s.activity===a));return `<div class="subject"><div class="grow"><strong>${a}</strong><div class="progress"><i style="width:${Math.min(100,m/Math.max(60,mins(state.sessions))*100)}%"></i></div></div><small>${(m/60).toFixed(1)}h</small></div>`}).join("");
 document.getElementById("mockList").innerHTML=state.mocks.length?state.mocks.slice().reverse().map(m=>`<div class="listitem"><div class="row"><strong>${esc(m.name)}</strong><strong style="color:var(--accent)">${m.score}/${m.outOf}</strong></div><div class="muted small">${fmtDate(m.date)} · ${m.accuracy!==""?m.accuracy+"% accuracy · ":""}${m.attempted||0} attempted</div><button class="btn secondary smallbtn" style="margin-top:6px" onclick="deleteMock('${m.id}')">Delete</button></div>`).join(""):'<div class="empty">No mock results recorded yet.</div>';
}
window.deleteMock=id=>{if(confirm("Delete this mock result?")){state.mocks=state.mocks.filter(x=>x.id!==id);save()}};
function addSession(data){state.sessions.push({...data,id:Date.now().toString(36)+Math.random().toString(36).slice(2,6)});save();toast("Study session saved")}

// Stopwatch-style study timer. Its start timestamp is persisted so elapsed
// time continues correctly if the app is closed or the phone screen locks.
const TIMER_KEY="gate27_active_study_timer_v1";
let activeTimer=null;
let timerInterval=null;
function readTimer(){try{return JSON.parse(localStorage.getItem(TIMER_KEY)||"null")}catch(e){return null}}
function elapsedSeconds(){return activeTimer?Math.max(0,Math.floor((Date.now()-activeTimer.startedAt)/1000)):0}
function timerClock(sec){
 const hh=String(Math.floor(sec/3600)).padStart(2,"0");
 const mm=String(Math.floor((sec%3600)/60)).padStart(2,"0");
 const ss=String(sec%60).padStart(2,"0");
 return hh+":"+mm+":"+ss;
}
function updateTimerUI(){
 const display=document.getElementById("timerDisplay");
 const status=document.getElementById("timerStatus");
 const start=document.getElementById("timerStart");
 const stop=document.getElementById("timerStop");
 const hint=document.getElementById("timerHint");
 if(!display||!status||!start||!stop)return;
 display.textContent=timerClock(elapsedSeconds());
 const running=!!activeTimer;
 status.textContent=running?"RUNNING":"NOT STARTED";
 status.style.background=running?"#203e3c":"#26354b";
 status.style.color=running?"var(--accent)":"var(--muted)";
 start.disabled=running;stop.disabled=!running;
 document.getElementById("timerSubject").disabled=running;
 document.getElementById("timerActivity").disabled=running;
 document.getElementById("timerTopic").disabled=running;
 hint.textContent=running
  ? "Timer is running for "+activeTimer.subject+". You can leave the app; the elapsed time will keep counting. Stop & save when you finish."
  : "Start when you begin studying. Stop when you take a break; elapsed time will be added to your study log.";
}
function startStudyTimer(){
 if(activeTimer)return;
 activeTimer={
  startedAt:Date.now(),
  subject:document.getElementById("timerSubject").value,
  activity:document.getElementById("timerActivity").value,
  topic:document.getElementById("timerTopic").value.trim()
 };
 localStorage.setItem(TIMER_KEY,JSON.stringify(activeTimer));
 updateTimerUI();
 if(timerInterval)clearInterval(timerInterval);
 timerInterval=setInterval(updateTimerUI,1000);
}
function stopStudyTimer(){
 if(!activeTimer)return;
 const end=Date.now();
 const seconds=Math.max(1,Math.floor((end-activeTimer.startedAt)/1000));
 const durationMinutes=Math.max(1,Math.round(seconds/60));
 const startDate=dateKey(new Date(activeTimer.startedAt));
 const subject=activeTimer.subject,activity=activeTimer.activity,topic=activeTimer.topic;
 activeTimer=null;
 localStorage.removeItem(TIMER_KEY);
 if(timerInterval){clearInterval(timerInterval);timerInterval=null;}
 addSession({
  date:startDate,
  subject:subject,
  minutes:durationMinutes,
  activity:activity,
  topic:topic,
  notes:"Logged using study timer ("+timerClock(seconds)+")"
 });
 document.getElementById("timerTopic").value="";
 updateTimerUI();
 toast("Timer session saved: "+hours(durationMinutes));
}
document.getElementById("timerStart").addEventListener("click",startStudyTimer);
document.getElementById("timerStop").addEventListener("click",stopStudyTimer);
activeTimer=readTimer();
if(activeTimer){
 const subjectSelect=document.getElementById("timerSubject");
 // The subject list is populated by render() before timer controls are updated.
 if(subjectSelect && activeTimer.subject) subjectSelect.value=activeTimer.subject;
 document.getElementById("timerActivity").value=activeTimer.activity||"Concept study";
 document.getElementById("timerTopic").value=activeTimer.topic||"";
 timerInterval=setInterval(updateTimerUI,1000);
}

document.getElementById("quickForm").onsubmit=e=>{e.preventDefault();addSession({date:today(),subject:document.getElementById("quickSubject").value,minutes:+document.getElementById("quickMinutes").value,activity:document.getElementById("quickActivity").value,topic:document.getElementById("quickTopic").value,notes:""}) ;document.getElementById("quickTopic").value=""};
document.getElementById("logForm").onsubmit=e=>{e.preventDefault();addSession({date:document.getElementById("logDate").value,minutes:+document.getElementById("logMinutes").value,subject:document.getElementById("logSubject").value,activity:document.getElementById("logActivity").value,topic:document.getElementById("logTopic").value,notes:document.getElementById("logNotes").value});e.target.reset();document.getElementById("logDate").value=today()};
document.getElementById("logFilter").onchange=()=>{let f=document.getElementById("logFilter").value;let logs=[...state.sessions].filter(s=>f==="all"||s.subject===f).sort((a,b)=>(b.date+b.id).localeCompare(a.date+a.id));document.getElementById("allSessions").innerHTML=logs.length?logs.map(sessionHTML).join(""):'<div class="empty">No matching study sessions.</div>'};
document.getElementById("saveTarget").onclick=()=>{state.weeklyTarget=+document.getElementById("weeklyTarget").value;state.dailyTarget=Math.max(1,Math.round(state.weeklyTarget/7*10)/10);save();toast("Weekly target updated")};
document.getElementById("saveSettings").onclick=()=>{state.weeklyTarget=+document.getElementById("settingWeekly").value;state.dailyTarget=+document.getElementById("settingDaily").value;save();toast("Targets saved")};
document.getElementById("mockForm").onsubmit=e=>{e.preventDefault();state.mocks.push({id:Date.now().toString(36),date:mockDate.value,name:mockName.value,score:+mockScore.value,outOf:+mockOutOf.value,accuracy:mockAccuracy.value,attempted:mockAttempted.value});save();e.target.reset();mockDate.value=today();toast("Mock result saved")};
document.getElementById("exportBtn").onclick=()=>download("gate-2027-backup.json",JSON.stringify(state,null,2),"application/json");
document.getElementById("csvBtn").onclick=()=>{let rows=[["Date","Subject","Duration minutes","Activity","Topic","Notes"],...state.sessions.map(s=>[s.date,s.subject,s.minutes,s.activity,s.topic,s.notes])];let csv=rows.map(r=>r.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(",")).join("\n");download("gate-2027-study-log.csv",csv,"text/csv")};
document.getElementById("importFile").onchange=async e=>{try{let x=JSON.parse(await e.target.files[0].text());if(!Array.isArray(x.sessions)||!Array.isArray(x.subjects))throw Error();if(confirm("Import backup and replace current tracker data?")){state={...fresh(),...x};save();toast("Backup imported")}}catch(err){alert("Invalid backup file.")}e.target.value=""};
document.getElementById("resetBtn").onclick=()=>{if(confirm("Delete ALL study logs, subject progress and mock results? This cannot be undone. Export a backup first if needed.")){state=fresh();save();toast("Tracker reset")}};
function download(name,content,type){let a=document.createElement("a"),url=URL.createObjectURL(new Blob([content],{type}));a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)}
document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>showView(b.dataset.go));
function showView(id){document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===id));document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("active",b.dataset.view===id));window.scrollTo(0,0)}
document.getElementById("logDate").value=today();document.getElementById("mockDate").value=today();render();
// Restore active timer fields after subject dropdown options have been populated.
if(activeTimer){
 document.getElementById("timerSubject").value=activeTimer.subject;
 document.getElementById("timerActivity").value=activeTimer.activity||"Concept study";
 document.getElementById("timerTopic").value=activeTimer.topic||"";
 updateTimerUI();
}
if("serviceWorker" in navigator && location.protocol!=="file:"){navigator.serviceWorker.register("./sw.js").catch(()=>{})}
