(()=>{
const $=s=>document.querySelector(s);
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const ss=t=>{t=clamp(t);return t*t*(3-2*t)};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const qs=new URLSearchParams(location.search);

/* ---------- letter reveal ---------- */
function split(el){
  const out=[];
  const walk=(node,hl)=>{
    [...node.childNodes].forEach(n=>{
      if(n.nodeType===3){
        const frag=document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(tok=>{
          if(!tok)return;
          if(/^\s+$/.test(tok)){frag.appendChild(document.createTextNode(tok));return}
          const w=document.createElement('span');w.className='w';
          [...tok].forEach(ch=>{const s=document.createElement('span');s.className='char'+(hl?' hl-c':'');s.textContent=ch;w.appendChild(s);out.push({el:s,hl,k:-1})});
          frag.appendChild(w);
        });
        n.replaceWith(frag);
      }else if(n.nodeName!=='BR'){walk(n,hl||n.classList.contains('hl'))}
    });
  };
  walk(el,false);
  return out;
}
function paint(chars,p,spread,final,accent,ghost,hlFinal){
  const n=chars.length;
  for(let i=0;i<n;i++){
    const c=chars[i];
    const t=clamp((p*(1+spread)-i/n)/spread);
    const key=Math.round(t*60);
    if(c.k===key)continue;c.k=key;
    let o,col,bl;
    if(t<.35){const u=t/.35;o=u;col=ghost;bl=8-6.5*u}
    else if(t<.7){const u=(t-.35)/.35;o=1;col=mix(ghost,accent,u);bl=1.5*(1-u)}
    else{const u=(t-.7)/.3;o=1;col=mix(accent,(c.hl&&hlFinal)?hlFinal:final,u);bl=0}
    const s=c.el.style;
    s.opacity=o.toFixed(3);
    s.color='rgb('+col.map(Math.round).join(',')+')';
    s.filter=bl>.05?'blur('+bl.toFixed(2)+'px)':'none';
  }
}
const INK=[234,242,241],ACC=[87,224,201],HLF=[111,240,214],WHITE=[18,32,34];
const DGHOST=[60,84,82],DACC=[87,224,201];
const h1=split($('#h1')),stmt=split($('#stmt')),h2=split($('#h2'));
paint(h1,0,.35,INK,ACC,WHITE,null);paint(stmt,0,.16,INK,ACC,WHITE);paint(h2,0,.35,WHITE,DACC,DGHOST);

/* ---------- bowl glow ---------- */
const KEYS=[0,.03,.08,.18,.40,.66,.87,1.15,1.43,1.8];
const TIP=[.30,.45,.65,.80,.95,1.05,1.05,1.10,1.30,2.40];
const HALF=[.34,.38,.38,.38,.38,.46,.66,.90,1.60,3.00];
const SOFT=[.22,.26,.22,.22,.19,.16,.13,.10,.10,.10];
function interp(a,q){if(q<=KEYS[0])return a[0];for(let i=1;i<KEYS.length;i++){if(q<=KEYS[i]){const t=(q-KEYS[i-1])/(KEYS[i]-KEYS[i-1]);return a[i-1]+(a[i]-a[i-1])*t}}return a[a.length-1]}
const cv=$('#bg'),cx=cv&&cv.getContext('2d'),img=cx&&cx.createImageData(96,60);
const C0=[255,255,255],C1=[210,218,255],C2=[143,213,241],RND=.25;
function draw(tip,half,soft){
  if(!cx)return;
  const W=96,H=60,asp=innerWidth/innerHeight,N=48,pts=[];
  for(let k=0;k<N;k++){const yy=-.3+(tip+.3)*k/(N-1);pts.push([half*asp*Math.pow(Math.max(0,1-yy/tip),.72),yy])}
  const d=img.data;
  for(let j=0;j<H;j++){
    const py=(j+.5)/H;
    for(let i=0;i<W;i++){
      const px=Math.abs((i+.5)/W-.5)*asp;
      let best=1e9;
      for(let k=0;k<N-1;k++){
        const ax=pts[k][0],ay=pts[k][1],bx=pts[k+1][0],by=pts[k+1][1];
        const vx=bx-ax,vy=by-ay;
        let t=((px-ax)*vx+(py-ay)*vy)/(vx*vx+vy*vy||1);t=t<0?0:t>1?1:t;
        const dx=px-(ax+vx*t),dy=py-(ay+vy*t),dd=dx*dx+dy*dy;
        if(dd<best)best=dd;
      }
      best=Math.sqrt(best);
      const inside=py<tip&&px<half*asp*Math.pow(Math.max(0,1-py/tip),.72);
      const sd=(inside?-best:best)-RND;
      const g=1-ss((sd+soft)/(2*soft));
      const c=g<.38?mix(C0,C1,ss(g/.38)):mix(C1,C2,ss((g-.38)/.62));
      const o=(j*W+i)*4;d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2];d[o+3]=255;
    }
  }
  cx.putImageData(img,0,0);
}
let cur={tip:-.3,half:.3,soft:.1},startT=performance.now(),introDone=reduce,heroDone=reduce;
function targetFor(q,t){
  return {tip:interp(TIP,q)+(q<1.4?Math.sin(t*.00033+1.3)*.02:0),half:interp(HALF,q)+(q<1.4?Math.sin(t*.0005)*.015:0),soft:interp(SOFT,q)};
}
let drawnSolid=false;
function frame(now){
  const q=scrollY/innerHeight,tg=targetFor(q,now);
  const ik=(now-startT-250)/1050;
  if(!introDone){
    if(ik>=1)introDone=true;
    const e=ss(ik),t0=targetFor(0,now);
    cur.tip=-.3+(t0.tip+.3)*e;cur.half=.3+(t0.half-.3)*e;cur.soft=.1+(t0.soft-.1)*e;
    if(ik>=1){cur={...tg}}
  }else{
    cur.tip+=(tg.tip-cur.tip)*.12;cur.half+=(tg.half-cur.half)*.12;cur.soft+=(tg.soft-cur.soft)*.12;
  }
  const solid=q>2.0&&Math.abs(cur.tip-2.4)<.02;
  if(!(solid&&drawnSolid)){draw(cur.tip,cur.half,cur.soft);drawnSolid=solid}
  if(!heroDone){
    const p=clamp((now-startT)/1250);paint(h1,p,.35,INK,ACC,WHITE,null);if(p>=1)heroDone=true;
  }
  requestAnimationFrame(frame);
}
if(reduce){paint(h1,1,.35,INK,ACC,WHITE,null);cur=targetFor(0,0)}

/* ---------- scroll scenes ---------- */
const nav=$('#nav'),stmtEl=$('#stmt'),splitEl=$('#today'),row=$('#row'),poster=$('#poster'),rings=poster.querySelector('.rings');
function onScroll(){
  const H=innerHeight,q=scrollY/H;
  const s=clamp((q-.69)/.74);
  stmtEl.style.transform='translateY('+(.205*(1-s)*H).toFixed(1)+'px)';
  const sr=stmtEl.getBoundingClientRect();
  const p=clamp((innerHeight*.95-sr.top)/(innerHeight*.55));
  paint(stmt,p,.16,INK,ACC,WHITE);
  nav.classList.toggle('on',p>.4);
  const top=splitEl.getBoundingClientRect().top;
  const p2=clamp((H*.98-top)/(H*.42));
  paint(h2,p2,.35,INK,DACC,DGHOST);
  row.classList.toggle('on',p2>.92);
  const z=clamp(1-top/H);
  poster.style.transform='scale('+(1.08-.08*z).toFixed(4)+')';
  rings.style.transform='rotate('+((1-z)*14).toFixed(2)+'deg)';
}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',()=>{drawnSolid=false;onScroll()});
requestAnimationFrame(t=>{document.body.classList.add('ready');startT=performance.now();requestAnimationFrame(frame)});
onScroll();

/* ---------- data + directory ---------- */
const GLYPH={
 All:'<rect x="4" y="4" width="6.5" height="6.5" rx="1.4"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.4"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.4"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.4"/>',
 Image:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="1.7"/><path d="m3 17 5-5 4 4 3-3 6 6"/>',
 Video:'<rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="m16 10.5 5-3v9l-5-3"/>',
 'Voice & Audio':'<path d="M5 10v4M9 7v10M13 4v16M17 8v8M21 11v2"/>',
 Music:'<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2.2"/><circle cx="17" cy="16" r="2.2"/>',
 'Writing & Chat':'<path d="M4 5h16v11H9.5L4 20z"/>',
 Coding:'<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 6l-3 12"/>',
 'Website builders':'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 9.5h18"/><circle cx="6.2" cy="7.3" r=".4"/>',
 Presentations:'<rect x="3" y="4" width="18" height="12" rx="1.8"/><path d="M8 20h8M12 16v4"/>',
 Productivity:'<path d="m4 7 2 2 3.2-3.5M12 7.5h8M4 15.5l2 2 3.2-3.5M12 16h8"/>',
 Research:'<circle cx="10.5" cy="10.5" r="6.3"/><path d="m15.4 15.4 5 5"/>',
 '3D':'<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m12 12 8-4.5M12 12v9M12 12 4 7.5"/>'
};
const CATS=['Image','Video','Voice & Audio','Music','Writing & Chat','Coding','Website builders','Presentations','Productivity','Research','3D'];
const TYPES=[['All','Any type',''],['Free forever','Free forever','f'],['Free tier with limits','Free tier with limits','l'],['Free credits only','Free credits only','c']];
const TCLS={'Free forever':'f','Free tier with limits':'l','Free credits only':'c'};
const svg=(k,cls='')=>'<svg viewBox="0 0 24 24" class="'+cls+'" aria-hidden="true">'+GLYPH[k]+'</svg>';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],DOW=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const parse=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(Date.UTC(y,m-1,d))};
const fmt=s=>{const d=parse(s);return d.getUTCDate()+' '+MON[d.getUTCMonth()]+' '+d.getUTCFullYear()};
const todayStr=(()=>{const o=qs.get('date');if(o&&/^\d{4}-\d{2}-\d{2}$/.test(o))return o;const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})();
const dayNum=Math.floor(parse(todayStr).getTime()/864e5);
const copyIcon='<svg viewBox="0 0 24 24"><rect x="8.5" y="8.5" width="11" height="11" rx="2.2"/><path d="M15.5 8.5V6.2a2 2 0 0 0-2-2H6.2a2 2 0 0 0-2 2v7.3a2 2 0 0 0 2 2h2.3"/></svg>';
const arrowIcon='<svg viewBox="0 0 24 24"><path d="M7 17 17 7M8.5 7H17v8.5"/></svg>';

function copy(text,btn,idle){
  const done=()=>{btn.classList.add('ok');const t=btn.querySelector('.t');if(t)t.textContent='Copied';clearTimeout(btn._t);btn._t=setTimeout(()=>{btn.classList.remove('ok');if(t)t.textContent=idle},1400)};
  if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(text).then(done,()=>fallback())}else fallback();
  function fallback(){const ta=document.createElement('textarea');ta.value=text;ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(e){}ta.remove();done()}
}

fetch('tools.json?v=20261214c').then(r=>r.json()).then(init).catch(e=>{console.error(e);$('#list').innerHTML='<div class="noresult"><h3>Could not load the list</h3><p>Please refresh the page to try again.</p></div>'});

function init(data){
  const tools=data.tools,meta=data.meta,byId=Object.fromEntries(tools.map(t=>[t.id,t]));
  const upd=fmt(meta.updated);
  $('#navUpd').textContent='Updated '+upd;const bn=$('#badgeN'),bd=$('#badgeD');if(bn)bn.textContent=tools.length;if(bd)bd.textContent=upd;$('#trustN').textContent=tools.length;$('#trustD').textContent='Last updated '+upd;$('#listUpd').textContent='Last updated '+upd;$('#footUpd').textContent='Last updated '+upd;
  const counts={};tools.forEach(t=>counts[t.category]=(counts[t.category]||0)+1);

  /* hero category grid */
  const dl=[1.25,1.32,1.39,1.46,1.42,1.49,1.56,1.63,1.6,1.67,1.74,1.81];
  $('#cats').innerHTML=['All',...CATS].map((c,i)=>'<button class="cell" type="button" data-cat="'+esc(c)+'" aria-label="'+esc(c+(c==='All'?' tools':''))+', '+(c==='All'?tools.length:counts[c])+' tools">'+'<span class="ic">'+svg(c)+'</span>'+'<span class="nm">'+esc(c==='All'?'All tools':c)+'</span><span class="ct">'+(c==='All'?tools.length:counts[c])+'</span></button>').join('');
  $('#cats').addEventListener('click',e=>{const b=e.target.closest('.cell');if(!b)return;state.cat=b.dataset.cat;render();document.getElementById('tools').scrollIntoView({behavior:'smooth'})});

  /* tool of the day */
  const order=[...tools].sort((a,b)=>hash(a.id)-hash(b.id));
  function hash(s){let h=2166136261;for(const ch of s){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
  const pick=order[dayNum%order.length];
  const dd=parse(todayStr);
  const dlabel=DOW[dd.getUTCDay()]+' '+dd.getUTCDate()+' '+MON[dd.getUTCMonth()];
  $('#todayDate').textContent=dlabel;
  $('#tName').textContent=pick.name;$('#tCat').textContent=pick.category;
  $('#tFree').textContent=pick.free;$('#tDoes').textContent='';
  const tdl=$('#tDoesLine');if(tdl)tdl.textContent=pick.does;
  $('#tLink').href=pick.pricingUrl;
  $('#pInitial').textContent=pick.name.trim()[0].toUpperCase();
  $('#pDate').textContent=dlabel;$('#pType').textContent=pick.freeType;
  const di=dayNum%order.length;$('#cycLab').textContent='Day '+(di+1)+' of '+order.length;$('#ticks').innerHTML=order.map((_,i)=>'<i class="'+(i===di?'on':i<di?'past':'')+'"></i>').join('');
  $('#tCopy').addEventListener('click',e=>copy(pick.x,e.currentTarget,'Copy X post'));

  /* new band */
  let win=60;
  const tiles=$('#tiles');
  function renderNew(){
    const cut=dayNum-win;
    const list=tools.filter(t=>t.isNew&&t.launched&&Math.floor(parse(t.launched).getTime()/864e5)>=cut).sort((a,b)=>b.launched.localeCompare(a.launched));
    tiles.innerHTML=list.length?list.map((t,i)=>'<article class="tile" style="animation-delay:'+i*60+'ms"><div class="top"><h3><a href="'+esc(t.url)+'" target="_blank" rel="noopener">'+esc(t.name)+'</a></h3><span class="when">Launched '+esc(fmt(t.launched).replace(/ 20\d\d$/,''))+'</span></div><p>'+esc(t.does)+'</p><p class="mono" style="font-size:12px;color:var(--mute)">'+esc(t.category)+'</p><div class="foot2"><div class="ftype '+TCLS[t.freeType]+'" style="margin:0"><i></i>'+esc(t.freeType)+'</div><button class="copy" type="button" data-id="'+esc(t.id)+'">'+copyIcon+'<span class="t">Copy X post</span></button></div><p style="font-size:14px;color:var(--ink)">'+esc(t.free)+'</p></article>').join(''):'<p class="empty">No new tools in this time range. Try a longer one.</p>';
  }
  $('#win').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;win=+b.dataset.d;[...$('#win').children].forEach(x=>x.classList.toggle('on',x===b));renderNew()});
  renderNew();

  /* toolbar */
  const state={q:'',cat:'All',type:'All'};
  $('#types').innerHTML=TYPES.map(t=>'<button type="button" data-t="'+esc(t[0])+'" class="'+(t[0]==='All'?'on':'')+'">'+(t[2]?'<i class="d '+t[2]+'"></i>':'')+esc(t[1])+'</button>').join('');
  $('#types').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;state.type=b.dataset.t;render()});
  $('#chips').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;state.cat=b.dataset.c;render()});
  const qi=$('#q');qi.addEventListener('input',()=>{state.q=qi.value;render()});
  addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();qi.focus();qi.scrollIntoView({block:'center',behavior:'smooth'})}if(e.key==='Escape'&&document.activeElement===qi){qi.blur()}});
  function textMatch(t){
    if(state.type!=='All'&&t.freeType!==state.type)return false;
    const q=state.q.trim().toLowerCase();if(!q)return true;
    const hay=(t.name+' '+t.category+' '+t.does+' '+t.free+' '+t.freeType).toLowerCase();
    return q.split(/\s+/).every(w=>hay.includes(w));
  }
  const listEl=$('#list');let first=true;
  function render(){
    const base=tools.filter(textMatch);
    const cc={};base.forEach(t=>cc[t.category]=(cc[t.category]||0)+1);
    $('#chips').innerHTML=[['All',base.length],...CATS.map(c=>[c,cc[c]||0])].map(([c,n])=>'<button type="button" class="chip'+(state.cat===c?' on':'')+(n===0&&state.cat!==c?' zero':'')+'" data-c="'+esc(c)+'">'+esc(c)+'<small>'+n+'</small></button>').join('');
    [...$('#types').children].forEach(b=>b.classList.toggle('on',b.dataset.t===state.type));
    const rows=base.filter(t=>state.cat==='All'||t.category===state.cat);
    $('#count').textContent='Showing '+rows.length+' of '+tools.length+' tools'+(state.cat!=='All'?' in '+state.cat:'');
    if(!rows.length){listEl.className='list';listEl.innerHTML='<div class="noresult"><h3>No tools match that</h3><p>Try a shorter search, or clear the filters.</p><button class="pillbtn" id="clr" type="button">Clear filters</button></div>';$('#clr').onclick=()=>{state.q='';state.cat='All';state.type='All';qi.value='';render()};first=false;return}
    let i=0,html='';
    CATS.forEach(c=>{
      const g=rows.filter(t=>t.category===c).sort((a,b)=>a.name.localeCompare(b.name,undefined,{sensitivity:'base'}));
      if(!g.length)return;
      html+='<section class="group"><div class="ghead">'+svg(c)+'<h3>'+esc(c)+'</h3><span>'+g.length+'</span></div>';
      g.forEach(t=>{html+=row_(t,Math.min(i++,14))});
      html+='</section>';
    });
    listEl.className='list'+(first?' static':'');listEl.innerHTML=html;first=false;
  }
  function row_(t,i){
    return '<article class="tool" style="--i:'+i+'"><div class="nm"><a href="'+esc(t.url)+'" target="_blank" rel="noopener">'+esc(t.name)+arrowIcon+'</a>'+(t.isNew?'<span class="badge" title="'+esc(t.newNote||'')+'">New</span>':'')+'</div>'
     +'<div class="does">'+esc(t.does)+'</div>'
     +'<div class="fr"><div class="ftype '+TCLS[t.freeType]+'"><i></i>'+esc(t.freeType)+'</div><p class="free">'+esc(t.free)+'</p><span class="chk">Checked '+esc(fmt(t.checked))+' &middot; <a href="'+esc(t.pricingUrl)+'" target="_blank" rel="noopener" style="text-decoration:underline;text-underline-offset:2px">Pricing page</a></span></div>'
     +'<div class="act"><button class="copy" type="button" data-id="'+esc(t.id)+'" title="'+esc(t.x)+'">'+copyIcon+'<span class="t">Copy X post</span></button></div></article>';
  }
  document.addEventListener('click',e=>{const b=e.target.closest('.copy[data-id]');if(!b)return;const t=byId[b.dataset.id];if(t)copy(t.x,b,'Copy X post')});
  render();
  window.__ready=true;
  if(location.hash&&location.hash.length>1)setTimeout(()=>document.querySelector(location.hash)?.scrollIntoView(),50);
}
})();