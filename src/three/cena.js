// Cena 3D da abertura: uma pizza em 8 fatias com relevo, brasas e ingredientes em profundidade.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, BufferGeometry, BufferAttribute, PlaneGeometry,
  MeshStandardMaterial, MeshBasicMaterial, ShaderMaterial, Points, TextureLoader, SRGBColorSpace,
  AmbientLight, DirectionalLight, PointLight, AdditiveBlending, CanvasTexture, DoubleSide, MathUtils,
} from 'three';
import gsap from 'gsap';

const N = 8, TAU = Math.PI * 2;
const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Perfil da massa: miolo baixo, borda inflada.
const altura = (r, a) => {
  const irregular = 1 + .16 * Math.sin(a * 5 + 1.3) + .1 * Math.sin(a * 11 + .4) + .07 * Math.sin(a * 17);
  const borda = Math.exp(-Math.pow((r - .895) / .062, 2)) * .098 * irregular;
  const queda = r > .93 ? Math.pow((r - .93) / .07, 2) * .055 : 0;
  const miolo = .012 * Math.sin(r * 21 + a * 3) * Math.sin(a * 7 + r * 9) * (1 - suave(.7, .85, r));
  return .05 + borda + miolo - queda;
};

function fatia(i, detalhe) {
  const A = detalhe ? 20 : 12, R = detalhe ? 34 : 22, a0 = i / N * TAU, da = TAU / N;
  const pos = [], uv = [], idx = [], cor = [], grupos = [];
  const v = (x, y, z, u, w, c) => { pos.push(x, y, z); uv.push(u, w); cor.push(...c); return pos.length / 3 - 1; };
  const B = [1, 1, 1];
  for (let r = 0; r <= R; r++) for (let a = 0; a <= A; a++) {
    const rr = Math.pow(r / R, .8), t = a0 + a / A * da, x = Math.cos(t) * rr, y = Math.sin(t) * rr;
    v(x, y, altura(rr, t), .5 + x * .497, .5 + y * .497, B);
  }
  for (let r = 0; r < R; r++) for (let a = 0; a < A; a++) {
    const p = r * (A + 1) + a, q = p + A + 1; idx.push(p, q, p + 1, p + 1, q, q + 1);
  }
  grupos.push([0, idx.length, 0]);
  // lateral cortada e casca externa: massa clara com base tostada
  let ini = idx.length;
  const alto = [.93, .74, .48], baixo = [.55, .3, .13];
  for (const lado of [0, 1]) {
    const t = a0 + lado * da, base = pos.length / 3;
    for (let r = 0; r <= R; r++) { const rr = Math.pow(r / R, .8), x = Math.cos(t) * rr, y = Math.sin(t) * rr; v(x, y, altura(rr, t), 0, 0, alto); v(x, y, -.035, 0, 0, baixo); }
    for (let r = 0; r < R; r++) { const p = base + r * 2; lado ? idx.push(p, p + 2, p + 1, p + 1, p + 2, p + 3) : idx.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); }
  }
  const b = pos.length / 3;
  for (let a = 0; a <= A; a++) { const t = a0 + a / A * da, x = Math.cos(t), y = Math.sin(t); v(x, y, altura(1, t), 0, 0, [.72, .46, .24]); v(x * .985, y * .985, -.035, 0, 0, [.36, .19, .09]); }
  for (let a = 0; a < A; a++) { const p = b + a * 2; idx.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); }
  grupos.push([ini, idx.length - ini, 1]);
  // fundo
  ini = idx.length; const f = pos.length / 3; v(0, 0, -.035, .5, .5, B);
  for (let a = 0; a <= A; a++) { const t = a0 + a / A * da; v(Math.cos(t) * .985, Math.sin(t) * .985, -.035, .5 + Math.cos(t) * .48, .5 + Math.sin(t) * .48, B); }
  for (let a = 1; a <= A; a++) idx.push(f, f + a + 1, f + a);
  grupos.push([ini, idx.length - ini, 2]);
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
  g.setAttribute('color', new BufferAttribute(new Float32Array(cor), 3));
  g.setIndex(idx); grupos.forEach(x => g.addGroup(...x)); g.computeVertexNormals();
  return g;
}

function fundoTostado() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  x.fillStyle = '#b98550'; x.fillRect(0, 0, 512, 512);
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 520; i++) {
    const r = 3 + rnd() ** 3 * 34, px = rnd() * 512, py = rnd() * 512, g = x.createRadialGradient(px, py, 0, px, py, r);
    const e = rnd(); g.addColorStop(0, e > .6 ? 'rgba(30,15,8,.75)' : e > .3 ? 'rgba(98,52,22,.45)' : 'rgba(232,196,146,.5)'); g.addColorStop(1, 'rgba(90,50,20,0)');
    x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2);
  }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}
function sombra() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 20, 64, 64, 64);
  g.addColorStop(0, 'rgba(6,3,2,.92)'); g.addColorStop(.55, 'rgba(6,3,2,.55)'); g.addColorStop(1, 'rgba(6,3,2,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new CanvasTexture(c);
}

// Poses ao longo da rolagem: 0 abertura, 1 massa, 2 fogo, 3 fatias.
const POSES = {
  largo: [
    { x: .0, y: -.72, s: 2.02, rx: -.74, ry: 0, rz: .0, abre: 0, el: 0 },
    { x: 1.75, y: -.2, s: 2.15, rx: -1.13, ry: -.12, rz: .9, abre: 0, el: 0 },
    { x: 2.2, y: .1, s: 3.35, rx: -.22, ry: -.3, rz: 2.1, abre: 0, el: 0 },
    { x: 1.55, y: 0, s: 1.42, rx: -.52, ry: -.08, rz: 3.3, abre: .34, el: .22 },
  ],
  alto: [
    { x: 0, y: .12, s: 1.2, rx: -.66, ry: 0, rz: 0, abre: 0, el: 0 },
    { x: .12, y: .95, s: 1.16, rx: -1.08, ry: 0, rz: .9, abre: 0, el: 0 },
    { x: .5, y: 1.25, s: 1.75, rx: -.25, ry: -.15, rz: 2.1, abre: 0, el: 0 },
    { x: 0, y: 1.0, s: .84, rx: -.45, ry: 0, rz: 3.3, abre: .26, el: .16 },
  ],
};
// Onde cada ingrediente flutua (fração da meia-tela em x/y, profundidade z, tamanho, usa versão desfocada)
const LUGARES = {
  largo: [[-.66, .16, .9, .62, 0], [.62, .36, -.6, .5, 0], [.55, -.12, 1.5, .42, 0], [-.40, .74, -1.4, .42, 1], [-1.02, -.2, 3.1, 1.0, 1], [.36, .82, -2, .36, 1]],
  alto: [[-.74, .06, .9, .36, 0], [.72, .2, .4, .32, 0], [.86, -.5, 1.6, .4, 1], [-.5, .5, -1, .26, 1], [-.95, -.52, 2.4, .5, 1], [.5, .56, -1.6, .24, 1]],
};

export function criaCena(canvas, { base, sabores, forte }) {
  const R = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  R.setClearColor(0, 0);
  let dpr = Math.min(devicePixelRatio || 1, forte ? 2 : 1.5); R.setPixelRatio(dpr);
  const S = new Scene(), C = new PerspectiveCamera(32, 1, .1, 40); C.position.z = 9;
  S.add(new AmbientLight(0xfff0de, 1.7));
  const chave = new DirectionalLight(0xffe9cc, 1.55); chave.position.set(-3.5, 4.5, 6); S.add(chave);
  const brasa = new PointLight(0xff5a1c, 42, 0, 1.6); brasa.position.set(0, 1.9, -2.2); S.add(brasa);
  const baixo = new PointLight(0xff7a30, 10, 0, 1.8); baixo.position.set(1.5, -3.4, 1.5); S.add(baixo);

  const L = new TextureLoader(), cache = {};
  const carrega = url => cache[url] ||= new Promise((ok, ruim) => L.load(url, t => { t.colorSpace = SRGBColorSpace; t.anisotropy = forte ? 8 : 4; ok(t); }, undefined, ruim));

  const topo = new MeshStandardMaterial({ roughness: .84, metalness: 0, bumpScale: 1.6 });
  const lado = new MeshStandardMaterial({ vertexColors: true, roughness: .95 });
  const fundo = new MeshStandardMaterial({ map: fundoTostado(), roughness: .95 });
  const pizza = new Group(), giro = new Group(); pizza.add(giro); S.add(pizza);
  const fatias = Array.from({ length: N }, (_, i) => { const m = new Mesh(fatia(i, forte), [topo, lado, fundo]); giro.add(m); return m; });
  const sb = new Mesh(new PlaneGeometry(2.9, 2.9), new MeshBasicMaterial({ map: sombra(), transparent: true, depthWrite: false })); sb.renderOrder = -1; S.add(sb);

  // ingredientes
  const plano = new PlaneGeometry(1, 1);
  const flut = LUGARES.largo.map((_, i) => {
    const m = new Mesh(plano, new MeshBasicMaterial({ transparent: true, side: DoubleSide, depthWrite: false, toneMapped: false }));
    m.userData = { f: i * 1.7, k: 0 }; m.visible = false; m.renderOrder = LUGARES.largo[i][2] > 0 ? 3 : -2; S.add(m); return m;
  });

  // brasas que sobem
  const nB = forte ? 110 : 46, bp = new Float32Array(nB * 3), bs = new Float32Array(nB * 2);
  for (let i = 0; i < nB; i++) { bp.set([MathUtils.randFloatSpread(9), Math.random() * 7, MathUtils.randFloat(-3, 3.4)], i * 3); bs.set([Math.random(), .4 + Math.random()], i * 2); }
  const bg = new BufferGeometry(); bg.setAttribute('position', new BufferAttribute(bp, 3)); bg.setAttribute('s', new BufferAttribute(bs, 2));
  const bm = new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, premultipliedAlpha: true, uniforms: { t: { value: 0 }, px: { value: dpr }, q: { value: 1 } },
    vertexShader: `attribute vec2 s;uniform float t,px;varying float v;void main(){vec3 p=position;float y=mod(p.y+t*(.18+.32*s.y),7.);p.y=y-3.5;p.x+=sin(t*.7*s.y+s.x*40.)*.28+sin(t*.23+s.x*9.)*.2;v=smoothstep(0.,.9,y)*(1.-smoothstep(3.6,7.,y))*(.55+.45*sin(t*3.*s.y+s.x*60.));vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=px*(1.2+2.6*s.x*s.x)*(16./-m.z);}`,
    fragmentShader: `uniform float q;varying float v;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.0,d);gl_FragColor=vec4(mix(vec3(1.,.28,.06),vec3(1.,.78,.42),a*a)*a*v*q,0.);}`,
  });
  const brasas = new Points(bg, bm); brasas.frustumCulled = false; S.add(brasas);

  const est = { p: 0, mx: 0, my: 0, tx: 0, ty: 0, vira: 0, pulo: 0, entra: 0, calor: 1 };
  let modo = 'largo', larg = 1, alt = 1, atual = -1, vivo = true, raf = 0, ultimo = 0, t = 0, token = 0;
  const pose = {};
  const meiaTela = z => { const h = Math.tan(MathUtils.degToRad(16)) * (9 - z); return [h * C.aspect, h]; };

  function mede() {
    const b = canvas.parentElement.getBoundingClientRect(); larg = b.width; alt = b.height; R.setSize(larg, alt, false);
    C.aspect = larg / alt; C.updateProjectionMatrix(); modo = C.aspect < .85 ? 'alto' : 'largo';
  }
  function quadro(agora) {
    raf = vivo ? requestAnimationFrame(quadro) : 0;
    const dt = Math.min(.05, (agora - ultimo) / 1000 || .016); ultimo = agora; t += dt; mede_fps(dt);
    const k = 1 - Math.exp(-dt * 4.5); est.mx += (est.tx - est.mx) * k; est.my += (est.ty - est.my) * k;
    desenha();
  }
  function desenha() {
    const P = POSES[modo], i = Math.min(2, Math.floor(est.p)), f = suave(.08, .92, est.p - i), a = P[i], b = P[i + 1];
    for (const c in a) pose[c] = a[c] + (b[c] - a[c]) * f;
    const aj = modo === 'largo' ? Math.min(1.12, Math.max(.72, C.aspect / 1.75)) : Math.min(1.6, C.aspect / .5);
    const s = pose.s * aj * (.86 + .14 * est.entra) * (1 - est.pulo * .24);
    pizza.position.set(pose.x * aj + est.mx * .10, pose.y - (1 - est.entra) * .9 + est.pulo * .35 + Math.sin(t * .8) * .028 - est.my * .06, -est.pulo * 1.1);
    pizza.scale.setScalar(s);
    pizza.rotation.set(pose.rx + est.my * .12 + est.vira, pose.ry + est.mx * .16, est.mx * -.03);
    giro.rotation.z = pose.rz + t * .035 + (1 - est.entra) * -1.4;
    fatias.forEach((m, n) => { const g = (n + .5) / N * TAU, l = pose.el * (n % 2 ? 1 : .35); m.position.set(Math.cos(g) * pose.abre, Math.sin(g) * pose.abre, l); });
    sb.position.set(pizza.position.x, pizza.position.y - .12 * s, -1.6); sb.scale.set(s, s * (.72 + .28 * Math.cos(pose.rx)), 1); sb.material.opacity = .95 * est.entra * (1 - suave(0, .8, est.p) * .6);
    const some = 1 - suave(.05, .75, est.p);
    flut.forEach((m, n) => {
      const [x, y, z, tam] = LUGARES[modo][n], [w, h] = meiaTela(z), u = m.userData, k = u.k * some;
      m.visible = k > .01 && !!m.material.map; if (!m.visible) return;
      const prof = (z + 2) * .085;
      m.position.set(x * w - est.mx * prof * 1.5 + Math.sin(t * .5 + u.f) * .05, y * h + est.my * prof + Math.sin(t * .7 + u.f * 2) * .075 + est.p * (z + 2.4) * 1.1, z);
      m.scale.set(tam * k * (u.ar || 1), tam * k, 1);
      m.rotation.set(Math.sin(t * .4 + u.f) * .25 + est.my * .2, Math.sin(t * .33 + u.f * 1.4) * .4 + est.mx * .3, u.f + Math.sin(t * .21 + u.f) * .3 + est.p * .8);
      m.material.opacity = Math.min(1, k * 1.3);
    });
    const fogo = .86 + .14 * Math.sin(t * 7.3) * Math.sin(t * 4.1 + 1);
    brasa.intensity = (34 + 60 * est.pulo) * fogo; brasa.position.x = pizza.position.x * .6;
    bm.uniforms.t.value = t; bm.uniforms.q.value = .9 + est.pulo * 1.6;
    C.position.x = est.mx * .16; C.position.y = -est.my * .1; C.lookAt(0, 0, 0);
    R.render(S, C);
  }
  // Se os quadros caírem, reduz a resolução; se nem assim, avisa para trocar pela versão leve.
  let soma = 0, qtd = 0, baixas = 0, aoLento = () => {};
  function mede_fps(dt) {
    soma += dt; if (++qtd < 50) return;
    const m = soma / qtd; soma = qtd = 0;
    if (m > 1 / 34) { if (dpr > 1) { dpr = Math.max(1, dpr - .5); R.setPixelRatio(dpr); bm.uniforms.px.value = dpr; R.setSize(larg, alt, false); } else if (m > 1 / 20 && ++baixas >= 3) aoLento(); }
    else baixas = 0;
  }

  async function poeFlutuantes(i) {
    const nomes = sabores[i].flutua, meu = token;
    const ts = await Promise.all(nomes.map((n, j) => carrega(`${base}img/s-${n}${LUGARES.largo[j][4] ? '-b' : ''}.webp`).catch(() => null)));
    if (meu !== token) return;
    ts.forEach((x, j) => { const m = flut[j]; if (!x) return; m.material.map = x; m.material.needsUpdate = true; m.userData.ar = x.image.width / x.image.height;
      gsap.fromTo(m.userData, { k: 0 }, { k: 1, duration: 1.1, delay: .05 * j, ease: 'back.out(1.5)', overwrite: true }); });
  }
  const tex = i => carrega(`${base}img/t-${sabores[i].id}.webp`);
  const veste = x => { topo.map = x; topo.bumpMap = x; topo.needsUpdate = true; };

  async function sabor(i, dir = 1) {
    if (i === atual) return; const primeiro = atual < 0; atual = i; const meu = ++token;
    const x = await tex(i); if (meu !== token) return;
    if (primeiro) { veste(x); gsap.to(est, { entra: 1, duration: 1.7, ease: 'power3.out' }); poeFlutuantes(i); return; }
    flut.forEach((m, j) => gsap.to(m.userData, { k: 0, duration: .38, delay: j * .02, ease: 'power2.in', overwrite: true }));
    gsap.killTweensOf(est, 'vira,pulo');
    gsap.timeline()
      .to(est, { vira: dir * Math.PI, pulo: 1, duration: .5, ease: 'power2.in' })
      .add(() => { if (meu === token) veste(x); })
      .to(est, { vira: dir * TAU, duration: .85, ease: 'power3.out' })
      .to(est, { pulo: 0, duration: .85, ease: 'power3.out' }, '<')
      .set(est, { vira: 0 })
      .add(() => { if (meu === token) poeFlutuantes(i); }, '-=.55');
  }
  const mouse = e => { if (e.pointerType === 'touch') return; est.tx = e.clientX / innerWidth * 2 - 1; est.ty = e.clientY / innerHeight * 2 - 1; };
  addEventListener('pointermove', mouse, { passive: true });
  const ro = new ResizeObserver(mede); ro.observe(canvas.parentElement); mede();
  const perdeu = e => { e.preventDefault(); aoLento(); }; canvas.addEventListener('webglcontextlost', perdeu);
  raf = requestAnimationFrame(quadro);

  return {
    sabor, progresso: p => { est.p = p; },
    preve: () => sabores.forEach((_, i) => tex(i).then(x => R.initTexture(x)).catch(() => {})),
    ativo(v) { if (v === vivo) return; vivo = v; if (v && !raf) { ultimo = performance.now(); soma = qtd = 0; raf = requestAnimationFrame(quadro); } else if (!v) { cancelAnimationFrame(raf); raf = 0; } },
    lento(fn) { aoLento = fn; }, info: () => ({ tri: R.info.render.triangles, dpr, modo, atual }),
    destroi() { vivo = false; cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('pointermove', mouse); canvas.removeEventListener('webglcontextlost', perdeu); gsap.killTweensOf(est); flut.forEach(m => gsap.killTweensOf(m.userData)); S.traverse(o => { o.geometry?.dispose?.(); }); Object.values(cache).forEach(p => p.then(x => x.dispose(), () => {})); R.dispose(); },
  };
}
