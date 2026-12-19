# Entre o Rio e a Bahia 💙

Página estática de estética editorial e artesanal criada para celebrar uma história entre o Rio de Janeiro e a Bahia — com capa em tela cheia, navegação discreta, contador regressivo/reencontro, playlists do Spotify com prévia sob demanda, álbum de memórias com miniaturas e lightbox, mapa curvo RJ ↔ BA, bilhete em envelope interativo, carta em papelaria e segredo escondido no título.

## Estrutura do Projeto

```text
entre-rio-bahiapv/
├── index.html          # Estrutura semântica em capítulos, acessibilidade e meta tags
├── css/
│   └── styles.css      # Design editorial responsivo, paleta costeira e transições suaves
├── js/
│   └── script.js       # Navegação ativa, contador, prévia Spotify, álbum/lightbox e easter egg
└── assets/
    └── img/            # Imagens hospedadas localmente e otimizadas
```

## Como personalizar

- **Data do contador**: altere `TARGET_DATE` no topo de `js/script.js` no formato `YYYY-MM-DDTHH:MM:SS-03:00`.
  - Se a data estiver no futuro, o contador funciona em modo regressivo.
  - Se a data já tiver passado, exibe a celebração do reencontro e o tempo decorrido desde então.
- **Fotos**: substitua os arquivos em `assets/img/` mantendo os nomes (ou atualize os caminhos em `index.html` e `css/styles.css`).
- **Textos, carta e playlists**: edite diretamente nas seções correspondentes do `index.html`.

## Como abrir ou publicar

- **Localmente**: abra `index.html` no navegador ou utilize um servidor local (como a extensão Live Server).
- **GitHub Pages**: em *Settings → Pages*, selecione a branch `main` e a pasta raiz (`/ (root)`).
