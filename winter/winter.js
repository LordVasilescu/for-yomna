/* Winter in Alexandria: gentle Mediterranean rain, sea mist, frost on the corners,
   raindrops on the hero painting. On through December (Alexandria time), or ?winter=1 / ?winter=0.
   No lightning and no shaking, calm motion only. © 2026 Mathew */
(function(){
  var q=new URLSearchParams(location.search).get('winter');
  var month=+new Intl.DateTimeFormat('en-US',{timeZone:'Africa/Cairo',month:'numeric'}).format(new Date());
  var seasonal=month===12;
  if(q==='0'||(!seasonal&&q!=='1'))return;
  var KEY='yomna-winter',root=document.documentElement;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var enabled=q==='1'||localStorage.getItem(KEY)!=='off';
  var day=function(){return root.getAttribute('data-mode')==='day';};

  /* ---------- rain ---------- */
  var cv=document.createElement('canvas');cv.id='w-rain';
  var mist=document.createElement('div');mist.id='w-mist';
  var stars=document.getElementById('stars');
  (stars&&stars.parentNode?stars.parentNode:document.body).insertBefore(mist,stars?stars.nextSibling:null);
  mist.parentNode.insertBefore(cv,mist);
  var cx=cv.getContext('2d'),W=0,H=0,dpr=1,drops=[],splash=[],wind=-0.18,raf=0,last=0;
  function size(){dpr=Math.min(devicePixelRatio||1,1.5);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0);
    var n=Math.min(260,Math.round(W*H/7000));while(drops.length<n)drops.push(mk(true));drops.length=n;}
  function mk(any){var z=Math.random();return{x:Math.random()*(W+200)-100,y:any?Math.random()*H:-20-Math.random()*H*.3,
    z:z,len:8+z*16,sp:380+z*520,a:.10+z*.22};}
  function frame(t){raf=requestAnimationFrame(frame);var dt=Math.min(.05,(t-last)/1000||0);last=t;
    wind=-0.18+Math.sin(t/9000)*.06;
    cx.clearRect(0,0,W,H);var d=day();
    cx.lineCap='round';
    for(var i=0;i<drops.length;i++){var p=drops[i];p.y+=p.sp*dt;p.x+=p.sp*wind*dt;
      if(p.y>H){if(p.z>.7&&splash.length<40)splash.push({x:p.x,y:H-2-Math.random()*6,r:0,a:.35});drops[i]=mk(false);continue;}
      cx.strokeStyle=d?'rgba(90,95,150,'+(p.a*.9)+')':'rgba(205,200,255,'+p.a+')';
      cx.lineWidth=.6+p.z*.9;cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(p.x-p.len*wind,p.y-p.len);cx.stroke();}
    for(var j=splash.length-1;j>=0;j--){var s=splash[j];s.r+=30*dt;s.a-=.9*dt;if(s.a<=0){splash.splice(j,1);continue;}
      cx.strokeStyle=d?'rgba(90,95,150,'+s.a+')':'rgba(215,210,255,'+s.a+')';cx.lineWidth=.8;
      cx.beginPath();cx.ellipse(s.x,s.y,s.r,s.r*.28,0,0,Math.PI*2);cx.stroke();}
  }
  function startRain(){if(reduce||raf)return;size();last=performance.now();raf=requestAnimationFrame(frame);}
  function stopRain(){cancelAnimationFrame(raf);raf=0;cx.clearRect(0,0,W,H);}
  addEventListener('resize',function(){if(raf)size();});
  document.addEventListener('visibilitychange',function(){if(!enabled)return;document.hidden?stopRain():startRain();});

  /* ---------- frost on the window corners (drawn once) ---------- */
  function frostCanvas(seed){var S=380,c=document.createElement('canvas');c.width=c.height=S;var g=c.getContext('2d');
    var r=seed;function rnd(){r=(r*16807)%2147483647;return r/2147483647;}
    var fog=g.createRadialGradient(0,0,0,0,0,S*.95);fog.addColorStop(0,'rgba(225,220,255,.55)');fog.addColorStop(.45,'rgba(205,200,250,.16)');fog.addColorStop(1,'rgba(205,200,250,0)');
    g.fillStyle=fog;g.fillRect(0,0,S,S);g.lineCap='round';
    function branch(x,y,ang,len,w,depth){if(depth>5||len<4)return;var ex=x+Math.cos(ang)*len,ey=y+Math.sin(ang)*len;
      g.strokeStyle='rgba(240,238,255,'+(.25+.12*(5-depth))+')';g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(ex,ey);g.stroke();
      var k=2+Math.floor(rnd()*3);for(var i=1;i<=k;i++){var t=i/(k+1),bx=x+(ex-x)*t,by=y+(ey-y)*t,side=i%2?1:-1;
        branch(bx,by,ang+side*(.5+rnd()*.5),len*(.32+rnd()*.2),w*.62,depth+1);}
      branch(ex,ey,ang+(rnd()-.5)*.5,len*.62,w*.75,depth+1);}
    for(var i=0;i<9;i++){var a=(i/8)*Math.PI/2+(rnd()-.5)*.12;branch(0,0,a,70+rnd()*80,2.2,0);}
    for(i=0;i<70;i++){var px=Math.pow(rnd(),1.6)*S*.6,py=Math.pow(rnd(),1.6)*S*.6;g.fillStyle='rgba(255,255,255,'+(.2+rnd()*.5)+')';g.beginPath();g.arc(px,py,.6+rnd()*1.4,0,7);g.fill();}
    return c;}
  var frosts=[];['tl','tr','bl','br'].forEach(function(k,i){var c=frostCanvas(1234+i*977);c.className='w-frost '+k;c.setAttribute('aria-hidden','true');document.body.appendChild(c);frosts.push(c);});

  /* ---------- raindrops sliding down the glass over the hero painting ---------- */
  var title=document.getElementById('title'),glass=null,graf=0;
  if(title){glass=document.createElement('canvas');glass.id='w-glass';title.appendChild(glass);
    var gx=glass.getContext('2d'),gd=[],GW=0,GH=0;
    function gsize(){var b=title.getBoundingClientRect();GW=b.width;GH=b.height;var p=Math.min(devicePixelRatio||1,1.5);glass.width=GW*p;glass.height=GH*p;gx.setTransform(p,0,0,p,0,0);
      gd=[];for(var i=0;i<Math.round(GW*GH/9000);i++)gd.push(gdrop(true));}
    function gdrop(any){return{x:Math.random()*GW,y:any?Math.random()*GH:-10,r:1.2+Math.random()*3.2,v:0,hold:Math.random()*6};}
    function gframe(){graf=requestAnimationFrame(gframe);gx.clearRect(0,0,GW,GH);
      for(var i=0;i<gd.length;i++){var d=gd[i];
        if(d.hold>0)d.hold-=1/60;else{d.v=Math.min(d.v+.02*d.r,1.4*d.r);d.y+=d.v;if(Math.random()<.02)d.hold=.6+Math.random()*1.5,d.v=0;}
        if(d.y>GH+10){gd[i]=gdrop(false);continue;}
        var gr=gx.createRadialGradient(d.x-d.r*.3,d.y-d.r*.4,d.r*.1,d.x,d.y,d.r);
        gr.addColorStop(0,'rgba(255,255,255,.55)');gr.addColorStop(.6,'rgba(220,215,255,.12)');gr.addColorStop(1,'rgba(40,30,80,.28)');
        gx.fillStyle=gr;gx.beginPath();gx.ellipse(d.x,d.y,d.r*.85,d.r,0,0,7);gx.fill();
        if(d.v>0){gx.strokeStyle='rgba(230,225,255,.10)';gx.lineWidth=d.r*.5;gx.beginPath();gx.moveTo(d.x,d.y-d.r);gx.lineTo(d.x,d.y-d.r-d.v*14);gx.stroke();}}}
    addEventListener('resize',function(){if(graf)gsize();});
    var io=new IntersectionObserver(function(e){if(!enabled||reduce)return;if(e[0].isIntersecting){if(!graf){gsize();gframe();}}else{cancelAnimationFrame(graf);graf=0;}});
    io.observe(title);}

  /* ---------- HUD pill: tap to turn winter on/off (remembered) ---------- */
  var pill=document.createElement('button');pill.type='button';pill.className='w-pill';
  pill.innerHTML='☔ Winter in Alexandria <span class="ar">· شتا اسكندرية</span>';
  pill.title='Tap to turn the winter rain on or off';
  var hud=document.querySelector('.hud .modes');if(hud)hud.parentNode.insertBefore(pill,hud);
  pill.onclick=function(){enabled=!enabled;localStorage.setItem(KEY,enabled?'on':'off');apply();};

  function apply(){root.classList.toggle('winter-on',enabled);pill.classList.toggle('off',!enabled);
    frosts.forEach(function(f){f.classList.toggle('on',enabled);});
    if(glass)glass.style.display=enabled?'':'none';
    if(enabled){startRain();}else{stopRain();cancelAnimationFrame(graf);graf=0;}}
  apply();
  if(!reduce&&enabled&&title&&!graf){gsize();gframe();}
})();
