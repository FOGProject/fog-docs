---
title: Client that booted over IPv6 cannot mount IPv4 storage — Network is unreachable
aliases:
    - Client that booted over IPv6 cannot mount IPv4 storage — Network is unreachable
    - Could not mount images folder (/bin/fog.download) Network is unreachable
description: A FOS client that booted over IPv6 fails to mount a storage node that FOG gives as an IPv4 address
context_id: ipv4-storage-network-unreachable
tags:
    - troubleshooting
    - fos
    - nfs
    - ipv4
    - multicast
---

# Client that booted over IPv6 cannot mount IPv4 storage — Network is unreachable

>[!info] Fixed in FOS Latest from 2026-12-14 (EXP_20261213-155550)
>On **Imaging > Boot > Kernels & Inits** (**FOG Configuration > Kernel Update** in FOG 1.8.0 and earlier), install the latest kernel and init.

## Symptom

The task stops at the mount of the image share:

```
Could not mount images folder (/bin/fog.download)
Reason: mount: mounting 192.168.0.1:/images/ on /images failed: Network is unreachable (fog.download)
```

## Cause

The PC booted over IPv6 (`ipv6boot=1`), so FOS had only an IPv6 address. The storage node address is an IPv4 address. The client had no IPv4 route to it when FOS mounted the image share.

The fixed FOS handles this before it gives up:

- FOS asks for an IPv4 lease on the interface that has IPv6. IPv6 stays on.
- When the mount fails with "unreachable", FOS tries the mount two more times.

When the mount still fails, the error report includes a `Network state:` section. The section lists the links, the addresses, the IPv4 and IPv6 routes, the route to the storage address, the running DHCP clients, and recent kernel network messages.

## Workaround for older FOS builds

Use one of these:

- Give the storage node an IPv6 address in FOG.
- Boot that host over IPv4.

## Report the failure

When you report this failure, include the `Network state:` section of the error report. On the multicast session page, click the `Failed` state of the host to read the report. See [Read the failure report of a host](https://docs.fogproject.org/en/latest/management/web/multicast/#read-the-failure-report-of-a-host).

## Related

- [[ipv4-boot-ipv6-storage-network-unreachable|Client that booted over IPv4 cannot mount IPv6 storage — Network is unreachable]]
- [IPv6 Client Cannot Mount Storage by Name — Network is unreachable](https://docs.fogproject.org/en/latest/kb/troubleshooting/ipv6-storage-by-name-network-unreachable/)
