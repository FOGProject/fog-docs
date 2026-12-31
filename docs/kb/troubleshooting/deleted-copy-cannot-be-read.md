---
title: Old Files Stay Because a Copy in Recently Deleted Cannot Be Read
aliases:
    - Old Files Stay Because a Copy in Recently Deleted Cannot Be Read
    - in Recently Deleted cannot be read
    - A saved image in Recently Deleted cannot be read
    - open Recently Deleted and delete that entry for good
description: Why FOG keeps old image files, or refuses to remove a storage pool, when the saved copy of an entry in Recently Deleted is damaged, and how to end it
context_id: deleted-copy-cannot-be-read
tags:
    - troubleshooting
    - images
    - storage
    - 1_9-changes
---

# Old Files Stay Because a Copy in Recently Deleted Cannot Be Read

>[!info] Applies to FOG 1.9 and later
>FOG 1.9.0-RC-1 and older betas show the first sentence only, without the way
>out. The steps on this page are the same.

## Symptom

Deleted files or old image copies stay on the disk, or FOG refuses to remove a
storage pool. The FOG error log or the page shows one of these messages:

```text
The copy of <name> in Recently Deleted cannot be read. To end this, open Recently Deleted and delete that entry for good.
```

```text
A saved image in Recently Deleted cannot be read: <name>. To end this, open Recently Deleted and delete that entry for good.
```

A storage node cannot read the names of deleted items. It shows the entry like
this in place of the name:

```text
ID <number>, deleted <date and time>
```

An entry without a name shows the same text on the main server.

## Cause

[[1.6/management/web/config#Recently Deleted|Recently Deleted]] keeps a copy of
each deleted item. The copy of this entry is damaged, so FOG does not know which
files the entry still needs. FOG then deletes nothing that the entry could need.
The files stay, and the disk can fill.

## What to do

- Open **Administration → Recently Deleted**.
- Find the entry that the message names. The time in the message can differ from
  the time on the page, because the page uses your time zone.
- Delete the entry permanently. If FOG refuses it because of your sites, ask an
  administrator who has access to all sites.

**You cannot restore the entry after that.** A damaged copy cannot be restored in
any case.

FOG deletes the waiting files in its next pass. For a storage pool, remove the
pool again.

## See also

- [[capture-refused-deleted-image-folder|Capture Refused — An Image in Recently Deleted Has Its Files in That Folder]]
