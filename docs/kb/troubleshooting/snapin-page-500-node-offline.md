---
title: Snapins Page Answers 500 When a Storage Node Is Offline
aliases:
    - Snapins page 500
    - natcasesort string given
description: The Snapins pages fail with HTTP 500 while the master storage node does not answer
context_id: snapin-page-500-node-offline
tags:
    - troubleshooting
    - snapins
    - storage
---

# Snapins Page Answers 500 When a Storage Node Is Offline

## Symptom

The snapin list, or a snapin's own page, does not open and answers HTTP 500. The
web server's error log shows one of these lines:

```
natcasesort(): Argument #1 ($array) must be of type array, string given
array_filter(): Argument #1 ($array) must be of type array, string given
```

## Cause

The master storage node of the snapin's storage group is offline. FOG could not
read its list of snapin files, and the page did not handle the missing list.

## Fixed in

FOG 1.8.1 `dev-branch` builds from 2026-12-22, and later releases. The page opens
while the node is offline. The file menu then offers only the snapin's current
file, so you can still save other changes.

## Workaround

Start the master storage node, or make sure that the FOG server can reach it over
SSH or HTTP. Then reload the page.

## See also

- [[snapins|Snapins]]
