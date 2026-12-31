---
title: The Task Does Not Start - The Host Has No MAC Address That FOG Can Use
aliases:
    - The task does not start
description: The boot screen says that a task does not start because of the MAC address of the host. What each message means and what to do
context_id: task-does-not-start-mac
tags:
    - troubleshooting
    - pxe
    - tasks
    - kb
---

# The Task Does Not Start - The Host Has No MAC Address That FOG Can Use

>[!info] New on dev-branch
>The messages are on `dev-branch`. They are in stable with the next release. Before, the
>computer started FOS, and a shared network adapter could give it the image of another host.

## Symptom

A host has a task. The computer starts from the network, and the screen shows one of these
messages. Then the boot menu comes. The task stays in the queue.

| Message | What to do |
|---|---|
| `The task does not start: this host has no MAC address that FOG can use. Add one to the host in FOG.` | Open the host, tab **MAC Addresses**, and add the address of its network card. |
| `The task does not start: the MAC address of this host waits for approval. Approve it in FOG.` | Approve the pending address of the host. |
| `The task does not start: the MAC address of this host is ignored for imaging. Turn off Ignore Imaging for it in FOG, or add another one.` | Turn off **Ignore Imaging** for the address, or add another address. |
| `The task does not start: the FOG server could not read its database. This computer tries again at its next network boot.` | Look in the error log of the FOG server, and start the computer again. |

Then start the computer again.

## Cause

FOG can find a host by its hardware, also when the host has no MAC address. See
[[host-identity|Host Identity]]. But FOS asks for its task with a MAC address. If the host has
none, FOS would ask with the address of the network adapter. That adapter can belong to another
host, for example a dock that several people use.

FOG uses the primary address of the host. If the host has none that FOG can use, it uses an
approved additional one.

A memory test still starts, because it needs no MAC address.

## FOS says that this task does not run

FOS checks that the task is for this computer before it changes a disk. If it cannot confirm
that, it shows `This task does not run, and nothing was changed on this computer.` and one of
these reasons. The task stays in the queue.

| Message | What to do |
|---|---|
| `The kernel line has no hostname= of the FOG server.` | Give the host a primary MAC address in FOG. |
| `The kernel line has more than one hostname=.` | Remove `hostname=` from the kernel arguments of the host and from `FOG_KERNEL_ARGS` in the FOG Settings. |
| `No network card of this computer has a MAC address of the host ...` | Give the host a primary MAC address in FOG. |
| `FOG has another task for the host ... now.` | Start the computer again. The boot menu starts the new task. |
| `The FOG server gave no task settings for the host ...` | Check the task and the MAC addresses of the host in FOG. |
| `The FOG server did not answer.` | Check the network and the FOG server. FOS tries for some minutes first. |

Then start the computer from the network again.

If you add `mac=` to the kernel arguments yourself, it no longer changes which host the task is
for. When a message tells you to remove `mac=`, remove it from the kernel arguments of the host
and from `FOG_KERNEL_ARGS`.

These messages come with the FOS release after 31 December 2026.

## WinPE stops before it changes the disk

This part is for WIM images in FOG 1.9. The boot menu tells WinPE which host and which task it
is for.

| Message | What to do |
|---|---|
| `The FOG server did not say which host this task is for, so no task was started and the disk was not changed.` | Start the computer from the network again. This can occur when the FOG server gets an update during the start. |
| `The server did not confirm the task that this computer started with; the disk was not changed.` | The task was replaced. Start the computer from the network again. |
| `This task is no longer active; nothing was written to a disk.` | The task was canceled. Create a new one if you need it. |

When the FOG Agent started WinPE from the local disk, you do nothing. The computer
returns to Windows, and the agent tries the network boot once.

## After a registration

A computer that registers and gets its image in the same boot follows the same rule. When FOG
cannot name the new host by a MAC address, the computer restarts and shows the reason. Check the
MAC addresses and the serial number of the host in FOG. For this you need the server and FOS from
the same release.
