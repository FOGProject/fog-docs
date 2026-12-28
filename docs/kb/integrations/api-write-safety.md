---
title: API Write Safety
aliases:
    - API Write Safety
    - API ETag
    - API Idempotency-Key
    - API Rate Limits
    - 1.6/kb/integrations/api-write-safety
description: ETag and If-Match, Idempotency-Key and rate limits of the FOG REST API, with the settings and the exemptions
context_id: api-write-safety
tags:
    - 1_6-changes
    - kb
    - integrations
    - api
---

# API write safety

> [!note]
> This page applies to FOG 1.7.1 and later.

## What your FOG version has

| FOG version | Write safety features |
|---|---|
| 1.7.1 | ETags, `Idempotency-Key` on create and task create, and rate limits |
| 1.9 (Beta) | `Idempotency-Key` on more `POST` routes |

Three features make a write to the FOG REST API safe. Each one protects
against a different failure.

| Feature | Failure it prevents |
|---|---|
| `ETag` and `If-Match` | Two clients change one object, and the second overwrites the first without notice. |
| `Idempotency-Key` | A client retries a create after a timeout, and the server creates the object twice. |
| Rate limits | A client sends too many requests, or guesses a credential. |

Every feature is off until the client asks for it, except the rate limits.
The rate limits are on by default, and the defaults are above what a script or
an integration sends.

All of this works on the unversioned routes and on `/api/v1`. See
[[kb/integrations/api-versioning|API Versioning]]. Every error is a problem
document. See [[kb/integrations/api-problems|API Errors (Problem Documents)]].

## ETag, If-None-Match and If-Match

`GET /{class}/{id}` sends an `ETag` header. The tag is a keyed hash (HMAC-SHA256)
of the stored fields of the object. It changes when any field changes, a field
that the response does not show included.

The key is a secret of the server, `FOG_API_ETAG_KEY` in FOG Settings → API System.
The server generates it the first time it needs it. The key is never shown in the
API or in the settings page. Do not edit it. A tag is not computable without the
key, so a tag does not confirm a guess at a hidden value such as a password.
If you change the key, the only effect is that the tags that clients hold stop
matching.

```
$ curl -si -H "Authorization: Bearer $TOKEN" https://fog.example.com/fog/api/v1/os/1
HTTP/1.1 200 OK
ETag: "3f1c0a9b6d2e47f8a1b5c0d9e8f7a6b5"
```

### Read only when the object changed

Send the tag back in `If-None-Match`. The server answers 304 with no body when
the object has not changed.

```
$ curl -si -H "Authorization: Bearer $TOKEN" \
    -H 'If-None-Match: "3f1c0a9b6d2e47f8a1b5c0d9e8f7a6b5"' \
    https://fog.example.com/fog/api/v1/os/1
HTTP/1.1 304 Not Modified
ETag: "3f1c0a9b6d2e47f8a1b5c0d9e8f7a6b5"
```

`If-None-Match: *` and a list of tags work too.

### Change only if nobody else did

Send the tag in `If-Match` on a `PUT`, a `PATCH` or a `DELETE` of `/{class}/{id}`.
The change happens only if the tag still matches.

In [[kb/integrations/api-v2|version 2]] (FOG 1.9), `DELETE /boot-pins/{id}` and
`DELETE /agent-tokens/{id}` take no `If-Match`. No route gives the `ETag` of a
boot PIN or an agent token. The server answers 422
`request.if_match_refused` and deletes nothing.

```
$ curl -si -X PUT -H "Authorization: Bearer $TOKEN" \
    -H 'If-Match: "3f1c0a9b6d2e47f8a1b5c0d9e8f7a6b5"' \
    -H 'Content-Type: application/json' \
    -d '{"name":"Windows 11"}' \
    https://fog.example.com/fog/api/v1/os/1
HTTP/1.1 200 OK
ETag: "9a8b7c6d5e4f30211e0d9c8b7a695847"
```

The answer carries the new `ETag`. Keep it for the next change.

If another client changed the object first, the server answers 412 with the code
[[kb/integrations/api-problems|`request.precondition_failed`]].
The answer carries the current `ETag`. Nothing changed. Read the object again,
apply your change to the new state, and send it with the new tag.

```
HTTP/1.1 412 Precondition Failed
ETag: "9a8b7c6d5e4f30211e0d9c8b7a695847"
Content-Type: application/problem+json
```

Rules:

- `If-Match` takes one tag, a list of tags, or `*`. `*` matches any object that
  exists.
- A tag that a web server changed when it compressed the response still
  matches. nginx sends `W/"..."`, Apache sends `"...-gzip"` or `"...-br"`.
  The server compares the tag without those changes. Before this fix
  ([fogproject#3238](https://github.com/FOGProject/fogproject/issues/3238)),
  a client that accepted gzip got 412 on every `If-Match`. Update to
  `dev-branch`, or send `Accept-Encoding: identity` on the `GET`.
- [[kb/integrations/api-v2|Version 2]] does not accept a changed tag. It
  answers 412. Send the `etag` field of the body, which no web server changes.
- With no `If-Match`, the request is unconditional, as before.
- With `If-Match`, the server holds a lock on the object while it compares and
  writes, so two requests with the same tag cannot both succeed. One gets 200
  and the other gets 412.
- If the lock is held for more than 5 seconds, the server answers 503 with the
  code [[kb/integrations/api-problems|`server.busy`]] and
  `Retry-After: 1`. Send the request again.

## Idempotency-Key

A `POST /{class}` (create) and a `POST /{class}/{id}/task` (create a task) accept
an `Idempotency-Key` header. Use a new random value for each operation, for
example a UUID.

From FOG 1.9, these `POST` routes read it too: join, import, create with file,
snapin file upload, plugin install, image restore and verify, image engine
change, retry and cancel, lease import, storage pool create, webhook test and
redeliver, enrollment decision, seat removal, saved filters, user preferences
and the settings cache routes. A plugin route does not read it.
On version 1, a route that answers a secret ignores it.

In version 2, every `POST` reads it. FOG stores
[[kb/integrations/api-v2#A secret is shown once|an answer that holds a secret]]
encrypted, and only the same caller gets it again.

```
$ curl -si -X POST -H "Authorization: Bearer $TOKEN" \
    -H 'Idempotency-Key: 6f1d2c0a-3b7e-4c55-9a10-0f2d8e7b4a31' \
    -H 'Content-Type: application/json' \
    -d '{"name":"lab-pc-01"}' \
    https://fog.example.com/fog/api/v1/host
```

The server runs the first request with a key and stores the answer. A request
with the same key and the same method, path and body gets the stored status and
body. From FOG 1.9, the caller must also have the same access as before: the
same permissions, sites and token scopes. The replay carries `Idempotent-Replayed: true`. Nothing is
created twice.

### Retry rules

| Situation | Answer |
|---|---|
| The key is new. | The request runs. |
| The same key, the same request, the first one is done. | The stored answer, with `Idempotent-Replayed: true`. |
| The same key, the first request is still running. | 409 [[kb/integrations/api-problems\|`idempotency.in_progress`]] with `Retry-After: 1`. Send it again. |
| The same key, another method, path or body. | 422 [[kb/integrations/api-problems\|`idempotency.key_reused`]]. |
| FOG 1.9: the same key, but the permissions, the sites or the token scopes of the caller changed. | 422 [[kb/integrations/api-problems\|`idempotency.key_reused`]]. The first request may have run. |
| FOG 1.9: the same key, but the caller may no longer see the object in the path. | The answer of a new request: 403 or 404. |
| FOG 1.9, [[kb/integrations/api-v2\|version 2]]: a repeat of the create of a boot PIN, an image restore or a webhook. The caller may no longer see the new object, or it was deleted. | 422. |
| The key is empty, longer than 255 characters, or not printable ASCII. | 400 [[kb/integrations/api-problems\|`idempotency.key_invalid`]]. |
| The first request failed with a 5xx and changed nothing. | The server forgets the key. A retry runs again. |
| FOG 1.9: the first request changed something, then failed with a 5xx. | The stored 5xx, with `Idempotent-Replayed: true`. The change does not run again. |
| FOG 1.9: the first request changed something, then ended without an answer. | 409 [[kb/integrations/api-problems\|`idempotency.in_progress`]] for 24 hours. |

A 4xx answer is stored too, so a retry of a refused request gets the same
refusal for 24 hours. Fix the cause, then send a new key. From FOG 1.9, this
includes a refused task create, such as "This host already has an active task".

From FOG 1.9, the server does not store a 401, a 403 or a 404 when the request
changed nothing. After you give the caller the missing access, the same key works.

Before you send a new key after a 422, read the object. The first request may
have made it. Before FOG 1.9, do the same before you repeat a request after a 5xx.

### After a failed request (FOG 1.9)

| What you get | What it means | What to do |
|---|---|---|
| A 5xx without `Idempotent-Replayed` | The first answer. The request may have changed something. | Send the same key again. |
| A 5xx with `Idempotent-Replayed: true` | The first request changed something, then failed. | Read the object, then send a new key for what is missing. |
| A 409 `idempotency.in_progress` that does not end | The first request changed something, then ended without an answer. | Read the object, then send a new key for what is missing. |

An answer can hold a secret, such as a boot PIN, an agent token or a webhook
secret. In the last two rows, that value is lost. Make a new one with a new key.

The server records changes in the database. It does not record a change of a
file, such as an uploaded snapin file.

The update to this version counts as a change of access. A key from before the
update answers 422, for up to 24 hours.

- A key belongs to the user. Two users can use the same key without a clash.
- The server keeps a key for 24 hours.
- A request with no `Idempotency-Key` header runs as it always did.
- If the server cannot read or write its key store, a request that carries a key
  answers 503 [[kb/integrations/api-problems|`server.unavailable`]].
  It does not run the request without protection. From FOG 1.9, you get the same
  answer when the server cannot read the access of the caller or the new object.
  Send the same key again.

## Rate limits

The router counts requests in fixed windows. A request over a limit gets 429
and `Retry-After`, the number of seconds to wait.

| Limit | Counts | Default | Code |
|---|---|---|---|
| Per caller | Each request of one signed-in user, with any credential: a personal API token, basic auth, or the fog-api-token and fog-user-token headers. An OAuth client has a count of its own, for all its tokens. Before FOG 1.9, each Bearer token has its own count. | 1200 each minute | [[kb/integrations/api-problems\|`rate_limit.exceeded`]] |
| Per IP, no sign-in | Each request to a route that needs no sign-in, such as `system/status`. | 300 each minute | [[kb/integrations/api-problems\|`rate_limit.exceeded`]] |
| Failed sign-ins per IP and credential | Each request that presents a credential and gets a 401: a bad token, a bad password. The count is for one IP address and one presented credential or user name, and a password counts for the user name. A request with no credential at all also gets a 401, but it is not counted. An `Authorization: Bearer` header with no token after it counts as no credential. | 20 each 300 seconds | [[kb/integrations/api-problems\|`rate_limit.auth_failures`]] |

The IP address is the address that connects to the server. The server never
reads `X-Forwarded-For`, because a client can write it.

A limited response carries two headers, on a success too, so a client can slow
down before it is refused. They follow the IETF RateLimit header fields draft.

```
RateLimit-Policy: "principal";q=1200;w=60
RateLimit: "principal";r=1187;t=23
```

`q` is the quota, `w` is the window in seconds, `r` is what is left, and `t` is
the seconds until the window ends. The policy name is `principal`, `anonymous`
or `auth-failures`.

### The failed sign-in limit refuses first

The server counts failed sign-ins for each IP address and each credential that
the request presents. A request presents one credential (a Bearer token) or up
to three (the `fog-api-token` header, the `fog-user-token` header and a basic
auth user name). Each credential that fails is counted in its own count. The
server reads the credentials from the request headers, looks up nothing in the
database, and stores only a hash of each one. For basic auth the count is for
the user name, whatever other headers the request carries. The server ignores
trailing spaces and case in the name, so `admin`, `Admin` and `admin ` share
one count. It also ignores accents when the PHP `intl` extension is installed.

The server checks the counts before it tests any credential. When the IP
address and any one credential of the request are at the limit, the server
answers 429 and tests nothing. The answer depends only on the counts. It does
not show whether a user name exists. A correct credential that comes with a
user name at the limit also gets 429, until the window ends. This stops a
guessing script from learning which guess was right.

The limit caps password guesses for each IP address and each user name. It does
not cap token guesses one by one, because each wrong token has its own count.
This is safe: a Bearer token and a user token are 512-bit random values, so
guessing one is impractical. The `fog-api-token` is one value for the server.
It does not sign in anyone alone: a request must also carry a user token or a
basic-auth password.

A script with a bad credential does not block other scripts at the same IP
address. Example: many scripts reach the server through one reverse proxy, so
all have the same IP address. One script has a stale token and fails 20 times.
That script gets 429. The other scripts, with their own valid tokens, keep
working. A request that presents no credential counts nothing.

The limit can only refuse a request earlier. It never lets a request skip a
credential test and never changes who is allowed.

>[!info] Applies to FOG 1.9 and later
>The sign-in page of the web interface uses the same limit and the same count for
>each user name. So wrong passwords on the page and in the API count together. See
>[[kb/troubleshooting/too-many-failed-sign-ins|Too Many Failed Sign-Ins]].

### Settings

Under FOG Configuration → FOG Settings → API System:

| Setting | Default | Meaning |
|---|---|---|
| `FOG_API_RATE_LIMIT_ENABLED` | on | The switch for all three limits. |
| `FOG_API_RATE_LIMIT_PER_MINUTE` | 1200 | Requests each minute for one user or OAuth client. 0 turns this limit off. Before FOG 1.9, each Bearer token has its own limit. |
| `FOG_API_RATE_LIMIT_ANON_PER_MINUTE` | 300 | Requests each minute for one IP on a route that needs no sign-in. 0 turns this limit off. |
| `FOG_API_AUTH_FAIL_LIMIT` | 20 | Failed sign-ins from one IP with one credential or user name in a window. `FOG_API_AUTH_FAIL_LIMIT=0` disables the failed sign-in limit; the window is at least 1 second. |
| `FOG_API_AUTH_FAIL_WINDOW` | 300 | Seconds in the failed sign-in window. The window is at least 1 second. A 0 here does not disable the limit: use `FOG_API_AUTH_FAIL_LIMIT=0`. |
| `FOG_API_ETAG_KEY` | generated | The key of the ETags (see above). Do not edit. |

A value that is not a number reads as its default.

### What is never limited

| Traffic | Why |
|---|---|
| `/agent/v1/*` | The fog-agent on each host. It is machine traffic at fleet scale: 10,000 agents that poll every 60 seconds send about 167 requests each second. It has no API token to count. |
| A browser with a session cookie | A person in the web interface, which the CSRF check already protects. In FOG 1.9, failed sign-ins on the sign-in page do count. |
| Storage nodes, FOS, the legacy FOG client and the FOG services | They do not use the REST router. They use their own scripts and the database. |

A path that only contains `agent/v1/` is a REST route and is counted.

### Failure of the limiter

If the settings or the `apiRateLimits` table cannot be read, no limit applies
and the server writes one line to the error log for the request. A broken
limiter does not take the API down. A server that has not yet run the
schema update has no limit.

### Fleet sizing

The defaults assume 10,000 hosts, 50 storage nodes and 50 administrators. A
script that sends 20 requests each second is exactly at the 1200 default. If an
integration sends more, raise `FOG_API_RATE_LIMIT_PER_MINUTE` or set it to 0.
A monitor that probes `system/status` once a minute is far below the 300 limit.
Many probes from one IP, for example many monitors behind one proxy, share the
anonymous limit of that IP.

## List order

A list now always ends its order with the primary key. Objects that tie on the
sort field come back in the same order on every page, so paging with `limit` and
`offset` does not repeat or skip an object.

## Writes that FOG refuses

These rules apply to `/api/v1` and to the unversioned routes, from the first
FOG release after 1.8.1:

- The name of a setting cannot be changed. FOG finds a setting by its name.
  A `PUT` that sends the stored name works as before. A different name gets
  `400`, or `422` on `/api/v1`.
- A user who is limited to sites can create a snapin task only on a snapin job
  of a host in those sites. The same rule applies to a multicast session
  association and its task. Any other job or task gets `404`.
- A user who is limited to sites can put a task in a multicast session only when
  every host of that session is in those sites. An empty session has no host, so
  it is refused too. This covers the session of a task, a multicast session
  association, and a task that joins a session by name. The answer is `404`.
- `FOG_API_ETAG_KEY` takes no value from the API. The server makes it. A value
  gets `400`, or `422` on `/api/v1`.
- A user who is limited to sites can request a boot PIN for a multicast session
  only when every host of that session is in those sites. A session with no host
  yet is allowed. Any other session gets `404`.
