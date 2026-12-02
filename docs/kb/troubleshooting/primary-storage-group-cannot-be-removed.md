---
title: Primary Storage Group Cannot Be Removed — The Removed Storage Group Comes Back
aliases:
    - Primary storage group cannot be removed
    - Removed storage group comes back
    - Storage group still primary after remove
description: Why removing the primary storage group from an image or a snapin had no effect, what FOG does now, and how to remove it on an earlier version
context_id: primary-storage-group-cannot-be-removed
tags:
    - troubleshooting
    - images
    - snapins
    - storage
---

# Primary Storage Group Cannot Be Removed — The Removed Storage Group Comes Back

>[!info] FOG 1.6 and later
>The fix is in FOG 1.6 dev-branch builds (the Patches channel) after 2026-12-02. It reaches `stable` with the next monthly stable release.

## Symptom

You open the **Storage Groups** tab of an image or a snapin. You remove the
group that is marked **Primary**. FOG says that the change worked. After the
page reloads, the group is still in the list, and it is still primary.

## Cause

The save removed the group. Then it set the primary flag on that group again.
This put the removed group back.

## What happens now

The removal takes effect. After you remove the primary group, no group is
primary until FOG next reads the image or the snapin, for example when you
reload the page or when a replication pass runs. Then the remaining group with
the lowest number becomes primary. This promotion is not new.

If you remove every group, FOG assigns the group with the lowest number in the
system on the next read.

## Workaround for older versions

1. On the **Storage Groups** tab, select another group as primary. Click
   **Update**.
2. Remove the old group. Click **Update**.

## See also

- [[management/web/storage-sync|Storage Sync]] — how the primary group
  controls replication.
