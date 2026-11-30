// Título do tutorial, no canto de cima à direita, com a conta que se reza agora.
export class Tutorial {
  constructor() {
    this.passo = document.getElementById('tutorialPasso');
  }

  atualizar(terco) {
    this.passo.textContent = terco.proxima ? `Agora: ${terco.proxima.titulo}` : 'Terço concluído';
  }

  // tentou marcar fora da ordem: o passo certo pisca
  lembrar() {
    this.passo.getAnimations().forEach((a) => a.cancel());
    this.passo.animate([{ opacity: 1 }, { opacity: 0.15 }, { opacity: 1 }], { duration: 450, iterations: 3 });
  }
}
