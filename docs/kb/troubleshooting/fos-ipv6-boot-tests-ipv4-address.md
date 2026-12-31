---
title: After an IPv6 boot, FOS tests the FOG server at its IPv4 address
aliases:
    - After an IPv6 boot, FOS tests the FOG server at its IPv4 address
    - "Either DHCP failed or we were unable to access http://192.168.0.1/fog//index.php for connection testing."
    - FOS repeats DHCPv6 after an IPv6 PXE boot
description: After an IPv6 PXE boot, FOS makes three IPv6 attempts that cannot reach a FOG server address that is IPv4, before it uses IPv4
context_id: fos-ipv6-boot-tests-ipv4-address
tags:
    - troubleshooting
    - fos
    - ipv6
---

# After an IPv6 boot, FOS tests the FOG server at its IPv4 address

The client boots over IPv6. FOS then repeats its IPv6 network setup and tests the FOG server at an IPv4 address.

>[!info] Fixed in FOS builds after 2026-12-01
>On **Imaging > Boot > Kernels & Inits** (**FOG Configuration > Kernel Update** in FOG 1.8.0 and earlier), install the latest init.

## Symptom

The FOS console shows an IPv6 setup, then a failed test of an IPv4 address. This repeats:

```
udhcpc6: sending info request
Adding DNS server fd71:6a85:f038:0001:0000:0000:0000:0001.
Either DHCP failed or we were unable to access http://192.168.0.1/fog//index.php for connection testing.
Waiting for Spanning Tree timeout on eno1...
```

The `udhcpc6: received DHCP NAK` lines before it come from a DHCPv6 server with no address for FOS. FOS then uses its SLAAC address. FOS builds after 2026-12-14 use the SLAAC address first, so they print no NAK lines. See [[fos-stops-at-dhcpv6-nak|FOS stops at network setup with "received DHCP NAK"]].

## Cause

The boot menu gives FOS the FOG server address as `web=` on the kernel line. It is the **FOG_WEB_HOST** setting. Here it is an IPv4 address, `192.168.0.1`.

After an IPv6 boot, FOS makes three IPv6 attempts first. An IPv6 attempt has no IPv4 address, so it cannot reach an IPv4 server address. Each IPv6 attempt fails, even with a good IPv6 address. FOS then makes its IPv4 attempts. The loop is not endless. It is three IPv6 attempts, then three IPv4 attempts.

The doubled slash in `/fog//index.php` does no harm. The web server reads it as `/fog/index.php`.

FOS now skips its IPv6 attempts when the server address is IPv4. It uses IPv4 at once, and it shows:

```
The FOG server address in http://192.168.0.1/fog/ is an IPv4 address, so FOS uses IPv4.
```

## Keep FOS on IPv6

Set **FOG_WEB_HOST** to a DNS name with an A record and an AAAA record. Then FOS reaches the web server over IPv6 after an IPv6 boot. The storage node **IP Address** decides the family of the NFS image mount. See [IPv6 network boot](https://docs.fogproject.org/en/latest/kb/how-tos/ipv6-network-boot/).

## Workaround for an older init

Wait. After the three IPv6 attempts, FOS uses IPv4 and continues. Or set **FOG_WEB_HOST** to a name, as above.

## Related

- [IPv6 network boot](https://docs.fogproject.org/en/latest/kb/how-tos/ipv6-network-boot/)
- [[fos-stops-at-dhcpv6-nak|FOS stops at network setup with "received DHCP NAK"]]
