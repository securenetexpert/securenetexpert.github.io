// Opções e perguntas do aplicativo. Nenhuma API externa é chamada.

const TIPOS = ['Livro', 'HQ', 'Mangá', 'Bíblia ou estudo religioso', 'Acadêmico ou técnico', 'Ensaio ou biografia', 'Outro'];
const FORMATOS = ['Físico', 'E-book', 'PDF', 'Online', 'Audiolivro'];
const STATUS = { quero: 'Quero ler', lendo: 'Lendo', pausado: 'Pausado', concluido: 'Concluído', abandonado: 'Abandonado' };

// singular, plural, gênero (para "terminei a edição 3" / "terminei o capítulo 3")
const UNIDADES = {
  pagina: ['página', 'páginas', 'a'],
  capitulo: ['capítulo', 'capítulos', 'o'],
  volume: ['volume', 'volumes', 'o'],
  edicao: ['edição', 'edições', 'a'],
  passagem: ['passagem', 'passagens', 'a'],
  porcento: ['por cento', '%', 'o'],
  livre: ['trecho', 'trechos', 'o'],
};

const NOTAS = {
  frase: 'Frase marcante',
  impressao: 'Impressão',
  interpretacao: 'Interpretação',
  duvida: 'Dúvida',
  reflexao: 'Reflexão',
  ideia: 'Ideia',
  relacao: 'Relação com outra obra ou experiência',
  observacao: 'Personagem, argumento ou acontecimento',
};
const NOTAS_CURTAS = { frase: 'Frases', impressao: 'Impressões', interpretacao: 'Interpretações', duvida: 'Dúvidas', reflexao: 'Reflexões', ideia: 'Ideias', relacao: 'Relações', observacao: 'Observações' };

const INICIAIS = [
  'O que você espera encontrar nesta obra?',
  'Por que decidiu começar essa leitura agora?',
  'O que você já pensa sobre o tema?',
];
const FINAIS = [
  'Suas expectativas foram atendidas?',
  'Sua interpretação mudou ao longo da leitura?',
  'Algum personagem, argumento ou conceito ganhou outro significado?',
  'Qual foi a maior contribuição dessa leitura?',
  'O que você levará consigo depois de concluir a obra?',
];

// Funcionam para qualquer material, mesmo sem informação nenhuma sobre ele.
const UNIVERSAIS = [
  ['O que aconteceu ou foi apresentado nesta parte?', 'observacao'],
  ['O que chamou sua atenção, mesmo que pareça um detalhe?', 'impressao'],
  ['Qual foi a sua principal interpretação?', 'interpretacao'],
  ['Alguma passagem fez você questionar algo em que acreditava?', 'reflexao'],
  ['Existe alguma frase que gostaria de guardar?', 'frase'],
  ['Existe alguma dúvida que gostaria de investigar depois?', 'duvida'],
  ['Você consegue relacionar essa leitura com alguma experiência sua?', 'relacao'],
  ['Que outra obra, conversa ou ideia isso trouxe à memória?', 'relacao'],
  ['Se fosse contar esta parte a alguém querido, por onde começaria?', 'impressao'],
];
const POR_TIPO = {
  'HQ': [
    ['O que o desenho contou que as palavras não disseram?', 'interpretacao'],
    ['Em qual quadro você parou por mais tempo? O que havia nele?', 'impressao'],
  ],
  'Mangá': [
    ['O que mudou no ritmo das páginas quando a tensão aumentou?', 'observacao'],
    ['Que expressão ou silêncio disse mais do que o diálogo?', 'impressao'],
  ],
  'Bíblia ou estudo religioso': [
    ['Que palavra ou imagem se repete neste texto?', 'observacao'],
    ['O que este texto parece pedir de quem lê?', 'reflexao'],
  ],
  'Acadêmico ou técnico': [
    ['Como você explicaria o conceito central a alguém de fora da área?', 'interpretacao'],
    ['Que evidência sustenta o argumento, e ela convenceu você?', 'reflexao'],
  ],
  'Ensaio ou biografia': [
    ['Qual é a tese desta parte, dita com as suas palavras?', 'interpretacao'],
  ],
};

const vazio = () => ({ v: 1, nome: '', convites: 'sempre', bemvindo: false, foto: '', pastas: [], obras: [], notas: [] });
