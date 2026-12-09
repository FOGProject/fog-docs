---
title: 'Alpine Install Fails With "Call to undefined function FOG\Items\token_get_all()"'
aliases:
    - "Call to undefined function FOG\\Items\\token_get_all()"
    - "readlink: unrecognized option: m"
    - Alpine installer installs php83 and php84
description: Why installfog.sh failed on Alpine Linux 3.22, and why a re-run installed a mix of two PHP versions
context_id: alpine-install-fails-token-get-all
tags:
    - troubleshooting
    - installation
---

# Alpine Install Fails With "Call to undefined function FOG\Items\token_get_all()"

>[!info] FOG 1.6 and later
>The fix is on `dev-branch` now. It reaches stable with the next release. Alpine support is experimental.

## Symptom

On Alpine Linux 3.22, `installfog.sh -y` stops at the database schema step. The web server answers HTTP 500, and the PHP log shows:

```
Call to undefined function FOG\Items\token_get_all()
```

When you run the installer again, it installs a second PHP version next to the first, for example php83 and php84 packages together. Then the PHP-FPM service fails to start, because the installer names an FPM service for a version that is not fully installed.

The installer also prints this line at the certificate step:

```
readlink: unrecognized option: m
```

## Cause

There are three causes:

- Alpine ships the PHP tokenizer extension as its own package, `php8x-tokenizer`. Other distributions include it in the base PHP package. The FOG package list for Alpine did not name it, so the schema step could not call `token_get_all()`.
- The installer chose the PHP version from the package index before it refreshed the index. On a new server, the index was empty, so the installer chose php83. On the next run, the index was present and offered php84, so the installer added php84 packages next to the php83 ones.
- The installer calls `readlink -m`. Alpine's BusyBox `readlink` does not support `-m`.

## Fix

Update to a FOG version that has the fix, and run the installer again. The installer now:

- installs `php8x-tokenizer`, also on an upgrade of an existing server;
- refreshes the package index before it chooses the PHP version;
- keeps the PHP version that the server already uses;
- installs GNU `coreutils`, which has `readlink -m`.

## Workaround on earlier versions

Install the missing packages, then run the installer again. Use the PHP version that the server already has, for example `php83`:

```
apk update
apk add php83-tokenizer coreutils
```

If the server has packages from two PHP versions, remove the packages of the version that has no `-fpm` package.

## See also

- [[installation/server/requirements|Server Requirements]]
