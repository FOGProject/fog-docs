---
title: Deleted Menu Items — "Nothing Was Deleted" or "The Database Refused the Write"
aliases:
    - Deleted menu item may already be gone
    - Deleted menu item cannot be restored
description: Why the Deleted Menu Items page said that items may already be gone, or that the database refused the write, and what it says from FOG 1.9
context_id: deleted-menu-item-may-already-be-gone
tags:
    - troubleshooting
    - ipxe
    - boot-menu
    - 1_9-changes
---

# Deleted Menu Items — "Nothing Was Deleted" or "The Database Refused the Write"

>[!info] FOG 1.6 and later
>The fix is in FOG 1.9.0.

## Symptom

On **iPXE Menu → Deleted Menu Items**, you see one of these messages:

- `Nothing was deleted. The items may already be gone.`, but the items are still
  in the list.
- `The database refused the write. Nothing was restored.`, for example for an
  item that belongs to a plugin that is off.

## Cause

The page hid the real failure. It took a failed delete for an item that is not
there, and it blamed the database for each restore that FOG refused.

## What happens now

- **Delete:** the page says `Nothing was deleted. FOG could not delete 1 item(s).
  The FOG error log has the cause.` When only some items fail, it shows both
  numbers.
- **Restore:** the page shows the reason, for example that a plugin is off.

## On an earlier version

1. Load the page again. The list shows what is still there.
2. For a failed delete, look for a database error in the error log of the web
   server.
3. For a failed restore of a plugin item, turn the plugin on. Then restore the
   item again.
