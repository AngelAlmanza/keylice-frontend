import { z } from "zod";
import type { ProductInput } from "../../lib/types/products";

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "El nombre debe tener al menos 3 caracteres.")
    .max(255, "El nombre no puede superar 255 caracteres."),
  code: z
    .string()
    .min(1, "El código es obligatorio.")
    .max(20, "El código no puede superar 20 caracteres.")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Usa sólo minúsculas, números y guiones simples, sin espacios.",
    ),
  description: z
    .string()
    .trim()
    .max(255, "La descripción no puede superar 255 caracteres."),
});

export type ProductFormInput = z.infer<typeof productSchema>;
export type { ProductInput };
