---
title: A Printer's Second Save Reverts the Port, IP or Driver File
aliases:
    - Printer port changes back after saving twice
    - Printer edit second save overwrites a field
description: Why a second save on a printer's edit page, without a page reload, can replace the port, IP, driver file or config file with another type's value, the fixed-in version, and how to avoid it
context_id: printer-second-save-reverts-field
tags:
    - troubleshooting
    - printers
    - web-ui
---

# A Printer's Second Save Reverts the Port, IP or Driver File

>[!info] Fixed on `dev-branch` (FOGProject/fogproject#2769)
>The fix is on `dev-branch` now, and in stable with the next release.
>FOG 1.7.1 and earlier 1.6 and 1.7 releases have the problem.

## Symptom

You open a printer, change a field, and click **Update**. Then you change the
port, IP, INF file or config file and click **Update** again, without
reloading the page. The second change does not stick. The field holds a value
from a different printer type, often the Local printer's.

## Cause

The printer edit page has one section per printer type (Network, iPrint, CUPS
and Local). Several sections have their own port, IP, INF file and config
file fields. The page sends only the visible section's fields. After a save,
the page turned every field back on, including the hidden sections. So the
next save sent every section's copy, and the server kept the last one, which
is the Local section's.

## What happens now

After a save, the hidden sections stay off. Each save sends only the visible
section's fields.

## Update to `dev-branch`

Updating a FOG server to `dev-branch` is a supported update path. After the
update, each save keeps the value you entered.

## Workaround for older versions

Reload the printer's page after each save.
