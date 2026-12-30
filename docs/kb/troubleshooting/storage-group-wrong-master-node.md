---
title: API Lists the Wrong Master Node of a Storage Group
aliases:
    - masternode is wrong from page 2 of the storage groups
description: From the second page on, the API list of storage groups can give a node that is not the master of the group
context_id: storage-group-wrong-master-node
tags:
    - troubleshooting
    - storage
    - api
---

# API Lists the Wrong Master Node of a Storage Group

## Symptom

- A script reads the list of storage groups in pages, for example
  `GET /storagegroup?length=25&start=25`. From the second page on,
  `masternode` can be another node of the group. The web pages of FOG are not
  affected.
- An API request that creates several groups with hosts
  (`POST /group/join`) and also has `length` in its address answers 201. But
  only some of the new groups have the hosts.

## Cause

FOG used the page of the list also when it looked up the nodes of each group.
From the second page on, it skipped the master and named the first node.

## Fixed in

`dev-branch` after 1.8.1.1299, and the next stable release.

## Workaround for older versions

Leave `length` and `start` out of both requests.
