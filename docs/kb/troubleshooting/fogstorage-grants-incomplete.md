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
>FOG 1.8 changed what the message asks for. Read the section for your release.

## FOG 1.8 and later

### Symptom

An update of the main FOG server finishes, but the installer prints:

```text
 * Granting access to fogstorage database user.................Incomplete
   * Storage nodes cannot read the database until the database root user runs:
     CREATE DATABASE IF NOT EXISTS fog_node;
     GRANT ALL ON fog_node.* TO 'fogmaster'@'<its host>';
     GRANT SELECT ON fog_node.* TO 'fogstorage'@'%';
    * FOG 1.8 storage nodes write nothing to the database; they report each
   result to the main server, so the storage account keeps SELECT only.
     The database root user runs:
     REVOKE INSERT, UPDATE ON `fog`.`hosts` FROM 'fogstorage'@'%' ;
     ...
```

A release with the fix (fogproject `dev-branch` now, stable with the next
release) prints the master account by name, such as `'fogmaster'@'localhost'`,
and says that storage nodes read all of the database until the grants run.

### What this means

Nothing stops working. From FOG 1.8, a storage node reads `fog_node`: views
of the main database with the secret columns removed (fogproject#2998). Until
`fog_node` holds those views, a node falls back to the whole main database,
secrets included. The storage account also keeps the write rights that earlier
releases gave it.

>[!warning] The installer does not apply this by itself on most upgraded servers
>Building `fog_node` and changing the storage account's rights needs the
>database **root** account. The installer does not store the root password, and
>an update does not stop to ask for it. On a server whose database root account
>has a password (most installs upgraded from 1.5.8 or later), every update
>prints `Incomplete` and the storage nodes keep reading the whole database. The
>lockdown applies only after an administrator runs the steps below.

### Fix

1. Sign in to the database as root. [[kb/troubleshooting/fogstorage-grants-incomplete#Fix for FOG 1.7|Fix for FOG 1.7]]
   says how, also when you do not have the root password.
2. Run the printed `CREATE DATABASE` and `GRANT` lines. Use your own master
   account where the output shows `<its host>`. On the main server it is
   usually `'fogmaster'@'localhost'`.
3. Run the printed `REVOKE` lines.
4. Run the installer again. Its schema deploy builds the views in `fog_node`.
   A release before the fix builds them only when a schema step runs.
5. The second run prints one more line, `REVOKE SELECT ON fog.* FROM
   'fogstorage'@'%'`, if root still needs a password. Run it as root.
6. Run the installer a third time. It prints `Skipped` when the account holds
   SELECT on `fog_node` only.

To check the result, run this as root:

```sql
SHOW GRANTS FOR 'fogstorage'@'%';
```

The account must hold `USAGE ON *.*` and `SELECT ON fog_node.*`, and nothing
else.

Older installs also granted write rights on `imagingLog`, a table that FOG
1.6 removed. A release before the fix does not list a REVOKE for it. If
`SHOW GRANTS` still lists `imagingLog`, run:

```sql
REVOKE INSERT, UPDATE ON `fog`.`imagingLog` FROM 'fogstorage'@'%';
```

### Let later updates do this on their own

On a server with a local MariaDB 10.4 or later, the installer can sign in as
the database root user through the socket. The Linux root user then signs in
to `root@localhost` with no password, and the root password, if there is one,
keeps working. The installer runs as Linux root, so every later update does
the root steps itself and prints `Skipped`. Nothing is stored
(fogproject#3057).

A release with this change (fogproject `dev-branch` now, stable with the next
release) does it as follows:

| Database root account | What the installer does |
|---|---|
| No password | Switches it to socket sign-in, with no password. `-y` does this without a question; an interactive run asks, and Enter means Yes. |
| A password, interactive run | Asks for the password once (Enter skips), then adds socket sign-in and keeps the same password. |
| A password, `-y` run | Changes nothing, and prints the statement below for you to run once. |
| MySQL, MariaDB before 10.4, or a remote database | Changes nothing. The steps above stay manual. |

>[!warning] A program that signed in as root with no password can stop working
>After the switch, only the Linux root user signs in as `root@localhost`. A
>backup script or a web tool that signed in as root with no password gets
>`Access denied`. What changed, why, and the fixes:
>[[kb/troubleshooting/db-root-access-denied-after-update|Access Denied for
>root@localhost After a FOG Update]].

#### Add socket sign-in yourself

To add socket sign-in yourself, sign in as root and run this once. It is for a
root on `mysql_native_password`, and it keeps the same password without you
typing it:

```sql
SET @h = (SELECT authentication_string FROM mysql.user WHERE User='root' AND Host='localhost');
SET @s = CONCAT('ALTER USER ''root''@''localhost'' IDENTIFIED VIA unix_socket OR mysql_native_password USING ''', @h, '''');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
```

Check it from a root shell: `sudo mariadb` signs in with no password.

## FOG 1.7

### Symptom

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

### Cause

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

### Fix for FOG 1.7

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
