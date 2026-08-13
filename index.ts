import "dotenv/config";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createClient } from "./src/pipedrive.js";
import { buildPersonPayload } from "./src/mapping.js";
import type { InputData, Mapping, PipedrivePerson } from "./src/types.js";

export type { InputData, Mapping, PipedrivePerson };

export async function syncPdPerson(): Promise<PipedrivePerson> {
  const inputData = await readJson<InputData>("mappings/inputData.json");
  const mappings = await readJson<Mapping[]>("mappings/mappings.json");

  const payload = buildPersonPayload(inputData, mappings);
  const name = payload.name;

  if (typeof name !== "string" || !name.trim()) {
    throw new Error("The mapping must provide a non-empty Pipedrive 'name' field.");
  }

  const client = createClient();
  const existing = await client.findPersonByName(name.trim());

  const person = existing
    ? await client.updatePerson(existing.id, payload)
    : await client.createPerson(payload);

  console.log(`Pipedrive person ${person.id}: ${person.name}`);
  return person;
}

async function readJson<T>(relativePath: string): Promise<T> {
  const filePath = resolve(process.cwd(), relativePath);
  const content = await readFile(filePath, "utf8");
  return JSON.parse(content) as T;
}

if (process.argv[1] && process.argv[1].endsWith("index.ts")) {
  syncPdPerson().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Sync failed: ${message}`);
    process.exitCode = 1;
  });
}
