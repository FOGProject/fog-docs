---
title: Disk Health Check Before Deploy
aliases:
    - Disk Health Check Before Deploy
    - Disk Health Check
    - SMART check
    - FOG_DISK_HEALTH_CHECK
description: How FOS checks the SMART health of the target disk before a deploy, what the Off, Warn and Block settings do, and why some disks show Unknown
context_id: disk-health-check
tags:
    - imaging
    - disks
    - smart
    - multicast
    - reference
---

# Disk Health Check Before Deploy

>[!info]
>Applies to FOG 1.6 and later, with a FOS release that includes the check. An
>older FOS ignores the setting and deploys as before.

FOS can read the SMART health status of the target disk before a deploy writes
anything to it. A disk that reports itself as failing can then stop the deploy,
or show a warning, before any partition changes.

## The setting

Set **FOG Configuration → FOG Settings → General Settings →
FOG_DISK_HEALTH_CHECK**.

| Value | What FOS does |
|---|---|
| Off | No check. This is the default, and it is the behavior from before the check existed. |
| Warn | FOS checks the disk. A failing disk gets a warning on the screen and in the task log, and the deploy continues after one minute. |
| Block | FOS checks the disk. A failing disk fails the task, and FOS makes no change to the disk. |

The check runs only on a deploy. A capture, a wipe, or another task does not
run it. For a multiple-disk image, FOS checks every disk.

## What FOS checks

FOS runs `smartctl -H` on each SATA or SAS disk. For an NVMe disk, FOS reads
the Critical Warning field of the drive's SMART log with `nvme smart-log`. The
result is one of three:

| Result | Cause | Effect |
|---|---|---|
| Passed | The disk reports that its health is good. | The deploy continues. |
| Failing | A SATA or SAS disk reports that its overall health is failing, or a pre-failure attribute is at or below its threshold. An NVMe disk sets a critical warning: spare capacity below its threshold, reliability degraded, media read-only, or a backup failure. | Warn or Block applies. |
| Unknown | FOS cannot read the SMART data. | The deploy continues. FOS does not report it. |

An NVMe temperature warning alone does not count as failing. Temperature
changes from minute to minute, and a hot drive is not a broken drive. The
screen shows `Passed (hot)`.

**Unknown never blocks a deploy.** FOS often cannot read SMART data through
Intel RST, Intel VMD, or a hardware RAID controller. Some USB adapters hide it
too. In this case the screen shows `Unknown`. To check these disks, set the
controller to AHCI mode. See
[[no-disk-intel-raid-mode|No disk found in Intel RAID mode]].

## Where the result shows

A Warn or Block result goes to the server like any other FOS error or warning:

- The host's task shows the report in **Task Management → Logs**.
- A blocked task moves to the `Failed` state.
- A blocked deploy sends the same failure notification as other failed deploys.

## Multicast

A host that fails the check in a multicast session leaves the session. The
other hosts do not wait for it. If the transfer has not started, the session
then waits only for the hosts that are left. To deploy the failed host again
after you replace its disk, use
[[1.6/management/web/multicast#Retry incomplete hosts|Retry incomplete hosts]].

This applies to any host that fails before the transfer starts, not only to a
failed disk check.
