---
title: Saving a Host's Active Directory Tab Blanks Its Windows Product Key
aliases:
    - Saving a host's Active Directory tab blanks its product key
    - Host product key empty after AD tab save
description: Why saving the Active Directory tab on a host edit page empties the host's Windows product key, the fixed-in version, and how to avoid it
context_id: ad-tab-save-blanks-product-key
tags:
    - troubleshooting
    - hosts
    - active-directory
    - web-ui
---

# Saving a Host's Active Directory Tab Blanks Its Windows Product Key

>[!info] Fixed on `dev-branch` (FOGProject/fogproject#2754)
>The fix is on `dev-branch` now, and in stable with the next release.
>FOG 1.7.1 and earlier 1.6 and 1.7 releases have the problem.

## Symptom

You open a host and click **Save** on its **Active Directory** tab. The host's
Windows product key is now empty. The key was set before the save.

## Cause

The Active Directory tab has no product key field. The save wrote an empty
product key to the host, which replaced the stored key.

The group Active Directory tab is not affected.

## What happens now

The Active Directory tab save writes the host's current product key back
unchanged.

## Update to `dev-branch`

Updating a FOG server to `dev-branch` is a supported update path. After the
update, saving the Active Directory tab keeps the product key.

## Workaround for older versions

Update the server to `dev-branch`. Or enter the key again on the host's
**General** tab after each save of the **Active Directory** tab.
