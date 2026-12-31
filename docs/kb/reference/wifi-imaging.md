---
title: Imaging over Wi-Fi
aliases:
    - Imaging over Wi-Fi
    - Wi-Fi imaging
    - Wireless imaging
description: Why FOG does not image over Wi-Fi, what to use for a computer with no Ethernet port, and an untested starting point for a custom build
context_id: wifi-imaging
tags:
    - reference
    - fos
    - wifi
    - usb-nic
    - in-progress
---

# Imaging over Wi-Fi

**FOG does not support imaging over Wi-Fi, and there is no plan to add it.**
For a computer with no Ethernet port, use a USB-to-Ethernet adapter.

## Use a USB-to-Ethernet adapter

Most Wi-Fi cards cannot network boot. So for most computers, someone must stand
at the machine and plug in a USB stick to start FOS. If you must plug something
in, plug in a network adapter. It needs no custom build and no Wi-Fi password.

A wired link is the better choice even when the Wi-Fi link has a higher rated
speed. The adapter does not share its link with every other device near it, and
its speed does not change with distance or interference.

- See [[kb/reference/hardware#usb-to-ethernet-adapters|USB-to-Ethernet adapters]]
  for the boot file and the supported chipsets.
- If you move one adapter between computers, they all show FOG the same MAC
  address. Read [Host Identity](https://docs.fogproject.org/en/latest/kb/reference/host-identity/) before you register them.

## Why Wi-Fi is not in FOG

| Reason | Detail |
|---|---|
| Network boot | iPXE has drivers for only a few old Wi-Fi cards. Some computers have Wi-Fi boot in their own firmware, but most do not. |
| Credentials | FOS must join the network before it can contact the FOG server. So the server cannot give FOS the network name and password. They must be in the boot files. |
| Many kinds of network | Open, WPA2, WPA3 and enterprise networks all need different settings. FOG would have to store and protect them for every site. |
| Drivers and firmware | The FOS kernel has no loadable modules, so every driver is built in. Most Wi-Fi cards also need their own firmware files. The full set for all brands is hundreds of megabytes. |
| Shared air | An image is many gigabytes. Sending it over Wi-Fi slows the network for everyone near it. |
| Multicast | Wi-Fi does not confirm that multicast packets arrive, and access points often limit or filter them. |

## Build your own: an untested starting point

>[!warning] Nobody has tested these steps
>This section is a starting point for an experiment, not a procedure. The FOG
>Project does not support the result. Use a test computer with a disk that you
>can lose. If the Wi-Fi link drops during a deploy, the disk is incomplete and
>the computer may not start. If it drops during a capture, do not use the image.

The idea is to join the Wi-Fi network before FOS looks for a network. FOS then
sees a card with a link, and it asks for an address as it does on a wired card.

### 1. Build a kernel with the Wi-Fi driver

Follow [[compile-fos-kernel|Compile the FOS kernel]], and open the configuration
menu. Set each option to built in (`y`), not to module (`m`).

| Option | Purpose |
|---|---|
| `CONFIG_WLAN`, `CONFIG_CFG80211`, `CONFIG_MAC80211` | The Wi-Fi base |
| `CONFIG_RFKILL` | The radio on/off switch |
| The driver for your card | For example `CONFIG_IWLWIFI` with `CONFIG_IWLMVM` for many Intel cards, or with `CONFIG_IWLMLD` for the newest ones |

### 2. Build an init with the Wi-Fi tools

Follow
[[kb/how-tos/customize-the-fos-init#method-c-build-the-init-from-source|Build the init from source]],
and turn on these packages:

| Option | Purpose |
|---|---|
| `BR2_PACKAGE_WPA_SUPPLICANT`, with `_NL80211` and `_CLI` | Joins the network |
| `BR2_PACKAGE_WPA_SUPPLICANT_WPA3` | WPA3 networks |
| `BR2_PACKAGE_WPA_SUPPLICANT_EAP` | Enterprise networks |
| `BR2_PACKAGE_WIRELESS_REGDB` | The radio rules for each country |

### 3. Add your files

Add these files to the init with
[[kb/how-tos/customize-the-fos-init#method-a-append-an-overlay-initramfs|an overlay]]:

- **The firmware for your card**, in `/lib/firmware/`. Get it from the
  [linux-firmware](https://git.kernel.org/pub/scm/linux/kernel/git/firmware/linux-firmware.git)
  repository. Use the uncompressed file, because the FOS kernel does not read
  compressed firmware.
- **`/etc/wpa_supplicant.conf`**, with your network name and its security
  settings. This one file covers open, WPA2, WPA3 and enterprise networks.
- **`/etc/init.d/S39wifi`**, a script that you write and make executable. It
  starts `wpa_supplicant` on the Wi-Fi card, then waits until the card joins the
  network. FOS runs these scripts in number order, so `S39wifi` runs before
  `S40network`, which asks for the address.

>[!danger] Do not put a Wi-Fi password in an init on the FOG server
>Clients download the kernel and the init without a login. Anyone who can reach
>the FOG server can download the init and read the password in it. Keep that init
>on a USB stick only, and keep the stick safe. Use a separate network for
>imaging, not your main one.

### 4. Boot it from a USB stick

Each Latest [FOS release](https://github.com/FOGProject/fos/releases) includes
`fos-usb.img`, a bootable USB image. Write it to a stick. Then replace
`/boot/bzImage` and `/boot/init.xz` on the stick with your own files.

Use unicast tasks only. Do not use multicast.

## Tell us what happens

If you try this, post on the [FOG forums](https://forums.fogproject.org/). Give
the Wi-Fi card, the FOS version, the kind of network, and what the screen showed.
This page gets better when we have results from real hardware.

## Related pages

- [[hardware|Supported Hardware]]
- [[compile-fos-kernel|Compile the FOS kernel]]
- [[customize-the-fos-init|Customize the FOS init]]
