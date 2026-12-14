---
title: Client cannot mount the image share over IPv4 — Network is unreachable
aliases:
    - Client cannot mount the image share over IPv4 — Network is unreachable
    - Could not mount images folder (/bin/fog.download) Network is unreachable
description: A FOS client has no IPv4 route to an IPv4 storage node address when it mounts the image share
context_id: ipv4-storage-network-unreachable
tags:
    - troubleshooting
    - fos
    - nfs
    - ipv4
    - multicast
---

# Client cannot mount the image share over IPv4 — Network is unreachable

>[!info] Fixed in the next FOS release
>The fix is in the FOS release after 2026-12-14. On **FOG Configuration > Kernel Update**, install the latest kernel and init when they are released.

## Symptom

The task stops at the mount of the image share:

```
Could not mount images folder (/bin/fog.download)
Reason: mount: mounting 192.168.0.1:/images/ on /images failed: Network is unreachable (fog.download)
```

In a multicast session, one client can fail with this error while the other clients keep going.

## Cause

The client had no IPv4 route to the IPv4 storage node address when FOS mounted the image share. There are two cases:

- The PC booted over IPv6. FOS had only an IPv6 address.
- The PC booted over IPv4 and lost its IPv4 address or route during the task. A link drop or a DHCP problem on that one client is likely.

The fixed FOS handles each case before it gives up:

- For a PC that booted over IPv6, FOS asks for an IPv4 lease on the IPv6 interface.
- For a PC that booted over IPv4, FOS tells its running IPv4 DHCP client to renew. The renew sets the address and the default route again.
- When the mount fails with "unreachable", FOS tries the mount two more times.

When the mount still fails, the error report includes a `Network state:` section. The section lists the links, the addresses, the IPv4 and IPv6 routes, the route to the storage address, the running DHCP clients, and recent kernel network messages.

## Workaround for older FOS builds

1. Restart the task for the failed host.
2. Check the cable and the switch port of that host.
3. Check the DHCP lease of that host.

## Report the failure

When you report this failure, include the `Network state:` section of the error report. On the multicast session page, click the `Failed` state of the host to read the report. See [[1.6/management/web/multicast#Read the failure report of a host|Read the failure report of a host]].

## Related

- [[ipv4-boot-ipv6-storage-network-unreachable|Client that booted over IPv4 cannot mount IPv6 storage — Network is unreachable]]
- [[ipv6-storage-by-name-network-unreachable|IPv6 Client Cannot Mount Storage by Name — Network is unreachable]]
