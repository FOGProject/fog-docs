---
title: Temporary Firmware Maintenance
aliases:
    - Temporary Firmware Maintenance
    - Update Approved Firmware (unregistered)
    - Firmware Inventory (unregistered)
description: Read or update the firmware of a computer that is not registered in FOG, from the FOG boot menu
context_id: temporary-firmware-maintenance
tags:
    - 1_9-changes
    - management
    - fos
    - firmware
---

# Temporary Firmware Maintenance

>[!info] Applies to FOG 1.9 and later. **Update Approved Firmware (unregistered)** also needs a FOS release that includes fos#319.

A technician can read or update the firmware of a computer that has no host in FOG. FOG makes a temporary host for the computer. The temporary host is in no host list, and nothing else can use it. FOG removes it when the work is over.

## Turn it on

All settings are off by default. An administrator sets them in **FOG Configuration** → **FOG Settings** → **Firmware**.

| Setting | What it does |
|---|---|
| `FOG_FIRMWARE_MAINTENANCE_HOSTS` | Allows temporary hosts. The three entries below need it. |
| `FOG_FIRMWARE_MAINTENANCE_INVENTORY` | Shows **Firmware Inventory (unregistered)** on the boot menu. It reads the installed versions. |
| `FOG_FIRMWARE_MAINTENANCE_AVAILABILITY` | Shows **Check Firmware Availability (unregistered)**. It also looks for newer releases, and installs nothing. |
| `FOG_FIRMWARE_MAINTENANCE_UPDATE` | Shows **Update Approved Firmware (unregistered)**. It installs releases that you approved. |
| `FOG_FIRMWARE_MAINTENANCE_SITE` | The ID of the site that the temporary hosts belong to. Set it when you use sites. |

The entries show only on a computer that is not registered. The technician signs in at the boot menu, and needs the permission to start the firmware task.

## Before an update

- FOG must use HTTPS.
- The computer starts in UEFI mode on an x64 processor, with Secure Boot on.
- The computer trusts the key of your FOG server. See [[1.6/kb/how-tos/secure-boot-signing|Secure Boot signing]].
- The disk has one EFI system partition and no BitLocker volume.
- The release is approved. See [[1.6/management/web/config#Firmware approval|Firmware approval]].

FOS installs a BIOS update by a one-time start entry of the firmware. Some models do not keep to a one-time start. FOS updates such a model only when its BIOS version was tested, and refuses the others.

## Update a computer

1. Start the computer from the network.
2. Choose **Update Approved Firmware (unregistered)** and sign in.
3. FOS checks the computer, and then prepares the update. The computer restarts, and the firmware installs the update.
4. Let the computer start from the network again. FOS reads the new version, removes the files of the update and ends the task.

Do not remove the network cable before step 4 is done. The task stays open until FOS has checked the result.

## The result

| State of the task | Meaning |
|---|---|
| Complete | The update is installed, or there was nothing to update. The screen says `no approved release` when a newer release exists that nobody approved. |
| Complete, with a warning in the task log | One update is installed, and another one is not. The log names it. |
| Failed | FOS refused the update before it wrote anything, or it could not find out if there is one. The computer is not changed. The task log gives the reason. |

For each reason and its fix, see [[kb/troubleshooting/temporary-firmware-update-refused|A Temporary Firmware Update Is Refused or Stays Open]].

## Release a temporary host

FOG removes the temporary host 24 hours after its task ends. Until then the network address of the computer stays reserved, and you can read the report. A refused update keeps it for 24 hours too.

To register or image the computer sooner, an administrator can release it at once:

1. Open **Hosts** → **Overview** → **Temporary Firmware Maintenance**. The link shows when there is a temporary host.
2. Select one or more computers and click **Release Reservation** below the list.
3. The dialog lists the MAC addresses of the selected computers. Confirm with **Release Reservation**.

FOG releases the computers one after the other, and then shows one message. It names
each computer that FOG refused, with the reason. **Cancel** stops the releases that
FOG has not sent yet.

You cannot release a computer whose task still runs. Cancel the task first.
