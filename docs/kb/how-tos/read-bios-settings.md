---
title: Read the BIOS settings of a computer from FOS
aliases:
    - Read the BIOS settings of a computer from FOS
    - BIOS settings from FOS
    - fog.biossettings
description: List the BIOS settings and the BIOS password state of a Lenovo, Dell or HP computer from a FOG debug task, with no vendor tool
context_id: read-bios-settings
tags:
    - how-to
    - bios
    - firmware
    - lenovo
    - dell
    - hp
---

# Read the BIOS settings of a computer from FOS

FOS can list the BIOS settings of many Lenovo Think, Dell and HP business
computers. It needs no vendor tool and no Windows. The Linux kernel in FOS
reads the settings from the BIOS. Dell computers need the 64-bit kernel, which is the
default for them.

>[!info] Early testing
>This is the first part of BIOS management in FOG
>([fogproject#3137](https://github.com/FOGProject/fogproject/issues/3137)).
>It only reads. FOG has no task or web page for BIOS settings yet. It needs the
>**Latest** kernel and init from **FOG Configuration → Kernel Update** and
>**Initrd Update**. An older FOS does not have the command.

## List the settings

- Create a **debug** task for the host, and boot the computer into it.
- At the prompt, run:

```bash
fog.biossettings
```

The output names the model, the BIOS version, which BIOS passwords are set, and
each setting with its value and its choices:

```text
Passwords:
  Admin (bios-admin): set

Settings: 3
  WakeOnLAN = Enable  [Disable, Enable]
```

`fog.biossettings --json` prints the same list as JSON. Both forms save it to
`/tmp/fog.biossettings.json`, which is gone after a reboot.

FOS hides serial numbers, UUIDs, asset tags and owner names by the name of the
setting. Read the list before you post it anywhere.

## "No BIOS settings interface was found on this computer"

The BIOS does not offer its settings to the operating system. This is normal on
a virtual machine, on consumer models, and on other brands.

## BIOS passwords

FOG does not set, change or store BIOS passwords. On Lenovo, software can set
the **first** Supervisor Password only while the computer is in System
Deployment Boot Mode. The ThinkCentre M series has that mode. Most ThinkCentre
Neo models do not, so set the first password by hand in the BIOS setup.
