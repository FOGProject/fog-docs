---
title: A Stable FOS Release Is Missing From the Kernel List
aliases:
    - Kernel Update does not show an older release
    - Initrd Update does not show an older release
description: Why Kernel Update and Initrd Update showed only the newest 30 FOS releases, and how to install another release
context_id: fos-release-missing-from-kernel-list
tags:
    - troubleshooting
    - kernel
    - fos
---

# A Stable FOS Release Is Missing From the Kernel List

>[!info] FOG 1.8 and later
>The fix is on `dev-branch` now, and in stable with the next release.

## Symptom

Open **Imaging → Boot → Kernels & Inits** (**FOG Configuration → Kernel
Update** in FOG 1.8.0 and earlier). The list of available downloads shows
**Latest** releases, but the release for your FOG version is not in it. The API
lists `/availablekernels` and `/availableinitrds` miss it too.

## Cause

GitHub answers 30 releases when a request names no number, and FOG named none.
FOS can publish several releases a day, so a stable release soon left the list.

## Fix

Update to a FOG version that has the fix. Updating to `dev-branch` is a
supported way to get it now. The list then holds the newest 100 releases.

## Workaround on earlier versions

Download the files of the release from the
[FOS releases page](https://github.com/FOGProject/fos/releases). Then install
them as [[kb/reference/manual-kernel-upgrade|Manually Upgrade FOS Kernel]] says.
