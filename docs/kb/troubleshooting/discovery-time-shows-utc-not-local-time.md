---
title: Network Discovery Time Shows UTC Instead of Local Time
aliases:
    - Network Discovery Time Shows UTC Instead of Local Time
    - Network Topology Last seen shows UTC
    - Multicast session Last network discovery shows UTC
description: The Network Topology "Last seen" column and the multicast session "Last network discovery" column show UTC, not local time
context_id: discovery-time-shows-utc-not-local-time
tags:
    - 1_6-changes
    - troubleshooting
    - network-discovery
    - web-ui
---

# Network Discovery Time Shows UTC Instead of Local Time

>[!info] Applies to FOG 1.6

## Symptom

The **Last seen** column of the Network Topology page shows the discovery time
in UTC. The CSV export of that page shows the same UTC time. The
**Last network discovery** column of the multicast session page also shows UTC.

The **Network Discovery** tab of the host shows the correct local time.

## Cause

The two pages sent the stored UTC value without converting it to local time.
The stored value is correct. FOG does not change any stored data.

## Fixed in

On `dev-branch` now
([fogproject#2557](https://github.com/FOGProject/fogproject/issues/2557)),
and in stable with the next release. Both pages and the CSV export now show
local time.

## Workaround

Use one of these methods:

- Read the time on the **Network Discovery** tab of the host.
- Add your UTC offset to the time that the page shows.
