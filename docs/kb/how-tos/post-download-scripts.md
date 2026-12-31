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

> [!warning] Secrets need FOG_HOSTKEY_ALLOWED_SOURCES
> A script reads a password from a [FOS secret](https://docs.fogproject.org/en/latest/management/web/fos-secrets/), not from the
> script text. FOS gets no secret until **FOG Settings →
> FOG_HOSTKEY_ALLOWED_SOURCES** lists your imaging networks. The setting is
> empty on a new install. Until you set it, each `$FOGSECRET_` variable is
> empty, and nothing shows an error. See
> [[#Use a secret in a script]].

> [!note]
> These run **after a deploy (download)** only. To run something before any
> task, or to change FOS itself without building a custom init, use a
> [[post-init-scripts|post-init script]].

## How it works

The scripts live in the **script store** on your FOG server. The store holds
one set of scripts for each storage group. The entry script of a group is:

```
/opt/fog/fos-scripts/<id>/postdownload/fog.postdownload
```

`<id>` is the ID of the storage group. A new storage group gets an empty
folder. The first run of the installer on an upgraded server copies the
scripts that FOS ran before into the store. It never changes or deletes the
old copy on the share.

> [!info] FOS fetches the scripts from the FOG server
> FOS fetches the post-download scripts from the FOG server over HTTPS before
> it writes any disk. It checks the size and the SHA-256 of each file. It runs
> only that copy, and it never reads `/images/postdownloadscripts/`. This
> applies to FOS 1.7.0 and FOG 1.7.0. An older FOS ignores
> `fosscripts=` and keeps reading the share. A failed fetch fails the task.
> See
> [[kb/troubleshooting/fos-scripts-fetch-failed|FOS Stops With "The postinit scripts from the FOG server failed"]].

> [!warning] Do not run a file from a share
> A script that runs a file from a share reopens the hole. For example, a
> script that sources a file from `/images`, or from a mount of `$storage`,
> gives up the protection of the script store. Put every file that your script
> runs in the script set. A script may still read data from a share, such as a
> driver folder, and copy it to the deployed disk.

`fog.postdownload` is the entry point that FOS runs. FOS runs it after the
last partition is written, and before it renames the Windows computer and
tells the server that the task is complete.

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

1.  Add it to the script set of your storage group. On FOG 1.6 and later, use
    the **Post-download Scripts** menu. Or copy it as root into
    `/opt/fog/fos-scripts/<id>/postdownload/`, for example
    `/opt/fog/fos-scripts/<id>/postdownload/myscript.sh`.
2.  Add a line to `fog.postdownload` that sources it (note the leading `.` and
    that `${postdownpath}` already points at the scripts directory):

    ```bash
    . ${postdownpath}myscript.sh
    ```

3.  That's it — the script runs on every deploy. Use the variables described
    below to limit it to specific hosts or images.

> [!tip]
> Because `fog.postdownload` is sourced, you do not need to `chmod +x` your
> script. FOS makes every file it fetches executable. A file that you copy
> into the store as root must be readable by the web server user.

## Edit the scripts from the web UI

On FOG 1.6 and later, the **Post-download Scripts** menu edits these files in
the script store. [Storage Sync](https://docs.fogproject.org/en/latest/management/web/storage-sync/) does not copy
them. A storage group that uses the central copy reads the set of the central
group. See
[Post-download Scripts Editor](https://docs.fogproject.org/en/latest/management/web/post-download-scripts-editor/).

> [!note]
> This applies to FOG 1.6 and later.

The editor keeps the earlier versions of each script. Every save, create,
delete and restore records a version. The **History** button opens a card that
lists the versions and compares one with the editor. **Restore this version**
writes it back. FOG keeps the newest 50 versions of each script in each
storage group. See
[Script history](https://docs.fogproject.org/en/latest/management/web/post-download-scripts-editor/#script-history).

> [!warning]
> The history keeps a full copy of every version in the FOG database and in
> every database backup. A password that you remove from a script stays in the
> history until you delete those versions or the retention setting ages them
> out. Keep credentials out of these scripts. A version that is already in a
> backup stays there.

> [!warning] Put no secret in a script
> Any computer that can reach the FOG server's web port can read every
> post-download and post-init script of every storage group. The scripts were
> readable from the share before, too. So a script must not hold a password,
> an API key or a token. Save the value as a FOS secret, and read it in the
> script, as the next section shows. You can also do the step in the
> deployed operating system, for example a domain join by the FOG client. See
> [[kb/how-tos/post-download-scripts#Domain join password and product key|Domain join password and product key]].

## Use a secret in a script

Do not write a password in a script. Save it as a FOS secret, and read it as
`$FOGSECRET_<NAME>`.

> [!warning] Set FOG_HOSTKEY_ALLOWED_SOURCES first
> FOS sends no secrets until **FOG Settings → FOG_HOSTKEY_ALLOWED_SOURCES**
> lists your imaging networks. The setting is empty on a new install. Until
> you set it, every script sees each `$FOGSECRET_` variable empty, with no
> error. See
> [[kb/how-tos/post-download-scripts#Domain join password and product key|Domain join password and product key]]
> for the steps.

Example. The secret is named `DOMAIN_JOIN_PW`. The script reads it, and it
holds no password:

```bash
#!/bin/bash
[[ -n $FOGSECRET_DOMAIN_JOIN_PW ]] || { echo " * No join password"; return 0; }
# Pass the value to a child process yourself. FOS does not export it.
JOIN_PW="$FOGSECRET_DOMAIN_JOIN_PW" ./join-domain.sh
```

A script gets secrets only from the FOG server, only over HTTPS, and only on a
boot that has a task. See [FOS Secrets](https://docs.fogproject.org/en/latest/management/web/fos-secrets/).

> [!warning] Remove passwords from the old copies on the share
> The upgrade left the scripts that FOS ran before in the old folders on the
> share. Anyone with access to the share can read them. FOS no longer runs
> them, but they stay on the disk. Move each password out of those scripts
> into a [FOS secret](https://docs.fogproject.org/en/latest/management/web/fos-secrets/). Then delete the old
> copies by hand from `/images/postdownloadscripts` and
> `/images/dev/postinitscripts` on each storage node. FOG never deletes
> them for you.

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
>[Could not read the task settings from the server](https://docs.fogproject.org/en/latest/kb/troubleshooting/hostgetkey-refused-invalid-tasking/#could-not-read-the-task-settings-from-the-server).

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

>[!info] FOG 1.7.0 and later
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

## UEFI boot entries that a script adds

When the FOG server sends `cleanbootentries=1`, FOS removes
[[uefi-boot-entry-cleanup|dead UEFI boot entries]] after a deploy. Your script
runs before this cleanup. An entry that your script adds stays when its boot
file is on the disk. So put the boot file on the partition before your script
ends.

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
# /opt/fog/fos-scripts/<id>/postdownload/example.sh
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
            # cp ${postdownpath}files/SetupComplete.cmd "$mnt/Windows/Setup/Scripts/"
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
- **Mount a Windows partition with `ntfs-3g`, not `mount -t ntfs3`.** FOS
  mounts Windows partitions with `ntfs-3g -o remove_hiberfile,rw`, as the
  skeleton in this page does. `mount -t ntfs3` uses the NTFS driver in the
  Linux kernel instead. That driver mounts a hibernated volume, or one that
  Windows did not shut down cleanly, read-only and reports no error, so your
  changes fail. One user also reported a `sed -i` on an `ntfs3` mount that
  hung, so the task never finished. The same write through `ntfs-3g` worked.

## Post-init scripts

To run a script before every task, see [[post-init-scripts|Post-init scripts]].

## More examples and discussion

-   [The magical, mystical FOG post download script (FOG forums)](https://forums.fogproject.org/topic/7740/the-magical-mystical-fog-post-download-script)
-   [FOG post install script for Windows driver injection (FOG forums)](https://forums.fogproject.org/topic/8889/fog-post-install-script-for-win-driver-injection)
