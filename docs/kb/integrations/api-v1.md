---
title: API Version 1
aliases:
    - API Version 1
    - 1.6/kb/integrations/api
description: FOG REST API version 1 and the unversioned routes - authentication, tokens, HTTPS, settings, headers and examples
context_id: api-v1
tags:
    - 1_7-changes
    - 1_9-changes
    - 1_10-changes
    - in-progress
    - kb
    - updating-content
---


# API version 1

This page covers version 1 of the FOG REST API. It has two spellings:

| Spelling | Example |
|---|---|
| Version 1 | `https://fog.example.com/fog/api/v1/host` |
| Unversioned | `https://fog.example.com/fog/host` |

Use `/api/v1` for a new integration. Its errors and data types differ from the
unversioned routes. See [[kb/integrations/api-versioning|API Versioning]]. Many
examples on this page use the unversioned spelling.

## What your FOG version has

| FOG version | What the API adds |
|---|---|
| 1.6.0 to 1.7.0 | Unversioned routes. Bearer API tokens, the token pair and HTTP Basic. Paging, `?expand` and the OpenAPI document |
| 1.7.1 | `/api/v1`, problem documents, request ids, ETags, `Idempotency-Key` and rate limits |
| 1.7.2 | Token scopes and expiry, OAuth 2.0, `PATCH`, webhooks, sorting and cursor paging, and HTTPS for Bearer tokens on `/api/v1` |
| 1.8 | HTTPS for every credential and session on `/api/v1` |
| 1.9 (Beta) | Tokens stored as hashes, a `Deprecation` header on unversioned routes, HTTP Basic and the token pair, trace ids, metrics and version 2 |

FOG 1.5 has its own page: [API (1.5)](https://docs.fogproject.org/en/1.5/kb/integrations/api/).

The rest of this page starts with authentication.

> [!tip] Looking for the full endpoint list?
> On FOG 1.6 and newer the server describes its own API. **API Documentation** in
> the main menu renders every endpoint your install exposes, with field types, the
> permission each one needs, and a working *try it* console. The same document is
> machine-readable at `/fog/swagger.json`, so you can generate a client from it in
> any language. See [[api-openapi-reference|API Documentation Page & OpenAPI Spec]].
>
> That reference is generated from the running server, so it stays accurate as
> classes and routes change. The examples below are still the best starting point
> for *how* to call the API; the generated document is where to look up *what* is
> callable.
>
> Two pages explain the contract itself: [[kb/integrations/api-versioning|API Versioning]]
> (the `/api/v1` prefix and how FOG announces a deprecation) and
> [[kb/integrations/api-problems|API Errors]] (the error body and its codes).

## Basics

To be able to use the API via external calls it needs to be enabled in the FOG
web UI (FOG Configuration → FOG Settings
 → API System) first.

## Authentication

There are three ways to authenticate. Pick one &mdash; you do not combine them.
A fourth way, [[kb/integrations/api-v1#OAuth 2.0 client credentials|OAuth 2.0 client credentials]], trades a client ID and a secret for a Bearer token.

| Method | What you send | Also needs `fog-api-token`? |
| --- | --- | --- |
| **Bearer token** (recommended) | `Authorization: Bearer fog_<api token>` | **no** |
| Token pair | `fog-api-token` + `fog-user-token` headers | yes |
| HTTP Basic | `Authorization: Basic <base64 user:password>` | yes |

Every method carries the same permissions: the acting user's roles are applied
either way, so a user without `user.view` gets `403 Forbidden` from `/fog/user`
however they signed in.

A role can also limit the networks its members use FOG from. A request from
outside those networks gets `403 Forbidden` with
`{"error": "Your role does not allow API access from this network."}`,
whichever method it uses. See
[[roles#Limiting where a role can sign in from|Roles & Permissions]].

## HTTPS

From FOG 1.7.2, `/fog/api/v1/` refuses a credential sent over plain HTTP:

| Request over plain HTTP | Answer |
| --- | --- |
| `POST /fog/api/v1/oauth/token` | `400` with `"error": "invalid_request"`, always |
| Any other `/fog/api/v1/` route with `Authorization: Bearer` | `403` with the problem code `auth.tls_required` |
| From FOG 1.8: any other `/fog/api/v1/` route with HTTP Basic, with the `fog-api-token` or `fog-user-token` header, or with a session cookie | `403` with the problem code `auth.tls_required` |

FOG refuses the request before it reads the credential. The refusal writes no
audit row and does not count as a failed sign-in. FOG counts a header as sent,
before it decodes it, so a malformed value is refused too. An empty header is
not a credential.

An older script that calls `/fog/api/v1/` over `http://` stops working after
the upgrade. Change its base URL to `https://`. If a site cannot use HTTPS yet,
set `FOG_API_ALLOW_HTTP` to on (FOG Configuration → FOG Settings → API System).
That lets every credential through over plain HTTP again. It never lets
`oauth/token` through. The default is off.

From FOG 1.8, this also applies to:

- **FogApi** (the PowerShell module), which sends the `fog-api-token` and
  `fog-user-token` pair. Over `http://` it gets 403 on every `/fog/api/v1/` call,
  including `system/info` and `system/status` when it sends its tokens.
- **Basic auth that a web server sets in front of FOG.** An Apache
  `AuthType Basic` gate hands the user name to PHP, and FOG reads it as an API
  credential. On plain HTTP, a browser call to `/fog/api/v1/` behind such a gate
  is refused. The FOG web UI does not call `/fog/api/v1/`.

Match the refusal on the code `auth.tls_required`, not on its text. FOG 1.8
changed the title to "An API credential needs HTTPS".

In FOG 1.7.2, only a Bearer token needs HTTPS. A browser session, HTTP Basic
and the `fog-api-token` headers still work over plain HTTP on `/fog/api/v1/`.

**Behind a reverse proxy.** When a proxy ends TLS and talks plain HTTP to
FOG, every request looks like plain HTTP. List the proxy's address in
`FOG_API_TRUSTED_PROXIES`, for example `10.0.0.5` or `10.0.0.0/24`. FOG then
believes the proxy's `X-Forwarded-Proto: https`. The proxy must overwrite that
header, not add to it. The default is empty, so FOG believes no proxy. FOG
refuses a `/0` entry, because it would trust every client.

**The unversioned routes** (`/fog/host`, `/fog/image` and the rest) still work
over plain HTTP. Each answer over plain HTTP carries these headers:

```
Deprecation: @1797206400
Link: <https://docs.fogproject.org/en/latest/1.6/kb/integrations/api#https>; rel="deprecation"; type="text/html"
```

They mean the same thing as this section: move the script to HTTPS.

### Bearer token (recommended)

An **API token** is issued from the web UI, shown to you once, and sent in the
standard `Authorization` header. Nothing else is required:

```bash
curl -H 'Authorization: Bearer fog_1a2b3c...' \
     -X GET https://fog.example.com/fog/host
```

API tokens are a separate credential from the **User API Token** described under
[Token pair](#token-pair) below &mdash; they are not two spellings of the same
thing. An API token is:

- **stored hashed.** The server keeps only a SHA-256 of it, so the token cannot
  be read back out of the database or the UI.
- **shown once**, at the moment you create it. If you lose it, delete it and
  issue another; there is no way to recover it.
- **individually revocable.** Each token has its own enable/disable switch,
  independent of the user's **User API Enable** checkbox.
- **one of many.** Issue a separate token per script, host or integration, and
  retire one without disturbing the others.
- **512 bits of random**, prefixed `fog_` so it is recognisable on sight in a
  log, a config file or a support ticket.

#### Issuing one

Users → List All Users →
*your username* → **API**, then use the
**API Tokens** card at the bottom of that tab. Give the token a name describing
what will use it &mdash; that name is all you will have to go on later when
deciding whether a token is still needed.

The token is displayed once, immediately after creation. Copy it then.

>[!warning] Send the API token exactly as shown — do not base64-encode it
>This is the opposite of the token pair below. The `fog-api-token` and
>`fog-user-token` headers carry **base64** values, because that is the form
>the UI displays them in. An API token is sent **raw**, exactly as the UI
>showed it, `fog_` prefix included. Encoding it first will fail with
>`401 Unauthorized`.

The same card lists your existing tokens with their creation date and when each
was last used, so a token nothing has touched in months is easy to spot and
delete. Deleting a user deletes that user's tokens with it.

#### Scopes and expiry

From FOG 1.7.2, a token can carry less than its owner's full access, and it can
expire. The issue form has two new fields. The token list shows them in the
**Scope** and **Expires** columns.

**Access** sets what the token can do:

| Mode | What the token can do |
|---|---|
| Full access | Everything its owner can do. This is the default, and every token issued before 1.7.2 keeps it. |
| Read-only | Only the `view` permissions its owner holds, for example `host.view`. |
| Custom | Only the permissions you pick, in the same words as `x-fog-permission` in the API document: `host.view`, `host.*`, `*`. From FOG 1.8.0, you pick them in a grid with one row for each area. See [[management/web/users#Create a client\|User Management]]. |

The token acts with the owner's permissions that a scope also covers. A role
change that removes a permission from the owner removes it from the token at
once. A role change that adds a permission never adds it to a scoped token.

A request outside the token's scope answers `403 Forbidden`. From FOG 1.8, that
answer also names the permission the token missed (RFC 6750 section 3.1):

```
WWW-Authenticate: Bearer error="insufficient_scope", scope="host.edit"
```

The status and the body do not change. The header comes only when the token's
scope list caused the refusal: the owner holds the permission, and a token with
a wider scope would succeed. So the header tells you which scope to add when
you issue a new token. A refusal the owner's own roles cause has no header,
because a wider token would not help. A session, the token-header pair and
HTTP Basic never get the header. Neither does a scope an OAuth client token
can never be given. When a request needs several permissions, the header names
the first one the token missed.

Scopes apply to Bearer tokens only. The `fog-api-token` and `fog-user-token` headers, basic
auth and a browser session keep the owner's full permissions.

**Expires** is optional. The token stops working at the end of the day you
pick, in your own time zone. An expired token answers `401` with the problem
code `auth.token_expired` and this header:

```
WWW-Authenticate: Bearer error="invalid_token", error_description="The access token expired"
```

A disabled or unknown token still answers `401` with `auth.token_invalid`.

The setting `FOG_API_TOKEN_MAX_DAYS` (FOG Configuration → FOG Settings → API
System) caps the lifetime of a new token. The default, `0`, means no limit.
With a limit set, a token issued with no date gets the maximum, and a later
date is refused. The setting never changes a token that already exists.

#### Issuing a token for another user

An administrator can issue a token on behalf of another user, for a service
account or an unattended integration. Use **Administration → API → API Tokens** (**FOG Configuration → API Tokens** in FOG 1.8.0 and earlier),
or the **API** tab of that user.

From FOG 1.7.2, the person who issues the token must hold every permission it
carries:

- A Full access token for another user needs that user's permissions to fit
  inside yours. This is the same rule as impersonation.
- A Custom token may list only permissions you also hold.
- A Read-only token keeps only the view permissions you also hold.

A refused request shows "The token cannot carry a permission that its owner, or
you, do not hold."

>[!warning] Delegated token issuing changed in 1.7.2
>Before 1.7.2, any role with `apitoken.create` could issue a Full access token
>for any user it could see, the main administrator included. That token acted
>as that user. If a helpdesk or automation role issues tokens for service
>accounts, give each service account a role that fits inside the issuing role.
>A `*` administrator can still issue a token for any user.

>[!tip] `Bearer` with nothing after it
>If you build the header from a config value that turns out to be unset, you
>send a bare `Authorization: Bearer`. FOG answers `401 Unauthorized` for that
>specifically, rather than falling through to another method — so a 401
>on a request you believe is authenticated is worth checking for an empty
>token variable.

>[!info] Availability
>API tokens are available from FOG 1.6.0. On older servers, and on 1.5.x, use
>the token pair below — see the [1.5 version](https://docs.fogproject.org/en/1.5/kb/integrations/api/) of
>this page. Both older methods still work. FOG 1.9 (Beta) deprecates them: it
>answers them with a `Deprecation` header, and an administrator can refuse
>them. Use an API token for anything new.
>
>**If you tried Bearer authentication on an early 1.6.0 beta:** briefly, the
>**User API Token** was accepted as a Bearer value. It no longer is — a
>plaintext, UI-visible, non-revocable secret gave the Bearer scheme none of
>the properties listed above. Issue an API token from the card described here,
>or keep using that token in the header pair, where it is unchanged.

### Token pair

>[!info] FOG 1.6
>This section, and HTTP Basic below, work exactly the same on FOG 1.5, which
>has no Bearer token option — see the
>[1.5 version](https://docs.fogproject.org/en/1.5/kb/integrations/api/) of this page.

The original scheme, and the one to use on 1.5.x. **Both** headers are required
together.

**API global token** &mdash; a header named `fog-api-token`. You can find yours
via FOG Configuration → FOG Settings
 → API System.

**API user token** &mdash; a header named `fog-user-token`. You can find yours
via Users → List All Users →
*your username* → API. The user's **User API
Enable** checkbox on that tab must be ticked, or the token is rejected even when
sent.

>[!important] From FOG 1.9, both tokens are shown once
>FOG stores only a hash of each token. The settings page and the user's API
>tab show the field empty. To get a token you can copy, click **Reset Token**:
>the new token shows once. Copy it before you leave the page, then update
>every script that sends the old one. The upgrade keeps every existing token
>working. A new 1.9 install shows no global token, so click **Reset Token**
>once before you first use the token pair.

This is **not** the same credential as an API token. The two are separate, with
separate properties; see [Bearer token](#bearer-token-recommended) above. This
one is unchanged from 1.5.x and keeps working exactly as it always has.

>[!note] Copy the token values as shown
>The web UI already displays both tokens **base64-encoded**, which is exactly
>the form the server expects in the header. Copy the displayed value verbatim
>— the server base64-decodes the header before comparing it. A raw,
>un-encoded token will fail with `403 Forbidden`.

### HTTP Basic Auth

You can use HTTP Basic Authorization (with `curl -u <user>:<password>` or a
header of the form `Authorization: Basic <base64encoded username:password>`).
Although this type of authentication is allowed and will work, the user-token
system is still recommended, as a token cannot be decoded back into a valid
username/password pair capable of managing your FOG server.

Basic auth replaces the **user** token, not the global one. The
`fog-api-token` header is still required, and a request without it is rejected
with `403 Forbidden` before the username and password are ever looked at:

```bash
curl -H 'fog-api-token: yourapitoken' \
     -u 'youruser:yourpassword' \
     -X GET https://fog.example.com/fog/host
```

The account signs in exactly as it would in the web UI, so its roles apply the
same way. A user whose roles do not include `user.view` gets `403 Forbidden`
from `/fog/user` whether they authenticated by token or by password. Accounts
from an external directory (LDAP) can authenticate this way too, provided
**Allow API** is enabled on the LDAP server and API access is on for the account.

>[!warning] Upgrading an existing server: re-run the installer
>Basic auth **and Bearer** both depend on the `Authorization` header reaching
>PHP, and under FastCGI it does not arrive on its own — nginx forwards
>only a fixed parameter list, and Apache strips it before `proxy_fcgi`. The
>FOG installer emits the necessary web server configuration, but a server
>installed before this was fixed still has the old configuration on disk. If
>either method returns `401 Unauthorized` with credentials you know are
>correct, re-run the installer to refresh the web server configuration. The
>`fog-api-token` / `fog-user-token` pair travels in its own headers, is
>unaffected, and needs no reinstall — so it is also the quickest way to
>tell this problem apart from a genuinely bad credential.

### OAuth 2.0 client credentials

>[!info] FOG 1.7.2 and later
>An older FOG server answers `404 Not Found` on the token URL.

A machine client can exchange a client ID and a secret for a short-lived Bearer
token. Any standard OAuth 2.0 client library can do this. FOG supports only the
client credentials grant (RFC 6749 section 4.4). FOG issues no refresh token.

An administrator creates the client in the web UI. See
[[management/web/users#OAuth clients|User Management]]. The client acts as one API-only user.
FOG shows the secret once.

#### Request a token

Send a `POST` to `{webroot}/api/v1/oauth/token`. For a default install, this is
`https://fog.example.com/fog/api/v1/oauth/token`.

| Part | Value |
|---|---|
| Content type | `application/x-www-form-urlencoded` |
| `grant_type` | `client_credentials` (required) |
| `scope` | Optional. A space-separated list of permissions. |
| Client authentication | HTTP Basic, or `client_id` and `client_secret` in the body. |

Use HTTP Basic when your client can send it. Send the credentials one way only.
A request that uses both methods answers `invalid_request`. A body `client_id`
that equals the Basic client ID is accepted.

Never put `client_id` or `client_secret` in the query string. The web server
logs query strings, so FOG refuses the request with `invalid_request`. Send each
parameter once.

With no `scope`, the token gets every scope of the client. With a `scope`, the
token gets only those permissions. They must be inside the client's scopes.
FOG also drops a scope that the bound user no longer holds.

```bash
curl -X POST https://fog.example.com/fog/api/v1/oauth/token \
     -u 'EXAMPLE_CLIENT_ID:EXAMPLE_CLIENT_SECRET' \
     -d 'grant_type=client_credentials' \
     -d 'scope=host.view'
```

The same request with the credentials in the body:

```bash
curl -X POST https://fog.example.com/fog/api/v1/oauth/token \
     -d 'grant_type=client_credentials' \
     -d 'client_id=EXAMPLE_CLIENT_ID' \
     -d 'client_secret=EXAMPLE_CLIENT_SECRET'
```

#### The response

A good request answers `200 OK` with this JSON body. The response carries
`Cache-Control: no-store`.

```json
{
  "access_token": "EXAMPLE_ACCESS_TOKEN",
  "token_type": "Bearer",
  "expires_in": 3600,
  "scope": "host.view"
}
```

| Field | Meaning |
|---|---|
| `access_token` | The token. Send it as `Authorization: Bearer <access_token>`. |
| `token_type` | Always `Bearer`. |
| `expires_in` | The seconds until the token expires. |
| `scope` | The permissions the token holds, separated by spaces. |

The access token is an ordinary API token. It acts as the API-only user that the
client is bound to, with the permissions that its scopes allow. It is not
stronger than that user. Request a new token before `expires_in` ends.

The setting `FOG_OAUTH_TOKEN_TTL` (FOG Configuration → FOG Settings → API
System) sets the token lifetime in seconds. The default is `3600`. The allowed
range is `60` to `86400`. `FOG_API_TOKEN_MAX_DAYS` still caps the lifetime. A
change applies to tokens that FOG issues afterward.

#### Errors

An error from the grant itself uses the RFC 6749 body. A client library can
parse it.

```json
{"error": "invalid_client", "error_description": "Client authentication failed."}
```

| Error | Status | When |
|---|---|---|
| `invalid_request` | 400 | A parameter is missing or sent twice. The content type is wrong. Credentials are in the query string or sent two ways. The server limits the token lifetime so none can be issued. |
| `invalid_client` | 401 with `WWW-Authenticate: Basic realm="fog"` when the client used HTTP Basic, otherwise 400 | The credentials fail. |
| `unsupported_grant_type` | 400 | The `grant_type` is not `client_credentials`. |
| `invalid_scope` | 400 | A requested scope is outside the client's scopes. Or the bound user holds none of them. |

`invalid_client` has one answer for every cause: an unknown client ID, a wrong
secret, a disabled client, a bound user who is disabled or no longer API-only,
and a network that the user's role refuses. The answer never tells which one.

The other errors use the normal problem document:

| Status | When |
|---|---|
| `308 Permanent Redirect` | The API is off (`FOG_API_ENABLED`). The answer points to the web interface. |
| `404 Not Found` | You used the unversioned URL `/fog/oauth/token`. The route exists on `/api/v1` only. |
| `405 Method Not Allowed` | The method is not `POST`. |
| `429 Too Many Requests` | Too many failed sign-ins from one address or for one client ID. Even the correct secret is refused until the window ends. |
| `429 Too Many Requests` with `Retry-After` | The client holds 100 live tokens. Retry after the time in the header. |

A live token is a token that is enabled and has not expired.

#### What a client token can do

A client token gets exactly what its scopes allow. FOG adds no second list of
blocked routes. This includes machine credentials:

- With `agent.enroll`, a token can mint an agent enrollment token. With
  `agent.approve`, it can approve or deny an enrollment. With `agent.revoke`,
  it can revoke an agent token or seat. From FOG 1.7.2, `host.*` and `*` do not
  include these: the scope list must name `agent.<action>` or `agent.*`, and
  the owner must hold the permission too. This applies to every scoped token,
  a person's included. A browser session, basic auth and a token with full
  access keep their permission checks.
- With `task.task`, a token can mint a boot PIN.
- With `webhook.create` or `webhook.edit`, a token can create a webhook. It can
  also rotate a webhook signing secret.

A person's API token with the same scopes can do the same. Give a client only the
scopes its job needs.

One rule is fixed. A client token can never write to the `apitoken`,
`oauthclient`, `user`, `usergroup` or `role` permissions, even if its scope list
is edited by hand.

#### When a token stops working

A token from a client stops working at once when:

- you disable or delete the client;
- you rotate the client secret;
- the bound user stops being API-only.

Enabling a disabled client again does not bring its old tokens back. The client
requests a new token. The token list marks these tokens as `OAuth`. You can
disable one there, but you cannot enable it again.

### Example

While many different tools can be used to make API calls, `curl` is one of the
most basic ones if you are on Linux and want to give it a try:

```bash
curl -H "Authorization: Bearer $FOG_TOKEN" \
     -X GET https://fog.example.com/fog/host
```

The same call using the token pair:

```bash
curl -H 'fog-api-token: yourapitoken' \
     -H 'fog-user-token: yourusertoken' \
     -X GET https://fog.example.com/fog/host
```

## Routes and Methods

To keep the information in the documentation as universal as possible, we only
show the URL for each API call.

### GET

Here are some core GET calls:

| Route | Description |
| --- | --- |
| `/fog/system/info` | Health check &mdash; confirms the API is enabled and reachable. Requires no token and returns a small JSON payload containing the server version. |
| `/fog/task/active` | Returns a list of pending and active tasks. |
| `/fog/multicastsession/current` | Returns a list of active multicast sessions. |
| `/fog/host` | Returns a list of all the registered hosts. |
| `/fog/<class>/export` | Returns the export document that the class's **JSON (All)** button writes. `POST /fog/<class>/import` reads one back. See [[kb/reference/csv_import_export#through-the-api\|Import and export through the API]]. |
| `/fog/<class>/search/<term>` | Returns the records of `<class>` whose name contains the term (hosts also match on MAC address, storage nodes on node hostname, settings on value), e.g. `/fog/host/search/<term>` for hosts or `/fog/image/search/<term>` for images. The term is matched literally: `%` and `_` are not wildcards. A whole-number term also matches the id exactly. |
| `/fog/unisearch?q=<term>&limit=<n>` | Searches every class at once and returns the matches grouped by class, each as `id` and `name`. `limit` caps the rows **per class**, not overall; omit it or pass `0` for no cap. Within a class, names that start with the term sort first. Both fields may be sent as POST body fields instead. Also reachable as `/fog/search?q=`. This is what the sidebar search box in the web UI calls. |
| `/fog/unisearch/<term>/<n>` | The older path form of the call above. A term containing `/`, `?`, `#` or `%` cannot travel in a path segment, so prefer `?q=`. |

### POST

#### Creating an image

Use the following API call to create an image: `/fog/image/create`. You need to
pass the following parameters:

| Parameter | Description |
| --- | --- |
| `name` | The name of the image. |
| `path` | The path to the image. |
| `imageTypeID` | How the image is stored (see the table below). |
| `osID` | The operating system ID for the image. |
| `imagePartitionTypeID` | Which partitions the image holds. `1` is Everything. |

Any other Image field (for example `description`, `format`, or `compress`) may also be included in the body.

**Image types** &mdash; the value to pass as `imageTypeID`:

| `imageTypeID` | Type |
| --- | --- |
| 1 | Single Disk - Resizable |
| 2 | Multiple Partition Image - Single Disk (Not Resizable) |
| 3 | Multiple Partition Image - All Disks (Not Resizable) |
| 4 | Raw Image (Sector By Sector, DD, Slow) |

A successful create returns the full JSON of the saved image object.

**The storage pool of a new image** (FOG 1.9 and later). Send one of these
fields, or neither for the default pool. They set the pool on the master node of
the primary storage group:

| Field | Value |
| --- | --- |
| `storagePoolID` | The ID of a [[#Storage pools\|storage pool]] of that node. `null` is the default pool. |
| `automaticStoragePool` | `true` lets FOG choose the pool with the most free space above its minimum. `false` changes nothing. |

No answer has `automaticStoragePool`. The answer shows the chosen pool in
`storagePoolID`, where `null` is the default pool.

| Answer | When |
| --- | --- |
| `400` `storage_pool.invalid` | A value has the wrong type, or the body has `true` and a `storagePoolID`. An edit answers this for `true` too, because FOG chooses only for a new image. |
| `404` `storage_pool.not_found` | The storage node does not have the pool of `storagePoolID`. |
| `409` `storage_pool.conflict` | The pool of `storagePoolID` cannot take the image, for example because it is turned off. Or, with `true`: no pool can take the image now, FOG cannot read the storage node, or the node or its pools changed before the save. FOG saved nothing. |

After you made space, send the request with a new
[[kb/integrations/api-write-safety#Idempotency-Key|Idempotency-Key]]. The old key
gets the old refusal again.

The rules are in
[[management/web/storage-node#How FOG chooses a pool for a new image|How FOG chooses a pool for a new image]].

#### Creating a task (deploy, capture, etc.)

>[!info] Applies to FOG 1.7.2 and later
>`POST /fog/api/v1/task` answers `405 Method Not Allowed`. Create a task through
>`/fog/api/v1/host/<id>/task` or `/fog/api/v1/group/<id>/task`. The unversioned
>`POST /fog/task` is unchanged, and no create works there.

Put the ID of the host in the URL of the API call: `/fog/host/<id>/task` (this
also works for other tasking objects, such as groups). The body selects the
task with a `taskTypeID` key, for example:

```json
{"taskTypeID": "1"}
```

`taskTypeID` `1` deploys and `2` captures. The full list of task types follows.

>[!warning] The body key is `taskTypeID`, not `taskType`
>The endpoint reads the JSON property `taskTypeID`. A body of
>`{"taskType": "1"}` leaves `taskTypeID` unset and results in a `404`.

**Task types** &mdash; the value to pass as `taskTypeID`:

| `taskTypeID` | Task |
| --- | --- |
| 1 | Deploy |
| 2 | Capture |
| 3 | Debug |
| 4 | Memtest86+ |
| 5 | Test Disk |
| 6 | Disk Surface Test |
| 7 | Recover |
| 8 | Multi-Cast |
| 10 | Hardware Inventory |
| 11 | Password Reset |
| 12 | All Snapins |
| 13 | Single Snapin |
| 14 | Wake-Up |
| 15 | Deploy - Debug |
| 16 | Capture - Debug |
| 17 | Deploy - No Snapins |
| 18 | Fast Wipe |
| 19 | Normal Wipe |
| 20 | Full Wipe |

>[!note] The IDs are not contiguous
>There is intentionally no task type `9`, and `8` is Multi-Cast — pass
>the ID from the table, not the row position.

>[!warning] 21 and 22 no longer exist
>They were the two virus-scan types, and the 1.6 upgrade deletes them —
>queueing either now fails. See
>[[kb/reference/virus-scan-removed|The virus scan is gone in 1.6]].

>[!note] Assign an image first
>You must assign an image to the host (and the image must be enabled) before
>you can deploy it. Assign it with a PUT request (see below).

A successful task call returns an empty string (`""`).

>[!info] Version 1 names the tasks it made (FOG 1.7.2)
>On `/fog/api/v1/`, a task call answers `201 Created` with the tasks it made:
>
>```json
>{"tasks": [{"id": 412, "url": "/fog/api/v1/task/412"}]}
>```
>
>- When the call made exactly one task, the answer also carries
>  `Location: /fog/api/v1/task/<id>`.
>- A group or multicast task lists every task.
>- A host task can reuse the task that the host already holds, for example a
>  Single Snapin added to a queued snapin task. That answer is `200` with that
>  task and no `Location`, because nothing was created.
>- A task type that makes no task, such as a group Wake-Up, answers `200` with
>  an empty `tasks`.
>
>To follow a task, read `GET /fog/api/v1/task/<id>`. Read `state.name` and
>`percent`. `pct` is a zero-padded string, for example `"0000000042"`.
>The unversioned call keeps the empty string.

#### Snapins in a task

The `deploySnapins` key says which snapins the task runs. Send `true` or `-1`
for every snapin of the host, or the ID of one snapin.

| `taskTypeID` | Without `deploySnapins` | A value that is not usable |
| --- | --- | --- |
| 12 (All Snapins) | Every snapin, the same as `true` | `400`, `Invalid value for deploySnapins` |
| 13 (Single Snapin) | `400`, `Invalid value for deploySnapins: it must name one snapin` | The same `400` |
| Any other type | No snapins | `false` and `0` mean no snapins |

For types 12 and 13, `false`, `0` and an ID that does not exist are not usable.
The string `"true"` is not usable either. A `null` is the same as no value.

For a Single Snapin task, name the one snapin by its ID:

```json
{"taskTypeID": 13, "deploySnapins": 7}
```

FOG does not refuse `true` or `-1` for type 13. They queue every snapin, not one.

These rules apply to `/fog/host/<id>/task` and `/fog/group/<id>/task`.

On `/fog/host/<id>/task`, if a snapin task asks for every snapin and the host
has none, FOG refuses the call with `No snapins associated`. The snapins already
queued for the host stay queued.

#### Deploy an archived generation

>[!info] Applies to FOG 1.9 and later

To deploy an archived generation of an image, send `generation` with a Deploy or
Multi-Cast task:

```json
{"taskTypeID": 1, "generation": 3}
```

- `generation` is a JSON integer, 0 or more. A string such as `"3"` answers
  `400`.
- It works for a unicast deploy to one host (`/fog/host/<id>/task`), and for a
  Multi-Cast task of a host or a group (`/fog/group/<id>/task`). A unicast task
  of a group, or a capture, answers `400`.
- Leave it out to deploy the current image.

A group must also name the image that owns the generation, in `imageID`:

```json
{"taskTypeID": 8, "generation": 3, "imageID": 1}
```

A multicast needs a capture manifest for the generation. It always starts a new
session. See
[[management/web/multicast#Multicast an archived generation|Multicast an archived generation]].

| Answer | Cause |
|---|---|
| `400` | FOG refuses the request. For example, the generation has no capture manifest, or a group names no image. |
| `403`, `404` | The host, the group or the image is out of your scope, or you lack the permission. |
| `500` | A server fault. |
| `503` | Another session is being created. FOG created nothing. Send the request again after the time in the `Retry-After` header. |

In version 2, send it to `POST /hosts/{id}/tasks` or `POST /groups/{id}/tasks`.
A group names the image in `imageId`. There, a string answers `422`. See
[[management/web/images#Deploy an archived generation|Deploy an archived generation]].

#### Join a multicast session by name

>[!info] Applies to FOG 1.9 and later

A Multi-Cast task of a host with `"sessionjoin": true` joins the session that
`taskName` names. The session must send the image of the host. An archived
session and a current session follow
[[management/web/multicast#Which session a name joins|one order]]. If no
session matches, a new session starts. The task is refused when no current
session matches and an archived session of another image has the name. A group
task that names an archived session of an image that it deploys answers `400`.

To be sure of the generation, send `generation` and not the session name.

>[!info] Multi-Cast for a group in more than one storage group
>Applies to FOG 1.7 and later. A Multi-Cast task for a group (`/fog/group/<id>/task`)
>starts one session for each storage group that its hosts use. If the hosts use
>two or more storage groups, the call creates nothing and answers `400`. The error
>names each group and its number of hosts. To start one session for each group,
>send the body field `splitByStorageGroup` with the value `true`:
>
>```json
>{"taskTypeID": "8", "imageID": "1", "splitByStorageGroup": true}
>```
>
>If all the hosts use one storage group, FOG ignores the field. A value that is
>not a boolean answers `400`. A scheduled multicast for a group cannot be split.
>Creating or editing an active scheduled task of that kind answers `400` when the
>hosts use two or more storage groups, even with `splitByStorageGroup` set to
>`true`. See
>[[management/web/multicast#One task for hosts at several sites|Multicast Sessions]].

### PUT

Edit a host: `/fog/host/<id>/edit`. Example body:

```json
{"imageID": "1"}
```

A successful edit returns the full JSON of the updated host object.

A PUT changes only the fields in the body. Every other field keeps its value.
This is a known difference from RFC 9110, where PUT replaces the whole object.

**Storage nodes.** From FOG 1.7.2, an edit of a storage node that changes its
address, user, SSH port or FTP port must also send a new, non-empty `pass`.
Without it, the edit answers `400` (`422` on `/api/v1`) and changes nothing.
The edit page applies the same rule. It stops FOG sending the stored password
to a new address. The rule applies to PUT, PATCH and `PUT /fog/storagenode/join`.

### PATCH

From FOG 1.7.2, `PATCH /fog/host/<id>` is the same partial update as PUT. It
also works on `/edit` and `/update`, and on `/fog/api/v1/`. Use PATCH in new
scripts, because it names what the call does.

PATCH needs the same permission as PUT, and the same token scope. It takes
`If-Match` the same way. PATCH does not work on `/join`.

## Boot PINs

>[!info]
>Applies to FOG 1.7 and later.

A boot PIN lets a technician join one multicast session at the iPXE boot menu
with only a PIN. See [[management/web/multicast#Join by PIN|Join by PIN]]
for the whole feature. Both routes need the `task.task` permission. The session
request also needs the Multi-Cast task type.

Request a PIN for a session:

```
POST /fog/multicastsession/<id>/pin
```

The body is optional. To set how long the PIN works, send `minutes`, from 1 to
the value of `FOG_BOOT_PIN_MAX_MINUTES` (default 1440):

```json
{"minutes": 480}
```

With no body, or no `minutes`, the PIN expires after `FOG_BOOT_PIN_MINUTES`
minutes, capped at the maximum. A `minutes` value that is not a whole number in
that range answers `400`, and FOG issues no PIN.

A successful request answers `201`:

```json
{"id": 12, "pin": "483920", "expires": "2026-11-29 14:30:00"}
```

The server shows the PIN in this answer only. It stores a SHA-256 hash. The
`expires` value is in the server storage time zone. The task that a join creates is owned by the
user who made this request.

An id that does not exist answers `404`. A session that was canceled, finished,
or started answers `409`.

Request a PIN for an image. See
[[management/web/images#Deploy Image by PIN|Deploy Image by PIN]]. The
request needs the Deploy task type, not Multi-Cast:

```
POST /fog/image/<id>/pin
```

It takes the same optional `minutes` body. It also takes an optional JSON
boolean `unattended`. With `true`, the boot menu skips the image confirmation
for this PIN. A missing field means `false`. The session route ignores the
field.

```json
{"minutes": 480, "unattended": true}
```

A successful request answers `201`
with the same body as above. The PIN
deploys that image only, to any host that uses it before it expires. The
assigned image of the host does not change.

| Answer | Cause |
|---|---|
| `404` | The image does not exist, or it is outside the scope of the caller |
| `400` | `minutes` is not a whole number from 1 to `FOG_BOOT_PIN_MAX_MINUTES`, or `unattended` is not a boolean |
| `409` | The image is disabled |
| `403` | The caller does not hold the Deploy task type |

Revoke a PIN with the `id` from either answer above:

```
DELETE /fog/bootpin/<id>
```

An id that does not exist answers `404`. `bootpin` is not a class. It has no
generic list, get, or edit route.

## Storage pools

New in FOG 1.9. These routes list and change the
[[installation/server/native-storage-pools|image storage pools]] of a storage
node. They exist on `/api/v1` and on the unversioned routes, not on version 2.

| Route | What it does | Needs |
|---|---|---|
| `GET /storagenode/<id>/pools` | Lists the pools, with the state that FOG read last. It does not contact the node. | `storagenode.view` |
| `GET /storagenode/<id>/pools/state` | Reads the state of the pools from the node now, at most once a minute. | `storagenode.edit` |
| `POST /storagenode/<id>/pools` | Adds a pool. Answers `201` and the pool. | Full access (`*`) |
| `PATCH /storagenode/<id>/pools/<poolID>` | Changes `minFree`, `enabled` or `default`. | `storagenode.edit` |
| `DELETE /storagenode/<id>/pools/<poolID>` | Removes a pool. It does not delete files on the node. | Full access (`*`) |

```
$ curl -s -X POST -H "Authorization: Bearer $TOKEN" \
    -H 'Idempotency-Key: 0c7f3b52-8a51-4d0e-b7a3-5f1f3f0a9d11' \
    -H 'Content-Type: application/json' \
    -d '{"path":"/images2","minFree":53687091200}' \
    https://fog.example.com/fog/api/v1/storagenode/3/pools
```

- `path` is the folder on the node. Only `POST` takes it, and it cannot change later.
- `minFree` is the minimum free space in bytes. Send a whole number, not a text.
  In FOG 1.10 and later, a `PATCH` of a pool on an
  [[management/web/image-stores|image store]] gives the value to every pool of
  that store. It answers `403` when you cannot see every storage node of the store.
- `sharedFilesystem` on `POST` is `true` when you confirm that the folder is on
  the system disk of the node, or on the disk of another folder of FOG. Without
  it, FOG refuses such a folder with `409`.
- `notice` in the answer of a `PATCH` or a `DELETE` tells you what you must
  still do on the node. It is null when there is nothing to do.
- In FOG 1.10 and later, `notice` in the answer of a `POST` tells you whether FOG
  attached the folder to an image store, or why not. It is null when no other
  folder is attached to that store.
- A node that does not answer is not an error. The state of its pools is `unknown`.
- `state.detail` is a sentence when the folder of the pool overlaps another
  folder of the same machine. This can happen when two storage node records
  prove to be one machine after you added the pool. Deploys and captures do not
  stop. Move one of the two folders, because a delete in one can remove files of
  the other.

## Image stores

>[!info] Applies to FOG 1.10 and later

These routes list, read and change the
[[management/web/image-stores|image stores]]. They exist on `/api/v1` and on the
unversioned routes, not on version 2.

| Route | What it does | Needs |
|---|---|---|
| `GET /imagestore` | Lists the stores, in the order of their names, as `{"stores": [...]}`. | `storagenode.view` |
| `GET /imagestore/<id>` | Reads one store. | `storagenode.view` |
| `PATCH /imagestore/<id>` | Changes `name`, `minFree` or both. Answers the store. | `storagenode.view` and `storagenode.edit` |

A store has these fields:

| Field | Meaning |
|---|---|
| `id` | The ID of the store. |
| `name` | The name that a person set. Without one it is the storage node and the path of the first folder in `folders`. |
| `named` | `true` when a person set the name. |
| `minFree` | The minimum free space in bytes, `0` for none. Every storage pool of the store has it. |
| `folders` | The folders that lead to the store, of the storage nodes that you can see. Each has `nodeID`, `nodeName`, `nodeEnabled` and `path`. |

The body of a `PATCH` has the key `name`, the key `minFree` or both, and no other:

```json
{"name": "Main NAS", "minFree": 53687091200}
```

- The name is one line of text of at most 250 characters, with no emoji. FOG
  removes the spaces around it.
- An empty text, or the automatic name, brings the automatic name back.
- `minFree` is a whole number. A new value answers `403` when you cannot see every
  storage node of the store.
- A bad body, name or minimum answers `400` `image_store.invalid`. So does a
  minimum for a store with no storage pool.
- A store that does not exist answers `404` `image_store.not_found`. So does a
  store whose storage nodes you cannot see.
- No route adds or deletes a store. FOG finds the stores itself.

## Agent requests

>[!info] Applies to FOG 1.10 and later

`/api/v1` has the requests of new agents. An older version answers `404` there,
and has the list, `approve` and `deny` on the unversioned routes only. The agent
tokens stay on the unversioned routes and on version 2.

| Route | What it does | Needs |
|---|---|---|
| `GET /agent/enrollments` | Lists the requests that wait. With `?state=denied`, lists the denied ones. | `host.view` |
| `POST /agent/enrollment/<id>/approve` | Approves a request that waits. | `host.edit` |
| `POST /agent/enrollment/<id>/deny` | Denies a request that waits. | `host.edit` |
| `POST /agent/enrollment/<id>/allow-again` | Moves a denied request back to the ones that wait. `/api/v1` only. | `host.edit` |

`allow-again` needs the `decisionVersion` of the request from the denied list:

```json
{"decisionVersion": "42:9f86d081884c7d659a2feaa0c55ad015"}
```

A request that is not denied, or that changed after you read it, answers `409`.
Read the list again. An API token with a list of scopes also needs
`agent.approve` for the three actions. What happens after it:
[[installation/client/install-fog-agent#Allow a denied agent again|Allow a denied agent again]].

## Fields you leave out of a create

When you create an object, a field that the request leaves out takes the
default value of its database column. The database decides the default, not
FOG. For example, a `POST /fog/image/create` without `isEnabled` creates an
enabled image. This matches the default that the API Documentation page shows
for the field.

A field that you send is stored as you sent it, even when the value is `0` or
an empty string. An edit of an existing object keeps the stored value of each
field that the request leaves out.

>[!note] User create and `api`
>A user that you create over the API without the `api` field still gets `0`.
>The API access of the new user stays off until you send `api`.

## Cancelling a task

A cancel always names one object. Use `DELETE /fog/<class>/<id>/cancel`, for
example `DELETE /fog/task/<id>/cancel`. An id that does not exist answers
`404`.

>[!warning] Bulk cancel is removed
>`DELETE /fog/<class>/cancel` without an id is no longer a route. It does not
>cancel every active object of the class. A script that sends it must cancel
>each object by id. This includes the FogApi command
>`Remove-FogObject -type objectactivetasktype`, which sends that request.

## Bulk edit and permissions

`PUT /fog/<class>/join` edits many existing objects with one request. It needs
the `<class>.edit` permission. A role that has `<class>.create` and not
`<class>.edit` gets `403 Forbidden`.

`POST /fog/group/join` adds hosts to a group. When the name is a new group, the
request needs `group.create`. When the name is a group that exists, the request
also needs `group.edit`.

On FOG 1.7.2 and later, `hosts` must be a JSON list. Any other value that is
not empty, for example `"abc"` or `{}`, answers `400 Bad Request` (`422` on
`/api/v1`), and FOG creates no group. Before 1.7.2, the request answered `500`
and could leave the new group behind.

From FOG 1.7.2, a bulk edit is all or nothing. When one object clashes on a
unique value, the request answers `409` and no object changes. When one object
is refused, for example by a check on its name, the request answers `400`
(`422` on `/api/v1`) and no object changes. Before 1.7.2, the objects saved
before the clash kept the change.

Each object in a bulk edit passes the same checks as a single edit. A field that
the body does not name keeps its stored value.

## Status codes and errors

An error answers with a JSON body of the form `{"error": "<message>"}`.

| Status | When |
| --- | --- |
| `400 Bad Request` | The body of a create or an edit is not a JSON object. |
| `400 Bad Request` | A required field is null or blank. |
| `400 Bad Request` | An edit sets an empty name, or a name of only spaces. |
| `403 Forbidden` | The user does not have the permission that the route needs. |
| `403 Forbidden` | The user's roles do not allow API access from the network the request comes from. |
| `404 Not Found` | The id in the URL does not exist, including a cancel for that id. |
| `404 Not Found` | No route matches the path, for example `GET /fog/host/abc`. |
| `405 Method Not Allowed` | The path exists, but not for this HTTP verb. The `Allow` header lists the verbs that work. |
| `409 Conflict` | A create or an edit uses a name that exists. FOG removes spaces at the start and end of a name before it saves, so `" lab"` conflicts with `lab`. |
| `409 Conflict` | A delete is refused because another record still refers to the object. See [[kb/reference/referential-integrity\|Referential Integrity]]. |
| `409 Conflict` | An edit sets a unique value that another object holds (FOG 1.7.2 and later). It answered `500` before. |

An unrouted path answered `501 Not Implemented` in earlier 1.6 builds. It now
answers `404`, or `405` for a wrong verb.

## API settings

Set these in **FOG Configuration → FOG Settings → API System**.
`FOG_WEBHOOK_RETENTION_DAYS` is in **Logging Settings**.

| Setting | Default | From FOG | Effect |
|---|---|---|---|
| `FOG_API_ENABLED` | `1` | 1.5 | `0` turns the API off. Version 1 and the unversioned routes answer 308 to the web interface. Version 2 answers 503 |
| `FOG_API_TOKEN` | generated at install | 1.5 | The global token of the token pair. From FOG 1.9, FOG stores only its hash |
| `FOG_API_ETAG_KEY` | generated at first use | 1.7.1 | The key of the [[kb/integrations/api-write-safety\|ETags]]. Do not edit it |
| `FOG_API_RATE_LIMIT_ENABLED` | `1` | 1.7.1 | The switch for all [[kb/integrations/api-write-safety#Rate limits\|rate limits]] |
| `FOG_API_RATE_LIMIT_PER_MINUTE` | `1200` | 1.7.1 | Requests each minute for one user or OAuth client. `0` turns the limit off. Before FOG 1.9, each Bearer token has its own limit |
| `FOG_API_RATE_LIMIT_ANON_PER_MINUTE` | `300` | 1.7.1 | Requests each minute for one IP address on a route with no sign-in. `0` turns the limit off |
| `FOG_API_AUTH_FAIL_LIMIT` | `20` | 1.7.1 | Failed sign-ins in one window before FOG answers 429. `0` turns the limit off |
| `FOG_API_AUTH_FAIL_WINDOW` | `300` | 1.7.1 | The seconds in that window |
| `FOG_API_ALLOW_HTTP` | `0` | 1.7.2 | `1` accepts credentials over plain HTTP. It never applies to `oauth/token`. See [HTTPS](#https) |
| `FOG_API_TRUSTED_PROXIES` | empty | 1.7.2 | Reverse proxies whose `X-Forwarded-Proto` header FOG believes |
| `FOG_API_TOKEN_MAX_DAYS` | `0` | 1.7.2 | The longest life of a new API token, in days. `0` means no limit |
| `FOG_OAUTH_TOKEN_TTL` | `3600` | 1.7.2 | The life of an OAuth access token, in seconds. From 60 to 86400 |
| `FOG_API_REFUSE_LEGACY_AUTH` | `0` | 1.9 (Beta) | `1` refuses HTTP Basic and the token pair with 401 `auth.legacy_refused`, on every prefix |
| `FOG_WEBHOOK_RETENTION_DAYS` | `90` | 1.7.2 | Days to keep webhook events and delivery attempts. `0` keeps everything |
| `FOG_WEBHOOK_ALLOW_SELF` | `0` | 1.7.2 | `1` allows a [[kb/integrations/webhooks#Which URLs are refused\|webhook URL]] that points at this server |
| `FOG_WEBHOOK_ALLOW_PRIVATE` | `1` | 1.7.2 | `0` refuses webhook URLs on private network addresses |

## HTTP headers

These are the headers the REST API reads or sends. The fog-agent channel has its
own headers, and they are not listed here.

### Request headers

| Header | From FOG | Effect |
|---|---|---|
| `Authorization` | 1.5 | HTTP Basic. From 1.6.0 also a [Bearer token](#bearer-token-recommended) |
| `fog-api-token`, `fog-user-token` | 1.5 | The [token pair](#token-pair) |
| `Accept` | 1.7.1 | `application/problem+json` asks for that media type on an error. The metrics route also reads it |
| `Content-Encoding: gzip` | 1.6.0 | A compressed body. Only the saved filter routes read it and, from 1.9, the `PATCH` of an image generation |
| `If-Match` | 1.7.1 | Change an object only if its `ETag` still matches |
| `If-None-Match` | 1.7.1 | Answer 304 when the object did not change |
| `Idempotency-Key` | 1.7.1 | Run a `POST` one time, even when you retry it |
| `traceparent`, `X-Request-Id` | 1.9 (Beta) | Your own trace id |
| `X-Forwarded-Proto` | 1.7.2 | Believed only from an address in `FOG_API_TRUSTED_PROXIES` |
| `X-CSRF-Token` | 1.6.0 | Required on a write that uses a browser session |

### Response headers

| Header | From FOG | Meaning |
|---|---|---|
| `FOG-Request-Id` | 1.7.1 | The id of this request. Search the server log for it |
| `FOG-Trace-Id` | 1.9 (Beta) | Your trace id, sent back |
| `X-Request-Id` | 1.9 (Beta) | Sent back when your trace id came in `X-Request-Id` |
| `FOG-API-Stability` | 1.9 (Beta) | `stable` on every [[kb/integrations/api-v2\|version 2]] answer |
| `ETag` | 1.7.1 | The version of the object |
| `Idempotent-Replayed` | 1.7.1 | `true` when the answer is a stored one |
| `Retry-After` | 1.7.1 | The seconds to wait before you send the request again |
| `RateLimit`, `RateLimit-Policy` | 1.7.1 | What is left of your rate limit |
| `Deprecation` | 1.7.1 | When FOG deprecated what you used |
| `Sunset` | 1.7.1 | The removal date of a deprecated item. FOG sends none today |
| `Link` | 1.6.0 | Pagination links. From 1.7.1 also `rel="deprecation"`, and from 1.9 `rel="successor-version"` |
| `Location` | 1.7.2 | The new object, after a create on `/api/v1` or version 2 |
| `Allow` | 1.6.0 | The methods that work, on a 405 |
| `WWW-Authenticate` | 1.7.2 | What credential to send. From 1.8 it can name a missing scope |
| `Cache-Control: no-store`, `Pragma: no-cache` | 1.7.2 | On OAuth, metrics and other answers that must not be stored |
| `Vary: Accept` | 1.9 (Beta) | On metrics |
| `X-FOG-Truncated` | 1.7.0 | `1` when an export stopped at its row limit |

## Null in list responses

A list endpoint sends JSON `null` for a column that is `NULL` in the database.
It sent an empty string before. For example, a host with no image now lists
`"imageID": null`. This matches the response for a single object.

>[!warning] Scripts that test for an empty string
>A script that tests `-eq ''` or `== ""` to find an unset value must also accept
>`null`.

The `pxemenuoptions` list sends `regMenu` as an integer, the same as the
response for a single object. The text label is in a separate `regMenuText`
key.

## Pagination, expansion & plugin items

FOG 1.6 adds opt-in query features for working with the API: paging large list
results, inlining related objects with `?expand=…`, and reading plugin-injected
associations from the `pluginItems` envelope. See
[API Pagination, Expansion & Plugin Items](api-expansion-and-pagination.md).
