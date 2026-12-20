# AGENTS.md - entre-rio-bahiapv

## Contexto do projeto
Aplicação editorial enxuta em React + TypeScript + Vite para Mateus e Taynara (Rio de Janeiro e Bahia), com entrada em `index.html` e `src/main.tsx`, página principal em `src/App.tsx`, dados em `src/data/story.ts`, lógica temporal em `src/lib/relationship.ts`, estilos em `src/styles/editorial.css` e imagens em `public/assets/img/`.

## Marco temporal
- Início do namoro: `15/09/2025` (`RELATIONSHIP_START` = `2025-09-15T00:00:00-03:00` em `src/lib/relationship.ts`).
- Reencontro: `15/11/2025` por volta das `12h45` (`REUNION_DATE` = `2025-11-15T12:45:00-03:00` em `src/lib/relationship.ts`).
- Ao alterar contadores ou textos de tempo, deixe claro o que é contagem desde o início do namoro e o que é contagem ou registro do reencontro.

## Regras de leitura
Antes de mexer em animações ou layout, consulte:
1. `.agents/rules/animations.md`
2. `docs/motion-catalog.md`
3. `.agents/skills/motion-patterns/SKILL.md`

## Estilo de escrita e código
- Escreva em português natural, direto e afetivo, sem tom artificial de IA.
- Não use travessão duplo (`--` ou `—`) em textos visíveis ou copys. Prefira vírgula, ponto, dois pontos ou parênteses.
- Preserve acessibilidade (`prefers-reduced-motion`, foco visível, `aria-*`) e não quebre seletores existentes (`#razao`, `#contador`, `#carousel`, `#lightbox`, `#easter-egg`).
