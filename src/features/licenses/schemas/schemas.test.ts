import { describe, expect, it } from "vitest";
import { licenseSchema } from "./schemas";

describe("licenseSchema", () => {
  const permanent = {
    productID: "p1",
    type: "PERMANENT",
    validationMode: "OFFLINE_SIGNED",
    expiresAt: "",
    maxActivations: 1,
  } as const;

  it("acepta una licencia permanente sin expiración", () => {
    expect(licenseSchema.safeParse(permanent).success).toBe(true);
  });

  it("exige una expiración futura para una suscripción", () => {
    const result = licenseSchema.safeParse({
      ...permanent,
      type: "SUBSCRIPTION",
      expiresAt: "2000-01-01T00:00",
    });
    expect(result.success).toBe(false);
    if (!result.success)
      expect(
        result.error.issues.some((issue) => issue.path[0] === "expiresAt"),
      ).toBe(true);
  });
});
