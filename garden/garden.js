/* Yomna's Garden. One new rose is planted for every day she visits (Alexandria date).
   She waters them (tap or drag the can over them), trims wild stems and dead leaves with the shears,
   and picks blooms, which come with a little note from Mathew and go into her vase.
   Thirsty roses droop but never die. Wild stems stop a rose from growing until they're trimmed.
   Test params: ?garden=fresh (reset), ?gardenday=N (pretend N days have passed).  © 2026 Mathew */
(function(){
  var KEY='yomna-garden',NS='http://www.w3.org/2000/svg',root=document.documentElement;
  var Q=new URLSearchParams(location.search);
  if(Q.get('garden')==='fresh')localStorage.removeItem(KEY);
  function cairoDay(){var p=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()).split('-');
    return Math.floor(Date.UTC(+p[0],+p[1]-1,+p[2])/864e5)+(+Q.get('gardenday')||0);}
  var T=cairoDay();
  var S;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
  if(!S||S.v!==1)S={v:1,plants:[],last:null,visits:0,trims:0,picked:0,vase:[],noteI:0};
  function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}

  var SHADES=['#8E44AD','#B07CE0','#6A2C91','#C9A0F0','#9B59D0','#C0304A','#7B3FA0','#D8B8F8','#A0306A','#5E2A84','#B45FD8','#E0446A'];
  var SLOTS=[[175,345,1.1],[300,345,1.1],[425,345,1.1],[550,345,1.1],[675,345,1.1],[800,345,1.1],
             [130,455,1.35],[262,455,1.35],[394,455,1.35],[526,455,1.35],[658,455,1.35],[790,455,1.35]];
  var ORDER=[8,3,9,2,7,4,10,1,6,5,11,0];
  var NOTES=[
    'This one bloomed because you came back. I notice every time.',
    'Purple, because it\'s your favorite. Everything here is a little bit yours.',
    'If roses could talk, this one would say good morning first. Like you.',
    'I planted this on a day I was thinking about you. So, any day.',
    'You take care of everyone. Let this one take care of you for a minute.',
    'Some things grow slow and that\'s what makes them worth it.',
    'For the teacher who makes little kids feel brave.',
    'Ice school and still the warmest person I know.',
    'From my afternoon to your night. This one\'s for whenever you need it.',
    'I wish I could hand you this one in person. Someday.',
    'You water roses, you water people. Same gift.',
    'A rose for every good morning you\'ve ever sent me.',
    'Maria would put this in her hat. Just saying.',
    'You made it through today. That deserves a flower.',
    'This garden is proof you keep showing up. So do I.',
    'يا رب أيامك كلها ورد'
  ];

  function rng(seed){var r=seed%2147483647||1;return function(){r=(r*16807)%2147483647;return(r-1)/2147483646;};}
  function newPlant(){var used=S.plants.map(function(p){return p.slot});var slot=ORDER.filter(function(o){return used.indexOf(o)<0})[0];
    if(slot===undefined)return null;
    var p={slot:slot,seed:1+Math.floor(Math.random()*2e9),col:SHADES[S.plants.length%SHADES.length],g:1,w:T-1,born:T,wild:[],dead:[],cut:[0,0,0]};
    S.plants.push(p);return p;}

  /* ---------- the days that passed while she was away ---------- */
  var toastMsg=[],fresh=null;
  if(S.last===null){fresh=newPlant();S.visits=1;toastMsg.push('🌱 Your first rose is planted. Water it, and come back tomorrow');}
  else if(T>S.last){
    var days=Math.min(T-S.last,14);
    for(var d=1;d<=days;d++){var di=S.last+d;
      S.plants.forEach(function(p){var r=rng(p.seed+di*7919);
        var watered=p.w>=di-1, blocked=p.wild.length>=2;
        if(watered&&!blocked&&p.g<4)p.g++;
        for(var i=0;i<3;i++)if(p.cut[i]&&di-p.cut[i]>=2)p.cut[i]=0;
        if(p.g>=2){if(r()<.28&&p.wild.length<3)p.wild.push({s:Math.floor(r()*1e9)});
                   if(r()<.3&&p.dead.length<3)p.dead.push({s:Math.floor(r()*1e9)});}
      });}
    S.visits++;fresh=newPlant();
    toastMsg.push(fresh?'🌱 A new rose was planted for you today':'💜 Your garden is full. Every rose here is a day you came back');
  }
  S.last=T;save();

  /* ---------- section ---------- */
  var sec=document.createElement('section');sec.id='garden';
  sec.innerHTML='<div class="sec-head"><span class="kicker">جنينة يُمنى</span><h2>Your rose garden</h2>'+
    '<p>A new rose is planted every day you visit. Water them, trim the wild stems, and pick the ones that bloom. Each one comes with a little something from me.</p></div>'+
    '<div class="g-box"><svg class="g-svg" viewBox="0 0 1000 520" aria-label="Yomna\'s rose garden"></svg><div class="g-tool-follow">💧</div><div class="g-toast"></div>'+
    '<div class="g-note" role="dialog" aria-modal="true"><div class="g-card"><svg class="rose" viewBox="-30 -30 60 60"></svg><p></p><small>— Mathew</small>'+
    '<div class="row"><button class="pick" type="button">Pick it for my vase 🌹</button><button class="keep" type="button">Leave it growing</button></div></div></div></div>'+
    '<div class="g-bar"><button class="g-tool" data-t="water" type="button"><span class="i">💧</span>Water</button>'+
    '<button class="g-tool" data-t="shears" type="button"><span class="i">✂️</span>Trim</button>'+
    '<button class="g-tool on" data-t="hand" type="button"><span class="i">🌹</span>Pick</button>'+
    '<div class="g-hint"></div><div class="g-stats"></div></div>';
  var anchor=document.getElementById('lantern');
  if(anchor)anchor.parentNode.insertBefore(sec,anchor);else(document.querySelector('.wrap')||document.body).appendChild(sec);
  var box=sec.querySelector('.g-box'),svg=sec.querySelector('.g-svg'),follow=sec.querySelector('.g-tool-follow'),
      toastEl=sec.querySelector('.g-toast'),note=sec.querySelector('.g-note'),hint=sec.querySelector('.g-hint'),stats=sec.querySelector('.g-stats');
  var tool='hand';

  /* ---------- svg helpers ---------- */
  function el(tag,attrs,parent){var e=document.createElementNS(NS,tag);for(var k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e;}
  function mix(hex,amt){var n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255,t=amt<0?0:255,a=Math.abs(amt);
    return'rgb('+Math.round(r+(t-r)*a)+','+Math.round(g+(t-g)*a)+','+Math.round(b+(t-b)*a)+')';}
  function roseHead(parent,x,y,r,col,rot){var g=el('g',{transform:'translate('+x+','+y+') rotate('+(rot||0)+')'},parent);
    for(var k=0;k<6;k++){var a=k*60+15;el('ellipse',{cx:0,cy:-r*.42,rx:r*.5,ry:r*.46,fill:mix(col,-.18),transform:'rotate('+a+')'},g);}
    for(k=0;k<5;k++){a=k*72;el('ellipse',{cx:0,cy:-r*.28,rx:r*.42,ry:r*.36,fill:col,transform:'rotate('+a+')'},g);}
    el('circle',{r:r*.42,fill:mix(col,-.12)},g);
    el('path',{d:'M'+(-r*.22)+',0 a'+r*.22+','+r*.22+' 0 1,1 '+r*.3+','+(r*.12)+' a'+r*.14+','+r*.14+' 0 1,1 '+(-r*.2)+','+(-r*.16),fill:'none',stroke:mix(col,-.4),'stroke-width':r*.1,'stroke-linecap':'round'},g);
    el('ellipse',{cx:-r*.25,cy:-r*.45,rx:r*.18,ry:r*.1,fill:mix(col,.45),opacity:.55},g);
    return g;}
  function bud(parent,x,y,r,col,rot){var g=el('g',{transform:'translate('+x+','+y+') rotate('+(rot||0)+')'},parent);
    el('ellipse',{cx:0,cy:-r*.4,rx:r*.36,ry:r*.58,fill:col},g);
    el('path',{d:'M0,0 q-'+r*.6+',-'+r*.2+' -'+r*.45+',-'+r*.75+' M0,0 q'+r*.6+',-'+r*.2+' '+r*.45+',-'+r*.75,stroke:'#3E7A3A','stroke-width':r*.16,fill:'none','stroke-linecap':'round'},g);
    return g;}
  function leaf(parent,x,y,ang,sz,col){el('path',{d:'M0,0 q'+sz*.5+',-'+sz*.45+' '+sz+',0 q-'+sz*.5+','+sz*.45+' -'+sz+',0z',fill:col,transform:'translate('+x+','+y+') rotate('+ang+')'},parent);}

  /* ---------- scene ---------- */
  function scene(){
    var night=root.getAttribute('data-mode')!=='day';
    svg.innerHTML='';
    var defs=el('defs',{},svg);
    var sky=el('linearGradient',{id:'g-sky',x1:0,y1:0,x2:0,y2:1},defs);
    el('stop',{offset:0,'stop-color':night?'#140F3A':'#B9DDFB'},sky);el('stop',{offset:1,'stop-color':night?'#3A2470':'#F3DFF5'},sky);
    var glow=el('radialGradient',{id:'g-glow'},defs);el('stop',{offset:0,'stop-color':'#FFF3C4','stop-opacity':.9},glow);el('stop',{offset:1,'stop-color':'#FFF3C4','stop-opacity':0},glow);
    el('rect',{width:1000,height:520,fill:'url(#g-sky)'},svg);
    if(night){var sr=rng(77);for(var i=0;i<60;i++)el('circle',{cx:sr()*1000,cy:sr()*200,r:.6+sr()*1.3,fill:'#fff',opacity:.3+sr()*.6},svg);
      el('circle',{cx:860,cy:70,r:60,fill:'url(#g-glow)',opacity:.6},svg);el('circle',{cx:860,cy:70,r:26,fill:'#F4EEDC'},svg);el('circle',{cx:872,cy:62,r:24,fill:'#140F3A',opacity:.9},svg);}
    else{el('circle',{cx:860,cy:70,r:80,fill:'url(#g-glow)'},svg);el('circle',{cx:860,cy:70,r:30,fill:'#FFE9A8'},svg);}
    /* far Alexandria: lighthouse + sea line */
    el('rect',{x:0,y:205,width:1000,height:40,fill:night?'#2A1F5C':'#9CC7EA'},svg);
    var lh=el('g',{transform:'translate(70,150)',opacity:night?.85:.6},svg);
    el('path',{d:'M-9,60 L-6,8 L6,8 L9,60z',fill:night?'#4A3E86':'#E9E1F3'},lh);el('rect',{x:-8,y:0,width:16,height:9,fill:night?'#6B5BB0':'#CFC2E6'},lh);
    el('circle',{cx:0,cy:4,r:night?14:6,fill:'url(#g-glow)'},lh);
    /* hedge wall */
    el('path',{d:'M0,250 Q60,215 120,245 T240,240 T360,246 T480,238 T600,247 T720,239 T840,246 T1000,236 V300 H0z',fill:night?'#20306A':'#5FA867'},svg);
    el('rect',{x:0,y:270,width:1000,height:250,fill:night?'#241C55':'#8CC77F'},svg);
    /* beds */
    [[95,300,770,70],[60,402,810,74]].forEach(function(b){
      el('rect',{x:b[0]-8,y:b[1]-6,width:b[2]+16,height:b[3]+14,rx:16,fill:night?'#5D5590':'#D8CFC0'},svg);
      el('rect',{x:b[0],y:b[1],width:b[2],height:b[3],rx:12,fill:night?'#2B1D1A':'#5A3E2C'},svg);});
    /* trellis arch + sign */
    var ar=el('g',{transform:'translate(918,250)'},svg);
    el('path',{d:'M-46,250 V40 Q0,-30 46,40 V250',fill:'none',stroke:night?'#D9D0F5':'#FFFFFF','stroke-width':7},ar);
    for(i=0;i<9;i++){var vy=30+i*24;leaf(ar,(i%2?-50:44),vy,i%2?-30:200,16,night?'#2F6A45':'#3E8C4C');}
    for(i=0;i<5;i++)roseHead(ar,(i%2?-46:46),50+i*44,7,i%2?'#C0304A':'#9B59D0',i*40);
    var sign=el('g',{transform:'translate(0,105)'},ar);
    el('rect',{x:-40,y:-16,width:80,height:32,rx:6,fill:'#F7EBD0',stroke:'#B78B47','stroke-width':2},sign);
    el('text',{y:-1,'text-anchor':'middle','font-family':'Amiri,serif','font-weight':700,'font-size':15,fill:'#6A2C91'},sign).textContent='جنينة يُمنى';
    el('text',{y:12,'text-anchor':'middle','font-family':'Fredoka,sans-serif','font-size':8,fill:'#7A5A30'},sign).textContent="Yomna's garden";
    /* vase on a pedestal */
    var v=el('g',{transform:'translate(918,452)'},svg);vaseG=v;drawVase();
    plantsG=el('g',{},svg);
    if(night){fireG=el('g',{},svg);var fr=rng(5);for(i=0;i<10;i++){var c=el('circle',{cx:80+fr()*800,cy:280+fr()*180,r:2.2,fill:'#FFF6A8',class:'glow-bloom'},fireG);c.style.animationDelay=(fr()*2.4)+'s';}}
    drawPlants();
  }
  var plantsG,vaseG,fireG;
  function drawVase(){vaseG.innerHTML='';
    el('rect',{x:-30,y:30,width:60,height:22,rx:4,fill:'#CFC6E8'},vaseG);
    var picks=S.vase.slice(-9);
    picks.forEach(function(c,i){var a=(i-(picks.length-1)/2)*13,rad=a*Math.PI/180,len=62+(i%3)*8,tx=Math.sin(rad)*len,ty=-Math.cos(rad)*len;
      el('path',{d:'M0,0 Q'+tx*.4+','+ty*.5+' '+tx+','+ty,stroke:'#3E7A3A','stroke-width':2.4,fill:'none'},vaseG);
      roseHead(vaseG,tx,ty,9,c,a*2);});
    el('path',{d:'M-18,30 Q-28,8 -14,-6 L-10,-14 H10 L14,-6 Q28,8 18,30z',fill:'#E9E3F7',stroke:'#B9A9DE','stroke-width':2},vaseG);
    el('path',{d:'M-14,8 Q0,14 14,8',stroke:'#9B59D0','stroke-width':3,fill:'none'},vaseG);
  }

  /* ---------- one rose bush ---------- */
  function tips(p){var r=rng(p.seed),H=[0,20,52,74,84][p.g],out=[];
    var n=p.g>=2?3:1;for(var i=0;i<n;i++){var a=n===1?0:[-.36,.02,.34][i]+(r()-.5)*.12,l=H*(n===1?1:[.82,1,.78][i])*(.92+r()*.16);
      out.push({x:Math.sin(a)*l,y:-Math.cos(a)*l,cx:Math.sin(a)*l*.25+(r()-.5)*8,cy:-l*.55,a:a});}
    return out;}
  function drawPlant(p,idx){
    var sl=SLOTS[p.slot],thirst=T-p.w,droop=thirst>=2;
    var outer=el('g',{transform:'translate('+sl[0]+','+sl[1]+') scale('+sl[2]+')'},plantsG);
    el('ellipse',{cx:0,cy:2,rx:34,ry:8,fill:thirst>=1?'#8A6A48':'#1E120E',opacity:thirst>=1?.9:.8},outer);
    var g=el('g',{class:'sway'+(droop?' thirsty':'')+(p===fresh?' newbie':'')},outer);g.style.animationDelay=(-(p.seed%60)/10)+'s';
    var tp=tips(p),r=rng(p.seed+3),leafCol=droop?'#7C8A3A':'#3E8C4C';
    if(p.g===0)el('circle',{cx:0,cy:-3,r:4,fill:'#6B4A2E'},g);
    tp.forEach(function(t,i){var tx=t.x+(droop?t.x*.3+(t.x>=0?10:-10):0),ty=t.y*(droop?.78:1);
      el('path',{d:'M0,0 Q'+t.cx+','+t.cy+' '+tx+','+ty,stroke:'#2F6A35','stroke-width':p.g>=2?3.4:2.4,fill:'none','stroke-linecap':'round'},g);
      for(var k=1;k<=(p.g>=2?2:1);k++){var u=k===1?.4:.68,lx=t.cx*2*u*(1-u)+tx*u*u,ly=t.cy*2*u*(1-u)+ty*u*u;
        leaf(g,lx,ly,(k+i)%2?-25+(droop?40:0):205-(droop?40:0),p.g>=2?16:10,leafCol);}
      var rot=t.a*57+(droop?(t.x>=0?55:-55):0);
      if(p.g===3||(p.g===4&&p.cut[i]))bud(g,tx,ty,p.g===4?7:10,p.col,rot);
      else if(p.g===4){var hg=el('g',{class:'tap','data-k':'bloom','data-p':idx,'data-j':i},g);
        el('circle',{cx:tx,cy:ty,r:24,fill:'url(#g-glow)',class:'glow-bloom',opacity:.3},hg);
        roseHead(hg,tx,ty,16,p.col,rot);el('circle',{cx:tx,cy:ty,r:20,fill:'transparent'},hg);}
    });
    /* dead leaves */
    p.dead.forEach(function(d,j){var rr=rng(d.s),t=tp[Math.floor(rr()*tp.length)],u=.3+rr()*.5,
      lx=t.cx*2*u*(1-u)+t.x*u*u,ly=t.cy*2*u*(1-u)+t.y*u*u,dg=el('g',{class:'tap','data-k':'dead','data-p':idx,'data-j':j},g);
      leaf(dg,lx,ly,rr()<.5?20:160,13,'#8B5A2B');el('path',{d:'M'+lx+','+ly+' l'+(rr()*6-3)+',4',stroke:'#5A3A1A','stroke-width':1.2},dg);
      el('circle',{cx:lx+5,cy:ly,r:14,fill:'transparent'},dg);});
    /* wild stems */
    p.wild.forEach(function(w,j){var rr=rng(w.s),side=rr()<.5?-1:1,a=side*(.75+rr()*.5),l=(p.g>=3?62:42)+rr()*22,
      pts=[[side*4,-2]],x=side*4,y=-2;for(var k=1;k<=4;k++){x+=Math.sin(a)*l/4+(rr()-.5)*10;y+=-Math.cos(a)*l/4+(rr()-.5)*6;pts.push([x,y]);}
      var d='M'+pts.map(function(q){return q[0].toFixed(1)+','+q[1].toFixed(1)}).join(' L');
      var wg=el('g',{class:'tap','data-k':'wild','data-p':idx,'data-j':j},g);
      el('path',{d:d,stroke:'#6E5A2C','stroke-width':2.6,fill:'none','stroke-linejoin':'round','stroke-linecap':'round'},wg);
      for(k=1;k<4;k++){var q=pts[k];el('path',{d:'M'+q[0]+','+q[1]+' l'+(side*-5)+',-3 l'+(side*1)+',4z',fill:'#5A4620'},wg);}
      leaf(wg,pts[4][0],pts[4][1],side>0?-10:190,9,'#6F7A30');
      el('path',{d:d,class:'hit'},wg);});
    /* water target */
    el('rect',{x:-40,y:-100,width:80,height:110,fill:'transparent','data-k':'plant','data-p':idx,style:'pointer-events:'+(tool==='water'?'all':'none')},outer);
    if(thirst>=1&&tool==='water')el('text',{x:0,y:-(tp.length?Math.max(30,-Math.min.apply(null,tp.map(function(t){return t.y}))+18):24),'text-anchor':'middle','font-size':18},outer).textContent='💧';
    p._g=outer;
  }
  function drawPlants(){plantsG.innerHTML='';
    S.plants.slice().sort(function(a,b){return SLOTS[a.slot][1]-SLOTS[b.slot][1]}).forEach(function(p){drawPlant(p,S.plants.indexOf(p));});
    status();}

  function status(){var thirsty=0,mess=0,blooms=0,blocked=0;S.plants.forEach(function(p){if(T-p.w>=1)thirsty++;mess+=p.wild.length+p.dead.length;if(p.wild.length>=2)blocked++;
      if(p.g===4)p.cut.forEach(function(c,i){if(!c&&i<3)blooms++;});});
    hint.textContent=thirsty?(thirsty===1?'One rose is thirsty 💧':thirsty+' roses are thirsty 💧 (drag the can across them)'):
      blocked?'Wild stems are stopping a rose from growing ✂️':mess?'A few wild stems and dead leaves to trim ✂️':
      blooms?'Tap a rose to see what it says 🌹':'All cared for. Come back tomorrow and see what grew 💜';
    stats.textContent=S.plants.length+' rose'+(S.plants.length===1?'':'s')+' planted · '+S.visits+' day'+(S.visits===1?'':'s')+' visited · '+S.trims+' trims · '+S.picked+' picked';}

  var tt=0;function toast(m){toastEl.textContent=m;toastEl.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){toastEl.classList.remove('on')},3400);}

  /* ---------- tools ---------- */
  var ICON={water:'💧',shears:'✂️',hand:'🌹'};
  sec.querySelectorAll('.g-tool').forEach(function(b){b.onclick=function(){tool=b.dataset.t;
    sec.querySelectorAll('.g-tool').forEach(function(x){x.classList.toggle('on',x===b)});
    box.className='g-box tool-'+tool;follow.textContent=tool==='water'?'🚿':ICON[tool];drawPlants();};});
  box.addEventListener('pointermove',function(e){var b=box.getBoundingClientRect();follow.style.left=(e.clientX-b.left)+'px';follow.style.top=(e.clientY-b.top)+'px';
    if(pouring)waterAt(e.clientX,e.clientY);});
  var pouring=false;
  box.addEventListener('pointerdown',function(e){if(tool!=='water')return;pouring=true;try{box.setPointerCapture(e.pointerId)}catch(_){}waterAt(e.clientX,e.clientY);});
  addEventListener('pointerup',function(){pouring=false;});
  function waterAt(x,y){var t=document.elementFromPoint(x,y);if(!t||t.getAttribute('data-k')!=='plant')return;var p=S.plants[+t.getAttribute('data-p')];
    if(!p||p.w===T)return;p.w=T;save();
    var sl=SLOTS[p.slot],dg=el('g',{},svg);for(var i=0;i<7;i++){var c=el('circle',{cx:sl[0]-22+i*7,cy:sl[1]-90-(i%3)*10,r:2.6,fill:'#9FD0F7',class:'drop'},dg);c.style.animationDelay=(i*.05)+'s';}
    setTimeout(function(){dg.remove()},900);
    drawPlants();if(S.plants.every(function(q){return q.w===T}))toast('💧 Every rose has had a drink. They love you for it');}

  svg.addEventListener('click',function(e){var t=e.target.closest('[data-k]');if(!t)return;var k=t.getAttribute('data-k'),p=S.plants[+t.getAttribute('data-p')],j=+t.getAttribute('data-j');if(!p)return;
    if(k==='wild'||k==='dead'){if(tool!=='shears'){toast('✂️ Grab the shears to trim that');return;}
      t.classList.add('fall');S.trims++;(k==='wild'?p.wild:p.dead).splice(j,1);save();
      setTimeout(function(){drawPlants();if(!S.plants.some(function(q){return q.wild.length||q.dead.length}))toast('✂️ All tidy. You\'re a natural gardener');},850);return;}
    if(k==='bloom'){if(tool==='shears'){toast('🌹 Use Pick for the roses, the shears are for the wild stems');return;}
      if(tool==='water'){return;}
      openNote(p,j);}
  });

  var cur=null;
  function openNote(p,j){cur={p:p,j:j};var rs=note.querySelector('.rose');rs.innerHTML='';roseHead(rs,0,2,22,p.col,0);
    note.querySelector('p').textContent=NOTES[S.noteI%NOTES.length];note.classList.add('on');}
  function closeNote(){note.classList.remove('on');cur=null;}
  note.querySelector('.keep').onclick=function(){S.noteI++;save();closeNote();};
  note.querySelector('.pick').onclick=function(){if(!cur)return;cur.p.cut[cur.j]=T;S.picked++;S.noteI++;S.vase.push(cur.p.col);if(S.vase.length>30)S.vase.shift();save();
    closeNote();drawVase();drawPlants();toast('🌹 Into your vase. It\'ll grow back in two days');};
  note.addEventListener('click',function(e){if(e.target===note)closeNote();});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&cur)closeNote();});

  /* ---------- start ---------- */
  scene();
  new MutationObserver(function(){scene();}).observe(root,{attributes:true,attributeFilter:['data-mode']});
  /* winter: Alexandria rain waters the garden for her */
  setTimeout(function(){
    if(root.classList.contains('winter-on')&&((T*2654435761)>>>0)%3===0&&S.plants.some(function(p){return p.w<T})){S.plants.forEach(function(p){p.w=T});save();drawPlants();toastMsg.push('☔ The Alexandria rain watered your roses today');}
    var shown=false;new IntersectionObserver(function(en,o){if(en[0].isIntersecting&&!shown){shown=true;o.disconnect();
      toastMsg.forEach(function(m,i){setTimeout(function(){toast(m)},400+i*3800);});}},{threshold:.4}).observe(box);
  },300);
})();

/* Visit ping for Mathew: at most once an hour, a short garden summary to his ntfy topic.
   Skipped on localhost so his own testing doesn't count (add ?ping=test to try it). */
(function(){
  var TOPIC='yg-fc3a5531c3deaf1185',q=new URLSearchParams(location.search),local=/^(localhost|127\.)/.test(location.hostname);
  if(local&&q.get('ping')!=='test')return;
  try{var last=+localStorage.getItem('yomna-gp')||0;if(Date.now()-last<36e5&&q.get('ping')!=='test')return;localStorage.setItem('yomna-gp',Date.now());
    var S=JSON.parse(localStorage.getItem('yomna-garden'))||{plants:[]},bloom=0,thirsty=0,wild=0;
    S.plants.forEach(function(p){if(p.g===4)bloom++;if(S.last-p.w>=1)thirsty++;wild+=p.wild.length;});
    var hhmm=new Intl.DateTimeFormat('en-US',{timeZone:'Africa/Cairo',hour:'numeric',minute:'2-digit'}).format(new Date());
    var msg='Visit #'+(S.visits||1)+' at '+hhmm+' her time\n'+S.plants.length+' roses ('+bloom+' blooming), '+(S.trims||0)+' trims, '+(S.picked||0)+' picked'+(thirsty?', '+thirsty+' thirsty':'')+(wild?', '+wild+' wild stems':'');
    fetch('https://ntfy.sh/'+TOPIC,{method:'POST',body:msg,keepalive:true,headers:{'Title':'Yomna is in her garden','Tags':'rose'}}).catch(function(){});
  }catch(e){}
})();
