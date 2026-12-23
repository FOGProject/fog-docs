---
title: Replication Deletes a Good Copy on Another Storage Node
aliases:
    - Replication Removes Files It Cannot Send
    - Files With Special Characters Do Not Replicate
description: Why a file on a storage node was deleted or sent again on every pass, when the source could not read it or its name has special characters
context_id: replication-deletes-good-copy
tags:
    - troubleshooting
    - replication
    - storage
---

# Replication Deletes a Good Copy on Another Storage Node

## Symptom

You see one of these after a replication pass:

- A file of an image or a snapin is gone from a storage node, and it does not
  come back.
- FOG sends the same file on every pass.
- A file with `~`, `#`, `?`, a space at the start, or a letter such as `é` in
  its name does not arrive.

## Cause

FOG compared each file on both storage nodes, and deleted the copy on the target
when they were different. A file that the source could not read also looked
different. FOG deleted the good copy first, and then could not send the file.
Some names were changed on the way, so FOG looked for a file that does not
exist.

## Workaround

Make each file readable for the FOG service account on the source, then start
the replication again. For a name with special characters, rename the file.

```
sudo -u fogproject find /images -not -readable
```

An empty answer means that the account can read all files.

## Fixed in

FOG 1.8.1.688 and later releases. FOG deletes a copy only when it can read both files
and can send the new one. A file that the source cannot read stays on the
target, and the replication log names it:

```
cannot read FILE on this node, so it is skipped; a copy on NODE stays as it is
```
