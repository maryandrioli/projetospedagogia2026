# Galeria de projetos · Pedagogia IFSP São Roque

Site estático para o GitHub Pages com as produções das turmas PED2 (Jogos, brinquedos e brincadeiras) e PED4 (Metodologias Inovadoras para a Aprendizagem). Os projetos vêm da planilha de respostas do formulário de envio e são atualizados uma vez por dia por uma rotina automática do GitHub (GitHub Actions).

Enquanto não houver projetos publicados, cada turma mostra cartões provisórios com espaços para capa, fotos, vídeo e textos.

## Arquivos

| Arquivo | Função |
| --- | --- |
| `index.html` | Página inicial: apresentação, links para PED2 e PED4, critérios e formulário de avaliação |
| `ped2.html`, `ped4.html` | Galeria de cada turma, com filtros por tipo de produção e ficha de cada projeto |
| `assets/js/config.js` | Textos das turmas, link do formulário de avaliação e número de cartões provisórios |
| `assets/js/galeria.js` | Monta os cartões e a ficha do projeto a partir de `data/projetos.json` |
| `assets/css/estilo.css` | Cores, tipografia e layout |
| `data/projetos.json` | Dados publicados (gerado automaticamente; não editar à mão) |
| `scripts/atualizar_dados.py` | Lê a planilha e gera `data/projetos.json` |
| `.github/workflows/atualizar-galeria.yml` | Executa o script todos os dias às 6h17 (horário de Brasília) |

## Como publicar

1. **Criar o repositório.** No GitHub, crie um repositório público (por exemplo, `galeria-pedagogia`) e envie todos os arquivos desta pasta, incluindo as pastas `.github` e `data`.
2. **Ativar o GitHub Pages.** Em *Settings › Pages*, escolha *Deploy from a branch*, ramo `main`, pasta `/ (root)`. O endereço será `https://maryandrioli.github.io/galeria-pedagogia/`.
3. **Publicar a aba "publico" da planilha.** Na planilha *Respostas_Galeria_2026*, a aba `publico` já copia as respostas sem os e-mails e sem as observações para a professora. Em *Arquivo › Compartilhar › Publicar na Web*, escolha a aba `publico` e o formato *Valores separados por vírgula (.csv)*, e copie o link gerado. Publique **apenas** essa aba, nunca o documento inteiro.
4. **Guardar o link no GitHub.** Em *Settings › Secrets and variables › Actions › New repository secret*, crie o segredo `GALERIA_CSV_URL` com o link do passo 3. O link fica guardado no GitHub e não aparece no site.
5. **Liberar a visualização das imagens.** O Forms guarda os arquivos enviados em uma pasta do seu Drive (botão *Ver pasta* em cada pergunta de upload). Para que as fotos apareçam na galeria, compartilhe essa pasta como *Qualquer pessoa com o link: Leitor*. Sem isso, a galeria mostra os textos, mas as imagens não carregam.
6. **Primeira atualização.** Na aba *Actions* do repositório, abra *Atualizar galeria* e clique em *Run workflow*. Depois disso, a atualização acontece sozinha todos os dias.

## Moderação antes de publicar

Entram na galeria apenas as respostas com a autorização de publicação marcada. Para aprovar projeto por projeto, acrescente na aba de respostas uma coluna com o título `Publicar` e escreva `sim` nas linhas aprovadas. Quando essa coluna existe, só as linhas com `sim` são publicadas.

## Ajustes comuns

- **Textos das turmas e perguntas norteadoras:** `assets/js/config.js`.
- **Horário da atualização diária:** linha `cron` em `.github/workflows/atualizar-galeria.yml` (horário em UTC; 9h17 UTC = 6h17 em Brasília).
- **Títulos das perguntas do formulário:** o script localiza cada coluna pelo início do título (por exemplo, "Pergunta que orientou..."). Se o início de um título mudar, ajuste a lista `COLUNAS` em `scripts/atualizar_dados.py`.
- **Teste local:** `python scripts/atualizar_dados.py respostas.csv` gera os dados a partir de um CSV baixado da aba `publico`; depois, `python -m http.server` e abra `http://localhost:8000`.

## Descrição das imagens

O script reconhece três formatos na pergunta "Descrição das imagens": blocos `Foto 1` / `Legenda:` / `Texto alternativo:` (a legenda aparece sob a foto e o texto alternativo fica no atributo `alt`); lista numerada (`1- ...`, `2- ...`); ou uma linha por foto. Uma descrição única para várias fotos é aplicada a todas. Respostas que apenas repetem o enunciado da pergunta são tratadas como vazias.

## Vídeos

Links do YouTube (de preferência "não listado") e do Google Drive são incorporados na ficha do projeto. Vídeos enviados como arquivo no formulário aparecem pelo visualizador do Drive, desde que a pasta de uploads esteja compartilhada (passo 5).
