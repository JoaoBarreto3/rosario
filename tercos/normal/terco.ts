import { Terco } from '../terco';
import type { Contas } from '../contas';
import { montarLaco, repetir } from '../montagem';
import { ContaAveMaria, ContaCruz, ContaMedalha, ContaPaiNosso } from './contas';

export class TercoNormal extends Terco {
  readonly id = 'normal';
  readonly nome = 'Santo Terço';
  readonly guia = [
    'Na cruz, faça o Sinal da Cruz e reze o Credo.',
    'Na primeira conta grande, reze o Pai-Nosso; nas três pequenas, uma Ave-Maria em cada. Depois da terceira, reze o Glória ao Pai.',
    'A conta grande junto da medalha abre o 1º mistério: leia e medite o mistério do dia e reze o Pai-Nosso.',
    'Nas dez contas pequenas, reze uma Ave-Maria em cada. Na décima, acrescente o Glória ao Pai e o Ó meu Jesus.',
    'Faça o mesmo nos outros quatro mistérios. Cada conta grande abre o próximo.',
    'De volta à medalha, termine com a Salve-Rainha.',
  ];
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
