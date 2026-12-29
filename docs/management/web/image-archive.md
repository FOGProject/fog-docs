---
title: Image Archive
aliases:
    - Image Archive
    - Image Generations
    - Archived Generations
description: Keep older generations of an image as chunks, restore one as a new image, and see what the archive costs on disk
context_id: image-archive
tags:
    - 1_7-changes
    - 1_9-changes
    - management
    - web-management
    - web-ui
    - images
    - storage
    - storage-node
---

# Image Archive

>[!note] FOG 1.7.2 and later
>This page applies to FOG 1.7.2 and later. The
>archive is off by default.

The image archive keeps older generations of an image. Without it, a new
capture of an image deletes the files that the capture replaces. With it,
FOG keeps those files as an **archived generation**.

An archived generation is not a full copy. FOG cuts the files into chunks and
stores each chunk once. Generations of one image share the chunks that did not
change. The first kept generation costs about its full size. Each later
generation costs about the chunks that changed.

The archive adds disk use compared with no archive. It is a cheap history of
older generations. It is not a way to save disk space.

## How it works

1. An admin captures an image that has history on.
2. The capture replaces the files of the image. FOG moves the replaced files
   to a `pending` folder on the storage node. This move is fast.
3. The **FOGImageVerify** service on the node cuts the pending files into
   chunks. It then deletes the pending folder.
4. The generation shows as **Archived** on the **Generations** tab.

Until step 3 ends, the generation keeps its full size on disk. The tab shows
it as **Waiting to be chunked (full size)**.

A **restore** makes a new image from one generation. A restore never changes
the live image. The new image is disabled until FOG checks every file.

>[!warning] Free space for a pending generation
>Turn history on only when the node has free space for one extra full copy of
>your largest image. The replaced files stay at full size until the service
>chunks them.

## What the archive needs

| What | Default | Without it |
|---|---|---|
| History on, in the global setting or on the image | Off | FOG archives nothing and deletes the replaced files |
| The **FOGImageVerify** service runs on the master node that took the capture | On | Generations stay **Waiting to be chunked (full size)**. See [[management/web/image-archive#When the archive folder is not ready\|When the archive folder is not ready]]. |
| The master node archives the image | Master node only | A restore of the generation is refused |
| 64-bit PHP on the node | Every supported distribution | The service does not claim the folder or chunk files. Generations stay **Waiting to be chunked (full size)**. |

Only the master node that took the capture keeps the archive. That is the
master node of the image's primary storage group, or, in FOG 1.8 and later,
the master node of the site group that took a branch capture.
Other nodes keep the live generation only. Replication does not copy the
archive.

## Images on an additional pool

An image on an [[installation/server/native-storage-pools|additional storage pool]] can keep older generations. They stay in the pool of the image, in the `.chunks/fog-<FOG_UUID>/` folder of that pool, never in the main image folder. See [[management/web/image-archive#Shared storage|Shared storage]] for `<FOG_UUID>`.

A storage node must confirm that it can keep older generations on an additional pool before FOG captures such an image to it. If the capture is refused, update the storage node. See [[installation/server/native-storage-pools#Older generations on a pool|Older generations on a pool]].

## Turn history on

### The global setting

Set **IMAGEARCHIVEGENERATIONS** in **FOG Configuration → FOG Settings**, in the
**Image Verification** category. The number is how many older generations of
each image FOG keeps. The default is `0`.

| Value | Result |
|---|---|
| `0` | FOG archives no new generation. FOG keeps the history that exists. |
| `3` | FOG keeps the 3 newest older generations of each image. |

Setting the value to `0` does not delete history. Existing generations stay
until an admin deletes them.

### One image

An image can use its own number. Open the image, and open the **General** tab.
Use the field **Generations to keep**.

| Field | Result |
|---|---|
| Empty | The image uses the global setting. The field shows `Inherit (global N)`. |
| `0` | History is off for this image. |
| `1` to `100` | The image keeps that many older generations. |

FOG refuses any other value.

Example: the global setting is `0` and an image has `5`. That image keeps
history. All other images do not.

>[!info] When a change takes effect
>A change takes effect at the next archived capture of that image. FOG trims
>old generations only when a new generation reaches the archive. A lower
>number does not delete anything at once.

## The Generations tab

Open an image, and open the **Generations** tab. The tab has two tables.

### Archived generations

| Column | What it shows |
|---|---|
| Generation | The generation number. |
| State | The state of the generation. See the table below. |
| Size | The size of the generation. Blank while the generation is waiting. |
| Checked against | What FOG compares the restored files with. See [[management/web/image-archive#Restore checks\|Restore checks]]. |
| Created | When FOG archived the generation. |
| Label | A name that you give the generation. |

The states are:

| State | Meaning |
|---|---|
| Waiting to be chunked (full size) | The replaced files wait in the `pending` folder. The service has not chunked them. |
| Archived | The generation is in the archive. You can restore it. |
| Broken | FOG cannot restore the generation. For example, a chunk is missing, or the pending folder is gone. |
| Deleting | The service removes the generation. |

The tab shows these notes when the archive is empty or off:

- `No archived generations.`
- On a new line under it, when no generation exists and history is off:
  `Generation history is off for this image.` The image has `0`.
- On a new line under it, when no generation exists and history is off:
  `Generation history is off. Set IMAGEARCHIVEGENERATIONS under FOG Configuration.`
  The image uses the global setting, and the setting is `0`.

The off notes show only when no generation exists.

When history is off, FOG still lists the generations that it keeps.

### Buttons below the table (FOG 1.9)

>[!info] Applies to FOG 1.9 and later
>Both tables of the tab are standard tables, so you can sort and search them.
>**Size** sorts by bytes and **Created** sorts by time. The **Protected** badge
>shows in the **State** column. No row has buttons or a label box of its own.
>In FOG 1.8 and earlier, the buttons and the label box are in each row.

Tick one or more rows of the archived generations, then use the buttons below
the table. You cannot tick a generation that is waiting or deleting.

| Button | Rows | What it does |
|---|---|---|
| **Delete selected** | One or more | Asks you to confirm, then deletes the ticked generations. It is off while a protected generation is ticked. |
| **Restore selected** | Exactly one **Archived** | Asks you to confirm, then restores the generation. |
| **Protect selected** | One or more | Protects the ticked generations that are not protected. |
| **Unprotect selected** | One or more | Removes the protection from the ticked generations that are protected. It is in the menu of **Protect selected**. |
| **Edit label** | Exactly one | Opens the label of the generation. It is in the menu of **Protect selected**. |

You see only the buttons that your
[[management/web/image-archive#Permissions|permissions]] allow. With `image.view`
alone, you see both tables with no buttons and no tick boxes.

FOG sends the ticked rows one at a time. A row that did not change keeps its
tick, so you can try again. When the server gives no reason, FOG shows
`The server gave no answer.` The tables then load again, and your search text
and page number stay. If a list cannot be read, both tables show
`Unable to load the generations of this image.`

### Restore requests

The second table lists the restores of this image. Each row shows the
generation, the new image, the state, what FOG checked against, a message, and
the time. The restore states are Queued, Running, Placing, Done, and Failed.
The new image is a link.

## Restore a generation

1. Open the image, and open the **Generations** tab.
2. In FOG 1.9 and later, tick one **Archived** generation, and click
   **Restore selected** below the table. In FOG 1.8 and earlier, click
   **Restore** in the row of the generation.
3. Read the confirmation. When FOG knows the size, it names the free space
   that the restore needs on the storage node.
4. Confirm. In FOG 1.9 and later, click **Restore** in the dialog.

FOG makes a new image that is disabled. Its name is the old name with
` (generation N)` at the end. Its path is the old path with `_genN` at the
end. The new image copies the storage groups, description, OS, image type,
partition type, compression, and format of the source. No other setting is
copied. When the name is too long, FOG
shortens the source name so that the new name fits in 40 characters.

The service rebuilds the files from the chunks. It checks every file. FOG
enables the new image only when every file passes. When a file fails, the new
image stays disabled and the **Message** column names the cause.

A restore is refused when:

- An image with the new name already exists.
- An image already uses the new path.
- An image in Recently Deleted has its files in the new path. See
  [[kb/troubleshooting/capture-refused-deleted-image-folder|Capture Refused — An Image in Recently Deleted]].
- The new path is in a folder that FOG uses. See
  [[kb/troubleshooting/image-path-reserved-folder|Reserved Image Path]].
- The archive is not on the master node of one of the image's storage groups.
- The generation is not **Archived**.

A restore does not archive or change the live image.

### Restore checks

FOG checks each rebuilt file against a SHA-256 checksum.

| Checked against | The checksum comes from |
|---|---|
| capture manifest | The manifest that FOG recorded when the image was captured. |
| no capture manifest | The checksum that FOG recorded when it archived the generation. |

The second case is weaker. The checksum proves that FOG rebuilt what it
archived. It does not prove that the archived files matched the capture.

>[!info] Applies to FOG 1.9 and later
>The two values show as **recorded manifest** and **no recorded manifest**.
>The main server also builds a missing manifest from the archive. See
>[[kb/troubleshooting/archived-image-nothing-to-check-against|Nothing to check against]].

### Free space for a restore

Before the rebuild writes any file, FOG adds up the size of the files. It
then checks the free space where the rebuild writes.

The restore needs the size plus a margin. The margin is 1 GiB or 5% of the
size, whichever is larger. When the space is smaller, the restore fails. The
new image stays disabled, and the **Message** column says how much space the
restore needs and how much is free. When FOG cannot read the free space, the
restore also fails.

>[!note] Limits of the space check
>The check shows one moment in time. A capture, a replication, or another
>writer can use the space during the rebuild. A full disk then fails the
>restore. The check does not see a quota on an NFS or CIFS server. The
>restore can fail on that quota even when the check passes.

## Delete a generation

A deleted generation cannot be restored.

In FOG 1.9 and later, tick one or more **Archived** or **Broken** generations,
and click **Delete selected** below the table. FOG asks you to confirm. Click
**Delete** in the dialog. The dialog names the number of each ticked generation.
**Cancel** stops the requests that are not sent yet, and so does Esc while the
focus is in the dialog. **Delete selected** is off while a protected generation
is ticked, and says
`A selected generation is protected. Remove the protection first.`

In FOG 1.8 and earlier, click **Delete** in the row of the generation, and
confirm.

FOG refuses the delete when:

- The generation is waiting to be chunked.
- A restore of the generation is queued, running, or placing.
- The generation is protected.

The service removes the generation on its next pass. It then deletes the chunks
that no other generation uses.

## Protect and label a generation

To keep a generation, protect it. In FOG 1.9 and later, tick it, and click
**Protect selected** below the table. In FOG 1.8 and earlier, click **Protect**
in its row. FOG never trims a protected
generation. A protected generation does not count toward the **Generations to
keep** number. FOG never trims a **Broken** generation either, and it does not
count toward that number. The trim takes only **Archived** generations. You cannot delete a protected generation. Remove the
protection first. In FOG 1.9 and later, tick the generation, and click
**Unprotect selected** in the menu of **Protect selected**. In FOG 1.8 and
earlier, click **Unprotect** in its row.

To name a generation in FOG 1.9 and later, tick it, and click **Edit label** in the menu of
**Protect selected**. Type the name in the **Label** box of the dialog, and click
**Save label**. When FOG refuses the label, the dialog stays open and keeps your
text. In FOG 1.8 and earlier, type the name in the **Label** column, and click
**Save label**. A label has 255 characters or fewer and has no control
characters.

You can protect or label a generation that is **Archived** or **Broken**. You
cannot change a generation that is waiting or deleting.

Example: an image keeps 2 generations, and generations 1 to 5 are archived.
Generation 1 is protected. After the next trim, FOG keeps 5 and 4, and keeps
1 because it is protected. FOG removes 3 and 2.

>[!warning] Deleting an image deletes its history
>Deleting an image removes all its archived generations. This includes
>protected generations. Protection guards against the trim and against the
>delete buttons. It does not guard against deleting the image.

>[!warning] Deleting a storage node deletes its history
>Deleting a storage node removes the archive rows of that node. This includes
>protected generations.

## Permissions

The Generations tab and the routes use these permissions.

| Action | Permission |
|---|---|
| See the generations and restore requests | `image.view` |
| Restore a generation | `image.create` |
| Delete a generation | `image.delete` |
| Protect, unprotect, or label a generation | `image.edit` |
| Change **Generations to keep** | `image.edit` |

The tab does not show a button when you lack the permission. The server checks the
permission again on every request. See [[management/web/roles|Roles & Permissions]].

## What the archive costs on disk

Open the storage group overview, or the overview of one storage node. The page
shows one line for each node that has archive rows:

    Archive: 3 kept, 41.2 GiB; 1 waiting; store 38.5 GiB on disk, 612345 chunks, saving 74% against full copies

| Part | Meaning |
|---|---|
| `kept` and the size | The archived generations on this node, and the sum of their sizes. |
| `waiting` | The generations that wait to be chunked. A waiting generation uses its full size on disk. |
| `store ... on disk` and `chunks` | The disk that the chunk store uses, and the number of chunk files. |
| `saving` | How much smaller the store is than full copies of every kept generation. |

The store numbers appear after the service finishes a full pass over the
store. The saving does not appear until the numbers exist. A node with no
archive rows shows no line.

A growing `waiting` count means the service does not chunk the generations.
Check that **FOGImageVerify** runs on the master node. Read
`fogimageverify.log` on the node.

## Shared storage

Two FOG servers can use one storage path. Each server keeps its own folder in
the `.chunks` folder of the path:

    .chunks/fog-<FOG_UUID>/

`<FOG_UUID>` is the **FOG_UUID** setting of the server. FOG removes every
character outside letters, digits, `.`, `_`, and `-` from it. Each folder
holds a file named `owner`. The `owner` file names the machine whose service
sweeps the folder. Two servers on one share do not use each other's chunks.

A folder belongs to the first machine that writes its `owner` file. Another
machine leaves the folder alone and logs this line:

    Archive folder claimed by another FOG server (<owner>): <path>

Two FOG servers that were cloned from one database have the same
**FOG_UUID**. They share one folder. The second server cannot archive. A
capture on the second server keeps the replaced files beside the image, and
the run shows **PARTIAL**. See [[management/web/image-archive#When a copy cannot be archived|When a copy cannot be archived]].

## When the archive folder is not ready

The **FOGImageVerify** service claims the `.chunks/fog-<FOG_UUID>` folder with
the `owner` file. The first capture after you turn history on can come before
that claim. The replaced files then wait in the `pending` folder. The
generation shows as **Waiting to be chunked (full size)**, and the service
archives it on a later pass.

The service may never claim the folder, for example when it does not run. FOG
then keeps at most the number of waiting copies in **Generations to keep**, for
each image. A new capture deletes the oldest waiting copy above that number. It
never deletes a protected one.

The service claims a folder only when the storage path holds the `.mntcheck`
file that the installer creates. Without it, the log `fogimageverify.log` has
this line once an hour:

    Archive step skipped on <path>: no .mntcheck file (is the storage mounted?)

>[!info] Storage without hard links
>The archive also works on a file system without hard links, for example some
>CIFS or SMB mounts. Up to FOG 1.8.1, the archive kept no history there.

## When a copy cannot be archived

With history on, a capture never deletes the replaced files because the archive
failed. The capture succeeds, the replaced files stay on the storage node, and
the run shows **PARTIAL**:

    Image captured; the previous copy was not archived and is kept at <path>: <reason>

`<path>` is normally `<image path>.movetmp.img<ID>.gen<number>`: the image ID
and the generation of the copy. Each later capture of the image tries to archive
these copies again, the oldest first.

- **Disk space:** each kept copy is a full copy. Waiting and kept copies
  together stay within **Generations to keep**. Above that number, FOG deletes
  the oldest one, and never a protected one.
- **History turned off later:** the kept copies stay, and the run gives their
  number. Delete the folders to free the space.
- **Image deleted with its files:** FOG deletes the kept copies too.
- **Image path changed:** the kept copies stay at the old path. Delete them by
  hand.

To use a copy, move the current image folder away, then rename the copy to the
image path.

When the folder name of an image is very long, there is no room for a second
copy beside it. The next capture then stops before it replaces anything:

    Shorten the image path, or set Generations to keep to 0.

A shorter path is for new captures only. FOG does not move the existing folder.
A new image path can have at most 210 bytes in its last folder name.

A copy can also stay in the `pending` folder with no entry on the
**Generations** tab. The service does not delete it while its image exists, or
when it can belong to another FOG server. It writes the path to
`fogimageverify.log` with a line that starts with `Replaced copy kept`.

>[!note] FOG 1.8.1 and earlier
>These versions delete the replaced files when the archive cannot take them,
>and the note ends with `is deleted: <reason>`. This includes the first
>capture after you turn history on.

## REST API

The routes need the same authentication as other routes. See [[kb/integrations/api-v1|API]].
Each route needs the permission in the [[management/web/image-archive#Permissions|Permissions]] table.
The id `{id}` is the id of the source image.

| Method and path | What it does | Answer |
|---|---|---|
| `GET /image/{id}/generations` | Lists the generations and the restore requests. | `200` |
| `POST /image/{id}/generations/{gen}/restore` | Requests a restore of generation `{gen}`. | `202` |
| `DELETE /image/{id}/generations/{gen}` | Requests the delete of generation `{gen}`. | `202` |
| `PATCH /image/{id}/generations/{gen}` | Protects, unprotects, or labels generation `{gen}`. | `200` |

The restore answer holds `restoreID` and `imageID`. `imageID` is the id of the
new image. The new image is disabled until the restore ends.

The list answer has a `generations` list and a `restores` list. Each
generation has `generation`, `state`, `bytes`, `size`, `created`, `protected`,
`label`, `checked`, and `restoreSize`. `checked` is `manifest` or `ingest`.
`state` is `pending`, `archived`, `broken`, or `deleting`.

The `PATCH` body is JSON. It needs `protected`, `label`, or both:

    {"protected": true, "label": "Before the 2026 update"}

`protected` accepts a JSON boolean, or the strings `"1"`, `"true"`, `"0"`, and
`"false"`. FOG refuses a `label` that is not text,
has a control character, or has more than 255 characters.

These answers are the same for the page and the API:

| Status | Cause |
|---|---|
| `202` | A delete of a generation that is already deleting. |
| `400` | The body is invalid. A restore with a refused name or path. |
| `404` | The image or the generation does not exist. A restore of a waiting or deleting generation. |
| `409` | A delete of a waiting generation. A delete of a protected generation. A delete while a restore is open. A restore when the new name or path is in use, an image in Recently Deleted has its files in the new path, or the archive is not on the master node. The generation changed during the request. |
| `500` | FOG could not save the new image or the restore request. |

To keep a number for one image, write `archiveKeep` on the image. A `PUT` or
`PATCH` to `/image/{id}` with a value outside `0` to `100` returns `400`.
`null` or an empty value inherits the global setting.

## See also

- [[1.6/management/web/images|Image Management]]
- [[1.6/management/web/storage-node|Storage Node Management]]
- [[1.6/management/web/multicast#Multicast an archived generation|Multicast an archived generation]]
