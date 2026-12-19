# Entre o Rio e a Bahia 💙

Página estática feita com carinho para celebrar uma história entre o Rio de Janeiro e a Bahia — com capa personalizada, contador regressivo/reencontro, playlists no Spotify, galeria em estilo álbum com zoom (lightbox) e gestos, mapa simbólico RJ ↔ BA, bilhete interativo, carta e modo secreto.

## Estrutura do Projeto

```text
entre-rio-bahiapv/
├── index.html          # Estrutura semântica, acessibilidade e meta tags
├── css/
│   └── styles.css      # Estilos artesanais, responsivos e suporte a movimento reduzido
├── js/
│   └── script.js       # Contador, carrossel/lightbox, progresso de leitura e easter egg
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
