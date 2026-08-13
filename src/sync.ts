import { createClient } from "./pipedrive.js";
import { buildPersonPayload } from "./mapping.js";
import type { InputData, Mapping, PipedrivePerson } from "./types.js";

export async function syncPdPerson(
  inputData: InputData,
  mappings: Mapping[]
): Promise<PipedrivePerson> {
  const client = createClient();
  const payload = buildPersonPayload(inputData, mappings);

  const name = payload.name;

  if (typeof name !== "string" || !name.trim()) {
    throw new Error("The mapping must provide a non-empty Pipedrive 'name' field.");
  }

  const existing = await client.findPersonByName(name.trim());

  if (existing) {
    return client.updatePerson(existing.id, payload);
  }

  return client.createPerson(payload);
}
