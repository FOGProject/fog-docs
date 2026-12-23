---
title: updatefog.sh Cannot Check Out the Branch of Another Channel
aliases:
    - pathspec did not match any file(s) known to git
    - updatefog.sh fails when switching to Beta
description: Why updatefog.sh stops at "Checking out working-…Failed!" when you change the update channel of a server that has a single-branch or shallow Git clone, the fix, and a workaround
context_id: updatefog-channel-switch-pathspec
tags:
    - troubleshooting
    - update
    - git
---

# updatefog.sh Cannot Check Out the Branch of Another Channel

>[!info] Fixed on `dev-branch` (FOGProject/fogproject#3449)

## Symptom

You change the update channel, for example with `./updatefog.sh --channel beta`.
The fetch succeeds, and the checkout fails:

```
Fetching FOG (working-1.9)........OK
Checking out working-1.9.........Failed!
```

The error log shows this line:

```
error: pathspec 'working-1.9' did not match any file(s) known to git
```

`bootstrap.sh` can stop at the same point when it finds an existing checkout.

## Cause

The Git clone on the server holds only one branch. `git clone --single-branch`
and `git clone --depth` make such a clone. Git then fetches only that branch, and
it cannot check out the branch of another channel.

To see what the clone fetches, run this command in the FOG checkout:

```
git config --get-all remote.origin.fetch
```

A clone with one branch shows the name of that branch. A full clone shows
`+refs/heads/*:refs/remotes/origin/*`.

## Fix

Update to a FOG version that has the fix. The clone follows its own branch, so
update on your current channel first, and change the channel after that. The fix
does not change the Git settings of the clone.

## Workaround on earlier versions

Run these commands in the FOG checkout as the user who owns it. Then run
`updatefog.sh` again.

```
git config --replace-all remote.origin.fetch '+refs/heads/*:refs/remotes/origin/*'
git fetch origin
```

The clone then fetches every branch.
