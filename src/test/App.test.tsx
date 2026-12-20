import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "@/App";

describe("Página editorial Entre o Rio e a Bahia", () => {
  it("renderiza capa, capítulos e alterna entre tempo juntos e reencontro", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { name: /Entre o Rio/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/NOSSA HISTÓRIA COMEÇOU EM 15 DE SETEMBRO DE 2025/i),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Nosso reencontro/i }));
    expect(screen.getByText(/Nosso abraço já aconteceu\./i)).toBeInTheDocument();
  });

  it("navega pelo álbum, abre o bilhete e desbloqueia a mensagem secreta", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /Próxima foto/i }));
    expect(
      screen.getByText(/Eu desaprendi a viver sem você\./i),
    ).toBeInTheDocument();

    const envelope = screen.getByRole("button", { name: /Abrir bilhete/i });
    fireEvent.click(envelope);
    expect(envelope).toHaveAttribute("aria-expanded", "true");

    const heartButton = screen.getByRole("button", {
      name: /Coração secreto do título/i,
    });
    fireEvent.click(heartButton);
    fireEvent.click(heartButton);
    fireEvent.click(heartButton);

    expect(screen.getByText(/SEGREDO DESBLOQUEADO/i)).toBeInTheDocument();
  });
});
