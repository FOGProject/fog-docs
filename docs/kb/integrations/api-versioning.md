---
title: API Versioning
aliases:
    - API Versioning
    - API v1
    - API Deprecation
    - 1.6/kb/integrations/api-versioning
description: The /api/v1 prefix of the FOG REST API, what the unversioned routes promise, and how FOG announces a deprecation
context_id: api-versioning
tags:
    - 1_6-changes
    - 1_7-changes
    - kb
    - integrations
    - api
---

# API versioning

> [!note]
> This page applies to FOG 1.7.1 and later. An older server has only the
> unversioned routes.

## What your FOG version has

| FOG version | Versioning features |
|---|---|
| 1.7.1 | `/api/v1`, problem documents and the `Deprecation` header for column names |
| 1.7.2 | The version 1 data layer: typed values, UTC times and new list bodies |
| 1.9 (Beta) | Deprecated unversioned prefix and duplicate paths, version 2 and the list of API versions |

The FOG REST API has a version in its path. This page explains what the
version gives you, what stays fixed, and how FOG tells you that something
will go away.

## The prefix

Put `api/v1` between the web root and the route:

| Spelling | Example |
|---|---|
| Unversioned | `https://fog.example.com/fog/host/list` |
| Version 1 | `https://fog.example.com/fog/api/v1/host/list` |

Both spellings reach the same routes with the same authentication and the same
permissions. Plugin classes are covered with no change in the plugin.
The installer needs no change: a path under `api/` already goes to the API.

Only the major version is in the path. A change that adds something does not
get a new number.

> [!warning]
> `/fog/api/v1/agent/v1/...` answers 404. The fog-agent channel has its own
> version (`/agent/v1/`) and does not nest under the REST version.

## Which versions a server has

> [!note] FOG 1.9 and later

`system/status` and `system/info` list the API versions of the server. You do
not need to sign in. Both routes send the list, unversioned and under
`/api/v1`.

```bash
curl -s https://fog.example.com/fog/api/v1/system/status
```

The answer has more keys than this one:

```json
{
  "apiVersions": [
    {"version": "v1", "stability": "stable"},
    {"version": "v2", "stability": "stable"}
  ]
}
```

| `stability` | Meaning |
|---|---|
| `stable` | The version changes by additions. The release notes name each bug fix that changes an answer |
| `preview` | The version can still change |

A server with an early FOG 1.9 Beta answers `preview` for version 2.

FOG can add other values later. Treat a value that you do not know as "not stable".

In your client, look for the version that you wrote it for. If the version is
not in the list, tell the user that the server is too old. This example is for a
client of version 2:

```bash
curl -s https://fog.example.com/fog/api/v1/system/status \
  | jq -e '.apiVersions[]? | select(.version == "v2")' >/dev/null \
  || echo "This FOG server is too old: it has no API version 2"
```

An older server does not send `apiVersions`. A server from FOG 1.7.1 has
version 1 but no list. So a client of version 1 must not treat a missing list as
a missing version 1.

### There is no `/api/latest`

FOG has no `/api/latest` path. A script on such a path would get a different
contract on the day a new version comes out, with no change in the script. Put
the version in the path.

## The unversioned routes are frozen

The routes without a prefix keep today's status codes and today's body keys.
FOG can add a key to a response, as it always could. It does not remove or
rename one, and it does not change a status code.
Your existing scripts keep working.

> [!note] FOG 1.9
> From FOG 1.9 every answer on the unversioned prefix carries a `Deprecation` header, on
> HTTPS as well as on plain HTTP. Its `Link` header with `rel="successor-version"` names the
> same path under `/api/v1`. FOG sends no `Sunset` header, because no removal date is
> decided. FOG writes no log line for this, because the web interface uses these routes on
> every page. The routes stay frozen.

## What version 1 changes

Version 1 is the same contract with the errors corrected. From FOG 1.7.2,
version 1 also corrects the data layer.

| | `/api/v1` | Unversioned |
|---|---|---|
| Error body | A problem document. See [[kb/integrations/api-problems\|API Errors]] | The same body |
| Error media type | `application/problem+json` | `application/json`, unless `Accept` asks for problem+json |
| A field value is not valid | 422, with `errors` | 400 |
| An object outside the sites of the caller | 404, the same answer as a missing object | 403 |
| A refusal with no specific code | 422 | 406 |
| Everything else | Same | Same |

New integrations should use `/api/v1`. From FOG 1.9 you can also use
[[kb/integrations/api-v2|version 2]]. Generate a version 1 client from
`<base>/api/v1/system/openapi`. That document lists the version 1 server and
the version 1 shapes. From FOG 1.7.2, the unversioned document lists only the
unversioned server.

### The data layer of version 1 (FOG 1.7.2)

These changes apply to entity lists (list, search, current, pendingmacs) and to
entity bodies (a GET, and the body after a create or an edit). Count, names,
ids, unisearch and `system/*` keep the unversioned bodies.

| | `/api/v1` | Unversioned |
|---|---|---|
| Time out | RFC 3339 in UTC, for example `2026-12-12T14:03:00Z` | `2026-12-12 14:03:00`, no zone |
| Time you send | Must carry `Z` or `+hh:mm`. A time with no zone is 422 | No zone |
| Filter time | Must carry a zone, for `=`, IN and the operators. A time with no zone is 422 | No zone |
| `tinyint(1)` column | `true` or `false` | `0` or `1` |
| Other integer column | A JSON number, from FOG 1.7.2 | A number or a string, for example `"007"` |
| Task `pct` | A number, `0` when unset | A string such as `"007"`, or a number |
| A multicast session with no image | `image` is `""` | `image` is an object whose fields are `null` |
| Empty user preferences | `prefs` is `{}` | `prefs` is `[]` |
| Empty date, id or optional text | `null` | `""` or `0000-00-00 00:00:00` |
| List body | `{"data", "page": {"start", "length", "returned"}, "links": {"next", "prev"}}` | `data`, `recordsTotal`, `nextUrl` and more |
| `DT_RowId` on a row | Not sent | Sent |
| Create | `201 Created` and `Location: /fog/api/v1/<class>/<id>` | `200`, no `Location` |

To page a version 1 list, follow `links.next` until it is `null`. In cursor
mode, `page.start` is `null`.

A time stored before the server moved to UTC is converted from the install time
zone. Some times stored near the move can be local or UTC. FOG cannot know
which, so version 1 sends `null` for them. These times fall between the move
and the install zone's offset after it. An install at or west of UTC has no
such times.

An `Idempotency-Key` belongs to one prefix. A key sent on `/fog/` and then on
`/fog/api/v1/` answers 422 `idempotency.key_reused`.

## The contract version in the OpenAPI document

`info.version` in the OpenAPI document is the version of the contract, for
example `1.0.0`. The minor number changes when FOG adds something. The major
number changes only with a new path prefix. The FOG release is in
`info.x-fog-version`.

## What is a breaking change

This table is for version 1. Version 2 has
[[#Frozen v2 change policy|a policy of its own]].

| Additive: any 1.x release, no new version | Breaking: needs a new version |
|---|---|
| A new route, class or operation | Removing or renaming a route, a class or a property |
| A new optional request field or query parameter | A new required request field |
| A new response key | Removing a response key, or changing its type |
| A new problem `code` | Changing an existing `code` or its status |
| A new value in an enum that the document says is open | A new value in a closed enum |
| A looser validation rule | A stricter validation rule |
| A new optional header | Making an optional header required |

Write your client so that it ignores a response key it does not know, and treats
an unknown `code` as the generic error for its status.

## Frozen v2 change policy

> [!note] FOG 1.9 and later

Version 2 is frozen. This is what FOG can still change in it.

**At any time, with no announcement:**

- a new route
- a new optional field or query parameter in a request
- a new field in an answer
- a new value in an enum, and a new problem `code`
- a new optional header
- a looser validation rule
- a fix that makes the server do what the OpenAPI document says
- a 5xx answer that becomes the documented 4xx answer

**A correction of the document.** Sometimes the OpenAPI document is wrong, and
the server has always sent something else. An example is a field that the
document calls a string, and that the server always sends as an integer. FOG
corrects the document and names it in the release notes. The answers do not
change. If you generated your client, generate it again.

**Only when the FOG maintainer approves it.** The release notes name each one:

- a bug fix that changes an answer: the type of a field, the meaning of a field,
  or a status code. When it is possible, FOG adds a new field and deprecates the
  old one
- a security fix that must refuse a request that worked, or hide a value

**Only in a version 3:**

- a route or a field that goes away
- a field with another name
- a new field that a request must have
- a stricter validation rule, other than the security fix above

**Plugins.** The routes of a plugin are under `/ext/`, and a server has them only
while the plugin is on. The plugins that FOG ships follow this same policy. The
author of any other plugin decides about the fields of that plugin.

**One exception: notifications.** The Slack, ntfy and Pushbullet plugins become a
part of FOG in 1.10. Their API stays, but at an address of FOG itself, and the
addresses of the plugins stop in 1.10. See
[[management/web/plugins#Notification plugins move into FOG in 1.10|Notification plugins move into FOG in 1.10]].

Write your client for this:

- Accept a field that you do not know.
- Accept an enum value that you do not know. The FOG SDKs for PowerShell, Python
  and TypeScript do.
- Treat an unknown `code` as the generic error for its status.
- A `PUT` names every writable field that the object had at the freeze. You can
  leave out a field that FOG added later, and it keeps its value.

## How FOG announces a deprecation

When a request uses something that FOG deprecates, the response carries these
headers:

| Header | Meaning |
|---|---|
| `Deprecation: @<unix time>` | The moment the item was deprecated (RFC 9745). |
| `Sunset: <HTTP date>` | The date FOG removes the item (RFC 8594). Sent only when a date is decided. |
| `Link: <url>; rel="deprecation"` | The page that explains what to use instead. |

A response can carry two `Link` headers: one for deprecation and one for the
pagination links. Read all of them.

The FOG server also writes one line to the PHP error log for each use:

```
FOG API deprecated <request id> <user> <address> <method> <path>: <item>
```

An administrator can find the scripts that still use a deprecated item:

```
grep 'FOG API deprecated' /var/log/php-fpm/error.log
```

The line never contains a token or a password.

## Duplicate paths

> [!note] FOG 1.9 and later

Some operations have more than one path. The old spellings still work, on both prefixes.
From FOG 1.9 each one answers with a `Deprecation` header and a `Link` header with
`rel="successor-version"` that names the canonical path. FOG also writes one
`FOG API deprecated` log line for each use. FOG sends no `Sunset` header.

| Operation | Canonical path | Deprecated spellings |
|---|---|---|
| Create | `POST /{class}` | `/create`, `/new` |
| Update | `PUT` or `PATCH /{class}/{id}` | `/update`, `/edit` |
| Delete | `DELETE /{class}/{id}` | `/delete`, `/remove` |
| List | `GET /{class}` | `/list`, `/all` |
| Filter | the `?filter=` query parameter | the filter in the path, as the last segment of list, count and names |
| Active tasks | `GET /{class}/current` | `/active` |
| Search everything | `/unisearch?q=` | `/search`, `/unisearch/{item}/{limit}` |

`/{class}/ids/{whereItems}/{getField}` is not deprecated. It has no query spelling yet.

The canonical path is always under `/api/v1`, on either prefix.

The OpenAPI document shows one path for each operation. Each canonical operation lists its
deprecated spellings in `x-fog-deprecated-aliases`. The one alias that is a path of its own,
`/unisearch/{item}`, has `deprecated: true`.

## Column names in a request body

<a id="column-names"></a>

The REST API reads and writes **property names**. For the `host` class the
property is `name`, and the database column is `hostName`. The columns are
shown as `x-fog-column` in the OpenAPI document. That annotation is for
tooling and is informational.

If a create or an update sends a body key that is a column name and not a
property name, such as `hostName`, the server ignores that key. This is how it
has always worked: the field is not written. From FOG 1.7.1, FOG also sends the
`Deprecation` headers and writes the log line above, on both the versioned and
the unversioned routes. The log line names the keys:
`column-name body keys: hostName`.

What to do: change the body key to the property name. For `host`, send `name`,
not `hostName`. The OpenAPI document lists the property names of each class.

In a later major version, a body key that is not a property answers 422 with
the code `validation.unknown_field`.

## Version 2 of the API

To move a client, see [[kb/integrations/api-v1-to-v2|Move from API Version 1 to Version 2]].

FOG 1.9 and later also serve `/api/v2`. Version 1 stays beside it.
See [[kb/integrations/api-v2|version 2]].
