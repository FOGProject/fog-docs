---
title: API Documentation Page & OpenAPI Spec
description: The built-in Swagger UI reference, and the OpenAPI document FOG generates from its own routing and model metadata
context_id: api-openapi-reference
aliases:
    - OpenAPI
    - Swagger
    - Swagger UI
    - API Documentation Page
    - swagger.json
tags:
    - 1_6-changes
    - kb
    - integrations
    - api
---

# API Documentation Page & OpenAPI Spec

FOG 1.6 describes its own REST API. The server generates an
[OpenAPI 3.0.3](https://spec.openapis.org/oas/v3.0.3) document from its live routing and model
metadata, and renders it in the web UI with Swagger UI, so you can read every endpoint and try
calls against your own server without leaving it.

From FOG 1.7.2, the `/api/v1` routes have their own document in
[OpenAPI 3.1.0](https://spec.openapis.org/oas/v3.1.0). It also describes the webhook requests FOG
sends, and it gives an example body for every create and update. See
[The v1 document](#the-v1-document).

> [!note] FOG 1.6 and newer
> The generator relies on the schema manifest introduced in 1.6. There is no equivalent on 1.5.

## Where to find it

**API Documentation** in the main menu. The page needs the API switched on — see
[[1.6/kb/integrations/api|API]] for that — and, like the rest of the API, it is unavailable while
`FOG_API_ENABLED` is off. The page will tell you so rather than showing you an empty panel.

Use **Authorize** to enter your tokens before trying a call:

- the server-wide token is under **FOG Configuration → FOG Settings → API System**
- your personal token is on the **API** tab of your own user account, which needs API access enabled

Paste both exactly as the UI shows them. See [[1.6/kb/integrations/api|API]] for the detail on why.

The reference follows the light/dark toggle in the header along with the rest of the UI.

## Code snippets for the call you just made

Run a call with **Try it out** → **Execute** and a **Snippets** panel appears with the same request
written several ways:

| Tab | What it uses |
|---|---|
| cURL | `curl`, the form the rest of these pages quote |
| cURL (PowerShell) | `curl.exe`, with PowerShell quoting and backtick continuations |
| cURL (CMD) | `curl`, with Windows `cmd` quoting and caret continuations |
| PowerShell | `Invoke-RestMethod`, headers in a hashtable and the body in a here-string |
| Python | the [`requests`](https://requests.readthedocs.io/) library |
| JavaScript | `fetch` |
| Ruby | `net/http` from the standard library, so nothing needs installing |
| PHP | the [cURL extension](https://www.php.net/manual/en/book.curl.php) |

Each is the *actual* request — your server's address, the path with your parameters filled in, your
headers, and the body you typed — so it can be pasted into a shell or a script and run as-is.

> [!note] This list is likely to get shorter
> Every generator that exists is on for now, so the set can be judged in use rather than in the
> abstract. Expect some tabs to go — **cURL (PowerShell)** and **PowerShell** in particular answer
> the same question in two different ways on purpose, so it is easy to see which one is worth
> keeping.

**cURL (PowerShell)** is Swagger UI's own, and despite the name it is a `curl.exe` command line
rather than PowerShell. **PowerShell** is the one that uses the cmdlets. Either runs; the second is
the one to build a script on — and for anything past a one-off,
[FogApi](https://fogapi.readthedocs.io/en/latest/) is a PowerShell module built around this API and
worth reaching for first.

> [!warning] The snippet contains your token
> Whatever you entered under **Authorize** is in the snippet, because it was in the request. Strip
> it before pasting a snippet into a ticket, a chat, or a repository.

## The raw document

Two paths serve the same document:

| Path | Notes |
|---|---|
| `https://your-fog-server/fog/system/openapi` | Canonical, alongside the other `system/*` endpoints |
| `https://your-fog-server/fog/swagger.json` | The filename most tooling looks for first |

Both need a login, like every other API route. Send the two API token headers, or sign in to the web
UI first. Any signed-in caller may read the document. A request with no credentials gets 401.

The document carries no data, but it describes your server: the plugins you installed, the FOG build,
and the server's address. That is why it needs a login.

> [!note] FOG 1.7.1 and later
> FOG 1.7.0 and older serve both paths with no login. A tool that fetched the document with no
> credentials must send the token headers once the server runs a newer build.

Replace `/fog/` with your own web root if you changed it at install time.

### It describes *your* server

The document is generated per request rather than shipped as a file, which means it describes the
server serving it — including any classes a plugin has added. A file baked at build time would
describe the classes FOG ships with instead, which on a server running plugins is a different list.

A typical install produces around 510 paths and 716 operations across some 69 classes.

### Why the page shows 3.0.3

The **API Documentation** page renders the unversioned 3.0.3 document. Swagger UI resolves a 3.1
document through its JSON Schema 2020-12 resolver. That resolver re-reads the whole document each
time you expand an operation. On a document this size, one expansion took 1798 ms against 156 ms.
So the page stays on 3.0.3, and a line on the page gives the URL of the v1 document.

The unversioned routes are frozen (see [[1.6/kb/integrations/api-versioning|API Versioning]]), so
their document stays 3.0.3. Nullable fields there are spelled `nullable: true`.

## The v1 document

> [!note] FOG 1.7.2 and later

The `/api/v1` routes have their own document, in OpenAPI 3.1.0:

| Path | Notes |
|---|---|
| `https://your-fog-server/fog/api/v1/system/openapi` | Canonical |
| `https://your-fog-server/fog/api/v1/swagger.json` | The same document |

It needs the same login as the unversioned document. It differs from the unversioned document in
four ways:

- **Nullable fields are type arrays.** A field that can be null reads `type: [integer, "null"]`,
  not `nullable: true`. A nullable field with an `enum` lists `null` in the enum.
- **Webhooks.** A top-level `webhooks` section describes the requests FOG sends to your webhook
  endpoint: `task.completed`, `task.failed`, `task.canceled` and `webhook.test`. Each one lists
  the `X-FOG-Event`, `X-FOG-Delivery`, `X-FOG-Timestamp` and `X-FOG-Signature` headers, the body,
  and how to check the signature. They are tagged `webhook-event`.
- **Request examples.** Every create and update operation has an example body.
- **Every tag is declared** in the top-level `tags`, and `info.version` is `1.1.0`.

> [!warning] The examples are samples
> An example names no real record. Every id in it is `2147483647`, every flag is off, and a task
> example uses Hardware Inventory. Sending one as it is does nothing to an existing host, user or
> image. Set the ids and values before you send it.

### Tools and 3.1

We checked the v1 document with these tools on 2026-12-14:

| Tool | Result |
|---|---|
| Redocly CLI, swagger-parser | Valid, no errors |
| openapi-generator (python) | Builds a client; it marks 3.1 support "beta" |
| Postman | Imports every operation with Bearer auth. It drops the `webhooks` section. It does not use FOG's examples: it fills each body with its own placeholders and random numbers. |
| Insomnia (npm importer) | Refuses 3.1. Import the unversioned 3.0.3 document instead. |

> [!warning] Postman bodies are not FOG's safe examples
> Postman makes up its own value for every id in a body. For example, an imported
> `POST /hostdirectory` can carry `hostID: 7452`, and host 7452 may exist on your server. Check
> every id and value in a Postman request before you press Send.

A generator that reads only 3.0 may mishandle the type arrays. Use a 3.1-capable version, or
generate from the unversioned document.

## Using it with other tools

Any OpenAPI-aware tool can consume it, which is the point of publishing a machine-readable
description at all. Point the tool at the URL above, or download the document first if the tool
cannot reach your server directly.

**Generate a client** in whatever language you are working in:

```bash
npx @openapitools/openapi-generator-cli generate \
  -i https://your-fog-server/fog/swagger.json \
  --auth "fog-api-token:$FOG_API_TOKEN,fog-user-token:$FOG_USER_TOKEN" \
  -g python -o fog-client
```

`--auth` sends the two token headers with the fetch. Put the tokens in environment variables, not on
the command line, so they stay out of your shell history.

`openapi-generator` supports 50+ languages. Swap `-g python` for `go`, `java`, `csharp`, `rust` and
so on.

**Import into Postman or Insomnia** — both read an OpenAPI URL directly and build a request
collection from it. The fetch needs the token headers; if the tool cannot send headers on import,
download the document first and import the file.

**Read it offline** in [Swagger Editor](https://editor.swagger.io/) or
[Redocly](https://redocly.com/), by pasting the downloaded document in.

> [!tip] Self-signed certificates
> A default FOG install uses a self-signed certificate, so a tool fetching the URL may refuse it.
> Either trust the FOG CA on the machine running the tool, or download the document with `curl -k`
> and feed the tool the local file:
>
> ```bash
> curl -k -H "fog-api-token: $FOG_API_TOKEN" -H "fog-user-token: $FOG_USER_TOKEN" \
>   -o fog-openapi.json https://your-fog-server/fog/swagger.json
> ```

## What the document does and does not cover

Three things are read live at generation time, so they cannot drift from the behaviour they
describe:

- the router's class lists, for which classes appear and which of them accept tasks or expose an
  active list
- each model's field metadata, for property names, required fields and types
- the permission registry, for the permission each operation needs, published as `x-fog-permission`

Add a class to the router and its whole set of operations appears here with no further work,
including a class contributed by a plugin.

The *shape* of each operation is written by hand, though — the ten generic routes every class gets,
and the fixed `system/*` endpoints. An endpoint that follows neither pattern has to be described
deliberately, so a route added without that step is served but not documented. The two multipart
uploads, `POST /snapin/createwithfile` and `POST /storagegroup/{id}/uploadsnapinfiles`, are
described by hand in the same way.

Some things are described in prose on the operations they affect rather than as strict schema,
because no metadata backs them:

- a handful of classes gain extra fields in responses (`image` returns `os`, `osname`,
  `imagetypename` and `storagegroupname`, for instance) from hand-written code rather than from the
  model definition
- some classes accept extra fields on create and edit that are not columns — `host` takes `macs`,
  `primac`, `snapins`, `printers`, `modules` and `groups`
- a field with no type information in the schema manifest is described as a string and says so,
  rather than being given a guessed type

Fields withheld from list responses but returned on a single GET by id are marked
`x-fog-sensitive: list` and say as much in their description.

Every property is also addressable by its raw database column name, since the model layer accepts
either spelling. The document uses the property name and records the column as `x-fog-column`.

## Related

- [[1.6/kb/integrations/api|API]] — authentication, tokens, and worked examples
- [[1.6/kb/integrations/api-expansion-and-pagination|API Pagination, Expansion & Plugin Items]] — paging parameters and
  the response envelope, which the document describes but that page explains
