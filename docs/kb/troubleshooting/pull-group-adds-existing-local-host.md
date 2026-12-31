---
title: Pull Group Adds an Existing Local Host to the Pulled Group
aliases:
    - Pull group adds an existing local host to the pulled group
    - Remote FOG Servers pull group wrong group membership
description: Why Pull group in Remote FOG Servers made a local host with the same name a member of the pulled group, the fixed-in version, and the workaround
context_id: pull-group-adds-existing-local-host
tags:
    - troubleshooting
    - kb
    - web-ui
    - remote-fog-servers
---

# Pull Group Adds an Existing Local Host to the Pulled Group

>[!info] Fixed in FOG releases after 1.8.1.30 (FOGProject/fogproject#3097)
>The fix is on the Patches channel (`dev-branch`) now, and on Stable with the
>next release. FOG 1.8.1.30 has the problem.

## Symptom

On **Remote FOG Servers**, you click **Pull group** for a source group that
does not exist on this server yet. A local host has the same name as a host in
that source group, but it is a different machine. After the pull, the local
host is a member of the pulled group. Its import was skipped as a duplicate,
but it now gets the group's settings and assignments.

## Cause

**Pull group** imports the group first, then the hosts. The group import read
the host names in the source group and matched them to local hosts by name. So
it added the existing local host to the group before the host import refused
that host as a duplicate.

## What happens now

The group import adds no hosts. A host joins the pulled group only when its own
import succeeds. A local host that the import skips keeps its own groups.

## Workaround for older versions

After a **Pull group**, open the pulled group and check **Associations → Host Associations**.
Remove any host that is a local machine with the same name as a source host.
Or update the server to the Patches channel.

## See also

- [Remote FOG Servers](https://docs.fogproject.org/en/latest/management/web/remote-fog-servers/)
- [Imported Host or Group Is Not Visible to a Site-Limited User](https://docs.fogproject.org/en/latest/kb/troubleshooting/import-hidden-from-site-limited-user/)
