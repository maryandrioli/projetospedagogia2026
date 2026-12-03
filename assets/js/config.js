// Configurações da galeria. Edite aqui os textos e links sem mexer no restante do código.
window.GALERIA_CONFIG = {
  // Formulário de avaliação dos visitantes (link de resposta)
  formularioAvaliacao: 'https://docs.google.com/forms/d/e/1FAIpQLScwJXp-mOCHLH7foCpUTIbUaKBE_yT7dfbO0zTJziFTJgtaEQ/viewform',
  // Código da pergunta "Projeto avaliado", usado para abrir o formulário com o nome do projeto preenchido
  campoProjetoAvaliado: 'entry.1926665858',
  // Quantos cartões provisórios mostrar enquanto a turma ainda não tem projetos publicados
  cartoesProvisorios: 6,
  turmas: {
    PED2: {
      disciplina: 'Jogos, brinquedos e brincadeiras',
      descricao: 'Investigação coletiva sobre jogos, brinquedos, brincadeiras e espaços brincantes. Cada grupo elaborou um produto pedagógico ou cultural que articula referências teóricas, observações de campo e propostas para a prática.',
      pergunta: 'Como podemos articular teorias críticas do brincar para conceber espaços, formações continuadas e materiais pedagógicos capazes de desemparedar as infâncias e transformar a cultura escolar?',
      especificos: [
        ['modalidade', 'Modalidade do produto'],
        ['cultura', 'Cultura, território e diversidade'],
        ['campo', 'O que o campo mostrou'],
        ['conceitos', 'Conceitos centrais']
      ]
    },
    PED4: {
      disciplina: 'Metodologias Inovadoras para a Aprendizagem',
      descricao: 'Propostas para bibliotecas escolares e espaços culturais, para crianças de 5 a 9 anos, desenvolvidas no percurso de Design Thinking em parceria com a Associação Casa da Árvore, no projeto Bibliotecas Tech.',
      pergunta: 'Como podemos ampliar a disposição, o prazer e o tempo de dedicação das crianças dos anos iniciais à leitura e à escrita, de modo que as crianças com mais dificuldade se sintam seguras para participar, tentar e persistir?',
      especificos: [
        ['achado', 'Achado de campo que sustenta a proposta'],
        ['versoes', 'Versões do protótipo e o que mudou com o feedback'],
        ['dimensoes', 'As quatro dimensões do desafio'],
        ['espacos', 'Biblioteca, escola e espaço cultural'],
        ['integracao', 'Integração com bibliotecas e espaços de leitura']
      ]
    }
  }
};
