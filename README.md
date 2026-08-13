# Pipedrive Data Synchronization

A small TypeScript script that maps data from `mappings/inputData.json` into a Pipedrive Person and then updates an existing person or creates a new one.

## Setup

```bash
npm install
```

Create `.env` in the project root:

```env
PIPEDRIVE_API_KEY=your_api_token
PIPEDRIVE_COMPANY_DOMAIN=your-company-domain
```

Then run:

```bash
npm start
```

Build:

```bash
npm run build
```

Run tests:

```bash
npm test
```

## How it works

1. `inputData.json` contains the source person data.
2. `mappings.json` describes which source field goes to which Pipedrive field.
3. The mapped `name` is used to search Pipedrive with an exact name match.
4. If a person is found, the script updates that person.
5. If no person is found, it creates a new person.
6. The resulting Pipedrive Person is logged.

The mapping code supports nested source paths such as `profile.contact.name`, so the synchronization logic is not tied to one particular input shape.

## Edge cases handled

- **Missing source fields:** undefined, null, and empty-string values are skipped so an update does not accidentally clear existing Pipedrive data.
- **Duplicate-looking names:** the lookup uses Pipedrive's `exact_match=true` option and uses the first exact result returned by the API rather than a broad text search.
- **API failures / invalid JSON:** HTTP failures and malformed API responses produce specific errors instead of silently continuing.
- **Missing credentials:** the script stops early with a clear configuration error when the API key or company domain is absent.

## API

The implementation uses Pipedrive API v2 for person search, creation, and updates.

- `GET /api/v2/persons/search`
- `POST /api/v2/persons`
- `PATCH /api/v2/persons/{id}`

No API key is committed to the repository.
