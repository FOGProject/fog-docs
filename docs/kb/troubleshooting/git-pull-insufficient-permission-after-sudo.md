---
title: git pull Fails With "insufficient permission for adding an object to repository database"
aliases:
    - insufficient permission for adding an object to repository database
    - git pull fails after sudo updatefog.sh
description: Why git pull in the FOG checkout stops with "insufficient permission for adding an object to repository database" after sudo updatefog.sh, and how to give the files back to your user
context_id: git-pull-insufficient-permission-after-sudo
tags:
    - troubleshooting
    - update
    - git
---

# git pull Fails With "insufficient permission for adding an object to repository database"

>[!info] Fixed by FOGProject/fogproject#3977

## Symptom

You run `git pull` in the FOG checkout as your own user, and it stops with this
message:

```
insufficient permission for adding an object to repository database
```

## Cause

An earlier `sudo updatefog.sh` left files that belong to root in your clone.
Under `sudo`, Git runs as root in the checkout, so the new objects and files
belong to root. Your user cannot add to them.

## Fix

Give the checkout back to your user. Replace `<user>` with your user name and
`<checkout>` with the folder of your FOG checkout:

```
sudo chown -R <user>: <checkout>
```

Then run `git pull` again.

## With the fix

`updatefog.sh`, `installfog.sh` and `revertupdate.sh` now give the files that
root owns in the checkout back to you. This happens only when you own the
checkout and you run the script with `sudo`. The `tmp` and `bin/error_logs`
folders are not changed. If the change of owner fails, the error goes to the
error log and the update continues.
