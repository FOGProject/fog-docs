---
title: FOG 1.8 Changes
aliases:
    - FOG 1.8 Changes
    - 1.8 Docs
description: The pages that describe what is new in FOG 1.8, gathered in one place
context_id: fog-1-8-changes-home
tags:
    - 1_8-changes
    - home
---

# FOG 1.8 Changes

FOG 1.8.0 (released 2026-12-17) continues the 1.7 line. Everything in the 1.6 and 1.7 docs applies to 1.8. This page gathers the
pages that describe what is new in 1.8. Each page below has an "Applies to FOG
1.8 and later" note on the section or feature that is new.

## API

Start at [[kb/integrations/api|the API page]]. FOG 1.8 added:

- [[kb/integrations/api-v1#HTTPS|HTTPS]]: every credential and browser session needs HTTPS on `/api/v1`
- [[kb/integrations/api-expansion-and-pagination#Filter operators|Filters]]: `?filter=` is decoded one time

## Management

- [[management/web/dashboard|Dashboard]]: the Active tasks card and the menu
  headings
- [[management/web/hardware-models|Hardware Models]]: named kinds of machine,
  the rules that give a host its model from its inventory, and a firmware
  policy per model that can only make the firmware rule stricter
- [[management/web/winpe-media|WinPE Boot Media]]: upload the three files that
  `wimboot` needs, and boot Windows PE from an iPXE menu entry. A site node
  can serve the files to its scope
- [[1.6/management/web/multicast#Site storage nodes in one storage group|Multicast Sessions]]:
  a site storage node sends the multicast for its site's hosts
- [[management/web/network#Boot files from site nodes|Boot files from site nodes]]:
  an iPXE client loads the FOS kernel and init from a site node of its scope,
  after the main server proves the node's files
- [[1.6/management/web/storage-node#The report key of a node|Storage node report key]]:
  a storage node signs its image archive and restore results with its own key,
  and the main server makes the change
- [[1.6/management/web/storage-node#Storage node database access (1.8)|Storage node database access]]:
  a storage node writes nothing to the database and reads only masked views.
  Update the FOG server first
