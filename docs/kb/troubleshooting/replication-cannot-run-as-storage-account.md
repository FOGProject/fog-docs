---
title: Replication Cannot Run as the Storage Account
aliases:
    - cannot run as the storage account
    - cannot give the transfer log to the storage account
description: What to do when the replicator log says it cannot run as the storage account, or an image, snapin or sync item stops replicating after an update
context_id: replication-cannot-run-as-storage-account
tags:
    - troubleshooting
    - replication
    - images
    - snapins
    - storage
---

# Replication Cannot Run as the Storage Account

> [!note]
> Applies to FOG 1.6 dev-branch and later.

## Symptom

An image, a snapin or a sync item does not reach the other storage nodes. The
replicator log has one of these lines. On FOG 1.6 dev-branch the log is
`/opt/fog/log/fogsyncreplicator.log` for images, snapins and sync items. Older
versions wrote the image lines to `/opt/fog/log/fogreplicator.log`.

```
Not syncing <kind> <name>: cannot run as the storage account, because the storage account does not exist on this server.
Not syncing <kind> <name>: cannot run as the storage account, because the storage account is root.
Not syncing <kind> <name>: cannot run as the storage account, because the setpriv command is not installed.
Not syncing <kind> <name> to <node>: cannot give the transfer log to the storage account.
Not syncing <kind> <name> to <node>: lftp could not be started.
Not syncing <kind> <name> to <node>: lftp did not accept its commands.
```

Or the transfer log for one item shows `Permission denied` for a file or a
folder.

Newer versions name the account in the first line:

```
Not syncing <kind> <name>: cannot run as the storage account, because the storage account "fogproject" does not exist on this server.
```

The image verification log can show `Chunk index skipped: no storage account`.
Nothing replicates to other nodes or groups.

## What it means

The replicators copy files with `lftp`. They used to start `lftp` as root.
The storage account owns the image and snapin folders. Between FOG's path
check and the copy, that account could swap a folder for a symlink, and root
`lftp` then copied any file on the server to a storage node.

Now `lftp` runs as the storage account, through the `setpriv` command. It can
read only what the storage account can read. The storage account is the
`STORAGE_FTP_USERNAME` that the installer sets, `fogproject` by default.

FOG gives `lftp` the node's FTP login on its standard input, not on its
command line. Any local user can read a command line, for example with `ps`.

FOG never falls back to root. If it cannot run `lftp` as the storage account,
it skips the transfer and logs why. It checks this before it deletes anything
on the target node.

This check runs on the master node of each storage group, because that node
does the copy for its group. A storage node that is a group master needs the
same FOG version as the main server, and its own `setpriv`. Run the installer
on that node too.

## Fix

| Log line | Fix |
|---|---|
| the storage account does not exist | Run the installer again. It creates the account. |
| the storage account is root | Set the storage account to a normal account, then run the installer again. |
| the setpriv command is not installed | Run the installer again. It installs `setpriv` (util-linux; the `setpriv` package on Alpine). The busybox `setpriv` does not work. |
| cannot give the transfer log to the storage account | Check that `/opt/fog/log` exists and that the transfer log there is a regular file, not a symlink. |
| lftp could not be started | Check that `/opt/fog/log` exists and that the service log there can be written. |
| lftp did not accept its commands | lftp stopped before it read its login. Check that `lftp` is installed, and run the installer again. |
| `Permission denied` in a transfer log | Give the file or folder to the storage account, for example `chown -R fogproject:fogproject /images/<folder>`. |

The installer gives `/images` and the snapin folder to the storage account
each time it runs. A `Permission denied` usually means a custom storage path,
or a file someone placed there as root with mode `0600`.

## The account exists, but the log says it does not

On `dev-branch` from 2026-12-03 until the fix, every item can log "the
storage account does not exist on this server" even when the account exists.
Replication and image verification run `lftp` as the storage account. The
`config.class.php` that the installer wrote defined the account name only for
the schema page. It did not define it for the background services. The
services then could not find the account.

The fix is FOGProject/fogproject#2519. It is on `dev-branch` now. It reaches
`stable` with the next release. A server gets the fix when the installer
next writes `config.class.php`. Update to `dev-branch`, which runs the
installer. Then restart the services, because they read that file only when
they start:

```
sudo systemctl restart FOGSyncReplicator FOGImageVerify
```

To check after the update, run this as root:

```
sudo php -r '$node=""; require "/var/www/fog/commons/config.class.php"; new Config(); var_dump(defined("STORAGE_FTP_USERNAME"));'
```

It prints `bool(true)`. If your web root is not `/var/www/fog`, use the path
of your install's `commons/config.class.php`.

If the log line names an account, and `getent passwd <name>` prints nothing,
the account really does not exist. Run the installer again. It creates the
account.

## Older versions

Before this change, the replicators ran `lftp` as root, and these lines do not
appear. Update to `dev-branch` to get the change.
