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

FOS shows this message during a registration:

```text
Registration stopped: another host has the MAC address of this computer.
```

The old FOG Client tries again later, and the **Create Host** page answers
`The value of mac is already in use`. An import marks the row as failed.

When the database does not answer, an import, an edit or the API says
`FOG could not check which hosts have these MAC addresses. Please try again.`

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
- **FOG could not check:** try again. If the message comes back, check the
  database server.

FOG makes no host in these cases, so you have nothing to clean up. There is one
exception. When another request already uses the new host, or FOG cannot remove
it, FOG keeps it, and FOS adds this line:

```text
The new host stays, because FOG could not remove it safely. Check it in the host list.
```

Then open that host and check its MAC addresses. The error log of the web server
says why FOG kept it.

## Related

- [Registration Stops Because the Name Is Already Used](https://docs.fogproject.org/en/latest/kb/troubleshooting/name-already-used-at-registration/)
