---
title: Deploy Refused — No Verified Copy
aliases:
    - no verified copy on any node
    - policy Require Verified
    - Deploy Refused No Verified Copy
description: Why FOG refuses a deploy or a multicast session with "has no verified copy" or "is not verified" when the deploy policy is Require Verified
context_id: deploy-refused-no-verified-copy
tags:
    - troubleshooting
    - images
    - storage
    - deploy
---

# Deploy Refused — No Verified Copy

## Symptom

FOG refuses a deploy or a multicast session. The message is one of these:

```
Image <image> has no verified copy on any node in storage group <group> (policy Require Verified)
Image <image> has no verified copy on any storage node (policy Require Verified)
Image <image> on node <node> is not verified (<state>); the deploy is refused (policy Require Verified)
Image <image> on master node <node> is not verified (<state>); the multicast session is refused (policy Require Verified)
The image has no verified copy on any storage node (policy Require Verified)
The image is not verified on the storage node that this deploy would use; the deploy is refused (policy Require Verified)
The image is not verified on the master node of the storage group; the multicast session is refused (policy Require Verified)
```

The message shows when you create the task, on the client's screen at boot,
or in the multicast log. The two multicast session messages also show on the
**Multicast Image** page when you create a named session, and in the API when
you create or edit one. See
[[management/web/multicast#Creating a session|Creating a session]].

FOG leaves the names out when the user may not see the image or the storage
node, and the fault log has the full text. The messages without names are the
ones that start with **The image**. The client's boot menu, its check-in and the
multicast sender keep the names.

When the policy refuses a deploy of a group, the v1 API answers 400 with the
reason.

## Cause

The setting `IMAGEVERIFYDEPLOYPOLICY` is `require`. FOG then deploys only
from a storage node whose copy of the image is **Verified** for the image's
current generation. No node that the deploy can use has such a copy.

The usual reasons:

- The image was captured before image verification existed, and nobody
  clicked **Verify Image**. Its nodes are **Not Verified**.
- The newest copy of the image is in a storage group that is not its primary
  group, on a FOG version from before 2026-12-23. The image then stays at
  **Not Verified**, with the message "There is no manifest yet." Update the
  main server to `dev-branch` or a later release. The node records the
  manifest on its next check.
- The image was captured again, and the nodes have not checked the new
  capture yet. Their old result is **Stale**. On a `dev-branch` from after
  2026-12-28, the node that has the capture checks it within about a minute.
  An older FOG can take up to an hour.
- The replicator is replacing files of the copy on that node, or did so and
  the node has not verified it yet. The copy is **Pending**. Wait for the
  transfer to end and for the node to check the image. See
  [[management/web/images#Repair from a verified copy|Repair from a verified copy]].
- The storage group has more than one master node, so FOG does not check a new
  capture. The message then also says
  `FOG does not check this image, because the storage group has more than one master node. Keep only one master node.`
  The messages without names do not add this text.
  See [[storage-group-two-master-nodes|A Storage Group Has More Than One Master Node]].
- A node's copy is **Failed** or **Unavailable**.
- The FOGImageVerify service does not run on the node.
- `IMAGEVERIFYVALIDDAYS` is set, and the copy is **Expired**. FOG refuses an
  Expired copy under **Require Verified**. Click **Verify Image**, or wait for
  the time in `IMAGEVERIFYSCHEDULE`.

## Fix

- Open the image and click the **Integrity** tab. Find the state of each node.
- For an image captured before this feature, click **Verify Image** on a copy
  you trust. See
  [[management/web/images#An image captured before this feature|An image captured before this feature]].
- For a **Stale** or **Pending** node, wait for the node to check the image,
  or click **Verify Image**.
- For a **Failed** node, let replication copy the image again, then verify it.
- On a node that never answers, check the service:
  `systemctl status FOGImageVerify`.
- To deploy without the check, set `IMAGEVERIFYDEPLOYPOLICY` to `warn` or
  `off` in **FOG Configuration → FOG Settings**.

See [[management/web/images#Deploy policy|Deploy policy]].
