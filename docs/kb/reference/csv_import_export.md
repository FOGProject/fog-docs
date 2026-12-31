---
title: CSV Import / Export
description: Describes FOG 1.6's csv import/export format (headered or positional, associations, name-resolved foreign keys) and why we chose this method
context_id: csv_import_export
aliases:
    - CSV Import / Export
    - Import CSV
    - Export CSV
    - 1.6/kb/reference/csv_import_export
    - csv_import_export-versions
tags:
    - 1_9-changes
    - 1_6-changes
    - 1_7-changes
    - import
    - export
    - csv
    - json
    - configuration
    - management
---


# CSV Import / Export

>[!info] FOG 1.6
>This page describes FOG 1.6. CSV import/export itself isn't new — FOG 1.5
>has had it for a long time — but 1.6 reworks the format significantly. See
>the [1.5 version](https://docs.fogproject.org/en/1.5/kb/reference/csv_import_export/) of this page for
>what 1.5 does: raw, positional columns with no header row, no associations
>column, and no foreign-key name resolution.

FOG can mass-import and export most management objects (hosts, images,
snapins, groups, printers, users, modules, storage groups and storage nodes)
as CSV files from each object's **Import** / **Export** page — see
[[management/web/hosts|Host Management]] for where to find the Import Hosts page in the UI.

>[!info] Applies to FOG 1.9 and later
>When your role may both export and import, the menu has one
>**Import & Export** entry in place of the two. It opens one page, also titled
>**Import & Export**, with the export part first and the import part below it.
>Importing needs the create permission (`<class>.create`, for example
>`host.create`), and importing storage nodes also needs full access. A user who
>may use only one of the two keeps that menu entry, with its own name.
>Bookmarks to the old pages still work: a bookmarked import page shows the
>import part alone.

>[!info] Applies to FOG 1.9 and later
>The web interface has no import or export for modules. Use the
>[[#Through the API|REST API]].

> **Two ways to map columns:**
> 1. **Headered** — if the file's first row names the columns (which is what
>    Export now produces), FOG maps columns **by name**. Columns may be in any
>    order, and you may include only the columns you care about.
> 2. **Positional (header-less)** — if there is no header row, FOG maps columns
>    **by position**, in the exact order Export produces.
>
> A header row is **auto-detected**, and there is also a *"First row is a
> header"* checkbox on the Import page to force it. Either way, the simplest,
> safest workflow is **Export → edit → Import.**

---

## Table of contents

- [Exporting](#exporting)
- [JSON files](#json-files)
- [Through the API](#through-the-api)
- [Header row vs. positional](#header-row-vs-positional)
- [General format rules](#general-format-rules)
- [The associations column](#the-associations-column)
- [Foreign-key columns](#foreign-key-columns)
- [Per-class column layouts](#per-class-column-layouts)
  - [Host](#host)
  - [Image](#image)
  - [Snapin](#snapin)
  - [Group](#group)
  - [Printer](#printer)
  - [User](#user)
  - [Module](#module)
  - [Storage Group](#storage-group)
  - [Storage Node](#storage-node)
- [Reading the import result](#reading-the-import-result)
- [Plugin extensibility](#plugin-extensibility)

---

## Exporting

Each object type has an **Export** page (for example *Hosts
 → Export Hosts*) with a row of buttons above the table. In FOG 1.9 and
later, a user who may also import opens **Import & Export** in the menu, and
the export part is at the top of that page:

- **CSV (All)** — the recommended way to get a complete, import-ready file. It
  exports **every** item that matches the current search, server-side, as a CSV
  download — not just the rows visible on screen. The file always begins with a
  header row of column names, so it re-imports **by name** with no reordering.
- **JSON (All)** — the same items and columns as **CSV (All)**, as a JSON
  file. See [JSON files](#json-files).
- **Copy**, **Excel**, **Print** — these act only on the rows **currently loaded
  in the browser** (the on-screen page, or what you have scrolled through). They
  are handy for quick, partial grabs rather than a full export.
- **Column Visibility** — show/hide columns in the on-screen table. It does not
  change the **CSV (All)** or **JSON (All)** output, which always contains the full canonical
  column set for the class (the per-class layouts below).

>[!tip]
>Type in the table's **search box first** to scope the export. **CSV (All)**
>and **JSON (All)** honor the active search, so you can export just the matching subset — for
>example, every host whose name contains `lab`.

A role limited to some sites sees and exports only the items in its sites.
The Export table, **CSV (All)** and **JSON (All)** hold the same rows as the
object's list page. Earlier 1.6 builds showed and exported every item on the
Export page, whatever the role's sites
([#2282](https://github.com/FOGProject/fogproject/issues/2282)).

The exported columns — and the optional trailing `associations` column — are
described per class below.

---

## JSON files

>[!info] Applies to FOG 1.7 and later.

Every page with **Export** and **Import** also reads and writes JSON. A JSON
file holds the same columns and the same values as the CSV. Only the wrapper
is different, so every rule on this page applies to both.

**JSON (All)** writes this shape:

```json
{
  "format": "fog-export",
  "version": 1,
  "type": "host",
  "exported": "2026-11-30T22:30:00+00:00",
  "rows": [
    {"primac": "00:11:22:33:44:55", "name": "lab-01", "description": ""}
  ]
}
```

The **Import** page takes a `.json` file as well as a `.csv` file. It reads
either the full shape above or a plain list of row objects:

```json
[
  {"primac": "00:11:22:33:44:56", "name": "lab-02"}
]
```

The import rules:

- Each key is a column name from the per-class tables below. An unknown key
  is ignored, with a warning.
- A key that a row leaves out keeps its default for that row. A key set to
  `""` sets the field to empty.
- A value is text or a number. `true` and `false` import as `1` and `0`, and
  `null` imports as empty. A list or an object fails that row only.
- When `type` is present, it must match the page. A host export does not
  import on the Images page. The iPXE page's type is `ipxe`; see
  [[kb/customization/ipxe#importing-the-boot-menu|Importing the boot menu]]
  for its own rules.

The Import page takes only a CSV or JSON file: a `.csv` or `.json` name, or
a CSV or JSON type from the browser. Any other file stops with
`Only a CSV or JSON file can be imported.`

---

## Through the API

>[!info] Applies to FOG 1.7 and later.

A script can export and import through the REST API, with the same rules as
the pages. [[kb/integrations/api-v1#authentication|API authentication]]
explains how to send a token.

| Route | Needs | Does |
|---|---|---|
| `GET /fog/<class>/export` | `<class>.view` | Answers the JSON document that **JSON (All)** writes |
| `POST /fog/<class>/import` | `<class>.create` | Imports a JSON document or a CSV from the request body |

`<class>` is `host`, `group`, `image`, `snapin`, `printer`, `module`,
`software`, `storagegroup`, `storagenode`, `user`, or `pxemenuoptions` for
the iPXE menu. The iPXE menu checks `ipxe.view` and `ipxe.create`. Any other
class answers `404`.

```bash
curl -H 'Authorization: Bearer yourtoken' \
  https://fog.example.com/fog/host/export > hosts.json

curl -H 'Authorization: Bearer yourtoken' \
  -H 'Content-Type: application/json' \
  --data-binary @hosts.json \
  https://fog.example.com/fog/host/import
```

The export:

- holds at most 10,000 rows. When more exist, the document has
  `"truncated": true`, and the response has the header `X-FOG-Truncated: 1`.
- never holds password hashes. On the Users page they are an opt-in.
- holds only the rows a site-scoped role can see, the same rows as
  `GET /fog/<class>/list`.

The import:

- reads the file from the request body, not from a form upload. Send
  `Content-Type: application/json` for JSON or `Content-Type: text/csv` for
  CSV. A CSV header row is detected, as on the page with the box unticked.
- answers the same result as the Import page: `202` with `msg` or `warning`,
  or `400`/`500` with `error`, each with a `title`.
- of the iPXE menu is all or nothing, as on its page. See
  [[kb/customization/ipxe#importing-the-boot-menu|Importing the boot menu]].

---

## Header row vs. positional

**Headered (recommended).** If the first row contains the column names, FOG
maps each subsequent row **by name**:

- **Any order** — columns may appear in any order.
- **Partial** — include only the columns you want to set; omitted columns keep
  their defaults. (The identity columns are still required: `name` for every
  class, plus `primac` for hosts.)
- **Auto-detected** — a first row whose cells are *all* recognized column names
  is treated as a header automatically. The *"First row is a header"* checkbox
  forces header mode (and reports any unrecognised header names as ignored).
- **Names are matched case-insensitively** (`ProductKey` == `productkey`).
- **Export emits a header row** by default, so an Export file re-imports
  by name with no editing of column positions.

Valid header names are the column names in the per-class tables below, plus
`primac` (hosts) and `associations` (where supported).

Example (headered, partial, reordered):

```csv
name,primac,associations
PC-Lab-01,00:11:22:33:44:55,groups:Lab A|Lab B;snapins:7zip
```

**Positional (header-less).** With no header row, FOG maps columns **by
position**, in the exact order Export produces (the per-class tables below).

## General format rules

- **Delimiter:** standard comma (`,`). Use normal CSV quoting (wrap a field in
  double quotes) if a value itself contains a comma.
- **Column count.** In positional mode a row may contain *up to* the number of
  columns the class defines (plus the optional trailing associations column).
  In header mode a data row must not have more columns than the header. Either
  way, too many columns rejects the import with *"Invalid data being parsed."*
- **Order matches Export** (positional mode). The per-class tables list it.
- **Pipe (`|`) is the multi-value separator** inside a single field (e.g. a
  host's MAC list, and association values). This mirrors how MAC lists have
  always been delimited.
- **Existing items are skipped.** Importing a host whose MAC already exists, or
  an item whose unique name already exists, fails that row (the rest continue).

### A note on sensitive / special fields

| Field | Class | Behavior |
|-------|-------|-----------|
| `primac` | Host | **Required**, first column. Pipe-separated MAC list; the first MAC becomes primary, the rest are added as additional MACs. |
| `productKey` | Host | Auto-detected: accepts plaintext, base64, or the AES-encrypted form an export produces. |
| `password` | User | Stored encrypted on import. |
| `pass`, `key` | Storage node | An export leaves both out. From FOG 1.8, a row with no `pass` fails with *"No password in this row. An export leaves it out; add the node password in the pass column."* The other rows still import. Add the node's FTP password in a `pass` column before you import an exported file on another server. `key` is optional and is written when present. |
| `imageID`, `osID`, `imageTypeID`, … | various | Numeric foreign keys. **Name-resolved** like the associations column: Export emits the referenced object's *name*, and Import accepts an id **or** a (case-insensitive) name. See *[Foreign-key columns](#foreign-key-columns)* below. |

---

## The associations column

Every class that supports relationships accepts **one optional final column**
named `associations`. It lets a single row carry related objects (a host's
groups/snapins/printers, a group's member hosts, etc.) alongside the object's
own fields.

### Cell format

```
label:value|value|value;label:value
```

- `;` separates association **types**.
- `:` separates a type's **label** from its **values**.
- `|` separates individual **values** within a type.

Example (a host):

```
groups:Lab A|Lab B;snapins:7zip|Chrome;printers:FrontDesk
```

#### Escaping delimiters in names

If an object's **name** legitimately contains one of the structural
characters (`;`, `:`, `|`) — or a backslash — prefix it with a backslash
(`\`) so it is treated as a literal part of the name rather than a separator.
Export does this automatically; you only need to write escapes by hand when
authoring an import file.

| Character in a name | Write it as |
|---------------------|-------------|
| `\` (backslash)     | `\\`        |
| `;`                 | `\;`        |
| `:`                 | `\:`        |
| `\|`                | `\\|`       |

Example — a group literally named `Lab A|Lab B` and a printer named
`Room 3: Floor 2`:

```
groups:Lab A\|Lab B;printers:Room 3\: Floor 2
```

This parses as the **single** group name `Lab A|Lab B` and the **single**
printer name `Room 3: Floor 2`. A `\\` is read as one literal backslash, and
only **unescaped** delimiters split the cell. Labels (`groups`, `printers`,
…) are fixed keys and are never escaped.

### Resolution rules

- **Id or name.** Each value is resolved by **numeric id first, then by
  (case-insensitive) name.** Names make a file portable between servers whose
  ids differ — which is the whole point of an export→import migration.
- **Lenient (warn-and-skip).** If a value can't be resolved (e.g. a snapin name
  that doesn't exist on this server), the row **still imports**; only that one
  association is skipped and a warning is reported. The import result shows
  *"Import Succeeded With Warnings"* in that case.
- **An image or snapin always gets a storage group.** Storage groups belong
  to one server. When no `storagegroups` value resolves, the import gives the
  item this server's lowest storage group as its primary group, and the row
  warns with the group name. See
  [[import-storage-group-not-found|Imported Snapin Is Not Replicated]].
- **A site-limited user's host or group always gets a site.** This applies
  to a user who is not in the catch-all site. A site that the row names must
  be one of that user's sites. Otherwise the import answers 403 and imports
  nothing. When a row names no site, or a site this server does not have, the
  item goes to the user's site, and the row warns with the site name. A user
  with more than one site must name one in each row: otherwise the import
  answers 403 and imports nothing. An item in no site is hidden from a
  site-limited user. See
  [[import-hidden-from-site-limited-user|Imported Host or Group Is Not Visible to a Site-Limited User]].
  Available in FOG 1.7.2 and later.
- **Export emits names**, not ids, for portability.

### Supported labels per class

| Class | Labels | Resolves against |
|-------|--------|------------------|
| Host | `groups`, `snapins`, `printers`, `modules`, `location`¹, `site`² | Group, Snapin, Printer, Module, Location, Site — by name |
| Image | `storagegroups` | Storage Group — by name. The first one is the primary (FOG 1.8.1 and later) |
| Snapin | `storagegroups` | Storage Group — by name. The first one is the primary (FOG 1.8.1 and later) |
| Group | `hosts`, `site`³ | Host — by name (the group's members); Site — by name |
| Printer | `hosts` | Host — by name (hosts the printer is assigned to) |
| User, Module, Storage Group, Storage Node | *(none)* | — |

¹ `location` is provided by the **Location** plugin and only appears when that
plugin is installed. A host has a single location, so only the first value is
used. FOG 1.9 has no `location` label. Use the `siteScopeID` column.

² `site` is provided by the **Site** plugin and only appears when that plugin
is installed. A host has a single site, so only the first value is used.

³ A group's `site` is available in FOG 1.7.2 and later, and on `dev-branch`
now. The import sets it only on a group it creates, and uses only the first
value.

> **Note:** because `;`, `:` and `|` are structural, an object **name** that
> literally contains one of those characters must be **escaped** with a
> backslash (see *Escaping delimiters in names* above). Export escapes them for
> you; referencing such an object by **id** also avoids the issue entirely.

---

## Foreign-key columns

A few columns are **foreign keys** — a numeric id that points at another
object:

| Class | Column(s) | Points at |
|-------|-----------|-----------|
| Host | `imageID` | Image |
| Host | `siteScopeID` (FOG 1.8 and later) | Network scope |
| Image | `osID`, `imageTypeID`, `imagePartitionTypeID` | OS, Image Type, Image Partition Type |
| Storage Node | `storagegroupID` | Storage Group |

These now behave like the associations column, so a file moves cleanly between
servers whose ids differ:

- **Export emits the referenced object's name** (e.g. the `imageID` column
  holds `Windows 10`, not `4`).
- **Import resolves id-first, then (case-insensitive) name.** Numeric exports
  from older versions still re-import unchanged, because the id is tried first.
- **Empty or `0` means "no reference"** and is kept as-is — no warning.
- **Lenient.** If a name can't be resolved on this server, the column keeps its
  default and a warning is reported; the row still imports (*"Import Succeeded
  With Warnings"*).

Unlike the associations column, a foreign-key column is an ordinary standalone
CSV field, so a name containing `;`, `:` or `|` needs **no** backslash escaping
— normal CSV quoting (wrapping the field in double quotes) covers commas and
the like.

---

## Per-class column layouts

Column order below is generated from the live schema and matches Export output
exactly. `associations` is always the optional final column where supported.

### Host

`primac` is required and first; `associations` is optional and last.

| # | Column | # | Column |
|---|--------|---|--------|
| 0 | `primac` (MAC list, `\|`) | 16 | `printerLevel` |
| 1 | `name` | 17 | `kernelArgs` |
| 2 | `description` | 18 | `kernel` |
| 3 | `ip` | 19 | `kernelDevice` |
| 4 | `imageID` | 20 | `init` |
| 5 | `building` | 21 | `pending` |
| 6 | `createdTime` | 22 | `pub_key` |
| 7 | `deployed` | 23 | `sec_tok` |
| 8 | `createdBy` | 24 | `sec_time` |
| 9 | `useAD` | 25 | `pingstatus` |
| 10 | `ADDomain` | 26 | `biosexit` |
| 11 | `ADOU` | 27 | `efiexit` |
| 12 | `ADUser` | 28 | `enforce` |
| 13 | `ADPass` | 29 | `token` |
| 14 | `ADPassLegacy` | 30 | `tokenlock` |
| 15 | `productKey` | 31 | `associations` *(optional)* |

Associations: `groups`, `snapins`, `printers`, `modules`, `location`¹, `site`².

### Image

`0:name` `1:description` `2:path` `3:createdTime` `4:createdBy` `5:building`
`6:size` `7:imageTypeID` `8:imagePartitionTypeID` `9:osID` `10:deployed`
`11:format` `12:magnet` `13:protected` `14:compress` `15:isEnabled`
`16:toReplicate` `17:srvsize` `18:associations` *(optional → `storagegroups`)*

### Snapin

`0:name` `1:description` `2:file` `3:args` `4:createdTime` `5:createdBy`
`6:reboot` `7:shutdown` `8:runWith` `9:runWithArgs` `10:protected`
`11:isEnabled` `12:toReplicate` `13:hide` `14:timeout` `15:packtype`
`16:hash` `17:size` `18:anon3` `19:associations` *(optional → `storagegroups`)*

### Group

`0:name` `1:description` `2:createdBy` `3:createdTime` `4:building`
`5:kernel` `6:kernelArgs` `7:kernelDevice` `8:init`
`9:associations` *(optional → `hosts`, `site`)*

### Printer

`0:name` `1:description` `2:port` `3:file` `4:model` `5:config`
`6:configFile` `7:ip` `8:pAnon2` `9:pAnon3` `10:pAnon4` `11:pAnon5`
`12:associations` *(optional → `hosts`)*

### User

`0:name` `1:password` (stored encrypted) `2:createdTime` `3:createdBy`
`4:type` `5:display` `6:api` `7:token`

*(No associations column.)*

### Module

`0:name` `1:shortName` `2:description` `3:isDefault`

*(No associations column.)*

### Storage Group

`0:name` `1:description`

*(No associations column.)*

### Storage Node

`0:name` `1:description` `2:isMaster` `3:storagegroupID` `4:isEnabled`
`5:isGraphEnabled` `6:path` `7:ftppath` `8:bitrate` `9:helloInterval`
`10:snapinpath` `11:sslpath` `12:ip` `13:maxClients` `14:user` `15:pass`
`16:key` `17:interface` `18:bandwidth` `19:webroot` `20:graphcolor`

*(No associations column.)*

An export leaves `pass` and `key` empty. From FOG 1.8, the import refuses a row
with no `pass`: every imported node is new, and a new node needs its password.
It also refuses a row that gives a storage group a second enabled master node. See
[[management/web/storage-node#One master node for each storage group|One master node for each storage group]].
See *[A note on sensitive / special fields](#a-note-on-sensitive--special-fields)*.

---

## Worked example (host)

The same host — assigned to two groups, three snapins and one printer — shown
both ways.

**Positional** (full column set, header-less):

```csv
00:11:22:33:44:55|00:11:22:33:44:66,PC-Lab-01,Front lab PC,,4,,,,,0,,,,,,,5,,,,,0,,,,1,0,0,0,,,"groups:Lab A|Lab B;snapins:7zip|Chrome|VLC;printers:FrontDesk"
```

The first MAC is primary, the second is an additional MAC; the trailing quoted
field is the associations column.

**Headered** (only the columns you need, any order):

```csv
primac,name,description,associations
00:11:22:33:44:55|00:11:22:33:44:66,PC-Lab-01,Front lab PC,"groups:Lab A|Lab B;snapins:7zip|Chrome|VLC;printers:FrontDesk"
```

---

## Reading the import result

>[!info] New with FOGProject/fogproject#3170
>The result is on the Patches channel (`dev-branch`) now, and on Stable with
>the next release. Older versions list every row message in one list, with
>no counts.

An import always runs every row. One bad row does not stop the rows after
it. The result starts with the counts, then lists the rows that need a look,
in three groups:

```
Imported: 1. Already exist: 2. Failed: 1.

Failed rows:
Row #5: No viable macs to use

Already exist:
Row #3: Host "PC-Lab-02" already exists
Row #4: One or more macs are associated with a host

Warnings:
Row #2: siteScopeID value "No Such Scope" did not match any NetworkScope by id or name; left unset
```

| Group | What it means |
|---|---|
| **Failed rows** | The row was not imported. Fix the row and import it again. |
| **Already exist** | The row was not imported, because an item with that name is already on this server. For a host, its primary MAC (the first MAC in `primac`) can also already belong to a host. Importing the same file again lists every row here. |
| **Warnings** | The row was imported, but part of it was not applied, for example an association that did not resolve. |

The row number counts the header row, so it is the row number a spreadsheet
shows.

The title says how the import ended:

- **Import Succeeded:** every row was imported, with no warnings.
- **Import Succeeded With Warnings:** every row was imported, and some rows
  have warnings.
- **Import Partially Succeeded:** at least one row failed or already exists.

An extra MAC (the second or later MAC in `primac`) that another host holds
fails the row. It does not count as "already exist", because the row's own
host is not on this server.

---

## Plugin extensibility

Plugins can register their own association types so they participate in both
import and export, without patching core:

- **`IMPORT_ASSOCIATIONS`** — fired while the per-class association config is
  built. A hook receives `childClass` and a `config` array (by reference) and
  may add an entry:

  ```php
  $arguments['config']['mylabel'] = [
      'class'     => 'MyClass',    // resolved by id or name
      'namefield' => 'name',
      'get'       => 'myprop',     // item property holding ids (export);
                                   //   or a callable fn($item) returning names
      'apply'     => 'addMyThing', // item method taking an array of ids (import);
                                   //   or a callable fn($item, array $ids)
  ];
  ```

- **`EXPORT_ASSOCIATIONS`** — fired while a row's associations cell is built;
  receives the `parts` array (by reference) for last-mile tweaks. To keep large
  exports fast this event only fires when a listener is actually registered, so
  a row with no `EXPORT_ASSOCIATIONS` listeners never hydrates its object.

- **`EXPORT_ASSOCIATIONS_PRIME`** — fired **once per export** (not per row),
  before any cell is built, with `childClass` and the full list of row `ids`.
  Plugins can use it to bulk-resolve their label for the whole result set in a
  couple of queries and hand the result back via
  `FOGPage::primeAssociationLabel($childClass, $label, $byParentId)`, where
  `$byParentId` maps each parent id to an array of names. Any label that is not
  primed simply falls back to the per-row `get` path, so listening is purely an
  optimization.

The Location plugin of FOG 1.8 (`AddLocationImport`, in its `src/Hooks/`) is the reference
implementation, registering a single-valued `location` type for hosts and
listening for `EXPORT_ASSOCIATIONS_PRIME` to batch that label. The retired
Site plugin used to follow the same pattern for a host's `site`; sites moved
into FOG itself in 1.6 and that hook did not move with them, so `site` is
currently not a CSV association label for any class.

### Export performance

Building the associations column naively costs roughly five queries per row (a
fresh object plus one lazy lookup per label). To avoid that N+1, the exporter
bulk-primes every row's association names **once** before formatting begins:
core host labels (`groups`, `snapins`, `printers`, `modules`) are loaded with a
single `IN()` query per association class, cached per parent id, and each row's
cell is then built from that cache with no per-row object or query. Plugins opt
into the same batching via `EXPORT_ASSOCIATIONS_PRIME` (above). The output is
identical to the per-row path — this only changes how the names are fetched.

See issues [#828](https://github.com/FOGProject/fogproject/issues/828) (design
and history) and [#857](https://github.com/FOGProject/fogproject/issues/857)
(export batching) for details.
