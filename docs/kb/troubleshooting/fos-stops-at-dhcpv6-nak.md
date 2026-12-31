---
title: FOS stops at network setup with "received DHCP NAK"
aliases:
    - FOS stops at network setup with "received DHCP NAK"
    - "udhcpc6: received DHCP NAK (32)"
    - FOS hangs on DHCPv6
    - FOS DHCPv6 NoAddrsAvail
description: On an IPv6 network, FOS repeats "udhcpc6 received DHCP NAK" and never continues, because the DHCPv6 server has no address for it
context_id: fos-stops-at-dhcpv6-nak
tags:
    - troubleshooting
    - fos
    - ipv6
    - dhcp
---

# FOS stops at network setup with "received DHCP NAK"

FOS starts, but its network setup never ends on an IPv6 network.

>[!info] Fixed in FOS builds after 2026-11-30
>On **Imaging > Boot > Kernels & Inits** (**FOG Configuration > Kernel Update** in FOG 1.8.0 and earlier), install the latest init.

## Symptom

The FOS console repeats these lines and does not continue:

```
udhcpc6: sending discover
udhcpc6: received DHCP NAK (32)
```

A packet capture shows that the DHCPv6 server answers with status 2, `NoAddrsAvail`.

## Cause

The DHCPv6 server has no address for FOS. Two setups cause this:

- FOG's own stateless mode, `--dhcp6-stateless`. It has no address pool.
- A stateful pool that only PXE clients can use, for example a pool limited to a tag that FOS does not get. FOG's own `--dhcp6-boot-only` is such a pool. See [DHCPv6 addresses for network boot clients only](https://docs.fogproject.org/en/latest/kb/how-tos/ipv6-network-boot/#dhcpv6-addresses-for-network-boot-clients-only).

FOS first asks DHCPv6 for an address. When none comes, it is meant to fall back to SLAAC. The DHCPv6 client in BusyBox 1.37 restarts its attempts on every `NoAddrsAvail` reply, so it never gives up, and the fallback never runs.

FOS now stops the DHCPv6 request after 10 seconds and continues with its SLAAC address.

FOS builds after 2026-12-14 first wait up to 4 seconds for a SLAAC address. When one comes up, FOS prints `Using the SLAAC address on <interface>` and sends no DHCPv6 address request. So the NAK lines and the 10-second wait do not occur. A DHCPv6-only network gives no SLAAC address, so FOS still asks DHCPv6 for an address there.

## Workaround for an older init

Give FOS a stateful DHCPv6 address. With fog-dnsmasq, use a stateful pool for all clients: `--dhcp6-range START,END`, alone or with `--dhcp6-slaac`.

## Related

- [IPv6 network boot](https://docs.fogproject.org/en/latest/kb/how-tos/ipv6-network-boot/)
