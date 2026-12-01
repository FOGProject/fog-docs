---
title: 'Network Pages Show "FOG does not know the DHCP engine of this server."'
aliases:
    - FOG does not know the DHCP engine of this server.
    - DHCP_engine is empty
description: Why the Network Reservations and Settings pages refuse to edit after FOG DHCP was turned on in a later installer run
context_id: network-pages-dhcp-engine-unknown
tags:
    - troubleshooting
    - dhcp
    - installation
---

# Network Pages Show "FOG does not know the DHCP engine of this server."

>[!info] FOG 1.6 and later
>Fixed in FOG 1.6 dev-branch builds after [pull request #2311](https://github.com/FOGProject/fogproject/pull/2311) merges. It reaches stable with the next monthly stable release.

## Symptom

FOG serves DHCP, and the DHCP service runs. But the **Reservations** and
**Network Settings** pages under **Network** refuse to edit, with this message:

```
FOG does not know the DHCP engine of this server.
```

In `/opt/fog/.fognetwork`, `DHCP_enabled` is `yes` and `DHCP_engine` is empty:

```
DHCP_enabled='yes'
DHCP_engine=''
```

## Cause

The server was first installed with FOG DHCP turned off. That run removed the
DHCP server package from the package list that the installer saves. A later
run turned FOG DHCP on. The installer chooses the DHCP engine (ISC DHCP, Kea or
dnsmasq) only when a DHCP package is in that saved list, so it skipped the
choice and saved an empty engine. The pages cannot edit a DHCP server whose
engine they do not know.

On a server where no DHCP server package was installed already, the same run
also did not install one, so the DHCP service did not start.

## Fix

Update to a FOG version that has the fix, then run the installer again. It now
puts the DHCP package back in the list when FOG DHCP is on, and it saves the
engine.

## Workaround on earlier versions

Run the installer again and name the engine that the server runs:

```
cd bin
./installfog.sh --dhcp-engine isc
```

Use `kea` or `dnsmasq` instead of `isc` if that is the DHCP server you use.
`DHCP_service_name` in `/opt/fog/.fognetwork` shows which one runs:
`isc-dhcp-server` or `dhcpd` is ISC DHCP, `kea-dhcp4-server` or `kea-dhcp4` is
Kea, and `fog-dnsmasq` is dnsmasq. If no DHCP server package is installed,
install it with your package manager first.

## See also

- [[management/web/network|Network]]
- [[1.6/installation/network-setup/dhcp-server-settings|DHCP Server Settings]]
