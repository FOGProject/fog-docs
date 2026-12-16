---
title: Registration Stops Because the Name Is Already Used
aliases:
    - Registration Stops Because the Name Is Already Used
    - "Quick registration stopped: a host with this name already exists"
    - Hostname already used, please try again
    - refused another storage node already has the name this node would register under
description: From FOG 1.8, a registration or a storage node install that would take the name of an existing host or node stops instead of overwriting it
context_id: name-already-used-at-registration
tags:
    - 1_8-changes
    - troubleshooting
    - registration
    - storage
---

# Registration Stops Because the Name Is Already Used

>[!info] Applies to FOG 1.8 and later

## Symptom

One of these messages:

- FOS quick registration: *"Quick registration stopped: a host with this name already exists. Rename that host or change the quick registration name pattern."*
- FOS full registration: *"Hostname already used, please try again"*
- The storage node installer: *"refused: another storage node already has the name this node would register under; rename that node in Storage Management, then re-run the installer"*

On a version before FOG 1.8 there is no message. Instead, an existing host
changes: it gets another machine's MAC address as a primary MAC address, and
its image, groups, snapins and inventory change. Or an existing storage node
record gets the new node's address, paths and credentials.

## Cause

Each host and each storage node has a unique name. A new registration took the
name of one that already exists, and the save wrote over the existing record
instead of failing.

Quick registration takes the name in one of these ways:

- From the name pattern, `FOG_QUICKREG_SYS_NAME` in **FOG Configuration →
  FOG Settings → FOG Quick Registration** (a registration profile can set its
  own). A pattern without `*` gives every machine the same
  name, so the second machine hit the first one's host.
- From the machine's MAC address. A host can keep a name made from a MAC address
  it no longer has, for example after a network card swap.

The storage node installer falls back to the node's IP address as its name. An
older node record can still have that name after it moved to another address.

## Fixed in

FOG 1.8 (fogproject#2928). Each create now adds a new record only. When the name
is taken, the registration or the install stops, and nothing is written. The
same holds for a race between two creates: the second one stops.

The other creates that work the same way from FOG 1.8:

- The fog-agent enrollment answers 409 `enrollment_host_name_taken`, and the agent
  picks a free name on its next poll.
- **Hosts → Add to new group** answers *"Could not create the group"*.
- **Storage Node → Addresses** answers *"This storage node already has that
  address"*.
- **FOS Secrets → Add** answers *"A secret with this name exists. Use Replace
  value."*

## Workaround

- For quick registration, put `*` in the name pattern, so each machine gets a new
  number. Or rename the existing host.
- For a host named after a MAC address it no longer has, rename that host or
  delete it.
- For the storage node installer, rename the existing node in **Storage
  Management**, then run the installer again.

On a version without the fix, check that no host or node already has the name
before you register or install.
