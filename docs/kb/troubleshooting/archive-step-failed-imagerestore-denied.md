---
title: Storage Node Log Shows "Archive step failed ... UPDATE command denied ... imageRestore"
aliases:
    - Archive step failed UPDATE command denied imageRestore
    - fogstorage imageRestore denied
description: Why image archive and restore do nothing on a storage node, and the grants that fix it
context_id: archive-step-failed-imagerestore-denied
tags:
    - troubleshooting
    - kb
    - storage-node
    - database
    - images
---

# Storage Node Log Shows "Archive step failed ... UPDATE command denied ... imageRestore"

## Symptom

On a storage node, the FOGImageVerify log shows this line on every pass:

```text
Archive step failed for /images: SQLSTATE[42000]: 1142 UPDATE command denied to user 'fogstorage'@'<node>' for table fog.imageRestore
```

Image generations that live on the node are not archived, their statistics do
not update, and a restore of a generation on the node never finishes.

## Cause

The node's Image Verify service manages the archives and restores of the
images it holds. It writes the `imageRestore`, `imageArchive`,
`imageArchiveStats` and `imageManifestFiles` tables and the `imageEnabled`
column of `images`. The installer never granted the `fogstorage` account those
rights. The first write of each pass fails, and the error stops the rest of
the archive step for that folder.

## Fix

Fixed in FOG 1.8.0 (fogproject#2964). Update the **main** FOG server. Its installer adds the
grants for the storage account. Storage nodes need no update for this.

>[!info] FOG 1.8 does not use these grants
>In FOG 1.8 a storage node sends its archive and restore results to the main
>FOG server, signed with its own report key (fogproject#2974). The 1.8
>installer removes these five grants from the `fogstorage` account. Do not add
>them on 1.8. If archives do not update on 1.8, see
>[Storage Node Log Shows "The archive results are not sent"](https://docs.fogproject.org/en/latest/kb/troubleshooting/archive-results-not-sent-report-key/).

If the installer prints `Incomplete`, see
[Installer Shows "Granting access to fogstorage database user ... Incomplete"](https://docs.fogproject.org/en/latest/kb/troubleshooting/fogstorage-grants-incomplete/).

## Workaround for older versions, and for an external database

On a server that uses an external database (`DB_external`), the installer does
not change grants. Run these lines as the database root user. Replace `fog`
with your `DB_name`:

```sql
GRANT UPDATE(irState,irMessage,irChecked) ON fog.imageRestore TO 'fogstorage'@'%';
GRANT UPDATE(iaState,iaBytes,iaPendingPath),DELETE ON fog.imageArchive TO 'fogstorage'@'%';
GRANT INSERT,DELETE ON fog.imageArchiveStats TO 'fogstorage'@'%';
GRANT INSERT,DELETE ON fog.imageManifestFiles TO 'fogstorage'@'%';
GRANT UPDATE(imageEnabled) ON fog.images TO 'fogstorage'@'%';
```

The column lists keep the account narrow: it can change the archive and
restore state, but not an image's path, group or other settings.
