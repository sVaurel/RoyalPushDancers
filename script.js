const NAV=[['index.html','Home'],['team.html','The Team'],['events.html','Events'],['media.html','Media'],['contact.html','Contact Us']];
const here=location.pathname.split('/').pop()||'index.html';
const $=s=>document.querySelector(s),root=document.documentElement;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const api=u=>fetch(u).then(r=>r.json()).catch(()=>[]);
$('#site-header').innerHTML=`<a href="index.html"><img class="logo" src="images/logo.png" alt="Royal Pushh home"></a>
<nav>${NAV.map(([h,t])=>`<a href="${h}" ${h===here?'class="on" aria-current="page"':''}>${t}</a>`).join('')}</nav>
<button class="theme" aria-label="Switch between light and dark mode"></button>
<button class="burger" aria-label="Menu" onclick="this.parentElement.classList.toggle('open')">☰</button>`;
$('#site-footer').innerHTML=`<p>Copyright © ${new Date().getFullYear()} Royal Pushh Dance Team - All Rights Reserved.</p>`;

const paint=()=>$('.theme').textContent=root.dataset.theme==='dark'?'☀':'☾';
paint();
$('.theme').onclick=()=>{const t=root.dataset.theme==='dark'?'light':'dark';root.dataset.theme=t;try{localStorage.theme=t}catch(e){}paint();};

if($('#upcoming')||$('#next')) api('/api/events').then(list=>{
  const today=new Date().toISOString().slice(0,10);
  const fmt=(e,f)=>new Date(e.date+'T12:00:00').toLocaleDateString('en-US',f);
  const full={month:'long',day:'numeric',year:'numeric'},mo={month:'long',year:'numeric'};
  const row=f=>e=>`<div class="row"><h3 class="script">${fmt(e,f)}</h3><p>${esc(e.title)}</p></div>`;
  const up=list.filter(e=>e.date>=today).sort((a,b)=>a.date<b.date?-1:1);
  const past=list.filter(e=>e.date<today).sort((a,b)=>a.date<b.date?1:-1);
  if($('#next')&&up[0]) $('#next').innerHTML=`<p class="next"><span class="script">Next up</span>${esc(up[0].title)} · ${fmt(up[0],full)}</p>`;
  if($('#upcoming')){
    $('#upcoming').innerHTML=up.length?up.map(row(full)).join(''):'<div class="row"><h3 class="script">To be announced</h3></div>';
    $('#past').innerHTML=past.map(row(mo)).join('');
  }
});

if($('#photos')||$('#latest')||$('#strip')) api('/api/media').then(items=>{
  const photos=items.filter(i=>i.type==='photo'),vids=items.filter(i=>i.type==='video');
  const vid=v=>`<video controls preload="metadata" src="${v.url}#t=0.1"></video>`;
  if($('#photos')){
    $('#photos').innerHTML=photos.map(p=>`<img loading="lazy" src="${p.url}" alt="Royal Pushh photo">`).join('')||'<p class="empty">Photos coming soon.</p>';
    $('#videos').innerHTML=vids.map(vid).join('')||'<p class="empty">Videos coming soon.</p>';
  }
  if($('#latest')) $('#latest').innerHTML=vids[0]?vid(vids[0]):'';
  if($('#strip')&&photos.length){
    $('#strip').innerHTML=photos.slice(0,4).map(p=>`<a href="media.html"><img loading="lazy" src="${p.url}" alt="Recent Royal Pushh photo"></a>`).join('');
    $('#recent').hidden=false;
  }
});

const lb=$('#lb');let cur=0;
const imgs=()=>[...document.querySelectorAll('#photos img')];
const show=i=>{const a=imgs();if(!a.length)return;cur=(i+a.length)%a.length;
  lb.innerHTML=`<img src="${a[cur].src}" alt=""><button class="x" aria-label="Close">×</button><button class="p" aria-label="Previous photo">‹</button><button class="n" aria-label="Next photo">›</button>`;lb.style.display='grid';};
document.addEventListener('click',e=>{
  if(e.target.matches('#photos img'))show(imgs().indexOf(e.target));
  else if(e.target.closest('#lb .p'))show(cur-1);
  else if(e.target.closest('#lb .n'))show(cur+1);
  else if(e.target.closest('#lb'))lb.style.display='none';});
document.addEventListener('keydown',e=>{if(lb.style.display!=='grid')return;
  if(e.key==='Escape')lb.style.display='none';if(e.key==='ArrowLeft')show(cur-1);if(e.key==='ArrowRight')show(cur+1);});

if($('#interest')) $('#interest').onsubmit=async e=>{
  e.preventDefault();const m=$('#fmsg'),b=e.target.querySelector('button');b.disabled=true;m.textContent='Sending…';
  try{const r=await fetch('/api/interest',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(e.target)))});
    const j=await r.json().catch(()=>({}));
    if(r.ok){e.target.reset();m.textContent='Thank you! We received your form and will be in touch soon.';}
    else m.textContent=j.error||'Something went wrong. Please try again.';
  }catch{m.textContent='No connection. Please try again.';}
  b.disabled=false;
};
