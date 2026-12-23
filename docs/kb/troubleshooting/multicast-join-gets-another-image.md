---
title: A Host That Joins a Multicast Session by Name Gets Another Image
aliases:
    - Multicast join uses the wrong image
    - Host joined the wrong multicast session
    - Percent sign in a multicast session name
description: Why a host that joins a multicast session by name can receive the image of another session, the fix, and how to avoid it on an earlier version
context_id: multicast-join-gets-another-image
tags:
    - troubleshooting
    - multicast
    - tasks
---

# A Host That Joins a Multicast Session by Name Gets Another Image

>[!info] Fixed on `dev-branch` (FOGProject/fogproject#3431)
>FOG versions before the fix have the problem.

## Symptom

A host joins a multicast session by name, at the iPXE boot menu or with
`sessionjoin` in the REST API. One of these happens:

- The host receives the image of another session.
- The join stops with this message, but the session of the host's image is still
  open, or there is none:

  ```text
  That session has already started. It can no longer be joined
  ```

- At the boot menu, FOG says
  `That session has already started and can no longer be joined.` A second
  session with the same name is still open.

## Cause

Two active sessions had the same name. FOG looked for the name in the storage
group of the host, but it did not compare the image. The boot menu looked only at
the first session with the name.

A `%` in the name was also a wildcard. The name `lab 5%` matched a session named
`lab 50`, and the name `%` matched every session.

## Fix

Update to a FOG version that has the fix. Then:

- Through the REST API, a join takes only a session with the whole name and with
  the image of the host.
- At the boot menu, a session with the image of the host comes first. When only a
  session of another image has the name, the host joins that one and takes its
  image.
- No character in the name is a wildcard. Case, accents and trailing spaces do not
  matter, as before.
- If two sessions of the same image match, FOG takes the first open one.
- If the REST API finds no session with the name and the image of the host in the
  host's storage group, it starts a new session with that name and with the image
  assigned to the host. To join a session of another image, assign that image to
  the host first.
- The REST API answers `400` when `taskName` in a join is a list or an object.

## Workaround on earlier versions

Give each session its own name, and do not use `%` in it.

## See also

- [[management/web/multicast|Multicast]]
- [[management/fos/using-fog-boot-menu|Using the FOG Boot Menu]]
