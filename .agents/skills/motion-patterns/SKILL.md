---
name: motion-patterns
description: Padroes de movimento e contagem temporal para o site entre-rio-bahiapv.
---

# Motion Patterns

## Contagem desde 15/09/2025 (America/Sao_Paulo)
Use esta base em `js/script.js` quando precisar exibir o tempo de namoro junto do reencontro:

```js
const NAMORO_START = new Date("2025-09-15T00:00:00-03:00");

function diffDesdeNamoro(agora = new Date()) {
  const diffMs = Math.max(0, agora.getTime() - NAMORO_START.getTime());
  const totalSegundos = Math.floor(diffMs / 1000);
  const dias = Math.floor(totalSegundos / 86400);
  const horas = Math.floor((totalSegundos % 86400) / 3600);
  const minutos = Math.floor((totalSegundos % 3600) / 60);
  const segundos = totalSegundos % 60;
  return { dias, horas, minutos, segundos };
}