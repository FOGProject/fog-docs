---
title: Imaging Speed Shows a Number With No Unit, Such as "13.11/min"
aliases:
    - Speed shows /min with no unit
    - Multicast session speed has no unit
description: Why the imaging speed showed only a number per minute, what the speed measures, and how to read the unit on an earlier version
context_id: imaging-speed-shows-no-unit
tags:
    - troubleshooting
    - tasks
    - multicast
---

# Imaging Speed Shows a Number With No Unit, Such as "13.11/min"

>[!info] FOG 1.6 and later
>The fix is in FOG 1.6 dev-branch builds after 2026-12-02. It ships in the next stable release after 1.6.1.

## Symptom

The speed of an imaging task shows a number with no unit, for example
`13.11/min`. You see it on the multicast session page, in the overall
progress and in the **Speed** column of each host. You see it in
**Active Tasks** and **Active Multicast Tasks** too.

## Cause

Partclone on the client reports the speed with a unit, for example
`13.11GB`. Earlier 1.6 versions stored only the number, so the unit was
lost.

## Fix

Update to a FOG version that has the fix. The speed then shows its unit,
for example `13.11 GB/min`. A task that was running during the update
can show the old value until it reports again.

The unit is the one partclone picks: KB, MB or GB, in powers of 1000. The
overall speed on the multicast session page is the average of the hosts
that receive data. FOG converts each host to the same unit first.

## What the speed measures

The speed is the data that partclone writes to the disk each minute. It is
the image data after decompression, not the compressed data on the
network. Free space on the partition is not written, so it does not count.

## Workaround on earlier versions

Look at the screen of the client. Partclone shows the speed with its unit,
for example `Rate: 13.11GB/min`.

## See also

- [[1.6/management/web/multicast|Multicast]]
