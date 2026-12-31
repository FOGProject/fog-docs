---
title: FOS Stops With "The postinit scripts from the FOG server failed"
aliases:
    - FOS Stops With "The postinit scripts from the FOG server failed"
    - The postdownload scripts from the FOG server failed
    - The postinit scripts from the FOG server failed
    - fosscripts is not a number
description: Why FOS stops with "The postinit scripts from the FOG server failed" or "The postdownload scripts from the FOG server failed", what each reason means, and how to fix it
context_id: fos-scripts-fetch-failed
tags:
    - troubleshooting
    - fos
    - post-init
    - post-download
---

# FOS Stops With "The postinit scripts from the FOG server failed"

>[!info] FOS 1.7.0 and FOG 1.7.0
>FOS fetches the scripts from the FOG server in FOS 1.7.0 and FOG
>1.7.0. An older FOS ignores `fosscripts=` and keeps reading the
>share. It never shows these messages.

## Symptom

A task stops on the "An error has been detected!" screen. The line under
`Init Version` starts like this. `postinit` is `postdownload` for the
post-download scripts:

```
* The postinit scripts from the FOG server failed: <reason>. <fix>
```

A post-init failure stops the task at the start. A post-download failure stops
a deploy before FOS writes any disk.

## Cause

FOS fetches the scripts from the script store on the FOG server
(`/opt/fog/fos-scripts/`) over HTTPS. It checks every answer. Any failed check
fails the task. FOS never falls back to the share. A script that FOS cannot
check does not run.

Each message has this form, and `<reason>` is one of these lines:

| Reason (verbatim) | What it means |
|---|---|
| `no request was sent: the TLS key of the FOG server cannot be checked` | FOS cannot verify the FOG server. See [[kb/troubleshooting/fos-scripts-no-tls-pin\|FOS Refuses to Fetch the Scripts — Cannot Verify the TLS Certificate]]. |
| `the FOG server's TLS key does not match fogpin= (curl exit 90)` | The key that the FOG server presents is not the key that the kernel line pins. |
| `the listing request failed (curl exit N)` | FOS could not reach the web service of the FOG server. |
| `the listing request answered HTTP 404, an unknown tree or storage group N` | The FOG server does not know the storage group of the task's node. |
| `the listing request answered HTTP 503, the script set of storage group N is not imported` | The upgrade import failed for this group, or it never finished, and the group has no scripts in the store yet. |
| `the listing request answered HTTP 413, the scripts are over a cap (1000 files, 16 MiB per file, 64 MiB in total)` | The set is larger than the caps. |
| `the listing request answered HTTP 500` | The FOG server could not read its database, or its script store, so it does not know which scripts the group uses. |
| `the listing request answered HTTP N` | The web service of the FOG server answered with another error. |
| `the listing did not parse` | The answer was not a script listing. A proxy in front of the FOG server can cause this. |
| `the listing names a folder that is not the postinit scripts folder` | The answer is for the other tree. |
| `the listing names a path that is not a plain relative path` | The listing holds a path that FOS refuses, for example one with `..`. |
| `the scripts are over a cap (1000 files, 16 MiB per file, 64 MiB in total)` | The set is larger than the caps. |
| `could not fetch the script <name> (curl exit N, HTTP N)` | One file did not download. |
| `the script <name> differs from the listing` | The size or the SHA-256 of the file is not what the listing says. |
| `<folder> already exists` | FOS found the staging folder already in place. |

These other lines can also show. They are not in the `The ... scripts` form:

- `The FOG server sent a storage group for the scripts that is not a number (fosscripts=...). Fix the FOG server or remove fosscripts from the kernel arguments`
- `web= is not an http or https URL (...), so FOS cannot fetch the scripts from the FOG server`
- `The kernel line gave the variable fosscripts an attribute (readonly, nameref, ...). Remove fosscripts from the kernel arguments`

## Fix

- **HTTP 503, "is not imported".** Open **Post-download Scripts**, pick the
  storage group, and click **Import from the master node**. Or run the
  installer again on the FOG server. The old copy on the share is not changed,
  so the import loses nothing. The list of groups that wait is in
  `/opt/fog/fos-scripts/.import-pending`.
  From the January 11, 2027 stable release, FOS also stops here when the import
  never finished. Before, the task ran without any scripts.
  During the first update from a version without the script store, FOS stops here
  until the installer has imported the scripts of the group. Start no imaging
  task while that installer runs.
- **HTTP 500.** Start the task again. If it repeats, check that the database of
  the FOG server runs, and read the error log of its web server. The log also
  says when the web server has no right to read `/opt/fog/fos-scripts/`. Before the
  January 11, 2027 stable release, the task ran with the wrong scripts.
- **HTTP 404.** The storage group of the node does not exist on the FOG
  server. Check **Storage Management** and the storage group of the node. Then
  update the FOG server to FOG 1.7.0 or later.
- **HTTP 413, or "over a cap".** Remove files from the set. Keep at most 1000
  files, 16 MiB for each file and 64 MiB in total. Look under
  `/opt/fog/fos-scripts/<id>/`.
- **"differs from the listing" on every task, FOG 1.7.0.** FOG 1.7.0 itself
  changes a script on the way out when the script holds two whitespace
  characters in a row: a blank line, an indented line, a space at the end of a
  line, or two spaces. So the SHA-256 never matches, and
  every task that runs that script stops. A script without those passes.
  This is fixed in FOG 1.7.1
  (FOGProject/fogproject#2670). To get
  the fix, update the FOG server to FOG 1.7.1 or later. Do not edit the scripts to
  work around it: the change joins lines, so a reformatted script can still
  break.
- **"differs from the listing", now and then.** A file in the store changed
  while FOS read it, or a proxy changed the answer. Restart the task. If it
  repeats, check the files under `/opt/fog/fos-scripts/<id>/` and any proxy
  between FOS and the FOG server.
- **"curl exit N", "could not fetch", "did not parse".** Check that the web
  server of the FOG server runs, and that
  `https://<fog server>/fog/service/fosscripts.php` answers.
- **TLS lines.** See
  [[kb/troubleshooting/fos-scripts-no-tls-pin|FOS Refuses to Fetch the Scripts — Cannot Verify the TLS Certificate]].
- **"not a number" or "not an http or https URL".** Remove `fosscripts=` or
  `web=` from the kernel arguments that you set by hand, for example in a host's
  **Host Kernel Arguments** field, or fix the FOG server settings that build
  them.

## A plain `http://` value in `web=`

With a plain `http://` value in `web=`, FOS fetches the scripts from the FOG
server over plain HTTP. It makes the same size and SHA-256 checks, and it
shows the same messages when a check fails. It does not read the share. Plain
HTTP gives no check of who serves the scripts. Use `https://` for `web=`.

## Workaround for older versions

An older FOS ignores `fosscripts=` and reads the share, so it shows none of
these messages. It also gets none of the protection of the script store. To
leave the older FOS, update the init: **FOG Configuration → initrd (Initial
Ramdisk) Update**. A script that runs a file from a share reopens the hole.

## See also

- [[kb/how-tos/post-init-scripts|Post-init Scripts]]
- [[kb/how-tos/post-download-scripts|Post Download Scripts]]
- [Post-download Scripts Editor](https://docs.fogproject.org/en/latest/management/web/post-download-scripts-editor/)
