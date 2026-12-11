/**
 * Configuración centralizada de la URL del API / Backend.
 * Para producción o hosting, simplemente cambia NEXT_PUBLIC_API_URL en el archivo .env
 */
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== "undefined" ? window.location.origin : "http://localhost:3000");

export default API_URL;
