---
title: 'iPXE Rebuild Fails: "could not find isolinux.bin" or "aarch64-linux-gnu-gcc: command not found"'
aliases:
    - "util/genfsimg: could not find isolinux.bin"
    - "aarch64-linux-gnu-gcc: command not found"
    - "buildipxe.sh exit 40"
    - "buildipxe.sh exit 82"
    - "Checking iPXE build tools Failed"
description: Why an embed-ca or --rebuild-ipxe-with-my-ca install failed in the iPXE build, and which packages the build needs
context_id: ipxe-rebuild-missing-build-tools
tags:
    - troubleshooting
    - installation
    - ipxe
---

# iPXE Rebuild Fails: "could not find isolinux.bin" or "aarch64-linux-gnu-gcc: command not found"

>[!info] FOG 1.6 and later
>Fixed in FOG 1.6 dev-branch builds after the fix for [issue #2437](https://github.com/FOGProject/fogproject/issues/2437) merges. It reaches stable with the next monthly stable release.

## Symptom

You run the installer with `--install-mode embed-ca` or `--rebuild-ipxe-with-my-ca`. The installer stops at the iPXE build:

```
Compiling iPXE binaries trusting your SSL certificate....Failed! (buildipxe.sh exit 40)
```

The iPXE build log shows:

```
util/genfsimg: could not find isolinux.bin
```

Or, on a later run, the build stops with `buildipxe.sh exit 82`, and the log shows:

```
aarch64-linux-gnu-gcc: command not found
aarch64-linux-gnu-objcopy: command not found
```

The database update had already run before the build failed.

## Cause

These two install modes compile iPXE on the server, so that iPXE trusts your CA. The build needs tools that a normal install does not: ISOLINUX (`isolinux.bin`), an ISO tool, the LZMA header (`lzma.h`), and the ARM64 cross compiler and binutils.

The installer installed these tools only from the package list of the distribution. An upgrade reuses the package list that `.fogsettings` saved at the first install, so an older server never got them. The installer also skipped a package that it could not find, and the build ran only after the database update.

## Fix

Update to a FOG version that has the fix, and run the installer again. When the iPXE rebuild is on, the installer now:

- installs the build tools on every run, new install or upgrade
- checks for the tools before it changes anything, and names each tool that is missing

If a tool is still missing, the installer stops with `Checking iPXE build tools ... Failed!` and makes no change to the database or the files.

## Workaround on earlier versions

Install the build tools, then run the installer again.

| Distribution | Packages |
|---|---|
| Red Hat family (RHEL, Rocky, Alma, Oracle Linux 9) | `syslinux xorriso xz-devel gcc-aarch64-linux-gnu binutils-aarch64-linux-gnu` |
| Debian, Ubuntu | `isolinux syslinux-common xorriso liblzma-dev gcc-aarch64-linux-gnu binutils-aarch64-linux-gnu` |

On the Red Hat family, the ARM64 cross compiler comes from EPEL. On Oracle Linux 9, the `ol9_developer_EPEL` repository also carries it.

If you do not need iPXE to trust a private CA, run the installer with `--no-rebuild-ipxe-with-my-ca` instead. A certificate that chains to a public root needs no rebuild: use `--install-mode public-cert`.

## See also

- [[installation/server/command-line-options|Installer Command Line Options]]
- [[kb/reference/compile_ipxe_binaries|Compile iPXE binaries]]
