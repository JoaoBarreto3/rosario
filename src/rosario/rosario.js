// Um rosário completo na cena: junta formato, física e visual de um terço.
import * as THREE from 'three';
import { DT } from '../config.js';
import { criarFormato } from './formato.js';
import { criarParticulas } from './particulas.js';
import { Fisica } from './fisica.js';
import { Pecas } from './pecas.js';
import { Corrente } from './corrente.js';
import { Brilho } from './brilho.js';

export class Rosario {
  constructor(terco, t) {
    this.terco = terco;
    this.grupo = new THREE.Group();
    const formato = criarFormato(terco);
    const malha = criarParticulas(terco, formato);
    this.tamanho = formato.tamanho;
    this.particulas = malha.particulas;
    this.fisica = new Fisica(malha, t);
    this.pecas = new Pecas(malha, this.grupo);
    this.corrente = new Corrente(malha, this.grupo);
    this.brilho = new Brilho(malha, this.pecas, this.grupo);
    this.acumulador = 0;
  }

  // conta da vez (a medalha, quando terminou): onde ela mora, sem contar os puxões
  get casaDaVez() {
    const conta = this.terco.proxima ?? this.terco.medalha;
    return this.particulas.find((q) => q.conta === conta).casa;
  }
  get corpo() { return this.fisica.corpo; }
  get centro() { return this.fisica.corpo.position; }
  get clicaveis() { return this.pecas.clicaveis; }

  // muda só o que se reza: o rosário em cena e as contas já rezadas continuam iguais
  trocarTerco(novo) {
    novo.herdarProgresso(this.terco);
    for (const q of this.particulas) q.conta = novo.contaNoLugarDe(this.terco, q.conta);
    this.terco = novo;
  }

  // mexendo: alguém está com a mão no rosário
  simular(t, dt, mexendo) {
    this.acumulador += Math.min(dt, 1 / 20);
    while (this.acumulador >= DT) { this.fisica.passo(t, mexendo); this.acumulador -= DT; }
  }

  desenhar(dt) {
    this.pecas.atualizar();
    this.brilho.atualizar(dt);
    this.corrente.atualizar();
  }

  // solta a memória da placa de vídeo
  descartar() {
    this.grupo.removeFromParent();
    this.corrente.descartar();
    this.brilho.descartar();
  }
}
