---
title: WinPE Media Delete Is Refused — "This WinPE media is used by the iPXE menu entry"
aliases:
    - This WinPE media is used by the iPXE menu entry
    - WinPE media cannot be deleted
description: Why FOG refuses to delete a set of WinPE boot media, and how to delete it
context_id: winpe-media-delete-refused
tags:
    - troubleshooting
    - boot-menu
    - windows
---

# WinPE Media Delete Is Refused — "This WinPE media is used by the iPXE menu entry"

>[!info] Applies to FOG 1.8 and later

## Symptom

You click **Delete** on a set of WinPE boot media. FOG does not delete it and
shows:

```
This WinPE media is used by the iPXE menu entry <name>. Change or delete that entry first.
```

When more than one entry uses the set, the message lists the names, separated
by commas.

With **Delete selected** on the list, the message follows
`Not deleted: <name>.` for each set that an entry uses. See
[[management/web/winpe-media#Delete several sets|Delete several sets]].

## Cause

An iPXE menu entry boots this media. FOG refuses the delete before it touches
any file. If it removed the files, the entry would boot nothing, or it would
fall back to booting FOS, which is not what the entry says.

## Fix

1. Open **iPXE Menu** and find each entry that the message names.
2. Delete the entry, or change its **WinPE media** to another set, or to
   **(none)**.
3. Delete the media again on **WinPE Boot Media**.

If you choose **(none)**, the entry becomes a normal entry. A normal entry with
no Parameters boots FOS. Add Parameters first, or delete the entry.

In FOG 1.9 and later, the entry that FOG made for the set in the **WinPE**
submenu (named `fog.winpe.<id>`) never blocks the delete: FOG deletes it with
the set. Only an entry that you made, or that you pointed at the set, blocks it.

An entry that you deleted and that is still in the Recycle Bin does not block
the delete. After the media is gone, the Recycle Bin refuses to restore that
entry.

See [[winpe-media|WinPE Boot Media]].
