import { ApiError } from "@lib/api/client";

export function productErrorMessage(error: unknown, action: string): string {
  if (error instanceof ApiError) {
    if (error.code === "PRODUCT_HAS_LICENSES")
      return "No se puede completar la acción porque el producto tiene licencias asociadas.";
    if (error.code === "PRODUCT_NOT_FOUND")
      return "El producto ya no existe o no está disponible.";
    if (error.code === "VALIDATION_ERROR")
      return "Revisa los campos e inténtalo de nuevo.";
    return error.message;
  }

  return `No fue posible ${action}. Inténtalo de nuevo.`;
}
