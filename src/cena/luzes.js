// Iluminação: o próprio céu como luz ambiente, o sol e um preenchimento de frente.
import * as THREE from 'three';
import { scene, renderer } from './cena.js';
import { ceu, dirSolCeu } from './ceu.js';

// iluminação e reflexos: "fotografa" o céu em 360° uma vez e usa como luz ambiente
{
  const cenaCeu = new THREE.Scene();
  cenaCeu.add(ceu.clone());
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(cenaCeu, 0.02).texture;
  scene.environmentIntensity = 1.0;
  pmrem.dispose();
}

// luz direcional vem do mesmo lado do sol, só que mais alta (ilumina melhor as contas)
const dirSol = dirSolCeu.clone();
dirSol.y = Math.max(dirSol.y, 0.35);

// luz do sol: quente, vinda de trás → contorno dourado nas contas
const sol = new THREE.DirectionalLight(0xffc89a, 3);
sol.position.copy(dirSol).multiplyScalar(15).add(new THREE.Vector3(0, 3, 0));
sol.target.position.set(0, 3, 0);
scene.add(sol, sol.target);

// luz suave de frente, pra madeira não ficar escura contra o céu claro
const preenchimento = new THREE.DirectionalLight(0xfff0e0, 1.8);
preenchimento.position.set(1, 4, 10);
scene.add(preenchimento);
