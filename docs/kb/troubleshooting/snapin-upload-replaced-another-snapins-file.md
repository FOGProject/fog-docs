---
title: A Snapin Upload Replaced Another Snapin's File
aliases:
    - A Snapin Upload Replaced Another Snapin's File
    - The value of file is already in use
    - uploadsnapinfiles answers 409 resource.duplicate
description: Uploading a snapin file with the same name as another snapin's file replaced that file; from FOG 1.8 the upload is refused with 409
context_id: snapin-upload-replaced-another-snapins-file
tags:
    - 1_8-changes
    - troubleshooting
    - snapins
    - api
---

# A Snapin Upload Replaced Another Snapin's File

>[!info] Applies to FOG 1.8 and later

## Symptom

You uploaded a file for one snapin. The file had the same name as a file that
another snapin uses in the same storage group. FOG put your file over the other
snapin's file. The other snapin then deployed the wrong file.

From FOG 1.8, the same upload is refused, and nothing is written:

- The snapin edit page shows *"The value of file is already in use"*.
- `POST /fog/storagegroup/{id}/uploadsnapinfiles` answers 409 with the problem
  code `resource.duplicate`. The `errors` list names the field `snapinfiles`.

## Cause

A snapin file lives at one path on the storage node: the snapin path plus the
file name. Two snapins that name the same file share that path. The upload
route and the edit page wrote the new file to the path without checking
whether another snapin named it.

`POST /snapin/createwithfile` already refused this case from FOG 1.7.2.

## Fixed in

FOG 1.8 (fogproject#2927, scorecard row 62). The upload route and the snapin
edit page use the same check as `createwithfile`. A file counts as taken when
another snapin names it in the same storage group, or in a group whose node has
the same address and snapin path. The check runs before FOG contacts the node.

A snapin can still upload its own file name again to replace its own file.
When two snapins already share one file, neither can replace it, because the
other still names it.

From FOG 1.9, FOG also refuses the upload when a snapin in Recently Deleted
needs the file. See
[[kb/troubleshooting/capture-refused-deleted-image-folder#A snapin upload is refused (FOG 1.9)|A snapin upload is refused]].

A file delete that is still queued for an older snapin of the same name could
remove a file from `uploadsnapinfiles`. FOG now cancels that delete before it
writes the new file. A new snapin with a file, and a new file on the snapin
page, do the same. While FOG deletes the old file, the upload is refused, and
nothing is written: *"The storage server is deleting an old file with the name
\<file\> now. Try again later."* The API answers 409 (`request.conflict`).

The check covers the storage group the file is uploaded to. A snapin can also
belong to other storage groups, and Storage Sync copies its file into them.
From FOG 1.8, Storage Sync does not replace a file there that another snapin
names (fogproject#2926). See [[kb/troubleshooting/snapin-replication-refused-file-named-by-another-snapin|Storage Sync Refused a Snapin File Another Snapin Names]].

A 409 can tell you that a file name is taken by a snapin you cannot see
because of your site. To upload, the API needs `snapin.create` and the edit
page needs `snapin.edit`.

## Workaround

Give the file a name that no other snapin uses, then upload it. On a version
without the fix, check that no other snapin names the file before you upload.
