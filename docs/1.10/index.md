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
  a storage node, for the pull of images over HTTPS on a separate network.

## Image stores

- [[management/web/image-stores|Image Stores]], a page in **Infrastructure** that
  lists each image store with the folders of the storage nodes that lead to it,
  and lets you rename a store.
- [[kb/integrations/api-v1#Image stores|API routes for the image stores]], with
  the [[kb/integrations/api-problems#Codes|problem codes]]
  `image_store.invalid` and `image_store.not_found`.
