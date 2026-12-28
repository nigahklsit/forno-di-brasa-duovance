/* Cena 3D: a logo em volume, as partículas e a luz azul. Um único canvas para a página toda. */
import * as T from './lib/three.min.js';

export function inicia({ celular, fraco }) {
  const tela = document.getElementById('cena'), DV = window.DV;
  const r = new T.WebGLRenderer({ canvas: tela, antialias: !fraco, alpha: true, powerPreference: 'high-performance' });
    let dpr = Math.min(devicePixelRatio || 1, celular ? 1.75 : 1.8); if (fraco) dpr = 1;
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(35, 1, .1, 60); cam.position.z = 10;

  /* reflexos: um estúdio escuro com faixas de luz */
  const est = new T.Scene(), faixa = (c, f, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(f), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); est.add(m); };
  faixa('#ffffff', 7, -5, 5, 5, 1.2, 9); faixa('#2f74ff', 9, 7, 1, 3, 1.6, 10); faixa('#0050fb', 8, -7, -3, 1, 2, 7); faixa('#ffffff', 4, 2, 8, 1, 9, 1); faixa('#9cc0ff', 3, 0, -7, 4, 10, 1.2);
  const pm = new T.PMREMGenerator(r); cena.environment = pm.fromScene(est, .03).texture; pm.dispose();

  /* logo */
  const S = pts => { const s = new T.Shape(); pts.forEach(p => { const k = p.map((v, i) => i % 2 ? (174.5 - v) / 100 : (v - 364) / 100); k.length === 2 ? (s.curves.length || s._ini ? s.lineTo(...k) : (s.moveTo(...k), s._ini = 1)) : k.length === 4 ? s.quadraticCurveTo(...k) : s.bezierCurveTo(...k); }); return s; };
  const formas = [
    [S([[158, 43], [345, 43], [396, 43, 436, 82, 452, 142], [410.5, 215], [397, 192], [398, 142, 374, 102, 336, 102], [158, 102]]), 0],
    [S([[208, 132], [277, 132], [229, 243], [338, 243], [368, 294], [346, 306, 318, 306], [133, 306]]), 0],
    [S([[278, 132], [353, 132], [410.5, 236], [520, 43], [595, 43], [440, 306], [387, 306]]), 1]
  ];
  const azul = new T.MeshStandardMaterial({ color: '#0046f0', metalness: .5, roughness: .27, envMapIntensity: .55, emissive: '#004cff', emissiveIntensity: .42 });
  const branco = new T.MeshStandardMaterial({ color: '#ffffff', metalness: .25, roughness: .22, envMapIntensity: .5, emissive: '#ffffff', emissiveIntensity: .42 });
  const lado = new T.MeshStandardMaterial({ color: '#2a63ff', metalness: .9, roughness: .24, envMapIntensity: 1.7, emissive: '#0030b0', emissiveIntensity: .3 });
  const logo = new T.Group(), pecas = formas.map(([s, v]) => {
    const g = new T.ExtrudeGeometry(s, { depth: .72, bevelEnabled: true, bevelThickness: .035, bevelSize: .022, bevelOffset: -.022, bevelSegments: fraco ? 1 : 3, curveSegments: 28 }); g.translate(0, 0, -.36);
    const m = new T.Mesh(g, [v ? branco : azul, lado]); logo.add(m); return m;
  });
  cena.add(logo);

  /* halo atrás da logo */
  const c2 = document.createElement('canvas'); c2.width = c2.height = 128; const x2 = c2.getContext('2d'), gr = x2.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,80,251,.75)'); gr.addColorStop(.4, 'rgba(0,60,220,.25)'); gr.addColorStop(1, 'rgba(0,40,200,0)'); x2.fillStyle = gr; x2.fillRect(0, 0, 128, 128);
  const halo = new T.Mesh(new T.PlaneGeometry(9.5, 7), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c2), transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); halo.position.z = -1.6; logo.add(halo);

  const segue = new T.PointLight('#3d9bff', 26, 0, 1.6), chave = new T.DirectionalLight('#ffffff', 1.5); chave.position.set(-3, 5, 6);
  cena.add(segue, chave, new T.AmbientLight('#1a3a90', .5));

  /* partículas */
  const N = fraco ? 260 : celular ? 520 : 1300, pos = new Float32Array(N * 3), al = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - .5) * 26; pos[i * 3 + 1] = (Math.random() - .5) * 16; pos[i * 3 + 2] = Math.random() * -22; al[i * 2] = Math.random(); al[i * 2 + 1] = Math.random(); }
  const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3)); pg.setAttribute('al', new T.BufferAttribute(al, 2));
  const pmat = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    uniforms: { t: { value: 0 }, sobe: { value: 0 }, voo: { value: 0 }, px: { value: 1 }, luz: { value: new T.Vector2() } },
    vertexShader: `attribute vec2 al;uniform float t,sobe,voo,px;uniform vec2 luz;varying float a;varying float b;
      void main(){vec3 p=position;p.z=mod(p.z+voo*24.+t*.12*(.4+al.x)+22.,22.)-13.;
      p.y=mod(p.y+sobe*(1.+al.x)+sin(t*.25+al.y*6.28)*.35+8.,16.)-8.;p.x+=cos(t*.2+al.x*6.28)*.4;
      vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;vec2 n=gl_Position.xy/gl_Position.w;
      float perto=smoothstep(.55,0.,distance(n,luz));a=(.4+.6*al.y*al.y)*(.7+.3*sin(t*(.6+al.x)+al.y*9.))+perto*.55;
      a*=smoothstep(.5,3.,-m.z)*smoothstep(24.,14.,-m.z);b=step(.88,al.x)+perto*.35;gl_PointSize=px*(14.+26.*al.x*al.x)/-m.z*(1.+perto*.6);}`,
    fragmentShader: `varying float a;varying float b;void main(){float d=length(gl_PointCoord-.5);float k=smoothstep(.5,.08,d);gl_FragColor=vec4(mix(vec3(.06,.36,1.),vec3(.75,.86,1.),clamp(b,0.,1.)),k*a);}`
  });
  const po = new T.Points(pg, pmat); po.frustumCulled = false; cena.add(po);

  /* a logo segue o espaço reservado no HTML */
  const anc = [...document.querySelectorAll('[data-logo]')]; let W = 1, H = 1, mh = 1, largura = 0;
  const mede = () => { const w = tela.clientWidth, h = tela.clientHeight; if (w === largura && Math.abs(h - H) < 130 && celular) return; largura = W = w; H = h; r.setPixelRatio(dpr); r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); mh = 2 * Math.tan(cam.fov * Math.PI / 360) * 10; pmat.uniforms.px.value = dpr * H / 330; };
  mede(); addEventListener('resize', mede);
  const suave = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  let ini = 0, pouso = 0, ant = 0, soma = 0, n = 0, pula = 0, meio = false, rx = 0, ry = 0;

  function quadro(t) {
    requestAnimationFrame(quadro);
    if (meio && (pula ^= 1)) return;
    if (!ini) ini = t; const dt = Math.min(100, t - ant); ant = t;
    /* mede o aparelho e alivia se ele não der conta */
    if (t - ini > 3500 && !document.hidden) { soma += dt; if (++n === 50) { const m = soma / n; soma = n = 0; if (!meio && m > 21) { if (dpr > 1) { dpr = Math.max(1, dpr - .4); largura = 0; mede(); } else if (m > 30) meio = true; } } }
    const s = t / 1000, u = pmat.uniforms; u.t.value = s; u.sobe.value = scrollY / H * 1.1; u.luz.value.set(DV.x, DV.y);
    const h = DV.hero, noHero = scrollY < innerHeight * 2; u.voo.value = suave(.05, .8, h);

    if (DV.pousou && !pouso) pouso = t;
    const alvo = noHero ? anc[0] : anc[1], q = alvo.getBoundingClientRect(), visivel = noHero ? pouso && h < .5 : q.top < innerHeight && q.bottom > -80;
    logo.visible = visivel;
    if (visivel) {
      const esc = q.width / H * mh / 4.62, abre = noHero ? suave(.02, .42, h) : 1 - DV.fim, entra = noHero ? suave(0, 1500, t - pouso) : 1;
      const cx = ((q.left + q.width / 2) / W - .5) * mh * cam.aspect, cy = (.5 - (q.top + q.height / 2) / H) * mh;
      const k = noHero ? suave(0, .3, h) : 0;
      logo.position.set(cx * (1 - k), cy * (1 - k) + Math.sin(s * .8) * .05, noHero ? abre * 9 : abre * -3); logo.scale.setScalar(esc);
      const giro = noHero ? 1 - k : 1;
      ry += (DV.x * .5 + Math.sin(s * .5) * .2 - .12 - ry) * .07; rx += (-DV.y * .3 + .06 + Math.cos(s * .6) * .05 - rx) * .07;
      logo.rotation.set(rx * giro * entra, ry * giro * entra + (noHero ? 0 : (1 - DV.fim) * 1.1), 0);
      pecas[0].position.set(-abre * 1.9, abre * .9, -abre * .7); pecas[1].position.set(-abre * 1.5, -abre * 1.1, -abre * .7); pecas[2].position.set(abre * 2.3, 0, abre * 1.1);
      halo.material.opacity = (1 - abre) * entra;
      segue.position.set(DV.x * mh * cam.aspect / 2, DV.y * mh / 2, 2.6 + logo.position.z);
    }
    r.render(cena, cam);
    if (!document.documentElement.classList.contains('tresd')) document.documentElement.classList.add('tresd');
  }
  tela.addEventListener('webglcontextlost', () => { document.documentElement.classList.remove('tresd'); });
  requestAnimationFrame(quadro);
}
