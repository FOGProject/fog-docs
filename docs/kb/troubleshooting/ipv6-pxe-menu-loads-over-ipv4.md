---
title: UEFI IPv6 PXE boot loads the FOG menu over IPv4
aliases:
    - UEFI IPv6 PXE boot loads the FOG menu over IPv4
    - IPv6 PXE falls back to IPv4
    - IPv6 PXE boot uses IPv4
    - snponly.efi loads again and again after IPv6 PXE
description: After a UEFI IPv6 PXE boot on a dual-stack network, iPXE loads the FOG menu over IPv4, or loads the same boot file again and again
context_id: ipv6-pxe-menu-loads-over-ipv4
tags:
    - troubleshooting
    - ipxe
    - ipv6
    - dhcp
    - pxe
---

# UEFI IPv6 PXE boot loads the FOG menu over IPv4

You select the UEFI IPv6 PXE entry in the firmware boot menu. The FOG menu still loads over IPv4.

>[!info] Fixed in FOG 1.6 dev-branch builds after 2026-11-29
>Run the installer again to rewrite `default.ipxe` and the DHCP configuration. An external DHCPv4 server needs the change in [[#Workaround for an external DHCPv4 server]].

## Symptom

The network has IPv4 and IPv6 (dual-stack). The client boots with the UEFI PXE IPv6 entry. These signs show the problem:

- The FOG menu loads, but the Apache access log shows an IPv4 client address for the `boot.php` request.
- The client never reaches the menu. The client loads the same boot file (`snponly.efi`) again and again.

## Cause

The firmware boots iPXE over IPv6. iPXE does not get the DHCP packet of the firmware. So iPXE has no folder to load `autoexec.ipxe` from, and it does not read it. iPXE then configures its own network, and boots the file name from its own DHCPv4 answer.

iPXE asks for that answer with user class `iPXE`. It also sends the firmware vendor class (`PXEClient:Arch:00007`). The old DHCP configuration of FOG (`fog-dnsmasq`, ISC dhcpd and Kea) matched the vendor class, so iPXE got a boot binary as its file name. That starts a new iPXE with no IPv6 state, and the new iPXE boots the same binary again. This is the loop. On a network where the binary is not repeated, the new iPXE boots over IPv4.

The menu also loads over IPv4 when the DHCPv4 answer for iPXE is already `default.ipxe`. `default.ipxe` chose IPv6 only when iPXE had run DHCPv6. When the router advertisement has no M or O flag, iPXE never runs DHCPv6, so it had no sign of IPv6 and used IPv4.

## Fix

Run the installer again. The installer changes these files:

- `default.ipxe` also picks IPv6 when iPXE configured IPv6 itself. This covers a router advertisement that has no M or O flag, where iPXE never runs DHCPv6.
- FOG's own DHCP configuration (`fog-dnsmasq`, ISC dhcpd or Kea) gives a client with user class `iPXE` the file `default.ipxe`. A firmware client keeps its boot binary.
- FOG in proxy DHCP mode (`--dhcp-proxy`, with `fog-dnsmasq`) does the same in its `pxe-service` lines. iPXE reads the PXE menu before it reads the file name, so each firmware entry excludes iPXE, and iPXE gets its own entry with `default.ipxe`.

If a DHCP server of your site also sends a boot file name to iPXE, give iPXE `default.ipxe` there too. See the workaround below.

See [[kb/how-tos/ipv6-network-boot#How default.ipxe picks the family|How default.ipxe picks the family]].

## Workaround for an external DHCPv4 server

On your DHCPv4 server, give a client with user class `iPXE` the file name `default.ipxe`. Give other clients the file name that they got before. Make sure that the rule for the firmware client does not also match iPXE. iPXE sends the same vendor class as the firmware.

ISC dhcpd:

```
class "iPXE" {
    match if exists user-class and option user-class = "iPXE";
    filename "default.ipxe";
}
```

In each of your other PXE classes, add `and (not exists user-class or option user-class != "iPXE")` to the `match if` line.

Kea DHCPv4. Put this class first in `client-classes`:

```
{
    "name": "ipxe",
    "test": "substring(option[77].hex,0,4) == 'iPXE'",
    "boot-file-name": "default.ipxe"
}
```

In each of your other PXE classes, start the `test` with `not member('ipxe') and `.

dnsmasq:

```
dhcp-userclass=set:fog-ipxe,iPXE
dhcp-boot=tag:fog-ipxe,default.ipxe,,192.168.0.1
```

Use the address of the FOG server in place of `192.168.0.1`. Add `tag:!fog-ipxe,` to each of your other `dhcp-boot` lines.

See also [[kb/how-tos/ipv6-network-boot|Boot FOG over IPv6]].
