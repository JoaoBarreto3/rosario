// Letra capitular pintada em aquarela, como as iniciais de manuscrito. Quadro de 100 x 100.
import { Pintor, TAU, sorteio } from './flores.js';

const FONTE = "'Goudy Bookletter', Georgia, serif";
const LADO = 100, BORDA = 7.5, DENTRO = BORDA + 0.6;
// [ponta, meio, miolo] das flores e [claro, meio, escuro] das folhas
const RUBRA = [[255, 158, 118], [238, 72, 50], [188, 24, 34]];
const CORAL = [[255, 196, 150], [246, 118, 78], [210, 48, 44]];
const FOLHAS = [
  [[150, 206, 196], [50, 128, 122], [16, 72, 92]],
  [[164, 208, 130], [58, 136, 80], [18, 84, 62]],
  [[150, 196, 226], [66, 124, 176], [24, 62, 118]],
];
const CAULE = [24, 60, 84];

// manchas de água dentro do que já está recortado
function manchas(tinta, rnd, quantas, cores, area, r, op) {
  for (let i = 0; i < quantas; i++) {
    tinta.pingo(area[0] + rnd() * area[2], area[1] + rnd() * area[3], r * (0.5 + rnd()), cores[Math.floor(rnd() * cores.length)], op * (0.4 + rnd() * 0.6));
  }
}

function moldura(ctx, tinta, rnd) {
  const a = 0.8, b = LADO - 0.8, i = BORDA, f = LADO - BORDA;
  // cada ripa: contorno em meia-esquadria, direção e cores da aguada
  const ripas = [
    [[[a, a], [b, a], [f, i], [i, i]], [a, 0, b, 0], ['#a3244f', '#e5322a', '#ee4a22', '#f39a63']],
    [[[b, a], [b, b], [f, f], [f, i]], [0, a, 0, b], ['#f28a50', '#f8b878', '#f3a25a', '#c96a68']],
    [[[a, b], [b, b], [f, f], [i, f]], [a, 0, b, 0], ['#a52c5c', '#e2562c', '#f3a02e', '#e08a5c']],
    [[[a, a], [a, b], [i, f], [i, i]], [0, a, 0, b], ['#c22a3c', '#ea5326', '#b01f4c', '#8e1d52']],
  ];
  for (const [pts, eixo, cores] of ripas) {
    const g = ctx.createLinearGradient(...eixo);
    cores.forEach((c, k) => g.addColorStop(k / (cores.length - 1), c));
    ctx.save();
    const ripa = new Path2D();
    pts.forEach(([x, y], k) => {
      const px = x + (rnd() - 0.5) * 0.7, py = y + (rnd() - 0.5) * 0.7;
      if (k) ripa.lineTo(px, py); else ripa.moveTo(px, py);
    });
    ripa.closePath();
    ctx.fillStyle = g; ctx.fill(ripa); ctx.clip(ripa);
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys);
    const area = [x0, y0, Math.max(...xs) - x0, Math.max(...ys) - y0];
    manchas(tinta, rnd, 12, [[255, 214, 150], [255, 150, 90], [150, 20, 70], [240, 60, 40]], area, 7, 0.4);
    ctx.lineWidth = 0.9; ctx.strokeStyle = 'rgba(110,16,44,.32)'; ctx.stroke(ripa); // a tinta junta na beira
    ctx.restore();
  }
  ctx.strokeStyle = 'rgba(120,40,30,.35)'; ctx.lineWidth = 0.5;
  ctx.strokeRect(i, i, f - i, f - i);
}

function fundo(ctx, tinta, rnd) {
  const t = LADO - 2 * DENTRO;
  ctx.fillStyle = '#fffaf0'; ctx.fillRect(BORDA, BORDA, LADO - 2 * BORDA, LADO - 2 * BORDA);
  // amarelo nas beiradas, que some no branco do centro
  for (let i = 0; i < 90; i++) {
    const ang = rnd() * TAU, d = 0.36 + rnd() * 0.2;
    const x = 50 + Math.max(-0.5, Math.min(0.5, Math.cos(ang) * d * 1.35)) * t, y = 50 + Math.max(-0.5, Math.min(0.5, Math.sin(ang) * d * 1.35)) * t;
    tinta.pingo(x, y, 5 + rnd() * 7, [[248, 206, 84], [250, 220, 120], [244, 178, 60], [252, 232, 160]][i % 4], 0.3 + rnd() * 0.25);
  }
}

// ramo de folhas que sobe pela lateral; lado: -1 esquerda, 1 direita
function ramagem(ctx, tinta, rnd, lado) {
  const x = 50 + lado * 34;
  const ponto = (t) => [x + lado * Math.sin(t * 5 + lado) * 3.2, 88 - t * 74];
  ctx.beginPath();
  for (let t = 0; t <= 1; t += 0.05) { const p = ponto(t); if (t) ctx.lineTo(...p); else ctx.moveTo(...p); }
  ctx.strokeStyle = `rgba(${CAULE},.85)`; ctx.lineWidth = 1; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const t = 0.06 + i * 0.125, [px, py] = ponto(t), s = i % 2 ? 1 : -1;
    const cor = FOLHAS[Math.floor(rnd() * 3)], comp = 11 + rnd() * 3.5;
    tinta.em(px, py, s * (0.75 + rnd() * 0.4), 1, () => tinta.folha(comp, 3 + rnd() * 1.2, cor, 0.95));
  }
  const [px, py] = ponto(1);
  tinta.em(px, py, -lado * 1.1, 1, () => tinta.folha(13, 4, FOLHAS[2], 0.95));
}

// rosa de pinceladas, com halo de tinta diluída
function rosinha(tinta, rnd, x, y, r, cor) {
  tinta.pingo(x, y, r * 1.5, [252, 178, 140], 0.75);
  tinta.em(x, y, rnd() * TAU, r / 26, () => {
    for (const [n, comp, larg] of [[6, 26, 12], [5, 18, 10], [4, 11, 7]]) {
      const g = rnd() * TAU;
      for (let i = 0; i < n; i++) tinta.em(0, 0, g + i * TAU / n, tinta.varia(1, 0.1), () => tinta.petala(comp, larg, cor, { recorte: 0.09, lavada: rnd() * 0.18, opaca: 0.95, macia: 1.8, alcance: 1.15 }));
    }
    tinta.pingo(0, 0, 5, [150, 20, 30], 0.5);
    for (let i = 0; i < 7; i++) { const a = rnd() * TAU, d = rnd() * 4; tinta.pingo(Math.cos(a) * d, Math.sin(a) * d, 1.6, [250, 206, 100], 0.9); }
  });
}

function letra(ctx, texto, rnd) {
  const m = ctx.getTransform(), tela = document.createElement('canvas');
  tela.width = ctx.canvas.width; tela.height = ctx.canvas.height;
  const c = tela.getContext('2d'), tinta = new Pintor(c, rnd);
  c.setTransform(m);
  // a letra do maior tamanho que cabe no meio do quadro
  c.font = `100px ${FONTE}`;
  let q = c.measureText(texto);
  const corpo = 100 * Math.min(66 / (q.actualBoundingBoxAscent + q.actualBoundingBoxDescent), 60 / (q.actualBoundingBoxLeft + q.actualBoundingBoxRight));
  c.font = `${corpo}px ${FONTE}`;
  q = c.measureText(texto);
  const x = 50 - (q.actualBoundingBoxRight - q.actualBoundingBoxLeft) / 2, y = 50 + (q.actualBoundingBoxAscent - q.actualBoundingBoxDescent) / 2;
  c.fillStyle = '#000'; c.fillText(texto, x, y);
  c.lineWidth = 1.5; c.lineJoin = 'round'; c.strokeStyle = '#000'; c.strokeText(texto, x, y);
  // índigo à esquerda, azul vivo à direita, com manchas de água
  c.globalCompositeOperation = 'source-atop';
  const g = c.createLinearGradient(26, 20, 74, 84);
  g.addColorStop(0, '#2a1650'); g.addColorStop(0.4, '#241f6e'); g.addColorStop(0.75, '#2145a6'); g.addColorStop(1, '#221f66');
  c.fillStyle = g; c.fillRect(0, 0, LADO, LADO);
  manchas(tinta, rnd, 26, [[58, 104, 206], [96, 130, 214], [34, 16, 70], [72, 40, 120]], [18, 14, 64, 72], 9, 0.45);
  // um halo claro separa a letra das flores
  ctx.save();
  ctx.shadowColor = 'rgba(255,250,238,.95)'; ctx.shadowBlur = 5 * m.a;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(tela, 0, 0); ctx.drawImage(tela, 0, 0);
  ctx.restore();
}

export function criarCapitular(texto, semente) {
  const tela = document.createElement('canvas');
  tela.width = tela.height = 288;
  const pintar = () => {
    const ctx = tela.getContext('2d'), rnd = sorteio(101 + semente * 37), tinta = new Pintor(ctx, rnd);
    ctx.setTransform(2.88, 0, 0, 2.88, 0, 0);
    ctx.clearRect(0, 0, LADO, LADO);
    ctx.save();
    ctx.beginPath(); ctx.rect(BORDA, BORDA, LADO - 2 * BORDA, LADO - 2 * BORDA); ctx.clip();
    fundo(ctx, tinta, rnd);
    ramagem(ctx, tinta, rnd, -1);
    ramagem(ctx, tinta, rnd, 1);
    for (let i = 0; i < 5; i++) tinta.em(24 + i * 13, 89 + rnd() * 2, (i % 2 ? 1 : -1) * 1.35, 1, () => tinta.folha(12, 3.4, FOLHAS[i % 3], 0.95));
    // cada capitular com as flores num arranjo
    const arranjos = [
      [[17, 58, 11, RUBRA], [84, 46, 10, CORAL], [77, 83, 11, RUBRA], [27, 85, 7.5, CORAL]],
      [[16, 40, 10, CORAL], [85, 60, 11, RUBRA], [30, 83, 11, RUBRA], [72, 86, 8, CORAL]],
      [[17, 64, 11.5, RUBRA], [84, 34, 9, CORAL], [70, 83, 11, RUBRA], [28, 86, 7.5, CORAL]],
    ];
    for (const [x, y, r, cor] of arranjos[semente % arranjos.length]) rosinha(tinta, rnd, x, y, r, cor);
    letra(ctx, texto, rnd);
    ctx.restore();
    moldura(ctx, tinta, rnd);
  };
  pintar();
  document.fonts.load(`40px ${FONTE}`).then(pintar, () => {}); // repinta quando a fonte chega
  return tela;
}
