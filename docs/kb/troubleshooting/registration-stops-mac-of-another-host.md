---
title: Registration Stops Because Another Host Has the MAC Address
aliases:
    - Registration Stops Because Another Host Has the MAC Address
    - "Registration stopped: another host has the MAC address of this computer"
    - FOG could not check which hosts have these MAC addresses
description: A registration stops instead of taking a MAC address from another host, and what to do then
context_id: registration-stops-mac-of-another-host
tags:
    - 1_8-changes
    - troubleshooting
    - registration
    - hosts
---

# Registration Stops Because Another Host Has the MAC Address

>[!info] Applies from the January 11, 2027 stable release

## Symptom

FOS shows one of these messages during a registration:

```text
Registration stopped: another host has the MAC address of this computer.
FOG could not check which hosts have these MAC addresses. Please try again.
```

The old FOG Client tries again later, and the **Create Host** page answers
`The value of mac is already in use`. An import marks the row as failed.

## Cause

A MAC address belongs to one host only.

- **Another host has the address:** two registrations of the same computer ran at
  the same moment, or somebody added the address to a host in the meantime. A
  shared USB network adapter or dock can also cause it.
- **FOG could not check:** the database did not answer.

Before this release, the address could move to the new host without a message.
The other host then lost it.

## Fix

- **Another host has the address:** search for the address on the **Hosts** page
  and in the list of pending hosts. If that host is this computer, it is
  registered already. If the address is on the wrong host, delete it there, and
  register again.
- **FOG could not check:** register again. If the message comes back, check the
  database server.

FOG makes no host in these cases, so you have nothing to clean up. You can still
move an address to another host on the **MAC/WOL** tab.

## Related

- [[kb/troubleshooting/name-already-used-at-registration|Registration Stops Because the Name Is Already Used]]
