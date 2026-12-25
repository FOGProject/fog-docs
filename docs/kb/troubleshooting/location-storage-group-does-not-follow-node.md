---
title: Location Storage Group Does Not Follow the Storage Node
aliases:
    - A location's storage group does not follow its storage node
    - Location Storage Group Does Not Follow the Storage Node
description: Why the Location form does not change the storage group when you choose a storage node, and which version fixes it
context_id: location-storage-group-does-not-follow-node
tags:
    - troubleshooting
    - plugins
    - storage
---

# Location Storage Group Does Not Follow the Storage Node

>[!info] FOG 1.8 and earlier
>FOG 1.9 removes the Location plugin. See
>[[management/web/location#Move from the Location plugin|Move from the Location plugin]].

## Symptom

In the Location form, you choose a **Storage Node**. The **Storage Group** does
not change to the group of that node. When you choose another **Storage Group**,
the node of the old group stays selected.

## Cause

The form asked the wrong address for the storage group and the storage nodes.

## Fixed in

fog-plugins v1.6.46 or later.

## Workaround

Choose both **Storage Group** and **Storage Node** by hand.

## See also

- [[management/web/location|Location Plugin]]
