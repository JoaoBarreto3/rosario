// As contas do terço normal e o que se reza em cada uma.
import { Contas, type Reza } from '../contas';
import { AVE_MARIA, CREDO, GLORIA, PAI_NOSSO, SALVE_RAINHA, SINAL_DA_CRUZ } from '../rezas';
import { O_MEU_JESUS } from './rezas';
import { misterioDoDia } from './misterios';

export class ContaCruz extends Contas {
  readonly formato = 'cruz';
  readonly titulo = 'Início';

  get rezas(): Reza[] {
    return [SINAL_DA_CRUZ, CREDO];
  }
}

export class ContaPaiNosso extends Contas {
  readonly formato = 'grande';

  // sem dezena: é a conta da abertura
  constructor(private readonly dezena?: number) {
    super();
  }

  get titulo(): string {
    return this.dezena ? `${this.dezena}º mistério` : 'Abertura';
  }

  get rezas(): Reza[] {
    return this.dezena ? [misterioDoDia(this.dezena), PAI_NOSSO] : [PAI_NOSSO];
  }
}

export class ContaAveMaria extends Contas {
  readonly formato = 'pequena';

  constructor(
    private readonly numero: number,
    private readonly total: number,
    private readonly dezena?: number,
  ) {
    super();
  }

  get titulo(): string {
    const parte = this.dezena ? `${this.dezena}º mistério` : 'Abertura';
    return `${parte} · ${this.numero} de ${this.total}`;
  }

  // a última de cada grupo fecha com o Glória (e o Ó meu Jesus, nas dezenas)
  get rezas(): Reza[] {
    if (this.numero < this.total) return [AVE_MARIA];
    return this.dezena ? [AVE_MARIA, GLORIA, O_MEU_JESUS] : [AVE_MARIA, GLORIA];
  }
}

export class ContaMedalha extends Contas {
  readonly formato = 'medalha';
  readonly titulo = 'Encerramento';

  get rezas(): Reza[] {
    return [SALVE_RAINHA];
  }
}
