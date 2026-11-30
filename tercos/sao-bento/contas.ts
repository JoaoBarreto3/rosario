// As contas do Terço de São Bento e o que se reza em cada uma.
import { Contas, type Reza } from '../contas';
import { CREDO, GLORIA, SALVE_RAINHA, SINAL_DA_CRUZ } from '../rezas';
import { ORACAO_DA_MEDALHA, ORACAO_FINAL, ROGAI_POR_NOS } from './rezas';

export class ContaCruz extends Contas {
  readonly formato = 'cruz';
  readonly titulo = 'Início';

  get rezas(): Reza[] {
    return [SINAL_DA_CRUZ];
  }
}

export class ContaCredo extends Contas {
  readonly formato = 'grande';
  readonly titulo = 'Abertura';

  get rezas(): Reza[] {
    return [CREDO];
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

export class ContaOracaoDaMedalha extends Contas {
  readonly formato = 'grande';

  constructor(private readonly dezena: number) {
    super();
  }

  get titulo(): string {
    return `${this.dezena}ª dezena`;
  }

  get rezas(): Reza[] {
    return [ORACAO_DA_MEDALHA];
  }
}

export class ContaRogai extends Contas {
  readonly formato = 'pequena';

  constructor(private readonly dezena: number, private readonly numero: number) {
    super();
  }

  get titulo(): string {
    return `${this.dezena}ª dezena · ${this.numero} de 10`;
  }

  // a última da dezena fecha com o Glória
  get rezas(): Reza[] {
    return this.numero < 10 ? [ROGAI_POR_NOS] : [ROGAI_POR_NOS, GLORIA];
  }
}

export class ContaMedalha extends Contas {
  readonly formato = 'medalha';
  readonly titulo = 'Encerramento';

  get rezas(): Reza[] {
    return [SALVE_RAINHA, ORACAO_FINAL];
  }
}
