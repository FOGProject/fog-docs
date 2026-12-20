---
title: Date and Time Format
aliases:
    - Date and Time Format
    - Time Format
    - 24-hour clock
    - 12-hour clock
    - FOG_TIME_FORMAT
description: how FOG chooses the format it writes dates and times in, the server default, and how each user can choose their own
context_id: date-time-format
tags:
    - management
    - web-management
    - web-ui
---

# Date and Time Format

FOG writes every date and time on its pages in one format. The format is a
server default that each user can change for themselves. The timezone is a
separate setting: see [[display-timezone|Display Timezone]].

## The formats

| Choice | Example |
|---|---|
| **Automatic, by language** (default) | English: `2026-12-19 5:44:16 PM CST`. Every other language: `2026-12-19 17:44:16 CST` |
| `iso` | `2026-12-19 17:44:16 CST` |
| `iso12` | `2026-12-19 5:44:16 PM CST` |
| `dmy` | `19/12/2026 17:44:16 CST` |
| `dmy-dot` | `19.12.2026 17:44:16 CST` |
| `mdy12` | `12/19/2026 5:44:16 PM CST` |

**Automatic, by language** follows the language you see FOG in. English uses
the 12-hour clock. Every other language uses the 24-hour clock. The date stays
year-month-day in both.

The formats use numbers for the month. FOG writes month names in English
only, so a name would not match the language of the page.

## The server default

`FOG_TIME_FORMAT`, under **FOG Configuration → FOG Settings → General
Settings**, sets the format for every user who has not chosen their own. The
change applies when the page reloads.

## Your own format

Open **Preferences** in the top bar. Choose a format under **Date and time
format** and click **Save**. The page reloads in the new format.

This changes only what **you** see. The choice is saved against your user
account, so it follows you to another browser. **Server default** clears it and
puts you back on `FOG_TIME_FORMAT`.

## What it covers

- the clock in the top bar
- dates on every list, and on edit and detail pages
- the log viewer
- the clock face of the date picker for a scheduled task (AM/PM or 24-hour)
- the description of a host registered from the boot menu, which uses the
  server default

## What it does not cover

**Sorting, filtering and export.** A list sorts and filters on the stored
value, and the CSV and Excel buttons export it as `YYYY-MM-DD HH:MM:SS`. Only
the text in the cell follows your format.

**Text you type.** The date picker for a scheduled task still fills in
`YYYY-MM-DD HH:MM:SS`, because that is the value the server reads.

**Log files.** The files on the server keep their own format. Only the log
viewer shows them in yours.

**The REST API.** Dates from `/api/…` come back as stored, whichever user's
token was used.
