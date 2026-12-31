---
title: Post-init Scripts
aliases:
    - Post-init Scripts
    - Post Init Scripts
    - fog.postinit
description: How to run your own script inside FOS before every task, to change FOS for one boot without building a custom init
context_id: post-init-scripts
tags:
    - how-to
    - fos
    - post-init
---

# Post-init Scripts

A post-init script is your own bash script that FOS runs **at the start of
every task**, before the task does any work. The script lives on your storage
node, not inside the init. So you can change how FOS behaves without building
a custom init, and a FOG or FOS update never overwrites your change.

> [!warning] Secrets need FOG_HOSTKEY_ALLOWED_SOURCES
> A script reads a password from a [FOS secret](https://docs.fogproject.org/en/latest/management/web/fos-secrets/), not from the
> script text. FOS gets no secret until **FOG Settings →
> FOG_HOSTKEY_ALLOWED_SOURCES** lists your imaging networks. The setting is
> empty on a new install. Until you set it, each `$FOGSECRET_` variable is
> empty, and nothing shows an error. See
> [[#Use a secret in a script]].

> [!info] The script store on the FOG server
> The script lives on the FOG server, in the **script store**
> (`/opt/fog/fos-scripts/`). It does not live on a storage node or on a share.
> FOS fetches the scripts from the FOG server over HTTPS at the start of every
> task. This applies to FOS 1.7.0 and FOG 1.7.0. An older
> FOS ignores `fosscripts=` and keeps reading the share.

> [!warning] Do not run a file from a share
> The script store protects the scripts that FOS fetches from it. A script
> that runs a file from a share reopens the hole. For example, a script that
> sources a file from `/images`, or from a mount of `$storage`, gives up the
> protection. Put every file that your script runs in the script set.

> [!note]
> On FOG 1.6 and later, the **Post-download Scripts** menu also edits the
> post-init scripts. The editor saves them in the script store. See
> [Post-download Scripts Editor](https://docs.fogproject.org/en/latest/management/web/post-download-scripts-editor/).
> [Storage Sync](https://docs.fogproject.org/en/latest/management/web/storage-sync/) does not copy them. The editor
> also keeps the earlier versions of each script. See
> [Script history](https://docs.fogproject.org/en/latest/management/web/post-download-scripts-editor/#script-history).
> The history keeps a full copy of every version, so keep credentials out of
> these scripts.

## Which customization do you need?

Use the first row that does the job. Each row down is more work to keep
current.

| You want to | Use | It lives in |
|---|---|---|
| Change a deployed computer after imaging (drivers, boot entries, config files) | [[post-download-scripts\|Post-download script]] | the script store, `/opt/fog/fos-scripts/<id>/postdownload/` |
| Change FOS itself before a task: add a tool, replace a FOS file, set a variable, prepare a disk | **Post-init script** (this page) | the script store, `/opt/fog/fos-scripts/<id>/postinit/` |
| Change FOS before the network or the post-init step starts, or change it on a computer that cannot reach the storage node | [[customize-the-fos-init\|Custom init]] | a custom init file plus the host's **Host Init** field |

A custom init is a copy of FOS that you must build again for every FOS
release. A post-init script applies to whatever FOS release boots. Use a
custom init only when a script cannot do the job.

## How it works

The script store on the FOG server holds one set of scripts for each storage
group. The entry script of a group is:

```
/opt/fog/fos-scripts/<id>/postinit/fog.postinit
```

`<id>` is the ID of the storage group. A new storage group gets an empty
folder. The first run of the installer on an upgraded server copies the
scripts that FOS ran before into the store. It never changes or deletes the
old copy on the share.

At the start of every task, FOS does these steps:

- It reads the storage group of the task's storage node from the
  `fosscripts=` kernel argument.
- It fetches the post-init scripts of that group from the FOG server over
  HTTPS. It checks the size and the SHA-256 of each file against the list that
  the FOG server sends. It mounts no share.
- It **sources** `fog.postinit` with the `.` builtin. Your script runs in the
  same shell as FOS and sees all of the FOS variables.
- It removes its copy of the scripts, and then it starts the task.

If the fetch or a check fails, the task fails with an error. See
[[kb/troubleshooting/fos-scripts-fetch-failed|FOS Stops With "The postinit scripts from the FOG server failed"]].
The set can hold at most 1000 files, 16 MiB for each file and 64 MiB in
total.

An older FOS ignores `fosscripts=` and keeps reading the share.

When `web=` uses plain `http://`, FOS fetches the scripts from the FOG server
over plain HTTP. It makes the same size and SHA-256 checks. It does not read
the share. Plain HTTP gives no check of who serves the scripts. Use
`https://` for `web=`.

This happens for **every** task type: deploy, capture, wipe, inventory,
Performance Test, and the others. If your script must act on only some tasks,
test `$type` and `$mode` (see the variables below).

FOS runs from memory. A file that your script writes or replaces inside FOS
stays changed until the computer reboots. The next boot starts again from the
unchanged init.

## Add a script

1. Open **Post-download Scripts** in the web UI, and select the **Post-init**
   tab. Pick the storage group. Add a script, for example `myscript.sh`. See
   [Post-download Scripts Editor](https://docs.fogproject.org/en/latest/management/web/post-download-scripts-editor/).
   The editor takes top-level files only. To add a helper file in a
   sub-folder, copy it as root into
   `/opt/fog/fos-scripts/<id>/postinit/` on the FOG server.
2. Add one line to `fog.postinit` that sources your script:

   ```bash
   . ${postinitpath}myscript.sh
   ```

   `${postinitpath}` holds the path of the scripts folder as FOS sees it.

You do not set the file mode. FOS makes every file it fetches executable.

There is one script set for each storage group. FOS reads the set of the
group that the task's storage node belongs to. [Storage Sync](https://docs.fogproject.org/en/latest/management/web/storage-sync/)
decides which groups share one set. A group that uses the central copy reads
the set of the central group. Storage nodes hold no copy.

> [!warning] Put no secret in a script
> Any computer that can reach the FOG server's web port can read every
> post-init and post-download script of every storage group. The scripts were
> readable from the share before, too. So a script must not hold a password,
> an API key or a token. Save the value as a FOS secret, and read it in the
> script, as the next section shows. You can also do the step in the
> deployed operating system, for example a domain join by the FOG client.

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
boot that has a task. A boot with no task, such as a registration, gets none.
See [FOS Secrets](https://docs.fogproject.org/en/latest/management/web/fos-secrets/).

> [!warning] Remove passwords from the old copies on the share
> The upgrade left the scripts that FOS ran before in the old folders on the
> share. Anyone with access to the share can read them. FOS no longer runs
> them, but they stay on the disk. Move each password out of those scripts
> into a [FOS secret](https://docs.fogproject.org/en/latest/management/web/fos-secrets/). Then delete the old
> copies by hand from `/images/postdownloadscripts` and
> `/images/dev/postinitscripts` on each storage node. FOG never deletes
> them for you.

## Variables your script can use

These were read in a lab boot of a Performance Test task:

| Variable | Holds | Example |
|---|---|---|
| `$mac` | the host's primary MAC address | `08:00:27:71:5e:1f` |
| `$hostname` | the host's name in FOG | `fos-perftest` |
| `$type` | `down` for a deploy, `up` for a capture, empty for other tasks | `down` |
| `$mode` | the task for a non-imaging task, empty for a deploy or capture | `perftest`, `wipe`, `inventory` |
| `$osid` | the OS ID of the host's image | `9` |
| `$osfamily` | the OS family the server sends. Empty on a server that does not send it | `windows` |
| `$img` | the image name. It can be empty for a non-imaging task | `win11-lab` |
| `$storage` | the NFS share that FOS mounted | `10.255.20.1:/images/dev/` |
| `$postinitpath` | the scripts folder as FOS sees it | `/imagesinit/postinitscripts/` |

To see every variable in your FOS release, add `printenv | sort` to your
script for one boot.

## Branch on the operating system

Do not test a list of OS IDs, such as `case $osid in 5|6|7|9|10|11)`. That
list breaks each time FOG adds an OS. Test `$osClass` instead. The
[[kb/how-tos/post-download-scripts#Branch on the operating system|post-download page]]
lists each class and its OS IDs.

A post-init script runs before FOS sets `$osClass`, so set it yourself first.
Call `determineOS` only for a deploy or a capture:

```bash
if [[ $type == @(down|up) && -n $osid && $osid != 0 ]]; then
    determineOS "$osid" "$osfamily"
fi
case $osClass in
    win7|winmodern)
        # Windows 7 and later
        ;;
esac
```

The guard matters. `determineOS` stops the task with an error for an OS ID
that FOS does not know. A host with no image gets `osid=0`, so a wipe or an
inventory task on that host would stop. A deploy or a capture already calls
`determineOS` later in the task, so the guarded call adds no new failure.

`$osClass` exists in FOS builds released after 2026-11-10 (fos#204). On an
older FOS, `$osClass` stays empty.

## Example: replace a FOS file for one boot

This script replaces one FOS file, only on one host, and only for a deploy.
The new file is in the scripts folder next to the script:

```bash
#!/bin/bash
# /opt/fog/fos-scripts/<id>/postinit/fix-one-host.sh
[[ $mac == 00:11:22:33:44:55 && $type == down ]] || return 0
cp ${postinitpath}myfile /usr/share/fog/lib/myfile
```

The `cp` runs before the task starts, so the deploy uses the new file. The
same method was tested in the lab: a post-init script replaced
`/bin/fog.perftest`, and the task ran the replacement.

> [!warning] A replaced FOS file does not follow FOS updates
> When you replace a whole FOS file, FOS uses your copy even after a FOS
> update changes the original. An old copy of a file such as `funcs.sh` can
> break a newer FOS. Replace the smallest file that does the job. Check your
> copies again after each FOS update.

## Rules that prevent a failed task

- **Use `return`, not `exit`.** FOS sources your script, so `exit` stops FOS
  itself, and the task never starts.
- **Do not leave a command that waits for input.** The task waits at the
  post-init step until someone presses a key.
- **Keep it short.** The task does not start until the script finishes.
- **Test on one host first.** A test on `$mac`, as in the example, limits the
  script to that host.
- **Do not send your own request to `service/hostinfo.php`.** Each call
  replaces the report token of the task. FOS sends this token with every
  report post, such as inventory and disk health. A post-init script runs
  before these posts. A request that your script builds itself clears the
  token, so every report of that boot is refused. Call `fetchHostInfo` from
  `funcs.sh` instead, and then source `/tmp/hinfo.txt`. `fetchHostInfo`
  keeps the new token for FOS. This applies to a FOG server with the report
  token, and FOS Latest.

## Related

- [[post-download-scripts|Post-download scripts]] run after a deploy.
- [[customize-the-fos-init|Customize the FOS init]] covers a custom init.
- [[kb/troubleshooting/fos-scripts-no-tls-pin|FOS Refuses to Fetch the Scripts — Cannot Verify the TLS Certificate]]
  covers the refusal for a FOG server that FOS cannot verify.
