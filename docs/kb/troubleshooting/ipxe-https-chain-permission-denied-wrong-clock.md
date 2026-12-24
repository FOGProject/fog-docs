---
title: 'iPXE HTTPS Chain Fails with "Permission denied (0216eb8f)"'
aliases:
    - 'iPXE HTTPS Chain Fails with "Permission denied (0216eb8f)"'
description: 'iPXE loads default.ipxe over TFTP, then fails to load boot.php over HTTPS with "Permission denied (https://ipxe.org/0216eb8f)", most often because the clock of the machine is wrong'
context_id: ipxe-https-chain-permission-denied-wrong-clock
tags:
    - 1_8-changes
    - troubleshooting
    - ipxe
    - dhcp
---

# iPXE HTTPS Chain Fails with "Permission denied (0216eb8f)"

>[!info] Applies to FOG 1.6 and later

## Symptom

DHCP and TFTP succeed. iPXE downloads `default.ipxe`. Then the HTTPS request for `boot.php` fails:

```
https://<fog_server>/fog/service/ipxe/boot.php... Permission denied (https://ipxe.org/0216eb8f)
Could not boot: Permission denied (https://ipxe.org/0216eb8f)
Chainloading failed, hit 's' for the iPXE shell; reboot in 10 seconds
```

Some machines fail on every boot. Other machines on the same network boot.

## Cause

`0216eb8f` is "No usable certificates". iPXE found no certificate in the chain from the server that is both trusted and valid at the current time.

The most common cause is a wrong clock on the machine. iPXE allows 12.5 hours of error. A new machine, or a machine with a dead CMOS battery, can have a clock that is days or years wrong. A certificate is not valid at that time, so iPXE refuses it.

The other cause is a server certificate that the iPXE binary does not trust. That cause fails on every machine, not on some.

## Fixed in

Fixed on `dev-branch` now, and in stable with the next release (#3179).

`default.ipxe` now sets the iPXE clock from DHCP option 42 (NTP servers) before the HTTPS request:

```
isset ${ntp} && ntp ${ntp} ||
```

- With option 42, iPXE gets the time from that server, then loads `boot.php`.
- With no option 42, nothing changes.
- When the NTP server does not answer, iPXE tries for about 15 seconds, then loads `boot.php` with the clock it has.

Certificate checks stay on. The installer writes `default.ipxe`, so run the installer after the update.

You must also send option 42 from your DHCP server. When FOG runs your DHCP server, give the installer your NTP servers, and it writes option 42.

If you cannot add option 42, for example with ProxyDHCP, give the installer a fallback server:

```
./installfog.sh --ipxe-ntp <ntp_server>
```

`<ntp_server>` is an IPv4 address or a host name. iPXE then uses option 42 first, and the fallback server when DHCP sends no option 42 or that server does not answer. The installer keeps the value for later updates. `--ipxe-ntp no` clears it.

The installer also asks for this server, when you run it without `-y` and no answer is saved:

```
Configure a fallback NTP server for iPXE? [y/N]
```

It asks whether or not FOG runs your DHCP server. When FOG runs it and you enter an IPv4 address, a second question offers to send that address as option 42. Every DHCP client on the network gets option 42, not only the machines that PXE boot, so the default is No.

If an earlier installer already saved an empty value, the installer does not ask. Use `--ipxe-ntp <ntp_server>` one time.

## Check the clock

1. At the error, press `s` to open the iPXE shell.
2. Run `show unixtime`. The value is in hexadecimal, for example `0x54a48e15`.
3. On the FOG server, convert the value with `printf '%d\n' 0x54a48e15`.
4. Compare the result with `date -u +%s` on the FOG server.

A difference of more than 45000 (12.5 hours) is the cause.

## Workaround for older versions

Do one of these steps:

- Set the correct date and time in the firmware setup of the machine.
- At the iPXE shell, set the clock from an NTP server, then load the menu again:

```
ntp <ntp_server>
chain https://<fog_server>/fog/service/ipxe/boot.php
```
