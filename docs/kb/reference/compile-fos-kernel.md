---
title: Compile FOS kernel
aliases:
    - Compile FOS kernel
description: How to build your own FOS kernel with build.sh, change its drivers, keep the change, and serve the kernel to chosen hosts
context_id: compile-fos-kernel
tags:
    - how-to
    - kernel
    - fos
---

# Compile FOS kernel

The FOS kernel is the Linux kernel that a client boots for an imaging task. The
FOG Project updates it regularly for new hardware. Build your own only when you
need a driver or an option that the released kernel does not have. First try the
newest released kernel: see [[manual-kernel-upgrade|Manual Kernel Upgrade]].

## Use the build script

Build with `build.sh` from the [fos repository](https://github.com/FOGProject/fos).
Do not build a plain kernel from kernel.org with only the FOG configuration file.
The script also adds the FOG kernel patches, the extra network drivers, and the
firmware files that are built into the kernel. A plain kernel has none of these.

You need a Debian or Red Hat based Linux computer. It does not have to be the FOG
server.

```bash
git clone https://github.com/FOGProject/fos
cd fos
./build.sh --install-dep --kernel-only --arch x64
```

`--install-dep` tries to install the build tools. The script downloads the
kernel source and the firmware files, so it needs internet access.

| Client | `--arch` | Result in `dist/` |
|---|---|---|
| Intel/AMD 64-bit | `x64` | `bzImage` |
| Intel/AMD 32-bit | `x86` | `bzImage32` |
| ARM 64-bit | `arm64` | `arm_Image` |

Add `--noconfirm` to build with no questions. `./build.sh --help` lists every
option.

## Change a driver or an option

1. Run the script without `--noconfirm`.
2. Answer `y` to "Would you like to edit the config file". The kernel menu opens.
3. Change the options, save, and leave the menu.
4. Answer `y` to "We are ready to build are you".

Set a driver to built in (`y`), never to module (`m`). The FOS kernel does not
load modules.

**Keep your change.** Each kernel build deletes `kernelsourcex64/` and starts from
`configs/kernelx64.config`. Copy your configuration back after the build, or the
next build loses it:

```bash
cp kernelsourcex64/.config configs/kernelx64.config
```

**Check your change.** The kernel build drops an option without a message when
another option that it needs is off. So look for your option after the build:

```bash
grep CONFIG_IWLWIFI kernelsourcex64/.config
```

## Serve the kernel

1. Copy the kernel to the FOG server under **its own name**, in
   `service/ipxe/` of the FOG web folder. That is usually
   `/var/www/html/fog/service/ipxe/`:

   ```bash
   cp dist/bzImage /var/www/html/fog/service/ipxe/bzImage-custom
   ```

2. In the web UI, open one test host and set **Host Kernel** to
   `bzImage-custom`.
3. Run a task on that host. Then set more hosts.

Do not overwrite `bzImage`. A FOG update replaces it, but it keeps a file with
any other name. See
[Supported customizations](https://docs.fogproject.org/en/latest/management/server/supported-customizations/#kernels-and-inits-bzimage-initxz-).

If your clients use Secure Boot, the kernel needs a signature that they trust.
See [[secure-boot-signing|Secure Boot: signing FOS with your own key]].

## Related pages

- [[customize-the-fos-init|Customize the FOS init]]
- [[wifi-imaging|Imaging over Wi-Fi]]
