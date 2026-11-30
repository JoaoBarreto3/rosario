// Livrinho: abre o guia de como usar o app e de como rezar o terço em uso.
export class Guia {
  constructor() {
    const janela = document.getElementById('guia');
    this.titulo = document.getElementById('guiaTerco');
    this.passos = document.getElementById('guiaPassos');
    document.getElementById('bLivro').onclick = () => { janela.showModal(); janela.scrollTop = 0; };
    document.getElementById('guiaFechar').onclick = () => janela.close();
    janela.onclick = (e) => { if (e.target === janela) janela.close(); }; // tocou fora da página
  }

  atualizar(terco) {
    this.titulo.textContent = `Como rezar: ${terco.nome}`;
    this.passos.replaceChildren(...terco.guia.map((passo) => {
      const li = document.createElement('li');
      li.textContent = passo;
      return li;
    }));
  }
}
