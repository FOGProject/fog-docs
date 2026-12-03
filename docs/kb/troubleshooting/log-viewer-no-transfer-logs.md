---
title: Log Viewer Lists No Transfer Log
aliases:
    - Image Transfer Log missing
    - Sync Path Transfer Log missing
description: The Log Viewer does not list the Image Transfer Log or the Sync Path Transfer Log files that the replicators write
context_id: log-viewer-no-transfer-logs
tags:
    - troubleshooting
    - logs
    - replication
    - storage
---

# Log Viewer Lists No Transfer Log

## Symptom

**Logging → Log Viewer** lists the sync replicator log. In older versions it
also listed the image replicator log. But the **File** list never shows an
`Image Transfer Log` or a `Sync Path Transfer Log` entry. The files are in
`/opt/fog/log` on the master node.

## Cause

The replicator writes one transfer log for each item and node, for example
`fogreplicator.Win10.transfer.node2.log`. The Log Viewer looked for the
name `fogreplicator.log.transfer`. No file has that name, so the viewer
listed none.

## Fixed in

FOG 1.6 dev-branch now. In stable with the next release.

The fixed viewer lists each transfer log as `<item> (<node>)`, for example
`Win10 (node2) Image Transfer Log`.

The sync replicator copies sync items, snapins, and images. The viewer lists
its logs as, for example, `Drivers (node2) Sync Path Transfer Log` and
`Drivers (node2) Snapin Transfer Log`.

## Workaround for older versions

Read the file on the master node:

```bash
ls /opt/fog/log/*.transfer.*.log
tail -n 50 /opt/fog/log/fogreplicator.Win10.transfer.node2.log
```
