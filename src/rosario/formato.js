// Formato de um rosário: a "posição de casa" de cada peça, num plano em pé.
import * as THREE from 'three';
import { R_AVE, R_PAI, R_MEDALHA, CRUZ_COMP, CRUZ_BRACO_Z, CRUZ_MEIO_BRACO } from '../config.js';

export const raioDe = (tipo) => tipo === 'medalha' ? R_MEDALHA : tipo === 'grande' ? R_PAI : R_AVE;
function espaco(ta, tb) {
  if (ta === 'medalha' || tb === 'medalha') return 0.12;
  if (ta === 'grande' || tb === 'grande') return 0.15;
  return 0.035;
}

// laço em forma de gota, com a ponta (medalha) embaixo
function curvaGota(escala) {
  const pontos = [];
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    pontos.push(new THREE.Vector3(1.2 * Math.sin(a) * (1 - 0.45 * Math.cos(a)), -2.2 * Math.cos(a), 0)
      .multiplyScalar(escala));
  }
  return new THREE.CatmullRomCurve3(pontos, true);
}

// distribui as peças ao longo da curva, ajustando os espaços pra fechar a volta
function posicionarLaco(tipos) {
  const n = tipos.length, esp = [];
  let somaD = 0, somaE = 0;
  for (let i = 0; i < n; i++) {
    somaD += raioDe(tipos[i]) * 2;
    esp[i] = espaco(tipos[i], tipos[(i + 1) % n]);
    somaE += esp[i];
  }
  // terço com contas demais pro laço normal: o laço cresce
  let curva = curvaGota(1);
  const escala = (somaD + somaE) / curva.getLength();
  if (escala > 1) curva = curvaGota(escala);
  const comp = curva.getLength();
  const fator = (comp - somaD) / somaE;

  let s = 0;
  return tipos.map((tipo, i) => {
    if (i > 0) s += raioDe(tipos[i - 1]) + esp[i - 1] * fator + raioDe(tipo);
    return curva.getPointAt(s / comp);
  });
}

// pingente reto para baixo
function posicionarPingente(tipos, casaMedalha) {
  let y = casaMedalha.y - R_MEDALHA, anterior = 'medalha';
  return tipos.map((tipo) => {
    y -= espaco(anterior, tipo) * 0.7 + raioDe(tipo);
    const casa = new THREE.Vector3(0, y, 0);
    y -= raioDe(tipo);
    anterior = tipo;
    return casa;
  });
}

export function criarFormato(terco) {
  const contasLaco = [terco.medalha, ...terco.laco];
  const contasPingente = [...terco.pingente].reverse(); // desenhado da medalha pra cruz
  const casaLaco = posicionarLaco(contasLaco.map(c => c.formato));
  const casaPingente = posicionarPingente(contasPingente.map(c => c.formato), casaLaco[0]);

  const yTopo = casaPingente.at(-1).y - raioDe(contasPingente.at(-1).formato) - 0.1;
  const casaCruz = {
    topo:  new THREE.Vector3(0, yTopo, 0),
    pe:    new THREE.Vector3(0, yTopo - CRUZ_COMP, 0),
    braco: new THREE.Vector3(CRUZ_MEIO_BRACO, yTopo - CRUZ_BRACO_Z, 0),
  };

  // centraliza o desenho na origem (pra girar em volta do meio)
  const todos = [...casaLaco, ...casaPingente, casaCruz.topo, casaCruz.pe, casaCruz.braco];
  const caixa = new THREE.Box3().setFromPoints(todos);
  const meio = caixa.getCenter(new THREE.Vector3());
  todos.forEach(p => p.sub(meio));
  // com folga pelo balanço e pela grossura das peças — usado pra enquadrar
  const tamanho = caixa.getSize(new THREE.Vector3()).addScalar(0.5);

  return { contasLaco, contasPingente, casaLaco, casaPingente, casaCruz, tamanho };
}
