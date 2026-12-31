---
title: Storage Node Cannot Be Renamed Because of "Field is required"
aliases:
    - Field is required on a storage node
    - Cannot rename a storage node
description: Why the General tab of a storage node refuses a change when the Web Root, the Snapin Path or the SSL Path is empty
context_id: storage-node-edit-field-is-required
tags:
    - troubleshooting
    - storage
---

# Storage Node Cannot Be Renamed Because of "Field is required"

>[!info] FOG 1.8 and later
>The fix is on `dev-branch` now, and in stable with the next release.

## Symptom

On the **General** tab of a storage node, you change the name or another field
and click **Update**. FOG does not save. A field that you did not change shows:

```
Field is required
```

The field is **Storage Node Web Root**, **Storage Node Snapin Path** or
**Storage Node SSL Path**. It looks filled, because it shows its example text in
gray.

## Cause

FOG can store a node that has no value for these three fields, for example a
node that you made through the API. The page asked for a value all the same.

## Fix

Update to a FOG version that has the fix. Updating to `dev-branch` is a
supported way to get it now. An empty field of these three then stays empty and
does not stop the save. A field that has a stored value stays required.

## Workaround on earlier versions

Type the real value of the node in each of these fields, then click **Update**.
On a standard installation they are:

| Field | Value |
|---|---|
| **Storage Node Web Root** | `/fog/` |
| **Storage Node Snapin Path** | `/opt/fog/snapins/` |
| **Storage Node SSL Path** | `/opt/fog/pki/client/` |

If the paths of the node are different, use the paths of the node.

## See also

- [Storage Node Management](https://docs.fogproject.org/en/latest/management/web/storage-node/)
