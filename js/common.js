/* common.js - shared data layer (LocalStorage demo mode) and UI helpers */
const KEY='sat_db',SES='sat_session';
const COURSES=['Undergraduate','Postgraduate','Diploma'];
const CATEGORIES=['General','OBC','SC','ST','EWS'];
const DOC_TYPES=['Academic Marksheet','Income Certificate','Identity Proof','Admission Proof','Other Supporting Document'];
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const inr=n=>'₹'+Number(n).toLocaleString('en-IN');
const today=()=>new Date().toISOString().slice(0,10);
const addDays=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
const uid=p=>p+Date.now().toString(36).toUpperCase()+Math.floor(Math.random()*100);
const opts=(list,sel)=>list.map(x=>`<option ${x===sel?'selected':''}>${esc(x)}</option>`).join('');
const empty=m=>`<p class="empty">📭 ${esc(m)}</p>`;
const badge=s=>`<span class="badge ${String(s).replace(/\W/g,'')}">${esc(s)}</span>`;

/* Sample data - clearly demonstration data, not real schemes */
function seed(){
  const priya={id:'U3',role:'student',name:'Priya Nair',reg:'2022EC045',email:'priya@demo.edu',password:'student123',course:'Undergraduate',branch:'Electronics',semester:3,score:91,income:180000,category:'OBC',phone:'9123456780'};
  const snap=u=>({name:u.name,reg:u.reg,course:u.course,branch:u.branch,semester:u.semester,score:u.score,income:u.income,category:u.category});
  const D=a=>a.map(([type,name,status,remark])=>({type,name,size:90000,status,remark:remark||''}));
  const S=[
   {id:'S1',name:'Merit Excellence Scholarship (Demo)',description:'Demonstration scholarship rewarding high academic performance.',amount:50000,minScore:75,maxIncome:300000,courses:['Undergraduate'],category:'Any',docs:['Academic Marksheet','Income Certificate','Identity Proof'],deadline:addDays(60),active:true},
   {id:'S2',name:'Need-Based Support Grant (Demo)',description:'Demonstration grant for students from low-income families.',amount:30000,minScore:60,maxIncome:200000,courses:COURSES,category:'Any',docs:['Income Certificate','Identity Proof','Admission Proof'],deadline:addDays(45),active:true},
   {id:'S3',name:'Postgraduate Research Fellowship (Demo)',description:'Demonstration fellowship for postgraduate research students.',amount:75000,minScore:70,maxIncome:500000,courses:['Postgraduate'],category:'Any',docs:['Academic Marksheet','Admission Proof','Other Supporting Document'],deadline:addDays(90),active:true},
   {id:'S4',name:'Inclusive Education Scholarship (Demo)',description:'Demonstration scholarship for SC category students.',amount:40000,minScore:55,maxIncome:250000,courses:['Undergraduate','Diploma'],category:'SC',docs:['Academic Marksheet','Income Certificate','Identity Proof'],deadline:addDays(30),active:true},
   {id:'S5',name:'Diploma Skill Support (Demo)',description:'Demonstration support for diploma students (currently inactive).',amount:20000,minScore:50,maxIncome:400000,courses:['Diploma'],category:'Any',docs:['Academic Marksheet','Identity Proof'],deadline:addDays(75),active:false}];
  return {users:[
    {id:'U1',role:'admin',name:'Admin Officer',email:'admin@demo.edu',password:'admin123'},
    {id:'U2',role:'student',name:'Aarav Sharma',reg:'2021CS101',email:'student@demo.edu',password:'student123',course:'Undergraduate',branch:'Computer Science',semester:5,score:82,income:250000,category:'General',phone:'9876543210'},priya],
   scholarships:S,notifications:[],
   applications:[
    {id:'APP-2026-0001',userId:'U3',schId:'S1',schName:S[0].name,date:addDays(-6),updated:addDays(-2),status:'Under Review',remark:'Verification in progress.',snap:snap(priya),
     docs:D([['Academic Marksheet','marksheet.pdf','Verified'],['Income Certificate','income.pdf','Pending'],['Identity Proof','id.jpg','Verified']]),
     history:[{date:addDays(-6),text:'Application submitted'},{date:addDays(-2),text:'Under Review: Verification in progress.'}]},
    {id:'APP-2026-0002',userId:'U3',schId:'S2',schName:S[1].name,date:addDays(-5),updated:addDays(-1),status:'Documents Required',remark:'Income Certificate: scan is not readable. Upload a clear copy.',snap:snap(priya),
     docs:D([['Income Certificate','income_scan.pdf','Rejected','Scan is not readable'],['Identity Proof','id.jpg','Verified'],['Admission Proof','admit.pdf','Pending']]),
     history:[{date:addDays(-5),text:'Application submitted'},{date:addDays(-1),text:'Documents Required: Income Certificate: scan is not readable.'}]}]};
}
function getDB(){let d=localStorage.getItem(KEY);try{if(d)return JSON.parse(d)}catch(e){}d=seed();localStorage.setItem(KEY,JSON.stringify(d));return d}
function saveDB(db){localStorage.setItem(KEY,JSON.stringify(db))}
function session(){const id=localStorage.getItem(SES);return id?getDB().users.find(u=>u.id===id)||null:null}
function guard(role){const u=session();if(!u||u.role!==role)location.href='index.html';return u}
function logout(){localStorage.removeItem(SES);location.href='index.html'}
function notify(db,userId,msg){db.notifications.unshift({id:uid('N'),userId,msg,date:today(),read:false})}

function toast(m,t='ok'){let b=$('#toasts');if(!b){b=document.createElement('div');b.id='toasts';document.body.append(b)}const e=document.createElement('div');e.className='toast '+t;e.textContent=m;b.append(e);setTimeout(()=>e.remove(),3200)}
function openModal(h){closeModal();const m=document.createElement('div');m.id='modal';m.className='overlay';m.innerHTML=`<div class="card dlg">${h}</div>`;m.onclick=e=>{if(e.target===m)closeModal()};document.body.append(m)}
function closeModal(){const m=$('#modal');if(m)m.remove()}
/* Reusable remark dialog; callback receives the remark text */
let pendingRemark=null;
function remarkModal(title,required,fn){pendingRemark=fn;openModal(`<h2>${esc(title)}</h2><form class="form" onsubmit="submitRemark(event,${required})"><label class="full">Staff remark ${required?'(required)':'(optional)'}<textarea id="remarkText" rows="4"></textarea></label><div class="acts"><button class="btn">Confirm</button><button type="button" class="btn ghost" onclick="closeModal()">Cancel</button></div></form>`)}
function submitRemark(e,required){e.preventDefault();const v=$('#remarkText').value.trim();if(required&&!v)return toast('A remark is required for this action','err');closeModal();pendingRemark(v)}
/* Simulated upload validation: only file metadata is stored (NOT secure storage) */
function fileError(f){if(!f)return 'Please choose a file';if(!/\.(pdf|jpe?g|png)$/i.test(f.name))return 'Only PDF, JPG or PNG allowed';if(f.size>2*1024*1024)return 'File must be 2 MB or smaller';return''}
/* Visual progress tracker */
function tracker(st){const steps=['Submitted','Under Review','Decision'];const i=st==='Submitted'?0:(st==='Under Review'||st==='Documents Required')?1:2;
  return `<div class="track">${steps.map((s,k)=>{let label=s,cls=k<i?'done':k===i?'now':'';
    if(k===1&&st==='Documents Required'){label='Documents Required';cls='warn'}
    if(k===2&&st==='Approved'){label='Approved';cls='done'}if(k===2&&st==='Rejected'){label='Rejected';cls='bad'}
    return `<div class="step ${cls}"><i>${k+1}</i>${label}</div>`}).join('')}</div>`}
/* Hash router shared by both portals */
function startRouter(NAV,views,afters={},alias={}){
  const draw=()=>{const [r,arg]=location.hash.slice(1).split('/');const route=views[r]?r:'dashboard';const hl=alias[route]||route;
    $('#nav').innerHTML=NAV.map(([k,l])=>`<a class="${k===hl?'on':''}" href="#${k}">${l}</a>`).join('')+'<a onclick="logout()">🚪 Logout</a>';
    $('#view').innerHTML=views[route](arg);if(afters[route])afters[route](arg)};
  window.draw=draw;window.onhashchange=()=>{draw();scrollTo(0,0)};draw()}
