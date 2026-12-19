/* زرار «دخول» في هيدر الموقع — بيفتح لوحة الإدارة على طول من غير إيميل ولا باسورد.
   المفتاح بيتسجل على الجهاز أول مرة صاحب الحساب يفتح لينكه، فبعد كده الزرار بيدخّله مباشرة.
   على أي جهاز تاني مفيش مفتاح، فالزرار بيرجّعه لصفحة الدخول ومش بيوصل لبيانات حد. */
(function(){
'use strict';
var CAP='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8l9-4 9 4-9 4-9-4z"/><path d="M7 10.5V15c0 1.6 2.2 2.8 5 2.8s5-1.2 5-2.8v-4.5"/></svg>';
var ARROW='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M14 6l-6 6 6 6"/></svg>';
var CSS=''
+'.fhdr{position:sticky;top:0;z-index:70;display:flex;align-items:center;justify-content:space-between;gap:12px;'
+'padding:9px 18px;background:rgba(255,255,255,.88);backdrop-filter:blur(12px);border-bottom:1px solid #e8eef8;'
+'font-family:Cairo,system-ui,-apple-system,sans-serif;direction:rtl}'
+'.fhdr[hidden]{display:none}'
+'.fhdr .fbrand{display:flex;align-items:center;gap:9px;font-weight:800;font-size:15px;color:#0f1a2e}'
+'.fhdr .fbrand i{width:28px;height:28px;border-radius:9px;display:inline-flex;align-items:center;justify-content:center;color:#fff;'
+'background:linear-gradient(140deg,#3b7bff,#1f4fd6);box-shadow:0 8px 18px rgba(47,107,255,.28)}'
+'.fhdr .fenter{display:inline-flex;align-items:center;gap:6px;border:0;cursor:pointer;background:#2f6bff;color:#fff;'
+'font-family:inherit;font-weight:800;font-size:13.5px;padding:8px 16px;border-radius:11px;box-shadow:0 8px 18px rgba(47,107,255,.24);transition:background .15s}'
+'.fhdr .fenter:hover{background:#1f57e6}'
+'.fhdr .fenter:active{transform:translateY(1px)}'
+'@media(max-width:520px){.fhdr{padding:8px 12px}.fhdr .fbrand span{display:none}}';
function sync(){
  var h=document.querySelector('.fhdr');if(!h)return;
  h.hidden=!!document.querySelector('.topbar');
}
function mount(){
  if(document.querySelector('.fhdr'))return;
  var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
  var h=document.createElement('header');h.className='fhdr';
  h.innerHTML='<div class="fbrand"><i>'+CAP+'</i><span>فصلي</span></div>'
    +'<button class="fenter" type="button">'+ARROW+'<span>دخول</span></button>';
  document.body.insertBefore(h,document.body.firstChild);
  h.querySelector('.fenter').addEventListener('click',function(){ location.href='owner.html'; });
  sync();
  var root=document.getElementById('root');
  if(root&&window.MutationObserver){ new MutationObserver(sync).observe(root,{childList:true}); }
}
if(document.readyState==='loading'){ document.addEventListener('DOMContentLoaded',mount); } else { mount(); }
})();
