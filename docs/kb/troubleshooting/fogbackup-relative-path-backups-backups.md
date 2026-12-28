---
title: FOGBackup.sh -B with a relative path creates backups/backups
aliases:
    - FOGBackup.sh -B with a relative path creates backups/backups
    - FOG backup is in backups/backups
description: Why FOGBackup.sh with a relative -B path puts the backup one folder too deep, the workaround, and the related fault of a FOG program folder with a single quote in its name
context_id: fogbackup-relative-path-backups-backups
tags:
    - troubleshooting
    - backup
    - installer
---

# FOGBackup.sh -B with a relative path creates backups/backups

## Symptom

You give `FOGBackup.sh -B` a relative path, such as `backups`. The script puts
the dated backup folder in `backups/backups`, not in `backups`.

An absolute path does not have this fault.

## Cause

The script changed into the backup folder and then used the relative path again.

## Fix

Update to a FOG version that has the fix. A relative path then puts the dated
backup folder directly in the folder that you gave.

## Workaround on older versions

Give `-B` an absolute path, which is a path that starts with `/`.

## A FOG program folder with a ' in its name

Before the same fix, a `'` in the name of the FOG program folder also broke two
files that the installer writes:

- `/etc/fog/fog.conf`
- `fogpaths.php`

Both files put the folder name inside single quotes, and the installer did not
escape the `'` in the name. With the fix, the installer escapes it in both files.
