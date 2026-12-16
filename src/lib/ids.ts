import { customAlphabet } from "nanoid";

// Unambiguous alphabet (no 0/O, 1/I/L).
const code = customAlphabet("23456789ABCDEFGHJKMNPQRSTUVWXYZ", 8);

export function generateRegistrationId(prefix = "BRS") {
  return `${prefix}-${new Date().getFullYear()}-${code()}`;
}
