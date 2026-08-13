import { describe, expect, it, vi } from "vitest";
import { createClient } from "../src/pipedrive.js";

function response(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}

describe("Pipedrive client", () => {
  it("finds a person using an exact name search", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
      response({
        success: true,
        data: [{ id: 42, name: "Jake" }]
      })
    );

    const client = createClient({
      apiKey: "test-key",
      companyDomain: "example",
      fetcher
    });

    const person = await client.findPersonByName("Jake");

    expect(person).toEqual({ id: 42, name: "Jake" });
    expect(fetcher).toHaveBeenCalledTimes(1);

    const url = new URL(String(fetcher.mock.calls[0][0]));
    expect(url.pathname).toBe("/api/v2/persons/search");
    expect(url.searchParams.get("exact_match")).toBe("true");
  });

  it("throws a useful error for an API failure", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
      response({ success: false, error: "Invalid API token" }, 401)
    );

    const client = createClient({
      apiKey: "bad-key",
      companyDomain: "example",
      fetcher
    });

    await expect(client.findPersonByName("Jake")).rejects.toThrow(
      "Pipedrive API request failed: Invalid API token"
    );
  });
});
