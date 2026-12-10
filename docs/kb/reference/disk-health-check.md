---
title: Disk Health Check Before Deploy
aliases:
    - Disk Health Check Before Deploy
    - Disk Health Check
    - SMART check
    - FOG_DISK_HEALTH_CHECK
description: How FOS checks the SMART health of the target disk before a deploy, what the Off, Warn and Block settings do, how FOG records disk health on every deploy and capture, the Disk Diagnostics task, and why some disks show Unknown
context_id: disk-health-check
tags:
    - 1_7-changes
    - imaging
    - disks
    - smart
    - multicast
    - reference
---

# Disk Health Check Before Deploy

>[!info]
>Applies to FOG 1.7 and later, with a FOS release that includes the check. An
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

The Warn and Block actions apply only to a deploy. A capture never warns and
never blocks. For a multiple-disk image, FOS checks every disk.

## Recording on every deploy and capture

FOS now records the SMART health of each disk it checks on every deploy and
every capture. This happens whatever value FOG_DISK_HEALTH_CHECK has. The
server stores the record, and the host's
[[1.6/management/web/hosts#Disk Health tab|Disk Health tab]] shows it.

With Off, FOS still never warns and never blocks. The only change you see is
on the screen. A deploy now prints `Checking disk health (/dev/…)` for each
disk.

FOG records only for a registered host with an active task. A deploy to an
unregistered machine (a quick deploy from the boot menu) records nothing.

## The Disk Diagnostics task

Disk Diagnostics is a basic task for a host or a group. It checks the health
of the disks without a deploy or a capture. FOS does these steps:

- It checks every physical disk. The member disks of a software RAID are
  included. The md device itself is not.
- It reads the SMART detail of each disk.
- It runs the short self-test of the drive. FOS waits at most 10 minutes for
  each disk.
- It records one row for each disk.
- It shuts down or reboots the host, like other tasks.

The task writes nothing to any disk. A failing disk is recorded, and the task
still completes. Disk Diagnostics does not fail because a disk fails. See
[[management/web/tasks#Disk Diagnostics|Task Management]] for how to start it.

The self-test column of the Disk Health tab shows one of these values:

| Self-test | Meaning |
|---|---|
| Passed | The drive finished the short self-test with no error. |
| Failed | The drive finished the short self-test and found an error. |
| Aborted | The drive or a reset stopped the test. This says nothing about the disk. |
| Unsupported | The drive has no self-test command, or no result appeared. |
| Timed out | No result came within 10 minutes. |
| Not run | FOS did not start a self-test. |

A deploy or a capture does not run a self-test. The column is empty for those
rows.

## Retention

The setting **FOG_DISKHEALTH_RETENTION_DAYS** is in **FOG Configuration → FOG
Settings → Logging Settings**. It sets how many days FOG keeps the disk health
rows. The default is 0, which keeps them forever.

## Requirements

You need a FOG server with this change and FOS (kernel and init) Latest.

- An older server ignores the reports from FOS. Nothing changes for you.
- An older FOS does not send the report token, so the server refuses its report posts. The task still runs, but the host's report data stays as it was. Update FOS; the installer pulls the latest FOS release. FOS can still print "Done", but the server stores nothing.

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
too. In this case the screen shows `Unknown`, and the detail columns of the
Disk Health tab stay empty. To check these disks, set the
controller to AHCI mode. See
[[no-disk-intel-raid-mode|No disk found in Intel RAID mode]].

## Where the result shows

A Warn or Block result goes to the server like any other FOS error or warning:

- The host's task shows the report in **Task Management → Logs**.
- A blocked task moves to the `Failed` state.
- A blocked deploy sends the same failure notification as other failed deploys.

The stored disk health shows in these places:

- The **Disk Health** tab of the host, under **History Items**, lists every row.
- **Hosts** → **Overview** has a **Disk issues** tile. It opens the **Disk Health** report.
- **Groups** → **Overview** has a **Disk issues** tile and a **Disk health** column for the members of the group.
- **Reports** → **Disk Health** lists each host that has a failing or hot disk. See [[1.6/management/web/reports|Report Management]].

The current disk health of a host is the worst result of its most recent report. The result order, worst first, is Failing, Passed (hot), Unknown, Passed. A disk that you remove drops out of the result at the next report of the host. Older reports do not count.

## Multicast

A host that fails the check in a multicast session leaves the session. The
other hosts do not wait for it. If the transfer has not started, the session
then waits only for the hosts that are left. To deploy the failed host again
after you replace its disk, use
[[1.6/management/web/multicast#Retry incomplete hosts|Retry incomplete hosts]].

This applies to any host that fails before the transfer starts, not only to a
failed disk check.
