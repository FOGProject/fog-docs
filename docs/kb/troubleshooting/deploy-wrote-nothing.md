---
title: Deploy Stops — This Deploy Restored No Partition
aliases:
    - This deploy restored no partition
    - A Raw Image can only be deployed as a whole
    - The image has no file for the chosen partition
description: Why a deploy that would write nothing now stops with an error, and which image setting to change
context_id: deploy-wrote-nothing
tags:
    - troubleshooting
    - deploy
    - images
    - fos
---

# Deploy Stops — This Deploy Restored No Partition

>[!info] This page describes FOS Latest from 2026-12-27
>A FOS older than 2026-12-27 wrote nothing in these cases and reported a success.

## Symptom

A deploy stops with one of these messages:

```text
A Raw Image can only be deployed as a whole, and Image Partition is "1". Set Image Partition to "Everything" on the image. This deploy wrote nothing to the disk
This deploy restored no partition. The image Lab has no data for the partitions that it had to restore
The image has no file for the chosen partition 3 (/dev/sda3): /images/lab/d1p3.img
Unknown image format 9
```

## Cause and what to do

| Message | Cause | What to do |
|---|---|---|
| A Raw Image can only be deployed as a whole | The image type is *Raw Image*, and **Image Partition** is not **Everything** | Open the image in FOG, set **Image Partition** to **Everything**, and deploy again |
| The image has no file for the chosen partition | **Image Partition** names a partition that is not in the image, or an extended partition, which holds no data | Choose a partition that has a `d1p<number>.img` file in the image folder, or **Everything** |
| This deploy restored no partition | FOS found no data for any partition that it had to write | Look in the image folder on the storage node. When the `d1p*.img` files are missing, capture the image again |
| Unknown image format | FOS does not know the format in the image settings | Set the format that the image was captured with |

**Partition Table and MBR only** still works for all image types but *Raw Image*.
