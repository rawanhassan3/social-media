import crypto from "node:crypto";
import { ENC_ALGO, IV_LENGTH, KEY } from "../../config/config.service";

const encryptionKey = Buffer.from(KEY, "hex");
const IV_SEPARATOR = ":";

export const encrypting = (plainText: string): string => {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ENC_ALGO, encryptionKey, iv);
  const encrypted = Buffer.concat([cipher.update(plainText, "utf8"), cipher.final()]);
  return `${iv.toString("hex")}${IV_SEPARATOR}${encrypted.toString("hex")}`;
};

export const decrypting = (cipherPayload: string): string => {
  const [ivHex, encryptedHex] = cipherPayload.split(IV_SEPARATOR);
  if (!ivHex || !encryptedHex) {
    throw new Error("Malformed encrypted payload");
  }
  const decipher = crypto.createDecipheriv(
    ENC_ALGO,
    encryptionKey,
    Buffer.from(ivHex, "hex")
  );
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encryptedHex, "hex")),
    decipher.final()
  ]);
  return decrypted.toString("utf8");
};
