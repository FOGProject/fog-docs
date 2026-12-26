---
title: A WIM Task Needs a Registered Host
aliases:
    - A WIM task needs a registered host.
description: Why FOG refuses a WIM task or boot menu deploy for a computer that is not a registered host
context_id: wim-needs-registered-host
tags:
    - troubleshooting
    - images
    - windows
    - hosts
---

# A WIM Task Needs a Registered Host

## Symptom

FOG refuses a task for a WIM image. The message is:

```
A WIM task needs a registered host.
```

The message shows when you create the task. The API answers with HTTP 400 and
the same text. The boot menu also shows it for **Deploy by Hardware Model**.

This message is in FOG 1.9 and later.

## Cause

A WIM task needs a registered host. The one exception is a deploy from the boot
menu to an unregistered or pending computer, with a login or a boot PIN.

Such a computer still cannot do these:

- Capture a WIM image.
- Join a multicast of a WIM image.
- Run a debug deploy of a WIM image.
- Deploy a WIM image by hardware model.

## Fix

To deploy without a registration, start the deploy from the boot menu of the
main FOG server, with a login or a boot PIN.

For the other cases:

- Register the host, and approve it if it is pending.
- For a capture, assign the WIM image to the host and start a **Capture** task
  from the host page.
- A WIM image cannot use multicast. Start a **Deploy** task from the host page.

## A kernel argument stops the deploy

The boot menu refuses a deploy to an unregistered or pending computer with this
message:

```
A WIM deploy to an unregistered computer cannot use the kernel argument fdrive. Register the computer, or remove the argument.
```

The message can name `fdrive`, `diskselect`, `isdebug` or `mode`.

### Cause

One of these arguments is set: `fdrive=`, `diskselect=`, `isdebug=yes`,
`mode=debug` or `mode=onlydebug`. It can come from `FOG_KERNEL_ARGS`, from the
kernel arguments of the **Deploy** task type, from those of a pending host or
from a boot menu item. A WIM deploy to an unregistered computer cannot follow
it, so FOG refuses the deploy before it makes a task.

There is one exception. When a boot menu item adds `mode=debug`, the boot menu
shows `WIM images support only deploy and capture tasks.` instead. Remove the
argument from the item.

### Fix

Do one of these:

- Register the computer.
- Remove the argument.

## Other refusals for an unregistered computer

- The deploy must start from the main FOG server. If not, the boot menu shows
  `A WIM deploy to an unregistered computer must start from the main FOG server.`
- A `FOG_NONREG_DEVICE` that holds a Linux path stops a WIM deploy. Empty the setting.

See [[tasks#Tasks for a WIM image|Tasks for a WIM image]].
