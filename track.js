/* Freeline visit counter. One small insert per page load.
   Stores: a random id kept in this browser, the page path, and the referrer's host. No IP, no cookies. */
(function(){
  try{
    var H=location.hostname, ok={'freeline-ai.github.io':1,'freeline.onrender.com':1};
    var force=false,off=false;
    try{force=localStorage.getItem('freeline-dev-track')==='1';off=localStorage.getItem('freeline-no-track')==='1'}catch(e){}
    if(off||(!ok[H]&&!force)||(navigator.webdriver&&!force))return;
    var id='';
    try{id=localStorage.getItem('freeline-vid')||''}catch(e){}
    if(!id){
      id=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():('v'+Math.random().toString(36).slice(2)+Date.now().toString(36));
      try{localStorage.setItem('freeline-vid',id)}catch(e){}
    }
    var ref='';
    try{ref=document.referrer?new URL(document.referrer).hostname.replace(/^www\./,''):''}catch(e){}
    if(ref===H.replace(/^www\./,''))ref='';
    var body=JSON.stringify({visitor_id:id,path:(location.pathname||'/').slice(0,200),referrer:ref?ref.slice(0,100):null});
    var send=function(){
      try{
        fetch('https://qfwtrkljxmotpfecbvro.supabase.co/rest/v1/visits',{method:'POST',keepalive:true,
          headers:{'apikey':'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFmd3Rya2xqeG1vdHBmZWNidnJvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyMDc1NjgsImV4cCI6MjExMjc4MzU2OH0.wa1ESaMFPGDjI3a330NPoqFasrdvJNrQVGOl3DyVS70','Authorization':'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFmd3Rya2xqeG1vdHBmZWNidnJvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyMDc1NjgsImV4cCI6MjExMjc4MzU2OH0.wa1ESaMFPGDjI3a330NPoqFasrdvJNrQVGOl3DyVS70','Content-Type':'application/json','Prefer':'return=minimal'},
          body:body}).catch(function(){});
      }catch(e){}
    };
    if(document.readyState==='complete')setTimeout(send,300);
    else addEventListener('load',function(){setTimeout(send,300)});
  }catch(e){}
})();
