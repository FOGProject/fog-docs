---
title: A FOG Client's MAC Address Is in Another Host's Pending MACs
aliases:
    - A FOG Client's MAC Address Is in Another Host's Pending MACs
    - register.php pending MAC
    - Cloned machines share one host
description: A machine whose Windows name matches an existing host gets its MAC addresses added as pending MACs of that host; before FOG 1.8 a pending host took them as primary MACs
context_id: fog-client-mac-in-pending-macs
tags:
    - 1_8-changes
    - troubleshooting
    - fog-client
    - hosts
---

# A FOG Client's MAC Address Is in Another Host's Pending MACs

>[!info] Applies to FOG 1.8 and later

## Symptom

A machine with the FOG Client never shows up under **Hosts → Pending Hosts**.
Its MAC address shows up under **All Pending MACs**, next to the name of a
different host. The client's log keeps calling
`/service/register.php?hostname=<NAME>&mac=<MACs>` between handshakes that
answer "Invalid host".

On a version before FOG 1.8, two machines can end up in one host record. The
host has a second primary MAC address that belongs to another machine.

## Cause

The FOG Client registers a machine under its Windows name. When a host already
has that name, and none of the machine's MAC addresses belongs to that host,
FOG adds the machine's MAC addresses to that host as pending MAC addresses. An
administrator must approve them before they identify the host.

The usual cause is cloned machines that share one Windows name. A machine whose
network cards all changed before its host was approved also lands here.

Before FOG 1.8, a request that named a **pending** host made the machine's first
MAC address a primary MAC address of that host, and changed the host's
description and image. Approving that host then gave the second machine the
host's identity, its tasks and its AD join settings. Any machine on the network
could do this to any pending host by sending its name.

## Fixed in

FOG 1.8 (fogproject#2928). A request that names an existing host, pending or
approved, adds its MAC addresses as pending MAC addresses only. Only a name that
no host has creates a new host. The limit in `FOG_QUICKREG_MAX_PENDING_MACS` now
counts the pending MAC addresses the host already has.

Approving a pending host does not approve its pending MAC addresses.

## Workaround

- Give each machine its own Windows name.
- Under **All Pending MACs**, delete the MAC addresses that belong to another
  machine. Do not approve them. The client registers its own host on its next
  cycle.
- If the MAC addresses really belong to the host (a new network card), approve
  them.

On a version before FOG 1.8, check a pending host's MAC addresses before you
approve it. Two primary MAC addresses on one host mean that two machines share
the record.
