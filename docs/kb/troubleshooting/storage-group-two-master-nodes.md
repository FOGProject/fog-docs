---
title: A Storage Group Has More Than One Master Node
aliases:
    - This storage group has more than one master node
    - FOG does not know which copy is current
description: Why FOG warns about two master nodes in one storage group, what it stops copying, and how to keep the right one
context_id: storage-group-two-master-nodes
tags:
    - troubleshooting
    - storage
    - replication
    - images
    - snapins
---

# A Storage Group Has More Than One Master Node

## Symptom

You see one or more of these messages. Before the fix, there is no message: the
two master nodes replace each other's images and snapins.

The page of the storage group shows this warning. It names only the nodes that
you may see:

```
Master nodes: <node>, <node>. This storage group has more than one master node. FOG does not know which one has the newest files. So it copies an image or a snapin only to a node that has none, and replaces nothing. Keep only one master node. First make sure that it has the newest copy of each image and snapin, because the other nodes get their files from it. The replication log names the items that differ.
```

FOG also warns you outside the page of the storage group. Depending on your server,
this is a warning banner on the dashboard, or a
[[management/web/dashboard#Notices|notice]] above every page. In the notice for one
group, the title does not name the group. The name of the group is on a line below the
title, and then comes this text:

```
New captures do not replace older copies in this storage group, so a computer can get an old image. With Require Verified, FOG refuses to deploy a new capture. The storage group needs one master node. Its page says what to check first.
```

For two or more groups, the notice has this title, then a line with the names of the
groups, then this text:

```
<N> storage groups have more than one master node
<names>
New captures do not replace older copies in these storage groups, so a computer can get an old image. With Require Verified, FOG refuses to deploy a new capture. Each storage group needs one master node. The page of each one says what to check first.
```

The line of names shows up to five groups. With more, it ends with `and <number> more`. The banner or notice shows to users who may open the page of a storage group (`storagegroup.view`), and it covers only the groups that they may see.

In the notice, each name is a link to the page of that group. With two or more groups, the notice also has the link **Open Storage Groups**. If you close the banner, it is there again the next time the dashboard loads. If you close the notice, you can [[management/web/dashboard#Hide a notice|hide it]] for a week or permanently.

The replication log (`fogsyncreplicator.log`) has these lines:

```
<item>: not copied to <nodes>. A storage group has more than one master node (<nodes>), and FOG does not know which copy is current. Nothing is replaced. Keep only the master node that has the current copy.
<image>: a storage group has more than one master node, so the primary group does not become the source again
```

On the **Overview** of [[management/web/storage-sync|Storage Sync]], a snapin or
a sync item is **Refused** on a node, with this message:

```
A storage group has more than one master node, and FOG does not know which copy is current. Nothing is replaced. Keep only the master node that has the current copy.
```

The **Integrity** tab of an image shows this message:

```
Not checked: the storage group has more than one master node. Keep only the one that has the newest copy.
```

Under the deploy policy **Require Verified**, the refusal of a deploy or a
multicast session ends with this text:

```
FOG does not check this image, because the storage group has more than one master node. Keep only one master node.
```

The multicast session refusal that has no names does not include this text. See
[[deploy-refused-no-verified-copy|Deploy Refused — No Verified Copy]].

An API request or an import that makes a second master node is refused with one
of these messages. The second one is for a user who may not see the other node:

```
Storage node <node> is the master node of this storage group, and a storage group can have only one. Turn off "Storage Node Master" for that node first.
Another storage node is the master node of this storage group, and a storage group can have only one.
```

## Cause

The master node sends its images and snapins to the other nodes of the group. So
a storage group can have only one enabled master node. Before the fix, an API
request, an import, or a move of a node into the group could make a second one.

The fix refuses a new second master node. It does not choose between two master
nodes that you already have, because it cannot know which one has the newest
files.

## What FOG does while there are two

This applies when the group that sends or the group that receives has two enabled
master nodes. It is the same for images, snapins and sync items.

- A node that does not have an item gets it. All master nodes that have the item
  must hold the same copy, and each master node must answer.
- FOG does not replace a copy that differs, and it deletes nothing.
- A new capture, or a new file of a snapin, does not replace older copies.
- A copy that stops in the middle stays incomplete until you keep one master node.
  A restart of the replicator service stops a copy too. The log names the node.
- FOG does not check a new capture of an image. An earlier check record stays in
  use.
- While `IMAGEVERIFYREPAIR` is on, FOG sends an image only from a verified copy.
  Then a new capture also does not go to a node that has no copy.

## Fix

1. Open the storage group and read the names in the warning.
2. Read the lines `not copied to` in the replication log. They name the items
   that differ.
3. Find the master node that has the newest images and snapins. Compare the dates
   and sizes of the files of each item in the log on both nodes. This node is the
   one to keep.
4. If the other master node has the newest copy of an item, copy the files of that
   item to the node that you keep.
5. Open the **other** master node under **Storage Nodes**. Clear **Storage Node
   Master** and click **Update**. It becomes a normal node.
6. Open the storage group again. The warning is gone.

>[!warning] The master node that you keep replaces the other copies
>After step 5, its images and snapins replace each copy that differs, in its own
>group and in the other groups of the item. This includes incomplete copies. Files
>that it does not have can be deleted on the other nodes. Back up a copy first if
>you are not sure.

>[!warning] A FOG server updated before 1 January 2027 can choose the master silently
>There, a click on **Update** on the **General** tab of one master node makes it the
>only master node of its group, also when you change another field. Do not do this
>on the node with the older files. Later versions change the master only when you
>choose it, and the page names the node that is no longer a master node.

The next check of the master node that you keep records the files of each new
capture. To start the check at once, open the image and click **Verify Image**.
Copies that differ become **Failed**, and replication replaces them.

### The kept master node shows Failed

The check record can come from the older copy, if FOG made it before the update.
Then the node with the right files shows **Failed**. The replication log can have
this line:

```
<image>: the copy on <node> is verified and the copy on <node> is not; nothing is sent to <node> until Image Verify has checked the copy on <node>
```

**Verify Image** does not change the recorded files. If you know that the node has
the right files, deploy the image to a computer and capture it again. Do this
after you leave one master node. Until then, FOG does not replace the copies that
show **Verified**, and no file is lost.

## Limits

- A master node that is not enabled does not count. FOG refuses an API request
  that enables it while the group has another master node.
- Two requests at the same moment can still make two master nodes. The warning
  then shows on the page of the storage group.

## Workaround for older versions

Keep one master node in each storage group. Do steps 3 to 5 before the next
replication, because the two master nodes replace each other's files. If you need
time to compare, turn off replication of the item first.

## Fixed in

`dev-branch`, and the next stable release
([#4582](https://github.com/FOGProject/fogproject/issues/4582)).

See also
[[management/web/storage-node#One master node for each storage group|One master node for each storage group]].
