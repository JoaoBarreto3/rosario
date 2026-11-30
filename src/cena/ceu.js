// Céu desenhado pelo código (sem imagens). As cores ficam em config.js.
import * as THREE from 'three';
import { CEU } from '../config.js';
import { scene } from './cena.js';
import vertexShader from './shaders/ceu.vert.glsl?raw';
import fragmentShader from './shaders/ceu.frag.glsl?raw';

const graus = THREE.MathUtils.degToRad;
export const dirSolCeu = new THREE.Vector3().setFromSphericalCoords(
  1, graus(90 - CEU.solAltura), Math.PI + graus(-CEU.solGiro)); // atrás do rosário (-z)

export const ceu = new THREE.Mesh(
  new THREE.SphereGeometry(1, 32, 16),
  new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false,
    uniforms: {
      uZenite: { value: new THREE.Color(CEU.zenite) },
      uMeio: { value: new THREE.Color(CEU.meio) },
      uHorizonte: { value: new THREE.Color(CEU.horizonte) },
      uSol: { value: new THREE.Color(CEU.sol) },
      uNevoa: { value: new THREE.Color(CEU.nevoa) },
      uNuvemSombra: { value: new THREE.Color(CEU.nuvemSombra) },
      uNuvemLuz: { value: new THREE.Color(CEU.nuvemLuz) },
      uDirSol: { value: dirSolCeu },
      uNuvens: { value: CEU.nuvens },
      uTempo: { value: 0 },
      uMudanca: { value: CEU.mudancaNuvens },
    },
    vertexShader,
    fragmentShader,
  })
);
ceu.frustumCulled = false;
ceu.renderOrder = -1;
scene.add(ceu);

export function atualizarCeu(t) {
  ceu.material.uniforms.uTempo.value = t * CEU.velocidadeNuvens;
}
