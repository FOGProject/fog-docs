---
title: Post-download Scripts Editor
description: View, edit, check and add the post-download and post-init scripts from the web UI, and how FOG copies them to every storage node
context_id: post-download-scripts-editor
tags:
    - post-download
    - post-init
    - storage
    - storage-node
    - management
    - web-management
    - web-ui
---

# Post-download Scripts Editor

> [!note]
> This page applies to FOG 1.6 dev-branch builds after 2026-12-02.

The **Post-download Scripts** menu shows the scripts that FOS runs as root on
a host. It has two tabs:

| Tab | Folder on the storage node | Entry file |
|---|---|---|
| Post-download | `/images/postdownloadscripts` | `fog.postdownload` |
| Post-init | `/images/dev/postinitscripts` | `fog.postinit` |

FOS runs the entry file. The entry file runs your other scripts. To write the
scripts themselves, see [[kb/how-tos/post-download-scripts|Post Download Scripts]] and
[[kb/how-tos/post-init-scripts|Post-init Scripts]].

> [!warning]
> FOS runs these scripts as root on every host that deploys. A user who can
> edit them can run any command on those hosts. Give `postdownload.edit` only
> to administrators.

## One copy, edited once, copied to every node

FOG keeps **one** copy of the scripts. The setting
`FOG_SCRIPTS_STORAGE_GROUP` (**FOG Configuration > FOG Settings > FOG Storage
Nodes**) names the storage group that holds it. The editor reads and writes
the scripts on the master node of that group. A new install, and an upgrade,
set it to the storage group with the lowest id.

The image replicator then copies the scripts:

- The master of the scripts group copies them to the master of every other
  storage group.
- Each master copies them to the other nodes of its own group.

So you edit a script once, and every node has it after the next replication
pass. The copy runs only when image replication is on
(`IMAGEREPLICATORGLOBALENABLED`) and the FOGImageReplicator service runs on
the master node of the scripts group. With image replication off, no node
gets the change.

> [!important]
> **This is new behavior.** Before this change, FOG did not copy the scripts
> between storage groups, and each node kept the files you put on it by hand.
> After the upgrade:
>
> - A file with the **same name** as a file on the scripts master is
>   **replaced** on every node. This includes the entry files
>   `fog.postdownload` and `fog.postinit`.
> - A file that exists **only on another node** is **kept**. FOG does not
>   delete it.
>
> So a script that you added to one node stays on its disk. But that node's
> `fog.postdownload` is now the master's copy, so the script runs only if the
> master's `fog.postdownload` calls it.

### Before you upgrade: check each node for local changes

For each storage node, compare its `/images/postdownloadscripts` and
`/images/dev/postinitscripts` with the copy on the master of the scripts
group. For each difference, decide:

- **The change is good for every node.** Put it on the scripts master, in the
  editor. FOG copies it everywhere.
- **The change is for that node only.** Put it on the scripts master, in the
  entry file, behind a test of the storage node. FOS sets `$storageip` to the
  IP address of the node that the host deploys from:

```bash
# In fog.postdownload, on the scripts master
if [[ $storageip == 192.168.20.5 ]]; then
    . ${postdownpath}site-b-drivers.sh
fi
```

Keep `site-b-drivers.sh` in the editor too, so that every node has it.

## Permissions

| Permission | Lets a user |
|---|---|
| `postdownload.view` | open the page, read each script, and run **Check** |
| `postdownload.edit` | save, create and delete scripts, and change `FOG_SCRIPTS_STORAGE_GROUP` |

No default role has either permission. Only a user with `*` has them until
you grant them on a role. See [[management/web/roles|Roles]].

A user with `settings.edit` and without `postdownload.edit` sees
`FOG_SCRIPTS_STORAGE_GROUP` disabled. FOG refuses a change to it from the
FOG Settings page, the iPXE menu settings, and the REST API.

## Use the editor

- **Open a script:** click its name in the file list.
- **Check:** runs `bash -n` on the text in the editor and shows each syntax
  error. It also warns about `exit`: FOS sources these scripts, so use
  `return`.
- **Save:** writes the script to the scripts master. If someone saved the
  script after you opened it, FOG refuses the save and tells you. Open the
  script again and make your change again.
- **New script:** enter a name. Names use letters, digits, `.`, `_` and `-`.
  The new script starts with `#!/bin/bash`.
- **Delete:** removes the script from the scripts master. You cannot delete
  an entry file. A deleted script stays on the other nodes, because the copy
  never deletes a file there.

A script can be 256 KB at most.
