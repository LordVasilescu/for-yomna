// © 2026 Mathew. ABDURRAHMAN ST-26: an 80s purple boombox. Door, winding reels, piano keys, VU needles,
// LED spectrum, graphic EQ, FM dial, woofers that move with the voice, hiss + clack + whir.
(function(){
function cassetteSVG(color,label){
  return '<svg class="ar-cas" viewBox="0 0 200 128" aria-hidden="true"><defs>'+
  '<clipPath id="arwin"><rect x="44" y="58" width="112" height="34" rx="17"/></clipPath>'+
  '<linearGradient id="arsh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>'+
  '<rect x="2" y="2" width="196" height="124" rx="9" fill="'+color+'" stroke="rgba(0,0,0,.4)" stroke-width="2"/>'+
  '<rect x="2" y="2" width="196" height="124" rx="9" fill="url(#arsh)"/>'+
  '<rect x="12" y="10" width="176" height="74" rx="5" fill="#FFF6DF"/>'+
  '<rect x="12" y="10" width="176" height="11" rx="5" fill="#1A1036"/>'+
  '<text x="20" y="18.5" font-family="Fredoka,sans-serif" font-size="7" font-weight="700" fill="#FF5FD2" letter-spacing="1.2">ABDU·TAPE</text>'+
  '<text x="180" y="18.5" text-anchor="end" font-family="Fredoka,sans-serif" font-size="7" font-weight="700" fill="#5FF6FF" letter-spacing="1">HIGH BIAS · 90</text>'+
  '<rect x="12" y="44" width="176" height="3" fill="#FF3D8B"/><rect x="12" y="47" width="176" height="3" fill="#FF9A3D"/><rect x="12" y="50" width="176" height="3" fill="#FFE04A"/><rect x="12" y="53" width="176" height="3" fill="#B65CFF"/>'+
  '<text x="100" y="39" text-anchor="middle" font-family="Caveat,cursive" font-size="19" fill="#4A3728">'+label+'</text>'+
  '<circle cx="22" cy="31" r="7" fill="#B0283F"/><text x="22" y="34.5" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="10" font-weight="700" fill="#fff">A</text>'+
  '<rect x="38" y="54" width="124" height="42" rx="21" fill="#140C2C" stroke="rgba(255,255,255,.25)"/>'+
  '<g clip-path="url(#arwin)"><rect x="44" y="58" width="112" height="34" fill="#1B1236"/>'+
  '<g class="pack l"><circle cx="70" cy="75" r="16" fill="#7A5236" stroke="#5A3A22"/></g><g class="pack r"><circle cx="130" cy="75" r="16" fill="#7A5236" stroke="#5A3A22"/></g>'+
  hub('l',70)+hub('r',130)+
  '<rect x="44" y="58" width="112" height="14" fill="rgba(255,255,255,.1)"/></g>'+
  '<rect x="92" y="66" width="16" height="18" rx="2" fill="none" stroke="rgba(255,255,255,.35)"/>'+
  '<path d="M44 100 L56 124 H144 L156 100 Z" fill="rgba(0,0,0,.3)"/>'+
  '<circle cx="66" cy="116" r="3" fill="#140C2C"/><circle cx="134" cy="116" r="3" fill="#140C2C"/><rect x="92" y="111" width="16" height="8" rx="2" fill="#140C2C"/>'+
  [[8,8],[192,8],[8,120],[192,120],[100,104]].map(function(s){return '<circle cx="'+s[0]+'" cy="'+s[1]+'" r="2.6" fill="#CFC8E6" stroke="rgba(0,0,0,.4)"/><path d="M'+(s[0]-1.6)+' '+s[1]+'h3.2" stroke="#555" stroke-width=".8"/>';}).join('')+
  '</svg>';
  function hub(s,x){return '<g class="hub '+s+'" transform="translate('+x+' 75)"><circle r="9" fill="#F1EAFB"/><circle r="6.5" fill="none" stroke="#C9BFE6"/>'+
    '<path d="M0-9V-4.5M7.8-4.5L3.9-2.2M7.8 4.5L3.9 2.2M0 9V4.5M-7.8 4.5L-3.9 2.2M-7.8-4.5L-3.9-2.2" stroke="#140C2C" stroke-width="2.2"/><circle r="3" fill="#140C2C"/></g>';}
}
window.arCassetteSVG=cassetteSVG;

function meter(name){
  var t=[-40,-28,-16,-4,8,20,32].map(function(a,i){var r=a*Math.PI/180,big=i%2===0;
    return '<line x1="'+(50+Math.sin(r)*(big?37:40))+'" y1="'+(54-Math.cos(r)*(big?37:40))+'" x2="'+(50+Math.sin(r)*45)+'" y2="'+(54-Math.cos(r)*45)+'" stroke="'+(a>14?'#D0233F':'#3A2440')+'" stroke-width="'+(big?1.4:1)+'"/>';}).join('');
  var n=['-20','-10','-5','0','+3'].map(function(l,i){var a=[-40,-22,-4,14,32][i]*Math.PI/180;return '<text x="'+(50+Math.sin(a)*31)+'" y="'+(56-Math.cos(a)*31)+'" text-anchor="middle" font-size="5.5" font-family="Fredoka,sans-serif" fill="'+(i>2?'#D0233F':'#3A2440')+'">'+l+'</text>';}).join('');
  return '<div class="ar-vu"><svg viewBox="0 0 100 62"><path d="M14 46 A45 45 0 0 1 86 46" fill="none" stroke="#3A2440" stroke-width="1"/>'+
  '<path d="M66 13 A45 45 0 0 1 86 46" fill="none" stroke="#D0233F" stroke-width="3.5"/>'+t+n+
  '<text x="50" y="44" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="8" font-weight="700" fill="#3A2440">VU</text>'+
  '<text x="8" y="59" font-family="Fredoka,sans-serif" font-size="6" font-weight="700" fill="#7E5BD0">'+name+'</text>'+
  '<line class="needle" x1="50" y1="58" x2="50" y2="10" stroke="#140C2C" stroke-width="1.2" stroke-linecap="round"/><circle cx="50" cy="58" r="5" fill="#140C2C"/><circle cx="50" cy="58" r="1.6" fill="#B8B0D6"/></svg></div>';
}
function speaker(side){
  return '<div class="ar-spkcol '+side+'"><div class="ar-tw"><i></i></div><div class="ar-woof"><span class="ar-screw s1"></span><span class="ar-screw s2"></span><span class="ar-screw s3"></span><span class="ar-screw s4"></span>'+
    '<div class="ar-sur"><div class="ar-cone"><div class="ar-cap"></div></div></div></div><span class="ar-spklbl">SUPER WOOFER</span></div>';
}

window.ArDeck=function(root,opts){
  opts=opts||{};
  root.classList.add('ar-machine');
  var bands=['60','250','1K','4K','12K'];
  root.innerHTML=
   '<div class="ar-handle" aria-hidden="true"><i></i></div><div class="ar-ant" aria-hidden="true"><i></i></div>'+
   '<div class="ar-top">'+
     '<div class="ar-logo"><span class="ar-brand">ABDURRAHMAN</span><span class="ar-model">ST-26 <b>STEREO</b></span></div>'+
     '<div class="ar-spec" aria-hidden="true">'+Array(17).join('x').split('').map(function(){return '<span class="ar-col">'+Array(9).join('<i></i>')+'</span>';}).join('')+'</div>'+
     '<div class="ar-badges"><span>AUTO REVERSE</span><span>HI-FI ♡</span><span>NR</span></div>'+
   '</div>'+
   '<div class="ar-stripe" aria-hidden="true"><i></i><i></i><i></i><i></i><span>SUPER BASS SOUND SYSTEM</span></div>'+
   '<div class="ar-mid">'+speaker('l')+
     '<div class="ar-center">'+
       '<div class="ar-dial" aria-hidden="true"><div class="ar-scale"><span>88</span><span>92</span><span>96</span><span>100</span><span>104</span><span>108</span></div><i class="ar-dn"></i><b>FM 88.8 · RADIO YOMNA</b></div>'+
       '<div class="ar-bay"><div class="ar-well"><div class="ar-load"></div><div class="ar-heads"><i></i><b></b><i></i></div></div><div class="ar-door"><span class="ar-glass"></span><span class="ar-dlbl">⏏ PUSH EJECT</span><span class="ar-dtag">DECK A</span></div></div>'+
       '<div class="ar-meters">'+meter('L')+
         '<div class="ar-mini"><div class="ar-ctr"><span class="ar-digits"><b>0</b><b>0</b><b>0</b></span><span class="ar-cl">TAPE COUNTER</span></div>'+
         '<div class="ar-leds"><span><i class="ar-led rec"></i>REC</span><span><i class="ar-led pwr on"></i>POWER</span><span><i class="ar-led cro on"></i>CrO₂</span></div></div>'+
         meter('R')+'</div>'+
       '<div class="ar-eq"><span class="ar-eqt">GRAPHIC EQUALIZER</span>'+bands.map(function(b,i){return '<label class="ar-band"><input type="range" min="-12" max="12" value="'+[6,2,-2,3,5][i]+'" aria-label="EQ '+b+'Hz"><small>'+b+'</small></label>';}).join('')+
         '<span class="ar-sw"><button type="button" class="ar-tog on" aria-label="Bass boost">BASS<br>BOOST</button><button type="button" class="ar-tog" aria-label="Sparkle mode">✦<br>SPARKLE</button></span></div>'+
     '</div>'+speaker('r')+
   '</div>'+
   '<div class="ar-keys">'+
     [['rec','<i class="dot"></i><br>REC'],['play','▶<br>PLAY'],['rew','◀◀<br>REW'],['ff','▶▶<br>F.FWD'],['stop','■ ⏏<br>STOP/EJ'],['pause','❚❚<br>PAUSE']]
       .map(function(k){return '<button type="button" class="ar-key k-'+k[0]+'" data-k="'+k[0]+'"><span>'+k[1]+'</span></button>';}).join('')+
   '</div>';
  var load=root.querySelector('.ar-load'), door=root.querySelector('.ar-door'), needles=root.querySelectorAll('.needle'),
      digits=root.querySelectorAll('.ar-digits b'), recLed=root.querySelector('.ar-led.rec'),
      cols=[].slice.call(root.querySelectorAll('.ar-col')), cones=root.querySelectorAll('.ar-cone'), dn=root.querySelector('.ar-dn');
  var api={handlers:{},on:function(k,fn){this.handlers[k]=fn;return this;}};
  root.querySelectorAll('.ar-key').forEach(function(b){b.onclick=function(){clack();var f=api.handlers[b.dataset.k];if(f)f(b);};});
  root.querySelectorAll('.ar-tog').forEach(function(b){b.onclick=function(){clack();b.classList.toggle('on');if(b.textContent.indexOf('SPARKLE')>=0)root.classList.toggle('sparkle',b.classList.contains('on'));};});
  root.querySelectorAll('.ar-band input').forEach(function(r){r.oninput=function(){tick2();};});

  var ac=null, hissG=null;
  function ctx(){if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}}if(ac&&ac.state==='suspended')ac.resume();return ac;}
  function noiseBuf(sec){var c=ctx(),b=c.createBuffer(1,c.sampleRate*sec,c.sampleRate),d=b.getChannelData(0),l=0;for(var i=0;i<d.length;i++){var w=Math.random()*2-1;l=(l+0.02*w)/1.02;d[i]=l*3.5;}return b;}
  function clack(){var c=ctx();if(!c)return;var s=c.createBufferSource();s.buffer=noiseBuf(.06);var f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=1800;f.Q.value=.8;
    var g=c.createGain();g.gain.setValueAtTime(.9,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.06);s.connect(f);f.connect(g);g.connect(c.destination);s.start();
    var o=c.createOscillator(),g2=c.createGain();o.frequency.value=120;g2.gain.setValueAtTime(.25,c.currentTime);g2.gain.exponentialRampToValueAtTime(.001,c.currentTime+.08);o.connect(g2);g2.connect(c.destination);o.start();o.stop(c.currentTime+.09);}
  var lastTick=0;
  function tick2(){var c=ctx();if(!c||c.currentTime-lastTick<.04)return;lastTick=c.currentTime;var s=c.createBufferSource();s.buffer=noiseBuf(.015);var g=c.createGain();g.gain.value=.25;s.connect(g);g.connect(c.destination);s.start();}
  api.clack=clack; api.ctx=ctx;
  api.hiss=function(on){var c=ctx();if(!c)return;if(!hissG){var s=c.createBufferSource();s.buffer=noiseBuf(2);s.loop=true;var f=c.createBiquadFilter();f.type='highpass';f.frequency.value=3000;
      hissG=c.createGain();hissG.gain.value=0;s.connect(f);f.connect(hissG);hissG.connect(c.destination);s.start();}
    hissG.gain.setTargetAtTime(on?.012:0,c.currentTime,.05);};
  api.whir=function(sec){var c=ctx();if(!c)return;var o=c.createOscillator(),g=c.createGain();o.type='sawtooth';o.frequency.setValueAtTime(90,c.currentTime);o.frequency.linearRampToValueAtTime(260,c.currentTime+sec*.4);o.frequency.linearRampToValueAtTime(120,c.currentTime+sec);
    var f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=700;g.gain.setValueAtTime(.0001,c.currentTime);g.gain.linearRampToValueAtTime(.05,c.currentTime+.1);g.gain.linearRampToValueAtTime(.0001,c.currentTime+sec);
    o.connect(f);f.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+sec+.05);};

  api.down=function(keys){root.querySelectorAll('.ar-key').forEach(function(b){b.classList.toggle('down',keys.indexOf(b.dataset.k)>=0);});
    root.classList.toggle('on-air',keys.length>0&&keys.indexOf('pause')<0);};
  api.rec=function(on){recLed.classList.toggle('on',on);};

  var cas=null, packs, hubs, ang=[0,0], prog=0, speed=0, last=performance.now(), lv=[0,0], nv=[0,0], spec=null, sv=cols.map(function(){return 0;});
  api.insert=function(color,label,done){
    door.classList.add('open');
    setTimeout(function(){load.innerHTML=cassetteSVG(color,label);cas=load.firstChild;packs=cas.querySelectorAll('.pack circle');hubs=cas.querySelectorAll('.hub');
      requestAnimationFrame(function(){requestAnimationFrame(function(){cas&&cas.classList.add('in');});});api.progress(0);
      setTimeout(function(){door.classList.remove('open');clack();api.thunk();setTimeout(function(){done&&done();},380);},560);},380);
  };
  api.eject=function(done){
    if(!cas){done&&done();return;}
    speed=0;door.classList.add('open');clack();
    setTimeout(function(){cas.classList.remove('in');cas.classList.add('pop');},180);
    setTimeout(function(){var r=cas.getBoundingClientRect();load.innerHTML='';cas=null;door.classList.remove('open');done&&done(r);},560);
  };
  api.hasTape=function(){return !!cas;};
  api.openDoor=function(){door.classList.add('open');};
  api.loadRect=function(){return load.getBoundingClientRect();};
  api.thunk=function(){var b=root.querySelector('.ar-bay');if(b&&b.animate)b.animate([{transform:'none'},{transform:'scale(.985,.97)'},{transform:'none'}],{duration:260,easing:'ease-out'});};
  api.casEl=function(){return cas;};
  api.progress=function(f){prog=Math.max(0,Math.min(1,f));};
  api.speed=function(s){speed=s;};
  api.level=function(l,r){lv[0]=l;lv[1]=r==null?l:r;};
  api.spectrum=function(arr){spec=arr;};
  api.counter=function(n){var s=('000'+(Math.floor(n)%1000)).slice(-3);digits.forEach(function(d,i){d.textContent=s[i];});};
  (function tick(now){
    var dt=Math.min(.05,(now-last)/1000);last=now;
    if(cas){
      var rL=10+20*Math.sqrt(1-prog), rR=10+20*Math.sqrt(prog);
      packs[0].setAttribute('r',rL);packs[1].setAttribute('r',rR);
      ang[0]-=speed*dt*1400/rL; ang[1]-=speed*dt*1400/rR;
      hubs[0].setAttribute('transform','translate(70 75) rotate('+ang[0]+')');hubs[1].setAttribute('transform','translate(130 75) rotate('+ang[1]+')');
    }
    for(var i=0;i<2;i++){nv[i]+=(lv[i]-nv[i])*(lv[i]>nv[i]?.5:.12);needles[i].setAttribute('transform','rotate('+(-46+nv[i]*88)+' 50 58)');}
    var avg=(nv[0]+nv[1])/2; root.style.setProperty('--lv',avg.toFixed(3));
    cones.forEach(function(c){c.style.transform='scale('+(1+avg*.06)+')';});
    dn.style.left=(4+prog*88)+'%';
    cols.forEach(function(c,j){
      var target=spec?(spec[Math.floor(j/cols.length*spec.length)]||0):0;
      sv[j]=target>sv[j]?target:sv[j]-dt*1.6; if(sv[j]<0)sv[j]=0;
      var n=Math.round(sv[j]*8), lit=c.children;
      for(var k=0;k<8;k++) lit[7-k].className=k<n?'on':'';
    });
    if(!lv[0]&&!lv[1]) spec=null;
    requestAnimationFrame(tick);
  })(performance.now());
  return api;
};
})();
