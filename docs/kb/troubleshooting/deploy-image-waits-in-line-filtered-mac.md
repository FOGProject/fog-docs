---
title: Deploy Image Waits "In line" Forever — Filtered Network Address
aliases:
    - Deploy Image Waits "In line" Forever — Filtered Network Address
description: 'An unregistered computer repeats "Attempting to check in" and never starts when its only network address is in FOG_QUICKREG_PENDING_MAC_FILTER'
context_id: deploy-image-waits-in-line-filtered-mac
tags:
    - 1_8-changes
    - troubleshooting
    - pxe
    - imaging
---

# Deploy Image Waits "In line" Forever — Filtered Network Address

>[!info] Fixed on `dev-branch`, and in stable with the next release. See [fogproject#3599](https://github.com/FOGProject/fogproject/issues/3599).

## Symptom

A computer that is not registered starts **Deploy Image**, **Deploy Image by PIN** or **Join Multicast Session** from the boot menu. FOS loads, then repeats this line and never starts the deploy:

```
Attempting to check in
```

The text `In line for` and a time that grows can show after it. A FOS release after
`20261228-164754` says `waiting` in place of `In line for`.

FOS `20261228-164754` or newer can stop after one minute instead. See
[[check-in-refused-for-one-minute|The Server Refused the Check-In for One Minute]].

This happens only when every network address of the computer matches the setting `FOG_QUICKREG_PENDING_MAC_FILTER`.

## Cause

FOG removes the filtered addresses from each request. When none is left, FOG saves the task with no address. FOS then sends its own address, FOG removes it again, and FOG cannot find the task.

## Fix

Update the FOG server to `dev-branch`, or to the next stable release.

Until you update, do one of these:

- Remove the prefix that matches the computer from `FOG_QUICKREG_PENDING_MAC_FILTER`.
- Register the computer and start the deploy from the web interface.
