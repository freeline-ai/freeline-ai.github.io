(()=>{
const API='https://qfwtrkljxmotpfecbvro.supabase.co/rest/v1/rpc/freeline_daily_stats';
const KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFmd3Rya2xqeG1vdHBmZWNidnJvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyMDc1NjgsImV4cCI6MjExMjc4MzU2OH0.wa1ESaMFPGDjI3a330NPoqFasrdvJNrQVGOl3DyVS70';
const $=s=>document.querySelector(s);
const NS='http://www.w3.org/2000/svg';
const fmt=n=>Number(n||0).toLocaleString('en-US');
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const DOW=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const parse=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(Date.UTC(a,b-1,c))};
const label=s=>{const d=parse(s);return MON[d.getUTCMonth()]+' '+d.getUTCDate()};
const longLabel=s=>{const d=parse(s);return DOW[d.getUTCDay()]+', '+MON[d.getUTCMonth()]+' '+d.getUTCDate()};

// this browser belongs to the owner, so stop counting it
try{localStorage.setItem('freeline-no-track','1')}catch(e){}

let data=null,range=30,showAll=false;

function countTo(el,to){
  const from=Number((el.dataset.v||'0'));el.dataset.v=to;
  if(from===to||matchMedia('(prefers-reduced-motion:reduce)').matches){el.textContent=fmt(to);return}
  const t0=performance.now(),dur=900;
  (function step(t){const p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,4);el.textContent=fmt(Math.round(from+(to-from)*e));if(p<1)requestAnimationFrame(step)})(t0);
}
function niceMax(m){if(m<=4)return 4;const p=Math.pow(10,Math.floor(Math.log10(m)));for(const k of [1,1.5,2,2.5,3,4,5,6,8,10]){if(m<=k*p)return k*p}return 10*p}

function cards(){
  const days=data.days,t=days[days.length-1],y=days[days.length-2]||{visits:0,unique_visitors:0};
  document.body.classList.remove('skel');
  countTo($('#today'),t.visits);countTo($('#uToday'),t.unique_visitors);
  countTo($('#yest'),y.visits);countTo($('#allV'),data.totals.visits);countTo($('#allU'),data.totals.unique_visitors);
  $('#yestSub').textContent=y.unique_visitors+' unique';
  $('#uTodaySub').textContent=t.unique_visitors===1?'person':'people';
  $('#since').textContent=data.totals.since?'since '+label(data.totals.since.slice(0,10)):'nothing yet';
  const diff=t.visits-y.visits;
  $('#leadcap').innerHTML=days.length>1&&(t.visits||y.visits)?(diff===0?'Same as yesterday.':'<b>'+Math.abs(diff)+'</b> '+(diff>0?'more':'fewer')+' than yesterday so far.')+' Counted since midnight, Lagos time.':'Page loads since midnight, Lagos time.';
}

function chart(){
  const box=$('#chart');
  box.querySelectorAll('svg').forEach(n=>n.remove());
  const all=data.days,days=all.slice(-range),n=days.length;
  const W=box.clientWidth,H=box.clientHeight;
  const compact=W<520;
  const m={l:compact?30:38,r:6,t:14,b:26};
  const iw=W-m.l-m.r,ih=H-m.t-m.b;
  const max=niceMax(Math.max(0,...days.map(d=>d.visits)));
  box.classList.toggle('none',days.every(d=>d.visits===0));
  const x=i=>m.l+(i+.5)*iw/n, y=v=>m.t+ih-(v/max)*ih;
  const bw=Math.max(2,Math.min(26,iw/n*(n>40?.62:.56)));
  const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.setAttribute('width',W);svg.setAttribute('height',H);
  let s='<defs><linearGradient id="barg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#57e0c9" stop-opacity=".95"/><stop offset="1" stop-color="#57e0c9" stop-opacity=".18"/></linearGradient><linearGradient id="bart" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9df0dd"/><stop offset="1" stop-color="#57e0c9" stop-opacity=".45"/></linearGradient></defs>';
  const steps=4;
  for(let i=0;i<=steps;i++){const v=max*i/steps,yy=y(v);s+='<line class="gl" x1="'+m.l+'" x2="'+(W-m.r)+'" y1="'+yy+'" y2="'+yy+'"/><text x="'+(m.l-8)+'" y="'+(yy+3.5)+'" text-anchor="end">'+(Number.isInteger(v)?v:v.toFixed(1))+'</text>'}
  const every=n<=8?1:n<=14?2:n<=31?(compact?7:5):n<=60?10:15;
  days.forEach((d,i)=>{if((n-1-i)%every===0)s+='<text x="'+x(i)+'" y="'+(H-6)+'" text-anchor="middle">'+label(d.date)+'</text>'});
  days.forEach((d,i)=>{const h=Math.max(d.visits?2:0,ih-(y(d.visits)-m.t));const r=Math.min(5,bw/2);
    s+='<rect class="bar'+(i===n-1?' today':'')+'" data-i="'+i+'" x="'+(x(i)-bw/2)+'" y="'+(m.t+ih-h)+'" width="'+bw+'" height="'+h+'" rx="'+r+'"/>'});
  const pts=days.map((d,i)=>[x(i),y(d.unique_visitors)]);
  if(n>1){
    let p='M'+pts[0][0]+' '+pts[0][1];
    for(let i=1;i<n;i++){const[x0,y0]=pts[i-1],[x1,y1]=pts[i],cx=(x0+x1)/2;p+=' C'+cx+' '+y0+' '+cx+' '+y1+' '+x1+' '+y1}
    s+='<path class="ln" d="'+p+'"/>';
  }
  if(n<=31)pts.forEach(p=>{s+='<circle class="dot" cx="'+p[0]+'" cy="'+p[1]+'" r="3"/>'});
  s+='<line class="cur" id="cur" x1="0" x2="0" y1="'+m.t+'" y2="'+(m.t+ih)+'"/>';
  svg.innerHTML=s;box.insertBefore(svg,box.firstChild);

  const tip=$('#tip');let cur=-1;
  const show=i=>{
    if(i===cur)return;cur=i;const d=days[i];
    box.querySelectorAll('.bar').forEach((b,k)=>b.classList.toggle('dim',k!==i));
    const cx=x(i);$('#cur').setAttribute('x1',cx);$('#cur').setAttribute('x2',cx);
    $('#tipD').textContent=longLabel(d.date);$('#tipV').textContent=fmt(d.visits);$('#tipU').textContent=fmt(d.unique_visitors);
    const tw=tip.offsetWidth||140;let left=cx+14;if(left+tw>W)left=cx-tw-14;if(left<0)left=0;
    tip.style.left=left+'px';tip.style.top=Math.max(0,Math.min(y(Math.max(d.visits,d.unique_visitors))-20,H-m.b-84))+'px';
    box.classList.add('hov');
  };
  const hide=()=>{cur=-1;box.classList.remove('hov');box.querySelectorAll('.bar').forEach(b=>b.classList.remove('dim'))};
  const at=e=>{const r=box.getBoundingClientRect();const i=Math.floor((e.clientX-r.left-m.l)/iw*n);return Math.max(0,Math.min(n-1,i))};
  box.onpointermove=e=>show(at(e));box.onpointerdown=e=>show(at(e));
  box.onpointerleave=hide;box.onpointercancel=hide;
  const lab=$('#rangeNote');lab.textContent='Last '+range+' days, Lagos time';
  box.setAttribute('aria-label','Daily visits for the last '+range+' days. Total '+fmt(days.reduce((a,d)=>a+d.visits,0))+' visits.');
}

function refs(){
  const ul=$('#refs');ul.innerHTML='';
  const list=data.top_referrers;
  $('#refNote').textContent='Top sites, last '+data.days.length+' days';
  if(!list.length){ul.innerHTML='<li class="note">Nothing yet.</li>';return}
  const top=list[0].visits;
  list.forEach((r,i)=>{
    const li=document.createElement('li');
    li.innerHTML='<span class="h"><span class="rk">'+String(i+1).padStart(2,'0')+'</span><span></span></span><span class="n"></span><i class="bg"></i>';
    li.querySelector('.h span:last-child').textContent=r.host==='direct'?'Direct or unknown':r.host;
    li.querySelector('.n').textContent=fmt(r.visits);
    li.querySelector('.bg').style.setProperty('--w',Math.max(4,r.visits/top*100)+'%');
    ul.appendChild(li);
  });
}

function table(){
  const rows=data.days.slice().reverse(),lim=showAll?rows.length:10;
  $('#rows').innerHTML=rows.slice(0,lim).map((d,i)=>'<tr class="'+(d.visits?'':'zero')+(i===0?' tdy':'')+'"><td>'+(i===0?'Today':label(d.date))+'</td><td>'+fmt(d.visits)+'</td><td>'+fmt(d.unique_visitors)+'</td></tr>').join('');
  const b=$('#more');b.hidden=rows.length<=10;b.textContent=showAll?'Show fewer':'Show all '+rows.length+' days';
}

function render(){cards();chart();refs();table()}
let seq=0;

async function load(){
  const sy=$('#sync'),my=++seq;
  try{
    const res=await fetch(API,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify({days:range}),cache:'no-store'});
    if(!res.ok)throw new Error(res.status);
    const j=await res.json();if(my!==seq)return;data=j;
    sy.classList.remove('err');
    $('#syncT').textContent='updated '+new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Africa/Lagos'})+' WAT';
    render();
  }catch(e){
    sy.classList.add('err');$('#syncT').textContent='could not load, retrying';
  }
}
document.querySelectorAll('.seg button').forEach(b=>b.addEventListener('click',()=>{
  range=+b.dataset.r;showAll=false;document.querySelectorAll('.seg button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  load();
}));
$('#more').addEventListener('click',()=>{showAll=!showAll;table()});
let rt=0;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>data&&chart(),120)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()});
load();setInterval(()=>{if(!document.hidden)load()},60000);
})();

