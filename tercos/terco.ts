import type { Contas } from './contas';

// Base de todo terço: quais contas ele tem, sempre na ordem em que se reza.
export abstract class Terco {
  abstract readonly id: string;
  abstract readonly nome: string;
  abstract readonly guia: string[]; // como rezar, passo a passo (o livrinho)
  abstract readonly cruz: Contas;
  abstract readonly pingente: Contas[]; // da cruz até a medalha
  abstract readonly medalha: Contas;
  abstract readonly laco: Contas[];     // a volta toda, sem a medalha

  // todas as contas, na ordem em que se reza
  get contas(): Contas[] {
    return [this.cruz, ...this.pingente, ...this.laco, this.medalha];
  }

  // a próxima conta a rezar (undefined quando o terço terminou)
  get proxima(): Contas | undefined {
    return this.contas.find((c) => !c.rezada);
  }

  // Marca só a próxima conta e desmarca só a última rezada: a ordem nunca tem buraco.
  // Devolve se deu certo.
  alternarRezada(conta: Contas): boolean {
    const ultima = this.contas.filter((c) => c.rezada).at(-1);
    if (conta !== this.proxima && conta !== ultima) return false;
    conta.rezada = !conta.rezada;
    return true;
  }

  // dá pra rezar os dois no mesmo rosário?
  mesmoRosarioQue(outro: Terco): boolean {
    const desenho = (t: Terco) => [t.pingente, t.laco].map((p) => p.map((c) => c.formato).join()).join('|');
    return desenho(this) === desenho(outro);
  }

  // a conta deste terço que ocupa o lugar da conta de outro
  contaNoLugarDe(outro: Terco, conta: Contas): Contas {
    return this.contas[outro.contas.indexOf(conta)];
  }

  // continua de onde o outro parou
  herdarProgresso(outro: Terco): void {
    for (const conta of outro.contas) this.contaNoLugarDe(outro, conta).rezada = conta.rezada;
  }
}
