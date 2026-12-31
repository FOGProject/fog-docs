---
title: API
aliases:
    - API
    - Fog API
    - api-versions
description: Start here for the FOG REST API - what each FOG version offers, how to turn it on, your first call, and which page to read
context_id: api
tags:
    - 1_9-changes
    - kb
    - integrations
    - api
---

# API

FOG has a REST API. A script or another program can read and change hosts,
images, tasks and most other objects.

The API has its own version. Version 1 and version 2 are both
supported. Version 2 needs FOG 1.9 or later.

## Find your FOG version

The bottom of every page of the web interface shows the version. You can also
ask the server when the API is on. This call needs no token on FOG 1.6 and later:

```bash
curl https://fog.example.com/fog/system/info
```

## What your FOG version has

| FOG version | What the API offers | Read |
|---|---|---|
| 1.5 | Unversioned routes. The token pair or HTTP Basic. No paging | [API (1.5)](https://docs.fogproject.org/en/1.5/kb/integrations/api/) |
| 1.6.0 to 1.7.0 | Also Bearer API tokens, paging, `?expand` and the OpenAPI document | [[kb/integrations/api-v1\|API Version 1]] |
| 1.7.1 | Also `/api/v1`, problem documents, ETags, `Idempotency-Key` and rate limits | [[kb/integrations/api-versioning\|API Versioning]] |
| 1.7.2 | Also token scopes and expiry, OAuth 2.0, webhooks, sorting and cursor paging. Bearer tokens on `/api/v1` need HTTPS | [[kb/integrations/webhooks\|Webhooks]] |
| 1.8 | Every credential on `/api/v1` needs HTTPS | [[kb/integrations/api-v1#HTTPS\|HTTPS]] |
| 1.9 (Beta) | Also version 2, metrics and more webhook events | [[kb/integrations/api-v2\|API Version 2]] |

## Turn the API on

1. Go to **FOG Configuration → FOG Settings → API System**.
2. Set `FOG_API_ENABLED` to on. It is on by default.

## Issue a token

This needs FOG 1.6.0 or later.

1. Go to **Users → List All Users → your user → API**.
2. In the **API Tokens** card, give the token a name and create it.
3. Copy the token. FOG shows it one time.

The token starts with `fog_`. See
[[kb/integrations/api-v1#Bearer token (recommended)|Bearer token]].

## Your first call

Put the token in a variable:

```bash
read -r -s FOG_TOKEN
```

Call version 1. It needs FOG 1.7.1 or later:

```bash
curl -H "Authorization: Bearer $FOG_TOKEN" \
  "https://fog.example.com/fog/api/v1/host?length=5"
```

On FOG 1.6.0 to 1.7.0, leave out `api/v1/` from the path.

Call version 2. It needs FOG 1.9 (Beta):

```bash
curl -H "Authorization: Bearer $FOG_TOKEN" \
  "https://fog.example.com/fog/api/v2/hosts?limit=5"
```

If your server uses its own certificate authority, add
`--cacert /path/to/fog-ca.pem`.

## Choose version 1 or version 2

Use version 2 for a new integration, when every server has FOG 1.9 or later.
Use version 1 when a server can be older. Both versions are frozen, so an
integration that works today keeps working. You do not have to move a script
from version 1.

## Find what you need

| You want | Page |
|---|---|
| Sign in, tokens, HTTPS, settings, headers and examples for version 1 | [[kb/integrations/api-v1\|API Version 1]] |
| Sign in, paths, lists, writes and errors for version 2 | [[kb/integrations/api-v2\|API Version 2]] |
| To move a script from version 1 to version 2 | [[kb/integrations/api-v1-to-v2\|Move from API Version 1 to Version 2]] |
| What is fixed, what changes and how FOG announces it | [[kb/integrations/api-versioning\|API Versioning]] |
| An error body or an error code | [[kb/integrations/api-problems\|API Errors]] |
| To write safely: ETags, retries and rate limits | [[kb/integrations/api-write-safety\|API Write Safety]] |
| Long lists, sorting, filters and related objects | [[kb/integrations/api-expansion-and-pagination\|Pagination, Expansion & Plugin Items]] |
| A message from FOG when something happens | [[kb/integrations/webhooks\|Webhooks]] |
| Numbers for Prometheus | [[kb/integrations/prometheus-metrics\|Prometheus Metrics]] |
| Every path and field, or a generated client | [[kb/integrations/api-openapi-reference\|API Documentation Page & OpenAPI Spec]] |
| PowerShell | The [FogApi module](https://github.com/darksidemilk/FogApi) |
| To use FOG from an MCP client, such as an AI assistant | [fog-mcp](https://github.com/FOGProject/fog-mcp) |
