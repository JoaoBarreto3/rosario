// Painel que mostra a reza de uma conta.
function elemento(tag, texto) {
  const el = document.createElement(tag);
  el.textContent = texto;
  return el;
}

// painel embaixo (celular em pé) cobriria o terço; ao lado, não
const aoLado = matchMedia('(min-width: 900px), (orientation: landscape) and (max-height: 520px)');

export class PainelReza {
  // aoOcupar(px): quanto da parte de baixo da tela o painel está cobrindo
  constructor({ aoOcupar }) {
    this.aoOcupar = aoOcupar;
    this.conta = null;
    this.painel = document.getElementById('reza');
    this.titulo = document.getElementById('rezaTitulo');
    this.corpo = document.getElementById('rezaCorpo');
    document.getElementById('rezaFechar').onclick = () => this.fechar();
    addEventListener('keydown', (e) => { if (e.key === 'Escape') this.fechar(); });
    addEventListener('resize', () => this.avisarEspaco());
  }

  // conta: a que está na tela (ou null)
  mostrar(terco, conta) {
    this.conta = conta;
    this.titulo.textContent = `${terco.nome} · ${conta.titulo}`;
    this.corpo.replaceChildren(...conta.rezas.flatMap(r => [elemento('h2', r.titulo), elemento('p', r.texto)]));
    this.corpo.scrollTop = 0;
    this.painel.hidden = false;
    this.avisarEspaco();
  }

  fechar() {
    this.conta = null;
    this.painel.hidden = true;
    this.avisarEspaco();
  }

  avisarEspaco() {
    const cobre = !this.painel.hidden && !aoLado.matches;
    this.aoOcupar(cobre ? innerHeight - this.painel.getBoundingClientRect().top + 6 : 0);
  }
}
