# AGENTS.md - entre-rio-bahiapv

## Contexto do projeto
Site estatico editorial para Mateus e Taynara (Rio de Janeiro e Bahia), com paginas em `index.html`, estilos em `css/styles.css`, interacoes em `js/script.js` e imagens em `assets/img/`.

## Marco temporal
- Inicio do namoro: `15/09/2025` (`2025-09-15T00:00:00-03:00`).
- Ao alterar contadores ou textos de tempo, deixe claro o que e contagem desde o inicio do namoro e o que e contagem para o reencontro (`TARGET_DATE` em `js/script.js`).

## Regras de leitura
Antes de mexer em animacoes ou layout, consulte:
1. `.agents/rules/animations.md`
2. `docs/motion-catalog.md`
3. `.agents/skills/motion-patterns/SKILL.md`

## Estilo de escrita e codigo
- Escreva em portugues natural, direto e afetivo, sem tom artificial de IA.
- Nao use travessao duplo (`--` ou `—`) em textos visiveis ou copys. Prefira virgula, ponto, dois pontos ou parenteses.
- Preserve acessibilidade (`prefers-reduced-motion`, foco visivel, `aria-*`) e nao quebre seletores existentes (`#razao`, `#contador`, `#carousel`, `#lightbox`, `#easter-egg`).