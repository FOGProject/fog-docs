---
title: Boot FOG over IPv6
aliases:
    - Boot FOG over IPv6
    - IPv6 PXE
    - IPv6 network boot
description: What the network must provide for a client to boot FOG over IPv6, and what the FOG installer does for IPv6
context_id: ipv6-network-boot
tags:
    - how-to
    - pxe
    - ipxe
    - ipv6
    - dhcp
    - certificates
    - 1_6-changes
---

# Boot FOG over IPv6

>[!info] FOG 1.6 and later
>This page applies to FOG 1.6 and later. FOG 1.5 does not support IPv6 network boot.

A UEFI client can boot FOG over an IPv6 network. The installer prepares the FOG server for it. The network must supply the rest.

If a Secure Boot client waits for DHCP or stops on the wrong NIC, read [[secure-boot-dhcp-ipv6-router-advertisement|Secure Boot Client Stops on the Wrong NIC or Waits for DHCP]].

## What the network must provide

Two services must run on the client network.

- **Router advertisements.** Use `radvd` or the router. With `--dhcp-engine dnsmasq`, FOG can send them itself with `--dhcp6-ra` (FOG 1.6 dev-branch builds after 2026-11-29).
- **DHCPv6 with the boot file URL.** The server sends the URL in option 59.

You have two choices for DHCPv6.

- Use FOG's own server. Pass `--dhcp6-range START,END` to the installer. See [[1.6/installation/server/command-line-options|Fog installer command line options]].
- With `--dhcp-engine dnsmasq`, pass `--dhcp6-stateless` instead for DHCPv6 with no address pool. Clients take their address from SLAAC and get the boot file URL from FOG. Many UEFI firmwares ask DHCPv6 for an address before they boot, so test your clients before you rely on it.
- Use the DHCPv6 server of your site. Configure it to send option 59.

The `--dhcp6-range` option writes `/etc/kea/kea-dhcp6.conf`. The server needs an IPv6 address in the same /64 as the range. The installer opens 547/udp.

With `--dhcp-engine dnsmasq`, FOG's own `fog-dnsmasq` service serves the DHCPv6 range instead of Kea. The installer adds the range and the option 59 boot URLs to `/etc/fog/dnsmasq.conf`. It does not install Kea DHCPv6, and it stops a Kea DHCPv6 that an earlier install started. This applies to FOG 1.6 dev-branch builds after 2026-11-28.

By default the configuration sends no DNS servers. An IPv6-only client then cannot look up a server name. Add `--dhcp6-dns` with one or more IPv6 DNS server addresses, for example `--dhcp6-dns fd00::53,fd00::54`. The installer adds them as DHCPv6 option 23. The installer keeps the value across upgrades.

## Name the FOG server in DNS

Give the FOG server and each storage node a DNS name. Add an A record and an AAAA record for each name. Use that name as the server address in FOG.

A literal IPv6 address also works. The name is recommended. It survives an address change, and it works for IPv4 clients.

With `--dhcp-engine dnsmasq`, the `--dnsmasq-dns` option makes `fog-dnsmasq` serve both records for the FOG server name. DHCPv6 clients then get the FOG server as their DNS server. Any `--dhcp6-dns` servers become the servers FOG forwards other names to. This applies to FOG 1.6 dev-branch builds after 2026-11-28.

With `--dnsmasq-domain D`, the domain name D itself also resolves to the FOG server. Before, only the host names under D resolved. This applies to FOG 1.6 dev-branch builds after 2026-11-29.

## IPv6 address modes with fog-dnsmasq

With `--dhcp-engine dnsmasq` and `--dhcp6-ra`, you choose how clients get an IPv6 address. The mode sets the flags in the router advertisement. These modes apply to FOG 1.6 dev-branch builds after 2026-11-29.

| Mode | Installer options | Router advertisement flags | Client addresses |
|---|---|---|---|
| Stateful DHCPv6 | `--dhcp6-range START,END` | M (managed) | A DHCPv6 address |
| Stateless + SLAAC | `--dhcp6-stateless` | A (autonomous) and O (other) | A SLAAC address. FOG sends the boot file URL and DNS servers. |
| Stateful + SLAAC | `--dhcp6-range START,END` and `--dhcp6-slaac` | M, O and A | A DHCPv6 address and a SLAAC address |

`--dhcp6-slaac` has these requirements:

- It needs `--dhcp-engine dnsmasq`.
- It needs a stateful `--dhcp6-range`.
- It needs `--dhcp6-ra`, because it only changes the router advertisement that FOG sends.
- It does not work with `--dhcp6-stateless`. Stateless mode already uses SLAAC.

The installer refuses a `--dhcp6-slaac` that cannot work. A saved setting that can no longer work is dropped, and the installer prints a note. To go back to stateful DHCPv6 only, run the installer with `--no-dhcp6-slaac`. See [[1.6/installation/server/command-line-options|Fog installer command line options]].

### DHCPv6 addresses for network boot clients only

With `--dhcp6-boot-only`, the DHCPv6 range gives addresses only to network boot
clients. Every other client takes a SLAAC address. This applies to FOG 1.6
dev-branch builds from 2026-12-04, with dnsmasq or Kea.

A client is a network boot client when it sends one of these in its DHCPv6
Solicit:

- the iPXE user class (option 15), or
- a client architecture (option 61) of 7 or 9 (UEFI x64) or 11 (UEFI ARM64).

Other clients get `NoAddrsAvail` when they ask for an address. They still get
the DNS servers from DHCPv6. A client with an IPv6
[[management/web/network#Reservations|reservation]] still gets its reserved
address, but no boot file unless it is a network boot client. All network boot clients share one pool. The
client architecture still picks the boot file, as it does without this option.
The pool is the main DHCPv6 range only. An [[management/web/network#IPv6 scopes|IPv6 scope]]
still gives addresses to every client.

`--dhcp6-boot-only` has these requirements:

- It needs `--dhcp-engine dnsmasq` or `--dhcp-engine kea`.
- It needs a stateful `--dhcp6-range`. It does not work with `--dhcp6-stateless`.
- With dnsmasq and `--dhcp6-ra`, it needs `--dhcp6-slaac`. Without the A flag,
  the clients outside the pool get no address at all.
- With Kea, or with dnsmasq without `--dhcp6-ra`, FOG sends no router
  advertisement. Your router must send both the M and A flags. FOG cannot check
  this.

The router advertisement flags apply to the whole network. So every client
that is not a network boot client still sends a DHCPv6 Solicit, and gets
`NoAddrsAvail`. That is expected.

FOS sends neither the iPXE user class nor a client architecture, so it gets no
DHCPv6 address in this mode. A FOS init from 2026-11-30 or later stops asking
after 10 seconds and uses its SLAAC address. An older init never stops. See
[[fos-stops-at-dhcpv6-nak|FOS stops at network setup with "received DHCP NAK"]].

Firmware that sends another client architecture gets no address in this mode.
That includes UEFI IA32 (6) and UEFI HTTP boot (16, 19). FOG gives a `tftp://`
boot file URL only, so UEFI HTTP boot is not supported in any mode.

On dnsmasq, a client that lists more than one architecture in option 61 is
matched on the first one only.

The installer refuses a `--dhcp6-boot-only` that cannot work. A saved setting
that can no longer work is dropped with a note. To serve all clients from the
pool again, run the installer with `--no-dhcp6-boot-only`. You can also change
it on [[management/web/network#Network Settings|Network → Settings]].

### Stateless DHCPv6 and PXE

Pure stateless DHCPv6 (`--dhcp6-stateless`) cannot PXE boot on some UEFI firmware. A tester reported this on a Lenovo desktop with an Intel I219-LM Ethernet adapter, UEFI Secure Boot on, and dnsmasq 2.90:

- The firmware sends a DHCPv6 Solicit with an IA_NA and asks for the boot file URL (option 59).
- dnsmasq has no address pool in this mode. It answers `NoAddrsAvail`, and the Advertise has no option 59.
- The firmware then sends an Information-request for DNS information, and the PXE boot stops. No TFTP transfer starts.

Windows 11 works in this mode on the same network. Other firmware can behave differently, so test your client models.

For PXE, use stateful DHCPv6 (`--dhcp6-range START,END`) or stateful DHCPv6 with `--dhcp6-slaac`. The same tester booted PXE with a stateful pool on the same hardware.

FOS inits before 2026-11-30 also stop at network setup in stateless mode. See [[fos-stops-at-dhcpv6-nak|FOS stops at network setup with "received DHCP NAK"]].

### DNS search list

With `--dnsmasq-dns` and `--dnsmasq-domain D`, fog-dnsmasq also sends D as the DHCPv6 DNS search list (option 24) when DHCPv6 is on. Windows asks for this option. Without `--dnsmasq-domain`, FOG sends no search list. This applies to FOG 1.6 dev-branch builds after 2026-11-29.

## Add your own dnsmasq settings

The installer writes `/etc/fog/dnsmasq.conf` again on every run. An edit in that file is lost. For your own settings, use the include directory `/etc/fog/dnsmasq.d/`. This applies to FOG 1.6 dev-branch builds after 2026-11-29.

`fog-dnsmasq` reads every file in the directory whose name ends in `.conf`. Use it for extra `host-record`, `cname` and `server` lines, or for DNSSEC settings.

Example `/etc/fog/dnsmasq.d/local.conf`:

```
host-record=fogmobile.test,192.168.0.1,fd71:6a85:f038:1::1
server=192.168.1.53
```

These rules apply to the directory:

- FOG creates the directory when it is missing. The service start also creates it again.
- FOG never edits, moves or deletes a file in it.
- The files are your responsibility.
- The installer runs `dnsmasq --test` on the configuration, and the service runs it at every start. The test also reads the files in the directory.
- A bad line in one file stops `fog-dnsmasq`. Then DHCP and DNS from FOG both stop.

After every edit, and before you reboot the server, run this command:

```
sudo dnsmasq --test --conf-file=/etc/fog/dnsmasq.conf
```

The command prints `syntax check OK` when the files are valid. Fix any error that it prints before you restart the service.

When the check fails during an install, the installer puts the previous configuration back. The running service and the next restart keep the last good file. If a file in the directory caused the failure, the installer says so. Fix the file, and run the installer again.

## The web certificate

A new install creates the FOG Web CA with IPv6 coverage. The installer adds the IPv6 addresses of the server to the web certificate. These are the global and ULA addresses of the interface.

The FOG Web CA permits the /64 of each server address. An address change inside one /64 needs no new CA.

## Upgrading a server that gains IPv6

By default, an upgrade leaves the Web CA alone. The IPv6 addresses that the CA does not cover stay off the web certificate. The installer prints a message about this.

Boot by DNS name works without those addresses. This is the recommended way. See [[#Name the FOG server in DNS]].

Only a client that reaches FOG by a literal IPv6 address needs the addresses in the certificate. To add them, run the installer once with `--reissue-web-ca`. See [[1.6/installation/server/command-line-options|Fog installer command line options]].

The installer re-issues the Web CA. It keeps the same root and the same key. The installer keeps the old certificate as `.fogWebCA.pem.<timestamp>`. The installer does not save the option. Add it to each run that must re-issue the CA.

The stock iPXE does not trust the Web CA, so most servers need nothing more. An iPXE built with `--rebuild-ipxe-with-my-ca` trusts the Web CA certificate itself. So on such a server, the re-issue changes what iPXE must trust. Do these steps:

- Rebuild any USB or ESP boot media that you made from an older kit.
- Re-run the installer on each storage node that builds its own iPXE.

The installer rebuilds the iPXE of the server in the same run.

The root CA key can be offline. Then the installer cannot re-issue the CA. It prints a message. The certificate still verifies. Restore the key first, and run the installer again with `--reissue-web-ca`.

The installer never re-issues a CA that an admin supplied. With the option, it prints a message.

A server with no IPv6 address gets the same configuration as before. It gets no re-issue and no iPXE rebuild.

## Web and FTP services

- nginx listens on IPv6 port 80 on every address.
- nginx listens on IPv6 port 443 only on the server's own IPv6 addresses: each one in the web certificate that the server holds when the installer runs. This matches IPv4, which listens on the server address only. On an nginx shared with other sites, FOG answers with its own certificate on its own addresses and leaves the other sites alone.
- An IPv6 address that is not in the web certificate gets no HTTPS, for example `::1` or an address on a second network card. A client that follows the port 80 redirect to such an address gets "connection refused".
- When nginx listens on an IPv6 address, the installer also writes `/etc/sysctl.d/90-fog-ipv6-nonlocal-bind.conf` with `net.ipv6.ip_nonlocal_bind = 1`. At boot, an IPv6 address cannot take a listener for a few seconds after it appears. Without the setting, nginx would fail to start then, for IPv4 as well. The setting applies to the whole host: any program may bind an address that the host does not hold. When nginx has no IPv6 listener, the installer removes the file.
- vsftpd listens on IPv6 only when `net.ipv6.bindv6only` is `0`.

These port 443 rules need FOG 1.6 `dev-branch` after FOGProject/fogproject#2614. Run the installer again to rewrite the nginx configuration.

## How default.ipxe picks the family

On a dual-stack network, a client keeps the family that its firmware used for the PXE boot.

- **PXE over IPv4:** iPXE runs `autoexec.ipxe`, which asks only DHCPv4. `default.ipxe` then chains to boot.php at the server's IPv4 address.
- **PXE over IPv6:** iPXE does not run `autoexec.ipxe` after a PXEv6 boot. It configures IPv4 and IPv6 itself, and boots the file name from its own DHCPv4 answer. That file must be `default.ipxe`. `default.ipxe` sees a DHCPv6 reply, or an IPv6 configuration that iPXE made itself, and chains to boot.php at the server's IPv6 address. FOG's own DHCP configuration gives iPXE (user class `iPXE`) the file `default.ipxe`. An external DHCPv4 server needs the same rule. See [[ipv6-pxe-menu-loads-over-ipv4|UEFI IPv6 PXE boot loads the FOG menu over IPv4]].
- **IPv6-only network:** the same as PXE over IPv6.

`default.ipxe` tries the other family when the first one fails. HTTPS netboot uses the server's host name, so DNS picks the family there.

To boot over IPv6 on a dual-stack network, select the UEFI PXE IPv6 entry in the firmware boot menu. Most firmware tries IPv4 first.

This needs the installer from FOG 1.6 `dev-branch` after FOGProject/fogproject#2174. The DHCP rule for iPXE needs FOG 1.6 `dev-branch` builds after 2026-11-29. Run the installer again to rewrite `default.ipxe` and the DHCP configuration.

## FOS

The boot menu adds `ipv6boot=1` to the FOS kernel arguments. It does this when the client reached the FOG server over IPv6.

FOS tries the address families in this order:

- With `ipv6boot=1`: IPv6 first, then IPv4.
- On any other boot: IPv4 first, as before, then IPv6.
- When both fail, FOS shows the network error and reboots.

An attempt succeeds only when FOS reaches the FOG web server at the `web=` address on its boot line. So the second family can help only if that address works over it. Set the FOG server address to a DNS name with an A record and an AAAA record. With an IPv4 address such as `10.0.0.5`, an IPv6 attempt cannot reach the server. So after an IPv6 boot, FOS skips its IPv6 attempts and uses IPv4 at once. It shows `The FOG server address in http://10.0.0.5/fog/ is an IPv4 address, so FOS uses IPv4.` An older FOS makes the three IPv6 attempts first. See [[fos-ipv6-boot-tests-ipv4-address|After an IPv6 boot, FOS tests the FOG server at its IPv4 address]].

FOS keeps IPv6 off until an IPv6 attempt turns it on for one network card. So a boot that IPv4 serves takes no IPv6 address.

An IPv6 attempt asks for a DHCPv6 lease first. With no lease, it waits for a SLAAC address from the router advertisement. Either address is enough.

FOS mounts the image share over NFS on IPv6 when the storage node address is IPv6. The installer exports the share to all addresses, so IPv6 clients need no change. If you edit the exports file by hand, allow the clients' IPv6 prefix.

>[!warning] Needs a FOS release with IPv6 support
>An older FOS has no IPv6. Then the client boots iPXE over IPv6, but FOS needs IPv4 to reach the server. The support is in FOGProject/fos#208.

## Multicast

Multicast over IPv6 works when the storage node IP Address is an IPv6 literal. See [[1.6/management/web/multicast#Multicast over IPv6|Multicast over IPv6]].

A dual-stack storage node keeps its IPv4 IP Address and lists its IPv6 address on the Addresses tab. Then set the IP family of the multicast task to IPv6. See [[1.6/management/web/multicast#Multicast IP family|Multicast IP family]].

## Legacy BIOS clients

A legacy BIOS client cannot network boot over IPv6. The PXE firmware on a BIOS network card supports only IPv4, so the client cannot download iPXE over IPv6. FOG cannot change this, because the limit is in the firmware.

On a dual-stack network, a legacy BIOS client boots over IPv4 as before. On an IPv6-only network, use UEFI network boot.
