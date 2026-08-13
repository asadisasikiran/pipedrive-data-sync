import type { PipedrivePerson, PipedriveResponse } from "./types.js";

export interface PipedriveClient {
  findPersonByName(name: string): Promise<PipedrivePerson | null>;
  createPerson(payload: Record<string, unknown>): Promise<PipedrivePerson>;
  updatePerson(id: number, payload: Record<string, unknown>): Promise<PipedrivePerson>;
}

interface ClientOptions {
  apiKey: string;
  companyDomain: string;
  fetcher?: typeof fetch;
}

function getConfig(): ClientOptions {
  const apiKey = process.env.PIPEDRIVE_API_KEY;
  const companyDomain = process.env.PIPEDRIVE_COMPANY_DOMAIN;

  if (!apiKey) {
    throw new Error("PIPEDRIVE_API_KEY is not set.");
  }

  if (!companyDomain) {
    throw new Error("PIPEDRIVE_COMPANY_DOMAIN is not set.");
  }

  return {
    apiKey,
    companyDomain: companyDomain.replace(/^https?:\/\//, "").replace(/\.pipedrive\.com\/?$/, ""),
    fetcher: fetch
  };
}

export function createClient(options?: ClientOptions): PipedriveClient {
  const config = options ?? getConfig();
  const fetcher = config.fetcher ?? fetch;
  const baseUrl = `https://${config.companyDomain}.pipedrive.com/api/v2`;

  async function request<T>(
    path: string,
    init: RequestInit = {}
  ): Promise<T> {
    const url = new URL(`${baseUrl}${path}`);
    url.searchParams.set("api_token", config.apiKey);

    const response = await fetcher(url, {
      ...init,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...init.headers
      }
    });

    const raw = await response.text();
    let body: unknown = undefined;

    if (raw) {
      try {
        body = JSON.parse(raw) as unknown;
      } catch {
        throw new Error(`Pipedrive returned invalid JSON (HTTP ${response.status}).`);
      }
    }

    if (!response.ok) {
      const apiError =
        typeof body === "object" &&
        body !== null &&
        "error" in body &&
        typeof body.error === "string"
          ? body.error
          : `HTTP ${response.status}`;

      throw new Error(`Pipedrive API request failed: ${apiError}`);
    }

    return body as T;
  }

  return {
    async findPersonByName(name: string): Promise<PipedrivePerson | null> {
      const params = new URLSearchParams({
        term: name,
        fields: "name",
        exact_match: "true",
        limit: "1"
      });

      const result = await request<PipedriveResponse<PipedrivePerson[]>>(
        `/persons/search?${params.toString()}`
      );

      if (!result.success) {
        throw new Error(result.error ?? "Pipedrive person search failed.");
      }

      return result.data?.[0] ?? null;
    },

    async createPerson(payload: Record<string, unknown>): Promise<PipedrivePerson> {
      const result = await request<PipedriveResponse<PipedrivePerson>>(
        "/persons",
        {
          method: "POST",
          body: JSON.stringify(payload)
        }
      );

      if (!result.success || !result.data) {
        throw new Error(result.error ?? "Pipedrive person creation failed.");
      }

      return result.data;
    },

    async updatePerson(
      id: number,
      payload: Record<string, unknown>
    ): Promise<PipedrivePerson> {
      const result = await request<PipedriveResponse<PipedrivePerson>>(
        `/persons/${id}`,
        {
          method: "PATCH",
          body: JSON.stringify(payload)
        }
      );

      if (!result.success || !result.data) {
        throw new Error(result.error ?? "Pipedrive person update failed.");
      }

      return result.data;
    }
  };
}
