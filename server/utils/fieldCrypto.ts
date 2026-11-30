import crypto from "crypto";
import { appConfig } from "../config/app.config";
import { decodeEncryptionKey } from "./encryptionKey";

const ALGORITHM = "aes-256-gcm";
const IV_BYTES = 12;
const ENVELOPE_VERSION = 1;
const STRING_PREFIX = "enc.v1.";

export interface CipherEnvelope {
  __enc: number;
  iv: string;
  tag: string;
  ct: string;
}

let cachedKey: Buffer | null | undefined;

function key(): Buffer | null {
  if (cachedKey !== undefined) return cachedKey;
  const raw = appConfig.security.fieldEncryptionKey;
  cachedKey = raw ? decodeEncryptionKey(raw) : null;
  return cachedKey;
}

export function isFieldEncryptionEnabled(): boolean {
  return key() !== null;
}

export function isEnvelope(value: unknown): value is CipherEnvelope {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    v.__enc === ENVELOPE_VERSION &&
    typeof v.iv === "string" &&
    typeof v.tag === "string" &&
    typeof v.ct === "string"
  );
}

export function isEncryptedString(value: unknown): value is string {
  return typeof value === "string" && value.startsWith(STRING_PREFIX);
}

function seal(plaintext: string): CipherEnvelope | null {
  const k = key();
  if (!k) return null;
  const iv = crypto.randomBytes(IV_BYTES);
  const cipher = crypto.createCipheriv(ALGORITHM, k, iv);
  const ct = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  return {
    __enc: ENVELOPE_VERSION,
    iv: iv.toString("base64"),
    tag: cipher.getAuthTag().toString("base64"),
    ct: ct.toString("base64"),
  };
}

function open(envelope: CipherEnvelope): string | null {
  const k = key();
  if (!k) return null;
  try {
    const decipher = crypto.createDecipheriv(
      ALGORITHM,
      k,
      Buffer.from(envelope.iv, "base64")
    );
    decipher.setAuthTag(Buffer.from(envelope.tag, "base64"));
    return Buffer.concat([
      decipher.update(Buffer.from(envelope.ct, "base64")),
      decipher.final(),
    ]).toString("utf8");
  } catch {
    return null;
  }
}

export function isPlainJson(value: unknown): boolean {
  if (Array.isArray(value)) return true;
  if (typeof value !== "object" || value === null) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isEmptyJson(value: unknown): boolean {
  if (Array.isArray(value)) return value.length === 0;
  return Object.keys(value as Record<string, unknown>).length === 0;
}

export function encryptJson(value: unknown): unknown {
  if (value == null || isEnvelope(value) || !isPlainJson(value)) return value;
  if (isEmptyJson(value)) return value;
  return seal(JSON.stringify(value)) ?? value;
}

export function decryptJson(value: unknown): unknown {
  if (!isEnvelope(value)) return value;
  const plain = open(value);
  if (plain === null) return value;
  try {
    return JSON.parse(plain);
  } catch {
    return value;
  }
}

export function encryptString(value: unknown): unknown {
  if (typeof value !== "string" || value === "" || isEncryptedString(value)) {
    return value;
  }
  const sealed = seal(value);
  if (!sealed) return value;
  return `${STRING_PREFIX}${sealed.iv}.${sealed.tag}.${sealed.ct}`;
}

export function decryptString(value: unknown): unknown {
  if (!isEncryptedString(value)) return value;
  const [iv, tag, ct] = value.slice(STRING_PREFIX.length).split(".");
  if (!iv || !tag || ct === undefined) return value;
  return open({ __enc: ENVELOPE_VERSION, iv, tag, ct }) ?? value;
}

export function encryptStringList(value: unknown): unknown {
  if (!Array.isArray(value)) return value;
  return value.map(encryptString);
}

export function decryptStringList(value: unknown): unknown {
  if (!Array.isArray(value)) return value;
  return value.map(decryptString);
}
