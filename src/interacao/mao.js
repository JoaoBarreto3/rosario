// A "mão": o mouse (ou o dedo) empurra e arrasta as peças que tocar.
import * as THREE from 'three';
import { RAIO_MAO, TEMPO_PRESSAO, FOLGA_CLIQUE } from '../config.js';
import { camera, renderer } from '../cena/cena.js';
import { controles } from '../cena/enquadramento.js';

// aoTocar(conta): clique rápido; aoSegurar(conta): pressão longa.
export function criarMao({ aoTocar, aoSegurar }) {
  const raycaster = new THREE.Raycaster();
  const ponteiro = new THREE.Vector2();
  const plano = new THREE.Plane();
  const maoAgora = new THREE.Vector3(), maoAntes = new THREE.Vector3(), velMao = new THREE.Vector3();
  let rosario = null;        // o rosário em cena
  let segurando = null;      // partícula presa ao dedo/mouse
  let maoArrastando = false; // passando a mão perto do rosário
  let maoTemAnterior = false;
  const pontoArraste = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  const maisPerto = new THREE.Vector3(), afasta = new THREE.Vector3();

  function lerPonteiro(e) {
    const r = renderer.domElement.getBoundingClientRect();
    ponteiro.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ponteiro, camera);
  }
  function distanciaAoRaio(p) {
    const ray = raycaster.ray;
    const tt = Math.max(0, tmp.subVectors(p, ray.origin).dot(ray.direction));
    maisPerto.copy(ray.origin).addScaledVector(ray.direction, tt);
    return p.distanceTo(maisPerto);
  }
  function pertoDoRosario() {
    let menor = Infinity;
    for (const q of rosario.particulas) menor = Math.min(menor, distanciaAoRaio(q.p));
    return menor < RAIO_MAO * 1.4;
  }
  function posicionarMao() {
    plano.setFromNormalAndCoplanarPoint(camera.getWorldDirection(tmp).negate(), rosario.centro);
    raycaster.ray.intersectPlane(plano, maoAgora);
  }

  // empurra as peças perto da mão e passa o movimento da mão pra elas.
  // Se a mão andou muito num quadro, varre o caminho inteiro em passinhos
  // (senão um movimento rápido "pularia" por cima das contas).
  const ponteiroAntes = new THREE.Vector2(), ponteiroPasso = new THREE.Vector2();
  function empurrar(forcaVel) {
    for (const q of rosario.particulas) {
      const d = distanciaAoRaio(q.p);
      if (d >= RAIO_MAO) continue;
      const f = 1 - d / RAIO_MAO; // 1 no centro da mão, 0 na borda
      afasta.subVectors(q.p, maisPerto);
      if (afasta.lengthSq() < 1e-8) afasta.set(0, 0, 1);
      afasta.normalize();
      q.p.addScaledVector(afasta, (RAIO_MAO - d) * 0.25 * f);
      q.p.addScaledVector(velMao, forcaVel * f);
    }
  }
  function aplicar() {
    if (!maoArrastando || segurando) { maoTemAnterior = false; return; }
    raycaster.setFromCamera(ponteiro, camera);
    posicionarMao();
    if (!maoTemAnterior) {
      maoAntes.copy(maoAgora); ponteiroAntes.copy(ponteiro); maoTemAnterior = true;
      return;
    }
    velMao.subVectors(maoAgora, maoAntes);
    if (velMao.length() > 0.6) velMao.setLength(0.6);
    const passos = Math.min(24, Math.max(1, Math.ceil(ponteiro.distanceTo(ponteiroAntes) / 0.015)));
    velMao.divideScalar(passos);
    for (let i = 1; i <= passos; i++) {
      ponteiroPasso.lerpVectors(ponteiroAntes, ponteiro, i / passos);
      raycaster.setFromCamera(ponteiroPasso, camera);
      empurrar(0.8);
    }
    maoAntes.copy(maoAgora);
    ponteiroAntes.copy(ponteiro);
  }

  const projetado = new THREE.Vector3();
  function pecaPertoDoToque(e, tolerancia = 26) {
    const r = renderer.domElement.getBoundingClientRect();
    let melhor = -1, menor = tolerancia * tolerancia;
    rosario.particulas.forEach((q, i) => {
      projetado.copy(q.p).project(camera);
      const dx = (projetado.x + 1) / 2 * r.width - (e.clientX - r.left);
      const dy = (1 - projetado.y) / 2 * r.height - (e.clientY - r.top);
      const d2 = dx * dx + dy * dy;
      if (d2 < menor) { menor = d2; melhor = i; }
    });
    return melhor;
  }

  // Numa conta: clique toca, segurar parado segura, arrastar puxa.
  let dedo = null;   // ponteiro que está mexendo no rosário (os outros são ignorados)
  let pressao = null; // conta apertada que ainda não virou arrasto
  function pressionar(e, indice) {
    const { conta } = rosario.particulas[indice];
    pressao = { indice, conta, x: e.clientX, y: e.clientY, inicio: e.timeStamp,
                principal: e.button === 0, marcou: false };
    if (!pressao.principal) return;
    const esta = pressao;
    esta.relogio = setTimeout(() => { esta.marcou = true; aoSegurar(conta); }, TEMPO_PRESSAO);
  }
  function soltarPressao() {
    clearTimeout(pressao?.relogio);
    pressao = null;
  }
  // aparelho travando: o relógio disparou atrasado, mas a conta foi segurada por pouco tempo
  function desfazerSeFoiCurta(e) {
    if (!pressao?.marcou || e.timeStamp - pressao.inicio >= TEMPO_PRESSAO) return;
    aoSegurar(pressao.conta);
    pressao.marcou = false;
  }
  function puxar(indice) {
    segurando = rosario.particulas[indice];
    plano.setFromNormalAndCoplanarPoint(camera.getWorldDirection(tmp).negate(), segurando.p);
    segurando.pin = segurando.p.clone();
  }

  // segundo dedo na tela: larga o rosário e entrega os dois dedos pro zoom da câmera
  let toque = null, repassando = false;
  function virarPinca(e) {
    desfazerSeFoiCurta(e);
    soltarTudo();
    repassando = true;
    renderer.domElement.dispatchEvent(new PointerEvent('pointerdown', toque));
    repassando = false;
  }

  renderer.domElement.addEventListener('pointerdown', (e) => {
    if (repassando) return;
    if (dedo !== null) { if (e.pointerType === 'touch' && !segurando) virarPinca(e); return; }
    toque = e;
    lerPonteiro(e);
    rosario.grupo.updateMatrixWorld(true);
    const hit = raycaster.intersectObjects(rosario.clicaveis, true)[0];
    // no dedo é difícil acertar uma conta pequena: aceita a peça mais próxima do toque
    const indice = hit ? hit.object.userData.particula
                 : e.pointerType === 'touch' ? pecaPertoDoToque(e) : -1;
    if (indice >= 0) {              // apertou uma peça
      pressionar(e, indice);
    } else if (pertoDoRosario()) {  // tocou perto: passa a mão
      maoArrastando = true; maoTemAnterior = false;
    } else {
      return;                       // longe: deixa girar a câmera
    }
    dedo = e.pointerId;
    controles.enabled = false;
    renderer.domElement.setPointerCapture(e.pointerId);
  }, { capture: true });

  renderer.domElement.addEventListener('pointermove', (e) => {
    if (dedo !== null && e.pointerId !== dedo) return;
    lerPonteiro(e);
    if (pressao) {
      if (Math.hypot(e.clientX - pressao.x, e.clientY - pressao.y) <= FOLGA_CLIQUE) return;
      desfazerSeFoiCurta(e);
      puxar(pressao.indice); // mexeu: virou arrasto
      soltarPressao();
    }
    if (segurando) {
      if (raycaster.ray.intersectPlane(plano, pontoArraste)) {
        pontoArraste.y = Math.max(pontoArraste.y, segurando.chao);
        segurando.pin.copy(pontoArraste);
      }
      return;
    }
    // a mão só age enquanto o botão (ou o dedo) estiver pressionado
    if (maoArrastando) return;
    const perto = pertoDoRosario();
    renderer.domElement.style.cursor = perto ? 'grab' : 'default';
  });

  function soltarTudo() {
    dedo = null;
    soltarPressao();
    if (segurando) { segurando.pin = null; segurando = null; }
    maoArrastando = false;
    controles.enabled = true;
  }
  function terminar(e) {
    if (e.pointerId !== dedo) return;
    desfazerSeFoiCurta(e);
    if (e.type === 'pointerup' && pressao?.principal && !pressao.marcou) aoTocar(pressao.conta);
    soltarTudo();
  }
  renderer.domElement.addEventListener('pointerup', terminar);
  renderer.domElement.addEventListener('pointercancel', terminar);

  return {
    aplicar,
    get mexendo() { return !!segurando || maoArrastando; },
    usar(novo) { soltarTudo(); rosario = novo; },
  };
}
