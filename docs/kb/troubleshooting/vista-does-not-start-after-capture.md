---
title: A Windows Vista PC Does Not Start After a Capture
aliases:
    - Windows Vista does not boot after capture
    - Vista boot flag cleared after capture
description: An older FOS damaged the boot sector of a Windows Vista disk during a resizable capture; how to make the disk start again
context_id: vista-does-not-start-after-capture
tags:
    - troubleshooting
    - windows
    - capture
    - fos
---

# A Windows Vista PC Does Not Start After a Capture

>[!info] Fixed in FOS from the Latest release that includes FOGProject/fos#333
<!-- TODO-RELEASE: put the FOS Latest tag or date in the callout above -->

## Symptom

A BIOS PC with Windows Vista on an MBR disk does not start after a capture. A PC
that you deploy from that image does not start either. The image has the type
**Single Disk - Resizable** and the operating system **Windows Vista**.

## Cause

FOS corrects the boot sector of a Vista disk. An older FOS wrote this
correction to the wrong place. It cleared the boot flag of the first partition,
on the source disk and in the image. The files on the disk did not change.

Other Windows versions are not affected.

## Fix

1. Update FOS to **Latest**.
2. Start the PC from the Windows Vista installation disc. Choose
   **Repair your computer**, then **Command Prompt**.
3. Make the first partition active again:

   ```
   diskpart
   select disk 0
   select partition 1
   active
   exit
   ```

4. Restart the PC. If Windows still does not start, run **Startup Repair** from
   the same disc.
5. Capture the image again. The old image still has the fault.

We found this fault in the code. We did not test the repair on a Vista PC.
