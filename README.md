# Entre o Rio e a Bahia 💙

Página editorial em React, TypeScript e Vite criada para celebrar a história de Mateus e Taynara entre o Rio de Janeiro e a Bahia.

Conta com capa emoldurada com assinatura, barra de progresso de leitura, 7 capítulos navegáveis, contador com alternância entre tempo juntos (desde 15/09/2025) e reencontro (15/11/2025), playlists do Spotify com prévia sob demanda, álbum de memórias com miniaturas/gesto/lightbox, diagrama curvo RJ e BA, bilhete em envelope interativo, carta em papelaria e mensagem secreta escondida no coração do título.

## Estrutura do Projeto

```text
entre-rio-bahiapv/
├── index.html                  # HTML raiz, meta tags Open Graph e Google Fonts
├── public/
│   ├── favicon.svg
│   ├── robots.txt
│   └── assets/img/             # Fotos locais da capa, memórias e playlists
├── src/
│   ├── App.tsx                 # Composição editorial completa e interações
│   ├── main.tsx                # Ponto de entrada React
│   ├── data/story.ts           # Fotos, legendas, playlists e capítulos
│   ├── lib/relationship.ts     # Datas (início do namoro e reencontro) e utilitários
│   ├── styles/editorial.css    # Paleta costeira, tipografia, layout e animações
│   └── test/                   # Testes unitários e de interface (Vitest)
├── vite.config.ts              # Configuração Vite enxuta (base relativa para deploy)
└── vitest.config.ts            # Configuração de testes
```

## Como rodar localmente

```bash
npm install
npm run dev
```

Outros comandos úteis:

- `npm run build`: verifica tipos TypeScript e gera o bundle final em `dist/`.
- `npm run preview`: pré-visualiza localmente o build de produção.
- `npm test`: executa os testes automatizados com Vitest.

## Como personalizar

- **Datas de tempo juntos e reencontro**: edite `RELATIONSHIP_START` e `REUNION_DATE` em `src/lib/relationship.ts` no formato `YYYY-MM-DDTHH:MM:SS-03:00`.
  - Se `REUNION_DATE` estiver no futuro, o modo de reencontro funciona como contagem regressiva.
  - Se já tiver passado, exibe a celebração do reencontro realizado.
  - Se for `null`, exibe o aviso de próximo abraço sem data definida.
- **Fotos, legendas e playlists**: edite `src/data/story.ts` e substitua os arquivos em `public/assets/img/`.
- **Textos e carta**: edite diretamente em `src/App.tsx`.

## Publicação no GitHub Pages

O repositório já inclui o workflow `.github/workflows/deploy.yml` para publicar o build (`dist/`) automaticamente a cada push na `main`. No GitHub, basta selecionar **Settings → Pages → Source: GitHub Actions**.
