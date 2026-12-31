---
title: FOG Helper Scripts Cannot Start — Windows Line Endings
aliases:
    - FOG Helper Scripts Cannot Start — Windows Line Endings
    - unable to execute /opt/fog/bin/fog-sign-node-cert
    - fog-cert-renew.service fails with 203/EXEC
description: Why a FOG server installed from source checked out on Windows has scripts that Linux cannot start, and how to fix it
context_id: installer-scripts-windows-line-endings
tags:
    - troubleshooting
    - installer
    - certificates
    - storage-node
---

# FOG Helper Scripts Cannot Start — Windows Line Endings

## Symptom

A storage node gets this message when it asks the master for a web certificate:

```
The master declined to issue a web certificate: sudo: unable to execute /opt/fog/bin/fog-sign-node-cert: No such file or directory
```

`fog-cert-renew.service` can also fail with `203/EXEC`.

The install of the server with the broken scripts can still print `Done` for
them.

## Cause

The FOG source was checked out on Windows, for example with
`core.autocrlf=true`, so its scripts have Windows line endings. The installer
copied them as they were. Linux cannot start a script whose first line ends in a
carriage return.

## Fix

- Git checks out every text file of the FOG source with Unix (LF) line endings,
  on Windows too.
- The installer also gives Unix line endings to the scripts and systemd units
  that it installs. It does not change the source tree.
- The installer prints `Done` for `fog-sign-node-cert`, `fog-pki-admin` and
  `fog-sign-kernel` only if the helper can start.

If one of these three helpers cannot start, the installer prints `Failed`. It
then names the helper, what will not work, and the error log to read:

| Helper | What the installer says will not work |
|---|---|
| `fog-sign-node-cert` | `storage nodes and agents cannot get certificates from this server` |
| `fog-pki-admin` | `the Certificates page cannot show or change the chain` |
| `fog-sign-kernel` | `the web Kernel Update page cannot sign kernels` |

Also, when the master's answer holds a real error, a storage node no longer
prints the `unable to resolve host` warning of `sudo` with it. The master's log
keeps both lines.

## Workaround for older versions

1. On the FOG server itself, get the source with `git clone`. See
   [[install-fog-server|Install FOG Server]].
2. From that new copy, run the main server's installer again.

If `fog-cert-renew.service` fails on a storage node that you installed from a
Windows checkout, get the source with `git clone` on that storage node and run
its installer again.

## Related

- [Storage Node Web Certificate Refused — The FOG Web CA Does Not Permit the Name](https://docs.fogproject.org/en/latest/kb/troubleshooting/storage-node-cert-refused-name-not-permitted/)
- [Storage Node Certificate Refused — Name Outside the Web CA](https://docs.fogproject.org/en/latest/kb/troubleshooting/storage-node-certificate-name-refused/)
