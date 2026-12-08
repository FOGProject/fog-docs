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


> [!note]
> On FOG 1.6 and later, the **Post-download Scripts** menu also edits the
> post-init scripts. [[management/web/storage-sync|Storage Sync]] copies them
> to other storage groups and to the storage nodes. On a group that opted in,
> the central group's `fog.postinit` replaces the local one. See
> [[management/web/post-download-scripts-editor|Post-download Scripts Editor]].
> The editor also keeps the earlier versions of each script. See
> [[management/web/post-download-scripts-editor#Script history|Script history]].
> The history keeps a full copy of every version, so keep credentials out of
> these scripts.

## Which customization do you need?

Use the first row that does the job. Each row down is more work to keep
current.

| You want to | Use | It lives in |
|---|---|---|
| Change a deployed computer after imaging (drivers, boot entries, config files) | [[post-download-scripts\|Post-download script]] | `/images/postdownloadscripts/` |
| Change FOS itself before a task: add a tool, replace a FOS file, set a variable, prepare a disk | **Post-init script** (this page) | `/images/dev/postinitscripts/` |
| Change FOS before the network or the post-init step starts, or change it on a computer that cannot reach the storage node | [[customize-the-fos-init\|Custom init]] | a custom init file plus the host's **Host Init** field |

A custom init is a copy of FOS that you must build again for every FOS
release. A post-init script applies to whatever FOS release boots. Use a
custom init only when a script cannot do the job.

## How it works

The installer creates the entry script on each storage node:

```
/images/dev/postinitscripts/fog.postinit
```

The installer writes this file only when it is missing. An update does not
change it.

At the start of every task, FOS does these steps:

- It mounts the storage node's `/images/dev/` share over NFS.
- It **sources** `fog.postinit` with the `.` builtin. Your script runs in the
  same shell as FOS and sees all of the FOS variables.
- It unmounts the share, and then it starts the task.

An HTTPS deploy is different. When the node has **Serve images over HTTPS**
on and the deploy uses HTTPS, FOS does these steps:

- It reads every regular file in the scripts folder from the node over HTTPS.
  It mounts no share. It checks the size and the SHA-256 of each file against
  the list that the node sends.
- It stores the files in memory, with mode 755, and sources `fog.postinit`
  from there. With no `fog.postinit` in the folder, it sources nothing.
- It removes the files, and then it starts the task.

The node does not send a symlink. The caps are 1000 files, 16 MiB for one file
and 64 MiB in total. Any failure, such as a cap, a changed file or an HTTP
error, fails the task. FOS does not fall back to NFS. See
[[kb/reference/https-deploy#Post-init and post-download scripts|HTTPS Image Deploy]].
This applies to a FOG 1.6 server from `dev-branch` after 2026-12-08, and FOS
Latest. An older FOS reads the scripts over NFS, as before. A newer FOS with an
older FOG server fails every HTTPS deploy with the line
`the node does not serve the scripts over HTTPS (HTTP 404); update the FOG server`.

This happens for **every** task type: deploy, capture, wipe, inventory,
Performance Test, and the others. If your script must act on only some tasks,
test `$type` and `$mode` (see the variables below).

FOS runs from memory. A file that your script writes or replaces inside FOS
stays changed until the computer reboots. The next boot starts again from the
unchanged init.

## Add a script

1. Put your script in `/images/dev/postinitscripts/` on the storage node. For
   example: `/images/dev/postinitscripts/myscript.sh`.
2. Add one line to `fog.postinit` that sources your script:

   ```bash
   . ${postinitpath}myscript.sh
   ```

   `${postinitpath}` holds the path of the scripts folder as FOS sees it.

3. Make the files readable to everyone. FOS reads them over NFS, or over
   HTTPS through the web server on an HTTPS deploy.

If you have more than one storage node, the same files must be on each node
that runs tasks. FOS reads the scripts from the node that the task uses. On
FOG 1.6 and later, the master node of each group copies the folder to the
other nodes of its group.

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
| `$storage` | the NFS share of the node. On an HTTPS deploy, FOS mounts no share for the post-init scripts | `10.255.20.1:/images/dev/` |
| `$postinitpath` | the scripts folder as FOS sees it. On an HTTPS deploy, it is the copy in memory, at the same path | `/imagesinit/postinitscripts/` |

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
# /images/dev/postinitscripts/fix-one-host.sh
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
