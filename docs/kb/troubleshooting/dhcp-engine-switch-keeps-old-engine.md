---
title: Switching the DHCP Engine Leaves the Old Engine Running
aliases:
    - Switching the DHCP Engine Leaves the Old Engine Running
description: A rerun of the installer with --dhcp-engine isc over a Kea install keeps Kea serving, and an Alpine rerun with Kea installed stops with "--dhcp-engine isc is not available"
context_id: dhcp-engine-switch-keeps-old-engine
tags:
    - 1_6-changes
    - troubleshooting
    - dhcp
    - installer
---

# Switching the DHCP Engine Leaves the Old Engine Running

>[!info] Applies to FOG 1.6 and later

## Symptom

You run the installer again with `--dhcp-engine isc` on a server that runs Kea.
The installer prints this line:

```
Setting up and starting DHCP Server...OK
```

But Kea still serves the old configuration. ISC DHCP stays stopped. `ss -lunp 'sport = :67'` shows `kea-dhcp4` on port 67.

A second symptom is on Alpine Linux. A rerun with Kea installed and no `--dhcp-engine` option stops with this message:

```
--dhcp-engine isc is not available on this OS: it has no ISC DHCP package
```

## Cause

- The installer did not set the ISC service name when you chose ISC. It kept the saved Kea service name, so it started Kea again and never started ISC.
- On Alpine, the ISC package name and the Kea package name are the same. The installer read an installed Kea package as an ISC install, and then refused ISC.

## Fixed in

On `dev-branch` now; in stable with the next release.

The installer now starts the engine you chose. It also stops and disables the old engine, on systemd, OpenRC, and SysV hosts. If the new engine fails to start, the installer starts the old engine again.

## Workaround for older versions

Stop and disable the old service. Then enable and start the new one. This example moves from Kea to ISC on Debian or Ubuntu:

```bash
sudo systemctl disable --now kea-dhcp4-server
sudo systemctl enable --now isc-dhcp-server
```

The service names are `isc-dhcp-server` (Debian and Ubuntu), `dhcpd` (Red Hat family), `dhcpd4` (Arch), `kea-dhcp4-server` (Debian and Ubuntu) or `kea-dhcp4` (other distributions), and `fog-dnsmasq`.

On Alpine, run the installer with `--dhcp-engine kea`.
