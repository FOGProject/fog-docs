---
title: Client that booted over IPv4 cannot mount IPv6 storage — Network is unreachable
aliases:
    - Client that booted over IPv4 cannot mount IPv6 storage — Network is unreachable
    - IPv6 multicast on a dual-stack storage node fails at the mount
description: A FOS client that booted over IPv4 fails to mount a storage node that FOG gives as an IPv6 address
context_id: ipv4-boot-ipv6-storage-network-unreachable
tags:
    - troubleshooting
    - fos
    - nfs
    - ipv6
    - multicast
---

# Client that booted over IPv4 cannot mount IPv6 storage — Network is unreachable

>[!info] Fixed in the next FOS release
>On **Imaging > Boot > Kernels & Inits** (**FOG Configuration > Kernel Update** in FOG 1.8.0 and earlier), install the latest init when it is released. FOGProject/fos#236.

## Symptom

The client boots over IPv4. FOG gives it the storage node as an IPv6 address. The task then stops at the mount:

```
 * Mounting File System..............................Failed
Could not mount images folder (/bin/fog.download)
    Reason: mount: mounting [fd00:f06:0:1::1]:/images/ on /images failed: Network is unreachable
```

This happens most often with a multicast task whose **IP family** is IPv6, on a dual-stack storage node. It also happens with **Auto** when the storage node **IP Address** is an IPv6 address.

## Cause

FOS keeps IPv6 off after a boot over IPv4. The client has only an IPv4 address, so it cannot reach an IPv6 storage address.

The fixed FOS checks the storage address before each NFS mount. When it is an IPv6 address, FOS turns IPv6 on for the network card, and IPv4 stays on. FOS then gets an IPv6 address from DHCPv6 or from the router advertisement.

## Workaround for older FOS builds

Use one of these:

- Set the **IP family** of the multicast task to **IPv4** or **Auto**, with an IPv4 storage node **IP Address**.
- Boot the client over IPv6. Select the UEFI PXE IPv6 entry in the firmware boot menu.

## Related

- [Multicast IP family](https://docs.fogproject.org/en/latest/management/web/multicast/#multicast-ip-family)
- [IPv6 network boot](https://docs.fogproject.org/en/latest/kb/how-tos/ipv6-network-boot/)
- [IPv6 Client Cannot Mount Storage by Name — Network is unreachable](https://docs.fogproject.org/en/latest/kb/troubleshooting/ipv6-storage-by-name-network-unreachable/)
