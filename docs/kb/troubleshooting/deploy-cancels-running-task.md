---
title: A Deploy Cancels a Wipe or a Firmware Update That Runs
aliases:
    - Deploy cancels a running wipe
    - Firmware update shows canceled after a deploy was started
    - Host is already a member of an active task while a wipe runs
description: Why a running wipe or firmware update showed as canceled after somebody started a deploy or a capture for the same host, and what FOG does now
context_id: deploy-cancels-running-task
tags:
    - troubleshooting
    - tasks
    - imaging
---

# A Deploy Cancels a Wipe or a Firmware Update That Runs

>[!info] Fixed on `dev-branch` (FOGProject/fogproject#4696)

## Symptom

A host runs a disk wipe, a firmware update, a disk test or another task that is
not imaging. Somebody starts a deploy or a capture for that host. The running
task shows as **Canceled**, and nobody canceled it. The host still goes on with
it.

## Cause

A deploy replaces a task that waits, for example a snapin task. FOG did not
check if the other task had already started.

## What happens now

FOG refuses the deploy, the capture or the multicast of that host while the other
task is **In-Progress**. On FOG 1.8 the message is
`Host is already a member of an active task`. FOG 1.9 also names the task.
Nothing is canceled and nothing is created.

- Wait until the task ends, then start the deploy again. A scheduled deploy waits
  by itself: a single one starts after the task ends, and a repeated one starts at
  its next time.
- If the host was turned off during the task, the task stays **In-Progress**.
  Cancel it in **Active Tasks**, then start the deploy.
- A task that still waits is replaced, as before. A snapin task is replaced too,
  also when it runs.
- **Debug** and **Memtest** show as queued while they run. A deploy still replaces
  them.
- **Enroll Secure Boot** shows as **In-Progress** while it runs, and a deploy does
  not replace it. This needs a FOS release from after 1 January 2027. With an
  older one the task shows as queued, and a deploy still replaces it.

## Workaround for older versions

Look at **Active Tasks** before you start a deploy or a capture of one host. Wait
until a wipe or a firmware update of that host has ended.
