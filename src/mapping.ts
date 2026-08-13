import type { InputData, Mapping } from "./types.js";

const ARRAY_FIELDS = new Set(["emails", "phones"]);

export function getValueByPath(source: InputData, path: string): unknown {
  return path.split(".").reduce<unknown>((current, key) => {
    if (current === null || current === undefined || typeof current !== "object") {
      return undefined;
    }

    return (current as Record<string, unknown>)[key];
  }, source);
}

export function setValueByPath(
  target: Record<string, unknown>,
  path: string,
  value: unknown
): void {
  const parts = path.split(".");
  let current = target;

  for (let index = 0; index < parts.length - 1; index += 1) {
    const part = parts[index];

    if (
      !Object.prototype.hasOwnProperty.call(current, part) ||
      typeof current[part] !== "object" ||
      current[part] === null ||
      Array.isArray(current[part])
    ) {
      current[part] = {};
    }

    current = current[part] as Record<string, unknown>;
  }

  current[parts[parts.length - 1]] = value;
}

export function buildPersonPayload(
  inputData: InputData,
  mappings: Mapping[]
): Record<string, unknown> {
  const payload: Record<string, unknown> = {};

  for (const mapping of mappings) {
    if (!mapping.pipedriveKey || !mapping.inputKey) {
      continue;
    }

    const value = getValueByPath(inputData, mapping.inputKey);

    // A missing source value should not overwrite an existing Pipedrive field.
    if (value === undefined || value === null || value === "") {
      continue;
    }

    if (ARRAY_FIELDS.has(mapping.pipedriveKey)) {
      payload[mapping.pipedriveKey] = Array.isArray(value)
        ? value
        : [{ value: String(value), primary: true }];
      continue;
    }

    setValueByPath(payload, mapping.pipedriveKey, value);
  }

  return payload;
}
