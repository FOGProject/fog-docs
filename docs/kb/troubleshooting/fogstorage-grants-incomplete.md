---
title: Installer Shows "Granting access to fogstorage database user ... Incomplete"
aliases:
    - fogstorage Grants Incomplete
    - Granting access to fogstorage database user Incomplete
description: What to do when the installer cannot grant the fogstorage account its storage-node tables because the database root login fails
context_id: fogstorage-grants-incomplete
tags:
    - troubleshooting
    - kb
    - installation
    - database
    - storage-node
---

# Installer Shows "Granting access to fogstorage database user ... Incomplete"

>[!info] Applies to FOG 1.7.0 and later
>FOG 1.7.0 added the `syncStates` grant and the check that prints this message.

## Symptom

An update of the main FOG server finishes, but the installer prints:

```text
* Granting access to fogstorage database user.........Incomplete
  * Storage nodes cannot record Image Verify, Storage Sync, software cache,
    image archive or image restore results until the database root user runs:
    GRANT INSERT,UPDATE ON fog.imageVerifications TO 'fogstorage'@'%';
    GRANT INSERT,UPDATE ON fog.fileHashes TO 'fogstorage'@'%';
    GRANT INSERT,UPDATE ON fog.syncStates TO 'fogstorage'@'%';
```

After the #2964 fix, the list can also hold the image archive and restore
grants. Some of them name columns:

```text
    GRANT UPDATE(irState,irMessage,irChecked) ON fog.imageRestore TO 'fogstorage'@'%';
    GRANT UPDATE(iaState,iaBytes,iaPendingPath),DELETE ON fog.imageArchive TO 'fogstorage'@'%';
    GRANT INSERT,DELETE ON fog.imageArchiveStats TO 'fogstorage'@'%';
    GRANT INSERT,DELETE ON fog.imageManifestFiles TO 'fogstorage'@'%';
    GRANT UPDATE(imageEnabled) ON fog.images TO 'fogstorage'@'%';
```

The list shows only the tables that are missing a grant. The database name is
your `DB_name`, usually `fog`.

On FOG 1.8 the five archive and restore grants are not in the list. A 1.8
storage node sends those results to the main server instead (fogproject#2974).
If the account still holds them from an earlier release, the list ends with
REVOKE lines, for example:

```text
    REVOKE UPDATE (`irState`, `irMessage`, `irChecked`) ON `fog`.`imageRestore` FROM 'fogstorage'@'%';
```

Run those lines too. On a server with an external database (`DB_external`),
the installer prints every possible REVOKE line on each run. A line that fails
with error 1141 or 1147 names a right the account does not hold. Skip it.

Until the grants are in place, storage nodes cannot record Image Verify
results, and the [[storage-sync|Storage Sync Overview]] shows **Not checked
yet** for the nodes of a group whose master is a storage node.

## Cause

Storage nodes sign in to the main database as the `fogstorage` account. FOG
gives that account INSERT and UPDATE on a short list of tables, and a few
column-level rights for image archive and restore. When a release
adds a table to the list, only the database **root** account can grant it. The
`fogmaster` account in `.fogsettings` cannot.

The installer tries the root login. If root needs a password, the installer
does not stop to ask, because an unattended update must not wait for input. It
prints the GRANT lines and continues.

Root usually needs a password because an earlier install set one. When the
installer finds a blank database root password, it asks for a new one, or it
generates one and prints it once. It never stores that password.

## Fix

Run the printed GRANT lines as the database root user, then run the installer
again. The installer checks the grants and prints `Skipped` when they are all
present.

**If you have the root password**, sign in on the main FOG server and run the
lines:

```bash
mysql -u root -p
```

**If you do not have the root password**, try the Linux root account first.
Many MariaDB 10.4 and later installs let the Linux root user sign in to the
database without a password:

```bash
sudo mysql
```

**If both fail**, reset the database root password with the standard recovery
procedure for a lost root password: [Resetting the Root
Password](https://dev.mysql.com/doc/refman/8.0/en/resetting-permissions.html).
The same procedure works on MariaDB. It needs one database restart, so plan a
maintenance window. Keep the new password in a password manager. Then sign in
with it and run the GRANT lines.

>[!note]
>The FOG installer does not reset or bypass the database root password for
>you. That is an administrator task on the database server.
