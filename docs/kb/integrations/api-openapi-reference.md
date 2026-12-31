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
    - 1_9-changes
    - kb
    - integrations
    - api
---

# API Documentation Page & OpenAPI Spec

## What your FOG version has

| FOG version | OpenAPI document |
|---|---|
| 1.6.0 and later | The API Documentation page and the OpenAPI 3.0.3 document |
| 1.7.2 | Also the OpenAPI 3.1.0 document for `/api/v1` |
| 1.9 (Beta) | Also the [version 2](https://docs.fogproject.org/en/latest/kb/integrations/api-v2/) document at `/api/v2/openapi` |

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
[[kb/integrations/api-v1|API]] for that — and, like the rest of the API, it is unavailable while
`FOG_API_ENABLED` is off. The page will tell you so rather than showing you an empty panel.

Use **Authorize** to enter your tokens before trying a call:

- the server-wide token is under **FOG Configuration → FOG Settings → API System**
- your personal token is on the **API** tab of your own user account, which needs API access enabled

Paste both exactly as the UI shows them. See [[kb/integrations/api-v1|API]] for the detail on why.

In FOG 1.9 (Beta) and later, [version 2](https://docs.fogproject.org/en/latest/kb/integrations/api-v2/) takes an API token that starts
with `fog_`. Make one on the **API** tab of your user account. It is shown one time.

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

> [!warning] The copied snippet contains your token
> The panel shows `********` in place of what you entered under **Authorize**. The copy button
> copies the command with your real token in it, so that it runs as-is. Strip the token before you
> paste the command into a ticket, a chat, or a repository.
>
> An older FOG version also shows the token on the screen. Do not share a screenshot of the
> panel from such a version.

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

### Why the page shows 3.0

> [!note] FOG 1.9 (Beta) and later
> Before FOG 1.9, the page showed only the unversioned document. See
> [Choose the API version](#choose-the-api-version) for the 1.9 page.

The **API Documentation** page renders OpenAPI 3.0 documents. Swagger UI resolves a 3.1
document through its JSON Schema 2020-12 resolver. That resolver re-reads the whole document each
time you expand an operation. On a document this size, one expansion took 1798 ms against 156 ms.
So the page stays on 3.0, for version 2 also in FOG 1.9. A link on the page gives the full v1
document. In FOG 1.9 that link is in the closed section **About this API**, with the address of the
full version 2 document.

The unversioned routes are frozen (see [API Versioning](https://docs.fogproject.org/en/latest/kb/integrations/api-versioning/)), so
their document stays 3.0.3. Nullable fields there are spelled `nullable: true`.

### Choose the API version

> [!note] FOG 1.9 (Beta) and later

The page has an **API version** list above the reference. It has three entries, and the page starts
with version 2:

| Entry | What it shows | Server |
|---|---|---|
| **API v2 (newest)** | The `/api/v2` routes. | `<base>/api/v2` |
| **API v1** | The `/api/v1` routes. | `<base>/api/v1` |
| **Old addresses without a version (deprecated)** | The frozen routes with no version prefix. | `<base>` |

Switching the entry changes the document. It also changes the server that **Try it out** sends the
call to.

`<base>` is the address of your FOG server, for example `https://your-fog-server/fog`.

The page shows a short form of the v1 and v2 documents, in OpenAPI 3.0, so an operation opens fast.
The short form has no webhook definitions. The full documents, in OpenAPI 3.1, have them. They are
in the closed section **About this API**:

| Document | Address |
|---|---|
| Version 1 | `<base>/api/v1/system/openapi`. See [The v1 document](#the-v1-document). |
| Version 2 | `<base>/api/v2/openapi`. It needs an API token. |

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
  endpoint: `task.completed`, `task.failed`, `task.canceled` and `webhook.test`. From FOG 1.9 it
  also lists nine host, image and snapin events (see
  [Changes to the API in FOG 1.9](#changes-to-the-api-in-fog-19)). Each one lists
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
> Either trust the FOG CA on the machine running the tool, or download the document with the FOG CA
> certificate and feed the tool the local file:
>
> ```bash
> curl --cacert /path/to/fog-ca.pem -H "fog-api-token: $FOG_API_TOKEN" -H "fog-user-token: $FOG_USER_TOKEN" \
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

## Changes to the API in FOG 1.9

> [!note] FOG 1.9 and later
> Everything in this section is new in FOG 1.9. A call that worked before still works the same
> way. FOG only adds headers, and one setting that is off by default.

### Deprecation headers

FOG tells a caller that it uses something that is deprecated. It does this with the `Deprecation`
header (RFC 9745) and a `Link` header. The `Link` header points to the replacement or to an
explanation. FOG sends no `Sunset` header, because no removal date is decided. See
[API Versioning](https://docs.fogproject.org/en/latest/kb/integrations/api-versioning/#how-fog-announces-a-deprecation).

### Legacy credentials

Two ways to sign in to the API are now deprecated:

- Basic auth with the account password.
- The legacy token pair: the `fog-api-token` and `fog-user-token` headers.

A request that uses one of them gets the `Deprecation` and `Link` headers. FOG sends them whether
or not the credential works. FOG also writes one `FOG API deprecated` line to the PHP error log for
each use. Search that log to find the scripts that still use a legacy credential.

The replacements are a `fog_` Bearer token or OAuth client credentials. See
[[kb/integrations/api-v1#Bearer token (recommended)|API]].

An administrator can refuse the legacy credentials. Set `FOG_API_REFUSE_LEGACY_AUTH` to `1` under
**FOG Configuration → FOG Settings → API System**. The setting is off by default.

With the setting on:

- Basic auth and the legacy token pair get a 401 response.
- The problem code is `auth.legacy_refused`.
- The refusal applies to `/api/v1` and to the unversioned prefix.
- A request with a Bearer token is not affected.

The refusal does not check the credential. It does not count as a failed sign-in.

### Alias paths

Some operations have more than one path. The old spellings still work. Each one now answers with `Deprecation` and a `Link` header that
names the canonical path. The table of canonical paths and deprecated spellings is in
[API Versioning](https://docs.fogproject.org/en/latest/kb/integrations/api-versioning/#duplicate-paths).

The OpenAPI document shows one path for each operation. Each canonical operation lists its
deprecated spellings in `x-fog-deprecated-aliases`. The one alias that is a path of its own,
`/unisearch/{item}`, has `deprecated: true`.

### The unversioned prefix

A call to `/api` without `/v1` now gets a `Deprecation` header on HTTPS as well. Before, only plain
HTTP got it. The `Link` header with `rel="successor-version"` names the same path under `/api/v1`.
The routes stay frozen. FOG sends no `Sunset` header yet.

FOG does not write a log line for the prefix. The web interface uses these routes on every page.

When a response has several deprecations, FOG sends one `Deprecation` value. It is the earliest
date. Each item keeps its own `Link` header.

### Trace ids

You can send your own trace id with a request. Use one of these headers:

- A W3C `traceparent` header. FOG uses its trace-id.
- An `X-Request-Id` header of 1 to 128 characters. Use only `A-Z`, `a-z`, `0-9`, `.`, `_`, `:`
  and `-`.

If you send both, a valid `traceparent` wins.

FOG puts a valid value in the `FOG-Trace-Id` response header. A valid `X-Request-Id` also comes
back in `X-Request-Id`. A problem response also carries the value as the member `traceId`. The
server log lines show it as `<request id> trace=<id>`.

`FOG-Request-Id` stays the id that the server makes. You cannot choose it. Use it to find the
request in the server log.

FOG ignores a malformed value. The request runs as it would without the header. It is never
refused for it.

### Idempotency-Key on more routes

Before FOG 1.9, the `Idempotency-Key` header worked on create and task requests. It now works on
these POST routes as well, on both prefixes. See
[API Write Safety](https://docs.fogproject.org/en/latest/kb/integrations/api-write-safety/#idempotency-key) for the rules.

| Route | What it does |
|---|---|
| `POST /{class}/join` | Creates the join records for a class |
| `POST /{class}/import` | Imports records |
| `POST /snapin/createwithfile` | Creates a snapin with its file |
| `POST /storagegroup/{id}/uploadsnapinfiles` | Uploads snapin files |
| `POST /plugin/{id}/install` | Installs a plugin |
| `POST /image/{id}/generations/{gen}/restore` | Restores an image generation |
| `POST /image/{id}/verify` | Verifies an image |
| `POST /image/{id}/engine` | Changes the imaging engine of an image |
| `POST /image/{id}/engine/retry` | Retries a stopped engine change |
| `POST /image/{id}/engine/cancel` | Cancels an engine change |
| `POST /network/leases/import` | Imports DHCP leases |
| `POST /webhook/{id}/test` | Sends a test event |
| `POST /webhook/delivery/{id}/redeliver` | Queues a delivery again |
| `POST /agent/enrollment/{id}/{action}` | Decides an agent enrollment |
| `POST /host/{id}/seat/remove` | Removes an agent seat |
| `POST /system/savedfilters` | Saves a filter |
| `POST /system/userpref/{key}` | Saves a user preference |
| `POST /settings/cache/flush` | Flushes the settings cache |
| `POST /settings/cache/refresh` | Refreshes the settings cache |

A multipart upload has no body that FOG can compare. FOG compares the form fields, and the name,
size and SHA-256 of each file. One key with a different file gives a 422 response, not a replay.

These routes do not read the key:

- Routes that answer a secret. A replay stores the answer, so a secret must never be replayed.
  They are `POST /oauth/token`, `POST /agent/token`, `POST /image/{id}/pin`,
  `POST /multicastsession/{id}/pin`, `POST /imagetransfer/{id}`, `POST /webhook` and
  `POST /webhook/{id}/rotate`.
- Read-only routes, such as `POST /unisearch`.
- The agent routes under `/agent/v1` and the FOS routes under `/fos/v1`. They have their own
  protocol.

A POST route that a plugin adds does not read the key.

The v1 document names the header, and the 400, 409, 422 and 503 responses, on each of these
operations. The unversioned document is frozen and does not.

### Webhook events for hosts, images and snapins

FOG sends nine new webhook events:

| Class | Events |
|---|---|
| Host | `host.created`, `host.updated`, `host.deleted` |
| Image | `image.created`, `image.updated`, `image.deleted` |
| Snapin | `snapin.created`, `snapin.updated`, `snapin.deleted` |

The `data` member of the event holds the id of the object: `hostID`, `imageID` or `snapinID`. A
`*.updated` event also holds `fields`. This is a sorted list of the names of the properties that
changed. It never holds a value. Read the object through the API to get the new values.

A `*.updated` event does not report a property that the server writes by itself. Examples are the
ping status and the last check-in of a host, and the size of an image. A change to only those
properties sends no event. If a user change comes with one of them, the event leaves that property
out of `fields`.

An endpoint with an empty event list receives every event. That includes the nine new events, and
every event that FOG adds later. A receiver must ignore an event type that it does not know. To
receive only task events, name them in the event list. `task.*` is the one prefix that an event
list accepts. You can also name the nine events one by one.

An endpoint owner receives an event only if the owner holds `webhook.view` and the `view`
permission for the class. A site-limited owner receives an event for an object in its sites. A
site-limited owner receives `*.deleted` when the object was in its sites at the moment of the
delete. Images and snapins are not site-scoped, so a site-limited owner always qualifies for them.
See [Webhooks](https://docs.fogproject.org/en/latest/kb/integrations/webhooks/).

FOG sends these events on a best-effort basis, after the change is saved. A crash between the save
and the event can lose an event.

## Related

- [[kb/integrations/api-v1|API]] — authentication, tokens, and worked examples
- [[kb/integrations/api-expansion-and-pagination|API Pagination, Expansion & Plugin Items]] — paging parameters and
  the response envelope, which the document describes but that page explains
