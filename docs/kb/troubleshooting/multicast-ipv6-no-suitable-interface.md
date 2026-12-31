---
title: IPv6 multicast fails with "No suitable network interface found"
aliases:
    - IPv6 multicast fails with "No suitable network interface found"
    - "No suitable network interface found"
    - Upgraded FOG server runs an old udp-sender
description: After an upgrade, FOG can run an old udp-sender with no IPv6 support, so an IPv6 multicast session does not start
context_id: multicast-ipv6-no-suitable-interface
tags:
    - troubleshooting
    - multicast
    - ipv6
    - installer
---

# IPv6 multicast fails with "No suitable network interface found"

An IPv6 multicast session does not start on an upgraded FOG server. An IPv4 session on the same server works.

>[!info] Fixed in FOG 1.7.0
>Update the server, then run the installer again. FOGProject/fogproject#2420.

## Symptom

`/opt/fog/log/multicast.log.udpcast.<session id>` shows:

```
Udp-sender 20230924
No suitable network interface found
The following interfaces are available:
	lo	127.0.0.1
	eno2	10.255.20.1
```

The list has only IPv4 addresses, even when the server has an IPv6 address.

## Cause

FOG runs `/usr/local/sbin/udp-sender`. The installer builds udpcast, but its `make install` put the new udp-sender in `/sbin`. On a server that already had a udp-sender file at `/usr/local/sbin`, the installer kept that old file. The old udp-sender has no IPv6 support.

A fresh install is not affected. There, `/usr/local/sbin/udp-sender` is a link to the new file.

To check a server:

```
ls -l /usr/local/sbin/udp-sender
```

A link is correct. A plain file with an old date is the problem.

## Fix

Update the server, then run the installer again. The installer now installs udp-sender to `/usr/local/sbin`. Then restart the multicast service:

```
systemctl restart FOGMulticastManager
```

## Workaround for an older installer

The installer put the new udp-sender in `/sbin`. Replace the old file with a link to it, then restart the service:

```
ln -sf /sbin/udp-sender /usr/local/sbin/udp-sender
systemctl restart FOGMulticastManager
```

## Related

- [Multicast over IPv6](https://docs.fogproject.org/en/latest/management/web/multicast/#multicast-over-ipv6)
- [IPv6 network boot](https://docs.fogproject.org/en/latest/kb/how-tos/ipv6-network-boot/)
