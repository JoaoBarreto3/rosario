// Conta de vetor usada pelas peças e pela corrente.
import * as THREE from 'three';

export const Y = new THREE.Vector3(0, 1, 0);
const X = new THREE.Vector3(1, 0, 0);

// um vetor unitário perpendicular a t
export function perpendicular(t, saida) {
  return saida.crossVectors(t, Math.abs(t.y) < 0.9 ? Y : X).normalize();
}
