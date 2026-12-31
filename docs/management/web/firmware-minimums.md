---
title: Firmware Minimums for Hardware Models
aliases:
    - Model Firmware Minimums
description: Require installed firmware versions before FOG deploys an image, and read the verification result.
context_id: firmware-minimums
tags:
    - 1_9-changes
    - firmware
    - hardware-models
    - deployment
---

# Firmware Minimums for Hardware Models

> [!info] FOG 1.9 with deployment firmware verification
> The FOG server and the FOG Operating System (FOS) boot image must both support deployment firmware verification. Check the release notes for the supported pairing before configuring a minimum. An older FOS boot image can continue to deploy models with no minimum.

A [hardware model](https://docs.fogproject.org/en/latest/management/web/hardware-models/) can require a minimum installed firmware version for each device GUID. FOG compares versions in the format reported by fwupd. If several devices in the same computer report one required GUID, all of them must meet the minimum.

The check uses the final scan from the current deployment attempt. A firmware inventory gathered earlier is useful when choosing settings. Every new attempt needs its own final scan. FOG enforces minimums whether firmware updates are off, scheduled after deployment, or attempted before deployment.

## Set, edit or remove a minimum

In **Inventory → Hardware Models**, select a model. Confirm that the hosts assigned to it are the ones you intend to cover. The **General** tab has a **Firmware minimums** table with the columns **Device**, **Device GUID**, **Minimum version** and **Version format**. With no entry, the table says `No firmware minimum is configured.` If FOG cannot read the minimums, the **General** tab still opens and an error message shows the reason.

The buttons below the table are **Remove selected**, **Edit selected** and **Add firmware minimum**. The buttons, the row selection and their dialogs are there only for a user with both `hardwaremodel.edit` and `firmware.approve`. Adding, editing and removing do not reload the page, so unsaved text in the form above the table stays.

The **Device** column and the device list in the dialog need the `host.view` permission. They use only devices of hosts that you can see.

### Add a minimum

1. Select **Add firmware minimum**.
2. Choose a **Device**. The list shows the devices that the computers of this model reported, with the newest installed version of each. FOG fills in the GUID and the version format. If the device is not in the list, or there is no list, enter its GUID and version format from the fwupd inventory by hand.
3. Enter the minimum version in that format and select **Save firmware minimum**.

If FOG refuses the minimum, the dialog stays open and keeps your text.

### Edit a minimum

1. Select one row, then select **Edit selected**.
2. Change the minimum version or the version format, and select **Save firmware minimum**.

You cannot change the GUID here, because another GUID makes a second minimum and leaves the first one as it is. To move a minimum to another GUID, add the new one and remove the old one.

### Remove minimums

1. Select one or more rows, then select **Remove selected**.
2. FOG asks `Remove the selected firmware minimums? Deployments to hosts of this model no longer check these devices.` Confirm.

FOG removes the rows one at a time. A row that FOG refuses to remove stays and shows the reason, and FOG still removes the other rows. **Cancel** stops the removal, and so does Esc while the focus is in the dialog. A request that is already open still finishes.

Remove all minimums before deleting a model.

Changing a minimum requires both `hardwaremodel.edit` and `firmware.approve` in the web interface and REST API. The audit entry records the administrator, model, device GUID, and the previous and new values.

Use `GET /api/v2/hardware-models/{id}/firmware-minimums` to list the minimums. Use `POST` to that resource with `guid`, `version`, and `versionFormat` to set a minimum. Send the GUID and a JSON null `version` to remove it. Use the version format from fwupd even if the installed version resembles a different format.

## Read the result

Look in **Task Management → Task Logs**. Select **State changes** or **All** and find the task. Use the table search to filter by a result such as **Below required minimum**, then select the row to read the refusal reason. The reason names the device. It says if the version is too low, if the computer did not report the device, or if the version cannot be compared. Completed deployment entries retain the result recorded at admission if a minimum changes later.

| Result | Meaning |
| --- | --- |
| Compliant | The final scan for this deployment satisfied every configured minimum. |
| Below required minimum | At least one required device reports an installed version below the minimum. |
| Unknown or outdated inventory | The current attempt lacks usable evidence for a required device. A missing device, incompatible version format, or scan from an earlier attempt cannot satisfy the requirement. |
| Verification pending | The attempt is waiting for its final scan. After a firmware reboot, FOS prepares and verifies the attempt again. |

A deployment with no minimum shows no firmware result.

If FOS asks you to boot from PXE again after staging a firmware capsule, return to the same deployment. FOS prepares that boot and scans the installed firmware before imaging. If a device still falls below the requirement, follow the approved firmware update procedure and try the deployment again after any required reboot.

A refused deployment fails, and it does not start a firmware update by itself, not even with updates scheduled after deployment. Update the firmware of the computer, then start the deployment again.

## Deployment behavior

| Deployment | What happens |
| --- | --- |
| Unicast and debug | FOS opens the image only after FOG verifies the firmware. |
| Multicast | FOG verifies each participant before allowing it to join. Participants that meet the minimum can continue when another participant is refused. |
| WIM and WinPE | WinPE lacks the verification step. FOG refuses to create a WIM deployment for a model with a minimum. |
| Unregistered computer | Register the computer first if its reported inventory identifies a model with a minimum. This also applies to a model deployment, Quick Image, or an image PIN. |
| Older FOS | A model with a configured minimum needs a FOS build that can complete final verification. Models with no minimum keep the existing deployment flow. |

## Computers that FOG does not check

FOG finds the minimum through the hardware model. These computers have no model, so they deploy without a check:

- A registered host with no hardware model. Choose a model on the host, or add a rule that matches it.
- An unregistered computer whose reported hardware matches no rule.

The scan runs on the computer that deploys, and FOG trusts its answer. The minimum keeps outdated firmware out of normal deployments. It does not stop a person who controls the computer and changes what it reports.
