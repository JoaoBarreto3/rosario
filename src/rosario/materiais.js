// Materiais: madeira e prata.
import * as THREE from 'three';

function texturaMadeira(base, veio) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 90; i++) {
    g.strokeStyle = veio;
    g.globalAlpha = 0.06 + Math.random() * 0.28;
    g.lineWidth = 0.5 + Math.random() * 2.5;
    g.beginPath();
    const y0 = Math.random() * 256;
    for (let x = 0; x <= 512; x += 8) {
      const y = y0 + Math.sin(x * 0.02 + i) * 6 + Math.sin(x * 0.07 + i * 3) * 2;
      x === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export const matMadeira = new THREE.MeshPhysicalMaterial({
  map: texturaMadeira('#7a4524', '#2b140a'),
  roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.35,
});
export const matPrata = new THREE.MeshPhysicalMaterial({ color: 0xdfe3e8, metalness: 1, roughness: 0.18 });
