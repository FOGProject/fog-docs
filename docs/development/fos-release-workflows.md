---
title: FOS Release Workflows
description: How the FOS repo's GitHub Actions build and publish kernels and inits, how a release becomes Latest, and how to promote a tested experimental build
context_id: fos-release-workflows
aliases:
    - FOS Release Workflows
    - Experimental Release
    - Promoting a FOS experimental release
tags:
    - development
    - release
    - automation
    - fos
---
# FOS Release Workflows

[`FOGProject/fos`](https://github.com/FOGProject/fos) builds the kernels and
inits that FOG clients boot. [Fog Release](fog-release.md) covers how to update
their versions. This page covers how GitHub Actions builds and publishes them.

FOS has no `dev-branch`. Changes merge to `master`, and a release is built from
`master`. **A merge publishes nothing.** A maintainer starts each release by hand
from the Actions tab.

| Workflow | File | Use it to |
|---|---|---|
| Create Latest/Official Release | [`create_release.yml`](https://github.com/FOGProject/fos/blob/master/.github/workflows/create_release.yml) | Build and publish a Latest release, or the official release for a FOG version |
| Experimental Release | [`create_experimental_release.yml`](https://github.com/FOGProject/fos/blob/master/.github/workflows/create_experimental_release.yml) | Build some or all files for a test, as a prerelease |
| Promote Experimental to Latest | [`promote_experimental_release.yml`](https://github.com/FOGProject/fos/blob/master/.github/workflows/promote_experimental_release.yml) | Make a tested experimental build the Latest release, with no new build |
| Add USB Image to Release | [`make_usb.yml`](https://github.com/FOGProject/fos/blob/master/.github/workflows/make_usb.yml) | Build `fos-usb.img`. The two build workflows call it. |

## What "Latest" means

GitHub marks one release of a repository as **Latest**. A prerelease never gets
that mark. The FOG version decides which FOS release the installer downloads:

| FOG version | FOS release |
|---|---|
| `dev-branch` or a `working-*` branch | The one marked Latest, from `releases/latest/download/` |
| A stable FOG release | The official one, whose tag is that FOG version |

The installer option `--fos-channel` changes this default for a stable FOG
release.

So a new Latest release is live for every `dev-branch` and `working-*` install as
soon as it is published.

>[!warning] Do not change the format of the release name or the version lines
>FOG's **Kernels & Inits** page reads the start of the release name to label the
>release, so `Latest from <date>` must stay. It also reads the
>`Linux kernel <version>` and `Buildroot <version>` lines from the release text,
>and it skips a release that lacks one of them. Keep both lines when you edit the
>text of a release to add notes. FOG shows the tag but does not read it.

## Create Latest/Official Release

This is the normal way to publish. Leave both inputs alone for a Latest release.
Use them only for the FOS release that belongs to a stable FOG version.

| `is_official_release` | `official_fog_version` | Tag | Name |
|---|---|---|---|
| unchecked | leave blank | `<YYYYMMDD>-<HHMMSS>` in UTC, such as `20261227-182651` | `Latest from <date>` |
| checked | required | the FOG version | `FOG <version> kernels and inits` |

The run stops at once if only one of the two inputs is set, or if a release for
that FOG version already exists.

What the run does:

1. It downloads the Buildroot source packages once, for all three init builds.
2. It builds the kernel and the init for `x64`, `x86` and `arm64`. There is no
   choice of parts here.
3. If all six builds succeed, it checks the checksums and publishes the release.
   If one fails, it publishes nothing.
4. It compares the size of each published file with the built file, and uploads a
   missing or short file again.
5. It adds the USB image.

Only one of these runs works at a time. A second run waits for the first.

### An unchanged kernel is reused

[`reuse-kernel.sh`](https://github.com/FOGProject/fos/blob/master/.github/scripts/reuse-kernel.sh)
compares the kernel's source files with the commit of the current Latest release.
If nothing changed, the run copies that release's kernel and does not build one.
The files are `build.sh`, `dependencies.sh`, `package-funcs.sh`, the kernel
configuration for that architecture, `patch/kernel/` and `KernelPackages/`.

Two results of this are easy to miss:

- **A change to the workflow file alone does not rebuild a kernel.**
- **New `linux-firmware` files alone do not rebuild a kernel.** They arrive with
  the next change to one of the files above.

The inits are always built.

## Experimental Release

Use this to give a build to testers before it goes to everyone. It has six
checkboxes, one for each kernel and init, and all six are on by default. The run
stops if none is on.

- **Tag:** `EXP_<YYYYMMDD>-<HHMMSS>` in UTC.
- **Name:** `Experimental release from <UTC date and time>`.
- **Prerelease:** yes, so the installer never downloads it as Latest. The release
  text starts with a warning to back up the current files.

A build that nobody asked for does not block the release, but a failed build does.
This workflow always builds the kernels that you select. It never reuses one from
Latest. It adds the USB image only when both the x64 kernel and the x64 init are
selected.

## Promote Experimental to Latest

Use this when testers have confirmed an experimental build. The files that were
tested are the files that ship, because nothing is built again.

Run it with the tag of the experimental release, such as `EXP_20261226-222609`.
It refuses, and changes nothing, unless all of these are true:

- The release exists and is still a prerelease.
- Its text has both the kernel and the Buildroot version line.
- It has all three kernels, all three inits, the USB image, and a checksum file
  for each one.

So only an experimental build with all six parts can be promoted. If just the USB
image is missing, run **Add USB Image to Release** for that tag first.

The workflow then renames the release to `Latest from <date>`, replaces the
warning text, and moves the Latest mark. **The tag keeps its `EXP_` prefix**, so
the links that testers already have still work.

>[!note] Do not promote by hand
>Before this workflow existed, a maintainer edited the release on GitHub and
>changed its tag. That skips the checks above, and a new tag breaks the links to
>the files.

## USB image

`make_usb.yml` runs `create-usb-image.sh` with the files of the release. It adds
`fos-usb.img` and `fos-usb.img.sha256` to the same release. It does not start when
a release is published. The build workflows call it as their last step.

To add or rebuild the image for a release that exists, run **Add USB Image to
Release** by hand with the release tag.

## If a run fails

- **A build failed:** nothing is published. Fix the cause, then start a new run.
  The caches make the second run faster.
- **The release is published but its last check failed:** a file is missing or
  short on the release. This matters most for a Latest release, because servers
  may already download from it. Publish a new release, or upload the file again.
- **Only the USB step failed:** the kernels and inits are good. Run **Add USB Image
  to Release** for that tag.

## Related

- [Fog Release](fog-release.md) — the manual kernel/Buildroot/iPXE version-bump
  process that normally precedes a FOS release; that page's "FOS kernel" and
  "FOS init" sections describe updating `configs/kernel*.config`/
  `configs/fs*.config`, which is what these workflows then build and publish.
- [Stable Release Workflow](stable-release-workflow.md) — the analogous
  promotion pipeline for `fogproject` itself. Unlike FOS, that repo promotes
  through a `dev-branch → stable` PR gated on install-validation tests; FOS
  has no such branch model. Its pull requests pass a test suite before they
  merge, and a maintainer then starts the release by hand.
