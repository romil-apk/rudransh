/* student.js - student portal: dashboard, profile, finder, eligibility, apply, tracking */
guard('student');
const user=()=>session();
const isOpen=s=>s.active&&s.deadline>=today();
const F={q:'',course:'',sort:'deadline',elig:false};
const NAV=[['dashboard','🏠 Dashboard'],['profile','👤 My Profile'],['find','🔍 Find Scholarships'],['eligibility','✅ Eligibility Checker'],['applications','📄 My Applications'],['notifications','🔔 Notifications']];
const stat=(n,l)=>`<div class="card stat"><b>${n}</b>${l}</div>`;
const myApps=()=>getDB().applications.filter(a=>a.userId===user().id);

const views={
dashboard(){const db=getDB(),u=user(),apps=myApps(),open=db.scholarships.filter(isOpen);
  const elig=open.filter(s=>checkEligibility(u,s).status==='Eligible').length,c=s=>apps.filter(a=>a.status===s).length;
  const recent=[...apps].sort((a,b)=>b.updated.localeCompare(a.updated)).slice(0,5);
  return `<h1>Welcome, ${esc(u.name)} 👋</h1><div class="grid">${stat(open.length,'Available scholarships')}${stat(elig,'Matching your eligibility')}${stat(apps.length,'Applications submitted')}${stat(c('Under Review'),'Under review')}${stat(c('Approved'),'Approved')}${stat(c('Rejected'),'Rejected')}</div>
  <div class="card"><h3>Recently updated applications</h3>${recent.length?recent.map(a=>`<div class="row"><span>${esc(a.schName)}<br><small class="muted">${a.id}</small></span>${badge(a.status)}<small class="muted">${a.updated}</small></div>`).join(''):empty('No applications yet. Find a scholarship to get started.')}</div>`},
profile(){const u=user();
  const f=(id,l,v,t='text',x='')=>`<label>${l}<input id="p_${id}" type="${t}" value="${esc(v)}" ${x}></label>`;
  return `<h1>My Profile</h1><form class="card form" onsubmit="saveProfile(event)">${f('name','Full name',u.name)}${f('reg','Registration number',u.reg||'')}${f('email','Email',u.email,'email')}
  <label>Course<select id="p_course"><option value="">Select</option>${opts(COURSES,u.course)}</select></label>${f('branch','Branch',u.branch||'')}${f('semester','Current semester (1-12)',u.semester,'number','min=1 max=12')}
  ${f('score','Academic percentage (0-100)',u.score,'number','min=0 max=100 step=0.01')}${f('income','Annual family income (₹)',u.income,'number','min=0')}
  <label>Category<select id="p_category"><option value="">Select</option>${opts(CATEGORIES,u.category)}</select></label>${f('phone','Contact number (10 digits)',u.phone||'','tel')}
  <div class="acts"><button class="btn">Save profile</button></div></form>`},
find(){return `<h1>Find Scholarships</h1><div class="card toolbar"><input placeholder="Search scholarships…" value="${esc(F.q)}" oninput="F.q=this.value;drawList()">
  <select onchange="F.course=this.value;drawList()"><option value="">All courses</option>${opts(COURSES,F.course)}</select>
  <select onchange="F.sort=this.value;drawList()">${[['deadline','Deadline (soonest)'],['amount','Amount (highest)'],['name','Name (A-Z)']].map(([v,l])=>`<option value="${v}" ${F.sort===v?'selected':''}>${l}</option>`).join('')}</select>
  <label class="chk"><input type="checkbox" ${F.elig?'checked':''} onchange="F.elig=this.checked;drawList()"> Eligible only</label></div><div id="list"></div>`},
eligibility(){const db=getDB(),u=user();
  return `<h1>Eligibility Checker</h1><p class="muted" style="margin-bottom:12px">Calculated live from your profile (${esc(u.course||'course not set')}, ${u.score===''?'-':u.score+'%'}, income ${u.income===''?'-':inr(u.income)}). <a href="#profile">Update profile</a></p>
  <div class="card tw"><table><tr><th>Scholarship</th><th>Result</th><th>Details</th></tr>${db.scholarships.filter(s=>s.active).map(s=>{const r=checkEligibility(u,s);return `<tr><td>${esc(s.name)}</td><td>${badge(r.status)}</td><td>${r.reasons.map(esc).join('<br>')}</td></tr>`}).join('')}</table></div>`},
apply(id){const db=getDB(),u=user(),s=db.scholarships.find(x=>x.id===id);
  if(!s)return empty('Scholarship not found.')+'<a class="btn" href="#find">Back</a>';
  if(db.applications.some(a=>a.userId===u.id&&a.schId===id))return `<h1>Apply</h1><div class="card">You have already applied for <b>${esc(s.name)}</b>.<div class="acts"><a class="btn" href="#applications">View my applications</a></div></div>`;
  const r=checkEligibility(u,s);
  if(r.status!=='Eligible')return `<h1>Apply: ${esc(s.name)}</h1><div class="card">${badge(r.status)}<p class="why">${r.reasons.map(esc).join('<br>')}</p><div class="acts"><a class="btn" href="#profile">Update profile</a><a class="btn ghost" href="#find">Back</a></div></div>`;
  const ro=(l,v)=>`<label>${l}<input value="${esc(v)}" readonly></label>`;
  return `<h1>Apply: ${esc(s.name)}</h1><form class="card form" onsubmit="submitApp(event,'${id}')"><h3 class="full">Student information</h3>${ro('Name',u.name)}${ro('Registration no.',u.reg)}${ro('Email',u.email)}${ro('Course / branch',u.course+' / '+(u.branch||'-'))}
  <h3 class="full">Academic and family income details (from your profile)</h3>${ro('Academic percentage',u.score+'%')}${ro('Annual family income',inr(u.income))}${ro('Semester',u.semester||'-')}
  <h3 class="full">Documents (PDF/JPG/PNG, max 2 MB)</h3>${s.docs.map((d,i)=>`<label>${esc(d)}<input type="file" id="f${i}" accept=".pdf,.jpg,.jpeg,.png"></label>`).join('')}
  <p class="full muted">Demo mode: only file names and sizes are saved in the browser. Real deployments need secure server storage.</p>
  <label class="chk full"><input type="checkbox" id="decl"> I declare that all information provided is true and correct.</label><div class="acts"><button class="btn">Submit application</button><a class="btn ghost" href="#find">Cancel</a></div></form>`},
applications(){const l=myApps().sort((a,b)=>b.date.localeCompare(a.date));
  return `<h1>My Applications</h1>`+(l.length?l.map(a=>`<div class="card" style="margin-bottom:14px"><div class="top"><div><h3>${esc(a.schName)}</h3><small class="muted">${a.id}</small></div>${badge(a.status)}</div>${tracker(a.status)}
  <div class="kv"><span>Submitted</span><b>${a.date}</b></div><div class="kv"><span>Last updated</span><b>${a.updated}</b></div><div class="kv"><span>Document verification</span><b>${a.docs.filter(d=>d.status==='Verified').length} / ${a.docs.length} verified</b></div><div class="kv"><span>Staff remarks</span><b>${esc(a.remark||'-')}</b></div>
  <h4>Documents</h4>${a.docs.map((d,i)=>`<div class="row"><span>${esc(d.type)}<br><small class="muted">${esc(d.name)}${d.remark?' · '+esc(d.remark):''}</small></span>${badge(d.status)}${d.status==='Rejected'?`<input type="file" accept=".pdf,.jpg,.jpeg,.png" onchange="resubmit('${a.id}',${i},this)">`:''}</div>`).join('')}</div>`).join(''):empty('You have not applied for any scholarship yet.')+'<div style="text-align:center"><a class="btn" href="#find">Find scholarships</a></div>')},
notifications(){const l=getDB().notifications.filter(n=>n.userId===user().id);
  return `<h1>Notifications</h1>${l.length?`<div class="acts" style="margin:0 0 12px"><button class="btn ghost" onclick="readAll()">Mark all as read</button></div><div class="card">${l.map(n=>`<div class="row" ${n.read?'':'style="font-weight:700"'}><span>${n.read?'':'🔵 '}${esc(n.msg)}</span><small class="muted">${n.date}</small></div>`).join('')}</div>`:empty('No notifications yet.')}`}
};
const afters={find:drawList};

/* Scholarship finder: search + filter + sort */
function drawList(){const db=getDB(),u=user(),q=F.q.toLowerCase();
  let l=db.scholarships.filter(s=>s.active&&(s.name+s.description).toLowerCase().includes(q)&&(!F.course||s.courses.includes(F.course)));
  l=l.map(s=>({s,r:checkEligibility(u,s)})).filter(x=>!F.elig||x.r.status==='Eligible');
  l.sort((a,b)=>F.sort==='amount'?b.s.amount-a.s.amount:F.sort==='name'?a.s.name.localeCompare(b.s.name):a.s.deadline.localeCompare(b.s.deadline));
  const applied=new Set(myApps().map(a=>a.schId));
  $('#list').innerHTML=l.length?`<div class="grid w">${l.map(({s,r})=>`<div class="card"><div class="top"><h3>${esc(s.name)}</h3>${badge(r.status)}</div><span class="tag">Demo data</span><p style="margin-top:8px">${esc(s.description)}</p><div class="amt">${inr(s.amount)}</div>
  <ul class="meta"><li>📊 Minimum percentage: ${s.minScore}%</li><li>💰 Max family income: ${inr(s.maxIncome)}</li><li>🎓 Courses: ${esc(s.courses.join(', '))}</li><li>🏷 Category: ${esc(s.category)}</li><li>📎 Documents: ${esc(s.docs.join(', '))}</li><li>⏰ Deadline: ${s.deadline}</li></ul>
  ${r.status==='Eligible'?'':`<p class="why">${r.reasons.map(esc).join('<br>')}</p>`}
  ${applied.has(s.id)?'<a class="btn ghost" href="#applications">Already applied</a>':`<a class="btn" href="#apply/${s.id}">Apply Now</a>`}</div>`).join('')}</div>`:empty('No scholarships match your search or filters.')}

function saveProfile(e){e.preventDefault();const db=getDB(),u=db.users.find(x=>x.id===user().id),v=id=>$('#p_'+id).value.trim();
  const name=v('name'),reg=v('reg'),em=v('email').toLowerCase(),num=id=>v(id)===''?'':Number(v(id));
  if(name.length<3)return toast('Enter your full name','err');if(!reg)return toast('Registration number is required','err');
  if(!/^\S+@\S+\.\S+$/.test(em))return toast('Enter a valid email','err');
  if(db.users.some(x=>x.id!==u.id&&x.email.toLowerCase()===em))return toast('Email already in use','err');
  if(db.users.some(x=>x.id!==u.id&&x.reg&&x.reg.toLowerCase()===reg.toLowerCase()))return toast('Registration number already in use','err');
  const sc=num('score'),inc=num('income'),sem=num('semester');
  if(sc!==''&&(sc<0||sc>100))return toast('Percentage must be between 0 and 100','err');
  if(inc!==''&&inc<0)return toast('Income cannot be negative','err');
  if(sem!==''&&(sem<1||sem>12))return toast('Semester must be 1-12','err');
  if(v('phone')&&!/^\d{10}$/.test(v('phone')))return toast('Contact number must be 10 digits','err');
  Object.assign(u,{name,reg,email:em,course:v('course'),branch:v('branch'),semester:sem,score:sc,income:inc,category:v('category'),phone:v('phone')});
  saveDB(db);toast('Profile saved');draw()}

/* Validates, then creates application with a unique ID; blocks duplicates */
function submitApp(e,id){e.preventDefault();const db=getDB(),u=user(),s=db.scholarships.find(x=>x.id===id);
  if(!s)return toast('Scholarship not found','err');
  if(db.applications.some(a=>a.userId===u.id&&a.schId===id))return toast('You have already applied for this scholarship','err');
  const r=checkEligibility(u,s);if(r.status!=='Eligible')return toast(r.reasons[0],'err');
  const docs=[];for(let i=0;i<s.docs.length;i++){const f=$('#f'+i).files[0],er=fileError(f);if(er)return toast(`${s.docs[i]}: ${er}`,'err');docs.push({type:s.docs[i],name:f.name,size:f.size,status:'Pending',remark:''})}
  if(!$('#decl').checked)return toast('Please accept the declaration','err');
  const aid=`APP-${new Date().getFullYear()}-${String(db.applications.length+1).padStart(4,'0')}`;
  db.applications.push({id:aid,userId:u.id,schId:id,schName:s.name,date:today(),updated:today(),status:'Submitted',remark:'',docs,
    snap:{name:u.name,reg:u.reg,course:u.course,branch:u.branch,semester:u.semester,score:u.score,income:u.income,category:u.category},history:[{date:today(),text:'Application submitted'}]});
  notify(db,u.id,`Application ${aid} for ${s.name} was submitted.`);saveDB(db);toast('Application submitted: '+aid);location.hash='applications'}

function resubmit(aid,i,input){const f=input.files[0],er=fileError(f);if(er){input.value='';return toast(er,'err')}
  const db=getDB(),a=db.applications.find(x=>x.id===aid),d=a.docs[i];Object.assign(d,{name:f.name,size:f.size,status:'Pending',remark:''});
  a.updated=today();a.history.push({date:today(),text:`Resubmitted ${d.type}`});
  if(a.status==='Documents Required'&&!a.docs.some(x=>x.status==='Rejected')){a.status='Under Review';a.history.push({date:today(),text:'Under Review: all documents resubmitted'})}
  saveDB(db);toast('Document resubmitted');draw()}
function readAll(){const db=getDB();db.notifications.forEach(n=>{if(n.userId===user().id)n.read=true});saveDB(db);draw()}
startRouter(NAV,views,afters,{apply:'find'});
