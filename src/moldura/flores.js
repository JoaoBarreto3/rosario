// Flores, folhas e raminhos em aquarela suave, num canvas 2D: aguadas bem diluídas, sem contorno,
// com a cor junto ao miolo e a ponta se dissolvendo em creme.
export const TAU = Math.PI * 2;

// sorteio com semente: a pintura sai igual toda vez
export function sorteio(semente) {
  return () => {
    semente = (semente + 0x6D2B79F5) | 0;
    let t = Math.imul(semente ^ (semente >>> 15), 1 | semente);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// [ponta, meio, miolo]
const CORAL = [[255, 240, 222], [250, 186, 162], [226, 92, 84]];
const PESSEGO = [[255, 246, 218], [252, 212, 166], [232, 128, 92]];
const ROSADO = [[255, 242, 234], [248, 190, 184], [222, 100, 108]];
const CREME = [[254, 252, 240], [248, 240, 220], [234, 190, 164]];
const AZUL = [[206, 210, 248], [134, 146, 226], [74, 82, 196]];
const LILAS = [[232, 218, 246], [200, 174, 232], [142, 110, 196]];
const OURO = [[255, 246, 206], [250, 222, 140], [224, 162, 62]];
// [claro, meio, escuro]
const VERDES = [
  [[176, 190, 102], [122, 146, 66], [68, 100, 42]],
  [[150, 176, 98], [92, 126, 62], [48, 84, 40]],
  [[200, 200, 112], [162, 162, 74], [112, 118, 46]],
  [[206, 178, 92], [176, 146, 64], [120, 108, 48]],
];
export const CORES = { CORAL, PESSEGO, ROSADO, CREME, AZUL, LILAS, OURO, VERDES };

const PAPEL = [255, 251, 241];
const HASTE = [120, 112, 62];
const rgba = (c, a) => `rgba(${c.map(Math.round).join()},${a})`;
const misturar = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export class Pintor {
  constructor(ctx, rnd) { this.ctx = ctx; this.rnd = rnd; }

  em(x, y, ang, esc, fn) {
    const { ctx } = this;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(esc, esc); fn(); ctx.restore();
  }
  varia(v, q) { return v * (1 + (this.rnd() - 0.5) * 2 * q); }

  // Aguada da base (0,0) até a ponta (0,-comp).
  //   meia(t): meia largura; topo(s): onde a ponta acaba em cada lado
  //   tinta(s, t, agua): [cor, opacidade]; agua (-1 a 1) é a mancha que a água deixou ali
  //   macia: largura da beirada que se dissolve
  aguada({ comp, larg, meia, topo = () => 1, tinta, macia = 1.6 }) {
    const { ctx, rnd } = this, m = ctx.getTransform();
    const res = Math.max(0.8, Math.hypot(m.a, m.b)), margem = 2;
    const W = Math.ceil(larg * 2 * res) + margem * 2, H = Math.ceil(comp * 1.08 * res) + margem * 2;
    if (W < 3 || H < 3) return;
    const tela = document.createElement('canvas');
    tela.width = W; tela.height = H;
    const c = tela.getContext('2d'), img = c.createImageData(W, H), d = img.data;
    const f1 = rnd() * 10, f2 = rnd() * 10, k1 = 4.2 / larg, k2 = 3.4 / comp;
    for (let j = 0; j < H; j++) {
      const y = (H - margem - j - 0.5) / res, t = y / comp;
      if (t < -0.02 || t > 1.08) continue;
      const w = Math.max(0.01, meia(Math.min(1, Math.max(0, t))));
      for (let i = 0; i < W; i++) {
        const x = (i + 0.5 - W / 2) / res, s = x / w;
        const b = Math.min(w - Math.abs(x), (topo(s, f1) - t) * comp);
        if (b <= 0 || t < 0) continue;
        const agua = Math.sin(x * k1 + f1 + Math.sin(y * k2 + f2) * 1.5) * Math.sin(y * k2 * 1.3 + f2 + Math.sin(x * k1 * 0.7 + f1) * 1.3);
        // em alguns trechos a beirada some de vez; em outros fica mais nítida
        const some = macia * (0.55 + 0.75 * (0.5 + 0.5 * Math.sin(x * k1 * 0.8 + y * k2 + f2 * 2)));
        const [cor, op] = tinta(Math.max(-1, Math.min(1, s)), t, agua, f1);
        const k = (j * W + i) * 4;
        for (let q = 0; q < 3; q++) d[k + q] = cor[q];
        d[k + 3] = 255 * op * suave(0, some, b) * suave(-0.01, 0.05, t);
      }
    }
    c.putImageData(img, 0, 0);
    ctx.drawImage(tela, -W / 2 / res, -(H - margem) / res, W / res, H / res);
  }

  // pétala larga e solta; lavada: 0 = cheia de cor, 1 = quase só creme
  petala(comp, larg, cor, { recorte = 0.05, estreita = 1.5, lavada = 0.2, opaca = 0.92, macia = 1.7, alcance = 0.8 } = {}) {
    const { rnd } = this, desvio = (rnd() - 0.5) * 0.5, quente = rnd() * 0.35;
    this.aguada({
      comp, larg: larg * 1.02, macia,
      meia: (t) => larg * Math.pow(Math.max(0, Math.sin(Math.PI * (0.05 + 0.8 * Math.pow(t, estreita / 1.5 * 0.95)))), 0.8),
      topo: (s, f) => 1 - Math.pow(Math.abs(s), 2.4) * 0.26 - recorte * Math.exp(-((s - desvio) ** 2) * 12) + 0.02 * Math.sin(s * 4 + f),
      tinta: (s, t, agua) => {
        const u = t + agua * 0.16;                          // a água empurra a tinta
        let c = misturar(cor[2], cor[1], suave(0.02, 0.4, u));
        c = misturar(c, cor[0], suave(0.3, alcance, u));
        c = misturar(c, [255, 238, 190], quente * suave(0.4, 0.9, t) * Math.max(0, agua + 0.3));
        c = misturar(c, PAPEL, Math.min(1, lavada * (0.45 + 0.55 * t) + 0.28 * Math.max(0, agua) * t));
        c = misturar(c, cor[1], suave(0.62, 0.95, Math.abs(s)) * 0.4 * suave(0.15, 0.5, t));
        return [c, opaca * (1 - 0.28 * suave(0.55, 1, t) * (0.6 + 0.4 * agua))];
      },
    });
  }

  // pinguinho de tinta
  pingo(x, y, r, cor, op = 0.75) {
    const { ctx } = this, g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba(cor, op)); g.addColorStop(0.6, rgba(cor, op * 0.85)); g.addColorStop(1, rgba(cor, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
  nuvem(r, cor, op) { this.pingo(0, 0, r, cor, op); }

  // flor aberta, de cinco ou seis pétalas (raio ~ 25)
  silvestre(cor = CORAL) {
    const { ctx, rnd } = this, giro = rnd() * TAU, n = rnd() < 0.5 ? 5 : 6;
    const ordem = [...Array(n).keys()].sort((a, b) => (a % 2) - (b % 2));
    for (const i of ordem) {
      const c = rnd() < 0.3 ? PESSEGO : cor;
      this.em(0, 0, giro + i * TAU / n + (rnd() - 0.5) * 0.25, this.varia(1, 0.13), () => this.petala(26, n === 5 ? 12.6 : 10.6, c, { recorte: 0.1, lavada: rnd() * 0.45, alcance: 0.8 + rnd() * 0.3, estreita: 1.7 }));
    }
    this.nuvem(9, cor[2], 0.4);
    this.nuvem(4.5, [186, 184, 84], 0.75);
    ctx.lineCap = 'round';
    for (let i = 0; i < 15; i++) {
      const a = rnd() * TAU, r = 3 + rnd() * 4.5, x = Math.cos(a) * r, y = Math.sin(a) * r;
      ctx.strokeStyle = rgba([226, 206, 120], 0.6); ctx.lineWidth = 0.45;
      ctx.beginPath(); ctx.moveTo(x * 0.3, y * 0.3); ctx.lineTo(x, y); ctx.stroke();
      this.pingo(x, y, 0.9, rnd() < 0.5 ? [160, 92, 50] : [240, 222, 130], 0.8);
    }
  }

  // rosa clara, com a cor guardada no coração (raio ~ 25)
  rosa(cor = CREME, miolo = ROSADO) {
    const { ctx, rnd } = this, total = 14;
    let a = rnd() * TAU;
    for (let i = 0; i < total; i++) {
      const p = i / (total - 1), r = 25 * Math.pow(1 - p, 0.85) + 4.5;
      const c = cor.map((v, k) => misturar(v, miolo[k], 0.28 + p * 0.55));
      a += 2.39996;
      this.em(0, 0, a, this.varia(1, 0.08), () => this.petala(r, r * (0.6 + 0.3 * p), c, {
        recorte: rnd() * 0.06, estreita: 1.3, lavada: 0.22 * (1 - p), opaca: 0.86, macia: 1.5 - 0.7 * p, alcance: 0.95,
      }));
    }
    this.nuvem(7, miolo[1], 0.45);
    this.nuvem(3, miolo[2], 0.75);
    ctx.lineCap = 'round';
    for (let k = 0; k < 7; k++) { // beiradas enroladas, só insinuadas
      const r = 2 + k * 1.75, g = k * 2.1 + a;
      ctx.beginPath(); ctx.arc(0, 0, r, g, g + 1.5 + rnd() * 0.8);
      ctx.strokeStyle = rgba(k % 3 === 2 ? PAPEL : miolo[k < 3 ? 2 : 1], k < 3 ? 0.5 : 0.35); ctx.lineWidth = 0.6 + k * 0.1; ctx.stroke();
    }
  }

  // flor azul e lilás, cada pétala de um tom (raio ~ 23)
  violeta() {
    const { rnd } = this, cinza = [[214, 208, 206], [178, 172, 160], [132, 128, 96]];
    for (const [a, comp, larg, c, l] of [[-1.7, 21, 12, cinza, 0.2], [3.1, 23, 14, LILAS, 0.15], [1.75, 21, 13, LILAS, 0.35], [-0.5, 23, 13, AZUL, 0.25], [0.6, 22, 12, AZUL, 0]]) {
      this.em(0, 0, a + (rnd() - 0.5) * 0.2, 1, () => this.petala(comp, larg, c, { recorte: 0.07, lavada: l, alcance: 1.1 }));
    }
    this.nuvem(5, [236, 222, 190], 0.6);
    for (let i = 0; i < 8; i++) { const a = rnd() * TAU, r = 1 + rnd() * 2.8; this.pingo(Math.cos(a) * r, Math.sin(a) * r, 1.1, rnd() < 0.6 ? [186, 70, 64] : [226, 178, 80], 0.8); }
  }

  // florzinha miúda (raio ~ 8)
  miuda(cor = LILAS) {
    const { rnd } = this, giro = rnd() * TAU;
    for (let i = 0; i < 5; i++) this.em(0, 0, giro + i * TAU / 5, 1, () => this.petala(8.5, 5, cor, { lavada: rnd() * 0.4, macia: 0.9 }));
    for (let i = 0; i < 3; i++) this.pingo((rnd() - 0.5) * 2, (rnd() - 0.5) * 2, 0.9, [206, 120, 70], 0.8);
  }

  // botão fechado, com cálice; a base fica em (0,0)
  botao(cor = CORAL) {
    for (const [a, l] of [[-0.3, 0.3], [0.3, 0.1], [0, 0]]) this.em(0, -2, a, 1, () => this.petala(13, 4.8, [cor[1], cor[1], cor[2]], { lavada: l, estreita: 0.9, recorte: 0, macia: 1 }));
    for (const a of [-0.7, 0.7, 0]) this.em(0, 0, a, 1, () => this.folha(7, 1.8, VERDES[0]));
  }

  folha(comp, larg, cor, op = 0.9) {
    const { rnd } = this, queima = rnd() < 0.25, lado = rnd() < 0.5 ? 1 : -1;
    this.aguada({
      comp, larg: larg * 1.05, macia: Math.min(1, larg * 0.28),
      meia: (t) => larg * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, 0.78))), 0.9) + 0.02,
      tinta: (s, t, agua) => {
        let c = misturar(cor[2], cor[1], suave(0, 0.55, t + agua * 0.3));
        c = misturar(c, cor[0], suave(0.35, 1.1, t + agua * 0.25 + s * lado * 0.22));
        if (queima) c = misturar(c, [196, 138, 84], suave(0.55, 1.05, t + agua * 0.2) * 0.45);
        c = misturar(c, [226, 228, 172], Math.exp(-((s * larg) ** 2) * 9) * 0.35 * (1 - t));
        return [c, op * (0.9 + 0.1 * agua)];
      },
    });
  }

  // haste fina e curva da base (0,0) pra cima; devolve ponto e ângulo em t
  haste(comp, curva, larg = 0.75, cor = HASTE) {
    const { ctx } = this;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(0, -comp * 0.55, curva, -comp);
    ctx.strokeStyle = rgba(cor, 0.75); ctx.lineWidth = larg; ctx.stroke();
    return (t) => {
      const u = 1 - t, x = t * t * curva, y = -2 * u * t * comp * 0.55 - t * t * comp;
      const dx = 2 * t * curva, dy = -2 * (1 - 2 * t) * comp * 0.55 - 2 * t * comp;
      return [x, y, Math.atan2(dy, dx) + Math.PI / 2];
    };
  }

  // ramo com folhas; op baixa = ramo quase apagado, ao fundo
  ramo(comp, { curva = 0, cor, folhas = 3, tam = 1, op = 0.9, flor = null } = {}) {
    const { rnd } = this, c = cor ?? VERDES[Math.floor(rnd() * 3)], p = this.haste(comp, curva, 0.7, misturar(HASTE, PAPEL, 1 - op));
    for (let i = 0; i < folhas; i++) {
      const t = 0.32 + 0.56 * i / folhas, k = tam * (1.1 - t * 0.35);
      for (const s of [-1, 1]) {
        const [x, y, a] = p(Math.min(1, t + (s > 0 ? 0.09 : 0)));
        this.em(x, y, a + s * this.varia(0.85, 0.3), 1, () => this.folha(this.varia(15, 0.2) * k, this.varia(4.4, 0.22) * k, c, op));
      }
    }
    const [x, y, a] = p(1);
    this.em(x, y, a, 1, flor ?? (() => this.folha(16 * tam, 4.6 * tam, c, op)));
  }

  // espiga de pinguinhos rosados
  espiga(comp, curva, cor = CORAL) {
    const { rnd } = this, p = this.haste(comp, curva, 0.5, [186, 130, 96]);
    for (let t = 0.25; t <= 1; t += 0.045) {
      const [x, y] = p(t);
      this.pingo(x + (rnd() - 0.5) * 9 * (1.25 - t), y + (rnd() - 0.5) * 3, (2.1 - t) * (1.1 + rnd() * 0.7), misturar(cor[1], cor[2], rnd() * 0.6), 0.35 + rnd() * 0.35);
    }
  }

  // raminho seco, só traço
  avenca(comp, curva) {
    const { ctx } = this, p = this.haste(comp, curva, 0.7, [140, 104, 62]);
    for (let t = 0.2; t < 1; t += 0.075) {
      const [x, y, a] = p(t), l = comp * 0.22 * (1.15 - t);
      for (const s of [-1, 1]) this.em(x, y, a + s * 0.8, 1, () => {
        ctx.strokeStyle = rgba([150, 118, 70], 0.6); ctx.lineWidth = 0.5;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(0, -l * 0.6, -s * l * 0.25, -l); ctx.stroke();
      });
    }
  }

  // ramo pendente de florzinhas ou botões
  cacho(comp, curva, cor = CORAL, fim = 'botao') {
    const p = this.haste(comp, curva);
    for (const [t, s] of [[0.5, -1], [0.72, 1]]) {
      const [x, y, a] = p(t);
      this.em(x, y, a - s * 0.9, 1, () => this.folha(10, 2.8, VERDES[0]));
      this.em(x, y, a + s * 0.8, 0.75, () => { const q = this.haste(11, s * 3)(1); this.em(q[0], q[1], q[2], 1, () => this[fim](cor)); });
    }
    const [x, y, a] = p(1);
    this.em(x, y, a, 0.9, () => this[fim](cor));
  }
}
