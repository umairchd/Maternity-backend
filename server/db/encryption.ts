import { Prisma } from "@prisma/client";
import {
  decryptJson,
  decryptString,
  encryptJson,
  encryptString,
  isPlainJson,
} from "../utils/fieldCrypto";

type Codec = {
  encrypt: (v: unknown) => unknown;
  decrypt: (v: unknown) => unknown;
};

const STRING_CODEC: Codec = { encrypt: encryptString, decrypt: decryptString };
const JSON_CODEC: Codec = { encrypt: encryptJson, decrypt: decryptJson };

const ENCRYPTED_FIELDS: Partial<
  Record<Prisma.ModelName, Record<string, Codec>>
> = {
  User: { emergencyContacts: JSON_CODEC },
  Appointment: { notes: STRING_CODEC },
  SymptomEntry: { note: STRING_CODEC },
  DailyNote: { body: STRING_CODEC },
};

const WRITE_OPERATIONS = new Set([
  "create",
  "createMany",
  "createManyAndReturn",
  "update",
  "updateMany",
  "updateManyAndReturn",
  "upsert",
]);

function transformRow(
  row: unknown,
  fields: Record<string, Codec>,
  dir: "encrypt" | "decrypt"
): void {
  if (!isPlainJson(row) || Array.isArray(row)) return;
  const obj = row as Record<string, unknown>;
  for (const [field, codec] of Object.entries(fields)) {
    if (!(field in obj)) continue;
    const raw = obj[field];
    if (
      dir === "encrypt" &&
      isPlainJson(raw) &&
      !Array.isArray(raw) &&
      "set" in (raw as Record<string, unknown>)
    ) {
      const wrapper = raw as Record<string, unknown>;
      wrapper.set = codec.encrypt(wrapper.set);
      continue;
    }
    obj[field] = codec[dir](raw);
  }
}

function transform(
  value: unknown,
  fields: Record<string, Codec>,
  dir: "encrypt" | "decrypt"
): void {
  if (Array.isArray(value)) {
    for (const row of value) transformRow(row, fields, dir);
    return;
  }
  transformRow(value, fields, dir);
}

export const fieldEncryptionExtension = Prisma.defineExtension({
  name: "fieldEncryption",
  query: {
    $allModels: {
      async $allOperations({ model, args, query, operation }) {
        const fields = ENCRYPTED_FIELDS[model as Prisma.ModelName];
        if (!fields) return query(args);
        if (WRITE_OPERATIONS.has(operation) && isPlainJson(args)) {
          const a = args as Record<string, unknown>;
          transform(a.data, fields, "encrypt");
          transform(a.create, fields, "encrypt");
          transform(a.update, fields, "encrypt");
        }
        const result = await query(args);
        transform(result, fields, "decrypt");
        return result;
      },
    },
  },
});
