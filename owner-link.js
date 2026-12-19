/* لوحة الإدارة بالمفتاح — اللينك نفسه هو التصريح */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=n=>(n==null||isNaN(n)?'—':String(Math.round(n*10)/10));
const pct=n=>(n==null||isNaN(n)?'—':num(n)+'%');
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const fmtDate=s=>{if(!s)return '—';try{return new Intl.DateTimeFormat('ar-EG-u-nu-latn',{day:'numeric',month:'short',year:'numeric'}).format(new Date(s))}catch(e){return s}};
const fmtTime=s=>{if(!s)return '—';try{const d=new Date(s);const t=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hour12:false}).format(d);const dm=new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'2-digit'}).format(d);return dm+' · '+t}catch(e){return s}};
const ago=s=>{if(!s)return '—';const d=(Date.now()-new Date(s).getTime())/1000;
  if(d<60)return 'دلوقتي';if(d<3600)return 'من '+Math.floor(d/60)+' دقيقة';if(d<86400)return 'من '+Math.floor(d/3600)+' ساعة';
  if(d<2592000)return 'من '+Math.floor(d/86400)+' يوم';return fmtDate(s)};

const I={
  logo:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8l9-4 9 4-9 4-9-4z"/><path d="M7 10.5V15c0 1.6 2.2 2.8 5 2.8s5-1.2 5-2.8v-4.5"/><path d="M21 8v5"/></svg>',
  users:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3 2.9-4.6 5.5-4.6s4.9 1.6 5.5 4.6"/><path d="M16.5 6.2a3 3 0 0 1 0 5.6"/><path d="M17.5 14.6c2 .5 3.3 2 3.7 4.4"/></svg>',
  teacher:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="7.5" r="3.3"/><path d="M5 20c.8-3.6 3.5-5.4 7-5.4s6.2 1.8 7 5.4"/></svg>',
  chat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12.5a7.5 7.5 0 0 1-10.9 6.7L4 20.5l1.4-4.7A7.5 7.5 0 1 1 20 12.5z"/><path d="M8.5 11.5h7M8.5 14.5h4"/></svg>',
  search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.2"/><path d="M20 20l-3.6-3.6"/></svg>',
  back:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
  grades:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4.5h7.5L19 9v10.5a1.5 1.5 0 0 1-1.5 1.5H7a1.5 1.5 0 0 1-1.5-1.5v-13A1.5 1.5 0 0 1 7 4.5z"/><path d="M14 4.5V9h4.5"/><path d="M9 14h6M9 17h4"/></svg>',
  cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3.5v3M16 3.5v3M3.5 10h17"/><path d="M9 14.5l2 2 4-4"/></svg>',
  phone:'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3.5h3l1.5 4-2 1.5a10 10 0 0 0 5 5l1.5-2 4 1.5v3A2 2 0 0 1 17.8 18C10.7 17.4 6.6 13.3 6 6.2A2 2 0 0 1 7 3.5z"/></svg>'
};

const QS=new URLSearchParams(location.search);
const ACT=(QS.get('act')||'').trim();
const KEY=(QS.get('k')||'').trim();
const SESS_STORE='fasli_owner_session';
let SESSION='';
const S={D:null,st:{},as:{},att:{},gr:{},msgs:[],view:'teachers',tid:null,q:'',sq:'',room:'group',timer:null};
const root=document.getElementById('root');
const _st=document.createElement('style');
_st.textContent='.classblock{margin:10px 0 16px}.classblock+.classblock{border-top:1px solid #eef2f8;padding-top:12px}.classhead{display:flex;align-items:center;justify-content:space-between;margin:0 0 8px}.classhead b{font-size:13.5px}.countlink{display:inline-block;background:#eaf1ff;color:#1f4fd6;border-radius:9px;padding:3px 10px;font-weight:800;font-size:12px}.countlink:hover{background:#dbe7ff}';
document.head.appendChild(_st);

function toast(m){const t=$('#toast');if(!t)return;t.textContent=m;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),2400)}

function index(){
  const D=S.D;
  D.teachers.forEach(t=>{S.st[t.id]=[];S.as[t.id]=[]});
  D.students.forEach(s=>{(S.st[s.teacher_id]=S.st[s.teacher_id]||[]).push(s)});
  D.assessments.forEach(a=>{(S.as[a.teacher_id]=S.as[a.teacher_id]||[]).push(a)});
  const amax={};D.assessments.forEach(a=>{amax[a.id]=Number(a.max)||0});
  const att={},gr={};
  D.attendance.forEach(r=>{const s=att[r.student_id]=att[r.student_id]||{p:0,a:0};if(r.status==='present')s.p++;else if(r.status==='absent')s.a++});
  D.grades.forEach(r=>{
    const m=amax[r.assessment_id];if(!m||r.score==null)return;
    const g=gr[r.student_id]=gr[r.student_id]||{t:0,c:0};
    g.t+=clamp(Number(r.score)/m*100,0,100);g.c++;
  });
  S.att=att;S.gr=gr;
}
function stat(sid){
  const a=S.att[sid]||{p:0,a:0},g=S.gr[sid];
  const rec=a.p+a.a, att=rec?a.p/rec*100:null;
  const gr=g&&g.c?g.t/g.c:null;
  let o=null;if(att!=null&&gr!=null)o=att*.5+gr*.5;else if(att!=null)o=att;else if(gr!=null)o=gr;
  return {p:a.p,a:a.a,att,gr,overall:o};
}
function classesOf(t){
  const list=S.st[t.id]||[], map={};
  list.forEach(s=>{const c=s.class_name||t.class_name||'—';(map[c]=map[c]||[]).push(s)});
  if(!Object.keys(map).length&&t.class_name)map[t.class_name]=[];
  return Object.keys(map).map(c=>({name:c,students:map[c]}));
}
function classChips(t){
  const cs=classesOf(t);
  if(!cs.length)return '<span class="pill2">—</span>';
  return '<span class="chips">'+cs.map(c=>`<span class="pill2">${esc(c.name)} · ${c.students.length} طالب</span>`).join('')+'</span>';
}
function teacherRow(t){
  const list=S.st[t.id]||[], as=S.as[t.id]||[];
  return `<tr class="trow" data-act="open" data-id="${esc(t.id)}">
    <td><div class="tname"><span class="av">${esc((t.name||'?').trim().charAt(0))}</span><div><b>${esc(t.name||'—')}</b><small dir="ltr">${esc(t.email||'')}</small></div></div></td>
    <td class="cellcls" data-l="الفصول">${classChips(t)}</td>
    <td class="num" data-l="التليفون" dir="ltr">${esc(t.phone||'—')}</td>
    <td class="num" data-l="الطلاب"><span class="countlink">${list.length} طالب</span></td>
    <td class="num" data-l="التقييمات">${as.length}</td>
    <td class="num" data-l="سجّل في">${fmtDate(t.created_at)}</td>
    <td class="num" data-l="آخر دخول">${esc(ago(t.last_seen_at))}</td>
    <td class="cellact"><button class="btn soft sm" data-act="open" data-id="${esc(t.id)}">التفاصيل</button></td>
  </tr>`;
}
function shell(){
  const D=S.D, T=D.teachers;
  const students=D.students.length, assess=D.assessments.length, att=D.attendance.length;
  const dms=D.messages.filter(m=>String(m.room).indexOf('dm:')===0).length;
  root.innerHTML=`<div class="owrap">
    <div class="otop">
      <div class="brand"><span class="logo">${I.logo}</span><div><h1>لوحة الإدارة</h1><p>فصلي · كل المعلمين وطلابهم</p></div></div>
      <div class="acct"><span class="email">إدارة فصلي</span></div>
    </div>
    <div class="kgrid">
      <div class="kpi"><div class="kh"><span class="ico blue">${I.teacher}</span><small>المعلمون</small></div><b>${T.length}</b><span class="knote">مسجلين على المنصة</span></div>
      <div class="kpi"><div class="kh"><span class="ico green">${I.users}</span><small>الطلاب</small></div><b>${students}</b><span class="knote">في كل الفصول</span></div>
      <div class="kpi"><div class="kh"><span class="ico blue">${I.grades}</span><small>التقييمات</small></div><b>${assess}</b><span class="knote">اختبارات وواجبات</span></div>
      <div class="kpi"><div class="kh"><span class="ico amber">${I.cal}</span><small>سجلات الحضور</small></div><b>${att}</b><span class="knote">حضور وغياب</span></div>
      <div class="kpi"><div class="kh"><span class="ico blue">${I.chat}</span><small>رسائل خاصة</small></div><b>${dms}</b><span class="knote">من المعلمين للإدارة</span></div>
    </div>
    <div class="otabs">
      <button class="otab ${S.view==='teachers'||S.view==='teacher'?'on':''}" data-act="nav" data-v="teachers">المعلمون</button>
      <button class="otab ${S.view==='students'?'on':''}" data-act="nav" data-v="students">كل الطلاب</button>
      <button class="otab ${S.view==='chat'?'on':''}" data-act="nav" data-v="chat">الشات</button>
    </div>
    <div id="opane"></div>
  </div>`;
  pane();
}
function pane(){
  const p=$('#opane');if(!p)return;
  if(S.view==='teachers')p.innerHTML=teachersView();
  else if(S.view==='teacher')p.innerHTML=teacherView();
  else if(S.view==='students')p.innerHTML=studentsView();
  else p.innerHTML=chatView();
}
function teachersView(){
  const q=S.q.trim().toLowerCase();
  const list=S.D.teachers.filter(t=>!q||[t.name,t.email,t.phone,t.class_name].filter(Boolean).join(' ').toLowerCase().indexOf(q)>=0);
  return `<div class="panehead">
      <div><h2>المعلمون</h2><p class="sub"><span id="ocount">${S.D.teachers.length} معلم مسجل</span> · اضغط على أي معلم تشوف فصله كله</p></div>
      <div class="search">${I.search}<input id="oq" placeholder="ابحث بالاسم أو الإيميل أو الفصل" value="${esc(S.q)}"></div>
    </div>
    <div id="olist">${list.length?`<div class="card tablewrap"><table class="otable">
      <thead><tr><th>المعلم</th><th>الفصول</th><th>التليفون</th><th>الطلاب</th><th>التقييمات</th><th>سجّل في</th><th>آخر دخول</th><th></th></tr></thead>
      <tbody>${list.map(teacherRow).join('')}</tbody></table></div>`
    :`<div class="card empty">${S.D.teachers.length?'مفيش معلم بالبحث ده':'لسه مفيش معلمين مسجلين على المنصة'}</div>`}</div>`;
}
function teacherView(){
  const t=S.D.teachers.find(x=>x.id===S.tid);
  if(!t)return '<div class="card empty">المعلم مش موجود</div>';
  const list=S.st[t.id]||[], as=S.as[t.id]||[];
  const rows='';
  const assess=as.map(a=>{
    let tot=0,cnt=0;
    S.D.grades.forEach(g=>{if(g.assessment_id===a.id&&g.score!=null&&Number(a.max)>0){tot+=clamp(Number(g.score)/Number(a.max)*100,0,100);cnt++}});
    return `<div class="grow"><span>${esc(a.name)}</span><span class="gcount">من ${num(a.max)}</span>
      <span class="gbar"><i style="width:${cnt?clamp(tot/cnt,2,100):0}%"></i></span><span class="gp">${pct(cnt?tot/cnt:null)}</span></div>`;
  }).join('');
  return `<div class="backrow"><button class="back" data-act="nav" data-v="teachers">${I.back} كل المعلمين</button></div>
    <div class="card schead"><div class="sleft">
      <span class="av lg">${esc((t.name||'?').trim().charAt(0))}</span>
      <div><h2>${esc(t.name||'—')}</h2><div class="pills">
        <span class="pill" dir="ltr">${esc(t.email||'—')}</span>
        ${t.phone?`<span class="pill phone" dir="ltr">${I.phone} ${esc(t.phone)}</span>`:''}
        <span class="pill">${classesOf(t).length>1?classesOf(t).length+' فصول':'الفصل '+esc(t.class_name||'—')}</span></div></div>
    </div><div class="sright">
      <button class="btn primary" data-act="chat-with" data-id="${esc(t.id)}">${I.chat} رسالة للمعلم</button>
    </div></div>
    <div class="stats">
      <div class="stat"><span class="ico blue">${I.users}</span><div><small>الطلاب</small><b>${list.length}</b></div></div>
      <div class="stat"><span class="ico blue">${I.grades}</span><div><small>التقييمات</small><b>${as.length}</b></div></div>
      <div class="stat"><span class="ico green">${I.cal}</span><div><small>سجّل في</small><b class="sm2">${fmtDate(t.created_at)}</b></div></div>
      <div class="stat"><span class="ico amber">${I.cal}</span><div><small>آخر دخول</small><b class="sm2">${esc(ago(t.last_seen_at))}</b></div></div>
    </div>
    <div class="card sect"><div class="secthead"><h3>الفصول والطلاب</h3><span class="muted">${classesOf(t).length} فصل · ${list.length} طالب</span></div>
      ${list.length?classesOf(t).map(c=>`
        <div class="classblock">
          <div class="classhead"><b>فصل ${esc(c.name)}</b><span class="muted">${c.students.length} طالب</span></div>
          <div class="tablewrap"><table class="otable">
            <thead><tr><th>الطالب</th><th>رقم ولي الأمر</th><th>حضور</th><th>غياب</th><th>نسبة الحضور</th><th>متوسط الدرجات</th><th>النسبة العامة</th></tr></thead>
            <tbody>${c.students.map(rowFor).join('')}</tbody></table></div>
        </div>`).join(''):'<div class="empty sm">الفصل لسه فاضي</div>'}
    </div>
    <div class="card sect"><div class="secthead"><h3>التقييمات</h3><span class="muted">${as.length} تقييم</span></div>
      ${assess||'<div class="empty sm">لسه مفيش تقييمات</div>'}
    </div>`;
}
function rowFor(s){
  const st=stat(s.id);
  const cls=st.overall==null?'':st.overall>=75?'good':st.overall>=50?'mid':'bad';
  return `<tr><td><div class="tname"><span class="av sm">${esc((s.name||'?').trim().charAt(0))}</span><b>${esc(s.name)}</b></div></td>
    <td class="num" data-l="رقم ولي الأمر" dir="ltr">${esc(s.phone||'—')}</td>
    <td class="num" data-l="حضور">${st.p}</td><td class="num" data-l="غياب">${st.a}</td>
    <td class="num" data-l="نسبة الحضور">${pct(st.att)}</td><td class="num" data-l="متوسط الدرجات">${pct(st.gr)}</td>
    <td class="num" data-l="النسبة العامة"><span class="spct ${cls}">${pct(st.overall)}</span></td></tr>`;
}
function studentsView(){
  const q=S.sq.trim().toLowerCase();
  const list=q?S.D.students.filter(s=>String(s.name||'').toLowerCase().indexOf(q)>=0):[];
  const rows=list.slice(0,80).map(s=>{
    const t=S.D.teachers.find(x=>x.id===s.teacher_id)||{};
    return `<tr><td><b>${esc(s.name)}</b></td><td class="num" dir="ltr">${esc(s.phone||'—')}</td>
      <td>${esc(t.name||'—')}</td><td><span class="pill2">${esc(t.class_name||'—')}</span></td>
      <td><button class="btn soft sm" data-act="open" data-id="${esc(s.teacher_id)}">فصله</button></td></tr>`;
  }).join('');
  return `<div class="panehead">
      <div><h2>كل الطلاب</h2><p class="sub">${q?'نتيجة البحث: '+list.length+' طالب':'اكتب اسم الطالب عشان تدوّر في كل الفصول'}</p></div>
      <div class="search">${I.search}<input id="osq" placeholder="اسم الطالب" value="${esc(S.sq)}"></div>
    </div>
    ${q?(list.length?`<div class="card tablewrap"><table class="otable">
      <thead><tr><th>الطالب</th><th>رقم ولي الأمر</th><th>المعلم</th><th>الفصل</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`
    :`<div class="card empty">مفيش طالب بالاسم ده</div>`):`<div class="card empty">اكتب حرفين على الأقل من اسم الطالب</div>`}`;
}
function roomMsgs(r){return S.D.messages.filter(m=>m.room===r)}
function chatView(){
  const rooms=`<button class="room ${S.room==='group'?'on':''}" data-act="room" data-r="group">
      <span class="rav">${I.chat}</span><span><b>غرفة المعلمين</b><small>كل المعلمين مع بعض</small></span></button>`+
    S.D.teachers.map(t=>`<button class="room ${S.room==='dm:'+t.id?'on':''}" data-act="room" data-r="dm:${esc(t.id)}">
      <span class="rav">${esc((t.name||'?').trim().charAt(0))}</span><span><b>${esc(t.name||'—')}</b><small>${esc(t.class_name||'')} · ${roomMsgs('dm:'+t.id).length} رسالة</small></span></button>`).join('');
  const t=S.D.teachers.find(x=>'dm:'+x.id===S.room);
  const head=S.room==='group'?'<b>غرفة المعلمين</b><small>الرسالة بتوصل لكل المعلمين</small>'
    :`<b>${esc(t?t.name:'')}</b><small>خط خاص بينك وبين المعلم</small>`;
  const msgs=roomMsgs(S.room).map(m=>{
    const mine=m.sender_role==='owner';
    return `<div class="msg ${mine?'mine':'theirs'}${mine?' fromown':''}">
      ${mine?'':`<span class="mwho">${esc(m.sender_name)}</span>`}
      <span class="mbody">${esc(m.body)}</span>
      <span class="mtime" dir="ltr">${esc(fmtTime(m.created_at))}</span></div>`;
  }).join('')||'<div class="empty sm">لسه مفيش رسائل في المكان ده.</div>';
  return `<div class="panehead"><div><h2>الشات</h2><p class="sub">كلّم كل المعلمين مع بعض، أو ابعت رسالة خاصة لأي معلم</p></div></div>
    <div class="chatgrid">
      <div class="card roomlist">${rooms}</div>
      <div class="card chatcard">
        <div class="chathead">${head}</div>
        <div class="chatlist" id="ochat">${msgs}</div>
        <div class="chatcompose"><input id="ochatin" placeholder="اكتب رسالتك…" maxlength="2000" autocomplete="off">
        <button class="btn primary" data-act="send">إرسال</button></div>
      </div>
    </div>`;
}
async function send(){
  const i=$('#ochatin');if(!i)return;
  const t=i.value.trim();if(!t)return;
  i.value='';
  const {error}=SESSION
    ? await sb.rpc('fasli_owner_send_session',{p_session:SESSION,p_room:S.room,p_body:t})
    : await sb.rpc('fasli_owner_send',{p_key:KEY,p_room:S.room,p_body:t});
  if(error){toast('الرسالة مبعتتش');i.value=t;return}
  await refresh();pane();
  const b=$('#ochat');if(b)b.scrollTop=b.scrollHeight;
}
async function refresh(){
  let r;
  if(SESSION) r=await sb.rpc('fasli_owner_bundle_session',{p_session:SESSION});
  else r=await sb.rpc('fasli_owner_bundle',{p_key:KEY});
  if(r.error||!r.data)return false;
  S.D=r.data;index();return true;
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b)return;
  const a=b.dataset.act;
  if(a==='nav'){S.view=b.dataset.v;shell();}
  else if(a==='open'){S.tid=b.dataset.id;S.view='teacher';shell();window.scrollTo(0,0);}
  else if(a==='chat-with'){S.room='dm:'+b.dataset.id;S.view='chat';shell();}
  else if(a==='room'){S.room=b.dataset.r;S.view='chat';shell();const c=$('#ochat');if(c)c.scrollTop=c.scrollHeight;}
  else if(a==='send'){send();}
});
document.addEventListener('input',e=>{
  const t=e.target;
  if(t.id==='oq'){S.q=t.value;const l=$('#olist');if(l){const q=S.q.trim().toLowerCase();
      const list=S.D.teachers.filter(x=>!q||[x.name,x.email,x.phone,x.class_name].filter(Boolean).join(' ').toLowerCase().indexOf(q)>=0);
      l.innerHTML=list.length?`<div class="card tablewrap"><table class="otable"><thead><tr><th>المعلم</th><th>الفصول</th><th>التليفون</th><th>الطلاب</th><th>التقييمات</th><th>سجّل في</th><th>آخر دخول</th><th></th></tr></thead><tbody>${list.map(teacherRow).join('')}</tbody></table></div>`:`<div class="card empty">مفيش معلم بالبحث ده</div>`;
      const c=$('#ocount');if(c)c.textContent=list.length+' من '+S.D.teachers.length+' معلم';}}
  if(t.id==='osq'){S.sq=t.value;const p=$('#opane');if(p){p.innerHTML=studentsView();const n=$('#osq');if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}}}
});

function cleanUrl(){
  try{ history.replaceState(null,'',location.pathname); }catch(e){}
}
(async function boot(){
  // 1) لينك التفعيل: مرة واحدة بس، بيدّي جلسة على الجهاز ده
  if(ACT){
    try{
      const r=await sb.rpc('fasli_activate',{p_token:ACT});
      if(!r.error&&r.data){ SESSION=r.data; try{localStorage.setItem(SESS_STORE,SESSION)}catch(e){} }
    }catch(e){}
  }
  // 2) جلسة محفوظة على الجهاز
  if(!SESSION){
    try{SESSION=localStorage.getItem(SESS_STORE)||''}catch(e){SESSION=''}
    if(SESSION){
      try{
        const c=await sb.rpc('fasli_session_ok',{p_session:SESSION});
        if(c.error||c.data!==true){ SESSION=''; try{localStorage.removeItem(SESS_STORE)}catch(e){} }
      }catch(e){ SESSION=''; }
    }
  }
  // 3) الجلسة بقت هي التصريح — المفتاح في اللينك بيتشال من العنوان
  if(SESSION) cleanUrl();
  if(!SESSION&&!KEY){ location.replace('index.html'); return; }
  const ok=await refresh();
  if(!ok){ root.innerHTML=''; return; }
  shell();
  setInterval(refresh,15000);
})();
})();
