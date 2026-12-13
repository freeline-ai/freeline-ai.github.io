(()=>{
const KEY='freeline-unlocked';
const html=document.documentElement;
if(!html.classList.contains('gated'))return;
const FOLLOW='https://x.com/intent/follow?screen_name=devameer0';
const XLOGO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>';
const LOCK='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>';
const OPEN='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 7.6-1.7"/></svg>';
const ARROW='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8.5 7H17v8.5"/></svg>';
const g=document.createElement('div');
g.className='gate';g.id='gate';g.setAttribute('role','dialog');g.setAttribute('aria-modal','true');g.setAttribute('aria-labelledby','gtitle');
g.innerHTML='<div class="gwrap"><div class="gcard">'
 +'<div class="gav"><span class="gring"><img src="assets/pfp.jpg" alt="@devameer0 on x" width="96" height="96" decoding="async"></span><span class="gx" aria-hidden="true">'+XLOGO+'</span></div>'
 +'<p class="guser mono">@devameer0</p>'
 +'<h2 id="gtitle">Follow to unlock 80 free AI tools</h2>'
 +'<p class="gsub">Follow <b>@devameer0</b> on X first to unlock all 80 free AI tools, sorted by what they make.</p>'
 +'<div class="gacts">'
 +'<a class="gfull gprimary" id="gFollow" href="'+FOLLOW+'" target="_blank" rel="noopener"><span class="gi x">'+XLOGO+'</span><span class="gl">Follow @devameer0 on X</span><span class="gi ar">'+ARROW+'</span></a>'
 +'<button class="gfull gsecond" id="gUnlockBtn" type="button" disabled aria-disabled="true"><span class="gi lk">'+LOCK+'</span><span class="gi op">'+OPEN+'</span><span class="gl">I\'ve followed, open site</span><span class="gi ar2">'+ARROW+'</span></button>'
 +'</div>'
 +'<p class="ghint" id="gHint">Tap Follow above first, then tap I\'ve followed, open site.</p>'
 +'</div></div>';
function mount(){
  document.body.appendChild(g);
  document.querySelectorAll('.nav, main').forEach(el=>{el.setAttribute('inert','');el.setAttribute('aria-hidden','true')});
  requestAnimationFrame(()=>requestAnimationFrame(()=>g.classList.add('in')));
  const f=document.getElementById('gFollow');setTimeout(()=>f.focus({preventScroll:true,focusVisible:false}),700);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();

/* keep focus inside the overlay */
document.addEventListener('keydown',e=>{
  if(!html.classList.contains('gated')||html.classList.contains('unlocking'))return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();return}
  if(e.key==='Tab'){
    const f=[...g.querySelectorAll('a[href],button:not([disabled])')].filter(el=>el.offsetParent!==null);
    if(!f.length)return;
    const i=f.indexOf(document.activeElement);
    e.preventDefault();
    const n=e.shiftKey?(i<=0?f.length-1:i-1):(i===f.length-1?0:i+1);
    f[n].focus();
  }
  if(['ArrowDown','ArrowUp','PageDown','PageUp',' ','Home','End'].includes(e.key)&&!/^(A|BUTTON)$/.test(document.activeElement.tagName))e.preventDefault();
},{capture:true});
const blockScroll=e=>{if(html.classList.contains('gated')&&!html.classList.contains('unlocking'))e.preventDefault()};
addEventListener('wheel',blockScroll,{passive:false});addEventListener('touchmove',blockScroll,{passive:false});

let clicked=false,ready=false,timer=0;
function showUnlock(){
  if(ready||!clicked)return;ready=true;clearTimeout(timer);
  const b=document.getElementById('gUnlockBtn');
  b.disabled=false;b.removeAttribute('aria-disabled');b.classList.add('ready');
  g.classList.add('is-ready');
  document.getElementById('gHint').textContent='Now tap I\'ve followed, open site.';
}
document.addEventListener('click',e=>{
  const a=e.target.closest&&e.target.closest('#gFollow');
  if(a&&!clicked){
    clicked=true;
    g.classList.add('is-waiting');
    timer=setTimeout(showUnlock,4500);
  }
  const u=e.target.closest&&e.target.closest('#gUnlockBtn');
  if(u&&ready)unlock();
});
/* returning to the tab after the follow click */
document.addEventListener('visibilitychange',()=>{if(clicked&&document.visibilityState==='visible')setTimeout(showUnlock,350)});
addEventListener('focus',()=>{if(clicked)setTimeout(showUnlock,350)});

function unlock(){
  try{localStorage.setItem(KEY,'1')}catch(e){}
  html.classList.add('unlocking');
  g.classList.add('out');
  document.querySelectorAll('.nav, main').forEach(el=>{el.removeAttribute('inert');el.removeAttribute('aria-hidden')});
  setTimeout(()=>{
    html.classList.remove('gated','unlocking');html.style.overflow='';
    g.remove();
    const b=document.querySelector('.cta');if(b)b.focus({preventScroll:true});
  },1150);
}
})();