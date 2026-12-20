// Inicio do namoro (horario de Brasilia / America/Sao_Paulo)
export const RELATIONSHIP_START = "2025-09-15T00:00:00-03:00";

// Marco do reencontro (data confirmada, horario aproximado).
// Para uma proxima contagem regressiva, basta atualizar para uma data futura ou null.
export const REUNION_DATE: string | null = "2025-11-15T12:45:00-03:00";

export function timeParts(
  now: number,
  date: string,
  countdown = false,
): [string, string, string, string] {
  const difference = countdown ? Date.parse(date) - now : now - Date.parse(date);
  const seconds = Math.max(0, Math.floor(difference / 1000));

  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  return [
    String(days).padStart(2, "0"),
    String(hours).padStart(2, "0"),
    String(minutes).padStart(2, "0"),
    String(remainingSeconds).padStart(2, "0"),
  ];
}

export function photoIndex(current: number, delta: number, count: number): number {
  return (((current + delta) % count) + count) % count;
}
