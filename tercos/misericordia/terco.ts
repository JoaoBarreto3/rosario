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
