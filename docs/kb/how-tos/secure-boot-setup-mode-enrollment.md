---
title: Secure Boot - Setup Mode enrollment (Route C)
aliases:
    - Secure Boot - Setup Mode enrollment
    - Setup Mode enrollment
description: Enroll FOG's Secure Boot certificate unattended by writing directly into UEFI db/KEK/PK, with nobody at the console
context_id: secure-boot-setup-mode-enrollment
tags:
    - how-to
    - secure-boot
    - uefi
    - advanced
    - pki
    - 1_6-changes
---

# Secure Boot: Setup Mode enrollment

>[!info] FOG 1.6
>This page is a FOG 1.6 addition. On earlier releases, use
>[MOK enrollment](https://docs.fogproject.org/en/latest/kb/how-tos/secure-boot-mok-enrollment/) instead — it needs a human at
>the console, but works everywhere.

>[!tip] Your firmware probably calls it "Custom"
>**Setup Mode** is the UEFI specification's term — it is the `SetupMode`
>variable. Dell, HP, Lenovo and AMI firmware menus almost all label it
>**Custom** or **Custom mode** instead, so searching your own firmware for
>"Setup Mode" tends to find nothing. Look for "Custom mode". If the firmware can
>remove only the platform key (`PK`), for example with "Reset to Setup Mode",
>use that. "Erase all Secure Boot settings" or "Clear Secure Boot keys" also
>deletes the keys of the maker, and FOG cannot bring them back.

Many firmwares support **Setup Mode** — a state that lets you write
certificates directly into UEFI's own trust database (`PK`, `KEK`, `db`),
bypassing shim and MokManager entirely. This is Route C:
[Routes A and B](https://docs.fogproject.org/en/latest/kb/how-tos/secure-boot-mok-enrollment/) both end at a human pressing
keys, because MOK enrollment is
*designed* to require one. Route C sidesteps that by not using MOK at all: if
the platform is in Setup Mode, the running OS can write the real Secure Boot
databases directly, and FOS does it unattended.

>[!warning] Route C replaces `PK`. It keeps the maker's `db` and `KEK` entries.
>
>- `PK` becomes this FOG server's PK. A machine holds exactly one.
>- `KEK` becomes Microsoft's KEK CAs plus this server's KEK, plus each entry the
>  machine already had. The maker's own signed key updates still work.
>- `db` becomes Microsoft's db CAs (2011 and 2023) plus FOG's certificate, plus
>  each entry the machine already had. An example is the certificate for a
>  maker's recovery tool.
>- `dbx` is not touched.
>
>FOS can keep only what is in `db` and `KEK` when the task runs. A firmware option
>such as "Clear Secure Boot keys" empties them first. Use an option that removes
>only the `PK`, such as "Reset to Setup Mode", when the firmware has one.
>
>FOS does not keep a certificate that a FOG server enrolled before.
>
>If FOS cannot read the old entries, or the firmware does not accept the longer
>lists, FOS enrolls without them and
>[[secure-boot-enroll-maker-keys-not-kept|shows a warning]].
>
>To keep the maker's `PK` too, add FOG's certificate to `db` from the firmware
>menu instead.

For the concepts behind any of this (why signing is needed, the CA/leaf
split), start at [Secure Boot signing](https://docs.fogproject.org/en/latest/kb/how-tos/secure-boot-signing/).

## Running it

On the Secure Boot page (**Imaging → Boot → Secure Boot**, or **FOG Configuration → Secure Boot** in FOG 1.8.0 and earlier), check the **This server** card: automatic enrollment must be ready. If it is not, the **More information** card has a section **Why automatic enrollment is not ready**.

The steps are in the **Enroll a computer** card, under **The computer is in Setup Mode**. Nobody has to confirm anything at the computer. You need no USB stick and no password, and no blue screen opens.

1. If the disk uses BitLocker, save the recovery key first. New Secure Boot keys
   can start BitLocker recovery.
2. Open the firmware of the computer and put it in Setup Mode. Most firmware
   calls this "Custom mode". Remove only the platform key if the firmware can
   (see the tip above).
3. Schedule the task **Enroll Secure Boot** for the host or the group.
4. The computer starts FOS, enrolls the keys and finishes. Secure Boot can turn
   on at the next start. If it does not, turn it on in the firmware.

>[!warning] Secure Boot off is not Setup Mode
>A computer with Secure Boot off still has its platform key and refuses the new
>keys. The task then only makes a request, and someone must confirm it at the
>computer. That is the other heading on the page, **The computer is not in Setup
>Mode**: see [MOK enrollment](https://docs.fogproject.org/en/latest/kb/how-tos/secure-boot-mok-enrollment/).

FOS reads the firmware state at boot and decides by itself, so scheduling the
task against a mixed fleet is safe. The computers that are not in Setup Mode
still need someone at the console.

What it writes, in this order and no other:

| Variable | Contents |
| --- | --- |
| `db` | Microsoft's five published CAs **plus** your `CN=FOG Project Secure Boot Signing` certificate, plus the entries the machine already had |
| `KEK` | Microsoft's two KEK CAs plus this server's Key Exchange Key, plus the entries the machine already had |
| `PK` | this server's Platform Key, alone |

The order is load-bearing. Writing `PK` is what takes the platform *out* of
Setup Mode, and every write after it must carry a signature the firmware
checks — so `PK` goes last. FOS also fetches all three blobs before writing any
of them, so a web server hiccup cannot leave a machine half-enrolled, and it
aborts on the first failure rather than pressing on to the write that closes the
door. A run that fails partway leaves the platform still in Setup Mode, still
booting anything, exactly as it was found.

`db.auth` embeds the **Secure Boot CA** — the intermediate, not the signing
leaf — alongside Microsoft's own certificates, which is what keeps leaf
rotation safe for Setup-Mode-enrolled clients too, the same as MOK
enrollment. See [Secure Boot](https://docs.fogproject.org/en/latest/kb/reference/pki-zones/#secure-boot) for why that split
matters.

Success is confirmed by `SetupMode` flipping 1 → 0 — the firmware accepting the
`PK`. Note that `SecureBoot` stays 0 until the next boot regardless, because the
firmware computes it during POST.

>[!warning] Microsoft's certificates are in that `db` on purpose
>It is tempting to read "your own trusted `db`" as "only your certificate".
>Removing Microsoft's CAs breaks Windows — and it breaks FOG, because the shim
>at the head of your own boot chain is Microsoft-signed. A `db` without them is
>a machine that no longer PXE boots.

>[!note] What still needs a human
>*Getting into* Setup Mode means clearing the `PK` at the firmware screen. That
>is not reachable from a running OS by design. So Route C trades "a visit with a
>live USB, or keypresses at MokManager" for "a firmware visit" — the win is that
>the firmware half is scriptable through vendor tooling (Dell `cctk`, Redfish)
>where Routes A and B never were, and that once done it is permanent. Secure
>Boot can turn on at the next start after enrollment. If it does not, turn it on
>in the firmware.

>[!danger] The task cannot run on a machine already enforcing Secure Boot
>iPXE 2.0.0 verifies both the kernel *and* the initrd through shim. On a machine
>with Secure Boot enforcing and your certificate not yet trusted, both are
>refused — `Verification failed: Security Policy Violation` — so FOS never
>starts and no task of any kind runs. This is a property of the boot chain, not
>of the enrollment task. Secure Boot must be off, or the platform in Setup Mode,
>for the machine to get far enough to enroll.

## Enroll during registration in FOG 1.9

With a FOG 1.9 server and FOS that both support this feature, open
**FOG Configuration → FOG Settings → FOG Boot Settings** and enable
**FOG_REGISTRATION_SB_SETUP**. It is off by default. Configure Secure Boot
signing and publish the server's enrollment files before enabling it.

On the client, save the BitLocker recovery key where you can reach it without
the client. Follow the manufacturer's instructions to enter UEFI Setup Mode
manually. This action and enrollment can trigger BitLocker recovery. Route C
replaces `PK`. It keeps the maker's `db` and `KEK` entries only if they are still
there when FOS runs. If they are not, vendor utilities or other operating
systems may lose their trust. Check those requirements before proceeding.

Boot the client into Full Registration, Quick Registration, or a Quick
Registration Profile. After registration is accepted and FOS sends inventory,
the setting permits the native write only if firmware reports `SetupMode=1`.
Disabling Secure Boot while leaving a platform key installed keeps the machine
in User Mode. In User Mode this setting skips enrollment without staging MOK.
With the web option enabled, a server refusal to register the host also
skips enrollment requested through `sbenroll=true`. In Setup Mode, FOS
requires a usable manifest and verifies all four files before any write,
even with `sbenroll=true`. In User Mode after accepted registration,
the explicit argument still permits MOK staging. Older servers without
the web option retain the explicit argument's existing behavior.

**Secure Boot keys enrolled** means FOS read back the expected platform key.
The host's **Enrolled Via** field shows `registration` when FOG records that
client report. The server issues a one-time nonce with the manifest and
accepts completion within 15 minutes. The nonce binds the report to the
registration reply. It does not independently attest the firmware state.
Anyone able to read the registration reply can obtain the nonce, so use a
trusted provisioning network and boot chain.

A skipped or unsuccessful attempt sends a completion without enrollment
data. When the option remains enabled, FOG consumes the nonce for either
outcome. FOS retries a failed request once, and an identical accepted
retry receives the same acknowledgement. Firmware writes are attempted
only once. FOS shows whether registration reporting was confirmed
separately from local enrollment.

A firmware write attempt defers same-boot deployment to the reboot flow.
After a successful enrollment, FOS reboots automatically by default.
To wait for a technician, enable `FOG_REGISTRATION_SB_CONFIRM_REBOOT`
under **FOG Boot Settings**.
With a compatible FOS build, press **Enter** at the confirmation prompt
to reboot. Leave the prompt unanswered to keep waiting. The setting also
applies to standalone FOS enrollment and to reboots required by firmware
tasks. See [Technician confirmation for intermediate reboots](https://docs.fogproject.org/en/latest/management/web/config/#technician-confirmation-for-intermediate-reboots)
for the scope, older FOS behavior, and the effect on unattended tasks.

After restart, enable Secure Boot in firmware if the platform requires it
and PXE boot again. Check `SetupMode=0` and `SecureBoot=1` and verify that
the client boots the expected trusted chain.

The file hashes check that the downloads match the registration response.
Use a trusted boot and provisioning network. When carried over HTTP, the
response and its hashes rely on the same network trust as the downloads.
Independent FOG servers can share an existing public trust anchor using
`--secureboot-ca-cert` and keep separate signing keys. Each server needs its
own complete local set of signed boot files and enrollment files.

## Requirements

- **FOS release `20260804` or newer.** Earlier inits have no `fog.enrollsb`.
- **Enrollment during registration requires a compatible FOG 1.9 server
  and FOS release `20261220` or newer.** That release adds nonce-based
  registration completion ([FOS #281](https://github.com/FOGProject/fos/pull/281)).
  The earlier minimum above applies to the standalone task.
- **`efitools` on the server.** The installer installs it and builds the signed
  variable updates (`PK.auth`, `KEK.auth`, `db.auth`, via
  `cert-to-efi-sig-list`, `sign-efi-sig-list`, `efi-updatevar`) automatically.
  If it is missing the installer says so and skips building them — enrollment
  then falls back to the MOK routes rather than failing silently.
- **FOG 1.6.** The blobs are published at
  `<web-root>/service/secureboot/{db,KEK,PK}.auth` by the 1.6 installer only.
  FOS is shared between 1.5 and 1.6, so a 1.5 server ships an init that *has*
  `fog.enrollsb` — the MOK staging path still works there, but Route C cannot,
  because there are no `.auth` blobs to fetch.

>[!warning] On RHEL, Rocky, Alma and CentOS Stream 9 and later, the installer turns on CRB
>These releases have no `efitools` package, so the installer builds the tools
>from source. Two build dependencies, `gnu-efi-devel` and `help2man`, are in
>the CRB repository (`codeready-builder-for-rhel-<N>-<arch>-rpms` on RHEL).
>The installer turns CRB on only when it has to build `efitools`. CRB then
>stays on, as EPEL does, so later system updates also read packages from CRB.
>To keep CRB off, turn it off again after the install:
>`dnf config-manager --set-disabled crb`.
>
>If the installer cannot turn CRB on, it says why and skips the Secure Boot
>variable updates, as it did before this change. An installer from before
>this change never turns CRB on, so the build fails with `Unable to find a
>match: gnu-efi-devel help2man`. In both cases you can build the three
>userspace tools by hand, with CRB on:
>
>```bash
>dnf -y install gcc make openssl-devel git gnu-efi-devel
>git clone --depth 1 \
>    https://git.kernel.org/pub/scm/linux/kernel/git/jejb/efitools.git
>cd efitools
>make cert-to-efi-sig-list sign-efi-sig-list efi-updatevar
>install -m 0755 cert-to-efi-sig-list sign-efi-sig-list efi-updatevar /usr/bin/
>```
>
>`gnu-efi-devel` is required even for the userspace tools — they include
>`efi.h`. The EFI binaries (`KeyTool.efi` et al.) are not needed.

The server's `PK`, `KEK` and signing keys are generated once and **never
regenerate** on later installs. The `.auth` blobs are rebuilt every install, but
from those same keys, so re-running the installer does not invalidate machines
you have already enrolled.

MOK enrollment via MokManager works exactly the same regardless of whether
Setup Mode is also used — the two are independent enrollment routes for the
same Secure Boot CA, not alternatives that conflict. Confirmed on real UEFI
hardware: machines boot FOG's leaf-signed kernels while trusting only the
intermediate, whether that intermediate was enrolled as `MOK.der` through
MokManager or written into `db` through this path. That verification
predates a name-constraints extension that the Secure Boot CA briefly carried
and no longer does: FOG 1.6 took constraints off this zone entirely, precisely
because a critical extension firmware mishandles costs a trip to every machine.
There is no flag to re-enable them — `--no-sb-name-constraints` was removed with
the setting behind it. See [Name constraints](https://docs.fogproject.org/en/latest/kb/reference/pki-zones/#name-constraints).

>[!note] Validation status
>Route C has been validated end to end in VirtualBox: Setup Mode → task
>completes unattended → firmware holds exactly the certificates in the table
>above → Secure Boot switched on → the same machine PXE boots FOG's signed chain
>and images normally. Per-model validation on *physical* firmware is still
>outstanding, and a mistake there is not reversible from the OS — it needs a
>firmware trip. Treat the first machine of any model as a test.
>
>If you've validated this on physical firmware, please confirm it — good or
>bad — with a pull request against this page (an inline GitHub edit is fine)
>or a post on the [FOG forums](https://forums.fogproject.org/).

## Enrolling `db` by hand, without this task

The task above writes all three variables from a client. If you are doing it by
hand — at a firmware menu, or through a hypervisor — you want something different,
and the difference has bitten people:

**Firmware menus and hypervisors want a plain DER certificate, not the `.auth`
files.** The `.auth` blobs this page describes are *signed EFI variable updates*.
They are what FOS writes. A firmware file picker cannot read one. Hand it
`MOK.der` from `<webroot>/service/secureboot/` or from any `fog-esp-*` archive.

**And at a firmware menu you only need `db`** — not PK, not KEK. `db` is what
firmware checks to verify a boot image; PK and KEK only control who may *change*
`db`. With the platform in Setup/Custom Mode the firmware does not check who
signed the update, so nothing has to vouch for `db`. Confirmed: `MOK.der` added to
`db` by itself, then a FOG-signed binary booted directly with no shim.

An existing machine's UI often asks for all three anyway, because in User Mode a
`db` write must be authenticated by a KEK-signed update — so it offers the only
write it can authenticate from a stranger, which is replacing the whole chain. You
do not have to accept that if you can write `db` directly.

>[!warning] Why this page's task still writes all three
>The `db`-alone shortcut works because *someone else* — the firmware, or the
>hypervisor — is supplying the PK. This page's task is not in that position, and
>the reason is not that an OS-side write "needs three variables":
>
>- **`db` alone, with no PK anywhere, leaves Secure Boot off.** Measured on
>  EDK2/OVMF: FOG's `db.auth` written by itself lands and survives a reboot, and
>  the platform stays in Setup Mode with `SecureBoot=0`. Writing PK is what turns
>  Secure Boot on, and KEK is what lets FOG update `db` again later.
>- **In User Mode on a machine whose PK you do not hold, the route is closed
>  entirely.** Every update to `db`, KEK and PK must be signed by a key already in
>  KEK or PK. Against a platform carrying Microsoft's PK, all three writes were
>  refused (`EACCES`); supplying all three is not a workaround. So this task needs
>  the platform in Setup/Custom Mode — the same precondition as the firmware-menu
>  route above.
>- **Once FOG's own PK and KEK are enrolled**, a later `db` update from the OS is
>  accepted on a KEK-signed update alone. That is the case the `.auth` files buy
>  you.

>[!warning] "Unauthenticated" means unverified, not unsigned
>Setup Mode skips the signature *check*; it does not accept a bare certificate.
>Writing the raw `.esl`/`.der` bytes to `efivarfs` fails with `EINVAL` even in
>Setup Mode — the update must still carry the authenticated-variable wrapper. A
>firmware file picker builds that for you, which is why it takes `MOK.der`, and
>FOG's task cannot, which is why FOG ships `.auth` files.

>[!note] Measured on EDK2/OVMF, not on every firmware
>See [issue 1267](https://github.com/FOGProject/fogproject/issues/1267) for the
>measurements and the rig. PowerShell's `Set-SecureBootUEFI` was measured on a
>Windows 11 VM in User Mode with a vendor PK: every write was refused, as for the
>other OS tools. Physical firmware menus and BitLocker/PCR 7 behaviour are still
>untested. Reports are welcome on the [FOG forums](https://forums.fogproject.org/)
>or that issue.

On VMware, put `MOK.der` in the VM's directory and add to the `.vmx`:

```
uefi.secureBoot.dbDefault.file0 = "MOK.der"
```

On an existing VM, `uefi.allowAuthBypass = "TRUE"` allows the firmware UI route.

>[!warning]
>**Append, never replace.** `uefi.secureBoot.dbDefault.append = "FALSE"` drops
>Microsoft's certificates and Windows stops booting.
>
>**Changing `db` is measured into TPM PCR 7**, so it can trigger BitLocker
>recovery. Suspend BitLocker first.

Full context, and what `db` enrolment unlocks beyond one machine, is in
[[kb/how-tos/local-esp-boot#enrolling-fogs-certificate|Local ESP boot]].

## See also

- [The two trust stores](https://docs.fogproject.org/en/latest/kb/reference/secure-boot-trust-stores/) — `db` vs `MokList`, and which one your boot path consults
- [Secure Boot signing](https://docs.fogproject.org/en/latest/kb/how-tos/secure-boot-signing/) — start here for the concepts
- [MOK enrollment](https://docs.fogproject.org/en/latest/kb/how-tos/secure-boot-mok-enrollment/) — the human-at-the-console alternative, works on any release
- [[local-esp-boot|Boot FOG from a machine's own ESP]] — where `db` enrolment removes the shim entirely
- [Secure Boot technical details](https://docs.fogproject.org/en/latest/kb/reference/secure-boot-technical-details/)
- [FOG's Certificate Zones](https://docs.fogproject.org/en/latest/kb/reference/pki-zones/)
- [PKI & Secure Boot Glossary](https://docs.fogproject.org/en/latest/kb/reference/pki-glossary/)
