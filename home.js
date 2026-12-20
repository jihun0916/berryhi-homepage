const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
all('.snapshot img').forEach(photo=>{
 const trail=photo.cloneNode();
 trail.className='trail';trail.alt='';trail.setAttribute('aria-hidden','true');
 photo.after(trail);
});
const bar=$('header'), menu=$('#menu'), links=all('.links a');
function toggleMenu(open){
 bar.classList.toggle('open',open);
 menu.setAttribute('aria-expanded',String(open));
 menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');
}
menu.onclick=()=>toggleMenu(!bar.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape' && bar.classList.contains('open')){toggleMenu(false);menu.focus()}});
bar.addEventListener('focusout',e=>{if(!bar.contains(e.relatedTarget))toggleMenu(false)});
function highlight(){
 bar.classList.toggle('solid',scrollY>12);
 const atContact=window.scrollY+innerHeight>=document.documentElement.scrollHeight-2;
 const current=atContact?$('.contact-link'):links.filter(a=>a.offsetWidth && $(a.hash).getBoundingClientRect().top<bar.offsetHeight+65).pop()||links[0];
 for(const a of [...links,$('.contact-link')]) if(a===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
}
window.addEventListener('scroll',highlight,{passive:true});
window.addEventListener('resize',()=>{toggleMenu(false);highlight()});
highlight();
const tabs=all('.tab');
function select(tab){
 for(const t of tabs){
  const on=t===tab;
  t.tabIndex=on?0:-1;
  t.setAttribute('aria-selected',String(on));
  document.getElementById(t.getAttribute('aria-controls')).hidden=!on;
 }
}
tabs.forEach((t,i)=>{
 t.onclick=()=>select(t);
 t.onkeydown=e=>{
  const index=({ArrowRight:(i+1)%tabs.length,ArrowLeft:(i+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1})[e.key];
  if(index===undefined)return;
  e.preventDefault();tabs[index].focus();select(tabs[index]);
 }
});
// The same native player serves the inline app view and the full demo.
const demo=$('#demo'), video=$('video'), player=$('#player');
let mode='joined';
const note=$('.demo-note');
function playDemo(){
 if(!demo.open){
  demo.insertBefore(video,note);
  demo.showModal();
 }
 video.play().catch(()=>{video.controls=true});
}
$('#watch').onclick=playDemo;
demo.onclose=()=>{
 video.pause();
 if(mode==='footage')player.append(video);
 else video.currentTime=0;
};
(()=>{
 const initial=[[169,182],[320,84],[431,234]];
 const rooms=['Living room','Study','Kitchen'], symbols=['lounge','study','kitchen'];
 const rims=['#305f82','#247054','#ac5038'],fills=['#c9e2f4','#c5ebd9','#ffd7c5'];
 const spots=initial.map(p=>p.slice()),plan=$('#plan'), floor=$('#floor');
 const markers=all('.snapshot').map((source,i)=>{
  const b=document.createElement('button'),photo=source.querySelector('img').cloneNode();
  b.type='button';b.className='friend';b.style.setProperty('--rim',rims[i]);
  b.setAttribute('aria-label','Move the friend in the '+rooms[i].toLowerCase());
  b.setAttribute('aria-describedby','tip');
  b.title=rooms[i]+' · Drag or use the arrow keys';
  photo.alt='';photo.draggable=false;b.append(photo);$('#people').append(b);
  $('#separate').insertAdjacentHTML('beforeend','<g transform="translate('+(3+200*i)+' 110) scale(.323)"><rect x="20" y="16" width="560" height="348" rx="16" fill="'+fills[i]+'" stroke="'+rims[i]+'" stroke-width="7"/><use href="#'+symbols[i]+'"/><use href="#common"/></g><text x="'+(100+200*i)+'" y="284" text-anchor="middle" font-weight="660" font-size="24" fill="#252422">'+rooms[i]+'</text>');
  return b;
 });
 // Clip each floor against the perpendicular bisectors of the three sites.
 // The common patch stays fixed and takes precedence over all three cells.
 function polygon(i){
  let poly=[[0,0],[600,0],[600,380],[0,380]];
  const [x,y]=spots[i];
  spots.forEach(([u,v],j)=>{
   if(i===j)return;
   const d=([a,b])=>(a-(u+x)/2)*(u-x)+(b-(v+y)/2)*(v-y);
   const next=[];
   poly.forEach((a,k)=>{
    const b=poly[(k+1)%poly.length],da=d(a),db=d(b);
    if(da<=0)next.push(a);
    if((da<=0)!==(db<=0)){
     const t=da/(da-db);next.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);
    }
   });
   poly=next;
  });
  return poly.map(a=>a.join(',')).join(' ');
 }
 function draw(){
  markers.forEach((b,i)=>{
   let [x,y]=spots[i];
   if(mode==='separate'){x=3+200*i+[207,264,300][i]*.323;y=110+190*.323}
   else{
    const points=polygon(i);
    $('#cell'+i+' polygon').setAttribute('points',points);
    $('#edge'+i).setAttribute('points',points);
   }
   b.style.left=x/6+'%';b.style.top=y/3.8+'%';
  });
 }
 function move(i,x,y){
  x=Math.max(62,Math.min(538,x));y=Math.max(57,Math.min(323,y));
  if(spots.some(([a,b],j)=>j!==i&&Math.hypot(x-a,y-b)<87))return;
  spots[i]=[x,y];draw();
 }
 function local(e){
  const r=floor.getBoundingClientRect();
  return [(e.clientX-r.left)*600/r.width,(e.clientY-r.top)*380/r.height];
 }
 markers.forEach((b,i)=>{
  let offset=null,start=null,dragged=false;
  b.onpointerdown=e=>{
   if(mode!=='joined'||e.button!==0)return;
   b.setPointerCapture(e.pointerId);
   start=[e.clientX,e.clientY];dragged=false;
   offset=local(e).map((v,k)=>v-spots[i][k]);
  };
  b.onpointermove=e=>{
   if(!offset||!b.hasPointerCapture(e.pointerId))return;
   if(!dragged&&Math.hypot(e.clientX-start[0],e.clientY-start[1])<4)return;
   dragged=true;
   const [x,y]=local(e);move(i,x-offset[0],y-offset[1]);
  };
  b.onlostpointercapture=()=>{offset=null};
  b.onkeydown=e=>{
   const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
   if(!k||mode!=='joined')return;
   e.preventDefault();
   move(i,spots[i][0]+k[0]*14,spots[i][1]+k[1]*14);
  };
  b.onclick=e=>{
   if((e.detail!==0&&dragged)||mode!=='joined')return;
   const [x,y]=spots[i], [a,b]=initial[i];
   if(x===a&&y===b)move(i,...[[153,270],[412,120],[275,300]][i]);else move(i,a,b);
  };
 });
 $('#reset-map').onclick=()=>{initial.forEach((p,i)=>spots[i]=p.slice());draw()};
 function show(value){
  mode=value;
  const separate=mode==='separate', footage=mode==='footage';
  all('.modes button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
  $('#plan-area').hidden=footage;player.hidden=!footage;
  plan.classList.toggle('apart',separate);
  $('#separate').style.display=separate?'':'none';
  $('#joined').style.display=separate?'none':'';
  markers.forEach(b=>b.disabled=separate);
  $('#reset-map').hidden=separate;
  $('#tip').textContent=separate?'Each friend starts in a different room.':'Tap or drag a portrait to move a friend.';
  $('#caption').textContent=footage?'App footage · Watch the floor near the sofa as the three avatars move.':separate?'Illustration · The dashed outlines mark the space all three rooms have in common.':'Interactive illustration · The dashed area is shared by all three.';
  if(footage){
   if(video.parentElement===player)return;
   player.append(video);video.currentTime=0;
   video.play().catch(()=>{video.controls=true});
  }else{
   if(video.parentElement===player){video.pause();demo.insertBefore(video,note)}
   draw();
  }
 }
 all('.modes button').forEach(b=>b.onclick=()=>show(b.dataset.mode));
 show('joined');
})();
all('dialog').forEach(d=>{
 d.querySelector('.circle').onclick=()=>d.close();
 
 d.addEventListener('pointerdown',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});
});
// The trailer has sound, so it has its own player.
const trailer=$('#trailer'), film=$('#trailer video');
$('#watch-trailer').onclick=()=>{trailer.showModal();film.play().catch(()=>{})};
trailer.onclose=()=>{film.pause();film.currentTime=0};
let timeout;
$('#copy').onclick=async()=>{
 const mail=$('.mail'),result=$('#result');
 try{await navigator.clipboard.writeText(mail.textContent);result.textContent='Email copied'}
 catch{
  const range=new Range();range.selectNodeContents(mail);
  const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
  result.textContent=document.execCommand('copy')?'Email copied':'Email selected';
 }
 clearTimeout(timeout);timeout=setTimeout(()=>result.textContent='',3000);
};
