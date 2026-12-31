---
title: Interface Card of a Storage Node Does Not Open
aliases:
    - Storage node VLAN interface card does not open
description: Why a network card on the Information tab of a storage node stays closed when the interface name has a dot, and which other faults the same fix removes
context_id: storage-node-interface-card-does-not-open
tags:
    - troubleshooting
    - storage
---

# Interface Card of a Storage Node Does Not Open

>[!info] FOG 1.8 and later
>The fix is on `dev-branch` now, and in stable with the next release.

## Symptom

On the **Information** tab of a storage node, the card of a network interface
does not open when you click it. The name of the interface has a dot, for
example `eth0.10` for a VLAN.

## Cause

The page used the interface name as the name of the card. The browser reads the
dot as something else, so it did not find the card.

## Fix

Update to a FOG version that has the fix. Updating to `dev-branch` is a
supported way to get it now.

The same fix changes how FOG shows the facts that a storage node sends, such as
its hardware, its versions and its name. FOG now shows them as plain text. HTML
in such a value is not run in your browser.

## Workaround on earlier versions

Read the counters on the node itself:

```
ip -s link show eth0.10
```

## See also

- [Storage Node Management](https://docs.fogproject.org/en/latest/management/web/storage-node/)
