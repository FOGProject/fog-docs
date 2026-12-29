---
title: Sysprep a reference machine with a snapin pack
aliases:
    - Sysprep a reference machine with a snapin pack
    - Sysprep with a snapin
    - Sysprep before capture
description: "Run Sysprep with your own unattend.xml on a Windows reference machine from the FOG web UI, then capture it"
context_id: sysprep-with-a-snapin-pack
tags:
    - how-to
    - snapins
    - capture
    - windows
---

# Sysprep a reference machine with a snapin pack

This page shows how to run Sysprep on a Windows reference machine from the
FOG web UI. A snapin pack carries your `unattend.xml` and a batch file to the
machine. The batch file runs Sysprep. The snapin then shuts the machine down,
and you capture it.

FOG does not build or check the `unattend.xml`. Build it with Windows System
Image Manager, which is part of the Windows Assessment and Deployment Kit
(ADK).

>[!info] Applies to FOG 1.6 and later, with the FOG Agent
>The steps use a snapin pack and the snapin **Shutdown** action. The FOG
>Agent must be installed on the reference machine. See
>[[install-fog-agent|Install the FOG Agent]].

## Before you start

- Build an `unattend.xml` that answers the `specialize` and `oobeSystem`
  passes. This is what skips the Windows setup screens after deployment.
- Do not put the computer name or the domain join in the file if the FOG
  Agent runs on the deployed machines. The agent renames the host and joins
  the domain from the host record after Windows setup finishes.
- The reference machine must boot from the network before its local disk.
  You capture it on the next power-on.

## 1. Build the pack

Make a folder with two files:

- `unattend.xml`, your answer file.
- `sysprep-fog.cmd`, with this content:

```bat
@echo off
rem Copy the answer file where Windows Setup reads it after Sysprep.
rem The agent deletes the unpacked pack folder when this script exits.
copy /y "%~dp0unattend.xml" "%WINDIR%\Panther\unattend.xml" || exit /b 1
rem /quit, not /shutdown: the agent reports the result, then shuts down.
"%WINDIR%\System32\Sysprep\sysprep.exe" /generalize /oobe /quit /unattend:"%WINDIR%\Panther\unattend.xml"
exit /b %ERRORLEVEL%
```

Zip the two files. Put them at the top of the zip, not in a subfolder.

>[!warning] Use `/quit`, not `/shutdown`
>The agent reports the snapin result after the command exits. With
>`/shutdown`, Windows powers off before that report. The snapin task stays
>open on the server, and the agent runs it again on the next boot. That can
>be a deployed machine with the same host record.

## 2. Create the snapin

In the web UI, open the snapin list and click **Add** (FOG 1.9 and later). In
earlier versions, go to **Snapins → Create New Snapin**.

| Field | Value |
|---|---|
| Snapin Type | Snapin Pack |
| Snapin Pack Template | Batch Script |
| Snapin Pack Run With | `cmd.exe` |
| Snapin Pack Arguments | `/c "[FOG_SNAPIN_PATH]\sysprep-fog.cmd"` |
| Snapin File | your zip |
| Snapin Timeout | `0`, or a value longer than Sysprep takes on your hardware |
| Action | Shutdown |

The agent replaces `[FOG_SNAPIN_PATH]` with the folder it unzips the pack
to. See [[management/web/snapins#snapin-types-normal-vs-snapin-pack|Snapin types]].

## 3. Run it

1. Assign the snapin to the reference machine's host record.
2. On the host page, deploy that single snapin.
3. Wait until the machine powers off. The snapin result shows the Sysprep
   exit code. A non-zero code means Sysprep failed. Read
   `%WINDIR%\System32\Sysprep\Panther\setuperr.log` on the machine.

>[!warning] Queue the capture after the machine is off
>The agent reboots a host as soon as an imaging task waits for it. If the
>Capture task is queued first, the agent reboots the machine before the
>snapin runs.

4. Queue the **Capture** task for the host.
5. Power the machine on. It boots from the network and FOG captures it.

## After deployment

- The FOG Agent waits until Windows setup finishes before it does anything.
  It then renames the host and joins the domain. You can leave the agent
  service enabled through Sysprep. See
  [[installation/client/install-fog-agent#sysprep|Install the FOG Agent: Sysprep]].
- Without the agent, a post-download script can write the host name and the
  domain into the deployed `unattend.xml`. See
  [[kb/how-tos/post-download-example-scripts#fogupdateunattend|fog.updateunattend]].

## See also

- [[capture-an-image|Capture an image]]
- [[management/web/snapins|Snapins]]
