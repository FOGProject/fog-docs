---
title: Group Task Fails With "No hosts are assigned an image"
aliases:
    - No hosts are assigned an image
    - Create Task Fail on a group Wake-Up
    - Group Wake-Up fails when hosts have no image
description: Why a Wake-Up, Inventory or other non-imaging task on a group fails when no host has an image, the fixed-in version, and how to avoid it
context_id: group-task-no-image
tags:
    - troubleshooting
    - groups
    - tasks
    - web-ui
---

# Group Task Fails With "No hosts are assigned an image"

>[!info] Fixed on `dev-branch` (FOGProject/fogproject#2755)
>The fix is on `dev-branch` now, and in stable with the next release.
>FOG 1.7.1 and earlier have the problem.

## Symptom

You start a **Wake-Up**, **Inventory** or other task that does not image a
host. You start it on a group whose hosts have no image. A toast titled
**Create Task Fail** shows this text:

```
No hosts are assigned an image
```

The group page and the group list quick tasks both show it. A scheduled task
shows it too.

## Cause

The group task page required a host with an image for every task type that is
not a deploy. A task that does not image a host needs no image.

## What happens now

The group task page requires a host with an image only for a task that images
a host. Wake-Up, Inventory, and the other tasks that do not image a host run
without an image.

## Update to `dev-branch`

Updating a FOG server to `dev-branch` is a supported update path. After the
update, group tasks that do not image a host run on hosts with no image.

## Workaround for older versions

Update the server to `dev-branch`. Or assign any image to one member host of
the group. Or start the task from each host's own page.
