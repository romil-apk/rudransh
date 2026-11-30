/* auth.js - login and student registration with validation */
const home=u=>u.role==='admin'?'admin.html':'student.html';
const cur=session();if(cur)location.href=home(cur);
function tab(t){$('#login').hidden=t!=='login';$('#reg').hidden=t!=='reg';$('#tl').classList.toggle('on',t==='login');$('#tr').classList.toggle('on',t==='reg')}
$('#login').onsubmit=e=>{e.preventDefault();
  const em=$('#le').value.trim().toLowerCase(),pw=$('#lp').value;
  if(!em||!pw)return toast('Enter email and password','err');
  const u=getDB().users.find(x=>x.email.toLowerCase()===em&&x.password===pw);
  if(!u)return toast('Invalid email or password','err');
  localStorage.setItem(SES,u.id);location.href=home(u)};
$('#reg').onsubmit=e=>{e.preventDefault();const db=getDB();
  const name=$('#rn').value.trim(),reg=$('#rr').value.trim(),em=$('#re').value.trim().toLowerCase(),pw=$('#rp').value;
  if(name.length<3)return toast('Enter your full name','err');
  if(!reg)return toast('Registration number is required','err');
  if(!/^\S+@\S+\.\S+$/.test(em))return toast('Enter a valid email address','err');
  if(pw.length<6)return toast('Password must be at least 6 characters','err');
  if(pw!==$('#rc').value)return toast('Passwords do not match','err');
  if(db.users.some(u=>u.email.toLowerCase()===em))return toast('Email already registered','err');
  if(db.users.some(u=>u.reg&&u.reg.toLowerCase()===reg.toLowerCase()))return toast('Registration number already registered','err');
  db.users.push({id:uid('U'),role:'student',name,reg,email:em,password:pw,course:'',branch:'',semester:'',score:'',income:'',category:'',phone:''});
  saveDB(db);toast('Registered! Please login.');tab('login');$('#le').value=em;$('#lp').value='';$('#reg').reset()};
