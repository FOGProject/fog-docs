---
title: Post Download Scripts
aliases:
    - Post Download Scripts
    - Post Install Scripts
description: How to use FOG post download scripts to run custom automation on a host after an image is deployed
context_id: post-download-scripts
tags:
    - driver-injection
    - post-download
    - how-to
    - fos
---

# Post Download Scripts

FOG can run your own bash scripts on a host **after an image finishes deploying
but before the host reboots**, from inside the FOS imaging environment. This is
the hook you use for anything FOG itself doesn't do — injecting drivers,
recreating UEFI boot entries, renaming partitions, writing host-specific config,
and so on.

> [!note]
> These run **after a deploy (download)** only. To run something before any
> task, or to change FOS itself without building a custom init, use a
> [[post-init-scripts|post-init script]].

## How it works

The installer creates a scripts directory and a master script on your FOG server:

```
/images/postdownloadscripts/fog.postdownload
```

`fog.postdownload` is the entry point that FOS runs. FOS runs it after the
last partition is written, and before it renames the Windows computer and
tells the server that the task is complete. The installer writes this file
only when it is missing, so an update does not change it.

The file is **sourced** (with the
`.` / `source` builtin), so any script you call from it runs in the same shell
and inherits all of the imaging environment's variables. The file ships with the
calling syntax in its comments:

```bash
#!/bin/bash
## This file serves as a starting point to call your custom postimaging scripts.
## <SCRIPTNAME> should be changed to the script you're planning to use.
## Syntax of post download scripts are
#. ${postdownpath}<SCRIPTNAME>
```

To add your own script:

1.  Drop it in `/images/postdownloadscripts/`, e.g.
    `/images/postdownloadscripts/myscript.sh`.
2.  Add a line to `fog.postdownload` that sources it (note the leading `.` and
    that `${postdownpath}` already points at the scripts directory):

    ```bash
    . ${postdownpath}myscript.sh
    ```

3.  That's it — the script runs on every deploy. Use the variables described
    below to limit it to specific hosts or images.

> [!tip]
> Because `fog.postdownload` is sourced, you generally don't need to `chmod +x`
> your script — but keeping it executable does no harm. Make sure the files are
> readable by everyone. FOS reads them over NFS, or over HTTPS through the web
> server on a node that serves images over HTTPS.

## On an HTTPS node

A node can have **Serve images over HTTPS** on. On an HTTPS deploy from that
node, FOS reads the scripts over HTTPS, not from the NFS share. See
[[kb/reference/https-deploy#Post-init and post-download scripts|HTTPS Image Deploy]].
This applies to a FOG 1.6 server from `dev-branch` after 2026-12-08, and FOS
Latest.

- FOS reads every regular file in `/images/postdownloadscripts/` and its
  subfolders before it writes to the disk. It checks the size and the SHA-256
  of each file against the list that the node sends.
- FOS stores the files in memory with mode 755, and runs them only from there.
  `${postdownpath}` is `/tmp/fogscripts/postdownloadscripts/`. A script that
  calls another script through `${postdownpath}` needs no change.
- Use `${postdownpath}` for every file in the folder. FOS puts nothing over
  `/images/postdownloadscripts/`. A hard-coded
  `/images/postdownloadscripts/...` path reads the NFS share, if it is
  mounted. FOS does not check that copy.
- The node does not send a symlink. Put a real file in the folder, not a link
  to a file elsewhere.
- The caps are 1000 files, 16 MiB for one file and 64 MiB in total. A folder
  over a cap fails the task.
- An empty folder runs no script. FOS never runs the NFS copy on an HTTPS
  deploy.
- A read outside the folder, such as `/images/drivers`, still comes from the
  NFS share. FOS mounts the share read-only after the image is written. If
  that mount fails, FOS prints
  `* No NFS share for the post-download scripts' data: <the mount error>`, and
  your script does not find the files. FOS does not check data from the share.

An older FOS reads the scripts over NFS, as before. A newer FOS with an older
FOG server fails every HTTPS deploy with the line
`the node does not serve the scripts over HTTPS (HTTP 404); update the FOG server`.
NFS deploys are not affected.

## Edit the scripts from the web UI

On FOG 1.6 and later, the **Post-download Scripts** menu edits these files.
[[management/web/storage-sync|Storage Sync]] copies them to other storage
groups and to the storage nodes. Cross-group copy is opt-in per group. On a
group that opted in, the central group's `fog.postdownload` replaces the local
one. A group that did not opt in keeps its own scripts. See
[[management/web/post-download-scripts-editor|Post-download Scripts Editor]].

> [!note]
> This applies to FOG 1.6 and later.

The editor keeps the earlier versions of each script. Every save, create,
delete and restore records a version. The **History** button opens a card that
lists the versions and compares one with the editor. **Restore this version**
writes it back. FOG keeps the newest 50 versions of each script in each
storage group. See
[[management/web/post-download-scripts-editor#Script history|Script history]].

> [!warning]
> The history keeps a full copy of every version in the FOG database and in
> every database backup. A password that you remove from a script stays in the
> history until you delete those versions or the retention setting ages them
> out. Keep credentials out of these scripts. A version that is already in a
> backup stays there.

## Variables available to your script

FOS exports a number of variables you can branch on. The commonly used ones
include:

| Variable | Meaning |
| --- | --- |
| `$hd` | the disk that was imaged (for example `/dev/sda` or `/dev/nvme0n1`) |
| `$disks` | space-separated list of all target disks, for multi-disk images |
| `$hostname` | the host's name as registered in FOG |
| `$mac` | the host's primary MAC address |
| `$img` | the name of the image that was deployed |
| `$imgid` | the numeric ID of the image that was deployed. Branch on this (or `$img`) to act on a particular image |
| `$hostimageid` | the image assigned on the host's own record. A group deploy can send a different image, so do not use this to tell which image was deployed |
| `$osid` | the numeric OS ID set on the image |
| `$osfamily` | the OS family the server sends: `windows`, `linux`, `macos` or `other`. Empty on a server that does not send it |
| `$osClass` | the OS class FOS resolved from `$osid` and `$osfamily`. See [Branch on the operating system](#branch-on-the-operating-system) |
| `${postdownpath}` | path to the post-download scripts directory |

The deployed partitions are present as the usual block devices, but FOS does not
necessarily leave them mounted — if your script needs to read or write files on
the deployed OS, mount the partition yourself (for example
`mount /dev/sda2 /mnt`) and unmount it when you're done.

>[!info] Where the values come from (FOG 1.6 and later)
>On a newer FOS and a newer FOG 1.6 server, FOS reads these values from
>`service/hostinfo.php` at the start of the task. The values are the same as
>the values on the kernel command line. If the request fails, FOS uses the
>kernel command line, as before. See
>[[kb/troubleshooting/hostgetkey-refused-invalid-tasking#Could not read the task settings from the server|Could not read the task settings from the server]].

> [!tip]
> The exact set of variables can differ between FOS versions. To see everything
> that is available in your environment, temporarily add `printenv | sort` to
> your script and watch the host's screen (or its imaging log) during a deploy.

## Branch on the operating system

Do not test a list of OS IDs in your script. A list such as
`case $osid in 5|6|7|9|10|11)` breaks each time FOG adds an OS. A new Windows
release gets a new ID, and your list does not include it.

Test `$osClass` instead. FOS sets it once, before your post-download script
runs. Each OS ID maps to one class:

| `$osClass` | OS IDs |
| --- | --- |
| `xp` | 1 (Windows 2000/XP) |
| `vista` | 2 (Windows Vista) |
| `win98` | 3 (Windows 98) |
| `winother` | 4 (Windows Other) |
| `win7` | 5, 6, 7 (Windows 7, 8, 8.1) |
| `winmodern` | 9, 10, 11 (Windows 10, 11, Server), and every newer Windows ID |
| `linux` | 50, 51 (Linux, Chromium OS), and every newer Linux ID |
| `mac` | 8 (Apple Mac OS), and every newer macOS ID |
| `other` | 99 (Other OS), and every newer ID in the Other family |

IDs 1 to 7 are old Windows releases, so their classes never change. Every
newer ID gets its class from the family that the FOG server stores for that
OS. The server sends the family as `$osfamily`.

Example: the old form of a script that runs only for Windows 7 and later:

```bash
case $osid in
    5|6|7|9|10|11)
        # Windows 7 and later
        ;;
esac
```

The same test with `$osClass`. It also matches a Windows ID that FOG adds later:

```bash
case $osClass in
    win7|winmodern)
        # Windows 7 and later
        ;;
esac
```

To test for any Windows, list every Windows class. Do not test `$osfamily`
for this: it is empty when the server does not send it.

```bash
case $osClass in
    xp|vista|win98|winother|win7|winmodern)
        # any Windows
        ;;
esac
```

> [!note] Older FOS and older servers
> `$osClass` exists in FOS builds released after 2026-11-10 (fos#204). An older
> FOS leaves it empty. `$osfamily` comes from the FOG server. A server that
> does not send it leaves it empty, and FOS then uses its own table for the
> IDs it knows. A script that must run on an older FOS can test `$osClass`
> first, and keep its old `$osid` test only for an empty `$osClass`:
>
> ```bash
> if [[ -n $osClass ]]; then
>     [[ $osClass == @(win7|winmodern) ]] && is_modern_windows=1
> else
>     [[ $osid == @(5|6|7|9|10|11) ]] && is_modern_windows=1
> fi
> ```

## Domain join password and product key

FOS does not put the host's Active Directory join password or its Windows
product key into the imaging environment. A script that writes them into an
`unattend.xml` must ask the server for them. It first gets a one-time host
token from `status/hostgetkey.php`. It then posts that token to
`service/hostinfo.php`, and the reply sets `$hostadpass` and
`$hostproductkey`.

>[!info] FOG 1.6 dev-branch builds after 2026-11-28
>The host token works once, and for 2 minutes. Ask for it immediately before
>you post it to `service/hostinfo.php`. Ask for a new token each time you need
>one.

>[!warning] FOG 1.6 releases after 1.6.0.14
>`service/hostinfo.php` sends `$hostadpass` and `$hostproductkey` only when
>the **FOG_HOSTKEY_ALLOWED_SOURCES** setting lists your imaging networks, and
>only to a caller inside them. While the setting is empty, which is the
>default, both variables are empty. The other variables, such as
>`$hostaddomain`, `$hostaduser` and `$hostadou`, are still sent.
>
>The reason: the host token needs no password. Any machine that knows a
>host's MAC address can get it while that host has a task. Before this
>change, that machine could then read the plaintext join password
>(GHSA-666x-5fjv-v8j9).

To keep a script that reads these two variables working, set the imaging
networks:

1.  In the web UI, open **FOG Configuration → FOG Settings**, and find
    **FOG_HOSTKEY_ALLOWED_SOURCES** in the **Security** section.
2.  Enter the networks your hosts image from, as a comma-separated list of
    CIDR ranges or single addresses, for example `10.0.0.0/8,192.168.5.20`.
3.  Save, and deploy one host to check that the script gets the values.

A caller outside the listed networks gets no host token at all, so make sure
the list includes every network that USB-booted hosts image from.

>[!warning] A call to `service/hostinfo.php` replaces the report token
>Each call to `service/hostinfo.php` replaces the report token of the task.
>FOS sends this token with its report posts, such as inventory and disk
>health. A request that your script builds itself clears the token. Every
>later report post of that boot is then refused. A deploy sends no report
>post after the post-download scripts, so a deploy is not affected. A
>[[post-init-scripts|post-init script]] runs before the report posts, so
>there the reports fail. To keep the token, call `fetchHostInfo` from
>`funcs.sh`, and then source `/tmp/hinfo.txt`. This applies to a FOG server
>with the report token, and FOS Latest.

The listed networks are the only protection left. Any machine inside them
that knows a host's MAC address can still get the password while that host
has a task. Use a join account that can only join computers to the domain,
and keep the imaging networks separate from user networks where you can.

## Worked examples

-   **Recreate UEFI boot entries** after a multi-disk or dual-boot deploy —
    [[uefi-boot-entries|Managing UEFI Boot Entries (efibootmgr)]] and
    [[deploy-dual-boot-multi-disk-image|Deploying a Dual-Boot Multi-Disk Image]].
-   **Windows driver injection and `unattend.xml` changes** —
    [[post-download-example-scripts|Post Download Example Scripts]]. These are
    community examples, not scripts the FOG developers maintain.

A minimal skeleton that only acts on one image looks like this. It finds the
Windows partition by its contents, not by its number. A name such as
`${hd}2` is wrong on NVMe and eMMC disks, where the partition is
`/dev/nvme0n1p2`, and the Windows partition is not always number 2.

```bash
#!/bin/bash
# /images/postdownloadscripts/example.sh
[[ $img != win11-lab ]] && return 0
mnt=/ntfs-example
mkdir -p "$mnt"
# Find the deployed Windows partition. getPartitions sets $parts,
# and fsTypeSetting sets $fstype. Both come from FOS.
for disk in $disks; do
    getPartitions "$disk"
    for part in $parts; do
        fsTypeSetting "$part"
        [[ $fstype != ntfs ]] && continue
        ntfs-3g -o remove_hiberfile,rw "$part" "$mnt" >/dev/null 2>&1 || continue
        if [[ -d $mnt/Windows/System32 ]]; then
            # ... your changes here, for example:
            # cp /images/postdownloadscripts/files/SetupComplete.cmd "$mnt/Windows/Setup/Scripts/"
            umount "$mnt"
            return 0
        fi
        umount "$mnt"
    done
done
echo " * example.sh: no Windows partition found"
```

## Rules that prevent a failed task

- **Use `return`, not `exit`.** FOS sources your script, so `exit` stops FOS
  before it tells the server that the task is complete. The host then shows
  the task as still running.
- **Unmount what you mount.** Unmount each partition before your script ends.

## Post-init scripts

To run a script before every task, see [[post-init-scripts|Post-init scripts]].

## More examples and discussion

-   [The magical, mystical FOG post download script (FOG forums)](https://forums.fogproject.org/topic/7740/the-magical-mystical-fog-post-download-script)
-   [FOG post install script for Windows driver injection (FOG forums)](https://forums.fogproject.org/topic/8889/fog-post-install-script-for-win-driver-injection)
