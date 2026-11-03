// © 2026 Mathew. Arabic from Abdurrahman: pick a tape, it goes in the deck, press play.
(function(){
  var sec=document.getElementById('arabic'); if(!sec||!window.AR_PHRASES||!window.ArDeck) return;
  var shelf=sec.querySelector('.ar-shelf'), card=sec.querySelector('.ar-card'), mach=sec.querySelector('.ar-deck');
  var deck=ArDeck(mach);
  var KEY='yomna-ar', st={};
  try{st=JSON.parse(localStorage.getItem(KEY))||{};}catch(e){}
  st.r=st.r||{}; st.seen=st.seen||[];
  function save(){try{localStorage.setItem(KEY,JSON.stringify(st));}catch(e){}}
  var RATES=[['perfect','💯','perfect'],['cute','🥹','so cute'],['again','😂','try again']];
  var audio=new Audio(), an=null, cur=null, mode='stop', wind=0, busy=false;
  audio.preload='auto';

  fetch('ar/voice/manifest.json',{cache:'no-store'}).then(function(r){return r.json();}).then(function(have){
    var prev=/[?&]arpreview=1/.test(location.search);
    var list=AR_PHRASES.filter(function(p){return prev||have.indexOf(p.id)>=0;});
    if(!list.length) return;
    sec.hidden=false;
    list.forEach(function(p){
      var b=document.createElement('button'); b.type='button'; b.className='ar-tape';
      b.setAttribute('aria-label','Put in the tape: '+p.label);
      b.innerHTML=arCassetteSVG(p.color,p.label)+'<span class="ar-stamp"></span>';
      if(st.seen.indexOf(p.id)<0) b.classList.add('new');
      stamp(b,st.r[p.id]); b.onclick=function(){pick(p,b);}; p.btn=b;
      shelf.appendChild(b);
    });
  }).catch(function(){});

  function stamp(b,r){var s=b.querySelector('.ar-stamp'),m=RATES.filter(function(x){return x[0]===r;})[0];s.textContent=m?m[1]:'';s.classList.toggle('on',!!m);}

  function pick(p,b){
    if(busy) return; busy=true;
    if(cur&&cur.p===p){busy=false;rewindThenPlay();return;}
    stop(true);
    deck.eject(function(r){
      var go=function(){
        cur={p:p};
        if(st.seen.indexOf(p.id)<0){st.seen.push(p.id);save();b.classList.remove('new');}
        audio.src='ar/voice/'+p.id+'.mp3?t='+Date.now(); audio.load();
        mach.scrollIntoView({behavior:'smooth',block:'center'});
        flyIn(p,b,function(){busy=false;showCard(p);setTimeout(play,250);});
      };
      if(cur){var old=cur.p;flyBack(old,r,function(){});setTimeout(go,250);}else go();
    });
  }

  // the cassette leaves the shelf, arcs over to the deck, and drops into the door (© 2026 Mathew)
  var RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
  function ghost(p,r){var g=document.createElement('div');g.className='ar-fly';g.innerHTML=arCassetteSVG(p.color,p.label);
    g.style.cssText='left:0;top:0;width:'+r.width+'px;transform:translate('+r.left+'px,'+r.top+'px)';document.body.appendChild(g);return g;}
  function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;}
  function fly(g,from,toFn,dur,lift,spin,done){
    var t0=performance.now();
    (function step(now){var t=Math.min(1,(now-t0)/dur),e=ease(t),to=toFn();
      var x=from.left+(to.left-from.left)*e, y=from.top+(to.top-from.top)*e-Math.sin(Math.PI*t)*lift, w=from.width+(to.width-from.width)*e;
      g.style.width=w+'px';g.style.transform='translate('+x+'px,'+y+'px) rotate('+(Math.sin(Math.PI*t)*spin)+'deg)';
      if(t<1)requestAnimationFrame(step);else done();})(t0);
  }
  function flyIn(p,b,done){
    var from=b.getBoundingClientRect();
    if(RM){b.classList.add('out');deck.insert(p.color,p.label,done);return;}
    b.classList.add('lift');
    setTimeout(function(){
      b.classList.remove('lift');b.classList.add('out');
      var g=ghost(p,from);
      deck.openDoor();deck.clack();
      fly(g,from,function(){var r=deck.loadRect();return {left:r.left,top:r.top-r.height*1.2,width:r.width};},1100,140,-14,function(){
        deck.insert(p.color,p.label,done);
        setTimeout(function(){g.remove();},60);
      });
    },220);
  }
  function flyBack(p,r,done){
    var b=p.btn;
    if(RM||!r){b.classList.remove('out');done();return;}
    var g=ghost(p,r);
    fly(g,r,function(){return b.getBoundingClientRect();},900,90,10,function(){g.remove();b.classList.remove('out');b.classList.add('land');setTimeout(function(){b.classList.remove('land');},400);done();});
  }

  function graph(){
    if(an) return; var c=deck.ctx(); if(!c) return;
    try{an=c.createAnalyser();an.fftSize=256;c.createMediaElementSource(audio).connect(an);an.connect(c.destination);}catch(e){an=null;}
  }
  function play(){
    if(!cur) return; graph(); deck.ctx();
    if(audio.ended||audio.currentTime>=audio.duration-.05) audio.currentTime=0;
    mode='play'; deck.down(['play']); deck.hiss(true); mach.classList.add('playing');
    audio.play().catch(function(){stop();});
  }
  function stop(silent){
    audio.pause(); mode='stop'; deck.down([]); deck.speed(0); deck.hiss(false); deck.level(0,0); mach.classList.remove('playing');
  }
  function windTo(target,dir,done){
    stop(); mode='wind'; deck.down([dir<0?'rew':'ff']); deck.whir(.8);
    var from=audio.duration?audio.currentTime/audio.duration:0, t0=performance.now();
    deck.speed(dir*7);
    (function step(now){var f=Math.min(1,(now-t0)/800);var v=from+(target-from)*f;deck.progress(v);deck.counter(v*(audio.duration||1)*7);lightWords(v);
      if(f<1&&mode==='wind') requestAnimationFrame(step);
      else{deck.speed(0);deck.down([]);mode='stop';if(audio.duration)audio.currentTime=Math.min(audio.duration-.01,target*audio.duration);done&&done();}})(t0);
  }
  function rewindThenPlay(){windTo(0,-1,play);}

  deck.on('play',function(){if(!cur){hint('pick a tape first ♡');return;}if(mode!=='play')play();})
      .on('pause',function(){if(mode==='play'){audio.pause();mode='paused';deck.down(['play','pause']);deck.hiss(false);mach.classList.remove('playing');}
                              else if(mode==='paused'){mode='play';deck.down(['play']);deck.hiss(true);mach.classList.add('playing');audio.play();}})
      .on('stop',function(){if(mode==='play'||mode==='paused'){stop();return;}
                             if(cur&&!busy){busy=true;var c=cur;deck.eject(function(r){flyBack(c.p,r,function(){});cur=null;busy=false;card.classList.remove('on');deck.progress(0);deck.counter(0);});}})
      .on('rew',function(){if(cur)windTo(0,-1);})
      .on('ff',function(){if(cur)windTo(1,1);})
      .on('rec',function(b){b.classList.remove('locked');void b.offsetWidth;b.classList.add('locked');hint('only Abdurrahman records on this one 😤',b);});

  function hint(t,b){b=b||mach.querySelector('.k-play');var n=document.createElement('span');n.className='note';n.textContent=t;b.appendChild(n);setTimeout(function(){n.remove();},2400);}

  function showCard(p){
    card.innerHTML='<div class="a"'+(p.ar.length>60?' style="font-size:clamp(1.2rem,2.6vw,1.7rem);line-height:1.9"':'')+'>'+p.ar.split(' ').map(function(w){return '<span>'+w+'</span>';}).join(' ')+'</div><div class="t">'+p.tr+'</div><div class="e">'+p.en+'</div>'+
      '<div class="ar-rate">'+RATES.map(function(r){return '<button type="button" data-r="'+r[0]+'"'+(st.r[p.id]===r[0]?' class="sel"':'')+'>'+r[1]+' '+r[2]+'</button>';}).join('')+'</div>';
    card.classList.add('on');
    card.querySelectorAll('.ar-rate button').forEach(function(b){b.onclick=function(){
      st.r[p.id]=b.dataset.r; save(); stamp(p.btn,b.dataset.r);
      card.querySelectorAll('.ar-rate button').forEach(function(x){x.classList.toggle('sel',x===b);});
      try{window.snd&&snd('chime');}catch(e){}
    };});
  }
  function lightWords(f){var s=card.querySelectorAll('.a span'),n=Math.ceil(f*s.length*1.05);s.forEach(function(x,i){x.classList.toggle('lit',i<n);});}

  var data=new Uint8Array(128), fdata=new Uint8Array(128);
  (function loop(){
    if(mode==='play'&&cur){
      var d=audio.duration||1,f=audio.currentTime/d;
      deck.speed(1); deck.progress(f); deck.counter(audio.currentTime*7); lightWords(f);
      if(an){an.getByteTimeDomainData(data);var pk=0;for(var i=0;i<data.length;i++)pk=Math.max(pk,Math.abs(data[i]-128));var v=Math.min(1,pk/70);deck.level(v,v*(.85+Math.random()*.15));
        an.getByteFrequencyData(fdata);var sp=[];for(var j=0;j<16;j++){var bin=Math.floor(Math.pow(j/16,1.6)*60)+1;sp.push(Math.min(1,fdata[bin]/210));}deck.spectrum(sp);}
      if(audio.ended){stop();deck.progress(1);lightWords(1);}
    }
    requestAnimationFrame(loop);
  })();
})();
