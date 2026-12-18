
window.loadPortfolioContent().then(SITE=>{
 const $=s=>document.querySelector(s), esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 $('#brandName').textContent=SITE.name; $('#brandLogo').src=SITE.brandLogo||'static/static/svg.svg'; document.title='Gallery | '+SITE.name;
 const items=(SITE.gallery||[]).filter(x=>x.img);
 $('#galleryCount').textContent=items.length+' images';
 const gal=$('#gal');
 items.forEach((g,i)=>{
  const b=document.createElement('button');b.className='g-item';b.setAttribute('aria-label','View '+(g.cap||'gallery image'));
  const m=document.createElement('div');m.className='media '+(g.ratio||'r-45');
  const im=document.createElement('img');im.src=g.img;im.alt=g.cap||'Gallery image';im.loading='lazy';m.appendChild(im);b.appendChild(m);gal.appendChild(b);
  b.addEventListener('click',()=>open(i));
 });
 const lb=$('#lb');let current=0;
 function open(i){current=i;show();lb.classList.add('open');lb.setAttribute('aria-hidden','false')}
 function show(){const g=items[current];$('#lbStage').innerHTML='<img class="lb-img lb-slide" src="'+esc(g.img)+'" alt="'+esc(g.cap)+'">';$('#lbTitle').textContent=g.cap||'';$('#lbDesc').textContent='';$('#lbCount').textContent=(current+1)+' / '+items.length}
 function close(){lb.classList.remove('open');lb.setAttribute('aria-hidden','true')}
 $('#lbX').onclick=close;$('#lbPrev').onclick=()=>{current=(current+items.length-1)%items.length;show()};$('#lbNext').onclick=()=>{current=(current+1)%items.length;show()};
 // Touch and trackpad swipe support for the full-screen image viewer.
 let startX=0,startY=0,pointerId=null;
 const stage=$('#lbStage');
 stage.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;startX=e.clientX;startY=e.clientY;pointerId=e.pointerId;});
 stage.addEventListener('pointerup',e=>{if(pointerId!==e.pointerId)return;const dx=e.clientX-startX,dy=e.clientY-startY;pointerId=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.25){current=(current+(dx<0?1:-1)+items.length)%items.length;show();}});
 stage.addEventListener('pointercancel',()=>{pointerId=null;});
 addEventListener('keydown',e=>{if(!lb.classList.contains('open'))return;if(e.key==='Escape')close();if(e.key==='ArrowRight')$('#lbNext').click();if(e.key==='ArrowLeft')$('#lbPrev').click()});
 if(!items.length){gal.innerHTML='<p class="muted">The gallery is ready. Add images from your admin dashboard.</p>'}
}).catch(e=>console.error('Could not load portfolio content',e));
