---
title: API Version 2
aliases:
    - API Version 2
    - API v2
description: The /api/v2 prefix of the FOG REST API - credentials, paths, lists, writes, errors, and how it differs from version 1
context_id: api-v2
tags:
    - 1_9-changes
    - kb
    - integrations
    - api
---

# API version 2

> [!note]
> This page applies to FOG 1.9 (Beta) and later.

> [!tip] Version 2 is stable
> Version 2 is frozen, and every answer carries `FOG-API-Stability: stable`. FOG
> can still add to it, so your client must accept a field and an enum value that
> it does not know. See
> [[kb/integrations/api-versioning#Frozen v2 change policy|Frozen v2 change policy]].
> Version 1 stays supported, and no end date is decided.
>
> An early FOG 1.9 Beta sends `preview` here. Update that server, and generate
> your client again.

Version 2 is under `https://fog.example.com/fog/api/v2`. The API version does
not follow the FOG version. To find out if a server has version 2, read
[[kb/integrations/api-versioning#Which versions a server has|the list of versions]].

Generate a client from the OpenAPI 3.1 document at `<base>/api/v2/openapi`. It
lists every path, every field and both list limits. The document needs a token,
like every other route.

## Sign in

Send a token in the `Authorization` header, over HTTPS:

```bash
curl -H "Authorization: Bearer $FOG_TOKEN" \
  "https://fog.example.com/fog/api/v2/hosts?limit=50"
```

Two tokens work: a `fog_` API token, and a token from OAuth client credentials.
Get the OAuth token from `/api/v1/oauth/token`, as before. See
[[kb/integrations/api-v1|API]].

Version 2 does not accept a user name and password, the `fog-api-token` and
`fog-user-token` pair, or the session of the web interface.

## Paths

Each operation has one path. The noun is plural, for example `GET /hosts/12`.
The full list of version 1 and version 2 paths is in
[[kb/integrations/api-v1-to-v2#Resource paths|Move from API Version 1 to Version 2]].

Some work ends after the answer. A test event, a redelivery, an image check and
the delete of an image generation answer `202`. A deleted generation keeps its
row, with the state `deleting`, until the server removes the files.

### Send snapin files

Send the files as `multipart/form-data`, in the field `snapinFiles[]`:

```bash
curl -H "Authorization: Bearer $FOG_TOKEN" \
  -F "snapinFiles[]=@setup.exe" \
  "https://fog.example.com/fog/api/v2/storage-groups/1/snapin-files"
```

The files go to the master node of the storage group. The FOG server must be
able to sign in to that node over SSH.

PHP takes at most `max_file_uploads` files in one request, 20 by default. A
request with more answers 422, and FOG stores none of them.

## Lists

A list answers with pages. Follow `links.next` until it is `null`.

```json
{
  "data": [{"id": 1, "name": "lab-01"}],
  "page": {"limit": 100, "returned": 1, "total": 1, "nextCursor": null, "prevCursor": null},
  "links": {"next": null, "prev": null}
}
```

| Query | Meaning |
|---|---|
| `limit` | Items on a page. The default is 100 and the maximum is 1000 |
| `cursor` | The page to read, from `page.nextCursor` |
| `sort` | A field name. A minus sign first sorts down: `sort=-createdTime` |
| `fields` | The fields to answer: `fields=id,name` |
| `filter[name]=lab-01` | The field has this exact value |
| `filter[name][like]=lab-*` | The text matches. `*` stands for any text |
| `filter[createdTime][gte]=2026-11-01T00:00:00Z` | A comparison: `gt`, `gte`, `lt` or `lte` |

`start` and `length` do not exist. A query name that FOG does not know is an
error, so a typing error does not return the whole list.

### What a user who is limited to sites sees

A list, its total and a single read leave out what is outside the user's sites.
Version 1 lists every site, multicast session and history row. Version 2 lists
only these:

- `/sites`: the sites the user is in.
- `/multicast-sessions`: the sessions with at least one host in those sites. A
  session with no host is not listed.
- `/history-entries`: the rows about a host, group, user, user group, task or
  site that the user can see.

- `/agent-enrollments`: the requests for a host in those sites, and the requests
  with no host.
- `/webhooks`, and their deliveries, attempts and events: the webhooks the user
  owns. A user with every permission sees all of them.

A hidden object answers `404`, as an object that does not exist.

### Task health

>[!info] Applies to FOG 1.10 and later

Authenticated reads of `GET /tasks` and `GET /tasks/{id}` return a read-only
`health` object for each visible task. The existing task permissions and site
scope apply. Include `health` in the `fields` list when using a field selection.

| Field | Meaning |
|---|---|
| `lastProgressAt` | Server time of the last observed increase in reported bytes, in UTC, or `null` |
| `lastProgressAgeSeconds` | Age of that observation in seconds, or `null` |
| `warning` | `no_progress` after 600 seconds without byte progress in a confirmed active transfer, otherwise `null` |
| `lastProgressReportAt` | Server time of the last valid progress report in UTC, or `null` |

Use `lastProgressReportAt` to distinguish a transfer that keeps reporting the
same byte count from one that has stopped reporting. The API uses the same
assessment as [[management/web/tasks#A deployment that stops making progress|Active Tasks]].
A task without compatible FOS transfer evidence can have all four fields set
to `null`.

## Field names

Names are camelCase, and an acronym is a word: `imageId`, `adDomain`. Related
objects are lists of ids, such as `snapinIds` and `groupIds`. The first entry
of `macs` is the primary MAC address.

### Which path writes a relation

Each relation has one writer.

| Relation | Write it with |
|---|---|
| The snapins, printers and MAC addresses of a host | `snapinIds`, `printerIds` and `macs` of the host |
| The storage groups of an image or a snapin | `storageGroupIds` of the image or the snapin |
| The hosts of a group | `hostIds` of the group. `groupIds` of a host is read-only |
| The snapins, printers and modules a group grants | `snapinIds`, `printerIds` and `moduleIds` of the group |
| The users and the roles of a user group | `userIds` and `roleIds` of the user group |
| The users of a role | `userIds` of the role |
| The modules of a host | `/module-associations`. `moduleIds` of a host is read-only |
| Software and software bundles | Their association paths, such as `/software-associations` |

`/snapin-associations`, `/printer-associations`, `/image-associations`,
`/snapin-group-associations` and `/mac-address-associations` hold the other data
of a link, such as the order of a snapin or the default printer. You can read and change that data
there. You cannot create or delete a link there.

## Writes

- `PATCH` changes only the fields you send. Send `null` to clear a field that
  can be empty.
- `PUT` replaces the object. It needs every writable field, the lists included.
  Read the object, change it, and send it back.
- A list such as `snapinIds` is the whole new list. An id you leave out is
  removed.
- Send `If-Match` with the `ETag` of your read. FOG answers 412 when someone
  changed the object after you read it.
- Send `Idempotency-Key` with a `POST`. A retry with the same key gets the first
  answer, and FOG does not do the work twice. The routes that
  [[kb/integrations/api-v2#A secret is shown once|answer a secret]] refuse the key.
- A route that takes no body refuses one. An empty object is accepted.
- A `PATCH` or `PUT` answers with the object, also for a token that may edit it
  but not view it.
- The `icon` of a plugin is read-only. It holds icon classes, an image address
  or `null`, not HTML.

- `DELETE /boot-pins/{id}` and `DELETE /agent-tokens/{id}` take no `If-Match`,
  because no route gives their `ETag`. FOG answers 422
  `request.if_match_refused` and deletes nothing.

### The storage pool of a new image

`POST /images` takes two fields for the
[[installation/server/native-storage-pools|storage pool]] on the master node of
the primary storage group. Send one of them, or neither for the default pool:

| Field | Value |
|---|---|
| `storagePoolId` | The id of a storage pool of that node. `null` is the default pool. |
| `automaticStoragePool` | `true` lets FOG choose the pool with the [[management/web/storage-node#How FOG chooses a pool for a new image\|most free space above its minimum]]. |

No answer has these fields. `GET /images/{id}/pools` shows the pool of the image.

- FOG answers 422 and names the field when a value has the wrong type, when the
  pool is not one that the image can use, or when you send `true` and a pool id.
- FOG answers 409 `storage_pool.conflict` when `automaticStoragePool` is `true`
  and no pool can take the image, FOG cannot read the storage node, or its pools
  changed before the save. FOG saves nothing. After you made space, send the
  request with a new `Idempotency-Key`. The old key gets the old refusal again.
- A `PATCH` or `PUT` refuses both fields with 422 `validation.unknown_field`. To
  move an image that exists, use `POST /images/{id}/actions/move-to-pool`.

### A request body has a limit

A request body on version 2 can have at most 8 MB (8,388,608 bytes). A larger
body answers 413 `request.too_large`:

```
A request body can have at most 8388608 bytes.
```

This also applies to one very long value, such as a setting or a description.
Send less.

A file upload, such as [[kb/integrations/api-v2#Send snapin files|snapin files]],
is a `multipart/form-data` form. It keeps the limits of `php.ini`, so it can be
larger than 8 MB. A form over `post_max_size` answers 413 `request.too_large`,
and the message names that setting.

### A list of ids has a limit

A list of ids in a request, for example `hostIds`, takes at most 2500 ids. A
longer list answers 422 `validation.invalid`, which names the field and the
limit, and FOG writes nothing. On version 1 the answer is the same, and on the
unversioned routes it is 400. A list in an answer has no limit.

When you edit the hosts or the users of an object, only the ids that you add
count. So a group with 3000 hosts can get or lose one host: send the whole new
list in `hostIds`. One request can add at most 2500.

The other lists in a request have a limit too, with the same answer:

| List | At most |
|---|---|
| `macs` of a host | 2500 |
| `events` of a webhook | 100 |
| `fields` in the address | 100 names |
| `names` of `POST /group/join` on version 1 | 2500 |
| A list in any field of a filter in the body, on version 1 | 2500 |
| The rows of an import on version 1 | 100,000 |

An edit of `macs` or `events` replaces the whole list, so do not send one in
parts.

## Errors

An error is a problem document (RFC 9457) with a `code`. A 422 names each field
in `errors`. The `error` key of version 1 does not exist. See
[[kb/integrations/api-problems|API Errors]].

## Webhooks, boot PINs and agents

These routes give or end a credential. Each one needs the permission of its
version 1 route, and the same site limits apply.

| Version 2 | Permission | Version 1 route | Answer |
|---|---|---|---|
| `POST /webhooks` | `webhook.create` | `POST /webhook` | 201, with `secret` |
| `POST /webhooks/{id}/actions/rotate-secret` | `webhook.edit` | `POST /webhook/{id}/rotate` | 200, with `secret` |
| `POST /boot-pins` | `task.task` | `POST /image/{id}/pin`, `POST /multicastsession/{id}/pin` | 201, with `pin` |
| `DELETE /boot-pins/{id}` | `task.task` | `DELETE /bootpin/{id}` | 204 |
| `GET /agent-tokens` | `host.view` | `GET /agent/tokens` | The list |
| `POST /agent-tokens` | `host.create` | `POST /agent/token` | 201, with `token` |
| `DELETE /agent-tokens/{id}` | `host.delete` | `DELETE /agent/token/{id}` | 204 |
| `GET /agent-enrollments` | `host.view` | `GET /agent/enrollments` | The pending requests |
| `POST /agent-enrollments/{id}/actions/approve` and `/deny` | `host.edit` | `POST /agent/enrollment/{id}/{action}` | 200. The approval accepts an optional `hostId`: the host for a request with no host, see [[kb/reference/host-identity#When the MACs fit two hosts equally\|Host Identity]] |
| `POST /hosts/{id}/actions/remove-agent-seat` | `host.edit` | `POST /host/{id}/seat/remove` | 204 |

A token with a list of scopes also needs the agent scope by name:
`agent.enroll` for a new agent token, `agent.approve` for approve and deny, and
`agent.revoke` for a token delete and a seat removal. `agent.*` covers all
three.

### The bodies

| Route | Fields |
|---|---|
| `POST /webhooks` | `url` (required), `name`, `events`, `enabled`, `apiVersion` |
| `POST /boot-pins` | `imageId` or `multicastSessionId`, `minutes`, `unattended` (an image PIN only) |
| `POST /agent-tokens` | `name` (required), `expiresTime` (required), `uses` |
| `POST /hosts/{id}/actions/remove-agent-seat` | `os` (required). An empty string names a seat with no operating system |

- A webhook that version 2 makes uses the version 2
  [[kb/integrations/webhooks#Data format|data format]], unless you send
  `apiVersion`.
- Without `minutes`, a PIN lasts `FOG_BOOT_PIN_MINUTES` (60). The maximum is
  `FOG_BOOT_PIN_MAX_MINUTES` (1440).
- `uses` is 1 when you leave it out. `null` means no limit. Version 2 refuses
  the `-1` of version 1.
- The expiry is `expiresTime`, with a time zone in both directions. Version 1
  calls it `expires`.
- A wrong field answers 422 and names the field.

There is no list of boot PINs, and no read of one. The list of enrollments
leaves out a request whose host is outside your sites. A request with no host
is listed.

### A secret is shown once

`secret`, `pin` and `token` are in the answer of these four `POST` routes, and
in no other answer. The answer has `Cache-Control: no-store`.

Send an [[kb/integrations/api-write-safety#Idempotency-Key|Idempotency-Key]] with
these routes. FOG stores the answer encrypted for 24 hours. If the answer is
lost, send the same request with the same key again. You get the same answer,
with the secret in it.

- Only the same caller gets the stored answer: the same user or OAuth client,
  with a token that has the same list of scopes. Another OAuth client of the
  user, or a token with other scopes, gets 422 `idempotency.key_reused`.
- If the server has no key file to encrypt the answer, a request with an
  `Idempotency-Key` gets 503 `server.unavailable` and does not run. Run the FOG
  installer to make the key file.

In the OpenAPI document, a secret property has `format: password`. This applies
to these three, and to a secret that a request takes, such as the password of a
user. A client can use the format to hide the value.

If the answer is lost and the request had no `Idempotency-Key`:

| Operation | What to do |
|---|---|
| `POST /webhooks` | Find the webhook by its `url`, delete it, make it again |
| `POST /agent-tokens` | Find the token by its `name`, delete it, make it again |
| `POST /boot-pins` | Revoke the PIN on the web page, or let it end. No list has it |
| `rotate-secret` | Do not send it again without a check. A second rotation drops the secret that the receiver holds, and ends the 24 hours in which the old one works |

## Kernels, initrds and log files

These lists do not come from the database. FOG reads them when you ask. They
need the permission `settings.view`, and they take the same `limit`, `cursor`,
`sort`, `fields` and `filter` as every other list.

| Route | What it lists |
|---|---|
| `GET /available-kernels` | The kernels of the newest 100 FOS releases on GitHub |
| `GET /available-initrds` | The initrds of the same releases |
| `GET /storage-nodes/{id}/log-files` | The log files on one storage node: `path` and `name`, and no content |

To find the released 64-bit kernels, newest first:

```bash
curl -G -H "Authorization: Bearer $FOG_TOKEN" \
  --data-urlencode "filter[type]=release" \
  --data-urlencode "filter[architecture]=x86_64" \
  --data-urlencode "sort=-createdTime" \
  "https://fog.example.com/fog/api/v2/available-kernels"
```

- `downloadUrl` is the file on GitHub. Version 1 gives a link into the web
  interface instead.
- `version` sorts as text, so `6.18.9` comes after `6.18.65`. Sort by
  `createdTime` to get the newest file.
- FOG keeps the list from GitHub for 15 minutes.
- When GitHub does not answer, the answer is 503
  [[kb/integrations/api-problems|upstream.unavailable]].
  Version 1 answers an empty list.
- A log file has no `id`. Its `path` identifies it.
- When the node does not answer, the answer is 503
  [[kb/integrations/api-problems|storagenode.unavailable]].
  An external storage node keeps no FOG logs, so its list is empty.

## Not in version 2

Use version 1 for these: the search across all classes, saved filters, user
preferences, bandwidth, the settings cache, CSV import and export, the page that shows a stored PIN again, and metrics.

[[kb/integrations/api-v1-to-v2#What stays on version 1|What stays on version 1]]
gives each route and the reason.
