/* admin.js - admin portal: dashboard, scholarship CRUD, review workflow, documents, students, reports */
guard('admin');
const NAV=[['dashboard','📊 Dashboard'],['scholarships','🎓 Manage Scholarships'],['applications','📄 All Applications'],['documents','🗂 Document Verification'],['students','👥 Student Management'],['reports','📈 Reports']];
const F={q:'',status:'',sort:'new'};let FD='',SQ='';
const STATUSES=['Submitted','Under Review','Documents Required','Approved','Rejected'];
const stat=(n,l)=>`<div class="card stat"><b>${n}</b>${l}</div>`;
const cnt=(db,s)=>db.applications.filter(a=>a.status===s).length;
const bars=d=>{const m=Math.max(1,...d.map(x=>x[1]));return d.map(([l,v])=>`<div class="bar"><span>${esc(l)}</span><div><i style="width:${v/m*100}%"></i></div><b>${v}</b></div>`).join('')};
const students=db=>db.users.filter(u=>u.role==='student');

const views={
dashboard(){const db=getDB();
  return `<h1>Admin Dashboard</h1><div class="grid">${stat(students(db).length,'Registered students')}${stat(db.scholarships.length,'Total scholarships')}${stat(db.applications.length,'Total applications')}${stat(cnt(db,'Submitted'),'Pending (new)')}${stat(cnt(db,'Under Review'),'Under review')}${stat(cnt(db,'Approved'),'Approved')}${stat(cnt(db,'Rejected'),'Rejected')}</div>
  <div class="card"><h3>Applications by status</h3>${bars(STATUSES.map(s=>[s,cnt(db,s)]))}</div>`},
scholarships(){const db=getDB();
  return `<h1>Manage Scholarships</h1><button class="btn" onclick="schForm()">+ Add scholarship</button><div class="card tw" style="margin-top:14px">${db.scholarships.length?`<table><tr><th>Name</th><th>Amount</th><th>Min %</th><th>Max income</th><th>Deadline</th><th>Status</th><th>Actions</th></tr>${db.scholarships.map(s=>`<tr><td>${esc(s.name)}</td><td>${inr(s.amount)}</td><td>${s.minScore}%</td><td>${inr(s.maxIncome)}</td><td>${s.deadline}</td><td>${badge(s.active?'Active':'Inactive')}</td>
  <td><div class="acts" style="margin:0"><button class="btn sm" onclick="schForm('${s.id}')">Edit</button><button class="btn sm ghost" onclick="toggleSch('${s.id}')">${s.active?'Deactivate':'Activate'}</button><button class="btn sm danger" onclick="delSch('${s.id}')">Delete</button></div></td></tr>`).join('')}</table>`:empty('No scholarships yet. Add one to get started.')}</div>`},
applications(){return `<h1>All Applications</h1><div class="card toolbar"><input placeholder="Search ID, name, reg no, scholarship…" value="${esc(F.q)}" oninput="F.q=this.value;drawApps()"><select onchange="F.status=this.value;drawApps()"><option value="">All statuses</option>${opts(STATUSES,F.status)}</select>
  <select onchange="F.sort=this.value;drawApps()">${[['new','Newest first'],['old','Oldest first'],['name','Student name'],['status','Status']].map(([v,l])=>`<option value="${v}" ${F.sort===v?'selected':''}>${l}</option>`).join('')}</select></div><div class="card tw" id="tbl"></div>`},
review(id){const db=getDB(),a=db.applications.find(x=>x.id===id);if(!a)return empty('Application not found.')+'<a class="btn" href="#applications">Back</a>';
  const s=db.scholarships.find(x=>x.id===a.schId),p=a.snap,r=s?checkEligibility(p,s,{atSubmission:true}):null;
  const kv=(l,v)=>`<div class="kv"><span>${l}</span><b>${esc(v)}</b></div>`;
  return `<h1>Review ${a.id}</h1><div class="card">${badge(a.status)}${tracker(a.status)}<div class="acts"><button class="btn" onclick="statusModal('${a.id}','Approved')">Approve Application</button><button class="btn danger" onclick="statusModal('${a.id}','Rejected')">Reject Application</button><button class="btn warn" onclick="statusModal('${a.id}','Documents Required')">Request Additional Documents</button><button class="btn ghost" onclick="statusModal('${a.id}','Under Review')">Mark as Under Review</button><a class="btn ghost" href="#applications">Back</a></div></div>
  <div class="grid" style="margin-top:14px"><div class="card"><h3>Student profile</h3>${kv('Name',p.name)}${kv('Reg. no.',p.reg)}${kv('Course',p.course)}${kv('Branch',p.branch||'-')}${kv('Semester',p.semester||'-')}${kv('Category',p.category||'-')}</div>
  <div class="card"><h3>Academic and income</h3>${kv('Percentage',p.score+'%')}${kv('Annual family income',inr(p.income))}<h3 style="margin-top:12px">Scholarship</h3>${kv('Name',a.schName)}${s?kv('Amount',inr(s.amount))+kv('Min % / Max income',s.minScore+'% / '+inr(s.maxIncome)):kv('Note','Scholarship was deleted')}</div>
  <div class="card"><h3>Eligibility verification</h3>${r?badge(r.status)+`<p class="muted" style="margin-top:8px">${r.reasons.map(esc).join('<br>')}</p>`:'<p class="muted">Not available.</p>'}</div></div>
  <div class="card tw" style="margin-bottom:14px"><h3>Uploaded documents <span class="tag">simulated storage</span></h3>${docTable(a)}</div>
  <div class="card"><h3>Application activity</h3>${a.history.map(h=>`<div class="row"><span>${esc(h.text)}</span><small class="muted">${h.date}</small></div>`).join('')}</div>`},
documents(){return `<h1>Document Verification</h1><div class="card toolbar"><select onchange="FD=this.value;drawDocs()"><option value="">All documents</option>${opts(['Pending','Verified','Rejected'],FD)}</select></div><div class="card tw" id="tbl"></div>`},
students(){return `<h1>Student Management</h1><div class="card toolbar"><input placeholder="Search name, reg no or email…" value="${esc(SQ)}" oninput="SQ=this.value;drawStudents()"></div><div class="card tw" id="tbl"></div>`},
reports(){const db=getDB(),paid=db.applications.filter(a=>a.status==='Approved').reduce((t,a)=>t+((db.scholarships.find(s=>s.id===a.schId)||{}).amount||0),0);
  return `<h1>Reports</h1><div class="grid">${stat(inr(paid),'Total approved amount')}${stat(db.applications.length,'Total applications')}</div><div class="card" style="margin-bottom:14px"><h3>Status distribution</h3>${bars(STATUSES.map(s=>[s,cnt(db,s)]))}</div>
  <div class="card tw"><div class="top"><h3>Applications per scholarship</h3><button class="btn sm" onclick="exportCsv()">Export CSV</button></div><table><tr><th>Scholarship</th><th>Applications</th><th>Approved</th><th>Rejected</th></tr>${db.scholarships.map(s=>{const l=db.applications.filter(a=>a.schId===s.id);return `<tr><td>${esc(s.name)}</td><td>${l.length}</td><td>${l.filter(a=>a.status==='Approved').length}</td><td>${l.filter(a=>a.status==='Rejected').length}</td></tr>`}).join('')}</table></div>`}
};
const afters={applications:drawApps,documents:drawDocs,students:drawStudents};

function drawApps(){const db=getDB(),q=F.q.toLowerCase();
  let l=db.applications.filter(a=>(a.id+a.snap.name+a.snap.reg+a.schName).toLowerCase().includes(q)&&(!F.status||a.status===F.status));
  l.sort((a,b)=>F.sort==='old'?a.date.localeCompare(b.date):F.sort==='name'?a.snap.name.localeCompare(b.snap.name):F.sort==='status'?STATUSES.indexOf(a.status)-STATUSES.indexOf(b.status):b.date.localeCompare(a.date));
  $('#tbl').innerHTML=l.length?`<table><tr><th>Application ID</th><th>Student</th><th>Reg. no.</th><th>Scholarship</th><th>Submitted</th><th>Status</th><th>Action</th></tr>${l.map(a=>`<tr><td>${a.id}</td><td>${esc(a.snap.name)}</td><td>${esc(a.snap.reg)}</td><td>${esc(a.schName)}</td><td>${a.date}</td><td>${badge(a.status)}</td><td><a class="btn sm" href="#review/${a.id}">Review</a></td></tr>`).join('')}</table>`:empty('No applications found.')}
function docTable(a){return `<table><tr><th>Document</th><th>File</th><th>Status</th><th>Remark</th><th>Action</th></tr>${a.docs.map((d,i)=>`<tr><td>${esc(d.type)}</td><td>${esc(d.name)}<br><small class="muted">${(d.size/1024).toFixed(0)} KB</small></td><td>${badge(d.status)}</td><td>${esc(d.remark||'-')}</td><td><div class="acts" style="margin:0"><button class="btn sm" onclick="docAction('${a.id}',${i},'Verified')">Verify</button><button class="btn sm danger" onclick="docAction('${a.id}',${i},'Rejected')">Reject / resubmit</button></div></td></tr>`).join('')}</table>`}
function drawDocs(){const db=getDB(),rows=[];
  db.applications.forEach(a=>a.docs.forEach((d,i)=>{if(!FD||d.status===FD)rows.push(`<tr><td><a href="#review/${a.id}">${a.id}</a></td><td>${esc(a.snap.name)}</td><td>${esc(d.type)}</td><td>${esc(d.name)}</td><td>${badge(d.status)}</td><td>${esc(d.remark||'-')}</td><td><div class="acts" style="margin:0"><button class="btn sm" onclick="docAction('${a.id}',${i},'Verified')">Verify</button><button class="btn sm danger" onclick="docAction('${a.id}',${i},'Rejected')">Reject / resubmit</button></div></td></tr>`)}));
  $('#tbl').innerHTML=rows.length?`<table><tr><th>Application</th><th>Student</th><th>Type</th><th>File</th><th>Status</th><th>Remark</th><th>Action</th></tr>${rows.join('')}</table>`:empty('No documents found.')}
function drawStudents(){const db=getDB(),q=SQ.toLowerCase();
  const l=students(db).filter(u=>(u.name+u.reg+u.email).toLowerCase().includes(q));
  $('#tbl').innerHTML=l.length?`<table><tr><th>Name</th><th>Reg. no.</th><th>Email</th><th>Course</th><th>Percentage</th><th>Income</th><th>Applications</th></tr>${l.map(u=>`<tr><td>${esc(u.name)}</td><td>${esc(u.reg)}</td><td>${esc(u.email)}</td><td>${esc(u.course||'-')}</td><td>${u.score===''?'-':u.score+'%'}</td><td>${u.income===''?'-':inr(u.income)}</td><td>${db.applications.filter(a=>a.userId===u.id).length}</td></tr>`).join('')}</table>`:empty('No students found.')}

/* Status workflow: remark required for Rejected / Documents Required */
function statusModal(id,st){remarkModal(st==='Documents Required'?'Request additional documents':st==='Under Review'?'Mark as Under Review':st+' application',st==='Rejected'||st==='Documents Required',v=>setStatus(id,st,v))}
function setStatus(id,st,remark){const db=getDB(),a=db.applications.find(x=>x.id===id);
  Object.assign(a,{status:st,remark,updated:today()});a.history.push({date:today(),text:st+(remark?': '+remark:'')});
  notify(db,a.userId,`Your application ${a.id} is now "${st}".${remark?' Remark: '+remark:''}`);saveDB(db);toast('Status updated to '+st);draw()}
function docAction(id,i,st){
  if(st==='Verified'){const db=getDB(),a=db.applications.find(x=>x.id===id),d=a.docs[i];d.status='Verified';d.remark='';a.updated=today();a.history.push({date:today(),text:`${d.type} verified`});notify(db,a.userId,`${d.type} verified for ${a.id}.`);saveDB(db);toast('Document verified');return draw()}
  remarkModal('Reject document / request resubmission',true,v=>{const db=getDB(),a=db.applications.find(x=>x.id===id),d=a.docs[i];
    Object.assign(d,{status:'Rejected',remark:v});Object.assign(a,{status:'Documents Required',remark:`${d.type}: ${v}`,updated:today()});
    a.history.push({date:today(),text:`${d.type} rejected: ${v}`});notify(db,a.userId,`${d.type} for ${a.id} needs resubmission. ${v}`);saveDB(db);toast('Resubmission requested');draw()})}

/* Scholarship CRUD */
function schForm(id){const s=id?getDB().scholarships.find(x=>x.id===id):{name:'',description:'',amount:'',minScore:'',maxIncome:'',courses:[],category:'Any',docs:[],deadline:'',active:true};
  const cb=(n,list,sel)=>list.map(x=>`<label class="chk"><input type="checkbox" name="${n}" value="${esc(x)}" ${sel.includes(x)?'checked':''}> ${esc(x)}</label>`).join('');
  openModal(`<h2>${id?'Edit':'Add'} scholarship</h2><form class="form" onsubmit="saveSch(event,'${id||''}')"><label class="full">Name<input id="s_name" value="${esc(s.name)}"></label><label class="full">Description<textarea id="s_desc" rows="3">${esc(s.description)}</textarea></label>
  <label>Amount (₹)<input id="s_amt" type="number" value="${s.amount}"></label><label>Minimum percentage<input id="s_min" type="number" value="${s.minScore}"></label><label>Max annual family income (₹)<input id="s_inc" type="number" value="${s.maxIncome}"></label>
  <label>Category<select id="s_cat">${opts(['Any',...CATEGORIES],s.category)}</select></label><label>Deadline<input id="s_dl" type="date" value="${s.deadline}"></label>
  <fieldset><legend>Eligible courses</legend>${cb('c',COURSES,s.courses)}</fieldset><fieldset><legend>Required documents</legend>${cb('d',DOC_TYPES,s.docs)}</fieldset>
  <label class="chk full"><input type="checkbox" id="s_act" ${s.active?'checked':''}> Active (visible to students)</label><div class="acts"><button class="btn">Save</button><button type="button" class="btn ghost" onclick="closeModal()">Cancel</button></div></form>`)}
function saveSch(e,id){e.preventDefault();const g=n=>[...document.querySelectorAll(`input[name=${n}]:checked`)].map(x=>x.value);
  const s={name:$('#s_name').value.trim(),description:$('#s_desc').value.trim(),amount:Number($('#s_amt').value),minScore:Number($('#s_min').value),maxIncome:Number($('#s_inc').value),courses:g('c'),category:$('#s_cat').value,docs:g('d'),deadline:$('#s_dl').value,active:$('#s_act').checked};
  if(s.name.length<3)return toast('Enter a scholarship name','err');if(!s.description)return toast('Enter a description','err');
  if(!(s.amount>0))return toast('Amount must be greater than 0','err');if($('#s_min').value===''||s.minScore<0||s.minScore>100)return toast('Minimum percentage must be 0-100','err');
  if(!(s.maxIncome>0))return toast('Enter a maximum income limit','err');if(!s.courses.length)return toast('Select at least one course','err');
  if(!s.docs.length)return toast('Select at least one required document','err');if(!s.deadline)return toast('Select a deadline','err');
  const db=getDB();if(id)Object.assign(db.scholarships.find(x=>x.id===id),s);else db.scholarships.push({id:uid('S'),...s});
  saveDB(db);closeModal();toast(id?'Scholarship updated':'Scholarship added');draw()}
function toggleSch(id){const db=getDB(),s=db.scholarships.find(x=>x.id===id);s.active=!s.active;saveDB(db);toast(s.active?'Activated':'Deactivated');draw()}
function delSch(id){if(!confirm('Delete this scholarship? Existing applications will be kept.'))return;const db=getDB();db.scholarships=db.scholarships.filter(x=>x.id!==id);saveDB(db);toast('Scholarship deleted');draw()}
function exportCsv(){const db=getDB(),q=v=>'"'+String(v).replace(/"/g,'""')+'"';
  const rows=[['Application ID','Student','Reg No','Scholarship','Submitted','Status']].concat(db.applications.map(a=>[a.id,a.snap.name,a.snap.reg,a.schName,a.date,a.status]));
  const url=URL.createObjectURL(new Blob([rows.map(r=>r.map(q).join(',')).join('\n')],{type:'text/csv'}));const l=document.createElement('a');l.href=url;l.download='applications.csv';l.click();URL.revokeObjectURL(url);toast('CSV exported')}
startRouter(NAV,views,afters,{review:'applications'});
