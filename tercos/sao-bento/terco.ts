import { Terco } from '../terco';
import type { Contas } from '../contas';
import { montarLaco } from '../montagem';
import { AVE_MARIA, GLORIA, PAI_NOSSO } from '../rezas';
import {
  ContaCredo, ContaCruz, ContaInicial, ContaMedalha, ContaOracaoDaMedalha, ContaRogai,
} from './contas';

export class TercoSaoBento extends Terco {
  readonly id = 'sao-bento';
  readonly nome = 'Terço de São Bento';
  readonly guia = [
    'Na cruz, faça o Sinal da Cruz.',
    'Na primeira conta grande, reze o Credo.',
    'Nas três contas pequenas, reze o Pai-Nosso, a Ave-Maria e o Glória ao Pai.',
    'A conta grande junto da medalha abre a 1ª dezena: reze a Oração da medalha.',
    'Nas dez contas pequenas, reze a invocação a São Bento em cada. Na décima, acrescente o Glória ao Pai.',
    'Faça o mesmo nas outras quatro dezenas. Cada conta grande abre a próxima.',
    'De volta à medalha, reze a Salve-Rainha e termine com a Oração a São Bento.',
  ];
  readonly cruz = new ContaCruz();
  readonly medalha = new ContaMedalha();

  readonly pingente: Contas[] = [
    new ContaCredo(),
    new ContaInicial(PAI_NOSSO),
    new ContaInicial(AVE_MARIA),
    new ContaInicial(GLORIA),
    new ContaOracaoDaMedalha(1),
  ];

  readonly laco: Contas[] = montarLaco(
    5,
    (dezena) => new ContaOracaoDaMedalha(dezena),
    (dezena, n) => new ContaRogai(dezena, n),
  );
}
