---
title: Deploys Wait Behind a Deploy That Waits for the Firmware Window
aliases:
    - There Are Open Slots but There Are Before Me
    - Firmware Window Blocks Other Deploys
description: Why a deploy or a capture waits although the storage node has open slots, when another deploy waits for the firmware window or the firmware limit
context_id: deploys-wait-behind-firmware-window
tags:
    - troubleshooting
    - firmware
    - imaging
    - tasks
---

# Deploys Wait Behind a Deploy That Waits for the Firmware Window

## Symptom

A deploy or a capture does not start, although the storage node has open slots.
The computer shows a message such as:

```
There are open slots, but there are 1 before me on this node
```

Another deploy on the same storage node has the firmware step on, and it waits
for the firmware update window or for the limit of firmware updates at the same
time.

A computer that restarted to apply its firmware can also wait for the next
window, although its firmware step is done.

## Cause

FOG counted the waiting deploy as a computer in line. Each later task on that
storage node waited for it, until the window opened.

## Workaround

Cancel the deploy that waits for the window, and create it again without the
firmware step. You can also open or remove the window. The next check of the
waiting computers, about 30 seconds later, starts them.

## Fixed in

FOG 1.8.1.606 and later releases. A deploy that waits for the window takes no
place in the line. When the window opens, it is in line again with its own start
time. A deploy that already ran its firmware step does not wait for the window
again.
