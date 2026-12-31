---
title: A Storage Node Loses Its Custom iPXE Files After an Update
aliases:
    - Custom iPXE background gone on storage node
    - refind.conf gone on storage node
    - Custom kernel gone on storage node
description: Why an update of a storage node removes its custom iPXE background, refind.conf, kernel or init, and how to get them back
context_id: storage-node-update-loses-ipxe-files
tags:
    - troubleshooting
    - storage-node
    - updates
    - ipxe
    - kernel
---

# A Storage Node Loses Its Custom iPXE Files After an Update

## Symptom

After an update of a storage node, the node's custom iPXE background,
`refind.conf`, kernel or init is gone. PXE clients that boot from the node no
longer get your file.

## Cause

Older installers did not save these files on a storage node. An update removes
the web folder, and the custom files in `service/ipxe/` go with it. A full
server saved these files first. A node did not.

## Fix

Update the storage node with an installer that has this fix. It saves the files
in `/opt/fog/customizations` on the node before it rebuilds the web folder, and
puts them back afterward. See
[Supported customizations](https://docs.fogproject.org/en/latest/management/server/supported-customizations/#storage-nodes).

The fix does not bring back files that an earlier update removed. Use the
workaround for those.

## Workaround

This also works for a node that still has an older installer.

1. In the backup folder on the node, open `fog_web_<version>.BACKUP`.
   `<version>` is the version that the update installed. For where the backup folder is, see
   [Supported customizations](https://docs.fogproject.org/en/latest/management/server/supported-customizations/#what-is-not-automatically-preserved).
2. Copy the files you lost from its `service/ipxe/` folder back to
   `<webroot>/service/ipxe/`.

Do this **before the next install of the same release**. That install can
replace the backup, and the new copy no longer holds your files.
