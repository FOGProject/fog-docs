---
title: Customize the FOS init
aliases:
    - Customize the FOS init
    - Modify init.xz
    - Edit the FOS init
description: How to add or change files inside the FOS init (init.xz, init_32.xz) for an initramfs init and for an older ext2 init, how to build an init from source to add a program, and how to serve the result to chosen hosts
context_id: customize-the-fos-init
tags:
    - how-to
    - fos
    - advanced
---

# Customize the FOS init

The init (`init.xz` for 64-bit clients, `init_32.xz` for 32-bit) is the file
system FOS runs from. Sometimes you need a file inside it changed: a tool, a
script, a configuration file.

> [!tip] Try a postinit script first
> A [[post-init-scripts|post-init script]]
> runs inside FOS on every boot. FOS fetches it from the script store on the
> FOG server, `/opt/fog/fos-scripts/`. It needs no change to the init, and it
> survives every FOS update. Change the init only when a script cannot do the
> job. An older FOS ignores `fosscripts=` and keeps reading the share.
>
> A script that runs a file from a share reopens the hole. Put every file that
> the script runs in the script set.

## Step 1: find which kind of init you have

FOS inits come in two formats. The method depends on the format, so check
first:

```bash
xz -dc init.xz | file -
```

| Output | Format | Method |
|---|---|---|
| `ASCII cpio archive (SVR4 with no CRC)` | initramfs (newer inits) | [Append an overlay](#method-a-append-an-overlay-initramfs) |
| `Linux rev 1.0 ext2 filesystem data` | ext2 image (older inits) | [Loop mount](#method-b-loop-mount-ext2) |

To add a program that FOS does not have, use
[Method C](#method-c-build-the-init-from-source).

The 64-bit and 32-bit inits move from ext2 to initramfs because Linux is
removing support for booting an ext2 init. The arm64 init
(`arm_init.cpio.gz`) has always been an initramfs.

## Method A: append an overlay (initramfs)

An initramfs is a cpio archive. Linux unpacks archives that are joined end to
end, in order, and a file in a later archive replaces the same file in an
earlier one. So you do not unpack the init at all. You put only your changed
files in a small archive and add it to the end.

1. Make a folder that holds only your files, at the paths they must have
   inside FOS. For example, to replace `/usr/share/fog/lib/myscript.sh`:

   ```bash
   mkdir -p overlay/usr/share/fog/lib
   cp myscript.sh overlay/usr/share/fog/lib/
   chmod 755 overlay/usr/share/fog/lib/myscript.sh
   ```

2. Pack the folder. `-R 0:0` makes root the owner of every file, as FOS
   expects:

   ```bash
   cd overlay
   find . | cpio -o -H newc -R 0:0 | xz -9 --check=crc32 > ../overlay.cpio.xz
   cd ..
   ```

3. Join the overlay to the end of a copy of the init:

   ```bash
   cat init.xz overlay.cpio.xz > init-custom.xz
   ```

When a new FOS release comes out, run step 3 again with the new `init.xz`.
The same `overlay.cpio.xz` works with it.

You need no root access and no unpacking. To **delete** a file from the init,
an overlay is not enough. Unpack it as root
(`mkdir root && cd root && xz -dc ../init.xz | cpio -idm`), make the change, and pack the whole tree
again with `find . | cpio -o -H newc | xz -9 --check=crc32 > ../init-custom.xz`.

### Test the scripts of a FOS branch without a build

A full FOS build is not needed to test a change to the FOS scripts. The scripts
are in `Buildroot/board/FOG/FOS/rootfs_overlay/` of the
[fos repository](https://github.com/FOGProject/fos), at the paths they have
inside FOS. Copy an `init.xz` to an empty folder. In that folder, pack the scripts
and join them to the init:

```bash
git clone https://github.com/FOGProject/fos
cd fos
git checkout <branch>
mkdir ../overlay
git -c tar.umask=0022 archive HEAD:Buildroot/board/FOG/FOS/rootfs_overlay | tar -x -C ../overlay
cd ../overlay
find . | cpio -o -H newc -R 0:0 | xz -9 --check=crc32 > ../overlay.cpio.xz
cd ..
cat init.xz overlay.cpio.xz > init-test.xz
```

`git archive` packs committed files only, so commit your change first. Then
[serve the custom init](#step-2-serve-the-custom-init)
to one test host. The init has no Secure Boot signature, so there is nothing to
sign again.

These changes still need [Method C](#method-c-build-the-init-from-source):

- a package, a patch for a package, or the Buildroot configuration
- the kernel, which needs a [[compile-fos-kernel|kernel build]]
- a deleted file: the old file stays in the init

The init must already have each program that the scripts of the branch need. It
then shows `19800101` as its init version, because only a build sets the date.

## Method B: loop mount (ext2)

An ext2 init is a disk image. You open it, change it, and compress it again.
You need root.

```bash
xz -dc init.xz > init.img
mkdir -p /mnt/init
mount -o loop init.img /mnt/init
cp myscript.sh /mnt/init/usr/share/fog/lib/
umount /mnt/init
xz -9 --check=crc32 -c init.img > init-custom.xz
```

This method does not work on an initramfs init, because there is no file
system in it to mount.

## Method C: build the init from source

Use this method to add a program, or to change how one is built. FOS builds its
init with [Buildroot](https://buildroot.org/), which compiles every program from
source. A program that you copy from another Linux computer often does not run in
FOS, because the libraries it needs are not there.

You need a Debian or Red Hat based Linux computer. It does not have to be the FOG
server.

1. Get the source and start the build:

   ```bash
   git clone https://github.com/FOGProject/fos
   cd fos
   ./build.sh --install-dep --filesystem-only --arch x64
   ```

2. Answer `y` to "Would you like to edit the config file". The Buildroot menu
   opens. Turn on the packages that you need, save, and leave the menu.
3. Answer `y` to "We are ready to build are you". The script writes
   `dist/init.xz`.

Use `--arch x86` for `init_32.xz`, and `--arch arm64` for `arm_init.cpio.gz`.

**To add your own files** in the same build, put them in
`Buildroot/board/FOG/FOS/rootfs_overlay/` before you start, at the paths they must
have inside FOS. Method A also works on an init that you built.

**Keep your change.** Your package choices are in `fssourcex64/.config`. Later
builds in the same folder use that file. Copy it to `configs/fsx64.config` to use
it in a new copy of the source.

An init that you build does not update itself. Build it again for each FOS
release that you want.

For a driver, you need a custom kernel and not a custom init. See
[[compile-fos-kernel|Compile the FOS kernel]].

## A custom init and the script store

A custom init that is built from a FOS release without the script store
ignores `fosscripts=` and keeps reading the share. It does not get the
protection of the script store. Build the custom init again from FOS 1.7.0
and FOG 1.7.0, so that FOS fetches the scripts from the FOG
server. A custom init must not run a file from a share.

## Compress with `--check=crc32`

Methods A and B use `xz --check=crc32`. The build script in Method C does this for
you. The Linux xz decoder accepts only CRC32
or no check. xz's default is CRC64, and a client fails to boot an init
compressed with it.

## Step 2: serve the custom init

Copy `init-custom.xz` to the same folder on the FOG server as `init.xz`. That
is usually `/var/www/html/fog/service/ipxe/`.

To use it for chosen hosts only, open each host in the web UI and set
**Host Init** to `init-custom.xz`. Test it on one host before you set it on
more.

Give your file its own name. Do not overwrite `init.xz`. A FOG or FOS update
replaces `init.xz`, but it keeps a file with any other name. See
[Supported customizations](https://docs.fogproject.org/en/latest/management/server/supported-customizations/#kernels-and-inits-bzimage-initxz-).

## /tmp size on an initramfs init

On an older ext2 init, the **FOG_KERNEL_RAMDISK_SIZE** setting (FOG
Configuration → FOG Settings) sets the size of the ram disk that holds the
init. An initramfs init has no ram disk. With an initramfs init, the same
setting sets the largest size of `/tmp` in KB. FOS uses at least 64 MiB and at
most half of the client's memory. The default, 275000, gives about 268 MiB.
