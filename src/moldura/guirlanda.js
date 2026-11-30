// Guirlanda de flores: só no canto de cima à esquerda, afinando em dois braços curtos.
import { Pintor, CORES, TAU, sorteio } from './flores.js';

const { CORAL, PESSEGO, ROSADO, CREME, LILAS, OURO, VERDES } = CORES;

// xFim, yFim: até onde vão os braços de cima e da lateral; faixa: grossura (px)
export function pintarGuirlanda(ctx, { xFim, yFim, faixa }) {
  const rnd = sorteio(34), tinta = new Pintor(ctx, rnd);
  const u = faixa / 62; // 1 = tamanho em que as flores foram desenhadas
  const meio = faixa * 0.55;
  const bracos = [
    { comp: xFim - faixa * 1.1, semente: 0, pos: (s, d) => [s + meio, meio + d], dir: 0 },
    { comp: yFim - faixa * 1.1, semente: 2, pos: (s, d) => [meio + d, s + meio], dir: Math.PI / 2 },
  ];
  const onda = (s, b) => (Math.sin(s / (faixa * 0.55) + b.semente) * 0.12 + Math.sin(s / (faixa * 0.23)) * 0.035) * faixa;

  // [pintura, tamanho], na ordem do canto pra ponta
  const flores = [], apagados = [], folhagem = [], finos = [];
  const ordem = [
    [[() => tinta.rosa(CREME, ROSADO), 0.98], [() => tinta.silvestre(CORAL), 0.98], [() => tinta.violeta(), 1], [() => tinta.silvestre(PESSEGO), 0.85], [() => tinta.miuda(LILAS), 1.4]],
    [[() => tinta.silvestre(ROSADO), 1.02], [() => tinta.rosa(CREME, CORAL), 0.98], [() => tinta.violeta(), 1], [() => tinta.rosa(CREME, ROSADO), 0.9], [() => tinta.silvestre(OURO), 0.8]],
  ];

  bracos.forEach((b, q) => {
    const ang = b.dir + Math.PI / 2; // os ramos são desenhados pra cima
    let s = faixa * 1.0, i = 0;
    while (s < b.comp - faixa * 0.3) {
      const t = s / b.comp, lado = i % 2 ? 1 : -1;  // t: 0 = canto, 1 = ponta
      const [pintar, esc] = ordem[q][i % 5];
      const k = u * esc * (0.9 - 0.22 * t);
      const [x, y] = b.pos(s, onda(s, b) + lado * faixa * 0.1);
      flores.push({ x, y, k, pintar, ang: rnd() * TAU, acha: 0.82 + rnd() * 0.18, giro: rnd() * TAU });
      const tam = u * (1.05 - 0.25 * t);
      for (const l of [-1, 1]) {
        const a = ang + l * (0.6 + rnd() * 0.6);
        folhagem.push(() => tinta.em(x, y, a, tam, () => tinta.ramo(38 + rnd() * 10, { curva: l * -10, folhas: 2 + (rnd() < 0.5) })));
      }
      const av = ang + Math.PI + lado * (0.5 + rnd() * 0.5), ap = ang + lado * 1.5;
      folhagem.push(() => tinta.em(x, y, av, tam, () => tinta.ramo(34, { curva: lado * 8, folhas: 2, cor: VERDES[i % 4] })));
      apagados.push(() => tinta.em(x, y, ap, tam * 1.15, () => tinta.ramo(44, { curva: lado * 10, folhas: 3, op: 0.35 })));
      const e = (i + q) % 4;
      finos.push(() => tinta.em(x, y, ang - lado * 0.8, tam, () => {
        if (e === 0) tinta.espiga(56, 12);
        else if (e === 1) tinta.cacho(50, -10, CORAL);
        else if (e === 2) tinta.espiga(52, -12, ROSADO);
        else tinta.cacho(46, 10, LILAS, 'miuda');
      }));
      s += faixa * (0.82 + 0.2 * t) * (0.95 + rnd() * 0.1); i++;
    }
    // a ponta: ramos que se abrem e somem
    const p = Math.min(s - faixa * 0.45, b.comp), [x, y] = b.pos(p, onda(p, b));
    finos.push(() => {
      tinta.em(x, y, ang - 0.25, u * 0.9, () => tinta.avenca(62, 10));
      tinta.em(x, y, ang + 0.15, u * 0.85, () => tinta.ramo(52, { curva: -10, folhas: 3, cor: VERDES[q ? 3 : 2], tam: 0.8 }));
      tinta.em(x, y, ang + 0.6, u * 0.85, () => tinta.cacho(40, -8, LILAS, 'miuda'));
    });
    // a haste que costura tudo, bem fina
    ctx.beginPath();
    for (let r = 0; r < p; r += 3) {
      const [px, py] = b.pos(r, onda(r, b));
      if (r) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.strokeStyle = 'rgba(128,118,66,.45)'; ctx.lineWidth = 0.8 * u; ctx.lineJoin = 'round'; ctx.stroke();
  });

  // o canto
  for (let j = 0; j < 7; j++) {
    const a = j * TAU / 7 + rnd() * 0.4;
    folhagem.push(() => tinta.em(meio, meio, a, u * 1.1, () => tinta.ramo(40 + rnd() * 8, { curva: (rnd() - 0.5) * 20, folhas: 3 })));
  }
  finos.push(() => tinta.em(meio, meio, Math.PI * 0.75, u, () => tinta.espiga(74, 12)));
  finos.push(() => tinta.em(meio, meio, Math.PI * 0.62, u, () => tinta.ramo(62, { curva: 10, folhas: 2, tam: 0.8, cor: VERDES[2] })));
  flores.push({ x: meio, y: meio, k: u * 1.08, pintar: () => tinta.silvestre(CORAL), ang: 0.3, acha: 0.95, giro: 0.6 });

  for (const camada of [apagados, folhagem, finos]) camada.forEach((f) => f());
  flores.sort((a, b) => a.k - b.k);
  for (const { x, y, k, pintar, ang, acha, giro } of flores) {
    // papel claro por baixo, pra folha não aparecer através da pétala
    tinta.pingo(x, y, k * 16, [255, 248, 236], 0.8);
    ctx.save();
    ctx.translate(x, y); ctx.rotate(giro); ctx.scale(k, k * acha); ctx.rotate(ang - giro); // flor um pouco de lado
    pintar();
    ctx.restore();
  }
}
