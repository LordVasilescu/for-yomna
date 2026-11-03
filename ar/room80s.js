// © 2026 Mathew. The 80s bedroom around the boombox: desk, lava lamp, walkie-talkie, d20, Rubik's cube, posters, polaroid.
(function(){
  var sec=document.getElementById('arabic'); if(!sec) return;
  var wrap=sec.querySelector('.ar-wrap'), mach=sec.querySelector('.ar-machine'), wall=sec.querySelector('.st-wall');
  if(!mach) return;
  var ac=null; function ctx(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();}catch(e){}return ac;}
  function staticBurst(sec_){var c=ctx();if(!c)return;var n=c.sampleRate*sec_,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);
    var s=c.createBufferSource();s.buffer=b;var f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=1600;f.Q.value=.6;var g=c.createGain();g.gain.value=.12;s.connect(f);f.connect(g);g.connect(c.destination);s.start();}
  function beep(){var c=ctx();if(!c)return;var o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=1250;g.gain.setValueAtTime(.06,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.18);o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+.2);}
  function clatter(){var c=ctx();if(!c)return;[0,.09,.17,.24,.3].forEach(function(t,i){var o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.value=900+i*130;var at=c.currentTime+t;g.gain.setValueAtTime(.05,at);g.gain.exponentialRampToValueAtTime(.001,at+.05);o.connect(g);g.connect(c.destination);o.start(at);o.stop(at+.06);});}

  // ---------- desk with props ----------
  var desk=document.createElement('div'); desk.className='r8-desk'; desk.setAttribute('aria-label','Things on the desk');
  desk.innerHTML=
   '<div class="r8-left">'+
     '<div class="r8-lava" aria-hidden="true"><div class="cap"></div><div class="glass"><i></i><i></i><i></i><i></i></div><div class="base"></div></div>'+
   '</div>'+
   '<div class="r8-right">'+
     '<button type="button" class="r8-walkie" aria-label="Talk on the walkie-talkie"><svg viewBox="0 0 70 150"><rect x="31" y="0" width="7" height="58" rx="3" fill="#1b1b1f"/><rect x="8" y="46" width="54" height="102" rx="9" fill="#2a2a30"/><rect x="8" y="46" width="54" height="102" rx="9" fill="url(#r8wg)"/>'+
       '<defs><linearGradient id="r8wg" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>'+
       '<rect x="16" y="56" width="38" height="44" rx="4" fill="#141418"/>'+[0,1,2,3,4,5].map(function(i){return '<rect x="20" y="'+(61+i*6.5)+'" width="30" height="3" rx="1.5" fill="#3a3a44"/>';}).join('')+
       '<circle class="led" cx="50" cy="110" r="3.5" fill="#3a0d0d"/><rect x="16" y="106" width="22" height="8" rx="2" fill="#C8102E"/><text x="27" y="112.5" text-anchor="middle" font-size="5.5" font-family="Fredoka" font-weight="700" fill="#fff">TALK</text>'+
       '<rect x="14" y="122" width="42" height="18" rx="3" fill="#18181c"/><text x="35" y="134" text-anchor="middle" font-size="6" font-family="Fredoka" font-weight="700" fill="#FFB24A" letter-spacing="1">CH 14</text></svg></button>'+
   '</div>';
  mach.after(desk);

  // walkie-talkie: tap and you come through
  var LINES=['Yomna, do you copy? Over.','Abdurrahman to Yomna. You okay? Over.','Did you eat yet? Over.','Just checking on you. Over and out. ♡','Code red: I miss you. Over.','Meet me in Wizard City. Over.'], li=0, wt=sec.querySelector('.r8-walkie');
  wt.onclick=function(){
    staticBurst(.35); setTimeout(beep,330); wt.classList.add('on');
    say(wt,LINES[li++%LINES.length]);
    setTimeout(function(){wt.classList.remove('on');},2600);
  };
  function say(el,text){var b=document.createElement('span');b.className='r8-say';b.textContent=text;el.appendChild(b);setTimeout(function(){b.remove();},3000);}
  function cube(){ // isometric 3x3 Rubik's cube
    var C=['#C8102E','#FFFFFF','#FFD60A','#2FD158','#3C8BFF','#FF8A1F'], o='';
    function face(ox,oy,ux,uy,vx,vy,seed){for(var i=0;i<3;i++)for(var j=0;j<3;j++){var x=ox+ux*i+vx*j,y=oy+uy*i+vy*j;
      o+='<polygon points="'+[x,y,x+ux,y+uy,x+ux+vx,y+uy+vy,x+vx,y+vy].map(function(n){return n.toFixed(1);}).join(',')+'" fill="'+C[(i*3+j*5+seed)%6]+'" stroke="#111" stroke-width="2"/>';}}
    face(50,8,13,7.5,-13,7.5,0); face(11,30.5,13,7.5,0,15,2); face(50,53,13,-7.5,0,15,4);
    return o;
  }

  // ---------- wall decor: posters + polaroid ----------
  wall=wall||mach;
  if(wall){
    var deco=document.createElement('div'); deco.className='r8-deco'; deco.setAttribute('aria-hidden','true');
    deco.innerHTML=
      '<div class="r8-poster p1"><span class="pin"></span><b>RADIO</b><i>YOMNA</i><em>88.8 FM</em><small>ALL NIGHT · ALL HITS</small></div>';
    wall.appendChild(deco);
  }
})();
