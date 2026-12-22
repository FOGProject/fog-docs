---
title: API Version 2 (Preview)
aliases:
    - API Version 2
    - API v2
description: The /api/v2 preview of the FOG REST API - credentials, paths, lists, writes, errors, and how it differs from version 1
context_id: api-v2
tags:
    - 1_9-changes
    - kb
    - integrations
    - api
---

# API version 2 (preview)

> [!note]
> This page applies to FOG 1.9 and later.

> [!warning] Preview
> Version 2 can change without notice until it is frozen. Every answer carries
> `FOG-API-Stability: preview`. For an integration that must not break, use
> `/api/v1`. Version 1 stays supported, and no end date is decided. See
> [[1.6/kb/integrations/api-versioning|API Versioning]].

Version 2 is under `https://fog.example.com/fog/api/v2`. The API version does
not follow the FOG version.

Generate a client from the OpenAPI 3.1 document at `<base>/api/v2/openapi`. It
lists every path, every field and both list limits.

## Sign in

Send a token in the `Authorization` header, over HTTPS:

```bash
curl -H "Authorization: Bearer $FOG_TOKEN" \
  "https://fog.example.com/fog/api/v2/hosts?limit=50"
```

Two tokens work: a `fog_` API token, and a token from OAuth client credentials.
Get the OAuth token from `/api/v1/oauth/token`, as before. See
[[1.6/kb/integrations/api|API]].

Version 2 does not accept a user name and password, the `fog-api-token` and
`fog-user-token` pair, or the session of the web interface.

## Paths

Each operation has one path. The noun is plural.

| Version 1 | Version 2 |
|---|---|
| `GET /host`, `/host/list`, `/host/all` | `GET /hosts` |
| `GET /host/12` | `GET /hosts/12` |
| `POST /host/create` | `POST /hosts` |
| `PUT /host/12/edit` | `PATCH /hosts/12` |
| `DELETE /host/12/delete` | `DELETE /hosts/12` |
| `POST /host/12/task` | `POST /hosts/12/tasks` |
| `DELETE /host/12/cancel` | `POST /hosts/12/actions/cancel-task` |
| `GET /storagegroup` | `GET /storage-groups` |
| A plugin class, `GET /location` | `GET /ext/locations` |
| `GET /locationassociation` | `GET /ext/location-associations` |
| `GET /webhook/3/deliveries` | `GET /webhook-deliveries?filter[endpointId]=3` |
| `POST /webhook/3/test` | `POST /webhooks/3/actions/test` |
| `POST /webhook/delivery/9/redeliver` | `POST /webhook-deliveries/9/actions/redeliver` |
| `GET /image/5/generations` | `GET /image-generations?filter[imageId]=5` |
| `POST /image/5/generations/2/restore` | `POST /image-restores` with `sourceImageId` and `generation` |
| `GET /image/5/integrity` | `GET /image-verifications?filter[imageId]=5` |
| `POST /image/5/verify` | `POST /images/5/actions/verify` |
| `POST /storagegroup/1/uploadsnapinfiles` | `POST /storage-groups/1/snapin-files` |
| `POST /plugin/4/install` | `POST /plugins/4/actions/install` |
| `GET /whoami`, `/system/info` | `GET /server-information` |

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

The files go to the master node of the storage group.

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

- `/webhooks`, and their deliveries, attempts and events: the webhooks the user
  owns. A user with every permission sees all of them.

A hidden object answers `404`, as an object that does not exist.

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
  answer, and FOG does not do the work twice.

## Errors

An error is a problem document (RFC 9457) with a `code`. A 422 names each field
in `errors`. The `error` key of version 1 does not exist. See
[[1.6/kb/integrations/api-problems|API Errors]].

## Not in version 2 yet

Use version 1 for these: the creation of a webhook and the change of its secret,
the search across all classes, saved filters, user preferences, logs, bandwidth,
the kernel and initrd lists, the settings cache, CSV import and export, PINs,
FOG Agent tokens and enrollment, and metrics.
