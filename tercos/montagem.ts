import type { Contas } from './contas';

// cria as contas de 1 até "quantas"
export const repetir = <T>(quantas: number, criar: (numero: number) => T): T[] =>
  Array.from({ length: quantas }, (_, i) => criar(i + 1));

// O laço: dezenas separadas por uma conta grande. A grande da 1ª dezena não entra,
// porque ela fica no pingente, junto da medalha.
export const montarLaco = (
  dezenas: number,
  grande: (dezena: number) => Contas,
  pequena: (dezena: number, numero: number) => Contas,
): Contas[] =>
  repetir(dezenas, (dezena) => [
    ...(dezena > 1 ? [grande(dezena)] : []),
    ...repetir(10, (numero) => pequena(dezena, numero)),
  ]).flat();
