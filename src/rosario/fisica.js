// Física (Verlet) + molas que puxam cada peça de volta para casa.
import * as THREE from 'three';
import { ITERACOES, FORCA_MOLA, AMORTECIMENTO } from '../config.js';

const tmp = new THREE.Vector3(), alvo = new THREE.Vector3();

function corrigir(q1, q2, resto, soEsticado) {
  tmp.subVectors(q2.p, q1.p);
  const d = tmp.length();
  if (d < 1e-6 || (soEsticado && d <= resto)) return;
  const w1 = q1.pin ? 0 : q1.w, w2 = q2.pin ? 0 : q2.w;
  const soma = w1 + w2;
  if (soma === 0) return;
  const k = (d - resto) / (d * soma);
  q1.p.addScaledVector(tmp, w1 * k);
  q2.p.addScaledVector(tmp, -w2 * k);
}

export class Fisica {
  // t: instante atual, pra já nascer no lugar certo da flutuação
  constructor({ particulas, cordas, rigidas }, t) {
    Object.assign(this, { particulas, cordas, rigidas });
    this.intensidadeMola = 1;          // 0 = solto, 1 = segurando o formato
    this.corpo = new THREE.Object3D(); // "corpo" invisível que flutua
    this.moverCorpo(t);
    for (const q of particulas) { this.casaNoMundo(q, q.p); q.o.copy(q.p); }
  }

  casaNoMundo(q, saida) {
    return saida.copy(q.casa).applyMatrix4(this.corpo.matrixWorld);
  }

  // posição e rotação do corpo mudam com o tempo
  moverCorpo(t) {
    const { corpo } = this;
    corpo.position.set(0.1 * Math.sin(t * 0.37), 4 + 0.15 * Math.sin(t * 0.9), 0);
    corpo.rotation.set(0.06 * Math.sin(t * 0.5), 0.35 * Math.sin(t * 0.25), 0.04 * Math.sin(t * 0.43));
    corpo.updateMatrixWorld(true);
  }

  passo(t, mexendo) {
    const { particulas, cordas, rigidas } = this;
    // a mola vai ligando/desligando suave
    // enquanto você segura, a "mágica" quase desliga e ele se move como uma corrente
    // solta no espaço; quando solta, ela volta aos poucos e ele desliza pra casa
    const meta = mexendo ? 0.05 : 1;
    const rapidez = meta < this.intensidadeMola ? 0.05 : 0.0025; // desliga rápido, religa devagar
    this.intensidadeMola += (meta - this.intensidadeMola) * rapidez;
    const k = FORCA_MOLA * this.intensidadeMola * this.intensidadeMola; // começa bem fraco: arranque suave

    for (let i = 0; i < particulas.length; i++) {
      const q = particulas[i];
      if (q.pin) { q.o.copy(q.p); q.p.copy(q.pin); continue; }

      tmp.subVectors(q.p, q.o).multiplyScalar(AMORTECIMENTO);
      q.o.copy(q.p);
      q.p.add(tmp);

      // mola: puxa pra posição original (com um leve "respirar")
      this.casaNoMundo(q, alvo);
      alvo.z += 0.012 * Math.sin(t * 1.3 + i * 0.4);
      q.p.lerp(alvo, k);
    }

    for (let it = 0; it < ITERACOES; it++) {
      for (const c of cordas)  corrigir(particulas[c.a], particulas[c.b], c.resto, true);
      for (const c of rigidas) corrigir(particulas[c.a], particulas[c.b], c.resto, false);
      if (it % 2 === 0) {
        for (let i = 0; i < particulas.length; i++) {
          const a = particulas[i];
          for (let j = i + 1; j < particulas.length; j++) {
            const b = particulas[j];
            if (a.grupo >= 0 && a.grupo === b.grupo) continue;
            const minimo = a.r + b.r;
            const dx = b.p.x - a.p.x, dy = b.p.y - a.p.y, dz = b.p.z - a.p.z;
            const d2 = dx * dx + dy * dy + dz * dz;
            if (d2 >= minimo * minimo || d2 < 1e-10) continue;
            corrigir(a, b, minimo, false);
          }
        }
      }
      for (const q of particulas) if (q.p.y < q.chao) q.p.y = q.chao;
    }

    for (const q of particulas) {
      if (q.pin) continue;
      if (q.p.y <= q.chao + 1e-4) {
        q.o.x = q.p.x - (q.p.x - q.o.x) * 0.8;
        q.o.z = q.p.z - (q.p.z - q.o.z) * 0.8;
        if (q.o.y < q.p.y) q.o.y = q.p.y;
      }
    }
  }
}
