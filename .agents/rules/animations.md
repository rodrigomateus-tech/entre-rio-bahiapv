# Regras de animacao - entre-rio-bahiapv

## O que fazer
- Use movimento curto e coerente com o clima editorial do site.
- Respeite `prefers-reduced-motion: reduce`.
- Mantenha foco em `transform`, `opacity` e `clip-path`.
- Preserve a fluidez do carrossel (`#slider`), do lightbox (`#lightbox`) e do envelope (`#messageContent`).

## O que evitar
- Nao aplique o mesmo `translateY` ou fade igual em todos os blocos.
- Nao coloque atrasos longos no `#capa` nem no `#razao`.
- Nao altere `width`, `height`, `top`, `left` ou `margin` em animacoes continuas.
- Nao adicione pacotes pesados se CSS e `IntersectionObserver` resolverem.