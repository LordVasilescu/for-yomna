// © 2026 Mathew. All rights reserved.
// Part of "For Yomna" — written and owned by Mathew.
// For Yomna — the sea of wishes. Every wish she writes is a paper lantern she lights herself,
// lets go from the pier, and keeps forever in her own sky over Alexandria.
// Her wishes live only in her browser (localStorage "yomna-wishes"); nothing here ever sends them anywhere.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';

const sky = document.getElementById('wish');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const snd = k => { try { window.YSnd && window.YSnd(k); } catch (e) {} };
function webglOK() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
const KEY = 'yomna-wishes', BACKUP = 'yomna-wishes-backup', MAX = 300;
const FOG = 0x221848;

/* ---------- her wishes: read once, never lose one ---------- */
function loadWishes() {
  let raw = null; try { raw = localStorage.getItem(KEY); } catch (e) {}
  let list = []; let ok = true;
  if (raw) { try { const v = JSON.parse(raw); if (Array.isArray(v)) list = v.filter(s => s && typeof s.w === 'string'); else ok = false; } catch (e) { ok = false; } }
  // keep an untouched copy of whatever was there the first time this version runs
  try { if (raw && !localStorage.getItem(BACKUP)) localStorage.setItem(BACKUP, raw); } catch (e) {}
  return { list, ok };
}

const CSS = `
.sky .hint{top:16px;padding:6px 16px;border-radius:999px;background:rgba(14,10,40,.38);backdrop-filter:blur(6px);border:1px solid rgba(242,196,109,.18);color:rgba(250,238,210,.9)}
.sky.reading .hint,.sky.reading .wishcard,.sky.reading .ending,.sky.lit .hint{opacity:0!important;pointer-events:none!important}
.sky.reading .ending .again{pointer-events:none!important}
.sky .ending{background:linear-gradient(180deg,transparent,rgba(8,6,28,.62) 34%,rgba(8,6,28,.84))}
.sky.repeat .ending{background:linear-gradient(180deg,transparent,rgba(8,6,28,.3) 60%,rgba(8,6,28,.55))}
.sky .wz-load{position:absolute;inset:0;z-index:1;display:grid;place-items:center;background:radial-gradient(120% 90% at 50% 100%,#2a1d5c,#0b0a26 70%);font-family:"Cormorant Garamond",Georgia,serif;font-style:italic;color:rgba(243,230,200,.8);font-size:1.1rem;letter-spacing:.06em;transition:opacity 1.4s;pointer-events:none}
.sky .wz-load.off{opacity:0}
.sky .wz-tap{position:absolute;left:0;top:0;z-index:3;pointer-events:none;opacity:0;transition:opacity .7s;transform:translate(-50%,-50%)}
.sky.lit .wz-tap{opacity:1}
.sky .wz-tap i{position:absolute;left:50%;top:50%;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;border:1.5px solid rgba(255,221,150,.85);box-shadow:0 0 18px rgba(255,200,110,.45);animation:wzRing 2.4s ease-out infinite;opacity:0}
.sky .wz-tap i+i{animation-delay:1.2s}
@keyframes wzRing{0%{transform:scale(.45);opacity:0}25%{opacity:.9}100%{transform:scale(1.5);opacity:0}}
.sky .wz-say{position:absolute;left:50%;bottom:clamp(40px,10vh,90px);z-index:3;transform:translateX(-50%);pointer-events:none;opacity:0;transition:opacity .9s;white-space:nowrap;
  font-family:"Cormorant Garamond",Georgia,serif;font-style:italic;font-size:clamp(1.15rem,3.4vw,1.5rem);color:#FFF1D0;text-shadow:0 0 18px rgba(255,190,100,.7),0 2px 10px rgba(0,0,0,.8)}
.sky.lit .wz-say{opacity:1}
.sky .wz-read{position:absolute;left:50%;bottom:clamp(22px,6vh,56px);z-index:4;transform:translate(-50%,20px);width:min(560px,calc(100% - 28px));display:grid;grid-template-columns:44px 1fr 44px;align-items:center;gap:8px;opacity:0;pointer-events:none;transition:opacity .6s,transform .6s}
.sky.reading .wz-read{opacity:1;transform:translate(-50%,0);pointer-events:auto}
.sky .wz-paper{position:relative;padding:20px 22px 18px;border-radius:6px;text-align:center;background:linear-gradient(170deg,#fff8e6,#f6e6c4);color:#4a3323;
  box-shadow:0 18px 50px rgba(0,0,0,.55),0 0 0 1px rgba(160,110,50,.25),inset 0 0 0 5px #fff8e6,inset 0 0 0 6px rgba(150,95,170,.45)}
.sky .wz-paper:before{content:"";position:absolute;left:50%;top:-34px;width:1px;height:34px;background:linear-gradient(180deg,transparent,rgba(255,225,170,.85))}
.sky .wz-no{display:block;font-family:"Cormorant Garamond",Georgia,serif;font-size:.72rem;font-weight:600;letter-spacing:.34em;text-transform:uppercase;color:#8b5fa8;margin-bottom:6px}
.sky .wz-text{margin:0;font-family:"Cormorant Garamond",Georgia,serif;font-style:italic;font-weight:500;font-size:clamp(1.35rem,4.4vw,1.9rem);line-height:1.25;overflow-wrap:anywhere}
.sky .wz-read button{font:inherit;cursor:pointer;color:#F7E3B5;background:rgba(18,14,50,.6);border:1px solid rgba(242,196,109,.45);backdrop-filter:blur(6px)}
.sky .wz-nav{width:44px;height:44px;border-radius:50%;font-size:1.5rem;line-height:1;display:grid;place-items:center;padding:0 0 3px}
.sky .wz-nav:hover,.sky .wz-x:hover,.sky .wz-fs:hover{background:rgba(60,44,120,.75)}
.sky .wz-nav[disabled]{opacity:.25;cursor:default}
.sky .wz-x{grid-column:1/-1;justify-self:center;margin-top:6px;padding:7px 20px;border-radius:999px;font-family:"Cormorant Garamond",Georgia,serif;font-style:italic;font-size:1rem}
.sky .wz-fs{position:absolute;right:14px;top:14px;z-index:4;width:38px;height:38px;border-radius:50%;cursor:pointer;color:#F7E3B5;background:rgba(18,14,50,.45);border:1px solid rgba(242,196,109,.35);backdrop-filter:blur(6px);display:grid;place-items:center;padding:0;transition:opacity .6s}
.sky .wz-fs svg{width:16px;height:16px}
.sky:fullscreen{border-radius:0;height:100vh;width:100vw}
.sky .sky3d{cursor:default}.sky.can-tap .sky3d{cursor:pointer}
@media (max-width:600px){.sky .hint{width:auto;max-width:calc(100% - 120px);white-space:nowrap}.sky .wz-read{grid-template-columns:38px 1fr 38px;gap:6px}.sky .wz-nav{width:38px;height:38px}.sky .wz-say{white-space:normal;width:86%;text-align:center}}
`;

if (sky && webglOK()) {
  // the sea is heavy: only build it once the last page is getting close
  let started = false; const start = () => { if (started) return; started = true; init().catch(e => console.warn('[wishes]', e)); };
  if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); start(); } }, { rootMargin: '1400px' }); io.observe(sky); } else start();
}

async function init() {
  window.__lantern2d && window.__lantern2d.off();
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const wi = document.getElementById('wish-input'), goBtn = document.getElementById('wish-go'), again = document.getElementById('wish-again'), countEl = document.getElementById('wish-count');
  const hint = sky.querySelector('.hint');
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
  const cv = el('canvas', 'sky3d'); sky.prepend(cv);
  const loadEl = el('div', 'wz-load', 'lighting the harbour…'); sky.appendChild(loadEl);
  const tapEl = el('div', 'wz-tap', '<i></i><i></i>'); sky.appendChild(tapEl);
  const sayEl = el('div', 'wz-say', 'tap your lantern to let it go &#9825;'); sky.appendChild(sayEl);
  const readEl = el('div', 'wz-read', '<button type="button" class="wz-nav wz-prev" aria-label="previous wish">&#8249;</button><div class="wz-paper"><span class="wz-no"></span><p class="wz-text" dir="auto"></p></div><button type="button" class="wz-nav wz-next" aria-label="next wish">&#8250;</button><button type="button" class="wz-x">back to the sky</button>'); sky.appendChild(readEl);
  const fsBtn = el('button', 'wz-fs', '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4"/></svg>'); fsBtn.type = 'button'; fsBtn.setAttribute('aria-label', 'full screen');
  if (sky.requestFullscreen) { sky.appendChild(fsBtn); fsBtn.onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else sky.requestFullscreen().catch(() => {}); }; }
  if (goBtn) goBtn.innerHTML = 'Light it &#10022;';

  const phone = matchMedia('(max-width: 700px), (pointer: coarse)').matches;
  // quality: 3 = reflections + bloom, 2 = lighter, 1 = no bloom, 0 = no reflection either. It only ever steps down.
  let tier = phone ? 2 : 3; const lockQ = /[?&]wq=(\d)/.exec(location.search); if (lockQ) tier = +lockQ[1];
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  let pr = Math.min(devicePixelRatio || 1, phone ? 1.5 : 1.75); renderer.setPixelRatio(pr);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(FOG, .0062);
  const camera = new THREE.PerspectiveCamera(50, 2, .1, 700);
  const CAM = new THREE.Vector3(0, 2.1, 9), LOOK = new THREE.Vector3(0, 4.2, -20);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

  /* ---------- textures made here ---------- */
  const radial = stops => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(s => r.addColorStop(s[0], `rgba(255,255,255,${s[1]})`)); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); };
  const GLOW = radial([[0, 1], [.16, .5], [.42, .13], [1, 0]]);
  const SOFT = radial([[0, .9], [.5, .32], [1, 0]]);
  const DOT = radial([[0, 1], [.3, .8], [.6, .12], [1, 0]]);

  /* ---------- sky: purple night, milky way, crescent, thin drifting cloud ---------- */
  const moonPos = V3(30, 35, -120), moonDir = moonPos.clone().normalize();
  const NOISE = `float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
    float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}`;
  const skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { warm: { value: 0 }, t: { value: 0 }, moon: { value: moonDir } },
    vertexShader: 'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 vP;uniform float warm,t;uniform vec3 moon;${NOISE}
      void main(){vec3 d=normalize(vP);float h=clamp(d.y,-.05,1.);
        vec3 zen=vec3(.0035,.0035,.018),mid=mix(vec3(.020,.013,.080),vec3(.030,.015,.082),warm),hor=mix(vec3(.085,.045,.190),vec3(.150,.062,.165),warm);
        vec3 c=mix(hor,mid,smoothstep(0.,.20,h));c=mix(c,zen,smoothstep(.16,.82,h));
        // milky way
        vec3 ax=normalize(vec3(.42,.46,-.78));float b=dot(d,ax);float band=exp(-b*b*16.);float n=fbm(d*5.5+3.);float n2=fbm(d*13.);
        c+=(vec3(.10,.06,.18)*n+vec3(.09,.07,.14)*n2*n)*band*smoothstep(.02,.34,h)*1.25;
        c+=vec3(.10,.04,.13)*pow(max(n-.5,0.),2.)*band*2.*smoothstep(.05,.4,h);
        // thin cloud near the horizon
        float az=atan(d.x,-d.z);float cl=fbm(vec3(az*2.2+t*.006,h*11.,t*.01));cl=smoothstep(.48,.86,cl)*smoothstep(.34,.03,h)*smoothstep(-.02,.03,h);
        c=mix(c,mix(vec3(.105,.065,.20),vec3(.19,.095,.17),warm),cl*.55);
        // crescent
        vec3 rt=normalize(cross(vec3(0.,1.,0.),moon)),up=cross(moon,rt);vec2 q=vec2(dot(d,rt),dot(d,up));float md=length(q);float r=.036;
        float disc=smoothstep(r,r-.0022,md);float cut=smoothstep(r*.93-.0022,r*.93,length(q-vec2(-r*.42,r*.16)));
        float face=.82+.18*vn(vec3(q*130.,1.));
        c+=vec3(1.,.96,.84)*disc*(cut*2.3*face+.05)*step(0.,dot(d,moon));
        float ha=max(dot(d,moon),0.);c+=vec3(.85,.72,1.)*(pow(ha,900.)*.32+pow(ha,90.)*.07+pow(ha,12.)*.018);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const skyMesh = new THREE.Mesh(new THREE.SphereGeometry(320, 48, 24), skyMat); skyMesh.frustumCulled = false; scene.add(skyMesh);
  let starMat;
  { const n = phone ? 1300 : 2200, P = new Float32Array(n * 3), S = new Float32Array(n), C = new Float32Array(n * 3); const col = new THREE.Color();
    for (let i = 0; i < n; i++) { const u = Math.random(), v = Math.random() * .96 + .02, th = u * 6.283, ph = Math.acos(1 - v), r = 300; P.set([Math.sin(ph) * Math.cos(th) * r, Math.cos(ph) * r * .92 + 3, Math.sin(ph) * Math.sin(th) * r], i * 3); S[i] = Math.random();
      const k = Math.random(); col.setRGB(1, .97, .9); if (k < .16) col.setRGB(.78, .84, 1); else if (k < .28) col.setRGB(1, .82, .66); else if (k < .36) col.setRGB(.9, .76, 1); C.set([col.r, col.g, col.b], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('seed', new THREE.BufferAttribute(S, 1)); g.setAttribute('col', new THREE.BufferAttribute(C, 3));
    starMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, px: { value: 1 } },
      vertexShader: 'attribute float seed;attribute vec3 col;varying float vS;varying vec3 vC;uniform float t,px;void main(){vC=col;float big=pow(seed,7.);vS=max(0.,.5+.5*sin(t*(.6+seed*1.9)+seed*40.))*(.35+big*.9+seed*.25)+.12;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=(1.1+seed*1.5+big*3.2)*px;gl_Position=projectionMatrix*mv;}',
      fragmentShader: 'varying float vS;varying vec3 vC;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;float a=pow(1.-d*2.,1.6);gl_FragColor=vec4(vC*vS*a*1.5,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
    const pts = new THREE.Points(g, starMat); pts.frustumCulled = false; scene.add(pts); }

  /* ---------- sea: a real mirror of the night, broken up by slow waves ---------- */
  const vcam = new THREE.PerspectiveCamera(); const texM = new THREE.Matrix4();
  let reflRT = null;
  const seaMat = new THREE.ShaderMaterial({ fog: false,
    uniforms: { t: { value: 0 }, tRefl: { value: null }, texM: { value: texM }, useRefl: { value: 1 }, warm: { value: 0 }, moon: { value: moonDir }, fogColor: { value: new THREE.Color(FOG) }, fogD: { value: .0062 } },
    vertexShader: 'uniform mat4 texM;varying vec3 vW;varying vec4 vR;void main(){vec4 wp=modelMatrix*vec4(position,1.);vW=wp.xyz;vR=texM*wp;gl_Position=projectionMatrix*viewMatrix*wp;}',
    fragmentShader: `uniform float t,useRefl,warm,fogD;uniform sampler2D tRefl;uniform vec3 moon,fogColor;varying vec3 vW;varying vec4 vR;
      vec2 grad(vec2 p){vec2 g=vec2(0.);
        #define WV(dx,dy,f,a,s) {vec2 d=normalize(vec2(dx,dy));g+=d*(f*a*cos(dot(d,p)*f+t*s));}
        WV(1.,.35,.31,.20,.55) WV(-.45,1.,.57,.11,.8) WV(.7,-.72,1.27,.050,1.25) WV(-.92,-.22,2.3,.027,1.7) WV(.25,1.,4.3,.0135,2.3) WV(-.62,.8,7.1,.0075,3.1) WV(.9,.5,11.7,.0042,3.9) WV(-.2,-1.,17.3,.0026,4.6)
        return g;}
      void main(){float dist=length(vW-cameraPosition);vec2 g=grad(vW.xz)*mix(1.,.42,smoothstep(8.,150.,dist));
        vec3 n=normalize(vec3(-g.x,1.,-g.y));vec3 V=normalize(cameraPosition-vW);
        float fr=.03+.97*pow(1.-max(dot(V,n),0.),4.);
        vec3 deep=mix(vec3(.004,.005,.020),vec3(.008,.005,.020),warm);vec3 skyc=mix(vec3(.045,.028,.11),vec3(.085,.04,.10),warm);
        vec3 R=skyc;
        if(useRefl>.5){vec2 uv=vR.xy/vR.w;uv+=vec2(g.x*.055,g.y*.20+abs(g.x)*.03);R=texture2D(tRefl,clamp(uv,.002,.998)).rgb;}
        vec3 c=mix(deep,R,clamp(fr*1.05+.2,0.,1.));
        vec3 Rv=reflect(-V,n);float sp=pow(max(dot(Rv,moon),0.),420.)*1.1+pow(max(dot(Rv,moon),0.),40.)*.035;c+=vec3(.95,.86,1.)*sp*smoothstep(6.,40.,dist);
        float f=1.-exp(-fogD*fogD*dist*dist);c=mix(c,fogColor,clamp(f*1.25,0.,1.));
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), seaMat); sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0, -200); scene.add(sea);
  const clipPlane = [new THREE.Plane(V3(0, 1, 0), .01)];

  /* ---------- the set: built in Blender, lighting baked in ---------- */
  const lampSprites = []; let boat = null, lhPos = V3(-34, 17, -70); const LAUNCH = V3(0, .62, -1.6);
  const addGlow = (pos, color, size, op) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(size); s.position.copy(pos); scene.add(s); return s; };
  async function loadSet() {
    const gltf = await new GLTFLoader().loadAsync('3d/wish_set.glb'); const root = gltf.scene;
    root.updateMatrixWorld(true);
    root.traverse(o => {
      if (o.isMesh) { const m = o.material, map = m.map || m.emissiveMap || null; if (map) { map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; }
        o.material = new THREE.MeshBasicMaterial({ map, vertexColors: !!o.geometry.attributes.color, side: THREE.DoubleSide, color: o.name === 'far' ? 0xcfc4dc : 0xffffff }); }
      const nm = o.name || ''; const wp = o.getWorldPosition(V3(0, 0, 0));
      if (/^lamp_/.test(nm)) lampSprites.push({ s: addGlow(wp, 0xffb866, 1.5, .5), ph: Math.random() * 6 });
      else if (nm === 'lh_lamp') lhPos.copy(wp); else if (nm === 'launch') LAUNCH.copy(wp); else if (nm === 'boat') boat = o;
    });
    scene.add(root);
  }
  function fallbackSet() { // plain stand-in if the Blender set can't load
    const dark = new THREE.MeshBasicMaterial({ color: 0x0b0920 }), wood = new THREE.MeshBasicMaterial({ color: 0x2b1d18 }); const g = new THREE.Group();
    for (let i = 0; i < 20; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(3.2, .12, .5), wood); p.position.set(0, .55, 8 - i * .56); g.add(p); }
    let x = -75, seed = 11; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    while (x < 75) { const w = 2 + rnd() * 5, h = 1.5 + rnd() * 6; const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 3), dark); b.position.set(x + w / 2, h / 2 - .3, -92 - rnd() * 8); g.add(b); x += w + rnd() * .6; }
    const tw = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.9, 16, 16), dark); tw.position.set(-34, 8, -70); g.add(tw); scene.add(g);
  }
  try { await loadSet(); } catch (e) { console.warn('[wishes] set missing, using stand-in', e); fallbackSet(); }

  // lighthouse lamp + slow beam
  addGlow(lhPos, 0xffe6a8, 7, .6);
  const beamGeo = new THREE.CylinderGeometry(.35, 7.5, 80, 28, 1, true); beamGeo.translate(0, -40, 0); beamGeo.rotateX(-Math.PI / 2);
  const beam = new THREE.Mesh(beamGeo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    vertexShader: 'varying float v;void main(){v=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying float v;void main(){gl_FragColor=vec4(vec3(1.,.90,.70)*pow(v,2.6)*.055,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
  beam.position.copy(lhPos); scene.add(beam);

  /* ---------- lanterns ---------- */
  const TINTS = [[1, .40, .10], [1, .52, .15], [.60, .30, 1], [1, .30, .24], [1, .46, .12], [.86, .34, .80], [1, .58, .20]].map(c => new THREE.Color(c[0], c[1], c[2]));
  const lanternGeo = (() => { const pts = []; for (let i = 0; i <= 14; i++) { const k = i / 14; pts.push(new THREE.Vector2(.27 + .25 * Math.pow(Math.sin(k * Math.PI * .5), .8), k * .86)); }
    for (let i = 1; i <= 8; i++) { const a = i / 8 * Math.PI * .5; pts.push(new THREE.Vector2(.52 * Math.cos(a), .86 + .24 * Math.sin(a))); } return new THREE.LatheGeometry(pts, 28); })();
  const paperMat = tint => new THREE.ShaderMaterial({ side: THREE.DoubleSide, fog: false,
    uniforms: { tint: { value: tint }, lit: { value: 1 }, fogColor: { value: new THREE.Color(FOG) } },
    vertexShader: 'varying vec3 vP,vN,vV;varying float vD;void main(){vP=position;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=-mv.xyz;vD=length(mv.xyz);gl_Position=projectionMatrix*mv;}',
    fragmentShader: `uniform vec3 tint,fogColor;uniform float lit;varying vec3 vP,vN,vV;varying float vD;
      float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
      void main(){float h=clamp(vP.y/1.1,0.,1.);float a=atan(vP.z,vP.x);
        float core=exp(-h*3.4);vec3 hot=vec3(1.,.74,.34)*1.35;
        vec3 col=mix(tint,hot,core*.85);col=mix(col,tint*tint*.6,smoothstep(.45,1.,h)*.8);
        float ndv=abs(dot(normalize(vN),normalize(vV)));col*=mix(.42,1.12,pow(ndv,.75));
        col*=mix(.74,1.,smoothstep(0.,.07,abs(sin(a*2.))));
        col*=.86+.24*n2(vec2(a*9.,h*26.))*n2(vec2(a*31.,h*70.)+3.);
        vec3 cold=vec3(.150,.128,.190)*(.45+.55*ndv)*(.8+.2*n2(vec2(a*9.,h*26.)));
        vec3 c=mix(cold,col*1.12,clamp(lit,0.,1.))+col*max(lit-1.,0.)*.9;
        c=mix(c,fogColor,(1.-exp(-vD*vD*.000028))*.8);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const ringGeo = new THREE.TorusGeometry(.275, .012, 6, 28); ringGeo.rotateX(Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x24140c });
  function makeLantern(i) {
    const tint = TINTS[i % TINTS.length];
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body); g.scale.setScalar(1.25);
    const m = paperMat(tint); body.add(new THREE.Mesh(lanternGeo, m)); body.add(new THREE.Mesh(ringGeo, ringMat));
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: DOT, color: 0xffe9b8, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); flame.scale.setScalar(.34); flame.position.y = .1; body.add(flame);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: tint.clone().lerp(new THREE.Color(1, .7, .35), .45), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); glow.scale.setScalar(4.2); glow.position.y = .5; g.add(glow);
    return { g, body, m, flame, glow, lit: 1 };
  }
  function tagTexture(text) {
    const c = document.createElement('canvas'), ctx = c.getContext('2d'), fs = 46, font = `italic 500 ${fs}px "Cormorant Garamond", Georgia, serif`; ctx.font = font;
    const w = Math.min(1000, Math.ceil(ctx.measureText(text).width) + 70); c.width = w; c.height = 84;
    ctx.fillStyle = '#fff5dc'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(1, 1, w - 2, 82, 9) : ctx.rect(1, 1, w - 2, 82); ctx.fill();
    ctx.strokeStyle = 'rgba(150,95,170,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(6, 6, w - 12, 72, 6) : ctx.rect(6, 6, w - 12, 72); ctx.stroke();
    ctx.font = font; ctx.fillStyle = '#4A3323'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, w / 2, 44);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { t, aspect: w / 84 };
  }

  const { list: saved } = loadWishes();
  const wishes = saved.slice(); // the data, exactly as stored (plus anything new)
  const floating = [];          // one per wish, same order
  function save() { try { localStorage.setItem(KEY, JSON.stringify(wishes.slice(-MAX))); } catch (e) {} }
  function spawn(i, instant) {
    const s = wishes[i], L = makeLantern(i); scene.add(L.g);
    const f = { L, i, text: s.w, home: V3(+s.x || 0, +s.y || 8, +s.z || -20), ph: (i * 2.399) % 6.283, t: 0, state: instant ? 'float' : 'light', pulse: -1 };
    if (instant) { L.g.position.copy(f.home); L.glow.material.opacity = .3; }
    else { L.g.position.copy(LAUNCH); L.body.scale.set(1, .62, 1); L.lit = 0; L.flame.scale.setScalar(.001);
      const { t, aspect } = tagTexture(s.w); const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: 0xb9b0a4, transparent: true, depthWrite: false, fog: false })); tag.scale.set(aspect * .19, .19, 1); tag.position.y = -.27; L.g.add(tag); f.tag = tag;
      const str = new THREE.Mesh(new THREE.CylinderGeometry(.005, .005, .22, 4), new THREE.MeshBasicMaterial({ color: 0xd9c7a0, transparent: true })); str.position.y = -.1; L.g.add(str); f.str = str; }
    floating.push(f); return f;
  }
  function randomHome() {
    const span = phone ? 15 : 26;
    for (let k = 0; k < 40; k++) { const v = V3((Math.random() - .5) * span, 5.5 + Math.random() * 9, -10 - Math.random() * 26); if (floating.every(f => f.home.distanceTo(v) > 3.2)) return v; }
    return V3((Math.random() - .5) * span, 6 + Math.random() * 8, -12 - Math.random() * 24);
  }
  wishes.forEach((s, i) => spawn(i, true));
  function updateCount() { const n = wishes.length; if (countEl) countEl.textContent = n ? (n === 1 ? '1 lantern in your sky' : n + ' lanterns in your sky') : '';
    if (hint) hint.innerHTML = n ? (phone ? 'tap any lantern to read its wish' : 'your lantern is waiting on the pier &middot; tap any lantern to read its wish') : 'your lantern is waiting on the pier'; }
  updateCount(); if (wishes.length) sky.classList.add('has');

  // the one waiting on the pier
  const waitL = makeLantern(wishes.length); waitL.g.position.copy(LAUNCH); waitL.body.scale.set(1, .62, 1); waitL.flame.scale.setScalar(.001); scene.add(waitL.g);
  const deckGlow = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 6.5), new THREE.MeshBasicMaterial({ map: SOFT, color: 0xff9a45, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  deckGlow.rotation.x = -Math.PI / 2; deckGlow.position.set(LAUNCH.x, LAUNCH.y + .03, LAUNCH.z); scene.add(deckGlow);

  /* ---------- sparks, drifting motes, shooting star ---------- */
  const SP = 220, spPos = new Float32Array(SP * 3), spV = new Float32Array(SP * 3), spA = new Float32Array(SP);
  for (let i = 0; i < SP; i++) spPos[i * 3 + 1] = -99;
  const spGeo = new THREE.BufferGeometry(); spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
  const sparks = new THREE.Points(spGeo, new THREE.PointsMaterial({ map: DOT, size: .13, color: 0xffcf8a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); sparks.frustumCulled = false; scene.add(sparks);
  let spI = 0; function emit(x, y, z, n, spread, up) { for (let i = 0; i < n; i++) { const k = spI++ % SP; spPos[k * 3] = x + (Math.random() - .5) * spread; spPos[k * 3 + 1] = y; spPos[k * 3 + 2] = z + (Math.random() - .5) * spread; spV[k * 3] = (Math.random() - .5) * .5; spV[k * 3 + 1] = up ? .3 + Math.random() * .9 : -.3 - Math.random() * .7; spV[k * 3 + 2] = (Math.random() - .5) * .5; spA[k] = 1; } }
  const MO = 46, moPos = new Float32Array(MO * 3), moS = []; for (let i = 0; i < MO; i++) moS.push([(Math.random() - .5) * 16, .9 + Math.random() * 3.6, 6 - Math.random() * 20, Math.random() * 6.28, .3 + Math.random() * .7]);
  const moGeo = new THREE.BufferGeometry(); moGeo.setAttribute('position', new THREE.BufferAttribute(moPos, 3));
  const motes = new THREE.Points(moGeo, new THREE.PointsMaterial({ map: DOT, size: .07, color: 0xffd9a0, transparent: true, opacity: .7, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); motes.frustumCulled = false; scene.add(motes);
  const shootTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 8; const g = c.getContext('2d'); const lg = g.createLinearGradient(0, 0, 256, 0); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(.85, 'rgba(255,240,220,.7)'); lg.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = lg; g.fillRect(0, 2, 256, 4); return new THREE.CanvasTexture(c); })();
  const shoot = new THREE.Mesh(new THREE.PlaneGeometry(16, .22), new THREE.MeshBasicMaterial({ map: shootTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); scene.add(shoot); let shootT = -1, shootY = 60;

  /* ---------- flow ---------- */
  // mode: base | ignite (her lantern is lit, waiting for her tap) | rise | read
  let mode = 'base', active = null, shownFull = false, firstDone = wishes.length > 0, warm = wishes.length ? .5 : 0, litAt = 0, readI = -1, readFrom = 'base';
  function light() {
    if (mode !== 'base' || active) return;
    const text = (wi.value || '').trim() || '✦'; wi.value = ''; wi.blur();
    const h = randomHome(); wishes.push({ w: text, x: +h.x.toFixed(2), y: +h.y.toFixed(2), z: +h.z.toFixed(2), t: Date.now() }); save();
    waitL.g.visible = false; active = spawn(wishes.length - 1, false); mode = 'ignite'; litAt = 0;
    sky.classList.add('go'); snd('paper'); setTimeout(() => snd('chime'), 500); updateCount(); kick();
  }
  function letGo() {
    if (mode !== 'ignite' || !active || active.state !== 'lit') return;
    active.state = 'rise'; active.t = 0; active.from = active.L.g.position.clone(); mode = 'rise'; sky.classList.remove('lit', 'can-tap');
    emit(LAUNCH.x, LAUNCH.y + .3, LAUNCH.z, 26, .7, true); floating.forEach(f => { if (f !== active) f.pulse = -f.home.distanceTo(LAUNCH) * .09; });
    if (!shownFull) { snd('lullaby'); setTimeout(() => { shootT = 0; }, 7000); } else { snd('rise'); setTimeout(() => { shootT = 0; }, 5200); }
    kick();
  }
  if (goBtn) goBtn.onclick = light; if (wi) wi.onkeydown = e => { if (e.key === 'Enter') light(); };
  if (again) again.onclick = () => { if (mode !== 'base') return; waitL.g.visible = true; sky.classList.remove('go', 'done', 'repeat'); if (!phone) setTimeout(() => wi.focus({ preventScroll: true }), 300); kick(); };

  /* ---------- reading a wish up close ---------- */
  const noEl = readEl.querySelector('.wz-no'), textEl = readEl.querySelector('.wz-text'), prevB = readEl.querySelector('.wz-prev'), nextB = readEl.querySelector('.wz-next');
  function read(i) {
    if (mode !== 'base' && mode !== 'read') return; if (i < 0 || i >= floating.length || floating[i].state !== 'float') return;
    if (mode !== 'read') readFrom = sky.classList.contains('done') ? 'done' : 'base';
    mode = 'read'; readI = i; const f = floating[i]; f.pulse = 0;
    noEl.textContent = 'wish ' + (i + 1) + ' of ' + floating.length; textEl.textContent = f.text;
    prevB.disabled = i <= 0; nextB.disabled = i >= floating.length - 1 || floating[i + 1].state !== 'float';
    sky.classList.add('reading'); snd('pop'); kick();
  }
  function closeRead() { if (mode !== 'read') return; mode = 'base'; readI = -1; sky.classList.remove('reading'); kick(); }
  prevB.onclick = e => { e.stopPropagation(); read(readI - 1); }; nextB.onclick = e => { e.stopPropagation(); read(readI + 1); };
  readEl.querySelector('.wz-x').onclick = e => { e.stopPropagation(); closeRead(); };
  addEventListener('keydown', e => { if (mode !== 'read') return; if (e.key === 'Escape') closeRead(); else if (e.key === 'ArrowLeft') read(readI - 1); else if (e.key === 'ArrowRight') read(readI + 1); });

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), tmp = V3(0, 0, 0), tmp2 = V3(0, 0, 0);
  function pick(e) {
    const r = cv.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera);
    let best = -1, bd = 1e9; floating.forEach((f, i) => { if (f.state !== 'float') return; tmp.copy(f.L.g.position); tmp.y += .65; const d = ray.ray.distanceToPoint(tmp), rel = d / Math.max(1, tmp.distanceTo(camera.position)); if (rel < .075 && rel < bd) { bd = rel; best = i; } });
    return best;
  }
  let downX = 0, downY = 0, downT = 0;
  cv.addEventListener('pointerdown', e => { downX = e.clientX; downY = e.clientY; downT = performance.now(); });
  cv.addEventListener('pointerup', e => {
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 12 || performance.now() - downT > 700) return;
    if (mode === 'ignite') { letGo(); return; }
    if (mode === 'base' || mode === 'read') { const i = pick(e); if (i >= 0) read(i); else if (mode === 'read') closeRead(); }
  });
  let px = 0, py = 0, pxT = 0, pyT = 0, hoverI = -1;
  sky.addEventListener('pointermove', e => { const r = sky.getBoundingClientRect(); pxT = (e.clientX - r.left) / r.width - .5; pyT = (e.clientY - r.top) / r.height - .5;
    if (e.pointerType === 'mouse' && (mode === 'base' || mode === 'read')) { hoverI = pick(e); sky.classList.toggle('can-tap', hoverI >= 0); } });

  /* ---------- render plumbing ---------- */
  let W = 1, H = 1, composer = null, bloom = null;
  function buildTargets() {
    const dw = Math.max(2, Math.floor(W * pr)), dh = Math.max(2, Math.floor(H * pr));
    if (reflRT) { reflRT.dispose(); reflRT = null; }
    if (tier >= 1) { const k = tier >= 3 ? .5 : .4; reflRT = new THREE.WebGLRenderTarget(Math.max(2, Math.floor(dw * k)), Math.max(2, Math.floor(dh * k)), { type: THREE.HalfFloatType, depthBuffer: true }); seaMat.uniforms.tRefl.value = reflRT.texture; }
    seaMat.uniforms.useRefl.value = tier >= 1 ? 1 : 0;
    if (composer) { composer.renderTarget1.dispose(); composer.renderTarget2.dispose(); composer = null; }
    if (tier >= 2) { const rt = new THREE.WebGLRenderTarget(dw, dh, { type: THREE.HalfFloatType });
      composer = new EffectComposer(renderer, rt); composer.setPixelRatio(pr); composer.setSize(W, H); composer.addPass(new RenderPass(scene, camera));
      bloom = new UnrealBloomPass(new THREE.Vector2(dw / 2, dh / 2), .4, .72, .66); composer.addPass(bloom); composer.addPass(new OutputPass()); if (tier >= 3) composer.addPass(new SMAAPass(dw, dh)); }
    starMat.uniforms.px.value = pr;
  }
  function resize() { W = Math.max(2, sky.clientWidth); H = Math.max(2, sky.clientHeight); renderer.setPixelRatio(pr); renderer.setSize(W, H, false); camera.aspect = W / H; camera.fov = camera.aspect < .8 ? 64 : 50; camera.updateProjectionMatrix(); buildTargets(); kick(); }
  new ResizeObserver(resize).observe(sky);
  let visible = false, looping = false, last = performance.now(), T = 0;
  new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting; if (visible) kick(); }), { rootMargin: '80px' }).observe(sky);
  function kick() { if (!looping && visible && !document.hidden) { looping = true; last = performance.now(); slowN = 0; slowSum = 0; requestAnimationFrame(frame); } }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
  // step quality down if this device can't keep up (never back up, so it can't flip-flop)
  let slowN = 0, slowSum = 0, settle = 0;
  function watch(ms) { if (lockQ || ++settle < 50) return; slowSum += ms; if (++slowN < 80) return; const avg = slowSum / slowN; slowN = 0; slowSum = 0;
    if (avg > 25) { if (pr > 1.01) pr = Math.max(1, pr - .5); else if (tier > 0) tier--; else return; settle = 0; resize(); } }

  const ease = k => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3), smooth = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
  const camPos = CAM.clone(), camLook = LOOK.clone(), wantPos = V3(0, 0, 0), wantLook = V3(0, 0, 0), fwd = V3(0, 0, 0), up = V3(0, 0, 0);
  let camInit = false;

  function frame(now) {
    if (window.__csOpen) { looping = false; setTimeout(kick, 600); return; }
    const raw = now - last, dt = Math.min(.05, raw / 1000); last = now; T += reduce ? 0 : dt; watch(raw);
    seaMat.uniforms.t.value = T; starMat.uniforms.t.value = T; skyMat.uniforms.t.value = T;
    warm += ((firstDone ? .55 : 0) - warm) * Math.min(1, dt * .4); skyMat.uniforms.warm.value = warm; seaMat.uniforms.warm.value = warm;
    beam.rotation.y = Math.PI + Math.sin(T * .22) * 1.05 - .3;
    if (boat) { boat.position.y = Math.sin(T * .9) * .035; boat.rotation.z = Math.sin(T * .7 + 1) * .035; boat.rotation.x = Math.sin(T * .55) * .02; }
    for (let i = 0; i < lampSprites.length; i++) { const l = lampSprites[i]; l.s.material.opacity = .46 + Math.sin(T * 5.3 + l.ph) * .035 + Math.sin(T * 8.9 + l.ph * 2) * .025; }

    /* lanterns */
    let deck = 0;
    for (let i = 0; i < floating.length; i++) {
      const f = floating[i], L = f.L, g = L.g; f.t += dt;
      const fl = .93 + Math.sin(T * 7.3 + f.ph) * .04 + Math.sin(T * 11.9 + f.ph * 1.7) * .03; let lit = 1, glowOp = composer ? .26 : .42;
      if (f.state === 'light') { // the paper fills and the flame catches
        const k = ease((f.t - .35) / 1.9); L.body.scale.set(1, .62 + .38 * ease(f.t / 1.6), 1); L.flame.scale.setScalar(Math.max(.001, .34 * k)); lit = .05 + 1.2 * k; glowOp = .4 * k; g.position.y = LAUNCH.y + .62 * smooth((f.t - .9) / 1.5); if (f.tag) { const o = smooth((f.t - 1.5) / .8); f.tag.material.opacity = o; f.str.material.opacity = o; }
        if (f.t > .5 && f.t < 2.1 && Math.random() < dt * 40) emit(g.position.x, LAUNCH.y + .2, g.position.z, 1, .5, true);
        deck = k; if (f.t > 2.4) { f.state = 'lit'; f.t = 0; sky.classList.add('lit', 'can-tap'); }
      } else if (f.state === 'lit') { // glowing on the pier, waiting for her
        lit = 1.25 + Math.sin(T * 2.2) * .08; glowOp = .4; deck = 1; g.position.y = LAUNCH.y + .62 + Math.sin(T * 1.4) * .04; g.rotation.z = Math.sin(T * .9) * .025;
        litAt += dt; if (litAt > 40) letGo();
      } else if (f.state === 'rise') {
        const d = 12, k = Math.min(1, f.t / d), e = smooth(k);
        g.position.lerpVectors(f.from, f.home, e); g.position.y += Math.sin(k * Math.PI) * 1.1; g.position.x += Math.sin(f.t * .8) * .3 * (1 - k); g.rotation.z = Math.sin(f.t * 1.0) * .05 * (1 - k * .5);
        lit = 1.25 - .25 * k; glowOp = .4 - .12 * k; deck = Math.max(0, 1 - f.t / 2.2);
        if (Math.random() < dt * 22 * (1 - k)) emit(g.position.x, g.position.y + .05, g.position.z, 1, .25, false);
        if (f.tag) { const fade = Math.max(0, 1 - Math.max(0, f.t - 5.5) / 3); f.tag.material.opacity = fade; f.str.material.opacity = fade; }
        if (!f.marked && f.t > 5.5) { f.marked = true; firstDone = true; sky.classList.add('done', 'has'); if (shownFull) sky.classList.add('repeat'); shownFull = true; }
        if (k >= 1) { f.state = 'float'; f.t = 0; if (f.tag) { g.remove(f.tag); g.remove(f.str); f.tag.material.map.dispose(); f.tag = null; } if (active === f) { active = null; if (mode === 'rise') mode = 'base'; } }
      } else { // float, forever
        g.position.set(f.home.x + Math.sin(T * .3 + f.ph) * .4, f.home.y + Math.sin(T * .5 + f.ph) * .35, f.home.z + Math.cos(T * .25 + f.ph) * .3); g.rotation.z = Math.sin(T * .6 + f.ph) * .045;
        if (f.pulse > -50) { f.pulse += dt; if (f.pulse > 0) { const b = Math.sin(Math.min(1, f.pulse / 1.6) * Math.PI); lit += b * .55; glowOp += b * .3; if (f.pulse > 1.6) f.pulse = -99; } }
        if (i === readI) { lit += .12; } else if (i === hoverI && mode !== 'rise') { lit += .2; glowOp += .1; }
      }
      L.m.uniforms.lit.value = lit * fl; L.glow.material.opacity = glowOp * fl * Math.min(1, Math.max(.22, (g.position.distanceTo(camPos) - 3) / 12));
    }
    if (waitL.g.visible) { waitL.m.uniforms.lit.value = .3 + Math.sin(T * 1.6) * .06; waitL.glow.material.opacity = .09 + Math.sin(T * 1.6) * .03; waitL.g.position.y = LAUNCH.y + Math.sin(T * 1.2) * .02; deck = Math.max(deck, .12); }
    deckGlow.material.opacity += (deck * .5 - deckGlow.material.opacity) * Math.min(1, dt * 4);

    /* sparks + motes + shooting star */
    for (let i = 0; i < SP; i++) { if (spA[i] <= 0) continue; spA[i] -= dt * .8; spPos[i * 3] += spV[i * 3] * dt; spPos[i * 3 + 1] += spV[i * 3 + 1] * dt; spPos[i * 3 + 2] += spV[i * 3 + 2] * dt; if (spA[i] <= 0) spPos[i * 3 + 1] = -99; }
    spGeo.attributes.position.needsUpdate = true;
    for (let i = 0; i < MO; i++) { const s = moS[i]; moPos[i * 3] = s[0] + Math.sin(T * .21 * s[4] + s[3]) * 1.3; moPos[i * 3 + 1] = s[1] + Math.sin(T * .33 * s[4] + s[3] * 2) * .5; moPos[i * 3 + 2] = s[2] + Math.cos(T * .17 * s[4] + s[3]) * 1.1; }
    moGeo.attributes.position.needsUpdate = true;
    if (shootT >= 0) { shootT += dt; const k = shootT / 1.5; shoot.position.set(-70 + k * 120, shootY - k * 26, -210); shoot.quaternion.copy(camera.quaternion); shoot.rotateZ(-.21); shoot.material.opacity = Math.sin(Math.min(1, k) * Math.PI) * .95; if (k >= 1) { shootT = -1; shoot.material.opacity = 0; } }
    else if (firstDone && mode === 'base' && Math.random() < dt * .018) { shootT = 0; shootY = 70 + Math.random() * 50; }

    /* camera: always gliding, never cutting */
    px += (pxT - px) * Math.min(1, dt * 3); py += (pyT - py) * Math.min(1, dt * 3);
    let rate = 1.5;
    wantPos.set(CAM.x + px * 1.4, CAM.y - py * .5 + Math.sin(T * .4) * .05, CAM.z); wantLook.set(LOOK.x + px * 3, LOOK.y - py * 1.2, LOOK.z);
    if (mode === 'ignite' && active) { const p = active.L.g.position; if (phone) wantPos.set(p.x + .5, p.y + .75, p.z + 6.4); else wantPos.set(p.x + 1.7, p.y + .55, p.z + 5.6); wantLook.set(p.x, p.y + .75, p.z); rate = 1.3; }
    else if (mode === 'rise' && active) { const p = active.L.g.position, w = 1 - smooth((active.t - 3.5) / 5.5); wantLook.lerp(tmp.set(p.x, p.y + .4, p.z), w); wantPos.y += w * .5; rate = 1.1; }
    else if (mode === 'read' && floating[readI]) { const p = floating[readI].L.g.position; const dist = phone ? 6.6 : 5.6; tmp.copy(CAM).sub(p); tmp.y = 0; tmp.normalize(); wantPos.set(p.x + tmp.x * dist, p.y - 1.5, p.z + tmp.z * dist); wantLook.set(p.x, p.y + (phone ? -.1 : .1), p.z); rate = 2.0; }
    if (!camInit) { camPos.copy(wantPos); camLook.copy(wantLook); camInit = true; }
    const a = 1 - Math.exp(-dt * rate); camPos.lerp(wantPos, a); camLook.lerp(wantLook, a);
    camera.position.copy(camPos); camera.lookAt(camLook);

    // the tap ring sits on her lit lantern
    if (mode === 'ignite' && active) { tmp.copy(active.L.g.position); tmp.y += .7; tmp.project(camera); tapEl.style.left = ((tmp.x + 1) / 2 * W) + 'px'; tapEl.style.top = ((1 - tmp.y) / 2 * H) + 'px'; }

    /* mirror pass, then the picture */
    if (tier >= 1 && reflRT) {
      camera.updateMatrixWorld();
      fwd.set(0, 0, -1).applyQuaternion(camera.quaternion); up.set(0, 1, 0).applyQuaternion(camera.quaternion);
      vcam.position.set(camPos.x, -camPos.y, camPos.z); vcam.up.set(up.x, -up.y, up.z); tmp2.set(camPos.x + fwd.x, -(camPos.y + fwd.y), camPos.z + fwd.z); vcam.lookAt(tmp2);
      vcam.projectionMatrix.copy(camera.projectionMatrix); vcam.projectionMatrixInverse.copy(camera.projectionMatrixInverse); vcam.updateMatrixWorld();
      texM.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(vcam.projectionMatrix).multiply(vcam.matrixWorldInverse);
      sea.visible = false; motes.visible = false; deckGlow.visible = false; renderer.clippingPlanes = clipPlane; renderer.setRenderTarget(reflRT); renderer.clear(); renderer.render(scene, vcam);
      renderer.setRenderTarget(null); renderer.clippingPlanes = []; sea.visible = true; motes.visible = true; deckGlow.visible = true;
    }
    if (composer) composer.render(); else renderer.render(scene, camera);
    if (!loadEl.classList.contains('off')) loadEl.classList.add('off');
    if (visible && !document.hidden) requestAnimationFrame(frame); else looping = false;
  }
  resize();
  if (renderer.compileAsync) { try { await renderer.compileAsync(scene, camera); } catch (e) {} }
  kick();
  window.__wish3d = { wishes, floating, camera, read, closeRead, light, letGo, get mode() { return mode; }, get tier() { return tier; } };
  window.__lantern3d = { floating, camera };
}
