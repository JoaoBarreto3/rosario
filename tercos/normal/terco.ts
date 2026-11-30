import { Terco } from '../terco';
import type { Contas } from '../contas';
import { montarLaco, repetir } from '../montagem';
import { ContaAveMaria, ContaCruz, ContaMedalha, ContaPaiNosso } from './contas';

export class TercoNormal extends Terco {
  readonly id = 'normal';
  readonly nome = 'Santo Terço';
  readonly cruz = new ContaCruz();
  readonly medalha = new ContaMedalha();

  // a conta grande junto da medalha já abre o 1º mistério
  readonly pingente: Contas[] = [
    new ContaPaiNosso(),
    ...repetir(3, (n) => new ContaAveMaria(n, 3)),
    new ContaPaiNosso(1),
  ];

  readonly laco: Contas[] = montarLaco(
    5,
    (dezena) => new ContaPaiNosso(dezena),
    (dezena, n) => new ContaAveMaria(n, 10, dezena),
  );
}
