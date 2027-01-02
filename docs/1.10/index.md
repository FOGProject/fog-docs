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

## The web interface

- The address of a page names the open tab, for example
  `?node=host&sub=edit&id=42#host-software`. Back, Forward, a reload, a bookmark
  and a link that you send open the same tab again. Text that you did not save
  does not come back.

## Tasks

- [[management/web/tasks#See the screen of a computer during a task|The screen of a computer]]
  in the task list, while FOS works on it, and its last screen after the task ended.
- [[management/web/tasks#When a host already has a task|A dialog for tasks that
  are in the way]] when you start a deploy or a capture. It lists them, and lets
  you cancel a task or leave a host out without a new form.

## Storage nodes

- [[management/web/storage-node#Replication address|A replication address]] on
  a storage node, for the pull of images over HTTPS on a separate network.

## Client certificates

- [[management/web/client-certificates|Client Certificates]], a list of the CA
  certificates that the computers must trust, with a permission of its own. Only
  a role with full access has it after the update.

## Host identity

- [[kb/reference/host-identity#The modes|A new server identifies hosts by their hardware]]:
  `FOG_HOST_IDENTIFY_SMBIOS` starts on **Register**. A server that you update keeps
  its value. After a new mainboard with another serial number, a computer starts as
  not registered, and its task waits. Use
  [[management/fos/using-fog-boot-menu#Replace Existing Host|Replace Existing Host]] then.

## Image stores

- [[management/web/image-stores|Image Stores]], a page in **Infrastructure** that
  lists each image store with the folders of the storage nodes that lead to it,
  and lets you change the name of a store.
- [[management/web/image-stores#Minimum free space|One minimum of free space]] for
  all storage pools of an image store. After the update, the largest one counts.
  A user who cannot see every storage node of a store cannot change it.
- [[management/web/image-stores#When you add a storage pool on a known store|A storage pool on a known image store]]
  is attached at once.
- [[management/web/image-stores#Checks, sizes and deletes|Image Verify reads a shared store once]].
  The other storage nodes of the store take the result of the master node. After
  a capture, a node waits up to 6 hours for that result before it reads the files
  itself. Before, each node read all the files.
- [[kb/integrations/api-v1#Image stores|API routes for the image stores]], with
  the [[kb/integrations/api-problems#Codes|problem codes]]
  `image_store.invalid` and `image_store.not_found`.

## FOG agent

- [[installation/client/install-fog-agent#Allow a denied agent again|Allow Again]]
  for an agent that was denied. Pending Agents has a tab with the denied
  requests. Someone must still approve the agent afterward.
- [[kb/integrations/api-v1#Agent requests|The requests of new agents]] on
  `/api/v1`, which answered 404 there before.
