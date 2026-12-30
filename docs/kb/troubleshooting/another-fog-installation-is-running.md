---
title: Another FOG Installation or Update Is Running
aliases:
    - Another FOG Installation or Update Is Running
    - Another FOG installation or update is running (process ID
description: Why installfog.sh or updatefog.sh stops because another FOG installation or update is running, how to find that run, and what to do with it
context_id: another-fog-installation-is-running
tags:
    - troubleshooting
    - update
    - installation
---

# Another FOG Installation or Update Is Running

>[!info] On `dev-branch` (FOGProject/fogproject#4441) and in FOG 1.9

## Symptom

A FOG script stops with this message:

```
Another FOG installation or update is running (process ID <ID>, started <date> <time>). Nothing was changed. Try again when it is done.
```

## Cause

Two scripts that change the FOG installation must not run at the same time. The
second one stops before it changes anything. The first one can be:

- an installation or an update in another terminal, also one that waits for an
  answer to a question
- the automatic update of FOG 1.9, which starts between 03:00 and 04:00 server
  time, or after the next boot when the server was off at that time

## What to do

1. Look at the process. Put in the process ID from the message:

    ```
    ps -o pid,lstart,tty,args -p <ID>
    ```

2. Wait until that run ends. If it waits for an answer, go to its terminal and
   answer it, or stop it there with Ctrl+C.
3. Start your script again.

There is no lock file to delete. When a run was killed, or the server restarted,
the next run starts normally.

When the automatic update is the second one, it installs nothing that night. The
**Automatic updates** box on **FOG Configuration → Versions & Updates** shows
**Skipped** with this reason, and the next run tries again.

## Earlier versions

Earlier versions do not check this. Do not start an installation while another
one runs. On a FOG 1.9 server with the automatic update, do not install by hand
between 03:00 and 04:00, and not directly after a boot when the server was off at
that time. This command shows whether the automatic update runs now:

```
systemctl status fog-update.service
```
