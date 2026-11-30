// Ponto de entrada: cria as partes, liga umas nas outras e roda o loop.
import * as THREE from 'three';
import './moldura/moldura.js';
import { TERCOS } from '../tercos';
import { scene, camera, renderer } from './cena/cena.js';
import { atualizarCeu } from './cena/ceu.js';
import './cena/luzes.js';
import { seguir, enquadrarTamanho, reservarEmbaixo } from './cena/enquadramento.js';
import { Rosario } from './rosario/rosario.js';
import { criarMao } from './interacao/mao.js';
import { PainelReza } from './interacao/reza.js';
import { MenuRosarios } from './interacao/menu.js';
import { Guia } from './interacao/guia.js';
import { Tutorial } from './interacao/tutorial.js';
import './interacao/dica.js';
import './pwa/registrar.js';

const relogio = new THREE.Clock();
let rosario = null, anterior = 0;

const tutorial = new Tutorial();
const guia = new Guia();
const painel = new PainelReza({ aoOcupar: reservarEmbaixo });
const mao = criarMao({
  aoTocar: (conta) => painel.mostrar(rosario.terco, conta),
  aoSegurar: marcarRezada,
});
const menu = new MenuRosarios(TERCOS, { aoEscolher: usarTerco });

function usarTerco(terco) {
  const antigo = rosario?.terco;
  if (terco === antigo) return;
  if (antigo && terco.mesmoRosarioQue(antigo)) {
    rosario.trocarTerco(terco);
    if (painel.conta) painel.mostrar(terco, terco.contaNoLugarDe(antigo, painel.conta));
  } else {
    montarRosario(terco);
  }
  menu.marcar(terco);
  guia.atualizar(terco);
  tutorial.atualizar(terco);
}

// segurou uma conta: só vale na ordem
function marcarRezada(conta) {
  if (rosario.terco.alternarRezada(conta)) tutorial.atualizar(rosario.terco);
  else tutorial.lembrar();
}

// primeira vez, ou um terço com outra quantidade de contas
function montarRosario(terco) {
  rosario?.descartar();
  rosario = new Rosario(terco, anterior);
  scene.add(rosario.grupo);
  mao.usar(rosario);
  painel.fechar();
  enquadrarTamanho(rosario.tamanho);
}

function animar() {
  const t = relogio.getElapsedTime();
  const dt = t - anterior;
  anterior = t;

  atualizarCeu(t);
  rosario.fisica.moverCorpo(t);
  mao.aplicar();
  rosario.simular(t, dt, mao.mexendo);
  rosario.desenhar(dt);
  seguir(rosario, dt);

  renderer.render(scene, camera);
  requestAnimationFrame(animar);
}

usarTerco(TERCOS[0]);
animar();
