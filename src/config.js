// Tudo o que dá pra ajustar sem mexer na lógica.

// ---------- CÉU ----------
export const CEU = {
  zenite:    '#283c78', // topo do céu
  meio:      '#b77ba6', // faixa rosada no meio
  horizonte: '#ffa36b', // laranja perto do horizonte
  sol:       '#ffd6a0', // cor do sol e do brilho em volta dele
  nevoa:     '#8a7d9c', // mar de névoa abaixo do horizonte
  nuvemSombra: '#5b4a78', // lado escuro das nuvens
  nuvemLuz:    '#ffc2a8', // lado das nuvens iluminado pelo sol
  nuvens: 0.72,         // quantidade de nuvens (0 = céu limpo, 1 = bem nublado)
  velocidadeNuvens: 0.02,  // deriva das nuvens (0 = paradas)
  mudancaNuvens: 1.0,      // quanto elas mudam de forma enquanto andam (0 = forma fixa)
  solAltura: 2.5,         // graus acima do horizonte
  solGiro: -16,         // graus pra esquerda (-) ou direita (+) de quem olha o rosário
};

// ---------- TAMANHOS ----------
export const R_AVE = 0.06, R_PAI = 0.085, R_MEDALHA = 0.17;
export const CRUZ_COMP = 0.84, CRUZ_BRACO_Z = 0.28, CRUZ_MEIO_BRACO = 0.24;

// ---------- FÍSICA ----------
export const DT = 1 / 120;
export const ITERACOES = 12;
export const FORCA_MOLA = 0.008;   // maior = volta mais rápido; menor = volta mais devagar
export const AMORTECIMENTO = 0.965; // menor = movimento mais "freado", sem quicar

// ---------- CORRENTE ----------
export const R_ELO = 0.016, ESP_ELO = 0.0045, PASSO_ELO = 0.032;

// ---------- CELULAR: a tela acompanha a conta da vez ----------
export const PERTO = {
  altura: 2.2,          // quanto do terço cabe na altura livre da tela
  folgaTopo: 0.75,      // no alto, desce o arco pra ele não ficar atrás das flores
  minimo: 170, maximo: 250, // px por unidade (uma conta pequena tem 0,12 de largura)
};

// ---------- MÃO ----------
export const RAIO_MAO = 0.32; // alcance da mão (mouse ou dedo) em volta do toque
export const TEMPO_PRESSAO = 500; // ms segurando a conta parada pra marcar ou desmarcar
export const FOLGA_CLIQUE = 10;   // px que o dedo pode tremer sem virar arrasto

// ---------- LUZ DAS CONTAS REZADAS ----------
export const BRILHO = {
  cor: '#ffffff',      // luz que sai da conta
  corHalo: '#fffdf2',  // luz em volta dela
  intensidade: 0.35,
  opacidadeHalo: 0.9,
  tamanhoHalo: 3,      // em relação ao tamanho da conta
  rapidez: 5,          // maior = acende mais rápido
};
