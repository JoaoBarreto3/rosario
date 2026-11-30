// As contas do Terço da Divina Misericórdia e o que se reza em cada uma.
import { Contas, type Reza } from '../contas';
import { SINAL_DA_CRUZ } from '../rezas';
import {
  ABERTURA, DEUS_SANTO, DOLOROSA_PAIXAO, ETERNO_PAI, ORACAO_FINAL, SANGUE_E_AGUA,
} from './rezas';

export class ContaCruz extends Contas {
  readonly formato = 'cruz';
  readonly titulo = 'Início';

  get rezas(): Reza[] {
    return [SINAL_DA_CRUZ];
  }
}

export class ContaAbertura extends Contas {
  readonly formato = 'grande';
  readonly titulo = 'Abertura';

  get rezas(): Reza[] {
    return [ABERTURA, SANGUE_E_AGUA];
  }
}

// as três contas pequenas do começo: uma reza em cada
export class ContaInicial extends Contas {
  readonly formato = 'pequena';
  readonly titulo = 'Abertura';

  constructor(private readonly reza: Reza) {
    super();
  }

  get rezas(): Reza[] {
    return [this.reza];
  }
}

export class ContaEternoPai extends Contas {
  readonly formato = 'grande';

  constructor(private readonly dezena: number) {
    super();
  }

  get titulo(): string {
    return `${this.dezena}ª dezena`;
  }

  get rezas(): Reza[] {
    return [ETERNO_PAI];
  }
}

export class ContaPaixao extends Contas {
  readonly formato = 'pequena';

  constructor(private readonly dezena: number, private readonly numero: number) {
    super();
  }

  get titulo(): string {
    return `${this.dezena}ª dezena · ${this.numero} de 10`;
  }

  get rezas(): Reza[] {
    return [DOLOROSA_PAIXAO];
  }
}

export class ContaMedalha extends Contas {
  readonly formato = 'medalha';
  readonly titulo = 'Encerramento';

  get rezas(): Reza[] {
    return [DEUS_SANTO, ORACAO_FINAL];
  }
}
