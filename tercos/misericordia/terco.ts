import { Terco } from '../terco';
import type { Contas } from '../contas';
import { montarLaco } from '../montagem';
import { AVE_MARIA, CREDO, PAI_NOSSO } from '../rezas';
import {
  ContaAbertura, ContaCruz, ContaEternoPai, ContaInicial, ContaMedalha, ContaPaixao,
} from './contas';

export class TercoMisericordia extends Terco {
  readonly id = 'misericordia';
  readonly nome = 'Terço da Misericórdia';
  readonly guia = [
    'Na cruz, faça o Sinal da Cruz.',
    'Na primeira conta grande, reze a oração de abertura e três vezes o Ó Sangue e Água.',
    'Nas três contas pequenas, reze o Pai-Nosso, a Ave-Maria e o Credo.',
    'A conta grande junto da medalha abre a 1ª dezena: reze o Eterno Pai.',
    'Nas dez contas pequenas, reze Pela Sua dolorosa Paixão em cada.',
    'Faça o mesmo nas outras quatro dezenas. Cada conta grande abre a próxima.',
    'De volta à medalha, reze três vezes o Deus Santo e termine com a oração final.',
  ];
  readonly cruz = new ContaCruz();
  readonly medalha = new ContaMedalha();

  readonly pingente: Contas[] = [
    new ContaAbertura(),
    new ContaInicial(PAI_NOSSO),
    new ContaInicial(AVE_MARIA),
    new ContaInicial(CREDO),
    new ContaEternoPai(1),
  ];

  readonly laco: Contas[] = montarLaco(
    5,
    (dezena) => new ContaEternoPai(dezena),
    (dezena, n) => new ContaPaixao(dezena, n),
  );
}
