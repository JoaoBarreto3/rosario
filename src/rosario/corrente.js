// Corrente de prata: os elos entre uma peça e outra.
import * as THREE from 'three';
import { R_ELO, ESP_ELO, PASSO_ELO } from '../config.js';
import { matPrata } from './materiais.js';
import { perpendicular } from './vetores.js';

const geoElo = new THREE.TorusGeometry(R_ELO, ESP_ELO, 8, 20);
const vA = new THREE.Vector3(), vB = new THREE.Vector3();
const eY = new THREE.Vector3(), eZ = new THREE.Vector3(), m4 = new THREE.Matrix4();
const ini = new THREE.Vector3(), fim = new THREE.Vector3(), ctrl = new THREE.Vector3();
const pt = new THREE.Vector3(), tg = new THREE.Vector3(), t1 = new THREE.Vector3(), t2 = new THREE.Vector3();
const escalaElo = new THREE.Vector3(1.5, 1, 1);

export class Corrente {
  constructor({ particulas, cordas }, grupo) {
    Object.assign(this, { particulas, cordas });
    let totalElos = 0;
    for (const c of cordas) {
      c.compCorrente = c.resto - (c.ra + c.rb) * 0.9;
      c.nElos = Math.max(2, Math.round(c.compCorrente / PASSO_ELO));
      c.primeiro = totalElos;
      totalElos += c.nElos;
    }
    this.elos = new THREE.InstancedMesh(geoElo, matPrata, totalElos);
    this.elos.frustumCulled = false;
    grupo.add(this.elos);
  }

  atualizar() {
    const { particulas, cordas, elos } = this;
    for (const c of cordas) {
      const pa = particulas[c.a].p, pb = particulas[c.b].p;
      vA.subVectors(pb, pa);
      const dist = vA.length();
      if (dist < 1e-6) continue;
      vA.divideScalar(dist);
      ini.copy(pa).addScaledVector(vA, c.ra * 0.9);
      fim.copy(pb).addScaledVector(vA, -c.rb * 0.9);
      const d = ini.distanceTo(fim);
      const folga = d < c.compCorrente ? Math.sqrt(c.compCorrente ** 2 - d * d) * 0.5 : 0;
      vB.set(0, -1, 0).addScaledVector(vA, vA.y);
      if (vB.lengthSq() < 1e-4) perpendicular(vA, vB);
      vB.normalize();
      ctrl.addVectors(ini, fim).multiplyScalar(0.5).addScaledVector(vB, folga);

      for (let k = 0; k < c.nElos; k++) {
        const u = (k + 0.5) / c.nElos, s = 1 - u;
        pt.set(0, 0, 0).addScaledVector(ini, s * s).addScaledVector(ctrl, 2 * s * u).addScaledVector(fim, u * u);
        t1.subVectors(ctrl, ini).multiplyScalar(2 * s);
        t2.subVectors(fim, ctrl).multiplyScalar(2 * u);
        tg.addVectors(t1, t2);
        if (tg.lengthSq() < 1e-10) tg.copy(vA);
        tg.normalize();
        perpendicular(tg, eZ);
        eY.crossVectors(eZ, tg);
        if ((c.primeiro + k) % 2 === 0) m4.makeBasis(tg, eY, eZ);
        else m4.makeBasis(tg, eZ, eY.negate());
        m4.scale(escalaElo).setPosition(pt);
        elos.setMatrixAt(c.primeiro + k, m4);
      }
    }
    elos.instanceMatrix.needsUpdate = true;
  }

  descartar() {
    this.elos.dispose();
  }
}
