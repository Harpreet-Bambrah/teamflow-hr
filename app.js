'use strict';
const $ = s => document.querySelector(s);
const pages = ['Overview','Employees','Attendance','Leave requests'];
const descriptions = ['Here’s what’s happening across your team today.','Manage your team directory and employee details.','Review daily records and update attendance.','Review time off and manage requests.'];
const paths = [
'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
'M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2 M12 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M16 3a4 4 0 0 1 0 8 M17 14q5 1 5 7',
'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 7v5l3 2',
'M3 5h18v16H3z M3 10h18 M8 3v4 M16 3v4 M9 15l2 2 4-4',
'M10 4a8 8 0 1 0 4 0 M12 2v10'
];
const icon = n => '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[n]+'"/></svg>';
const departments=['Engineering','Sales','Design','Operations','HR'];
const roles=['Developer','Sales executive','UI designer','Coordinator','HR specialist'];
const colors=['#07977b','#5989ee','#9571e8','#f1ae43','#ea7189'];
const states=['Present','Leave','Absent','Unmarked'];
const shades=[colors[0],colors[3],colors[4],'#dae3ea'];
const types=['Annual','Sick','Personal'];
const key='teamflow.demo.v1';
function date(offset=0,from=new Date()){
 const d=new Date(from); d.setDate(d.getDate()+offset);
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
const fmt=(v,full=false)=>new Date(v+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',...(full?{year:'numeric'}:{})});
const today=date();
function seed(){
 const names='Aarav Mehta,Simran Kaur,Rohan Shah,Ananya Rao,Kabir Singh,Isha Verma,Dev Kapoor,Meera Joshi,Arjun Nair,Neha Saini,Vivaan Gill,Kiara Jain,Aditya Das,Nisha Roy,Tanvi Patel,Aman Bansal,Riya Sharma,Yash Arora,Sara Khan,Abhay Kumar,Diya Malhotra,Varun Bose,Navya Sen,Karan Dubey,Anika Reddy,Sahil Anand,Avni Gupta,Neil Khanna,Tara Chawla,Om Mishra,Pari Bhatt,Manav Jha'.split(',');
 const people=names.map((name,i)=>{
  const dept=[0,1,2,0,3,4,1,0,2,3,0,1,0,2,3,0][i%16];
  return {id:101+i,name,dept:departments[dept],role:roles[dept],email:name.toLowerCase().replaceAll(' ','.')+'@example.com',joined:date(-60-i*6)};
 });
 const requests=[1,4,7,11,14,20,26].map((i,j)=>({id:i+101,type:types[j%3],start:date(j<4?j*2+1:0),end:date(j<4?j*2+2:1),status:j<4?'Pending':j===6?'Rejected':'Approved'}));
 const records={};
 for(let n=0;n<14;n++){
  records[date(-n)]={};
  people.forEach((p,i)=>records[date(-n)][p.id]=(i+n*7)%32 < [1,4,2,6,3,5,2][n%7]?'Absent':'Present');
 }
 return {people,requests,records,next:133};
}
let db;
try{db=JSON.parse(localStorage.getItem(key))}catch{}
db??=seed();
let page=0,day=today,search='',filter='',timer;
function notify(msg){$('#toast').textContent=msg;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',2600)}
function save(msg){
 try{localStorage.setItem(key,JSON.stringify(db))}catch{msg='Browser storage unavailable. Changes are temporary.'}
 render();notify(msg);
}
function esc(s){return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
function options(list,val){return list.map(x=>'<option '+(x===val?'selected':'')+'>'+esc(x)+'</option>').join('')}
function person(p){
 const c=colors[departments.indexOf(p.dept)];
 return '<div class="person"><i style="background:'+c+'20;color:'+c+'">'+esc(p.name.split(/\s+/).slice(0,2).map(s=>s[0]).join('').toUpperCase())+'</i><div><b>'+esc(p.name)+'</b><span>TF-'+p.id+'</span></div></div>';
}
function onLeave(id,v){return db.requests.some(r=>r.id===id&&r.status==='Approved'&&r.start<=v&&v<=r.end)}
function attendanceStatus(p,v){return onLeave(p.id,v)?'Leave':db.records[v]?.[p.id]||'Unmarked'}
function stats(v){
 const team=db.people.filter(p=>p.joined<=v);
 return [team.length,...states.map(s=>team.filter(p=>attendanceStatus(p,v)===s).length)];
}
function button(action,label,id='',cls=''){return '<button class="'+cls+'" data-do="'+action+'" data-id="'+id+'">'+label+'</button>'}
function badge(v){return '<b class="badge '+v+'">'+v+'</b>'}
function table(head,rows){return '<div class="table"><table><thead><tr>'+head.map(s=>'<th>'+s+'</th>').join('')+'</tr></thead><tbody>'+ (rows.join('')||'<tr><td colspan="'+head.length+'">No matching records.</td></tr>')+'</tbody></table></div>'}
function row(cells){return '<tr>'+cells.map(v=>'<td>'+v+'</td>').join('')+'</tr>'}
function dot(c){return '<b class="dot" style="background:'+c+'"></b>'}
function overview(){
 const week=Array.from({length:7},(_,i)=>date(i-6)), data=week.map(stats),last=data.at(-1);
 const cards=['Total employees','Present today','On leave','Absent'].map((item,i)=>{
  const c=[colors[1],...shades][i],values=data.map(a=>a[i]),min=Math.min(...values),range=Math.max(...values)-min||1;
  const points=values.map((v,j)=>j*14+','+(29-(v-min)/range*23)).join(' ');
  return '<article class="metric"><div class="row">'+item+'<i style="background:'+c+'18;color:'+c+'">'+icon([1,2,3,4][i])+'</i></div><div class="row"><strong>'+last[i]+'</strong><svg class="spark" width="86" height="36" viewBox="-1 0 86 36" aria-label="Last seven days"><polygon points="0,36 '+points+' 84,36" fill="'+c+'15"/><polyline points="'+points+'" stroke="'+c+'" stroke-width="2.5" fill="none" stroke-linejoin="round"/></svg></div></article>';
 }).join('');
 const bars=data.map((a,i)=>'<div class="bar" title="'+fmt(week[i])+': '+states.map((s,j)=>s+' '+a[j+1]).join(', ')+'">'+a.slice(1).map((n,j)=>n?'<div style="background:'+shades[j]+';height:'+100*n/Math.max(1,...data.map(x=>x[0]))+'%"></div>':'').join('')+'<span>'+new Date(week[i]+'T12:00').toLocaleDateString('en',{weekday:'short'})+'</span></div>').join('');
 let edge=0,stops=[];
 const keyRows=departments.map((name,i)=>{
  const count=db.people.filter(p=>p.dept===name).length;
  const start=edge;edge+=count/Math.max(1,db.people.length)*100;
  stops.push(colors[i]+' '+start+'% '+edge+'%');
  return '<div class="row"><div>'+dot(colors[i])+name+'</div><b>'+count+'</b></div>';
 }).join('');
 return '<div class="cards">'+cards+'</div><div class="charts"><article><div class="row"><h2>Attendance overview</h2><span>Last 7 days</span></div><div class="legend">'+states.map((s,j)=>'<div>'+dot(shades[j])+s+'</div>').join('')+'</div><div class="plot">'+bars+'</div></article><article><h2>Employees by department</h2><div class="ringwrap"><div class="ring" style="background:conic-gradient('+stops.join(',')+')"><div class="center">'+db.people.length+'<span>Employees</span></div></div><div class="key">'+keyRows+'</div></div></article></div><article><div class="row"><h2>Pending leave requests</h2>'+button('leave','View all →','','link')+'</div>'+list(3,true)+'</article>';
}
function matching(n,pending=false){
 return (n===3?db.requests:db.people).filter(r=>{
  const p=n===3?db.people.find(x=>x.id===r.id):r;
  if(pending)return r.status==='Pending';
  if(n===2&&p.joined>day)return false;
  return (!filter||filter===(n===3?r.status:n===2?attendanceStatus(p,day):p.dept))&&[p.name,p.email,p.role,'TF-'+p.id].join(' ').toLowerCase().includes(search.toLowerCase());
 });
}
function list(n,pending=false){
 let rows=matching(n,pending);
 if(n===1)return table(['Employee','Department','Job title','Email','Actions'],rows.map(p=>row([person(p),p.dept,esc(p.role),esc(p.email),button('edit','Edit',p.id)+button('delete','Delete',p.id,'danger')])));
 if(n===2)return table(['Employee','Department','Status','Mark attendance'],rows.map(p=>row([person(p),p.dept,badge(attendanceStatus(p,day)),onLeave(p.id,day)?'Approved leave':'<select aria-label="Attendance for '+esc(p.name)+'" data-person="'+p.id+'">'+options(['Present','Absent','Unmarked'],attendanceStatus(p,day))+'</select>'])));
 return table(['Employee','Leave type','Dates','Status','Actions'],rows.map(r=>{
  const i=db.requests.indexOf(r);
  return row([person(db.people.find(p=>p.id===r.id)),r.type,fmt(r.start,true)+' – '+fmt(r.end,true),badge(r.status),r.status==='Pending'?button('approve','Approve',i,'primary')+button('reject','Reject',i):button('reopen','Reopen',i)]);
 }));
}
function render(){
 const count=db.requests.filter(r=>r.status==='Pending').length;
 $('nav').innerHTML=pages.map((v,i)=>button('go',icon(i)+v+(i===3&&count?'<em>'+count+'</em>':''),i,page===i?'active':'')).join('');
 $('#crumb').textContent='Workspace  /  '+pages[page];
 $('#today').innerHTML=icon(3)+fmt(today,true);
 const title='<h1>'+pages[page]+'</h1><p>'+descriptions[page]+'</p>';
 if(!page){$('#view').innerHTML=title+overview();return}
 $('#view').innerHTML=title+'<div class="tools"><input id="search" aria-label="Search team" placeholder="Search employee…" value="'+esc(search)+'"><select aria-label="Filter records" id="filter"><option value="">All '+(page===1?'departments':'statuses')+'</option>'+options(page===1?departments:page===2?states:['Pending','Approved','Rejected'],filter)+'</select>'+(page===2?'<input type="date" aria-label="Attendance date" id="day" value="'+day+'" max="'+today+'">':'')+(page===3?button('request','＋ Request leave'):'')+button('export','Export CSV')+'</div><article id="results">'+list(page)+'</article>';
 $('#search').oninput=e=>{search=e.target.value.trim();$('#results').innerHTML=list(page)};
 $('#filter').onchange=e=>{filter=e.target.value;render()};
 if(page===2)$('#day').onchange=e=>{day=e.target.value&&e.target.value<=today?e.target.value:today;render()};
}
function modal(title,html,submit,run){
 const f=$('#form');
 f.innerHTML='<h2>'+title+'</h2>'+html+'<p role="alert" class="danger"></p><div class="row"><button type="button" data-do="close">Cancel</button><button class="primary">'+submit+'</button></div>';
 f.onsubmit=e=>{
  e.preventDefault();
  const data=Object.fromEntries([...new FormData(f)].map(([k,v])=>[k,v.trim()]));
  const error=run(data);
  if(error){f.querySelector('p[role]').textContent=error;return}
  $('dialog').close();
 };
 $('dialog').showModal();
}
function field(label,name,v='',type='text'){
 return '<label>'+label+'<input required maxlength="80" name="'+name+'" type="'+type+'" value="'+esc(v)+'"></label>';
}
function employee(id){
 const p=db.people.find(x=>x.id===id);
 modal(p?'Edit employee':'Add employee',field('Full name','name',p?.name)+field('Work email','email',p?.email,'email')+field('Job title','role',p?.role)+'<label>Department<select name="dept">'+options(departments,p?.dept)+'</select></label>','Save employee',data=>{
  if(!data.name||!data.role)return 'Enter a name and job title.';
  if(db.people.some(x=>x.id!==id&&x.email.toLowerCase()===data.email.toLowerCase()))return 'That email is already in use.';
  if(p)Object.assign(p,data);
  else db.people.unshift({...data,id:db.next++,joined:today});
  filter=search='';save(p?'Employee updated':'Employee added');
 });
}
function request(){
 if(!db.people.length)return notify('Add an employee first.');
 modal('Request leave','<label>Employee<select name="id">'+db.people.map(p=>'<option value="'+p.id+'">'+esc(p.name)+' · TF-'+p.id+'</option>').join('')+'</select></label><label>Leave type<select name="type">'+options(types)+'</select></label>'+field('Start date','start',today,'date')+field('End date','end',today,'date'),'Submit request',r=>{
  r.id=Number(r.id);
  if(r.end<r.start||r.start<db.people.find(p=>p.id===r.id).joined)return 'Check dates and employee start date.';
  if(overlaps(r))return 'Another request covers these dates.';
  db.requests.unshift({...r,status:'Pending'});search=filter='';save('Leave requested');
 });
}
function overlaps(r){return db.requests.some(x=>x!==r&&x.id===r.id&&x.status!=='Rejected'&&r.start<=x.end&&x.start<=r.end)}
function exportCSV(){
 const rows=matching(page).map(r=>{
  const p=page===3?db.people.find(x=>x.id===r.id):r;
  return ['TF-'+p.id,p.name,p.dept,...(page===1?[p.role,p.email,p.joined]:page===2?[day,attendanceStatus(p,day)]:[r.type,r.start,r.end,r.status])];
 });
 rows.unshift(['Employee ID','Name','Department',...(page===1?['Role','Email','Joined']:page===2?['Date','Status']:['Leave type','Start','End','Status'])]);
 const csv=rows.map(row=>row.map(s=>'"'+(/^[\s]*[=+@-]/.test(s)?"'":'')+s.replaceAll('"','""')+'"').join(',')).join('\r\n');
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));
 a.download='teamflow-'+pages[page].toLowerCase().replace(' ','-')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
document.addEventListener('change',e=>{
 const id=e.target.dataset.person;
 if(id){db.records[day]??={};db.records[day][id]=e.target.value;save('Attendance saved')}
});
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-do]');if(!btn)return;
 const action=btn.dataset.do,id=Number(btn.dataset.id);
 switch(action){
 case 'go':case 'leave':page=action==='leave'?3:id;filter=search='';day=today;render();window.scrollTo(0,0);break;
 case 'close':$('dialog').close();break;
 case 'add':case 'edit':employee(id);break;
 case 'export':exportCSV();break;
 case 'request':request();break;
 case 'delete':modal('Delete employee?','<p>This removes '+esc(db.people.find(p=>p.id===id).name)+' and their attendance and leave history.</p>','Delete',()=>{
  db.people=db.people.filter(p=>p.id!==id);db.requests=db.requests.filter(r=>r.id!==id);
  Object.values(db.records).forEach(v=>delete v[id]);save('Employee removed');
 });break;
 case 'approve':case 'reject':case 'reopen':{
  const r=db.requests[id];
  if(action==='reopen'&&overlaps(r))return notify('Resolve overlapping leave first.');
  r.status={approve:'Approved',reject:'Rejected',reopen:'Pending'}[action];save('Request updated');break;
 }
 case 'reset':modal('Reset demo data?','<p>All local changes will be replaced with fresh demo records.</p>','Reset demo',()=>{
  db=seed();page=0;day=today;filter=search='';save('Demo restored');
 });break;
 }
});
save('');
