const NAV=[['index.html','Home'],['team.html','The Team'],['events.html','Events'],['media.html','Media'],['contact.html','Contact Us']];
const here=location.pathname.split('/').pop()||'index.html';
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const api=(u,o)=>fetch(u,o).then(r=>r.json());
$('#site-header').innerHTML=`<a href="index.html"><img class="logo" src="images/logo.png" alt="Royal Pushh"></a>
<button class="burger" aria-label="Menu" onclick="this.parentElement.classList.toggle('open')">☰</button>
<nav>${NAV.map(([h,t])=>`<a href="${h}" class="${h===here?'on':''}">${t}</a>`).join('')}</nav>`;
$('#site-footer').innerHTML=`<p>Copyright © ${new Date().getFullYear()} Royal Pushh Dance Team - All Rights Reserved.</p>`;

if($('#upcoming')) api('/api/events').then(list=>{
  const today=new Date().toISOString().slice(0,10);
  const row=f=>e=>`<div class="row"><h3 class="script">${new Date(e.date+'T12:00:00').toLocaleDateString('en-US',f)}</h3><p>${esc(e.title)}</p></div>`;
  const up=list.filter(e=>e.date>=today).sort((a,b)=>a.date<b.date?-1:1);
  const past=list.filter(e=>e.date<today).sort((a,b)=>a.date<b.date?1:-1);
  $('#upcoming').innerHTML=up.length?up.map(row({month:'long',day:'numeric',year:'numeric'})).join(''):'<div class="row"><h3 class="script">To be announced</h3></div>';
  $('#past').innerHTML=past.map(row({month:'long',year:'numeric'})).join('');
});

if($('#photos')||$('#latest')) api('/api/media').then(items=>{
  const photos=items.filter(i=>i.type==='photo'),vids=items.filter(i=>i.type==='video');
  const vid=v=>`<video controls preload="metadata" src="${v.url}#t=0.1"></video>`;
  if($('#photos')){
    $('#photos').innerHTML=photos.map(p=>`<img loading="lazy" src="${p.url}" alt="Royal Pushh photo">`).join('')||'<p class="empty">Photos coming soon.</p>';
    $('#videos').innerHTML=vids.map(vid).join('')||'<p class="empty">Videos coming soon.</p>';
  }
  if($('#latest')) $('#latest').innerHTML=vids[0]?vid(vids[0]):'';
});

document.addEventListener('click',e=>{
  if(e.target.matches('#photos img')){$('#lb').innerHTML=`<img src="${e.target.src}" alt="">`;$('#lb').style.display='grid';}
  else if(e.target.closest('#lb')) $('#lb').style.display='none';
});

if($('#interest')) $('#interest').onsubmit=async e=>{
  e.preventDefault();const m=$('#fmsg');m.textContent='Sending…';
  const r=await fetch('/api/interest',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(e.target)))});
  const j=await r.json().catch(()=>({}));
  if(r.ok){e.target.reset();m.textContent='Thank you! We received your form and will be in touch soon.';}
  else m.textContent=j.error||'Something went wrong. Please try again.';
};
