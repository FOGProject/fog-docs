---
title: Concurrent Edits Silently Lost
aliases:
    - Concurrent Edits Silently Lost
    - A change I saved is gone
    - Two admins edit the same host and one change disappears
    - A group, image or host link added by another admin is removed
description: Two people change different fields of the same host, group or image, or add links to it, and one change is silently lost
context_id: concurrent-edits-lost
tags:
    - 1_6-changes
    - troubleshooting
    - web-ui
    - api
    - hosts
---

# Concurrent Edits Silently Lost

>[!info] Applies to FOG 1.6

## Symptom

Two writers change the same host, group, image, or other item at the same
time. They change different fields. After both save, one change is gone. FOG
shows no error.

Example: one admin changes the **Description** of a host. A second admin
changes the **Name** of the same host at the same time. After both save, the
host has the new name and the old description, or the reverse.

The same loss happens in these cases:

- An API client sends `PUT` for one field while another client sends `PUT` for
  a second field of the same item.
- A FOG service (for example the task progress update) saves a task while an
  admin changes another field of that task.
- One admin adds hosts to a group or an image, and a second admin saves the
  same group or image with an older member list. The hosts that the first admin
  added are removed.

## Cause

FOG read the whole item when the page or request started. On save, FOG wrote
every field back from that copy. A field that another writer changed in the
meantime was written back with its old value.

Association lists had the same fault. FOG made the link table equal to the
whole list that the writer held. A link that another writer added after the
read was not in that list, so FOG removed it.

## Fixed in

The fix is on `dev-branch` now. It reaches `stable` with the next release.

- A save of an existing item writes only the fields that the writer changed
  and that differ from the stored value.
- A save with no changes writes nothing. It adds no History entry and no audit
  entry.
- An association save adds the links that the writer added and removes the links
  that the writer removed. It keeps a link that another writer added. It does
  not restore a link that another writer removed.

If two writers change the **same** field at the same time, the last save still
wins. If a page shows an old value and the admin saves that old value after
another admin changed the field, FOG writes the old value. The fix does not
catch this case.

## Workaround

On a version without the fix, avoid editing the same item at the same time.
Reload the item before you edit it. Check the item after you save it.
