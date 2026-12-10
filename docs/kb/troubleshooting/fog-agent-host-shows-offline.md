---
title: FOG Agent Host Shows Offline While the Agent Checks In
aliases:
    - FOG Agent Host Shows Offline While the Agent Checks In
    - Offline Hosts lists a host that is on
    - Hosts Overview Last Seen shows an old date
    - Fleet report says no check-in for a FOG Agent host
description: A host that runs the FOG Agent shows Offline on the Hosts Overview, with an old Last Seen date, while its agent checks in normally
context_id: fog-agent-host-shows-offline
tags:
    - 1_6-changes
    - troubleshooting
    - fog-agent
    - web-ui
---

# FOG Agent Host Shows Offline While the Agent Checks In

>[!info] Applies to FOG 1.6

## Symptom

The **Offline Hosts** card of the Hosts **Overview** lists a host that is on.
The host runs the FOG Agent, and its **Last Agent Check-In** is recent. The
**Last Seen** column for the host shows an old date, or nothing. The IP
column is empty.

The Fleet report can also count the same host under no check-in, with an
empty **Last check-in**.

## Cause

A FOG Agent check-in recorded only the check-in time. It did not mark the host
as reachable, and it did not record the host's IP address. The legacy FOG
Client did both.

FOGPingHosts then pinged the host by its name. When the name does not resolve,
the ping fails, and the host is stored as offline. The **Last Seen** column
showed only the last successful ping, and the Fleet report read only the
legacy FOG Client check-in.

The online and offline states show only when **FOG_HOST_LOOKUP** is on. A new
install turns it on.

## Fixed in

FOG 1.7.0
([fogproject#2671](https://github.com/FOGProject/fogproject/pull/2671))
fixes this. The fix is on `dev-branch` now.

- A FOG Agent check-in marks the host online and records the address that the
  check-in came from.
- FOGPingHosts does not ping a host whose agent checked in since its last
  cycle.
- **Last Seen** shows the newest of the last ping, the last FOG Client
  check-in, and the last FOG Agent check-in.
- The Fleet report uses the newer of the two check-ins.

After the update, the host shows online at its next agent check-in.

## Workaround

Use one of these methods:

- Read **Last Agent Check-In** in the host list. It shows the real state of
  the agent.
- Make the host name resolve in DNS from the FOG server, so the ping can reach
  the host.
