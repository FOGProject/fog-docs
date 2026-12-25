---
title: Hardware of a Host Is Old on One Server
aliases:
    - Hardware of a host is old on one server
    - Remote FOG Servers inventory not updated
description: The checks, in order, when the hardware inventory of a host is old on one of several paired FOG servers
context_id: remote-hardware-old-on-one-server
tags:
    - troubleshooting
    - kb
    - web-ui
    - remote-fog-servers
    - 1_9-changes
---

# Hardware of a Host Is Old on One Server

>[!info] Applies to FOG 1.9 and later

## Symptom

A host reported new hardware to one FOG server. Another FOG server still shows
the old hardware.

## Checks

In this list, the **collector** is the server that got the hardware report. The
**receiver** is the server with the old hardware. Check in this order.

- **Versions.** Update the collector, the receiver and the owner of the host to
  the same FOG 1.9 build.
- **New report.** After an update, the host must report its hardware again. A
  FOG Agent gets a request for a new report. Without the agent, run a hardware
  inventory task on the collector.
- **Host on the collector.** A host of another server must come from **Apply
  source export** or [[remote-fog-servers#Bind an existing host|a bind]]. It
  must not be pending.
- **Source token.** Its user needs `host.view` on the collector, with the host
  in their sites.
- **Pairing.** The receiver must pair with the collector itself. A pairing with
  the owner of the host is not enough.
- **Apply.** Click **Apply source export** for the collector, or check its
  **Scheduled Apply**. The schedule needs **Hosts, MAC addresses, and
  inventory**.
- **Group limit.** With **Source group IDs** set, the host must be in one of
  those groups on the collector.
- **Host on the receiver.** The host must exist and not be pending. It must be
  the receiver's own host, or bound to the host of its owner.
- **User on the receiver.** The user of the Apply needs `host.edit`, with the
  host in their sites. For a schedule, this is the **Run as** user.
- **Time.** FOG writes only a report that is strictly newer than the inventory
  on the receiver.
- **Clocks.** Check NTP on all servers. A report more than five minutes ahead
  is a conflict:
  `The collection time is more than five minutes ahead of this server.`
- **Conflicts.** Read the report of **Apply source export**. A `Conflict:
  inventory` line means that FOG did not write that inventory. A hardware value
  that a person changed on the receiver can cause it.

## See also

- [[remote-fog-servers#Hardware reports between servers|Hardware reports between servers]]
