---
title: API Group Create Drops Snapins, Printers and Modules
aliases:
    - API Group Create Drops Snapins, Printers and Modules
description: A group created through the REST API with snapins, printers or modules in the request has none of them, although the request succeeds
context_id: api-group-create-drops-grants
tags:
    - 1_6-changes
    - troubleshooting
    - groups
    - api
---

# API Group Create Drops Snapins, Printers and Modules

>[!info] Applies to FOG 1.6

## Symptom

A script creates a group with `POST /fog/group/create` and lists
`snapins`, `printers` or `modules` in the request body. The request
succeeds and the group exists, but the group has no snapins, printers
or modules.

## Cause

FOG tried to add them before the new group was saved. A group has no id
until it is saved, so each add did nothing, and the request still
reported success.

## Fixed in

On `dev-branch` now
([fogproject#2397](https://github.com/FOGProject/fogproject/pull/2397)),
and in stable with the next release. FOG now adds them after it saves
the group.

## Workaround for older versions

Create the group first. Then send the lists in a second request,
`PUT /fog/group/{id}`, with the new group's id.

## Changing or removing them later

`PUT /fog/group/{id}` treats each of `snapins`, `printers` and `modules`
as the complete list. FOG removes what the list leaves out and adds what
is new. For example:

```json
{"printers": [3]}
```

keeps printer 3 and removes every other printer from the group. An empty
list, `"printers": []`, removes them all. A key you do not send is not
changed.
