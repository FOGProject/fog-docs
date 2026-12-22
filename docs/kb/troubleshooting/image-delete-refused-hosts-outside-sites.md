---
title: Deleting an Image Is Refused When Hosts Outside Your Sites Use It
aliases:
    - Deleting an Image Is Refused When Hosts Outside Your Sites Use It
    - "%d hosts outside your sites use this image."
    - 1 host outside your sites uses this image.
    - "%d hosts outside your sites use these images."
    - 1 host outside your sites uses these images.
description: A site-limited user cannot delete an image that a host from another site uses
context_id: image-delete-refused-hosts-outside-sites
tags:
    - 1_6-changes
    - troubleshooting
    - images
    - sites
    - web-ui
---

# Deleting an Image Is Refused When Hosts Outside Your Sites Use It

>[!info] Applies to FOG 1.6

## Symptom

You are limited to some sites. You delete an image, and FOG refuses with this
message. The number is the count of hosts:

```
%d hosts outside your sites use this image.
```

For one host, the message is:

```
1 host outside your sites uses this image.
```

When you delete more than one image at a time, the message is:

```
%d hosts outside your sites use these images.
```

For one host, the message is:

```
1 host outside your sites uses these images.
```

The image stays. With "and file" checked, FOG does not delete the image file.
A mass delete that includes the image is refused whole: no image is deleted.

## Cause

At least one host outside your sites uses the image, or has an active task
for it. An active task is queued or in progress, such as a running deploy. An
image has no site, but a delete clears the image from every host that uses it.
It also cancels the active tasks and boot PINs of the image. That would change
hosts of sites you cannot manage. The count names each host once, even when
the host uses the image and also has a task for it. A completed or canceled
task does not count.

FOG refuses the delete for the same reason it refuses to delete a group that
holds hosts outside your sites. The message names the count and no host. A user
with no site limit is not refused.

## Fixed in

The refusal is on `dev-branch` now, and in `stable` with the next release
([fogproject#3299](https://github.com/FOGProject/fogproject/issues/3299)). It
applies to the delete button on an image's page, **Delete selected** on the
image list, and the REST API.

## Workaround

Do one of these:

- Ask a user with no site limit to delete the image.
- Ask an administrator to move the hosts outside your sites to another image.
  Then delete the image.
- Wait until the active tasks on hosts outside your sites finish. Then delete
  the image.
