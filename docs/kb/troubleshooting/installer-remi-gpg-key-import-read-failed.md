---
title: 'Installer Stops at "Adjusting repository ... Failed!" — RPM-GPG-KEY-remi: import read failed'
aliases:
    - "RPM-GPG-KEY-remi: import read failed"
    - Failed to connect to rpms.remirepo.net
    - Adjusting repository Failed
description: Why the FOG installer failed on a Red Hat family server when the Remi origin server was down, even though the Remi key was already on disk
context_id: installer-remi-gpg-key-import-read-failed
tags:
    - troubleshooting
    - installation
---

# Installer Stops at "Adjusting repository ... Failed!" — RPM-GPG-KEY-remi: import read failed

>[!info] FOG 1.6 and later
>Fixed in FOG 1.6 dev-branch builds after [pull request #2307](https://github.com/FOGProject/fogproject/pull/2307) merges. It reaches stable with the next monthly stable release.

## Symptom

On a Red Hat family server, for example Rocky Linux 9 or 10, the installer stops here:

```
 * Adjusting repository (can take a long time for cleanup).....Failed!
```

The error log shows:

```
curl: (7) Failed to connect to rpms.remirepo.net port 443: Connection refused
error: https://rpms.remirepo.net/enterprise/9/RPM-GPG-KEY-remi: import read failed(2).
```

The version in the URL matches your OS: `enterprise/9` on EL 9, `enterprise/10` on EL 10.

## Cause

The installer imports the Remi repository signing key on every run. It downloaded the key from the Remi main server, `rpms.remirepo.net`. When that server is down, the download fails, and the installer stops.

This happened even when the key was already on disk. The `remi-release` package ships the key as `/etc/pki/rpm-gpg/RPM-GPG-KEY-remi.el<N>`. The Remi mirrors keep working during such an outage, so dnf can still install packages. Only the key download needs the main server.

## Fix

Update to a FOG version that has the fix. The installer now imports the key from the local file when `remi-release` is installed. It downloads the key only when the file is missing. Run the installer again.

## Workaround on earlier versions

Wait until `rpms.remirepo.net` answers again, then run the installer again. To check, run:

```
curl -sS -o /dev/null -w '%{http_code}\n' https://rpms.remirepo.net/enterprise/9/RPM-GPG-KEY-remi
```

`200` means the server is back. Use `enterprise/10` on EL 10.

## See also

- [[installer-checking-package-php-pecl-zip-failed|Installer Stops at "Checking package: php-pecl-zip ... Failed!"]]
