import { ApiError } from "@lib/api/client";

export function licenseErrorMessage(error: unknown, action: string): string {
  if (error instanceof ApiError) {
    if (error.code === "LICENSE_IN_USE")
      return "No se puede editar una licencia con activaciones activas.";
    if (error.code === "LICENSE_HAS_ACTIVATIONS")
      return "No se puede eliminar una licencia que tiene activaciones.";
    if (error.code === "LICENSE_NOT_FOUND")
      return "La licencia ya no existe o no está disponible.";
    if (error.code === "VALIDATION_ERROR")
      return "Revisa los campos e inténtalo de nuevo.";
    return error.message;
  }
  return `No fue posible ${action}. Inténtalo de nuevo.`;
}
