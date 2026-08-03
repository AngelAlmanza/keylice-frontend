import { z } from "zod";

export const licenseTypes = ["PERMANENT", "SUBSCRIPTION"] as const;
export const validationModes = ["OFFLINE_SIGNED", "ONLINE_PERIODIC"] as const;

export const licenseSchema = z
  .object({
    productID: z.string().min(1, "Selecciona un producto."),
    type: z.enum(licenseTypes),
    validationMode: z.enum(validationModes),
    expiresAt: z.string(),
    maxActivations: z.coerce
      .number()
      .int("Ingresa un número entero.")
      .min(1, "El límite debe ser al menos 1."),
  })
  .superRefine((input, context) => {
    if (input.type === "PERMANENT" && input.expiresAt) {
      context.addIssue({
        code: "custom",
        path: ["expiresAt"],
        message:
          "Las licencias permanentes no pueden tener fecha de expiración.",
      });
    }
    if (input.type === "SUBSCRIPTION") {
      if (!input.expiresAt)
        context.addIssue({
          code: "custom",
          path: ["expiresAt"],
          message: "Selecciona una fecha de expiración.",
        });
      else if (new Date(input.expiresAt).getTime() <= Date.now())
        context.addIssue({
          code: "custom",
          path: ["expiresAt"],
          message: "La fecha de expiración debe estar en el futuro.",
        });
    }
  });

export type LicenseFormInput = z.infer<typeof licenseSchema>;
