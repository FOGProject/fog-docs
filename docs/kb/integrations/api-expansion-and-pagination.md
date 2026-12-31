---
title: API Pagination, Expansion & Plugin Items
description: How to paginate list results, inline related objects with ?expand, and read the pluginItems envelope in the FOG REST API
context_id: api-expansion-and-pagination
aliases:
    - API Expansion
    - API Pagination
    - API Expand
    - Plugin Items
    - 1.6/kb/integrations/api-expansion-and-pagination
    - api-expansion-and-pagination-versions
tags:
    - 1_6-changes
    - 1_7-changes
    - kb
    - integrations
    - api
---

# API Pagination, Expansion & Plugin Items

>[!info] FOG 1.6 and later
>This page describes FOG 1.6 and later. FOG 1.5 has no equivalent to any of the
>capabilities on this page — see the
>[1.5 version](https://docs.fogproject.org/en/1.5/kb/integrations/api-expansion-and-pagination/) of this
>page.

## What your FOG version has

| FOG version | List features |
|---|---|
| 1.6.0 and later | `start` and `length` paging, `?expand` and `pluginItems` |
| 1.7.2 | Also `?sort`, `?fields`, filter operators and `?cursor` |
| 1.9 (Beta) | [[kb/integrations/api-v2\|Version 2]] pages its lists another way |

This page describes version 1 and the unversioned routes.

FOG 1.6 adds three **additive, opt-in** capabilities to the REST API described
in the main [API version 1](api-v1.md) article:

* **Pagination** — page through large list endpoints with `start`/`length`.
* **Relation expansion** — inline full related objects with `?expand=…`.
* **The `pluginItems` envelope** — a namespaced place where plugins inject their
  associations without ever clobbering core fields.

>[!info] Nothing changes unless you ask for it
>These features are strictly additive. If you don't send `?expand=…` and
>don't page, every existing response keeps exactly the same shape it had
>before. Scalar foreign keys (for example `imageID`) are always preserved —
>expansion **adds** an object alongside the key, it never replaces the key.

All examples assume the API is enabled and the request is authenticated. They
show the `fog-api-token` + `fog-user-token` pair, which works on every version;
on FOG 1.6 and newer you can send a single `Authorization: Bearer fog_<api token>`
header instead and drop the other two. See
[[kb/integrations/api-v1#Authentication|Authentication]].

---

## Pagination

List endpoints (`/fog/host`, `/fog/image`, `/fog/snapin`, `/fog/user`, …) are
backed by FOG's DataTables server-side processor. Ask for a page with `length`
(and optionally `start`) and the response tells you both how big the full
result set is and how to reach the next page.

### Parameters

| Parameter | Meaning                                                        | Default | Where |
|-----------|----------------------------------------------------------------|---------|-------|
| `length`  | Maximum number of rows to return.                              | all     | query string **or** body |
| `start`   | Zero-based offset of the first row to return.                  | `0`     | query string **or** body |
| `search`  | Free-text filter (DataTables global search value).             | none    | body only |
| `order`   | DataTables ordering array.                                     | by name | body only |
| `draw`    | Echoed back verbatim; useful for correlating async responses.  | `0`     | body only |

>[!tip] The easy way: `?length` on the URL
>`length` and `start` work directly as query-string parameters, so a plain
>`GET .../fog/host?length=3` returns the first three hosts. This is the
>simplest way to page and is what the examples below use. (If you omit
>`start`, it defaults to `0`.)

>[!note] search / order / draw still go in the request body
>The full DataTables parameters (`search`, `order`, `draw`) are read from the
>**request body** because of the internal web-server rewrite that fronts the
>API. Pass them with `curl --data`; the request is still a `GET`. Only
>`length` and `start` may be sent either way.

### Response envelope

```json
{
  "draw": 0,
  "recordsTotal": 85,
  "recordsFiltered": 85,
  "recordsReturned": 3,
  "data": [ { "id": 1, "name": "..." }, ... ],
  "firstUrl": "/fog/host?length=3&start=0",
  "prevUrl": null,
  "nextUrl": "/fog/host?length=3&start=3",
  "lastUrl": "/fog/host?length=3&start=84",
  "_lang": "host"
}
```

* `recordsTotal` — total rows in the table before filtering.
* `recordsFiltered` — rows matching the current `search` (equals
  `recordsTotal` when no search is applied).
* `recordsReturned` — how many rows are in **this** response (the size of
  `data`). Always present on a list response.
* `data` — the current page of rows.
* `firstUrl` / `prevUrl` / `nextUrl` / `lastUrl` — request-relative URLs for the
  first, previous, next and last pages. Present only when you asked for a
  bounded page (`length`) against a non-empty result set; each is `null` when it
  does not apply (`prevUrl` on the first page, `nextUrl` on the last). They
  echo the path you requested and preserve every other query parameter,
  including `?expand=…`.

>[!info] The full counts never shrink to the page
>`recordsTotal` and `recordsFiltered` always describe the **whole** result
>set, not the current page — the web UI depends on that. Use
>`recordsReturned` to see how big the page you got back actually is.

### The `Link` header

The same first/previous/next/last pointers are also emitted as a standard
[RFC 5988](https://www.rfc-editor.org/rfc/rfc5988) `Link` response header, so a
client can page without reading the body:

```
Link: </fog/host?length=3&start=0>; rel="first",
      </fog/host?length=3&start=3>; rel="next",
      </fog/host?length=3&start=84>; rel="last"
```

`rel="prev"` is omitted on the first page and `rel="next"` on the last, so you
can stop as soon as there is no `next`.

### Examples

First three hosts:

```bash
curl -H 'fog-api-token: yourapitoken' \
     -H 'fog-user-token: yourusertoken' \
     'https://fog.example.com/fog/host?length=3'
```

The next page (rows 4–5):

```bash
curl -H 'fog-api-token: yourapitoken' \
     -H 'fog-user-token: yourusertoken' \
     'https://fog.example.com/fog/host?length=2&start=3'
```

### Walking every page automatically

Because each response hands back `nextUrl` (and the same pointer in the `Link`
header), a client can loop until there is nothing left — you never have to track
offsets yourself. Start from any `?length=…` URL and follow `nextUrl` until it
is `null`.

**Bash (`curl` + `jq`):**

```bash
#!/usr/bin/env bash
base='https://fog.example.com'
next='/fog/host?length=50'
while [ -n "$next" ] && [ "$next" != "null" ]; do
  page="$(curl -s \
    -H 'fog-api-token: yourapitoken' \
    -H 'fog-user-token: yourusertoken' \
    "${base}${next}")"
  echo "$page" | jq -c '.data[] | {id, name}'
  next="$(echo "$page" | jq -r '.nextUrl')"   # "null" when done
done
```

**Python (`requests`):**

```python
import requests

base = "https://fog.example.com"
headers = {
    "fog-api-token": "yourapitoken",
    "fog-user-token": "yourusertoken",
}

url = "/fog/host?length=50"
hosts = []
while url:
    body = requests.get(base + url, headers=headers).json()
    hosts.extend(body["data"])
    print(f"got {body['recordsReturned']} of {body['recordsFiltered']}")
    url = body.get("nextUrl")   # None on the last page -> loop ends

print(f"total collected: {len(hosts)}")
```

**Ruby (`net/http`):**

```ruby
require "net/http"
require "json"

base = "https://fog.example.com"
headers = {
  "fog-api-token"  => "yourapitoken",
  "fog-user-token" => "yourusertoken",
}

url = "/fog/host?length=50"
hosts = []
until url.nil?
  res  = Net::HTTP.get_response(URI(base + url), headers)
  body = JSON.parse(res.body)
  hosts.concat(body["data"])
  puts "got #{body['recordsReturned']} of #{body['recordsFiltered']}"
  url = body["nextUrl"]   # nil on the last page -> loop ends
end

puts "total collected: #{hosts.length}"
```

---

## Sorting, fields, filter operators and cursor paging

From FOG 1.7.2, a list route takes four more query parameters. The unversioned
routes and `/api/v1/` both accept them. Each one is optional. A request without
them gets the same response as before.

### Sorting (`?sort`)

`sort` orders a list by one or more fields. Put `-` before a field for
descending order. Use at most 5 different fields. FOG always adds `id` as the
last key, so two rows never tie.

```bash
curl -H 'Authorization: Bearer fog_...' \
     'https://fog-server/fog/host?sort=-createdTime,name&length=20'
```

A field must be a declared field of the class. A masked field, for example a
host's `ADPass` or a setting's `value`, is refused like an unknown field.

### Sparse fields (`?fields`)

`fields` trims each row to the fields you name. `id` always stays. The keys of a
requested `expand` token stay too. A single GET takes `fields` as well.

```bash
curl -H 'Authorization: Bearer fog_...' \
     'https://fog-server/fog/host?fields=name,ip&length=50'
curl -H 'Authorization: Bearer fog_...' \
     'https://fog-server/fog/host/237?fields=name,ip'
```

### Filter operators

The `filter` parameter and the `/list/<filter>` path form take an operator in
brackets after the field:

| Operator | Meaning |
|---|---|
| `gt`, `gte` | greater than, greater than or equal |
| `lt`, `lte` | less than, less than or equal |
| `ne` | not equal. A row whose field is NULL never matches. |
| `like` | pattern match. `*` matches any text. |

Two operators on one field make a window. URL-encode the filter value:

```bash
# Hosts created in January 2026
curl -H 'Authorization: Bearer fog_...' \
     'https://fog-server/fog/host?filter=createdTime%5Bgte%5D%3D2026-01-01%26createdTime%5Blt%5D%3D2026-02-01'
```

A date or datetime field takes `YYYY-MM-DD` or `YYYY-MM-DD HH:MM:SS` only.
`/fog/<class>/count` takes operators. `/names` and `/ids` refuse them.

A value that holds `&`, `=`, `%` or `+` needs two layers. Encode the value
first, then encode the whole filter. For the name `a&b`, the filter is
`name=a%26b`, and the request is `?filter=name%3Da%2526b`. The path form takes
the same encoding. A `%`, `+` or `*` in a value is still a wildcard after it
is decoded.

>[!info] FOG 1.8.0 and later
>In FOG 1.7.2 and earlier, the server decoded `?filter=` one more time. A
>value with `&` or `=` failed with 400 "Unknown filter field(s)", and a value
>with `%XX` matched a different value. A plain value works the same in every
>version.

>[!note] `field[x]=value` changed meaning in 1.7.2
>Before 1.7.2, FOG read `createdTime[gte]=2026-01-01` as "equals
>2026-01-01", because of how PHP parses brackets. FOG now applies the
>operator. An unknown operator answers 400.

### Cursor paging (`?cursor`)

Offset paging (`start` and `length`) skips or repeats rows when rows are added
or removed between requests. Cursor paging does not. Send an empty `cursor` for
the first page. Then send the `nextCursor` or `prevCursor` from the response.

```bash
curl -H 'Authorization: Bearer fog_...' \
     'https://fog-server/fog/host?sort=-id&length=100&cursor='
# -> {"data": [...], "nextCursor": "eyJ2Ijox...", "prevCursor": null, ...}
curl -H 'Authorization: Bearer fog_...' \
     'https://fog-server/fog/host?sort=-id&length=100&cursor=eyJ2Ijox...'
```

- Keep the same `sort` and `filter` on every page. A cursor from another sort
  is refused.
- Do not send `start` with `cursor`.
- Every sort field must be NOT NULL. An enum, text or blob field cannot be a
  cursor sort field. `id` always works.
- `nextCursor` is `null` on the last page. `prevCursor` is `null` on the first.
- `nextUrl` and `prevUrl` carry the cursor too, so a loop on `nextUrl` works in
  both modes.
- `recordsFiltered` still counts every row that matches the filter.

### Errors

| Request | Unversioned | `/api/v1/` |
|---|---|---|
| `sort` or `fields` names an unknown or masked field | 400 `validation.unknown_field` | 422 |
| A bad operator, date, sort list or cursor, or `start` with `cursor` | 400 `validation.invalid` | 422 |
| `filter` names an unknown field | 400 `request.unknown_filter` | 400 |

---

## Relation expansion (`?expand`)

By default a list row or a single entity contains scalar foreign keys
(`imageID`, `snapins` as an array of IDs, and so on). Add `?expand=…` to inline
the **full related objects** instead of having to make a second round of calls.

### Requesting expansion

`expand` is a comma-separated list of relation tokens on the URL query string.
Tokens are **case-insensitive**.

| Form                              | Effect                                             |
|-----------------------------------|----------------------------------------------------|
| `?expand=image`                   | Inline the single `image` relation.                |
| `?expand=snapins,printers`        | Inline several relations.                          |
| `?expand=all`                     | Inline every relation the entity supports.         |

Expansion works on **both** a single-entity GET (`/fog/host/48?expand=all`) and
a list endpoint (`/fog/host?expand=snapins`) — in the list case every row on the
page is enriched.

### Supported relations

The set of expandable relations depends on the entity (and on which plugins are
installed). For a **host** the built-in relations are:

| Token      | Kind        | Inlines                                  |
|------------|-------------|------------------------------------------|
| `image`    | one         | The assigned image object.               |
| `snapins`  | many        | The host's snapin objects.               |
| `printers` | many        | The host's printer objects.              |
| `groups`   | many        | The groups the host belongs to.          |
| `modules`  | many        | The host's client modules.               |

The **Location** plugin (FOG 1.8 and earlier) adds two more tokens, delivered through the
[`pluginItems`](#the-pluginitems-envelope) envelope: `location` (on a host) and
`hosts` (on a location).

### One-to-one relations

A one-to-one relation is inlined as an object under its token, **next to** the
untouched scalar key:

```json
{
  "id": 48,
  "imageID": 5,
  "image": { "id": 5, "name": "Win11", "path": "/images/win11", ... }
}
```

### One-to-many relations

A one-to-many relation becomes an **array** under its token, accompanied by two
companion keys so you can detect truncation:

```json
{
  "modules": [ { "id": 1, "name": "..." }, ... ],
  "modules_total": 13,
  "modules_truncated": false
}
```

* `<token>_total` — the true number of related items (before any cap).
* `<token>_truncated` — `true` when the array was capped and therefore does
  **not** contain every item.

>[!note] Expansion is capped at 2500 items per relation
>To bound memory, each one-to-many relation inlines at most **2500** items.
>When more exist, the array holds the first 2500, `<token>_total` reports the
>real count, and `<token>_truncated` is `true`. Fetch the remainder from that
>relation's own list endpoint.

### Depth is one level

Expansion goes **exactly one level deep**. Inlined related objects are *not*
themselves expanded and do not carry a `pluginItems` envelope, so responses can
never recurse or contain back-references to their parent.

### Pagination + expansion together

Because expansion materializes a full object for every row, an expanded **list**
request bounds its own page size:

* If you send an explicit `length` of **2500 or fewer**, it is honored.
* If `length` is omitted, `0`, or greater than **2500**, it is clamped to
  2500 (and `start` defaults to `0`).

So to page through an expanded list, always send an explicit
`length` ≤ 2500:

```bash
curl -H 'fog-api-token: yourapitoken' \
     -H 'fog-user-token: yourusertoken' \
     'https://fog.example.com/fog/host?expand=snapins&length=100'
```

The `nextUrl`/`Link` pointers returned by an expanded list keep the `?expand=…`
token, so the page-walking loops above work unchanged against expanded lists.

### Sensitive fields are never exposed by expansion

The API never returns a host's secrets. These fields are absent from every
response, a direct single-entity GET such as `GET /fog/host/48` included:

* `ADPass` and `ADPassLegacy`, the Active Directory join password
* `productKey`
* `pub_key`, `sec_tok`, `prev_sec_tok` and `token`, the client credentials

You can still **set** `ADPass` and `productKey` with a `PUT` or a `POST`. You
cannot read them back. The host page's Active Directory tab works the same way.

The **windowskey** plugin's `key` field follows the same rule:
`GET /fog/windowskey/{id}` does not return it.

> [!note] Changed in FOG 1.6
> Before the fix for GHSA-q38j-qx5x-w25v, a direct single-entity GET returned
> the decrypted `ADPass` and `productKey`. That GET needs only `host.view`, so
> any user with that permission could read the domain-join password. A script
> that read these fields from `GET /fog/host/{id}` now gets no value.

A few other fields are list-only: they are stripped from list rows but present
on a direct single-entity GET. Every list-only field and every secret is also
stripped from:

* every row of a **list** response, including expanded list rows, and
* any object inlined as a **related** object or through `pluginItems`.

---

## The `pluginItems` envelope

Plugins can contribute their associations to another entity's API output. To
guarantee a plugin can never overwrite (or be confused with) a core field, all
plugin-contributed data lives under a single namespaced key: `pluginItems`.

```json
{
  "id": 48,
  "name": "lab-pc-01",
  "imageID": 5,
  "pluginItems": {
    "location": { "id": 1, "name": "Main Office", "link": "..." }
  }
}
```

Like the core expansion, `pluginItems` is only ever attached at the **top
level** — on a single-entity GET or on each row of a list — never on a nested
related object. That is what keeps plugin data free of back-references.

### Example: the Location plugin

The Location plugin (FOG 1.8 and earlier) is bidirectional and demonstrates the pattern.

**On a host** — `pluginItems.location` is a lightweight link by default:

```json
"pluginItems": {
  "location": {
    "id": 1,
    "name": "Main Office",
    "link": "../management/index.php?node=location&sub=edit&id=1"
  }
}
```

Add `?expand=location` to inline the **full** location object instead:

```bash
curl -H 'fog-api-token: yourapitoken' \
     -H 'fog-user-token: yourusertoken' \
     -X GET 'https://fog.example.com/fog/host/48?expand=location'
```

```json
"pluginItems": {
  "location": { "id": 1, "name": "Main Office", "storagegroup": {...}, ... }
}
```

**On a location** — `pluginItems.hostCount` is always present; add
`?expand=hosts` to also inline the member hosts:

```bash
curl -H 'fog-api-token: yourapitoken' \
     -H 'fog-user-token: yourusertoken' \
     -X GET 'https://fog.example.com/fog/location/1?expand=hosts'
```

```json
"pluginItems": {
  "hostCount": 42,
  "hosts": [ { "id": 9, "name": "..." }, ... ],
  "hosts_truncated": false
}
```

The inlined `hosts` array follows the same rules as any expanded one-to-many
relation: capped at 2500, `hosts_truncated` signals a cap, and each host has its
sensitive fields stripped.

---

## Quick reference

| Goal                                   | How                                                            |
|----------------------------------------|---------------------------------------------------------------|
| Page a list                            | `?length=<n>` (and optional `?start=<n>`) on the URL.         |
| Follow pages automatically             | Loop on `nextUrl` (or the `Link` header) until it is `null`.  |
| See how many rows a page returned      | Read `recordsReturned`.                                       |
| Inline one relation                    | `?expand=<token>`                                             |
| Inline several relations               | `?expand=a,b,c`                                               |
| Inline everything                      | `?expand=all`                                                |
| Detect a capped one-to-many relation   | Check `<token>_truncated` / `<token>_total`.                 |
| Page an expanded list                  | Send an explicit `length` ≤ 2500.                            |
| Read plugin associations               | Look under `pluginItems`.                                    |
| Get decrypted secrets                  | Direct single-entity GET only (never lists/expansions).      |
| Sort a list (1.7.2)                    | `?sort=-createdTime,name`                                     |
| Return only some fields (1.7.2)        | `?fields=name,ip`                                             |
| Filter a date window (1.7.2)           | `?filter=createdTime[gte]=…&createdTime[lt]=…` (URL-encoded) |
| Page without skips or repeats (1.7.2)  | `?cursor=` first, then the returned `nextCursor`.            |
