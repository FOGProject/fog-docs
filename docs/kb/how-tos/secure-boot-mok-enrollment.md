---
title: Secure Boot - MOK enrollment (Routes A and B)
aliases:
    - Secure Boot - MOK enrollment
    - 1.6/kb/how-tos/secure-boot-mok-enrollment
    - secure-boot-mok-enrollment-versions
description: Enroll FOG's Secure Boot certificate on a client via MokManager, from a live USB or straight from the FOG boot menu
context_id: secure-boot-mok-enrollment
tags:
    - how-to
    - secure-boot
    - uefi
    - advanced
    - pki
---

>[!info] Most of this page also applies to FOG 1.5
>Routes A and B below work identically on 1.5 — the Secure Boot config page,
>the enrollment kit and the boot menu entry are all present there too. Only
>the Setup Mode alternative referenced below is 1.6-only. See the
>[1.5 version](https://docs.fogproject.org/en/1.5/kb/how-tos/secure-boot-mok-enrollment/) of this page.

# Secure Boot: MOK enrollment

This page covers the two MOK (Machine Owner Key) enrollment routes — both
end with a human confirming the certificate at the console, which is the
security property, not a limitation. If your firmware can be put into
**Setup Mode**, there's a third route that skips the console entirely — see
[[secure-boot-setup-mode-enrollment|Setup Mode enrollment]] (FOG 1.6). For
the concepts behind any of this (why signing is needed, the CA/leaf split,
what "MOK" actually refers to), start at
[[kb/how-tos/secure-boot-signing|Secure Boot signing]].

Repeat per machine. **You do not need to turn Secure Boot off to do this**,
and you should not: both routes below work with it left on.

The FOG web UI has a Secure Boot page at **Imaging → Boot → Secure Boot** (**FOG Configuration → Secure Boot** in FOG 1.8.0 and earlier). It shows the state of the server and the steps first. The background is in closed sections below.

The **This server** card shows:

- whether the server signs its FOS kernels, and whether automatic enrollment is ready
- your certificate's fingerprint, SHA-256 and SHA-1, each with a **Copy** button (see [[kb/reference/pki-glossary#fingerprint-aka-thumbprint|fingerprint]]). The USB script shows the SHA-256. The blue MOK Manager screen shows the SHA-1 under **View key**.
- **Downloads:** the enrollment kit

| File | What it is |
| --- | --- |
| `MOK.der` | your public certificate — this is the thing being enrolled |
| `fog-enroll-mok.sh` | the USB script |
| `fog-enroll-mok.desktop` | starts the script |

The **Enroll a computer** card gives the steps, under one of two headings:

- **The computer is in Setup Mode** — this is [[secure-boot-setup-mode-enrollment|Setup Mode enrollment]] (Route C). These steps show only when automatic enrollment is ready.
- **The computer is not in Setup Mode** — this is MOK enrollment, the subject of this page. Someone must be at the computer.

>[!warning] Set the DHCP boot file to the shim first
>It must be `secureboot/snponly-shimx64.efi` before you start a computer from
>the network, also when Secure Boot is off. When FOG runs your DHCP server, FOG
>sets the file. Without the shim, the blue MOK Manager
>screen does not open after the **Enroll Secure Boot** task. `snponly.efi` in
>the TFTP root is signed only by this server, so a computer that does not have
>this server's certificate in `db` refuses it with Secure Boot on. A MOK is not
>enough. See [[kb/reference/secure-boot-trust-stores|The two trust stores]].
>For arm64, and for HTTPS netboot with a private CA, see **DHCP boot files for
>Secure Boot** on the Secure Boot page.

>[!note] Secure Boot is already on, and the computer does not trust this server?
>The **Enroll Secure Boot** task cannot run there, because the computer does not
>start FOS. Use the boot menu (Route B) or a USB stick (Route A). For HTTPS
>netboot with a private CA, only the USB stick works, and only when this server
>has the folder `secureboot-local/`.

Leave that page open on another screen — you are going to compare the
fingerprint against it. If it is not the same, do not confirm the key.

## Route A — a stock Ubuntu or Debian live USB

This is the reliable route. A stock live image already boots with Secure Boot
**on**, using the distribution's own signed shim, GRUB and kernel, so there is
nothing to sign and no firmware setting to change.

1. Write a normal Ubuntu or Debian live image to a USB stick, however you
   usually do it. **Do not remaster it** — the point is that stock media
   already solves the Secure Boot problem.
2. Copy all three kit files onto the stick, next to each other.
3. Boot the client from it, with Secure Boot still on.
4. Open the stick in the file manager and run `fog-enroll-mok.desktop`.

The script prints the certificate's fingerprint and asks you to confirm it
matches the web page before it does anything. Then it asks for a one-time
password, twice — that password only exists to prove, after the reboot, that
the person at the keyboard is the person who ran the script. It is not stored
and does not need to be strong. Use the same one across a batch of machines and
your life is easier.

Reboot. The machine stops in a blue **MOK Manager** screen instead of booting:

1. `Enroll MOK`
2. `View key 0` — check the CN is yours before continuing
3. `Continue`
4. `Yes`
5. Enter the password you just chose
6. `Reboot`

Confirm afterward:

```bash
mokutil --list-enrolled | grep -A2 "FOG"
```

## Route B — from the FOG boot menu, no operating system and no USB stick

MokManager can read a certificate straight off a FAT filesystem, so a Linux
session is not required at all. The boot menu carries an **Enroll Secure Boot
Key (MOK attended setup)** entry (under **Secure Boot Enrollment** in FOG
1.8.1.30 and later) that takes you straight there — and the boot menu fetches
`MOK.der` into iPXE's memory before chaining to MokManager, the same way a
normal netboot already puts the FOS kernel and initrd there. MokManager's own
file browser walks that same in-memory image list, so the certificate shows up
in `Enroll key from disk` without you carrying anything to the machine.
**Confirmed on physical hardware.**

>[!info] The entry appears on its own
>It needs no configuration and shows for registered and unregistered hosts
>alike, because a machine that needs its MOK enrolled has usually never been
>registered. Like any menu entry it can be edited or removed under
>**FOG Configuration → PXE Boot Menu**.

>[!warning] Why the menu item exists, rather than "just PXE-boot the shim"
>**A plain PXE boot through the shim never shows MokManager.** Shim only hands
>control to MokManager when a *pending* MOK enrollment request already exists —
>normally staged by `mokutil --import`, which is what Route A does. With
>nothing staged, the shim boots straight through to `snponly.efi` and the blue
>MokManager screen never appears, however long you wait.
>
>The menu item chains directly to `secureboot/mmx64.efi`, deliberately
>bypassing that gate, which is what makes `Enroll key from disk` reachable
>with nothing pre-staged.
>
>Nor can you point DHCP straight at `mmx64.efi` to get the same effect. It is
>signed by iPXE, not Microsoft, so the firmware — which checks the first binary
>against `db` alone (see
>[[kb/how-tos/secure-boot-signing#the-chain-you-are-building|the chain]]) — will refuse to
>launch it. It boots here only because iPXE loads it
>*through shim's verification protocol*, and shim trusts iPXE's certificate.

You do **not** need Secure Boot currently enabled to do this, either — tested
on physical hardware with Secure Boot off, enrolled, then switched back on
afterward, with no difference in behavior either way. MokManager's enrollment
does not depend on the firmware currently enforcing anything, only on shim
having loaded it. That means you can stage enrollment across a fleet before
ever flipping Secure Boot on: run this while it is still off, and every
machine already trusts your key by the time enforcement begins.
Or you can leave secure boot on for a new machine, enroll it then register it
and you're off without needing to touch secure boot settings.

1. PXE-boot the client as normal — Secure Boot on or off, it makes no
   difference to this step.
2. Choose **Enroll Secure Boot Key (MOK attended setup)** from the boot menu
   (under **Secure Boot Enrollment** in FOG 1.8.1.30 and later). FOG fetches
   `MOK.der` into memory, then hands off to MokManager. To start from a task
   instead, see the tip below.
3. `Enroll key from disk`.
4. Pick `MOK.der` from the list — it is already there.
   >[!warning] If it is not listed
   >Not every firmware/MokManager combination is confirmed to expose a plain
   >`imgfetch`ed file the same way it exposes a kernel/initrd. Fall back to a
   >FAT-formatted USB stick with `MOK.der` on it (from the enrollment kit) —
   >it will appear in the same browser, the same way Route A's stick does.
5. `Continue` → `Yes`. Check the CN is yours, **and compare the fingerprint
   MokManager shows against the FOG Secure Boot page before confirming** —
   automatic delivery removes the "you personally carried this file"
   assurance Route A's USB stick still gives you, so this comparison matters
   more here, not less.
6. `Reboot`. No stick to remove.

>[!warning] MokManager times out on its own — twice
>Neither timer is something FOG controls or can change:
>
>- If you do not press a key within roughly **10 seconds** of the screen
>  appearing, MokManager gives up waiting and continues booting normally —
>  silently skipping enrollment. Be at the console before you select the
>  menu item or schedule the task, not after.
>- Once you are inside the tool, an **idle timeout of a couple of minutes**
>  reboots the machine if you stop responding partway through. Finish the
>  walkthrough once you start it; do not step away mid-enrollment.

>[!note] Why the fingerprint isn't checked automatically
>iPXE could in principle hash the file it just fetched and compare it
>against a value the same server also serves — but that value would travel
>over the exact same unauthenticated network path as the file itself, so
>anyone able to substitute one can substitute the other just as easily. The
>fingerprint on the FOG Secure Boot page is the actual check: you read it on
>a separate, already-trusted screen before confirming in MokManager. That
>manual comparison is the security boundary here, not something iPXE can do
>for you.

The client now trusts your key and will boot the signed FOS kernel on its
next PXE boot. From the boot menu there is no one-time password step, because
you are already standing at the machine when the enrollment happens.

>[!tip] Push it as a task instead of hunting for the menu item
>Schedule the task **Enroll Secure Boot** for the host or the group. The
>computer starts FOS, which makes the enrollment request and shows a one-time
>password. Write it down and let the computer start from the network again.
>When the blue MOK Manager screen opens, press a key at once and choose
>`Enroll MOK`. (`Enroll key from disk` and `MOK.der` are for the boot menu
>route instead.) Open `View key` and compare the fingerprint. Choose `Continue` and
>`Yes`, enter the password if the screen asks for it, and restart. Someone
>still has to be at the console.
>
>If the screen closes with no key pressed, the request is gone and you must
>make it again.

>[!tip] Which route to reach for
>If the firmware can be put into Setup Mode,
>**[[secure-boot-setup-mode-enrollment|Setup Mode enrollment]] is the one that
>scales** — it is the only route that does
>not end with a human pressing keys on every machine. Where it is not
>available, Route B has far fewer moving parts and, since the network-delivery
>change above, needs neither a live image nor a USB stick — try it first if
>you are standing at the machine anyway. Route A is the fallback: `Enroll key
>from disk` is reported to hang on some firmware, and a stock live USB
>sidesteps that entirely by using the distribution's own shim. If you need to
>enroll before a machine can reach the FOG server at all, Route A also works
>with nothing but a USB stick.

>[!note] arm64 clients
>The menu entry serves the matching MokManager automatically — `mmx64.efi` for
>x86-64 and `arm64-efi/mmaa64.efi` for arm64 — based on the architecture the
>client reported at boot. There is nothing to select.

>[!danger] If MokManager does not appear
>Confirm you picked **`Enroll Secure Boot Key (MOK attended setup)`** and not an ordinary boot
>entry. Booting through the shim normally will not show MokManager: that
>needs a *pending* MOK request staged first, and this route does not stage
>one. Secure Boot being on or off is not the cause either way — this route
>chains to MokManager directly and has been confirmed working with it in
>both states. If the screen appeared and was gone by the time you looked,
>you likely missed MokManager's own ~10-second startup timeout — see the
>warning above — rather than anything being misconfigured.

## What a MOK does not cover

A MOK is **shim's** trust store, and only shim reads it. Two consequences worth
knowing before you plan a fleet around this:

- **Firmware never reads MokList.** So a FOG-signed binary that the *firmware*
  launches directly — booting `fog-ipxe\fogipxe.efi` off an ESP, with no shim in
  the chain — is refused no matter how many MOKs are enrolled. Measured on
  physical hardware, VMware and KVM. That case needs the certificate in `db`
  instead; see [[local-esp-boot|Local ESP boot]].
- **shim only launches MokManager when a MOK request is already pending.** A first
  boot with nothing enrolled does not offer to enrol — it simply fails to load the
  next stage. Enrolment has to be staged first, which is what the routes above do.

## Withdrawing a key from one machine

To remove trust for a certificate from a single machine, without touching the
server at all:

```bash
mokutil --delete MOK.der
```

then reboot and confirm in MokManager, exactly as for enrollment.

## Verified

These steps have been run end to end with Secure Boot enforcing, through to a
completed deploy — **confirmed on physical hardware**:

```
firmware (Secure Boot on, Microsoft certificates in db)
  └─ secureboot/snponly-shimx64.efi
      └─ secureboot/snponly.efi        ← shim rewrote its own filename to find it
          └─ secureboot/autoexec.ipxe → default.ipxe → boot.php
              └─ bzImage (leaf-signed)  ← LoadImage() consulted MokList, chained to the CA, accepted it
                  └─ FOS → partclone → 42 GB deployed, Task Complete
```

Worth stating because a reader might reasonably fear the opposite: **no `shim`
command in the boot script and no `ShimRetainProtocol` handling were needed.**
Shim installs itself as the authority that later `LoadImage()` calls consult,
and that survives into iPXE on its own — so when iPXE loads the kernel, the
check goes against MokList rather than falling back to the firmware's `db`.
That assumption is what the whole MOK approach rests on, and it holds.

The signed binaries FOG stages are byte-for-byte the ones used in that run.

**Route B has since been run end to end as well**, on a client whose firmware
trusted nothing but the Microsoft certificates — no MOK enrolled at all, which
is the state a machine is in before it has ever met your FOG server. This run
also confirmed the network-delivery mechanism above, **on physical hardware**:

```
PXE boot → FOG menu → Enroll Secure Boot Key (MOK attended setup)
  └─ imgfetch MOK.der over the network into iPXE's memory
      └─ secureboot/mmx64.efi          ← chained through shim, not the firmware
          └─ Enroll key from disk → MOK.der already listed → reboot
              └─ PXE boot again → bzImage now accepted → FOS
```

The detail worth knowing is that MokManager is loaded *through shim*, not by
the firmware. `mmx64.efi` carries iPXE's signature, not Microsoft's, so the
firmware would refuse to launch it directly — but shim's verification protocol
is what the load actually goes through, and shim trusts it. This is the same
mechanism that lets a MOK-signed kernel boot, so if one works the other does.

The same client also confirmed that enrollment does not require Secure Boot to
be currently enabled: enrolling with it off, then switching Secure Boot back
on afterward, produced no difference in behavior from enrolling with it left
on throughout.

## See also

- [[kb/reference/secure-boot-trust-stores|The two trust stores]] — `db` vs `MokList`, and which one your boot path consults
- [[kb/how-tos/secure-boot-signing|Secure Boot signing]] — start here for the concepts
- [[secure-boot-setup-mode-enrollment|Setup Mode enrollment]] — the unattended, FOG 1.6-only alternative
- [[kb/reference/secure-boot-technical-details|Secure Boot technical details]]
- [[kb/reference/pki-zones|FOG's Certificate Zones]]
- [[kb/reference/pki-glossary|PKI & Secure Boot Glossary]]
