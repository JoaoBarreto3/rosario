// Contas já rezadas: a peça fica branca, acende por dentro e ganha um halo.
import * as THREE from 'three';
import { BRILHO, R_AVE, R_PAI, R_MEDALHA } from '../config.js';
import { camera } from '../cena/cena.js';

function texturaHalo() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.4, 'rgba(255,255,255,0.55)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
const mapaHalo = texturaHalo();

// cópia do material que pode ir clareando até o branco (uBranco: 0 a 1)
function materialQueClareia(original) {
  const material = original.clone();
  const uBranco = { value: 0 };
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uBranco = uBranco;
    shader.fragmentShader = 'uniform float uBranco;\n' + shader.fragmentShader.replace(
      '#include <map_fragment>',
      '#include <map_fragment>\n  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), uBranco);');
  };
  material.emissive.set(BRILHO.cor);
  material.emissiveIntensity = 0;
  return { material, uBranco, metal: original.metalness };
}

const paraTras = new THREE.Vector3();

export class Brilho {
  constructor(malha, pecas, grupo) {
    this.particulas = malha.particulas;
    this.grupo = grupo;
    const { iMedalha, iCruzTopo, iCruzPe } = malha;
    this.pecas = [
      ...pecas.contas.map(({ mesh, i }) => {
        const { conta } = malha.particulas[i];
        return { malhas: [mesh], a: i, b: i, raio: conta.formato === 'grande' ? R_PAI : R_AVE };
      }),
      { malhas: pecas.medalha.children, a: iMedalha, b: iMedalha, raio: R_MEDALHA },
      { malhas: pecas.crucifixo.children, a: iCruzTopo, b: iCruzPe, raio: 0.35 },
    ];
    this.acesas = new Map(); // só cria material e halo quando a peça é marcada pela primeira vez
  }

  acender(peca) {
    const acesa = { ...materialQueClareia(peca.malhas[0].material), nivel: 0 };
    for (const m of peca.malhas) m.material = acesa.material;
    acesa.halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: mapaHalo, color: BRILHO.corHalo, transparent: true, opacity: 0, depthWrite: false,
    }));
    acesa.halo.scale.setScalar(peca.raio * 2 * BRILHO.tamanhoHalo);
    this.grupo.add(acesa.halo);
    this.acesas.set(peca, acesa);
    return acesa;
  }

  // dt em segundos: acende e apaga aos poucos
  atualizar(dt) {
    const k = 1 - Math.exp(-dt * BRILHO.rapidez);
    for (const peca of this.pecas) {
      const { rezada } = this.particulas[peca.a].conta;
      const acesa = this.acesas.get(peca) ?? (rezada ? this.acender(peca) : null);
      if (!acesa) continue;
      acesa.nivel += ((rezada ? 1 : 0) - acesa.nivel) * k;
      acesa.uBranco.value = acesa.nivel;
      acesa.material.metalness = acesa.metal * (1 - acesa.nivel);
      acesa.material.emissiveIntensity = acesa.nivel * BRILHO.intensidade;
      acesa.halo.material.opacity = acesa.nivel * BRILHO.opacidadeHalo;
      acesa.halo.visible = acesa.nivel > 0.01;
      acesa.halo.position.lerpVectors(this.particulas[peca.a].p, this.particulas[peca.b].p, 0.4);
      // um pouco atrás da peça, senão o halo corta ela no meio
      paraTras.subVectors(acesa.halo.position, camera.position).setLength(peca.raio * 1.1);
      acesa.halo.position.add(paraTras);
    }
  }

  descartar() {
    for (const { material, halo } of this.acesas.values()) {
      material.dispose();
      halo.material.dispose();
    }
  }
}
