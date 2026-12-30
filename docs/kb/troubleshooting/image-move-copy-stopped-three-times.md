---
title: Move Image Stops — The Copy Was Stopped Three Times
aliases:
    - Move Image Stops — The Copy Was Stopped Three Times
    - The copy was stopped three times before it ended
description: Why the copy of an image to another storage pool stops three times, and how to let the storage account run it to the end
context_id: image-move-copy-stopped-three-times
tags:
    - troubleshooting
    - images
    - storage
    - 1_9-changes
---

# Move Image Stops — The Copy Was Stopped Three Times

>[!info] Applies to FOG 1.9 and later

## Symptom

You [[1.6/management/web/images#Move an image to another storage pool|move an image to another storage pool]].
The **Move Image** tab shows **Stopped** and this text:

```
The copy was stopped three times before it ended.
```

The image is still in its old pool, and it deploys as before.

## Cause

The storage node copies the files with a program in the background. FOG starts it
over SSH as the storage account, and the SSH session ends at once. Something on
the storage node ended the program before the copy was complete. FOG started it
three times.

- **`KillUserProcesses=yes` in systemd-logind.** The node then ends all programs
  of an account when its last session ends. This stops each copy.
- **The storage node restarted** during each copy.
- **The storage node had too little memory,** and the system ended the program.

## What to do

On the storage node, look for the setting:

```bash
grep -rs KillUserProcesses /etc/systemd/logind.conf /etc/systemd/logind.conf.d /usr/lib/systemd/logind.conf.d
```

A line that starts with `#` is a comment. When a line says
`KillUserProcesses=yes`, leave out the storage account:

1. Find the storage account. It is the **Node Service Account** of the storage
   node in FOG, `fogproject` by default.
2. Make the file `/etc/systemd/logind.conf.d/fog.conf` with these lines. Keep
   `root` in the list. When your server has a `KillExcludeUsers` line already,
   add its names too.

    ```ini
    [Login]
    KillExcludeUsers=root fogproject
    ```

3. Restart the storage node at a time when nothing uses it.
4. Open the image, click the **Move Image** tab, and click **Retry**.

When the setting is not there, look in the system log of the storage node for a
restart, or for a program that the system ended, at the time of the copy.
