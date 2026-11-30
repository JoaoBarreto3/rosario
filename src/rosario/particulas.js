// Partículas (uma por peça) e as ligações entre elas.
import { raioDe } from './formato.js';

export function criarParticulas(terco, formato) {
  const { contasLaco, contasPingente, casaLaco, casaPingente, casaCruz } = formato;

  // (o chão não é desenhado: a física já segura cada peça na altura q.chao)
  const particulas = [];
  function novaParticula(casa, raioColisao, massa, alturaChao, conta) {
    particulas.push({
      casa: casa.clone(),      // posição no formato original (local)
      p: casa.clone(), o: casa.clone(),
      r: raioColisao, w: 1 / massa, chao: alturaChao,
      pin: null, grupo: -1,
      conta,                   // a conta do terço (reza e se já foi rezada)
    });
    return particulas.length - 1;
  }

  const cordas = [], rigidas = []; // a, b: índices em "particulas"

  const nLaco = contasLaco.length;
  const idxLaco = casaLaco.map((c, i) => {
    const t = contasLaco[i].formato;
    return t === 'medalha' ? novaParticula(c, 0.11, 4, 0.02, contasLaco[i])
                           : novaParticula(c, raioDe(t), t === 'grande' ? 2.5 : 1, raioDe(t), contasLaco[i]);
  });
  const iMedalha = idxLaco[0];
  for (let i = 0; i < nLaco; i++) {
    const a = idxLaco[i], b = idxLaco[(i + 1) % nLaco];
    cordas.push({ a, b, ra: raioDe(contasLaco[i].formato), rb: raioDe(contasLaco[(i + 1) % nLaco].formato),
                  resto: casaLaco[i].distanceTo(casaLaco[(i + 1) % nLaco]) });
  }

  const idxPingente = [];
  {
    let anterior = iMedalha, tipoAnt = 'medalha';
    casaPingente.forEach((c, k) => {
      const t = contasPingente[k].formato;
      const id = novaParticula(c, raioDe(t), t === 'grande' ? 2.5 : 1, raioDe(t), contasPingente[k]);
      cordas.push({ a: anterior, b: id, ra: raioDe(tipoAnt), rb: raioDe(t),
                    resto: particulas[anterior].casa.distanceTo(c) });
      idxPingente.push(id);
      anterior = id; tipoAnt = t;
    });
  }

  const iCruzTopo  = novaParticula(casaCruz.topo, 0.035, 2.5, 0.02, terco.cruz);
  const iCruzPe    = novaParticula(casaCruz.pe, 0.035, 2.5, 0.02, terco.cruz);
  const iCruzBraco = novaParticula(casaCruz.braco, 0.035, 2.5, 0.02, terco.cruz);
  [iCruzTopo, iCruzPe, iCruzBraco].forEach(i => particulas[i].grupo = 1);
  const iUltimaConta = idxPingente[idxPingente.length - 1];
  cordas.push({ a: iUltimaConta, b: iCruzTopo, ra: particulas[iUltimaConta].r, rb: 0.03,
                resto: particulas[iUltimaConta].casa.distanceTo(casaCruz.topo) });
  for (const [a, b] of [[iCruzTopo, iCruzPe], [iCruzTopo, iCruzBraco], [iCruzPe, iCruzBraco]]) {
    rigidas.push({ a, b, resto: particulas[a].casa.distanceTo(particulas[b].casa) });
  }

  return { particulas, cordas, rigidas, idxLaco, iMedalha, idxPingente, iCruzTopo, iCruzPe, iCruzBraco };
}
