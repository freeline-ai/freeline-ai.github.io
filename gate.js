(()=>{
const KEY='freeline-unlocked';
const html=document.documentElement;
if(!html.classList.contains('gated'))return;
const FOLLOW='https://x.com/intent/follow?screen_name=devameer0';
const XLOGO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>';
const CHEV='<span class="dot"><svg width="14" height="14" viewBox="0 0 12 12"><path d="M4.5 2.5 8 6l-3.5 3.5" fill="none" stroke="#0b1d3a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
const g=document.createElement('div');
g.className='gate';g.id='gate';g.setAttribute('role','dialog');g.setAttribute('aria-modal','true');g.setAttribute('aria-labelledby','gtitle');
g.innerHTML='<div class="gcard">'
 +'<div class="gtop"><span class="gbrand"><svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="11" fill="#5b7cf0"/><path d="M5 11h12" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><circle cx="14.6" cy="11" r="2.1" fill="#fff"/></svg>Freeline</span>'
 +'<span class="glock"><svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>locked</span></div>'
 +'<div class="gpfp"><img src="assets/pfp.jpg" alt="@devameer0 on x" width="60" height="60" decoding="async"></div>'
 +'<h2 id="gtitle">follow <span class="ghandle">@devameer0</span><br>on x to unlock <em>freeline</em></h2>'
 +'<p class="gsub">it\'s free.</p>'
 +'<div class="gacts">'
 +'<a class="btn lg gbtn" id="gFollow" href="'+FOLLOW+'" target="_blank" rel="noopener"><span class="xin">'+XLOGO+'</span><span class="lbl">Follow on X</span>'+CHEV+'</a>'
 +'<div class="gstep" id="gWait"><div class="gwait"><span class="spin"></span><span>waiting for you to come back from x…</span></div></div>'
 +'<div class="gstep" id="gUnlock"><button class="btn lg gbtn" id="gUnlockBtn" type="button"><span class="lbl">I followed, unlock</span>'+CHEV+'</button><span class="gnote">thanks for the follow.</span></div>'
 +'</div>'
 +'<div class="gfoot"><span>80 free ai tools, sorted by what they make</span></div>'
 +'</div>';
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
    const f=[...g.querySelectorAll('a[href],button')].filter(el=>el.offsetParent!==null);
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
  document.getElementById('gWait').classList.remove('show');
  document.getElementById('gUnlock').classList.add('show');
}
document.addEventListener('click',e=>{
  const a=e.target.closest&&e.target.closest('#gFollow');
  if(a&&!clicked){
    clicked=true;
    setTimeout(()=>{document.getElementById('gWait').classList.add('show')},50);
    timer=setTimeout(showUnlock,4500);
  }
  const u=e.target.closest&&e.target.closest('#gUnlockBtn');
  if(u)unlock();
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