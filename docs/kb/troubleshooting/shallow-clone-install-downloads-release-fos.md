---
title: Install From a Shallow Clone Downloads the Release-Tag FOS, Not Latest
aliases:
    - Install From a Shallow Clone Downloads the Release-Tag FOS, Not Latest
    - Install from a shallow clone downloads the wrong FOS
    - git clone --depth 1 installs the wrong FOS
    - fatal detected dubious ownership in repository
description: An install from a git clone --depth 1 of a working branch downloads the FOS release tagged 1.6.1 instead of Latest, and under su - git reports dubious ownership
context_id: shallow-clone-install-downloads-release-fos
tags:
    - troubleshooting
    - installer
    - fos
---

# Install From a Shallow Clone Downloads the Release-Tag FOS, Not Latest

> [!info] Applies to FOG 1.6
> This happens when you install from a `git clone --depth 1` of a working
> branch such as `dev-branch`. A full or blobless clone installs Latest.

## Symptom

An install from a shallow clone downloads the wrong FOS. The installer fetches
the FOS release tagged for the release version (`1.6.1`), not Latest. The
kernel and init are older than the ones on `dev-branch`.

You can also see this message from `git` when you run the installer as root
with `su -`, on a clone that another user owns:

```
fatal: detected dubious ownership in repository
```

The same message stops the `updatefog.sh` channel switch at "Fetching FOG".
It also stops `revertupdate.sh --checkout`, which reports "git refused".

## Cause

A `git clone --depth 1` has no commit graph. So `.githooks/lib/write-version-file.sh`
cannot count the commits and writes no `commons/version.php`. `FOG_VERSION`
then falls back to the release constant (`1.6.1`) in `System.php`. The
installer takes that value for a release and downloads the FOS release tagged
`1.6.1`.

The `dubious ownership` message has a separate cause. The installer runs as
root. With `su -`, git does not know the user who owns the clone. Git older
than 2.38 ignores the `safe.directory` settings that the installer passed on
the command line. So git refused to read the clone, and the installer could not
read its branch or its version.

## The fix

A shallow clone of a working branch now writes no `version.php` and downloads
Latest FOS. The installer runs its git reads as the owner of the clone, with
`runuser`, when it runs as root under `su -`. Under `sudo`, git runs as
before. Alpine has no `runuser` by default and keeps the old behavior.

The `updatefog.sh` channel switch (`fetch`, `checkout`, `merge`, `reset`) and
`revertupdate.sh --checkout` run their git writes the same way
(FOGProject/fogproject#2584). Under `su -`, the `fetch` uses the git
credentials of the clone's owner, not the credentials of root. Under `sudo`, or
for a clone that root owns, git runs as before.

`--fos-channel release` still wins. On a shallow clone it downloads the FOS
release that matches the release version.

`update.sh` and `revertupdate.sh` stop when they cannot read the status of
the clone. They no longer treat an unreadable status as a clean tree.

On `dev-branch` now; in stable with the next release.

The fix comes from FOGProject/fogproject#2563.

## Workaround for older versions

Use one of these workarounds:

- Clone without `--depth 1`. A full clone or a blobless clone
  (`git clone --filter=blob:none`) installs Latest.
- Run `./installfog.sh --fos-channel latest` on the shallow clone.
- Update to `dev-branch`, then run the installer again.
- For `dubious ownership`, run the installer with `sudo` from your own user,
  not with `su -`. This also applies to `updatefog.sh` and `revertupdate.sh`.
