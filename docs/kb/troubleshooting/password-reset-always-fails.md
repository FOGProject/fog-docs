---
title: Password Reset Ends With "Failed to perform password change task"
aliases:
    - Failed to perform password change task
    - Password Reset task fails
    - No password was changed
description: Why the Password Reset task ended with an error, or said Task Complete with the old password still in use, the fixed version, and what each message means
context_id: password-reset-always-fails
tags:
    - troubleshooting
    - tasks
    - windows
    - fos
---

# Password Reset Ends With "Failed to perform password change task"

>[!info] Fixed in the FOS release after 20261231-144138 (FOGProject/fos#396)
>Update the kernel and the init files in FOG to get the fix.

## Symptom

A **Password Reset** task stops with one of these messages:

```
Failed to perform password change task
Could not mount /dev/sda2
```

Or the task says `Task Complete`, and the old password is still in use.

## Cause

FOS let the kernel choose the driver for the Windows partition. The driver
could be one that only reads. FOS also read the answer of the password tool
the wrong way round. A changed password was a failure, and an account that
does not exist was a success.

## What happens now

FOS mounts the Windows partition in the same way as the other tasks, and skips
the partitions that cannot hold Windows.

>[!warning]
>If Windows was hibernated, or was shut down with Fast Startup, the task
>removes the saved session. Work that was open and not saved is lost.

| Message | What to do |
|---|---|
| `No password was changed: FOS found no Windows with the account ...` | Look at the account name in the task. It must be a local account of that computer. An Active Directory account has no password there. |
| `BitLocker is on ...` | Turn BitLocker off in Windows first. |
| `Could not mount ...` | Read the reason below the message. Start Windows, let it check the disk, then shut it down. |
