---
title: Give FOS a static IP address
aliases:
    - Give FOS a static IP address
    - Boot FOS without DHCP
    - staticip kernel argument
    - "The static network settings on the kernel command line are wrong."
description: Set a fixed IPv4 address, gateway and DNS servers for FOS on the kernel command line, for a network with no DHCP server
context_id: fos-static-ip
tags:
    - how-to
    - fos
    - networking
    - advanced
---

# Give FOS a static IP address

FOS gets its address from DHCP. On a network with no DHCP server, set the address on the kernel command line instead.

>[!info] FOS builds after 2026-12-22
>An older FOS ignores these arguments and uses DHCP. On **Imaging > Boot > Kernels & Inits** (**FOG Configuration > Kernel Update** in FOG 1.8.0 and earlier), install the latest init. For a USB stick, use the latest USB image.

## The arguments

| Argument | Needed | Example |
| --- | --- | --- |
| `staticip=` | Yes | `staticip=192.168.1.50/24` |
| `staticgw=` | Only when the FOG server or a storage node is on another network | `staticgw=192.168.1.1` |
| `staticdns=` | Only when an address is a name, such as `web=http://fog/fog/` | `staticdns=192.168.1.1,1.1.1.1` |

- `staticip=` needs the prefix length. `/24` is the netmask `255.255.255.0`.
- `staticdns=` takes one or more addresses, with commas and no spaces between them.
- Type the values without quotes. FOS refuses a quoted value.
- The addresses are IPv4 only.

With `staticip=`, FOS sends no DHCP request. It does not go back to DHCP when the address fails, so a typing error shows as an error.

One case still uses DHCPv6. When the storage node address is IPv6, FOS turns on IPv6 for the image mount. It then asks DHCPv6 for DNS servers, and for an address if the router gives it none.

## Type the address at the screen

Use `staticip=ask` when one USB stick serves many computers, or when you want to pick the network card. FOS shows the cards and asks for the values:

```
Static network settings (staticip=ask)
  1) eno1  00:11:22:33:44:00  link
  2) eno2  00:11:22:33:44:01  no link
Network card (1-2) [1]:
IP address with prefix length, such as 192.168.1.50/24:
Gateway [none]:
DNS servers, with commas between them [none]:
```

- Press Enter to take the value in brackets.
- `staticgw=` and `staticdns=` on the same line set the values in brackets. So you type only the address on each computer.
- For a keyboard that is not US, set `keymap=`, for example `keymap=it`.
- FOS asks again after a bad value, and when the address does not reach the FOG server.

>[!info] FOS builds after 2026-12-24
>FOS builds from 2026-12-22 to 2026-12-24 refuse `staticip=ask` with a message.

FOS waits for the answers without a time limit. Do not use `staticip=ask` for a task that runs with nobody at the computer.

## On the FOS USB stick

- Open `boot/grub/grub.cfg` on the stick in a text editor.
- Set `myfogip` to the address of your FOG server, for example `set myfogip=http://192.168.1.2`.
- Find the `linux` line of the menu entry you use.
- Add the arguments to the end of that line:

```
linux  $myimage ... web=$myfogip/fog/ boottype=usb consoleblank=0 rootfstype=ext4 staticip=192.168.1.50/24 staticgw=192.168.1.1
```

- Save the file and boot from the stick.

## On one host

Put the arguments in the **Kernel Arguments** field of the host. FOG adds them each time that host boots FOS.

This covers FOS only. The PXE firmware and iPXE run before FOS, and they get their own address. A normal PXE boot uses DHCP for that.

>[!warning] One address, one machine
>Do not put `staticip=` in the global **FOG_KERNEL_ARGS** setting or on a group. Every machine then gets the same address.

## A machine with more than one network card

FOS tries the card it booted from first, when the boot menu names it. It then tries each other card that has a link. It gives the address to one card at a time, and it keeps the first card that reaches the FOG server.

## When it does not work

`The static network settings on the kernel command line are wrong.` means that FOS refused a value. The next line names the value.

`Either the static address 192.168.1.50/24 failed or we were unable to access ...` means that FOS did not reach the server. The next line has the details:

```
   Address setup exit code: 0, HTTP status: 000, curl exit code: 28
```

| What it shows | What to check |
| --- | --- |
| The address setup exit code is not `0` | The gateway is not on the network of `staticip=` |
| HTTP status `000`, curl exit code `6` | The server name did not resolve. Set `staticdns=`, or use an address. |
| HTTP status `000`, curl exit code `7` or `28` | The address, the prefix, the gateway, the cable, the VLAN or a firewall |
| HTTP status `403`, `404` or `500` | The network works. Check the `web=` address and the web server. |

FOS prints the same details line after a failed DHCP attempt.

## Related

- [Boot FOG from a machine's own EFI System Partition](https://docs.fogproject.org/en/latest/kb/how-tos/local-esp-boot/)
- [Boot FOG over IPv6](https://docs.fogproject.org/en/latest/kb/how-tos/ipv6-network-boot/)
- [[customize-the-fos-init|Customize the FOS init]]
