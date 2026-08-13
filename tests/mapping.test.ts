import { describe, expect, it } from "vitest";
import { buildPersonPayload, getValueByPath } from "../src/mapping.js";

describe("mapping", () => {
  it("supports nested input paths", () => {
    const input = { person: { profile: { name: "Jake" } } };

    expect(getValueByPath(input, "person.profile.name")).toBe("Jake");
  });

  it("maps different combinations without depending on a fixed input shape", () => {
    const input = {
      profile: { displayName: "Sam" },
      contact: { mail: "sam@example.com" }
    };

    const payload = buildPersonPayload(input, [
      { pipedriveKey: "name", inputKey: "profile.displayName" },
      { pipedriveKey: "emails", inputKey: "contact.mail" }
    ]);

    expect(payload).toEqual({
      name: "Sam",
      emails: [{ value: "sam@example.com", primary: true }]
    });
  });

  it("does not copy missing values", () => {
    const payload = buildPersonPayload(
      { name: "Jake" },
      [
        { pipedriveKey: "name", inputKey: "name" },
        { pipedriveKey: "phones", inputKey: "phone" }
      ]
    );

    expect(payload).toEqual({ name: "Jake" });
  });
});
