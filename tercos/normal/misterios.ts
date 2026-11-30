import type { Reza } from '../contas';

const GOZOSOS = {
  nome: 'gozoso',
  misterios: [
    'A anunciação do anjo a Maria',
    'A visita de Maria a Isabel',
    'O nascimento de Jesus em Belém',
    'A apresentação de Jesus no templo',
    'O encontro de Jesus no templo',
  ],
};
const LUMINOSOS = {
  nome: 'luminoso',
  misterios: [
    'O batismo de Jesus no Jordão',
    'As bodas de Caná',
    'O anúncio do Reino e o convite à conversão',
    'A transfiguração de Jesus',
    'A instituição da Eucaristia',
  ],
};
const DOLOROSOS = {
  nome: 'doloroso',
  misterios: [
    'A agonia de Jesus no horto',
    'A flagelação de Jesus',
    'A coroação de espinhos',
    'Jesus carrega a cruz até o Calvário',
    'A crucifixão e morte de Jesus',
  ],
};
const GLORIOSOS = {
  nome: 'glorioso',
  misterios: [
    'A ressurreição de Jesus',
    'A ascensão de Jesus ao céu',
    'A vinda do Espírito Santo',
    'A assunção de Maria ao céu',
    'A coroação de Maria no céu',
  ],
};

// domingo, segunda, terça, quarta, quinta, sexta, sábado
const POR_DIA = [GLORIOSOS, GOZOSOS, DOLOROSOS, GLORIOSOS, LUMINOSOS, DOLOROSOS, GOZOSOS];

export function misterioDoDia(dezena: number): Reza {
  const { nome, misterios } = POR_DIA[new Date().getDay()];
  return { titulo: `${dezena}º mistério ${nome}`, texto: misterios[dezena - 1] };
}
