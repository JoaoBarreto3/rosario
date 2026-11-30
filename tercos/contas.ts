// Base de toda conta. Cada tipo de terço cria as suas (veja normal/contas.ts).

export interface Reza {
  titulo: string;
  texto: string;
}

// como a peça é desenhada (o que se reza nela fica em "rezas")
export type FormatoConta = 'pequena' | 'grande' | 'medalha' | 'cruz';

export abstract class Contas {
  abstract readonly formato: FormatoConta;
  abstract readonly titulo: string;
  abstract get rezas(): Reza[];

  rezada = false; // quem muda é o Terco, que cuida da ordem
}
