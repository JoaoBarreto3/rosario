# Rosário no céu: tutorial de como rezar o Rosário

Um rosário 3D que flutua no céu ao entardecer e responde ao toque, para rezar o terço
no navegador ou no celular. Feito com **Three.js** e **Vite**, é um PWA instalável que
funciona sem internet depois da primeira visita.

**[Abrir o rosário](https://joaobarreto3.github.io/rosario/)**

![Rosário 3D flutuando num céu ao entardecer, com guirlanda de flores e o nome Santo Terço](docs/prints/desktop.png)

## O que dá pra fazer

- **Rezar conta por conta:** toque numa conta ou na cruz para ler a reza. No Santo Terço, os mistérios seguem o dia da semana.
- **Seguir a ordem certa:** segure a conta para marcá-la como rezada; ela fica branca e acende. Cada conta só acende depois da anterior, começando na cruz; a medalha, com o encerramento próprio de cada terço (no Santo Terço, a Salve-Rainha), é sempre a última. O canto superior direito mostra a conta de agora.
- **Consultar o livrinho:** ao lado do tutorial, ensina a usar o app e a rezar o terço escolhido, passo a passo.
- **Rezar no celular com contas grandes:** a tela começa na cruz, sobe por um lado do terço conforme as contas acendem e desce pelo outro, até a medalha. A pinça mostra o terço inteiro.
- **Mexer no rosário:** puxe uma conta, passe a mão por perto, gire o céu ou dê zoom. A corrente balança e volta sozinha ao lugar.
- **Trocar de terço** pelas setas da tela ou do teclado: Santo Terço, Terço da Misericórdia e Terço de São Bento. As contas já marcadas continuam marcadas.

## Prints

| Contas rezadas | Reza da conta |
| --- | --- |
| ![Metade do rosário branca e iluminada](docs/prints/desktop-contas-rezadas.png) | ![Painel lateral com a Ave-Maria](docs/prints/desktop-reza.png) |
| **Puxando a corrente** | **Terço de São Bento** |
| ![Rosário deformado ao puxar uma conta](docs/prints/desktop-puxando.png) | ![Rosário com o nome Terço de São Bento no menu](docs/prints/desktop-sao-bento.png) |
| **Terço da Misericórdia** | **Santo Terço concluído, com a Salve-Rainha** |
| ![Rosário com o nome Terço da Misericórdia no menu](docs/prints/desktop-misericordia.png) | ![Rosário inteiro aceso e painel com a Salve-Rainha](docs/prints/desktop-concluido.png) |

### Celular

| Início | Contas rezadas | Reza | Livrinho |
| --- | --- | --- | --- |
| ![Tela inicial no celular](docs/prints/celular.png) | ![Contas rezadas no celular](docs/prints/celular-contas-rezadas.png) | ![Painel da reza no celular](docs/prints/celular-reza.png) | ![Guia aberto no celular](docs/prints/celular-guia.png) |

Prints em Chrome headless; os de celular são numa tela simulada de 390 × 844.

## Como foi feito

- **Física própria:** integração de Verlet com passo fixo de 120 Hz, ligações entre as peças, colisão e molas que levam cada uma de volta à posição original (`src/rosario/fisica.js`).
- **Céu em shader:** nuvens, sol e névoa em GLSL, sem imagens (`src/cena/ceu.js`).
- **Flores e capitular pintadas por código:** aquarela desenhada em canvas 2D, inspirada em manuscritos iluminados (`src/moldura/`).
- **Corrente com elos instanciados** (`InstancedMesh`): todos os elos saem numa única chamada de desenho.
- **Rezas separadas do 3D:** os terços são classes TypeScript em `tercos/`, sem nada de tela.
- **Offline:** o build gera o service worker com a lista dos próprios arquivos (`vite.config.js`).

## Rodar

```bash
npm install
npm run dev
```

| Comando | O que faz |
| --- | --- |
| `npm run dev` | abre em http://localhost:5173 enquanto mexe no código (no celular: `http://IP-DO-PC:5173`) |
| `npm run build` | gera o app final em `dist/` (~640 KB de código, ~190 KB comprimido) |
| `npm run preview` | testa o `dist/` em http://localhost:4173 |

## Publicar

O site sai da branch `gh-pages`, que guarda só o build. Para atualizar:

```bash
npm run build
npx gh-pages -d dist --dotfiles
```

Abrindo o link no celular, dá para adicionar à tela inicial.

## Onde fica cada coisa

```
index.html               página
tercos/                  o que se reza (sem nada de tela ou 3D)
  contas.ts              classe Contas, base de toda conta
  terco.ts               classe Terco, base de todo terço
  montagem.ts            ajuda a montar as dezenas
  rezas.ts               rezas usadas por mais de um terço
  index.ts               catálogo: os terços do menu
  normal/ misericordia/ sao-bento/   contas e rezas de cada um
src/
  main.js                cria as partes, liga umas nas outras e roda o loop
  config.js              AJUSTES: céu, tamanhos, física, brilho
  estilo.css             visual do menu, da dica e do painel
  iluminura/             setas e livrinho (SVG) e fonte do nome do terço
  moldura/               guirlanda no canto da tela, nas cores da capitular
    moldura.js           tamanho e posição
    guirlanda.js         onde vai cada flor
    capitular.js         primeira letra do nome, pintada
    flores.js            pétalas, folhas e raminhos
  cena/
    cena.js              cena, câmera e renderizador
    ceu.js + shaders/    céu desenhado pelo código
    luzes.js             iluminação e reflexos
    enquadramento.js     câmera e ajuste a cada tela
  rosario/               o 3D de um terço qualquer
    rosario.js           classe Rosario: junta tudo abaixo
    formato.js           posição original de cada peça
    particulas.js        peças e ligações, para a física
    fisica.js            simulação
    pecas.js             visual das contas, medalha e crucifixo
    corrente.js          visual dos elos
    brilho.js            contas rezadas: branco e luz
    materiais.js         madeira e prata
    vetores.js           conta de vetor compartilhada
  interacao/
    mao.js               mouse e toque
    reza.js              painel com a reza
    menu.js              nome do terço e setas pra trocar
    guia.js              livrinho: como usar o app e como rezar
    tutorial.js          título do tutorial e a conta de agora
    dica.js              texto de ajuda
  pwa/
    registrar.js         liga o modo offline
    sw.js                guarda o app no aparelho (o build preenche a lista)
public/                  ícones e manifesto do app instalável
docs/prints/             imagens deste README
dist/                    gerado pelo build (não editar)
```

Para criar outro terço, faça uma pasta em `tercos/` com as contas dele (classes que
estendem `Contas`) e um `Terco`, e acrescente uma linha em `tercos/index.ts`. Ele já
aparece no menu. Se tiver as mesmas contas dos outros, trocar muda só os textos; se não,
o rosário é remontado com a quantidade certa.

Para mudar o visual do céu, edite o bloco `CEU` em `src/config.js`.

## Créditos

- [Three.js](https://threejs.org), licença MIT.
- Fonte [Goudy Bookletter 1911](src/iluminura/goudy-LICENSE.txt), de Barry Schwartz, licença SIL OFL 1.1.
