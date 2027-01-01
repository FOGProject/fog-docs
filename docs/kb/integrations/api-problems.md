---
title: API Errors (Problem Documents)
aliases:
    - API Errors
    - API Problem Codes
    - Problem Documents
    - 1.6/kb/integrations/api-problems
description: The body of every FOG REST API error, the code that identifies it, and the request id that finds it in the server log
context_id: api-problems
tags:
    - 1_6-changes
    - kb
    - integrations
    - api
---

# API errors (problem documents)

> [!note]
> This page applies to FOG 1.7.1 and later.

## What your FOG version has

| FOG version | Error features |
|---|---|
| 1.7.1 | Problem documents, `code` and request ids |
| 1.7.2 | More codes, such as `auth.tls_required` |
| 1.9 (Beta) | Trace ids, `auth.legacy_refused`, and [[kb/integrations/api-v2\|version 2]] bodies with no `error` key |

Every error from the FOG REST API has a body that follows RFC 9457
("problem details"). The body also keeps the `error` key that older scripts read.

## The body

```json
{
  "type": "https://docs.fogproject.org/en/latest/1.6/kb/integrations/api-problems#host.not_found",
  "title": "Not found",
  "status": 404,
  "detail": "No such host.",
  "instance": "urn:fog:request:6f0c2a9e1b7d4c35a8e2f19d03b7c6aa",
  "code": "host.not_found",
  "error": "No such host."
}
```

| Member | Meaning |
|---|---|
| `code` | The stable key of the error. **Branch on this member.** |
| `title` | A short name for the code. It is translated, so never branch on it. |
| `detail` | What went wrong in this request. It is translated, so never branch on it. |
| `status` | The HTTP status code. |
| `type` | A link to the explanation of the code on this page. |
| `instance` | `urn:fog:request:<id>`. The request id. |
| `traceId` | The trace id that you sent with the request. New in FOG 1.9. Absent when you sent none that is valid. |
| `error` | The same text as `detail`. Older scripts and the web UI read it. |
| `errors` | On a field validation failure: a list of `{"field", "code", "message"}`. |

A few errors add members of their own at the top level. For example, an unknown
filter lists the fields that are valid in `valid`. A conflict lists the blocking
items in `conflicts`.

## Media types

The body is the same for every caller. Only the `Content-Type` changes:

- `application/problem+json` when the request sends `Accept: application/problem+json`.
- `application/problem+json` always, on the versioned prefix `/api/v1`. See
  [[kb/integrations/api-versioning|API Versioning]].
- `application/json` in all other cases, so a client that checks the media
  type exactly keeps working.

## The request id

Every response carries the request id in the `FOG-Request-Id` header. An error
also carries it in `instance`. The server never takes an id from the client.

From FOG 1.9 you can send your own trace id with `traceparent` or `X-Request-Id`. FOG
echoes it in `FOG-Trace-Id` and, in an error, in `traceId`. It never replaces the request
id. See
[[kb/integrations/api-openapi-reference#Trace ids|API Documentation Page & OpenAPI Spec]].

A 5xx body never carries the cause. To find the cause, search the PHP error
log of the FOG server for the id:

```
grep 6f0c2a9e1b7d4c35a8e2f19d03b7c6aa /var/log/php-fpm/error.log
```

Quote the id when you ask for help in the forum.

## Codes

A code has the form `area.condition`. A new code can appear in any release.
A client must treat an unknown code as the generic error for its status.
The status in the table is the default. On `/api/v1` some statuses differ, as
the notes say.

| Code | Status | Title | Meaning |
|---|---|---|---|
| <a id="request.invalid"></a>`request.invalid` | 400 | Bad request | The request is malformed, and no more specific code applies. |
| <a id="request.body_not_object"></a>`request.body_not_object` | 400 | The request body must be a JSON object | The body is valid JSON but is a list or a value, not an object. |
| <a id="request.unknown_filter"></a>`request.unknown_filter` | 400 | Unknown filter field | A `filter` names a field the class does not have. `valid` lists the fields that exist. |
| <a id="request.method_not_allowed"></a>`request.method_not_allowed` | 405 | Method not allowed | The route exists, but not for this HTTP method. The `Allow` header lists the methods that work. |
| <a id="request.refused"></a>`request.refused` | 406 on unversioned routes, 422 on `/api/v1` | The request was refused | The server understood the request and will not act on it, for example removing the last administrator. |
| <a id="request.conflict"></a>`request.conflict` | 409 | Conflict | The request conflicts with the current state, for example a name that is already in use. |
| <a id="resource.duplicate"></a>`resource.duplicate` | 409 | A row with this value already exists | A create or an update collides with an existing row on a unique key. Updates answer this on FOG 1.7.2 and later; before, they answered 500. `errors` names the field. The response does not echo the value. |
| <a id="request.precondition_failed"></a>`request.precondition_failed` | 412 | A precondition failed | The `If-Match` header of a PUT, a PATCH or a DELETE does not match the current `ETag` of the object. The response carries the current `ETag`. See [[kb/integrations/api-write-safety\|API Write Safety]]. |
| <a id="request.if_match_refused"></a>`request.if_match_refused` | 422 | This operation takes no If-Match | New in FOG 1.9, on `/api/v2` only, for the delete of a boot PIN or an agent token. No route gives their `ETag`. Nothing is deleted. Send the request without the header. |
| <a id="request.too_large"></a>`request.too_large` | 413 | The request is too large | The body is larger than the server accepts. |
| <a id="idempotency.key_invalid"></a>`idempotency.key_invalid` | 400 | The Idempotency-Key is not valid | The key is empty, is longer than 255 characters, or has a character that is not printable ASCII. |
| <a id="idempotency.key_reused"></a>`idempotency.key_reused` | 422 | The Idempotency-Key was used for another request | The key was already used with a different method, path or body. On version 2, a token with another scope list gives this answer too. |
| <a id="idempotency.in_progress"></a>`idempotency.in_progress` | 409 | The first request with this key is still running (FOG 1.9: The first request with this Idempotency-Key has no answer) | From FOG 1.9, you also get this when the first request changed something and ended without an answer. Wait for `Retry-After` seconds and send the same request again. If the 409 does not end, see [[kb/integrations/api-write-safety#After a failed request (FOG 1.9)\|After a failed request]]. |
| <a id="rate_limit.exceeded"></a>`rate_limit.exceeded` | 429 | Too many requests | The user, the OAuth client or the IP address sent more requests than its limit in the current minute. Before FOG 1.9, each Bearer token has its own limit. `Retry-After` gives the seconds to wait. |
| <a id="rate_limit.auth_failures"></a>`rate_limit.auth_failures` | 429 | Too many failed sign-ins | The IP address sent too many requests with the same credential or user name, and it failed each time. The server does not test the credential of a request it refuses for this reason. `Retry-After` gives the seconds to wait. |
| <a id="auth.unauthenticated"></a>`auth.unauthenticated` | 401 | Authentication required | The request has no credential, or the credential is not complete. |
| <a id="auth.token_invalid"></a>`auth.token_invalid` | 401 | The token is not valid | The token is unknown or malformed. |
| <a id="auth.token_expired"></a>`auth.token_expired` | 401 | The token expired | New in FOG 1.7.2. The token passed its expiry date. Issue a new one. |
| <a id="auth.bearer_required"></a>`auth.bearer_required` | 401 | This route needs a Bearer API token | New in FOG 1.7.2. The route takes no other credential, for example [[kb/integrations/prometheus-metrics\|metrics]] or version 2. |
| <a id="auth.tls_required"></a>`auth.tls_required` | 403 | An API credential needs HTTPS | New in FOG 1.7.2. See [[kb/integrations/api-v1#HTTPS\|HTTPS]]. |
| <a id="auth.token_revoked"></a>`auth.token_revoked` | 401 | The token was revoked | The token existed and its owner or an administrator revoked it. |
| <a id="auth.forbidden"></a>`auth.forbidden` | 403 | Forbidden | The credential is valid, and the role does not give the permission this route needs. |
| <a id="auth.csrf_invalid"></a>`auth.csrf_invalid` | 403 | The CSRF token is not valid | A request that used a browser session did not carry a valid CSRF token. |
| <a id="auth.out_of_scope"></a>`auth.out_of_scope` | 403 on unversioned routes, 404 on `/api/v1` | The object is outside your scope | The object belongs to a site the user cannot see. On `/api/v1` the answer is the same as for an object that does not exist, with the code of that class. |
| <a id="auth.legacy_refused"></a>`auth.legacy_refused` | 401 | Basic auth and the legacy token headers are turned off | New in FOG 1.9. An administrator set `FOG_API_REFUSE_LEGACY_AUTH` to `1`. Use a `fog_` Bearer token or OAuth client credentials. |
| <a id="auth.network_denied"></a>`auth.network_denied` | 403 | Access from this network is denied | The role of the user limits API access to certain networks, and the request came from another one. |
| <a id="validation.required"></a>`validation.required` | 400 on unversioned routes, 422 on `/api/v1` | A required field is empty | A required field is missing or empty. `errors` names it. |
| <a id="validation.invalid"></a>`validation.invalid` | 400 on unversioned routes, 422 on `/api/v1` | A field value is not valid | A field value is not accepted. `errors` names it. |
| <a id="validation.unknown_field"></a>`validation.unknown_field` | 400 on unversioned routes, 422 on `/api/v1` and `/api/v2` | Unknown field | New in FOG 1.7.2. A field, sort or `fields` name does not exist. |
| <a id="validation.failed"></a>`validation.failed` | 422 | Validation failed | The request is well formed, and one or more checks failed. |
| <a id="route.not_found"></a>`route.not_found` | 404 | Not found | No route matches the path. |
| <a id="server.internal"></a>`server.internal` | 500 | Internal error | An unexpected failure. Use the request id to find the cause in the server log. |
| <a id="server.database"></a>`server.database` | 500 | Internal error | The database refused or failed the operation. Use the request id to find the cause in the server log. |
| <a id="server.not_implemented"></a>`server.not_implemented` | 501 | Not implemented | The server does not do what the request asks. |
| <a id="server.unavailable"></a>`server.unavailable` | 503 | Service unavailable | The server cannot answer now, for example while it applies a schema update, or when a request that carries an `Idempotency-Key` cannot use the key store (the request does not run). The `detail` of a 503 is the title of its code, not the text of an internal error. |
| <a id="server.busy"></a>`server.busy` | 503 | The server is busy | Another request holds the lock of this object for more than 5 seconds. `Retry-After` is 1. Send the request again. |
| <a id="storagenode.unavailable"></a>`storagenode.unavailable` | 503 | The storage node does not answer | New in FOG 1.9. The node is offline, or it did not send its list of log files. Check that the node is on and that its web server runs, then send the request again. |
| <a id="storage_pool.invalid"></a>`storage_pool.invalid` | 400 | The request for the storage pool is not valid | New in FOG 1.9. A value is missing, unknown or of the wrong type, or the path is not allowed. For an image: `storagePoolID` or `automaticStoragePool` is wrong, both ask for a pool, or an edit asks for another pool. The detail names the problem. |
| <a id="storage_pool.not_found"></a>`storage_pool.not_found` | 404 | Storage pool or storage node not found | New in FOG 1.9. The storage node does not exist, you may not see it, or it has no such pool. |
| <a id="storage_pool.conflict"></a>`storage_pool.conflict` | 409 | The storage pool cannot be used or changed now | New in FOG 1.9. For example, the folder overlaps another folder, or an image still uses the pool. For a new image with `automaticStoragePool`: no pool can take it now, or the pools changed before the save. The detail names the reason. See [[kb/integrations/api-v1#Storage pools\|Storage pools]] and [[kb/integrations/api-v1#Creating an image\|Creating an image]]. |
| <a id="image_store.invalid"></a>`image_store.invalid` | 400 | The request for the image store is not valid | New in FOG 1.10. The body of a change is empty or has an unknown key, or the name or the minimum is not valid. Or the store has no storage pool, so it cannot have a minimum. The detail names the problem. See [[kb/integrations/api-v1#Image stores\|Image stores]]. |
| <a id="image_store.not_found"></a>`image_store.not_found` | 404 | Image store not found | New in FOG 1.10. No such image store, or you cannot see the storage nodes that lead to it. |
| <a id="upstream.unavailable"></a>`upstream.unavailable` | 503 | A service that FOG reads from does not answer | New in FOG 1.9. The FOG server could not read the FOS releases from GitHub. Check that the FOG server can reach `api.github.com`. GitHub also limits the requests of one address to 60 an hour. |
| <a id="imagetransfer.not_verified"></a>`imagetransfer.not_verified` | 409 | No server holds a verified copy of this image | New in FOG 1.7.2. A pull between servers needs a verified image. |
| <a id="imagetransfer.no_serving_node"></a>`imagetransfer.no_serving_node` | 409 | No server that holds this image can serve it over HTTPS | New in FOG 1.7.2. |
| <a id="imagetransfer.engine_unsupported"></a>`imagetransfer.engine_unsupported` | 409 | The pulling server did not name the imaging engine of this image | New in FOG 1.9. The image is a [[management/web/wim-imaging\|WIM image]], and the request for the transfer did not say that the pulling server knows WIM. Update the pulling server to FOG 1.9. |
| <a id="task.active_conflict"></a>`task.active_conflict` | 409 | The requested task conflicts with existing work | New in FOG 1.10, on `/api/v2` only, for a request with `reportTaskConflicts: true`. A host already has a task. Nothing was created. `conflicts` lists the tasks that you may see. Cancel a task or wait for its end, then send the request again. |
| <a id="task.confirmation_changed"></a>`task.confirmation_changed` | 409 | The task changed | New in FOG 1.10, on `/api/v2` only. The task changed after you read it, so it was not canceled. Read the task again, then confirm again. |
| <a id="snapintransfer.no_serving_node"></a>`snapintransfer.no_serving_node` | 409 | No server can serve this snapin over HTTPS | New in FOG 1.9. A [[management/web/remote-fog-servers\|remote FOG server]] asked for a snapin, and no storage node that has it can send it over HTTPS. |
| <a id="webhook.key_unavailable"></a>`webhook.key_unavailable` | 503 | The webhook signing key is not available | A webhook create or secret rotation needs the signing key file, and it is missing or bad. Run the installer. From 1.7.2. See [[kb/integrations/webhooks\|Webhooks]]. |

### Not found for a class

<a id="class.not_found"></a>

An object that does not exist answers 404 with the code `<class>.not_found`.
For example, `host.not_found`, `image.not_found` and `os.not_found`. The
title is "Not found". All of these codes share this entry, because the list of
classes depends on the server and its plugins.

### Plugin codes

<a id="plugin-codes"></a>

A plugin can register its own codes. A plugin code always starts with
`plugin.<name>.`, where `<name>` is the name of the installed plugin, for
example `plugin.demo.quota_exceeded`. The plugin documents what its codes mean.
The server refuses a plugin code outside this namespace, and it refuses a code
that has the name of a core code.

## What a body never contains

A 5xx body never carries an exception message, a SQL statement, a file path or
a node address. These go to the server log only, under the request id.
A 4xx body keeps its message, because the message tells you what to correct.

The fog-agent channel (`/agent/v1/`) keeps its own error body. It is not a
problem document.
