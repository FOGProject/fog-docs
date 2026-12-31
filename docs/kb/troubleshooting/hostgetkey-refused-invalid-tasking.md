---
title: Host Key Refused — Could not get this host's key
aliases:
    - Could not get this host's key
    - Invalid Tasking hostgetkey
    - Deploy now reboots first after Full Registration
    - Could not read the task settings from the server
description: What to do when FOS cannot get the host key or the task settings, or a Full Registration with deploy image now reboots before it deploys
context_id: hostgetkey-refused-invalid-tasking
tags:
    - troubleshooting
    - imaging
    - registration
    - fos
---

# Host Key Refused — Could not get this host's key

>[!info] FOG 1.6 and later
>This page applies to FOG 1.6. The fault described under "Cause 1" is in FOG 1.6.0 and is fixed in FOG 1.6.1.

## Symptom

You see one of three things.

On a FOS that you boot from USB, FOS prints this message. After it, the task settings are missing:

```
 * Could not get this host's key: ...
```

The server answer to the host-key request is `Invalid Tasking`.

After a Full Registration with **deploy image now** (FOS 1.6.1 or later), the host registers. It then reboots and deploys on the next PXE boot. It does not deploy in the same boot.

After a registration, when the server refuses the key, FOS shows this screen. The `...` line stands for the address of the computer:

```
 * No task starts in this boot. The FOG server answered: Invalid Tasking
 * This is normal when FOG has no task for this computer.
 * If FOG has a task for it, the boot menu starts it at the next network boot.
 * To start a task in the same boot, FOG_HOSTKEY_ALLOWED_SOURCES in the FOG settings must be empty or include the address of this computer.
...
 * This computer restarts now.
```

The screen stays for 10 seconds. The last line says `powers off` in place of `restarts` when the computer powers off.

This screen is normal for a quick registration without a deploy. If you asked for a deploy, see [[#Cause 2: the reboot is by design|Cause 2]].

## Cause 1: the server refuses the key request (FOG 1.6.0)

`status/hostgetkey.php` did not declare itself as a machine request. Site scope then hid the host's task from the lookup. Every host-key request got the answer "Invalid Tasking", even for a host with a queued task. FOS got no host key, so it could not read the task settings.

FOG 1.6.1 fixes this.

## Cause 2: the reboot is by design

If the host-key request works, the reboot after Full Registration can still happen. These two reasons are by design:

- **FOG_HOSTKEY_ALLOWED_SOURCES is set, and the imaging network is not in it.** `hostgetkey.php` refuses a caller outside the listed networks. FOS then falls back to a reboot.
- **A plugin changes the kernel, the init, or the kernel arguments for this host.** FOS must boot again to use them. The server checks what the plugin changes for this host. It answers "reboot first" only when a file name, `loglevel`, the ramdisk size, or the keymap changes.

>[!info] The Location plugin no longer forces a reboot
>On FOG 1.6.1, any active plugin that hooks the boot settings makes every host reboot first. The Location plugin is the usual one. FOG 1.7.0 fixes this. A Location storage node is chosen while FOS runs, so it needs no reboot. The Location TFTP option serves the same kernel and init from another server, so it needs no reboot either.

## What to do

On FOG 1.6.0, pick one:

- Upgrade to FOG 1.6.1.
- Add this line before the `require` in `status/hostgetkey.php`:

```php
define('FOG_MACHINE_REQUEST', true);
```

On FOG 1.6.1 or later, if the host still reboots first:

1.  In the web UI, open **FOG Configuration → FOG Settings**, and find **FOG_HOSTKEY_ALLOWED_SOURCES** in the **Security** section.
2.  If the setting has a value, add the imaging network to it. Use a comma-separated list of CIDR ranges or single addresses, for example `10.0.0.0/8,192.168.5.20`.
3.  Save, and register a host again with **deploy image now** to check.

On FOG 1.6.1 with the Location plugin active, the reboot is expected. To deploy in the same boot, update to FOG 1.7.0.

If a plugin changes the kernel, the init, or the kernel arguments for the host, the reboot is expected. No setting turns it off.

## Could not read the task settings from the server

On a PXE task boot, a newer FOS prints one of these lines before the task starts:

```
 * Task settings read from the server
 * Could not read the task settings from the server; using the boot settings
```

FOS reads the task settings from `service/hostinfo.php` when the server asks it to. The server asks in FOG 1.7.0 and later. An older FOS or an older server does not print either line.

The second line is not an error. FOS runs the task on the settings from the kernel command line, as every earlier version did. The usual cause is **FOG_HOSTKEY_ALLOWED_SOURCES**: it has a value, and the imaging network is not in it. Then `status/hostgetkey.php` refuses the host key. To fix it, add the imaging network to the setting, as in step 2 above.

On FOG 1.6.1, a host can also stay at "Host token is currently in use". This happens when a host gets a token and does not use it, for example because it lost power during the task. The token then stays locked until the task ends or someone cancels it. In FOG 1.7.0 and later, a token works once and for 2 minutes, and a lock older than that clears on the next request.

A future FOG release will stop sending the task settings on the kernel command line. On that release, this failure stops the task. Fix the setting now, so the change does not stop your tasks later.

## See also

- [[kb/how-tos/post-download-scripts#Domain join password and product key|Domain join password and product key]]
