---
title: Hosts Were Deleted, but the Group Was Not
aliases:
    - Hosts Were Deleted, but the Group Was Not
    - hosts were deleted, but the group was not
    - hosts were deleted, but the groups were not
    - The database could not be read. Nothing was restored.
description: What to do when FOG deletes the hosts of a group but not the group, and when a restore from Recently Deleted says that the database could not be read
context_id: hosts-deleted-but-group-was-not
tags:
    - troubleshooting
    - groups
    - hosts
    - 1_9-changes
---

# Hosts Were Deleted, but the Group Was Not

>[!info] Applies to FOG 1.9 and later
>FOG 1.9.0-RC-1 and earlier versions have the same faults, with other messages.
>See [[#Older versions|Older versions]].

Two faults of the database can stop FOG in the middle of a delete or before a
restore. The messages say what happened.

## The hosts are gone, and the group is still there

### Symptom

You delete a group together with its hosts. The message starts like one of
these, with the reason after it:

```text
4 hosts were deleted, but the group was not.
```

```text
4 hosts were deleted, but the groups were not.
```

### Cause

FOG deletes the hosts first, and then the group. The hosts were deleted, and
then the database refused to delete the group.

### What to do

- **To finish the delete:** correct the database fault that the message or the
  FOG error log names. Then delete the group again.
- **To get the hosts back:** restore them from
  [[1.6/management/web/config#Recently Deleted|Recently Deleted]].

## A restore says that the database could not be read

### Symptom

You restore an item from Recently Deleted, and FOG shows:

```text
The database could not be read. Nothing was restored.
```

### Cause

Before a restore, FOG reads from the database how the tables are linked. That
read failed.

### What to do

The item is still in Recently Deleted. Read the cause in the FOG error log,
correct it, and restore the item again.

## Older versions

| What happened | What an older version shows |
|---|---|
| The hosts were deleted, but the group was not | `Failed to remove: <group>`, or `An internal error occurred.` It does not say that the hosts are gone. |
| The restore could not read the database | `The recycle bin operation failed.` |
