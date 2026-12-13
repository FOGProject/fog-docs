---
title: Saving a Host's Active Directory Tab Clears or Changes Its OU
aliases:
    - Host OU empty after AD tab save
    - Host OU with an ampersand changes after AD tab save
description: Why saving the Active Directory tab on a host edit page empties the host's OU or changes an OU that contains an ampersand, the fixed-in version, and how to avoid it
context_id: ad-tab-save-clears-or-changes-ou
tags:
    - troubleshooting
    - hosts
    - active-directory
    - web-ui
---

# Saving a Host's Active Directory Tab Clears or Changes Its OU

>[!info] Fixed on `dev-branch` (FOGProject/fogproject#2759)
>The fix is on `dev-branch` now, and in stable with the next release.
>FOG 1.7.1 and earlier 1.6 and 1.7 releases have the problem.

## Symptom

You open a host and click **Save** on its **Active Directory** tab. One of these
happens:

- The host's OU is now empty. The OU field showed
  "- Please select an option -" before the save.
- The host's OU contained `&`, `<`, `>` or a quote, and it changed. For
  example, `OU=R&D,DC=example,DC=com` became `OU=R&ampD,DC=example,DC=com`.

## Cause

When the **FOG_AD_DEFAULT_OU** setting lists two or more OUs, the OU field is a
list built only from that setting. A host OU that is not in the setting was not
in the list. Nothing was selected, so the save wrote an empty OU.

The page also removed the `;` default-OU marker after it made the OU safe for
HTML. That cut the HTML code for characters such as `&`, so the save wrote the
damaged text back.

## What happens now

A host OU that is not in **FOG_AD_DEFAULT_OU** shows in the list, selected, so
a save keeps it. An OU with `&`, `<`, `>` or a quote saves unchanged.

## Update to `dev-branch`

Updating a FOG server to `dev-branch` is a supported update path. After the
update, saving the Active Directory tab keeps the OU.

## Workaround for older versions

Update the server to `dev-branch`. Or add the host's OU to
**FOG_AD_DEFAULT_OU** before you save the tab. An OU that contains `&`, `<`,
`>` or a quote has no workaround on older versions: check it after each save.
