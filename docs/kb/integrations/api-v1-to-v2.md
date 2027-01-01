---
title: Move from API Version 1 to Version 2
aliases:
    - Move from API Version 1 to Version 2
    - API Migration Guide
description: What changes between version 1 and version 2 of the FOG REST API - sign-in, paths, names, lists, writes, errors, and a worked example
context_id: api-v1-to-v2
tags:
    - 1_9-changes
    - kb
    - integrations
    - api
---

# Move from API version 1 to version 2

> [!note]
> This page applies to FOG 1.9 (Beta) and later.

"Version 1" on this page means `/api/v1` and the unversioned routes.

## Who should move, and when

| Your integration | What to do |
|---|---|
| It works on version 1 | You can leave it there. Version 1 stays supported, and no end date is decided |
| It is new, and every server has FOG 1.9 or later | Use version 2. It is [[kb/integrations/api-versioning#Frozen v2 change policy\|frozen]] |
| It uses something in [What stays on version 1](#what-stays-on-version-1) | Keep those calls on version 1. You can use both versions in one client |

## Sign-in changes

| Version 1 | Version 2 |
|---|---|
| Bearer token, OAuth token, token pair, HTTP Basic or a browser session | Only `Authorization: Bearer`, with a `fog_` API token or an OAuth access token |
| A plain HTTP rule that depends on the FOG version | A credential over plain HTTP is refused, unless `FOG_API_ALLOW_HTTP` is on |
| A session cookie counts | FOG drops the session, so only the token counts |

A request with the token pair or HTTP Basic answers 401
`auth.bearer_required`. A request with no credential answers 401
`auth.unauthenticated`. When the API is off, version 2 answers 503
`server.unavailable`.

Permissions, token scopes and site limits are the same as in version 1. Get an
OAuth token from `/api/v1/oauth/token`.

## Resource paths

Each row is one resource. Put `/fog/api/v1` before a version 1 path, and
`/fog/api/v2` before a version 2 path. An empty last column means that no write
is gone.

In version 1, `PUT` and `PATCH` change the fields you send. In version 2, `PUT`
replaces the object. See [Write changes](#write-changes).

| Version 1 | Version 2 | List path methods | `/{id}` methods | Gone in version 2 |
|---|---|---|---|---|
| `/task` | `/tasks` | `GET` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/tasklog` | `/task-logs` | `GET` | `GET` |  |
| `/taskstate` | `/task-states` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/tasktype` | `/task-types` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/scheduledtask` | `/scheduled-tasks` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/multicastsession` | `/multicast-sessions` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/filedeletequeue` | `/file-deletions` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/nodefailure` | `/node-failures` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/group` | `/groups` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/host` | `/hosts` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/inventory` | `/inventories` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/macaddressassociation` | `/mac-address-associations` | `GET` | `GET`, `PUT`, `PATCH` | create, delete |
| `/hostautologout` | `/host-auto-logouts` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/hostfactstate` | `/host-fact-states` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/hostsoftware` | `/host-software` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/hostdirectory` | `/host-directories` | `GET` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/hostnetwork` | `/host-networks` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/hostprinter` | `/host-printers` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/hostspooler` | `/host-spoolers` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/hostusersession` | `/host-user-sessions` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/powermanagement` | `/power-management-entries` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/agentwake` | `/agent-wakes` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/image` | `/images` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/imageassociation` | `/image-associations` | `GET` | `GET`, `PUT`, `PATCH` | create, delete |
| `/imagepartitiontype` | `/image-partition-types` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/imagetype` | `/image-types` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/os` | `/operating-systems` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/architecture` | `/architectures` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/snapin` | `/snapins` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/snapinassociation` | `/snapin-associations` | `GET` | `GET`, `PUT`, `PATCH` | create, delete |
| `/snapingroupassociation` | `/snapin-group-associations` | `GET` | `GET`, `PUT`, `PATCH` | create, delete |
| `/snapinjob` | `/snapin-jobs` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/snapintask` | `/snapin-tasks` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/printer` | `/printers` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/printerassociation` | `/printer-associations` | `GET` | `GET`, `PUT`, `PATCH` | create, delete |
| `/module` | `/modules` | `GET` | `GET`, `PUT`, `PATCH` | create, delete |
| `/moduleassociation` | `/module-associations` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/storagegroup` | `/storage-groups` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/storagenode` | `/storage-nodes` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/syncpath` | `/sync-paths` | `GET` | `GET` |  |
| `/syncpathassociation` | `/sync-path-associations` | `GET` | `GET` |  |
| `/software` | `/software` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/softwareassociation` | `/software-associations` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/groupsoftwareassociation` | `/group-software-associations` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/softwarestatus` | `/software-statuses` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/bundle` | `/bundles` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/bundleitem` | `/bundle-items` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/bundleassociation` | `/bundle-associations` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/groupbundleassociation` | `/group-bundle-associations` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/hardwaremodelbundleassociation` | `/hardware-model-bundle-associations` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/hardwaremanufacturer` | `/hardware-manufacturers` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/hardwaremanufactureralias` | `/hardware-manufacturer-aliases` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/hardwaremodel` | `/hardware-models` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/hardwaremodelrule` | `/hardware-model-rules` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/user` | `/users` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/usergroup` | `/user-groups` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/role` | `/roles` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/rolepermission` | `/role-permissions` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/site` | `/sites` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/usertracking` | `/user-tracking-entries` | `GET` | `GET` |  |
| `/ipxe` | `/ipxe-entries` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/keysequence` | `/key-sequences` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/pxemenuoptions` | `/pxe-menu-options` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/regprofile` | `/registration-profiles` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/setting` | `/settings` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/plugin` | `/plugins` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/hookevent` | `/hook-events` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/notifyevent` | `/notify-events` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |
| `/history` | `/history-entries` | `GET` | `GET` |  |
| `/oui` | `/ouis` | `GET`, `POST` | `GET`, `PUT`, `PATCH`, `DELETE` |  |

`HEAD` works where `GET` works.

### Webhook events

A webhook that `POST /api/v2/webhooks` makes gets the version 2 field names. A webhook from the web
page or version 1 keeps the version 1 names until you set its data format. See [[kb/integrations/webhooks#Data format|Data format]].

### Webhooks and image generations

Version 1 serves these by fixed routes. Version 2 makes them resources.

| Version 1 | Version 2 |
|---|---|
| `GET /webhook`, `GET /webhook/{id}` | `GET /webhooks`, `GET /webhooks/{id}` |
| `PUT`, `PATCH`, `DELETE /webhook/{id}` | The same on `/webhooks/{id}` |
| `GET /webhook/{id}/deliveries` | `GET /webhook-deliveries?filter[endpointId]={id}`, `GET /webhook-attempts?filter[deliveryId]=`, `GET /webhook-events` |
| `GET /image/{id}/generations` | `GET /image-generations?filter[imageId]={id}`, `GET /image-restores?filter[sourceImageId]={id}` |
| `PATCH`, `DELETE /image/{id}/generations/{gen}` | `PUT`, `PATCH`, `DELETE /image-generations/{id}`. The delete answers 202 |
| `POST /image/{id}/generations/{gen}/restore` | `POST /image-restores` with `sourceImageId` and `generation` |
| `GET /image/{id}/integrity` | `GET /image-verifications?filter[imageId]={id}`. A node with no row was never verified |
| `GET /whoami`, `/system/status`, `/system/info` | `GET /server-information`. It needs a token |
| `GET /system/openapi`, `/swagger.json` | `GET /openapi` |
| `GET /availablekernels`, `/availableinitrds` | `GET /available-kernels`, `/available-initrds`. `downloadUrl` is the file on GitHub, and `type` is plain text |
| `GET /logfiles/{id}` | `GET /storage-nodes/{id}/log-files`. A node that does not answer is a 503, not an empty text |

### Routes that give or end a credential

| Version 1 | Version 2 |
|---|---|
| `POST /webhook` | `POST /webhooks` |
| `POST /webhook/{id}/rotate` | `POST /webhooks/{id}/actions/rotate-secret` |
| `POST /image/{id}/pin` | `POST /boot-pins` with `imageId` |
| `POST /multicastsession/{id}/pin` | `POST /boot-pins` with `multicastSessionId` |
| `DELETE /bootpin/{id}` | `DELETE /boot-pins/{id}` |
| `GET /agent/tokens`, `POST /agent/token`, `DELETE /agent/token/{id}` | `GET`, `POST /agent-tokens`, `DELETE /agent-tokens/{id}` |
| `GET /agent/enrollments` | `GET /agent-enrollments`, limited to your sites |
| `POST /agent/enrollment/{id}/{action}` | `POST /agent-enrollments/{id}/actions/approve`, `/deny`, or `/allow-again` in FOG 1.10 and later |
| `POST /host/{id}/seat/remove` | `POST /hosts/{id}/actions/remove-agent-seat` |

The permissions are the same as in version 1. The bodies differ in three
points. `expires` is `expiresTime`, with a time zone. `uses` is `null` for no
limit, not `-1`. A wrong field answers 422 with its name. See
[[kb/integrations/api-v2#Webhooks, boot PINs and agents|API Version 2]].

### Plugin classes

A plugin class is under `/ext/`, with a plural name. `GET /windowskey` is
`GET /ext/windows-keys`, and `/windowskeyassociation` is
`/ext/windows-key-associations`. Version 2 has no `pluginItems` object. Read the
plugin's own resource and filter it, for example
`/ext/windows-key-associations?filter[imageId]=1`.

## Actions

An action is a `POST` to a path under `/actions/`. It exists only where no
resource fits.

| Version 1 | Version 2 | Answer |
|---|---|---|
| `DELETE /task/{id}/cancel` | `POST /tasks/{id}/actions/cancel` | 204 |
| `DELETE /multicastsession/{id}/cancel` | `POST /multicast-sessions/{id}/actions/cancel` | 204 |
| `DELETE /snapinjob/{id}/cancel` | `POST /snapin-jobs/{id}/actions/cancel` | 204 |
| `DELETE /snapintask/{id}/cancel` | `POST /snapin-tasks/{id}/actions/cancel` | 204 |
| `DELETE /filedeletequeue/{id}/cancel` | `POST /file-deletions/{id}/actions/cancel` | 204 |
| `DELETE /host/{id}/cancel` | `POST /hosts/{id}/actions/cancel-task` | 204 |
| `DELETE /group/{id}/cancel` | `POST /groups/{id}/actions/cancel-tasks` | 204 |
| `POST /webhook/{id}/test` | `POST /webhooks/{id}/actions/test` | 202, the delivery |
| `POST /webhook/delivery/{id}/redeliver` | `POST /webhook-deliveries/{id}/actions/redeliver` | 202, the delivery |
| `POST /image/{id}/verify` | `POST /images/{id}/actions/verify` | 202 |
| `GET /image/{id}/engine` | `POST /images/{id}/actions/preview-engine` | 200, the check |
| `POST /image/{id}/engine` | `POST /images/{id}/actions/change-engine` | 200, the new engine. With `deleteData`, 202, the job |
| `POST /image/{id}/engine/retry` | `POST /images/{id}/actions/retry-engine-change` | 202, the job |
| `POST /image/{id}/engine/cancel` | `POST /images/{id}/actions/cancel-engine-change` | 200, `state` and `deleted` |
| `POST /plugin/{id}/install` | `POST /plugins/{id}/actions/install` | 200, the plugin |

Two more routes have their own paths:

| Version 1 | Version 2 |
|---|---|
| `POST /host/{id}/task`, `POST /group/{id}/task` | `POST /hosts/{id}/tasks`, `POST /groups/{id}/tasks` |
| `POST /storagegroup/{id}/uploadsnapinfiles` | `POST /storage-groups/{id}/snapin-files`, multipart, field `snapinFiles[]`, answer 204 |

A task start takes `taskTypeId` and the other task fields in camelCase. It
answers `{"tasks": [{"id", "url"}]}`, with 201 when it made a task and 200 when
it did not. A task can be started only on a host or a group.

`DELETE /scheduledtask/{id}/cancel` is `DELETE /scheduled-tasks/{id}`.

## Join tables that are gone

These version 1 classes have no version 2 resource. A list of ids on the parent
writes the relation.

| Version 1 class | Write it in version 2 with |
|---|---|
| `groupassociation` | `hostIds` of a group. `groupIds` of a host is read-only |
| `usergroupmember` | `userIds` of a user group |
| `roleusergroupassociation` | `roleIds` of a user group |
| `roleuserassociation` | `userIds` of a role |
| `multicastsessionassociation` | Nothing. A task start makes it. `taskIds` of a session shows it |

These resources stay, but you cannot create or delete a row. Their two ids are
read-only. The list of the parent writes the link, and the resource changes the
other data.

| Resource | Write the link with | Change on the resource |
|---|---|---|
| `/mac-address-associations` | `macs` of a host. The first one is the primary | Description and flags |
| `/snapin-associations` | `snapinIds` of a host | Run order |
| `/printer-associations` | `printerIds` of a host | `isDefault` |
| `/image-associations` | `storageGroupIds` of an image | `primary` |
| `/snapin-group-associations` | `storageGroupIds` of a snapin | `primary` |

You cannot create or delete a client module either, and only its `isDefault` can
change. The modules are a fixed list in FOG.

A group grants `snapinIds`, `printerIds` and `moduleIds`. `moduleIds` of a host
is read-only. Change `/module-associations`.

A version 1 `join` route that changes many objects becomes one request for each
object.

## Other calls that changed

| Version 1 | Version 2 |
|---|---|
| `/{class}/count` | `page.total` of a list with `limit=1` |
| `/{class}/names`, `/{class}/ids` | `fields=id,name` or `fields=id` |
| `/{class}/search/{term}` | `filter[name][like]=*term*`. Search a MAC address on `/mac-address-associations?filter[mac]=` |
| `/{class}/current`, `/{class}/active` | A filter on the field that says it, such as `stateId` or `isActive` |
| `/pendingmacs` | `/mac-address-associations?filter[pending]=true` |
| `POST /snapin/createwithfile` | The upload, then `POST /snapins` |

## What stays on version 1

| Version 1 route | Why |
|---|---|
| `GET /system/export` | It is a database dump, credentials included |
| `/agent/v1/*`, `/fos/v1/*` | They have their own version and sign-in |
| `/imagetransfer`, `/imagetransfer/{id}`, `/imagetransfer/versions`, `/imagetransfer/settings`, `/agent-peer-approval` | Two servers pair on version 1 |
| `GET /system/metrics` | A scrape format with its own token rule |
| `/oauth/token` | Version 2 takes the tokens it issues |
| `/system/userprefs`, `/system/userpref/{key}`, `/system/savedfilters`, `/system/savedfilter/{id}`, `/system/savedfiltertargets` | State of the web interface |
| `/unisearch` | One search over many classes, shaped for the web page |
| `/settings/cache` and its flush and refresh routes | A cache inside this server |
| `/bandwidth/{dev}` | A part of the web interface |
| `POST /network/leases/import` | A push from a DHCP server script |
| `/{class}/export`, `/{class}/import` | The CSV format of the web interface |
| The page that shows a stored PIN again | A second path to a secret |
| `/system/openapi/ui` | The document in the form its page draws |
| Routes that a plugin registers | The plugin owns their format |

## Field names

Names are camelCase, and an acronym is a word. The words do not change, only
the case and the word breaks.

| Version 1 | Version 2 |
|---|---|
| `imageID` | `imageId` |
| `ADDomain`, `ADOU` | `adDomain`, `adOu` |
| `useAD` | `useAd` |
| `lastcheckin` | `lastCheckin` |
| `storagegroupID` | `storageGroupId` |
| `srvsize` (image) | `srvSize` |
| `snapins` (host) | `snapinIds` |

A list of related ids ends in `Ids`. An unknown field name is refused.

## Field values

Values have types, as on `/api/v1`: a flag is `true` or `false`, a number is a
number, and a time is RFC 3339 with a zone. These fields have another value than
in version 1:

| Field | Version 1 | Version 2 |
|---|---|---|
| Host `useAd`. Plugin `state`, `installed`. Snapin `reboot`. Storage node `isMaster`, `isEnabled`. Task `isForced`, `shutdown`. Scheduled task `isGroupTask`, `isActive`, `shutdown`. iPXE entry `success`, `failure` | Text: `""` or `"0"` is off, `"1"` is on | `false` or `true` |
| Image and snapin `protected`. Module `isDefault`. Task `isDebug`. Boot menu item `default` | A number: `0` is off, `1` is on | `false` or `true` |
| Image `format` | A number from 0 to 6, or `null` | `partclone-gzip` (0 or `null`), `partimage` (1), `partclone-gzip-split` (2), `partclone-uncompressed` (3), `partclone-uncompressed-split` (4), `partclone-zstd` (5), `partclone-zstd-split` (6) |
| Hardware model `firmwarePolicy` | `""` uses the global setting | `inherit` |
| Plugin `icon` | HTML | Icon classes, an image address or `null`. Read-only |
| Plugin `pAnon5`, task `NFSFailures` | Present, not used | Not present |

A field with a fixed list of values refuses any other value with a 422 that names
the field. Version 1 stores it.

## List, filter, sort and paging changes

| Subject | `/api/v1` | Version 2 |
|---|---|---|
| Paging | `start` and `length`, or `cursor` | `limit` and `cursor` only |
| Page size | No default | 100 by default, 1000 at most. A larger `limit` is a 422 |
| Body | `data`, `page` with `start`, `length`, `returned`, and `links` | `data`, `page` with `limit`, `returned`, `total`, `nextCursor`, `prevCursor`, and `links` |
| Filter | `?filter=name=lab-01`, one URL-encoded string | `filter[name]=lab-01`, one parameter for each field |
| Exact match | A `%` or `*` in a value is a wildcard | A plain filter is exact. Only `like` has the wildcard `*` |
| Operators | `gt`, `gte`, `lt`, `lte`, `ne`, `like` | The same, as `filter[createdTime][gte]=`. A flag, an image `format` and a `firmwarePolicy` take only an equal test and `ne` |
| Sort | `sort=-createdTime,name` | The same, with version 2 names. At most 5 fields |
| Sparse fields | `fields=` | The same, with version 2 names |
| Related objects | `expand=` | No `expand`. Lists of ids are in the object |
| Unknown query name | Ignored or refused, by parameter | 422 |

`like` works on text fields only. A sort field must be one that is never null
and is not long text or a list of fixed values. `id` always works.

A user who is limited to sites sees fewer rows than in version 1 for sites,
multicast sessions and history. See
[[kb/integrations/api-v2#What a user who is limited to sites sees|API Version 2]].

## Write changes

| Subject | Version 1 | Version 2 |
|---|---|---|
| `PUT` | Changes the fields you send | Replaces the object. It needs every writable field, the lists included. A missing one is a 422 |
| `PATCH` | Changes the fields you send | The same |
| A secret, such as a password | Sent when you change it | A `PUT` can leave it out, and FOG keeps it |
| A read-only field | Depends on the field | Accepted when it has the current value. Else 422 |
| `null` | Ignored | Clears a field that can be empty. Else 422 |
| A list such as `snapinIds` | Depends on the class | The whole new list |
| Create | 201 on `/api/v1`, 200 on unversioned | 201 with the object and `Location`. A boot PIN and an agent token have no `Location` |
| Delete | 200 | 204. An image generation answers 202 |
| `ETag`, `If-Match` | On a single `GET`, `PUT`, `PATCH` and `DELETE` | The same. The tag also covers the lists of ids |
| `Idempotency-Key` | On `POST` routes. See [[kb/integrations/api-write-safety\|API Write Safety]] | On every `POST`, also the four that [[kb/integrations/api-v2#A secret is shown once\|answer a secret]] |

To replace an object, read it, change it, and send it back.

## Error changes

| Version 1 | Version 2 |
|---|---|
| A problem document with an extra `error` key | The same document with no `error` key. Read `code` and `detail` |
| `application/json` on unversioned routes | Always `application/problem+json` |
| 406, 400 and 403 on unversioned routes | 422 for a refusal or a bad value. 404 for an object outside your sites, as on `/api/v1` |
| An unknown field or query name can be ignored | 422 |
| `errors` names version 1 fields | `errors` names version 2 fields |
| A missing object: the version 1 class, for example `imagearchive.not_found` | The version 2 noun, for example `image_generation.not_found` |

## Worked example

The script finds one host by name, changes its description and starts a deploy
task. The host must have an image. Both scripts need `curl` and `jq`, and read
the token from `FOG_TOKEN`. The version 2 script also needs `uuidgen`.

Version 1:

```bash
#!/usr/bin/env bash
set -euo pipefail
base='https://fog.example.com/fog/api/v1'
auth="Authorization: Bearer $FOG_TOKEN"

id=$(curl -sS --fail-with-body -H "$auth" -G "$base/host" \
  --data-urlencode 'filter=name=lab-01' | jq -r '.data[0].id')

curl -sS --fail-with-body -H "$auth" -H 'Content-Type: application/json' \
  -X PATCH "$base/host/$id" -d '{"description": "Room 12"}' >/dev/null

curl -sS --fail-with-body -H "$auth" -H 'Content-Type: application/json' \
  -X POST "$base/host/$id/task" -d '{"taskTypeID": 1}' | jq '.tasks'
```

Version 2:

```bash
#!/usr/bin/env bash
set -euo pipefail
base='https://fog.example.com/fog/api/v2'
auth="Authorization: Bearer $FOG_TOKEN"

id=$(curl -sS --fail-with-body -H "$auth" -G "$base/hosts" \
  --data-urlencode 'filter[name]=lab-01' | jq -r '.data[0].id')

curl -sS --fail-with-body -H "$auth" -H 'Content-Type: application/json' \
  -X PATCH "$base/hosts/$id" -d '{"description": "Room 12"}' >/dev/null

curl -sS --fail-with-body -H "$auth" -H 'Content-Type: application/json' \
  -H "Idempotency-Key: $(uuidgen)" \
  -X POST "$base/hosts/$id/tasks" -d '{"taskTypeId": 1}' | jq '.tasks'
```

## Checklist

- [ ] The client sends `Authorization: Bearer` over HTTPS.
- [ ] Paths use the version 2 names.
- [ ] Field names are camelCase version 2 names.
- [ ] Every `PUT` sends the whole object, or the client uses `PATCH`.
- [ ] Lists follow `links.next` and do not use `start` or `length`.
- [ ] Filters use `filter[field]=`.
- [ ] Relations use the lists of ids, not join tables.
- [ ] Error handling reads `code`, not `error`.
- [ ] Create accepts 201, and delete accepts 204 or 202.
- [ ] Calls that stay on version 1 still use version 1.
