import { describe, expect, it } from "vitest";
import {
  photoIndex,
  RELATIONSHIP_START,
  REUNION_DATE,
  timeParts,
} from "@/lib/relationship";

describe("Nossa história (lógica temporal e álbum)", () => {
  it("conta o tempo decorrido desde 15/09/2025 no fuso de São Paulo", () => {
    expect(
      timeParts(Date.parse("2025-09-16T01:02:03-03:00"), RELATIONSHIP_START),
    ).toEqual(["01", "01", "02", "03"]);
  });

  it("faz contagem regressiva para um reencontro e zera ao chegar na data", () => {
    expect(
      timeParts(
        Date.parse("2025-09-15T00:00:00-03:00"),
        "2025-09-16T01:02:03-03:00",
        true,
      ),
    ).toEqual(["01", "01", "02", "03"]);

    expect(
      timeParts(
        Date.parse("2025-09-17T00:00:00-03:00"),
        "2025-09-16T01:02:03-03:00",
        true,
      ),
    ).toEqual(["00", "00", "00", "00"]);
  });

  it("reconhece o reencontro de 15/11/2025 como já realizado", () => {
    expect(REUNION_DATE?.slice(0, 10)).toBe("2025-11-15");
    expect(
      Date.parse(REUNION_DATE!) < Date.parse("2026-12-20T00:00:00-03:00"),
    ).toBe(true);
  });

  it("faz a navegação circular do álbum de cinco fotos nas duas direções", () => {
    expect(photoIndex(4, 1, 5)).toBe(0);
    expect(photoIndex(0, -1, 5)).toBe(4);
  });
});
