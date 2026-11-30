---
title: 'Installer Stops at "Checking package: php-pecl-zip ... Failed!"'
aliases:
    - "Checking package: php-pecl-zip Failed"
    - Package php-pecl-zip available, but not installed
    - php-zip provides php-pecl-zip
description: Why the FOG installer failed on a Red Hat family server where another package, such as Remi's PHP 8.6 php-zip, provides php-pecl-zip
context_id: installer-checking-package-php-pecl-zip-failed
tags:
    - troubleshooting
    - installation
---

# Installer Stops at "Checking package: php-pecl-zip ... Failed!"

>[!info] FOG 1.6 and later
>Fixed in FOG 1.6 dev-branch builds after the fix for [issue #2249](https://github.com/FOGProject/fogproject/issues/2249) merges. It reaches stable with the next monthly stable release.

## Symptom

On a Red Hat family server, for example Oracle Linux 10 with PHP 8.6 from the Remi repository, the installer stops here:

```
Checking package: php-pecl-zip.................Failed!
```

The error log shows:

```
Package php-pecl-zip available, but not installed.
No match for argument: php-pecl-zip
```

`dnf install php-pecl-zip` reports that `php-zip` is already installed.

## Cause

FOG asks for the PHP zip extension as `php-pecl-zip`. Remi's PHP 8.6 ships the extension as `php-zip`, and `php-zip` declares that it provides `php-pecl-zip`. So dnf installs `php-zip` for that request.

The installer then checked for an installed package with the exact name `php-pecl-zip`. No package has that name, so the check failed and the install stopped.

## Fix

Update to a FOG version that has the fix. The installer now also accepts an installed package that provides the name, the same way dnf does. Run the installer again.

## Workaround on earlier versions

The PHP zip extension is installed, and only the check fails. Pull the latest dev-branch after the fix merges, and run the installer again.

## See also

- [[installation/server/command-line-options|Installer Command Line Options]]
