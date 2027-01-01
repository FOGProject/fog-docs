---
title: FOG 1.10 Changes
aliases:
    - FOG 1.10 Changes
    - 1.10 Docs
description: The pages that describe what is new in FOG 1.10, gathered in one place
context_id: fog-1-10-changes-home
tags:
    - 1_10-changes
    - home
---

# FOG 1.10 Changes

FOG 1.10 is not released yet. Everything in the 1.6, 1.7, 1.8 and 1.9 docs
applies to 1.10. This page gathers the pages that describe what is new in 1.10.
Each page below has an "Applies to FOG 1.10 and later" note on the section that
is new.

## Tasks

- [[management/web/tasks#A deployment that stops making progress|Task Health]]
  warns when a confirmed deployment transfer stops making progress. Active
  Tasks, the Dashboard, and API v2 show the assessment with a compatible FOS
  build.

## Storage nodes

- [[management/web/storage-node#Replication address|A replication address]] on
  a storage node, for the pull of images over HTTPS on a separate network. The
  master does not yet accept a pull from that address. Read the warning in that
  section before you set it.
