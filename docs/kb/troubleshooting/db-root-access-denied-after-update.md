---
title: Access Denied for root@localhost After a FOG Update
aliases:
    - Access denied for user 'root'@'localhost'
    - ERROR 1698
    - ERROR 4151
    - database root socket sign-in
description: Why a program that signed in to the database as root with no password gets Access denied after a FOG update, and how to fix it
context_id: db-root-access-denied-after-update
tags:
    - troubleshooting
    - kb
    - installation
    - database
---

# Access Denied for root@localhost After a FOG Update

>[!info] Applies to releases with fogproject#3057 and fogproject#3058
>FOG 1.8.1.30 and later, on the Stable and Patches channels. Local MariaDB 10.4 or
>later only.

## Symptom

After a FOG update, a program that signs in to the database as `root` with no
password fails with:

```text
ERROR 1698 (28000): Access denied for user 'root'@'localhost'
```

A program that signs in over TCP (`-h 127.0.0.1`, or from another computer) as
`root` with no password fails with:

```text
ERROR 4151 (HY000): Access denied, this account is locked
```

Examples are a backup script that runs as a normal Linux user, phpMyAdmin on
the FOG server, or a monitoring agent. `sudo mariadb` still works.

## What changed

The FOG installer found database root accounts with no password, and changed
them:

- **`root@localhost`** now uses **socket sign-in**: only the Linux root user
  can sign in as `root@localhost`, and it needs no password. Before, anyone on
  the server could sign in as `root@localhost` with no password
  (fogproject#3057).
- **Root accounts for other hosts**, such as `root@127.0.0.1`, `root@::1` or
  `root@%`, are now **locked**. Socket sign-in cannot apply to a sign-in over
  TCP. Before, anyone who reached the database over TCP could sign in as root
  with no password. The account, its grants and its settings stay
  (fogproject#3058).

An unattended update (`-y`) makes these changes without a question. An
interactive update asks first, and Enter means Yes. The installer prints a line
for each change, with the accounts it changed.

The installer does not change:

- a root account that has a password. For `root@localhost`, it can add socket
  sign-in and keep the password, but only when you type the password in an
  interactive run;
- MySQL, MariaDB before 10.4, or a database on another server.

## Why

- **Security.** A database root with no password lets every local user, and
  every program on the server, read and change every database, FOG's included:
  host records, image definitions, user accounts and the stored credentials.
  With socket sign-in, only someone who is already Linux root gets database
  root. A root account for another host with no password is worse: `root@%`
  lets in anyone on the network who can reach the database port.
- **Updates finish on their own.** Some update steps need database root, for
  example the storage node lockdown in
  [fogstorage Grants
  Incomplete](https://docs.fogproject.org/en/latest/kb/troubleshooting/fogstorage-grants-incomplete/). The installer runs as Linux root, so with socket sign-in it
  gets database root on every run, and no password is stored anywhere.
- **It is the MariaDB default.** MariaDB 10.4 and later install
  `root@localhost` with socket sign-in on Debian, Ubuntu and Fedora.

## Fix

Pick one for each program that fails.

**Run it as Linux root**, for example from root's crontab or with `sudo`.

**Give it its own database account** with only the rights it needs. This is the
best fix. For a backup with `mariadb-dump`:

```sql
CREATE USER 'backup'@'localhost' IDENTIFIED BY '<a new password>';
GRANT SELECT, LOCK TABLES, SHOW VIEW, EVENT, TRIGGER ON *.* TO 'backup'@'localhost';
```

**Give root a password as well.** Sign in with `sudo mariadb` and run:

```sql
ALTER USER 'root'@'localhost' IDENTIFIED VIA unix_socket OR mysql_native_password USING PASSWORD('<a new password>');
```

Linux root still signs in with no password, so FOG updates keep working. The
program then signs in with that password.

**For a locked account** (`ERROR 4151`), give it a password, then unlock it.
Use the host from the error, here `127.0.0.1`:

```sql
ALTER USER 'root'@'127.0.0.1' IDENTIFIED BY '<a new password>';
ALTER USER 'root'@'127.0.0.1' ACCOUNT UNLOCK;
```

The installer does not lock an account that has a password.

## Keep the old behavior

On a server whose database root has no password, run the installer
interactively (without `-y`). Answer `n` to the socket sign-in question: the
installer then asks you to set a root password instead, as it did before. It
does not leave `root@localhost` with no password. Answer `n` to the lock
question: the other root accounts stay as they are, with no password.
