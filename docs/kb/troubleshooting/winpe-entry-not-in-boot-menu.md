---
title: The WinPE Entry Does Not Show in the Boot Menu
aliases:
    - WinPE menu entry missing
    - WinPE entry hidden
description: Why an iPXE menu entry that uses WinPE media is not in the boot menu, and what to check
context_id: winpe-entry-not-in-boot-menu
tags:
    - troubleshooting
    - boot-menu
    - windows
---

# The WinPE Entry Does Not Show in the Boot Menu

>[!info] Applies to FOG 1.8 and later

## Symptom

You made an iPXE menu entry with a **WinPE media** choice. A client boots to the
FOG menu, and the entry is not there. FOG shows no error.

## Cause

FOG hides a WinPE entry when it cannot boot. There are two reasons that FOG
checks:

- The media is **Incomplete**. A file is missing, or a replace of a file is in
  progress or failed.
- The client is ARM (arm64). `wimboot` is an x86 program.
- The client is 32-bit UEFI. The shipped `wimboot` runs on BIOS and on 64-bit
  UEFI only.

Also check the usual reasons that any entry is hidden: who sees the entry (all
hosts, registered hosts or unregistered hosts), a limit to a network, and the
entry's submenu.

In FOG 1.9 and later, FOG makes the entry for each set by itself, in
**Imaging → WinPE** on the boot menu. When no set can boot on the client, the
whole **WinPE** submenu is hidden.

## Fix

1. Open **WinPE Boot Media**. The **Status** of the set must be **Ready**. If it
   shows **Incomplete: upload all three files**, open the set and upload the
   missing file or files.
2. Open **iPXE Menu** and check the entry's **WinPE media** select. It must
   name the set, as `Name (Ready)`.
3. Check who sees the entry and the network limit on the same page.
4. Boot an x86 client. An ARM client never shows the entry.

If the entry is in the menu but the client does not load the files, see
[[winpe-media|WinPE Boot Media]] and check that the client can reach the boot
URL of the server.
