import { describe, expect, it } from "vitest";
import type { Activation } from "@lib/types/licenses";
import { sortActivationsByLastValidation } from "./queries";

const activation = (id: string, lastValidationAt: string): Activation => ({
  id,
  licenseID: "license-1",
  deviceFingerprint: `fingerprint-${id}`,
  deviceName: `device-${id}`,
  status: "ACTIVE",
  activatedAt: "2026-08-01T00:00:00.000Z",
  lastValidationAt,
});

describe("sortActivationsByLastValidation", () => {
  it("ordena de la validación más reciente a la más antigua sin mutar la lista", () => {
    const activations = [
      activation("old", "2026-08-01T10:00:00.000Z"),
      activation("new", "2026-08-03T10:00:00.000Z"),
      activation("middle", "2026-08-02T10:00:00.000Z"),
    ];

    expect(sortActivationsByLastValidation(activations).map(({ id }) => id)).toEqual([
      "new",
      "middle",
      "old",
    ]);
    expect(activations.map(({ id }) => id)).toEqual(["old", "new", "middle"]);
  });
});
