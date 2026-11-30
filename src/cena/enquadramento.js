// Controles da câmera e enquadramento do rosário em qualquer tela.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { camera, renderer } from './cena.js';
import { larguraMoldura } from '../moldura/moldura.js';

export const controles = new OrbitControls(camera, renderer.domElement);
controles.target.set(0, 4, 0);
controles.enableDamping = true;
controles.maxPolarAngle = Math.PI / 2.05;
controles.minDistance = 2;
controles.maxDistance = 16;

// ---------- ENQUADRAMENTO: cabe o rosário em qualquer tela (celular em pé ou deitado) ----------
// Reserva o espaço da dica (em cima) e da barra de botões (embaixo) e centraliza
// o rosário no que sobra; a distância da câmera é a menor que faz ele caber.
const tamanho = new THREE.Vector3(3, 6, 1); // do rosário em cena
const barra = document.getElementById('barra'), dica = document.getElementById('dica');
let reserva = 0, reservaAlvo = 0; // px ocupados embaixo pelo painel da reza
let distIdeal = 0;
const tmpEnq = new THREE.Vector3();
function enquadrar(manterZoom = false) {
  const w = innerWidth, h = innerHeight;
  const rb = barra.getBoundingClientRect();
  const barraNoLado = rb.left > w / 2;  // celular deitado: botão à direita
  const cima = dica.getBoundingClientRect().bottom + 6;
  const baixo = Math.max(barraNoLado ? larguraMoldura + 6 : h - rb.top + 6, reserva);
  const util = Math.max(h - cima - baixo, h * 0.4);
  const larguraUtil = barraNoLado ? w - 2 * (w - rb.left + 8) : w - 2 * larguraMoldura; // mantém centralizado
  const extra = Math.abs(baixo - cima);
  const alturaTotal = h + extra;

  camera.aspect = w / alturaTotal;
  camera.setViewOffset(w, alturaTotal, 0, baixo > cima ? extra : 0, w, h);
  camera.updateProjectionMatrix();

  const tanMeio = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const margem = 1.1;
  const distAltura = tamanho.y * margem * alturaTotal / (2 * tanMeio * util);
  const distLargura = tamanho.x * margem * alturaTotal / (2 * tanMeio * larguraUtil);
  const dist = Math.max(distAltura, distLargura, 4);

  controles.maxDistance = Math.max(16, dist * 1.4);
  const dir = tmpEnq.subVectors(camera.position, controles.target).normalize();
  const zoom = manterZoom && distIdeal ? camera.position.distanceTo(controles.target) / distIdeal : 1;
  distIdeal = dist;
  camera.position.copy(controles.target).addScaledVector(dir, dist * zoom);
}
// o painel abriu ou fechou: o rosário desliza pro espaço que sobra
export function reservarEmbaixo(px) { reservaAlvo = px; }

// trocou de rosário
export function enquadrarTamanho(novo) {
  tamanho.copy(novo);
  enquadrar(true);
}

addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight);
  enquadrar(); // girou o celular ou mudou o tamanho da janela: reenquadra
});

// a fonte do nome chegou: a barra pode ter mudado de altura
document.fonts.ready.then(() => enquadrar(true));

// a câmera acompanha suavemente o ponto dado
const deslocamento = new THREE.Vector3();
export function seguir(centro) {
  if (reserva !== reservaAlvo) {
    reserva += (reservaAlvo - reserva) * 0.12;
    if (Math.abs(reservaAlvo - reserva) < 0.5) reserva = reservaAlvo;
    enquadrar(true);
  }
  deslocamento.subVectors(centro, controles.target).multiplyScalar(0.03);
  controles.target.add(deslocamento);
  camera.position.add(deslocamento);
  controles.update();
}
