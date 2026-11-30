// Visual das peças: contas, medalha e crucifixo.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { R_AVE, R_PAI, R_MEDALHA, CRUZ_COMP, CRUZ_BRACO_Z, CRUZ_MEIO_BRACO } from '../config.js';
import { matMadeira, matPrata } from './materiais.js';
import { Y, perpendicular } from './vetores.js';

// as formas são criadas uma vez só e reaproveitadas por todos os rosários
const geoAve = new THREE.SphereGeometry(R_AVE, 20, 14);
const geoPai = new THREE.SphereGeometry(R_PAI, 24, 16);

function modelarMedalha() {
  const disco = new THREE.Mesh(new THREE.CylinderGeometry(R_MEDALHA, R_MEDALHA, 0.03, 64), matPrata);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(R_MEDALHA - 0.005, 0.012, 16, 64), matPrata);
  aro.rotation.x = Math.PI / 2;
  // cruz latina: braços e topo do mesmo tamanho, parte de baixo mais comprida;
  // o cruzamento sobe um pouco (yc) pra cruz inteira ficar centralizada no disco
  const w = 0.022;           // meia largura das hastes
  const cima = 0.072, braco = 0.072, baixo = 0.12;
  const yc = (baixo - cima) / 2;
  const forma = new THREE.Shape();
  [[-w, yc + cima], [w, yc + cima], [w, yc + w], [braco, yc + w], [braco, yc - w], [w, yc - w],
   [w, yc - baixo], [-w, yc - baixo], [-w, yc - w], [-braco, yc - w], [-braco, yc + w], [-w, yc + w]]
    .forEach(([x, y], i) => i === 0 ? forma.moveTo(x, y) : forma.lineTo(x, y));
  const geoRelevo = new THREE.ExtrudeGeometry(forma, {
    depth: 0.008, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 3,
  });
  const frente = new THREE.Mesh(geoRelevo, matPrata);
  frente.rotation.x = -Math.PI / 2; frente.position.y = 0.015;
  const verso = new THREE.Mesh(geoRelevo, matPrata);
  verso.rotation.x = Math.PI / 2; verso.rotation.z = Math.PI; verso.position.y = -0.015;
  return [disco, aro, frente, verso];
}

function modelarCrucifixo() {
  const esp = 0.04, topo = 0.06, compV = CRUZ_COMP - 0.06, compH = CRUZ_MEIO_BRACO * 2, larg = 0.07;
  const haste = new THREE.Mesh(new RoundedBoxGeometry(larg, esp, compV, 4, 0.015), matPrata);
  haste.position.set(0, 0, topo + compV / 2);
  const braco = new THREE.Mesh(new RoundedBoxGeometry(compH, esp, larg, 4, 0.015), matPrata);
  braco.position.set(0, 0, CRUZ_BRACO_Z);
  const geoPonta = new THREE.SphereGeometry(0.042, 24, 16);
  const pontas = [[0, topo], [0, topo + compV], [-compH / 2, CRUZ_BRACO_Z], [compH / 2, CRUZ_BRACO_Z]]
    .map(([x, z]) => { const p = new THREE.Mesh(geoPonta, matPrata); p.position.set(x, 0, z); p.scale.y = 0.6; return p; });
  const centro = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, esp + 0.02, 40), matPrata);
  centro.position.set(0, 0, CRUZ_BRACO_Z);
  const argola = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.007, 12, 24), matPrata);
  argola.rotation.y = Math.PI / 2;
  argola.position.set(0, 0, 0.02);
  // áreas invisíveis um pouco maiores: a cruz é fina e difícil de acertar com o clique
  const alvoHaste = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, compV + 0.16));
  alvoHaste.position.copy(haste.position);
  const alvoBraco = new THREE.Mesh(new THREE.BoxGeometry(compH + 0.16, 0.2, 0.2));
  alvoBraco.position.copy(braco.position);
  alvoHaste.visible = alvoBraco.visible = false;
  return [haste, braco, ...pontas, centro, argola, alvoHaste, alvoBraco];
}

const MODELO_MEDALHA = modelarMedalha(), MODELO_CRUCIFIXO = modelarCrucifixo();

function copiarModelo(modelo, particula) {
  const grupo = new THREE.Group();
  for (const m of modelo) {
    const copia = m.clone();
    copia.userData.particula = particula;
    grupo.add(copia);
  }
  grupo.matrixAutoUpdate = false;
  return grupo;
}

const vA = new THREE.Vector3(), q4 = new THREE.Quaternion();
const eX = new THREE.Vector3(), eY = new THREE.Vector3(), eZ = new THREE.Vector3();

export class Pecas {
  constructor(malha, grupo) {
    this.malha = malha;
    const { idxLaco, idxPingente, iMedalha, iCruzTopo, iCruzPe } = malha;
    const n = idxLaco.length;
    this.contas = [
      ...idxLaco.slice(1).map((i, k) => this.criarConta(i, idxLaco[k], idxLaco[(k + 2) % n])),
      ...idxPingente.map((i, k) => this.criarConta(i, idxPingente[k - 1] ?? iMedalha, idxPingente[k + 1] ?? iCruzTopo)),
    ];
    this.medalha = copiarModelo(MODELO_MEDALHA, iMedalha);
    this.crucifixo = copiarModelo(MODELO_CRUCIFIXO, iCruzPe);
    this.clicaveis = [...this.contas.map(c => c.mesh), this.medalha, this.crucifixo];
    grupo.add(...this.clicaveis);
  }

  criarConta(i, ant, prox) {
    const grande = this.malha.particulas[i].conta.formato === 'grande';
    const mesh = new THREE.Mesh(grande ? geoPai : geoAve, matMadeira);
    mesh.userData.particula = i;
    const giro = new THREE.Quaternion().setFromAxisAngle(Y, Math.random() * 6.28);
    return { mesh, i, ant, prox, giro };
  }

  atualizar() {
    const { particulas, idxLaco, iMedalha, idxPingente, iCruzTopo, iCruzPe, iCruzBraco } = this.malha;
    const { contas, medalha, crucifixo } = this;

    for (const c of contas) {
      c.mesh.position.copy(particulas[c.i].p);
      vA.subVectors(particulas[c.prox].p, particulas[c.ant].p);
      if (vA.lengthSq() > 1e-8) {
        q4.setFromUnitVectors(Y, vA.normalize());
        c.mesh.quaternion.copy(q4).multiply(c.giro);
      }
    }

    {
      const pm = particulas[iMedalha].p;
      eX.subVectors(particulas[idxLaco[1]].p, particulas[idxLaco.at(-1)].p);
      if (eX.lengthSq() < 1e-8) eX.set(1, 0, 0);
      eX.normalize();
      eZ.subVectors(particulas[idxPingente[0]].p, pm);
      eZ.addScaledVector(eX, -eZ.dot(eX));
      if (eZ.lengthSq() < 1e-8) perpendicular(eX, eZ);
      eZ.normalize();
      eY.crossVectors(eZ, eX);
      medalha.matrix.makeBasis(eX, eY, eZ).setPosition(pm);
    }

    {
      const t = particulas[iCruzTopo].p, p = particulas[iCruzPe].p, b = particulas[iCruzBraco].p;
      eZ.subVectors(p, t).normalize();
      eX.subVectors(b, t);
      eX.addScaledVector(eZ, -eX.dot(eZ)).normalize();
      eY.crossVectors(eZ, eX);
      crucifixo.matrix.makeBasis(eX, eY, eZ).setPosition(t);
    }
  }
}
