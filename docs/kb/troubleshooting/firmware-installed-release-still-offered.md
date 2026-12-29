---
title: Firmware Page Still Offers a Release That Is Installed
aliases:
    - Firmware Page Still Offers a Release That Is Installed
    - the same firmware version under Installed and Offered
description: 'After a Firmware Update task, the Firmware page shows the same version under Installed and under Offered'
context_id: firmware-installed-release-still-offered
tags:
    - 1_7-changes
    - 1_8-changes
    - troubleshooting
    - firmware
---

# Firmware Page Still Offers a Release That Is Installed

>[!info] Applies to FOG 1.7 and later, before the fix for [fogproject#4335](https://github.com/FOGProject/fogproject/issues/4335).

## Symptom

A Firmware Update task installs a release and completes. Then the **Host devices** table on the **Firmware** page shows the same version for the device under **Installed** and under **Offered**.

## Cause

FOS sends the list of offered releases before the update. After the update, it sends only the installed versions. FOG kept the old list until a later task looked for updates again.

## Fix

Update FOG. When a computer then reports an offered release as installed, FOG removes that offer and the older ones for the device. Newer offers stay, for example a release that waits for approval. Your approval decisions do not change.

An offer that is already out of date goes away with the next Firmware Inventory or Firmware Update task of the computer.

## Workaround

Run the Firmware Update task on the computer again. It looks for updates and replaces the list.
