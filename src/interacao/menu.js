import { criarCapitular } from '../moldura/capitular.js';

// Nome do terço em uso, com setas pra trocar (as do teclado também valem).
export class MenuRosarios {
  constructor(tercos, { aoEscolher }) {
    this.tercos = tercos;
    this.aoEscolher = aoEscolher;
    this.atual = 0;
    // todos os nomes ficam no mesmo lugar e só um aparece: as setas não andam ao trocar
    this.nomes = tercos.map((terco, i) => criarNome(terco.nome, i));
    document.getElementById('nomeTerco').replaceChildren(...this.nomes);

    document.getElementById('bAnterior').onclick = () => this.andar(-1);
    document.getElementById('bProximo').onclick = () => this.andar(1);
    addEventListener('keydown', (e) => {
      if (document.querySelector('dialog[open]')) return; // lendo o guia
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowLeft') this.andar(-1);
      if (e.key === 'ArrowRight') this.andar(1);
    });
  }

  andar(passo) {
    const total = this.tercos.length;
    this.aoEscolher(this.tercos[(this.atual + passo + total) % total]);
  }

  // mostra o nome do terço em uso
  marcar(terco) {
    this.atual = this.tercos.indexOf(terco);
    this.nomes.forEach((nome, i) => nome.classList.toggle('ativo', i === this.atual));
  }
}

// o nome, com a primeira letra como capitular iluminada
function criarNome(texto, i) {
  const parte = (classe, conteudo) => {
    const el = document.createElement('span');
    el.className = classe;
    el.textContent = conteudo;
    el.setAttribute('aria-hidden', 'true');
    return el;
  };
  const inteiro = parte('leitor', texto); // o leitor de tela lê o nome inteiro
  inteiro.removeAttribute('aria-hidden');
  const nome = document.createElement('div');
  nome.className = 'nome';
  const capitular = parte('capitular', '');
  capitular.append(criarCapitular(texto[0], i));
  nome.append(inteiro, capitular, parte('resto', texto.slice(1)));
  return nome;
}
