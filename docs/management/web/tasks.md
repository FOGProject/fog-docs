---
title: Task Management
aliases:
    - Task Management
description: index page for tasks
context_id: tasks
tags:
    - 1_7-changes
    - 1_9-changes
    - in-progress
    - management
    - web-management
    - web-ui
    - tasks
---

# Task Management

## Overview

-   Tasks are all the actions that you can take on a computer, and in FOG there a numerous tasks that can be done including:

	-   Deploy (Unicast)
	-   Capture (Unicast)
	-   Deploy - Multicast
	-   Debug
	-   Memory Test
	-   Test Disk
	-   Disk Surface Test
	-   Disk Diagnostics *(FOG 1.7 and later)*
	-   Firmware Inventory *(FOG 1.7 and later)*
	-   Firmware Update *(FOG 1.7 and later)*
	-   Secure Boot dbx Update *(FOG 1.7 and later)*
	-   Network Discovery *(FOG 1.7 and later)*
	-   Recover (File Recovery)
	-   Hardware Inventory
	-   Password Reset
	-   Deploy All Snapins
	-   Deploy Single Snapin
	-   Wake-Up
	-   Deploy - Debug (Unicast)
	-   Capture - Debug (Unicast)
	-   Deploy - Without Snapins (Unicast)
	-   Fast Wipe
	-   Normal Wipe
	-   Full Wipe
	-   Virus Scan *(FOG 1.5 only)*
	-   Virus Scan - Quarantine *(FOG 1.5 only)*
	-   Donate
	-   Torrent-Cast

  
In the tasks section of FOG you can perform tasks on single hosts or groups of hosts. This section also allows you to monitor selective tasks, and stop/cancel tasks.

## The Tasks tab of a host and of a group

>[!info] Applies to FOG 1.9 and later

The **Tasks** tab of a host and of a group is one table with the columns **Task**, **Category** and **Description**. The rows come in the order **Basic**, **Power**, **Advanced**. Where this page says to start a task from the **Advanced** tasks of a host, look in the **Advanced** category.

- **Filter:** choose **Basic**, **Power** or **Advanced** in the **Category** list above the table. **All** shows every row again. The list offers only the categories that have a task for you.
- **Search:** the search also finds words in the part of a description that is not shown.
- **Start a task:** click its name. This opens the task form. On a host, **Shut Down** and **Restart** have no form: one click sends the action.
- **Read a description:** a row shows the first sentence, or only the start of a long one. When there is more, click the arrow button after the text to open the whole description below the row. Click it again to close it.

**Wake-Up** is in the **Power** category. On a host, **Shut Down** and **Restart** are there too. The tab shows only the task types that your role can start. The role check does not apply to **Shut Down** and **Restart**, because they are not task types. See [[management/web/roles|Roles]].

## General Tasks

The general/common Tasks in FOG include unicast image capture, and unicast image send, as well as a multicast image send. In FOG, sending an image to the server is considered an image capture, and deploying an image to the client is called a send. Both of these tasks can be started directly from the search, list all hosts, and list all groups pages.

To perform a simple image capture, click on the upward facing arrow next to the host. Captures are only possible on a host, not a group. Capturing an image will also overwrite any image file that may already exist for that host without any notification or confirmation.

Please note that capturing images of Windows Vista and Windows 7 requires special command to be run on the clients prior to image capture. Please see [What do I have to do to an image before capturing?](https://wiki.fogproject.org/wiki/index.php?title=What_do_I_have_to_do_to_an_image_before_capturing%3F "What do I have to do to an image before capturing?") for more details.

For a video demonstration of an image capture, please see: [http://www.youtube.com/watch?v=jPPZr0abVfg&fmt=18](http://www.youtube.com/watch?v=jPPZr0abVfg&fmt=18)

A deploy or a capture of one host is refused while another task runs on that host, for example a wipe. See [[deploy-cancels-running-task|A Deploy Cancels a Wipe or a Firmware Update That Runs]].

To perform a simple image send, click on the downward facing arrow next to the host. An image send can be done on a host or a group. When sending an image to multiple computers FOG works in queue mode, which means that it will only send to 10 (by default) computers at one time. This is done to keep the server from being overworked. As soon as the a machine finishes, another from the queue joins.

A multicast image send transmits one image to many machines at once. It can be started from a group of hosts on the "Task Management" page, from Image Management as a named session that machines join by name, or from a machine sitting at the boot menu. Multicast sends to all the participating computers at the same time, and does not begin transmitting until either every expected client has joined or the configured wait period expires — whichever happens first. Once it starts, the session is closed and no further machines can join it. After starting a multicast task, status can be viewed by clicking on [ctl]+[alt]+f2. A log is also kept for multicast transfers which is stored at /opt/fog/log.

See [Multicast Sessions](multicast.md) for how sessions are created and joined, and for the settings that control how many can run at once.

### When a host already has a task

>[!info] Applies to FOG 1.10 and later

A host can have only one imaging task at a time. When you start a deploy or a capture and a task is in the way, FOG creates nothing. It opens a dialog above the task form and keeps the form with all your options.

The dialog lists each task that is in the way, with its host, type, state and the time it was created. Click the number of a task to open it in **Active Tasks**. Select one or more rows, then use the buttons:

| Button | What it does |
|---|---|
| **Cancel selected tasks** | Asks first and says what stops, for example a capture that runs. Then it cancels the selected tasks. |
| **Leave selected hosts out** | Takes the hosts of the selected rows out of the new task. Their tasks go on. The form then shows how many hosts get the task. |
| **Cancel their queued tasks and include them** | Only for a group, and only when a task in the way is still queued. It cancels the queued tasks and creates the new task for those hosts at once. A task that already runs goes on, and its host is left out. It does not ask again. |
| **Leave out all busy hosts** | Only for more than one host. For a group, it creates the task for the other hosts at once. For hosts that you ticked in the list of hosts, it only takes the busy ones out. |
| **Close** | Changes nothing. |

Canceling a task or leaving out selected hosts does not create the new task. Review the form, then click **Retry task creation**. FOG checks the hosts again.

- A task that changed after the dialog opened is not canceled. FOG says that the task changed. Retry to see its state now.
- A task that you may not see has no row. The dialog then says that other tasks are also in the way.
- **Cancel selected tasks** needs the `task.task` permission.
- A snapin task of the host is not in the way: a deploy cancels it, as [[management/web/tasks#Queued snapins, Deploy and Capture|Queued snapins, Deploy and Capture]] says.
- A task for a later time does not ask. The quick deploy button in the list of hosts does not open the dialog.

In the API v2, send `reportTaskConflicts` as `true` with the new task. The answer is then a 409 with the tasks that are in the way.

### Queued snapins, Deploy and Capture

>[!info] FOG 1.6 and later
>This behavior applies to FOG 1.6 and later. It is in FOG 1.6.1 and later. Older versions behave differently. See [[snapin-queued-capture-refused|Capture Refused — Host Has Queued Snapins]].

A Deploy erases the disk. A snapin that was queued for the old install cannot be right for the new one. So every Deploy cancels the leftover snapins of the host. This applies to a Deploy on a host, a Deploy on a group, and a multicast Deploy. It also applies to Deploy - Debug and Deploy - Without Snapins.

The Deploy cancels the queued or in-progress snapin jobs of the host. It also cancels their snapin tasks. A Deploy with snapins then starts a new snapin job.

A Capture builds a base image, so it waits for the queued snapins of the host. If the host has queued snapins, the Capture is refused with this message:

```
Host has queued snapins. Let them finish, or cancel them, before a capture.
```

To capture anyway, tick **Cancel queued snapins first** on the Capture task. FOG cancels the queued snapins and starts the Capture. In the REST API, send `cancelSnapins` in the task body. A scheduled Capture keeps the option, and the scheduler applies it when the task runs. Without the option, the scheduler skips the Capture at each run until the snapins finish.

A task that any check refuses cancels nothing. The queued snapins stay queued.

### Deploys to unregistered machines

>[!info] FOG 1.6.1 and later
>This section applies to FOG 1.6.1 and later. Earlier versions create no task for a machine that is not registered.

A machine that is not registered can pick **Deploy Image** or **Join Multicast Session** in the iPXE boot menu. FOG now creates a real task for the run. The task has no host.

-   The task shows in **Active Tasks** and in the Imaging Report as `<MAC> (unregistered)`. It shows full progress. It ends *Complete* or *Failed*.
-   When you [[management/web/list-layout#Group a list by a column|group]] the **Active Tasks**, **Recent** or **Logs** list by **Host**, machines with no host are under the heading **Unregistered hosts**. Each row still shows `<MAC> (unregistered)`. A group that also holds another row with no name stays **(empty)**.
-   The FOG user who signed in at the boot menu is the creator of the task.
-   The task respects the **Max Clients** limit of the storage node. At the limit, the task waits in the queue like the task of a registered host.
-   A host that is registered but still pending is treated as unregistered for this. It images and reports.
-   FOG sends the notification events for image complete and image failed for these runs. The host name in the event is `<MAC> (unregistered)`.

An init (FOS) older than the 1.6.1 release cannot report for these tasks. The run still shows in Active Tasks. After 24 hours, FOG moves the task to the state *No Report*. The reason is "FOS sent no report within 24 hours". *No Report* does not mean that the imaging failed. It means that FOS did not report. To fix this, update FOS. The installer pulls the latest FOS release.

To refuse imaging for machines that are not registered, see [[management/fos/using-fog-boot-menu#Requiring registration before imaging|Requiring registration before imaging]]. For the report view, see [[management/web/reports#Unregistered machines in the Imaging Report|Unregistered machines in the Imaging Report]].

### Change Shutdown after deploy on a running task

>[!info]
>Applies to FOG 1.6 and later. The host must boot FOS from the 1.7.0 release, or from Latest.

You can change what a host does at the end of a deploy or a capture while the task runs.

1. In **Active Tasks**, select one or more tasks.
2. Click **Shutdown After Deploy** or **Reboot After Deploy**. In FOG 1.9 and later, **Reboot After Deploy** is in the menu of the other button.

FOG changes only the selected deploy and capture tasks that are `Queued`, `Checked In`, or `In Progress`. It leaves other tasks as they are. The message says how many tasks changed. The buttons show only for a user with the `task.task` permission. FOG refuses the change when the selection holds a task type that the user may not start, and it then changes no task.

FOS reads the new value when the host finishes the task. Some sources always shut the host down, and this change does not override them:

-   `shutdown=1` in the task type's kernel arguments
-   `shutdown=1` in the host's kernel arguments
-   `shutdown=1` in the `FOG_KERNEL_ARGS` setting
-   a boot menu item that adds `shutdown=1`

An older FOS ignores the change and uses the value that the task had when the host booted. A task that started before the server update also keeps that value.

For a multicast session, use the switch on the session page. See [[management/web/multicast#Change Shutdown after deploy|Change Shutdown after deploy]].

### Choose the target disk at the client

>[!info]
>Applies to FOG 1.7.0 and later. The host must boot FOS from the 1.7.0 release, or from Latest.

>[!warning] An older FOS erases the usual disk
>An older FOS ignores this option. It shows no menu and deploys to the usual disk. Update FOS before you use the option. The installer updates FOS. A server whose web files were updated without the installer, or a host with its own **Init** set, can still boot an older FOS.

Use this option when a computer has more than one disk and you want to pick the target disk at the computer. It does not change the host's **Primary Disk**.

1. On the host, open the **Tasks** tab and click **Deploy**.
2. Tick **Choose the target disk at the client**.
3. Click **Create**, and boot the computer.

Before FOS writes anything, it lists the disks and waits for a number. Each row shows the device path, the size, the model, the WWN or serial number, and the connection type. Disks in a RAID array are not listed. The running array is listed instead.

```text
Select the target disk for this deploy
Image: Win11Workstation

  1) /dev/nvme0n1  953.9G  Samsung SSD 990 PRO 1TB  S7KHNJ0W123456  NVME
  2) /dev/sda  465.8G  CT500MX500SSD1  2251E6A1B2C3  SATA
  3) /dev/sdb  1.8T  Portable SSD T7  S6XANS0R654321  External USB

WARNING: Everything on the selected disk will be erased.
Type the number of the disk, or c to cancel (5 minute timeout):
```

-   An external USB disk or a removable disk needs a second confirmation. Type `yes`.
-   FOS stops the task when you type `c`, when you give no answer in 5 minutes, or when you give an invalid number three times. FOS writes nothing to any disk. The task ends as *Failed*, and its log gives the reason. The next network boot does not start the deploy again.
-   FOS identifies the selected disk by its WWN, or by its serial number when it has no WWN. Just before the first write, FOS checks that the disk is still the same one. If the disk was removed or changed, FOS stops the task.
-   The disk health check, the sector-size check, and the RAID checks apply to the selected disk as usual.

The option is only for a Deploy of one host that starts now. FOG refuses it for these tasks:

-   a multicast deploy
-   an image of the type *Multiple Partition Image - All Disks*
-   a scheduled task

For a WIM image, the WinPE script shows the menu, not FOS. The menu and the stops
above are for FOS. For the WinPE menu, see
[[management/web/wim-imaging#Choose the target disk at the computer|Choose the target disk at the computer]].
Use the option for a WIM image only when a person is at the computer. A stop
leaves the computer at a command prompt, also when the FOG Agent started the
task.

#### Ask for the disk at the boot menu

>[!info]
>Applies to FOG 1.7.0 and later, with FOS from the Latest release that includes fos#271. The setting needs schema step 548. The web updater runs the step.

The setting `FOG_DISKSELECT_CONSOLE` makes **Deploy Image** at the iPXE boot menu ask for the target disk. The setting is a checkbox under **FOG Configuration → FOG Settings → FOG Boot Settings**. It is off by default. With the box off, nothing changes.

With the box on, the setting covers these deploys:

-   Deploy Image from the boot menu on a registered host (Quick Image).
-   Deploy Image on a computer that is not registered, or whose registration is pending.
-   Deploy Image by a Boot PIN with the confirm screen.

FOG sends the kernel argument `diskselect=multi` for these deploys. FOS shows the disk menu only when two or more disks qualify. The menu is the same one that the checkbox on the Deploy task shows.

FOS shows no menu in these cases. It deploys to the disk that it picks by its normal rules.

-   The computer has one disk. A single USB disk deploys with no typed `yes`.
-   The host has a **Host Primary Disk**. An explicit choice of the administrator wins. For a computer that is not registered, `FOG_NONREG_DEVICE` does the same.
-   The image is of the type *Multiple Partition Image - All Disks*.
-   The deploy is an unattended Boot PIN. An unattended PIN never asks. See [[management/web/images#Unattended deploy|Unattended deploy]].
-   The task is a capture, a multicast deploy or a scheduled task.

The checkbox on the Deploy task, `diskselect=1`, always shows the menu. It also overrides a **Host Primary Disk**.

USB disks and card readers count as disks. A computer with one internal disk and a USB stick or an SD card in a reader has two disks, and FOS shows the menu. Remove USB media and card-reader media before the deploy to avoid the menu.

An older FOS ignores `diskselect=multi`. It shows no menu and deploys to the usual disk.

### Tasks for a WIM image

>[!info] Applies to FOG 1.9 and later

An image with the engine **WIM (WinPE)** has its own task limits. See
[[wim-imaging|WIM Imaging Through WinPE]].

- The task is **Deploy**, **Deploy - No Snapins** or **Capture**. No other task type works.
- The task is unicast.
- The host is registered. The one exception is a deploy from the boot menu to an unregistered or pending computer, with a login or a boot PIN. Its task has no host. Only the boot menu makes such a task.
- You cannot change the image of a task with no host. FOG shows `The image of a WIM deploy to an unregistered computer cannot be changed. Cancel the task and start the deploy again.`
- The **Host Primary Disk** of the host is a disk serial or a WWN. A Linux name such as `/dev/sda` is refused.
- **Update firmware first** is not offered.

A WIM deploy can use
[[#Choose the target disk at the client|Choose the target disk at the client]].

FOG refuses a task that breaks a limit. The web UI shows the message. The API
answers with HTTP 400 and the same message. The messages are:

| Message | Entry |
|---|---|
| `WIM images do not support multicast.` | [[kb/troubleshooting/wim-no-multicast\|WIM images do not support multicast]] |
| `WIM images support only deploy and capture tasks.` | [[kb/troubleshooting/wim-only-deploy-and-capture\|WIM images support only deploy and capture tasks]] |
| `A WIM task needs a registered host.` | [[kb/troubleshooting/wim-needs-registered-host\|A WIM task needs a registered host]] |
| `WIM tasks do not support firmware-first deploys.` | [[kb/troubleshooting/wim-no-firmware-first\|WIM tasks do not support firmware-first deploys]] |

FOG also refuses a new WIM task when no complete WinPE media is set to **Use
for WIM imaging**. The message is
`No complete WinPE media is set to "Use for WIM imaging".` See
[[kb/troubleshooting/wim-no-media-flagged|No WinPE media is set to Use for WIM imaging]].

### See the screen of a computer during a task

>[!info] Applies to FOG 1.10 and later

While FOS works on a task, the task list shows the text screen of that computer.
It needs a FOS release from January 2027 or newer with Linux 7.3.

1. Open **Tasks** and then **Active Tasks**.
2. Point at the screen icon in the **Status** column for a small preview.
3. Click the icon for the large view.

The screen is new about every 3 seconds while you look at it, and every 15 seconds
when nobody does. It is a picture of text. You cannot type in it.

**Recent** keeps the last screen of a task that ended, so you can read an error
there. FOG deletes it 7 days after FOS sent it.

There is no screen for:

- A debug task.
- A computer that is not registered.
- The post-download scripts of a deploy, and an error in them.

**Who can see it:** each user who may see the task. They need `task.view`, and the
host must be in one of their sites. The same rule is in the API:
`GET /api/v2/tasks/{id}/screen`.

>[!warning] The output of your own post-init scripts is on the screen too
> A script that shows a password or a key must hide it first:
>
> ```bash
> touch /tmp/fog.noscreen
> # show the secret here
> clear
> rm -f /tmp/fog.noscreen
> ```
>
> FOS sends nothing while that file exists.

FOS itself does this for the one-time Secure Boot password. It clears a typed
product key from the screen before the deploy starts.

### A task whose computer never reported back

>[!info] Applies to FOG 1.9 and later

When a computer boots a queued task from the network and FOS does not report
back within 5 minutes, **Active Tasks** shows a second line in the **Status**
column:

```
Queued
FOG sent the boot files at 2026-12-30 10:05:12 CST. FOS has not reported back. What can cause this?
```

The link opens [[kb/troubleshooting/black-screen-after-init-xz|Black Screen After init.xz at a Network Boot]].
The line goes away when FOS reports, or when the task ends.

The line says what FOG saw, and not the cause. A computer that somebody switched
off looks the same.

If the next boot of the same task comes from another address, the line shows the
time of the first boot.

FOG does not show the line for these tasks:

-   A computer that is not registered. FOG cannot always tell if FOS started there.
-   A Memory Test, and a deploy or a capture that runs in Windows PE. They do not
    start FOS.
-   A task whose FOS reported once, and that then stopped at a later boot.

An older FOS can cause the line while its task only waits in the queue.

### Force a queued task to start

>[!info] Applies to FOG 1.7.0 and later
>FOG 1.5 had this as **Force task to start**. FOG 1.6.0 and 1.6.1 do not have it.

Each storage node takes up to its **Max Clients** deploys and captures at a
time. A host above that limit waits at check-in, and FOS shows this message:

```
No open slots, There are 0 before me on this node. Got in line at ...
```

To start a waiting task now, select it in **Active Tasks**, click **Force start
selected**, and confirm. The row then shows **Forced**. At its next check-in, the
host starts its task even though the node has no free slot. It keeps the
storage node that it booted with.

-   Force start works on a unicast deploy, a deploy without snapins, or a
    capture that is `Queued` or `Checked In`. It does not work on a multicast,
    debug, snapin, wipe or other task, or on a task that is in progress.
-   You need the `task.task` permission, and the permission for that task type.
    The button does not show without `task.task`.
-   A forced task goes over the node's limit, so the node serves one more
    client than **Max Clients** allows. Use it for one urgent host, not as a
    way to raise the limit. To raise the limit, change **Max Clients** on the
    storage node.

## Advanced Tasks

The advanced Tasks in FOG include everything that is not a simple capture, simple deploy or mutlicast deploy.

### Debug

Debug mode boots the linux image to a bash prompt and allows the user to issue all commands by hand.

A Debug task does not need an assigned image. It does not image the disk. Use it to troubleshoot a host that has no image yet, for example a host that you created by hand because registration found no disk.

*Capture - Unicast (Debug)* and *Send - Unicast (Debug)* (shown as *Capture - Debug* and *Deploy - Debug* in the task list) need an assigned image. On a host with no image, they stop with `Assigned image is invalid`.

### Capture - Unicast (Debug)

Does the same thing that debug mode does, with the exception that the environment is setup to capture the image. To start the imaging process just type:

	fog

### Send - Unicast (Debug)

Does the same thing that debug mode does, with the exception that the environment is setup to send the image. To start the imaging process just type:

	fog

### SSH into a debug task

>This section applies to FOG 1.7.0 and later. It needs a FOS release that includes debug SSH keys (FOGProject/fos#217).

FOG can install your SSH public keys for root when a debug task starts. You can then log in to the machine over SSH. Nobody has to be at the console.

To turn it on:

- Go to **FOG Configuration**, then **FOG Settings**, then **Security**.
- Paste your OpenSSH public keys into `FOG_DEBUG_SSH_KEYS`, one key on each line. For example, paste the contents of `~/.ssh/id_ed25519.pub`.
- Click outside the box. The page saves the setting when it changes. It shows an error if a line is not a public key.

When a debug task starts, the console shows the command to connect, for example:

	 * SSH keys installed for root. Connect with:
	     ssh root@192.0.2.10

These tasks install the keys:

- Debug
- Capture - Unicast (Debug)
- Send - Unicast (Debug)
- Any task that has the **Debug** check box set when you create it

Normal deploy, capture, and registration tasks never install the keys. The **Debug Mode** item on the FOG boot menu does not install them either, because it has no task. A debug task on a FOS that boots from USB does not install them, because FOS takes only the shutdown and debug settings of the task before the [[kb/how-tos/local-esp-boot#Debug tasks|debug shell]] opens.

The rules:

- FOG accepts only public keys of these types: `ssh-ed25519`, `ssh-rsa`, `ecdsa-sha2-nistp256`, `ecdsa-sha2-nistp384`, `ecdsa-sha2-nistp521`, `sk-ssh-ed25519@openssh.com`, and `sk-ecdsa-sha2-nistp256@openssh.com`.
- FOG refuses a line with `authorized_keys` options such as `command=` or `from=`. It also refuses a private key and a password.
- An empty setting turns the feature off. Empty is the default.
- FOG writes each change to the audit log. The entry names the SHA256 fingerprint of each key that was added or removed. This includes a change through the API: an edit, a rename of the setting, and a delete of the setting. A rename or a delete removes every key. Before FOG 1.7.0, a rename or a delete through the API wrote no audit entry.
- Anyone who holds a matching private key can log in as root to every machine while it runs a debug task. Add only keys that you trust.
- Anyone who can edit FOG settings can add a key. That gives no new access: the same people can already change `FOG_KERNEL_ARGS`, which controls every FOS boot. Give the settings permission only to people you trust with root on your clients.

On an older FOG or FOS, add the key by hand at the debug prompt:

	mkdir -p /root/.ssh
	chmod 700 /root/.ssh
	echo 'ssh-ed25519 AAAA... you@example' > /root/.ssh/authorized_keys
	chmod 600 /root/.ssh/authorized_keys
	ip addr

### Send - Unicast (Without Snapins)

This task does a normal send task with the exception that if any snapins are associated with the host, they are not deployed to the host.

### Deploy All Snapins

This task will send all the snapins associated with a host to the host without imaging it.

### Deploy Single Snapin

This task will send a single snapin that is associated with the host to the host without imaging it. (Note: The snapin must be associated with the host already)

### Memory Test

Boots to Memtest86, a memory testing tool. This a task will not exit with out user intervention at the client side. The task must also be manually stopped via the management front end.

>[!info]
>FOG 1.7.0 and later ship Memtest86+ 9.10. FOG installs it as `mt86plus_x86_64` and `mt86plus_i586`. The file names and the `FOG_MEMTEST_KERNEL` default did not change. The `mt86plus_x86_64` file is the version that upstream signs for Secure Boot. The `mt86plus_i586` file is unsigned.

### Wake Up

Wakes up host or group of hosts using Wake-on-Lan.

### Fast Wipe

This task does a quick and dirty wipe of the drive. This task writes zeros to the first ~40MB of the disk. This task should NOT be used if you don't want your data to be recoverable.

### Normal Wipe

This tasks writes random data to the entire surface area of the disk.

### Full Wipe

This tasks writes random data, multiple times to the entire surface of the disk.

>[!warning] Cancel a wipe
>With FOS Latest 20261230-105020 or later, the host asks the FOG server directly before it erases. If you canceled the task in FOG by then, FOS stops and erases nothing. FOS shows a countdown of 60 seconds before that. When FOS has started to erase, a cancel in FOG no longer stops it. From FOS Latest 20261230-135141 on, FOS also erases nothing when the server does not answer.
>
>An older FOS does not ask, so it erases the disk of a canceled task. With an older FOS, turn off the host. See [[canceled-wipe-still-erases|A Canceled Wipe Still Erases the Disk]].

### Disk Surface Test

This task will look for bad blocks on the hard disk and report them back to the client console.

With FOS Latest 20261230-091327 or later, the task log gets a warning when a disk has bad blocks, or when the test of a disk stops. The task then goes on by itself. It also takes a disk of 4 TiB or more. An older FOS waits for **Enter** after each disk. See [[task-waits-for-enter|A Task Waits for Enter Before It Restarts]].

>[!info] Which disks Disk Surface Test, Test Disk and File Recovery use
>From FOS Latest after December 2026, these tasks use the disks that the **Host Primary Disk** field names, in that order. When the field is empty, they use every disk in the host. An older FOS used only one disk, even on a host with several.
>
>On a host with software RAID, Disk Surface Test checks the member disks. Test Disk and File Recovery use the RAID array, because the partitions are on the array.

### Disk Diagnostics

>[!info]
>Applies to FOG 1.7 and later, with FOS Latest. An older FOS does not report disk health.
>An older FOS does not send the report token, so the server refuses its report posts. The task still runs, but the host's report data stays as it was. Update FOS; the installer pulls the latest FOS release.

This task checks the health of the disks in a host or in every host of a group. It is in the basic task list of a host and of a group.

FOS checks every physical disk. The member disks of a software RAID are included. The md device itself is not. For each disk, FOS reads the SMART detail and runs the short self-test of the drive. FOS waits at most 10 minutes for each disk. It then records one row for each disk, and shuts down or reboots the host like other tasks.

The task writes nothing to any disk. A failing disk is recorded, and the task still completes.

The result shows on the **Disk Health** tab of the host. See [[management/web/hosts#Disk Health tab|Disk Health tab]] and [[disk-health-check|Disk Health Check Before Deploy]].

### Performance Test

>[!info]
>Applies to FOG 1.6 and later.

This advanced task times the disk, the network and the decompression of a host, or of every host of a group. It names the slowest stage. It needs no image and changes nothing on the disk. The result shows on the **Performance** tab of the host. See [[slow-imaging-performance|Slow Imaging — How to Measure Where the Time Goes]] and [[management/web/hosts#Performance tab|Performance tab]].

### Firmware Inventory

>[!info]
>Applies to FOG 1.7 and later, with FOS Latest. An older FOS does not know this task. It stops with "Unknown mode" and stores nothing.
>An older FOS does not send the report token, so the server refuses its report posts. The task still runs, but the host's report data stays as it was. Update FOS; the installer pulls the latest FOS release.

This task lists the firmware in a host or in every host of a group. It is in the basic task list of a host and of a group.

The host network-boots FOS. FOS runs fwupd (`fwupdtool get-devices`) and reports every device that has firmware. This includes the system firmware (BIOS), NVMe and SSD drives, and other devices that fwupd supports. The task completes after the report.

The task does not flash anything. Updating firmware is not part of this task.

The scan runs only for this task. It never runs during a deploy, a capture, a registration, or the normal Hardware Inventory task.

Two cases store nothing:

- A 32-bit (x86) FOS has no fwupd. The task completes and prints "this FOS build has no fwupdtool".
- FOG does not store a device that fwupd reports with no name or ID.

The result shows on the **Firmware** tab of the host. Each run replaces the previous list. See [[management/web/hosts#Firmware tab|Firmware tab]].

### Firmware Update

>[!info]
>Applies to FOG 1.7 and later, with FOS from the Latest release that includes fos#244. An older FOS init does not know the `fwupdate` mode. It stops with "Unknown mode", installs nothing, and stores nothing.
>An older FOS does not send the report token, so the server refuses its report posts. The task still runs, but the host's report data stays as it was. Update FOS; the installer pulls the latest FOS release.

This task installs firmware updates on a host. It is an advanced task of a host. Start it from the **Advanced** tasks of the host. The boot menu can also start this task and the Firmware Inventory task. See [[management/fos/using-fog-boot-menu#Firmware Inventory and Firmware Update|Firmware Inventory and Firmware Update]] in the boot menu page.

The task installs the updates that fwupd offers for the devices of the host. When the setting `FOG_FIRMWARE_APPROVAL` is `off` (the default), starting the task is the approval, and the task installs every offered update except an excluded one.

When the setting is `required`, the task installs only a release that an administrator approved on the **Firmware** page. The page is in the main menu. A release is one version of a device firmware, shown with its device name. To approve a release, select its row and click **Approve selected**, below the list on the left. To block a release, open the menu of that button and click **Exclude selected**. To remove a decision, click the red **Clear selected**. An excluded release is never installed, in either mode. FOS gets the list of decisions from the server and skips a release that is not approved. The server also refuses to send the CAB file of such a release. The permission `firmware.approve` is needed to approve, exclude or clear.

A hardware model can make this rule stricter for its hosts, never looser. In FOG 1.8 and later, see [[management/web/hardware-models#Firmware policy|Firmware policy]].

Under `required`, the first Firmware Update task on a host flashes nothing. FOS reports the releases it is offered, and they appear on the **Firmware** page. Approve the releases you want, then run the task again.

To let firmware tasks start only during set hours, or to limit how many hosts update at once, see [[management/web/config#Firmware update window and limit|Firmware update window and limit]].

#### Find hosts with outdated firmware

The **Host devices** table on the **Firmware** page lists each device of each host, from the host's last firmware report. The columns are Host, Manufacturer, Model, Device, Vendor, Installed, Offered, Decision and Reported.

- **Offered** is a newer release that fwupd offered for the device. A device with two offered releases shows two rows. A device with no offered release shows one row with Offered empty.
- **Decision** is the decision on the **Firmware** page for the offered release: `approved`, `excluded`, or empty.
- **Manufacturer** and **Model** come from the host's inventory. A host with no inventory shows `(blank)`.
- **Hardware model** is the model of the host, in FOG 1.8 and later. See [[management/web/hardware-models|Hardware Models]].
- **Other Tag #1** and **Other Tag #2** are hidden by default, in FOG 1.9 and later. Use **Column Visibility** to show them. See [[management/web/hosts#Hardware model and asset tag columns|Hardware model and asset tag columns]].

Type in the box under a column header to filter that column. In FOG 1.9 and later, click **Column search** first to show the boxes. For example, type `Dell` under Manufacturer and `7090` under Model. In FOG 1.9 and later, the main search box looks for the full text in one column, so `Dell 7090` does not find a maker and a model that are in two columns. Select **Update offered only** to show only the devices with an offered release. Click a host name to open the host's Firmware tab.

In FOG 1.9 and later, the card has two tabs, and **Update offered only** applies to both:

- **By host** opens first. It has one row for each host, with the number of its devices, its updates, the date of its newest report and its firmware policy.
    - **Updates** shows how many devices have an offered release, `No update offered`, or `No firmware report`. `No update offered` does not prove that the host is up to date, because only a Firmware Update task reports offered releases.
    - For a host with reported devices, click the list button in front of its name. A dialog **Devices of &lt;host&gt;** shows the devices of that host. Click **Close** to close it.
    - The search box also finds a host by one of its devices, for example `Thunderbolt`.
    - **BIOS version** and **BIOS date** come from the hardware inventory of the host. Compare them with the website of the manufacturer. fwupd can report the same version as a raw number, such as `1494560853`. A host with no inventory has empty cells: run a Hardware Inventory task. **BIOS vendor** is hidden. Use **Column Visibility** to show it.
    - A host that never reported firmware is in the list. A pending host is in the list only after it reported firmware.
- **All devices** is the table with one row for each device.

Only a Firmware Update task reports offered releases. A Firmware Inventory task reports the installed versions only. To see the offered releases, run a Firmware Update task, with `FOG_FIRMWARE_APPROVAL` set to `required` if nothing must be installed yet.

A user who is limited to some sites sees only the hosts of those sites, in this table and in the host counts of the release table. The release table also hides, for that user, a decided release that is offered only to hosts outside those sites.

> [!info]
> An older FOS sends no credential, so the server refuses its firmware inventory post, and the host's Firmware tab stops updating until FOS is updated.

The task also applies BIOS and UEFI capsule updates (the fwupd `uefi_capsule` plugin).

The task does not install Secure Boot dbx updates (the fwupd `uefi_dbx` plugin). A dbx update can block the FOG boot chain. Use the Secure Boot dbx Update task for it. See [[management/web/tasks#Secure Boot dbx Update|Secure Boot dbx Update]].

FOS prints "skipped: uefi_dbx is not part of this task" for such a device and goes on.

An older FOS still skips capsule updates. It prints "skipped: uefi_capsule is not part of this task" and goes on.

#### BIOS and UEFI capsule updates

>[!info]
>Applies to FOG 1.7 and later, with FOS from the Latest release that includes fos#251. An older FOS skips capsule updates.

FOS cannot apply a capsule itself. FOS stages the capsule on the disk of the host, and the firmware applies it at the next start. FOS stages a capsule after it has installed every other update.

1. FOS mounts the EFI system partition (ESP) of the host for writing. A host must have exactly one ESP.
2. FOS stages the capsule on the ESP, but only for a device that takes capsule updates from disk. fwupd shows this as "(Updated via capsule-on-disk)" in the summary of the device.
3. FOS writes the marker file `\EFI\fog\fwupdate-staged` on the ESP. The file lists each staged device and its target version.
4. FOS sends the scan to the server, and unmounts the ESP.
5. With [[management/web/config#Technician confirmation for intermediate reboots|technician confirmation]] enabled and a compatible FOS build, the client waits for Enter before it reboots. This also applies to Firmware Update [[management/web/config#After the deploy|after a deploy]] and to a capsule staged by **Update firmware first** before unicast or multicast deployment. With the setting off, the standalone Firmware Update task keeps its existing five-minute prompt, and the after-deploy update reboots without waiting. The task stays open for verification on the next PXE boot.
6. The firmware applies the capsule at start-up. The host must then network boot (PXE) again.
7. The host returns to the same task. FOS finds the marker and scans the host. FOS then judges each marked device: the target version is "Done", and any other version is "failed: the firmware did not apply the capsule".
8. FOS sends the result to the server, removes the marker and ends the task. See [[#How the task ends|How the task ends]].

The second run never stages a capsule. If FOS cannot write the marker, the task ends, and the device shows "staged, not checked". The firmware still applies the capsule at the next start.

When the result is not clear after the reboot, for example because the scan failed, the task stays open and FOS checks again at the next network boot. After the third check, the task ends as **Failed** with the reason. Only the task that wrote a marker uses it. Another task or a deploy removes a leftover marker and goes on.

FOS skips a capsule, and prints the reason, in these cases. The other updates still install.

| Result line | Cause |
|---|---|
| `skipped: this host has a BitLocker volume` | A capsule changes what the TPM measures. FOS looks at every disk of the host. |
| `skipped: no EFI system partition` | The host has no ESP. FOS never creates or formats an ESP. |
| `skipped: more than one EFI system partition` | The host has two or more ESPs. FOS cannot tell which one the firmware reads. |
| `skipped: the EFI system partition <device> did not mount` | FOS cannot mount the ESP. |
| `skipped: the firmware does not take capsule updates from disk` | The summary of the device has no "(Updated via capsule-on-disk)" text. |
| `skipped: this pass checks the capsules staged before the reboot; run the task again` | The run after the reboot only checks the staged capsules. Start the task again to stage another capsule. |

See [[kb/troubleshooting/firmware-update-capsule-skipped-or-not-applied|Firmware Update Skips a Capsule or the Capsule Is Not Applied]].

#### How it works

The host needs no internet access. The FOG server downloads the files and the host downloads them from the FOG server.

1. FOS downloads the LVFS metadata and its signature from the FOG server.
2. FOS checks the signature of the metadata.
3. FOS picks the newest update that fwupd offers for each device.
4. FOS downloads the update (a CAB file) from the FOG server and checks its SHA-256.
5. FOS installs the update with fwupd.
6. FOS scans the host again and sends the new inventory to the server.

The task prints one line for each device with its name, its old version, its new version, and the result. The result is one of these:

| Result | Meaning |
|---|---|
| Done | The device now has the new version. |
| pending reboot | The device installed the update. It needs a reboot to finish. |
| No updates | fwupd offers no update for the device. |
| failed | The install did not give the new version. The line gives the reason. |
| skipped | FOS did not try the update. The line gives the reason. |
| staged | FOS staged a BIOS or UEFI capsule. The firmware applies it at the next start. See [[#BIOS and UEFI capsule updates\|BIOS and UEFI capsule updates]]. |

A step that fails prints one reason line. The task still scans and sends the inventory.

#### How the task ends

>[!info]
>Applies to FOG 1.9 and later, with the FOS release that belongs to it. With an older version of one of them, the task always ends as **Complete**.

| What happened | State of the task | Task log |
|---|---|---|
| There was nothing to update | Complete | No message |
| Every update was installed | Complete | The installed updates |
| Only updates without approval, or excluded ones, were found | Complete | The devices, with the reason |
| Some updates were installed and others were not | Complete | A warning that names the updates that are missing |
| An update needs a restart, and FOS cannot check it afterwards, for example because the computer has no EFI system partition | Complete | A warning that names the update |
| An update was there and nothing was installed | **Failed** | An error with the reason, for example a BitLocker volume |
| FOS could not find out if there is an update | **Failed** | An error with the reason |

The API and the webhooks report the same state. To see the text of a Complete task on the **Task Logs** tab, select **All**.

A computer that gets no report token from the server cannot send a result. Its task still ends as **Complete**.

#### The firmware cache on the FOG server

The FOG server downloads the LVFS metadata and the CAB files, and caches them. The cache directory is the FOG base directory plus `/firmware`. On a default install it is `/opt/fog/firmware`. The installer creates it.

- The metadata and its signature refresh together when they are older than 24 hours.
- A refresh that fails is not tried again for 15 minutes. FOG serves the older copy while it waits.
- A CAB file is downloaded once. FOG keeps it only when its SHA-256 matches the value that the host asks for. FOG does not keep a file over 512 MiB, and it downloads nothing when the free disk space is below the floor of the FOG software cache.
- FOG writes a line to its log for each file that it could not download or keep. Blocked access to the LVFS shows there.

The FOG server needs outbound HTTPS access to `cdn.fwupd.org` and `r2.fwupd.org`. If you set a proxy in the FOG settings, the downloads use it. The hosts need no access to either name.

Only a host that has a Firmware Update task or a Secure Boot dbx Update task in progress can fetch from the cache. Any other request gets a 404.

#### Firmware files from storage nodes

>[!info] Applies to FOG 1.8.0 and later

A storage node can serve the firmware CAB files to the hosts of its site. The host then downloads each CAB from the node, not from the FOG server. This saves bandwidth on the WAN link to the FOG server.

This feature is off by default. A default install changes nothing. Every host downloads from the FOG server, as before.

To use it, do these steps:

- Go to **FOG Configuration → FOG Settings**. Open the category **Firmware**. Turn on `FOG_FIRMWARECACHE_NODES`.
- Make sure the network scope of the host names the node. Use **Site storage nodes** on the scope, or give the node an **IP Address** (**General** tab) inside the scope. An extra address on the **Addresses** tab does not count for firmware files. See [[management/web/network#Storage nodes for a scope|Storage nodes for a scope]].
- On the node, check **Serve images over HTTPS**. See [[management/web/storage-node#Serve images over HTTPS (1.6)|Serve images over HTTPS]].

The setting applies to the same tasks as the cache on the FOG server: Firmware Update, Deploy with **Update firmware first**, and Secure Boot dbx Update.

The node must meet all of these conditions:

- The node is enabled and has an address.
- The node is not the FOG server itself.
- The node serves HTTPS and has a recorded TLS pin. The node records its pin when it requests its web certificate.
- The node reaches `cdn.fwupd.org` and `r2.fwupd.org` over HTTPS. If you set a proxy in the FOG settings, the node uses it.
- The disk of the node has the free space that the cache on the FOG server needs.

The node downloads a CAB from the LVFS when the first host asks for it. The node keeps the file for the next host. It uses the same cache rules as the FOG server. The node needs no extra setup.

The FOG server names the node to FOS when the task starts. If several nodes qualify, the node with the lowest ID serves the host. The FOG server never names itself, and never names a node that FOS cannot check.

FOS downloads the LVFS metadata and its signature from the FOG server in every case. Only the CAB files come from the node. FOS checks every CAB against the SHA-256 in the signed metadata, whatever its source. A wrong file never installs.

FOS pins the TLS connection to the node with the recorded pin. The node needs no sign-in. The request carries the MAC address of the host, so the node log shows it.

If the node fails, FOS downloads that file from the FOG server. A failure is a connection error, a TLS pin mismatch, an HTTP reply other than 200, or a CAB with a wrong SHA-256. The fallback is for one file. FOS tries the node again for the next file. The task does not fail.

FOS prints one of these lines in the task output:

| Line | Meaning |
|---|---|
| `* Firmware files from storage node <address>` | FOS downloaded the CAB from the node. |
| `* Storage node: <reason>; using the FOG server` | The node failed for this file. FOS downloaded it from the FOG server. |
| `* Storage node offer ignored: fwcacheurl is not valid; using the FOG server` | FOS refused the address of the node. All files come from the FOG server. |
| `* Storage node offer ignored: fwcachepin is not valid; using the FOG server` | FOS refused the pin of the node. All files come from the FOG server. |

If the node cannot reach the LVFS, every file fails once on the node, then comes from the FOG server. The log of the node shows each failed download.

This feature needs FOG 1.8.0 or later on the server, and a FOS release that includes it (FOGProject/fos#277). An older FOS ignores the node fields and downloads from the FOG server, with no error.

#### Firmware on a server with no internet

>[!info] Applies to FOG 1.9 and later

A FOG server with no internet access can run firmware tasks from its own cache. Fill the cache while the server can still reach another FOG server. Both servers need FOG 1.9 or later.

On the FOG server that has internet access:

1. Run a Firmware Update task on a host. The task puts the LVFS metadata in the cache. To install nothing, set `FOG_FIRMWARE_APPROVAL` to `required` first.
2. On the **Firmware** page, approve the releases that you need.
3. Click **Fetch approved firmware**, below the list on the right. FOG downloads the CAB file of each approved release that the cache does not hold. The button needs the permission `firmware.approve`.

On the server that will be offline:

1. Pull the cache from the other server. See [[management/web/remote-fog-servers#Pull the firmware cache|Pull the firmware cache]].
2. Go to **FOG Configuration → FOG Settings**. Open the category **Firmware**. Turn on `FOG_FIRMWARECACHE_OFFLINE`.
3. If `FOG_FIRMWARE_APPROVAL` is `required` on this server, run a Firmware Update task on its hosts, then approve the releases on the **Firmware** page. A pull does not copy approvals or hardware model policies.
4. Read the status at the top of the **Firmware** page. It shows the date of the metadata, the number of CAB files, and if offline mode is on. Under it is a list of the approved releases whose CAB file is missing or invalid.

While `FOG_FIRMWARECACHE_OFFLINE` is on:

- FOG sends no request to the LVFS. It serves only the files in its cache.
- Hosts get no firmware files from storage nodes, even when `FOG_FIRMWARECACHE_NODES` is on.
- **Fetch approved firmware** does nothing. It shows "Firmware offline mode is enabled."
- A file that the cache does not hold gets a 404, and the host does not install that release.

The setting is off by default. FOS checks the LVFS signature, the CAB files and the approvals in the same way in both modes.

#### How FOG checks trust

FOS checks the files, not the FOG server.

- FOS checks the LVFS PKCS#7 signature of the metadata with `jcat-tool`. If no LVFS signature verifies, FOS installs nothing.
- FOS checks the SHA-256 of each CAB file against the signed metadata before it installs. If the check fails, FOS does not install the update.

If FOS prints "No firmware updates: no LVFS signature on the metadata verified", see [[kb/troubleshooting/firmware-update-no-lvfs-signature-verified|Firmware Update Refused - No LVFS Signature Verified]].

#### After the update

FOS scans the host again and sends the inventory. The **Firmware** tab of the host then shows the new versions. A device that needs a reboot to finish shows as pending reboot in the task output on the host console. The tab has no column for it. See [[management/web/hosts#Firmware tab|Firmware tab]].

To see what a host has before you update it, run the Firmware Inventory task. See [[management/web/tasks#Firmware Inventory|Firmware Inventory]].

#### Permission

A role grants this task as `tasktype.30`. See [[management/web/roles|Roles]].

#### Update firmware first on a deploy

A Deploy task can install the firmware updates before it writes the disk. Select **Update firmware first** in the deploy dialog of a host, of several hosts, or of a group.

- The box shows only for a Deploy task, and only to a user whose role grants both the Deploy task and `tasktype.30`. The server refuses the option from any other user, in the web UI and in the API.
- The box is not offered for a multicast deploy, and not for a scheduled deploy. In FOG 1.9 and later, a multicast deploy can update firmware first with the setting in the next point.
- In FOG 1.9 and later, an administrator can turn this on for every deploy, also for multicast. The box then reads **Wait for the firmware update window**: a deploy without it does not wait. See [[management/web/config#Firmware updates before or after every deploy|Firmware updates before every deploy]].
- The host installs the same updates as a Firmware Update task, with the same approval rule (`FOG_FIRMWARE_APPROVAL`, or the stricter firmware policy of its hardware model in FOG 1.8 and later).

What the host does:

1. The host checks in for the deploy. The firmware update window and limit hold it, as they hold a Firmware Update task. See [[management/web/config#Firmware update window and limit|Firmware update window and limit]].
2. FOS installs the approved updates and sends the inventory.
3. If FOS staged a BIOS/UEFI capsule, the host reboots. The firmware installs the capsule during startup. The host must then network boot (PXE) again. It returns to the same Deploy task, and FOS checks the result and sends the inventory again.
4. FOS deploys the image.

A failed or skipped update does not stop the deploy. For example, FOS skips a capsule on a host with BitLocker turned on, then deploys. The **Firmware** tab of the host shows the result. If FOS cannot unmount the EFI system partition after the updates, the deploy stops with an error and writes nothing to the disk.

While a firmware-first deploy runs, it counts toward `FOG_FIRMWARE_MAX_CONCURRENT` for up to 2 hours after each check-in, including while it writes the image.

>[!warning] Known limit
>The host must network boot after a BIOS update. Some BIOS updates reset the boot order, so the host can start from its disk instead. The task then stays in progress until the host network boots again, or until you cancel the task. This option is not yet tested on real Dell, Lenovo or HP hardware.

This option needs FOG 1.7.0 or later (FOGProject/fogproject#2618) and FOS from the Latest release after FOGProject/fos#266. An older FOS ignores the option and deploys with no firmware step.

### Secure Boot dbx Update

>[!info]
>Applies to FOG 1.7 and later, with FOS from the Latest release that knows the `fwdbx` mode. An older FOS stops the task with "Unknown mode" and changes nothing on the host.
>An older FOS does not send the report token, so the server refuses its report posts. The task still runs, but the host's report data stays as it was. Update FOS; the installer pulls the latest FOS release.

This task installs the Secure Boot dbx update on a host. The dbx is the list of revoked boot files in the firmware. It is an advanced task of a host. Start it from the **Advanced** tasks of the host.

The task is separate from Firmware Update, because a dbx update can stop a host from booting. Firmware Update never installs a dbx update.

The task works like Firmware Update. The host downloads the files from the FOG server and needs no internet access. FOS also downloads the shims that FOG serves for Secure Boot PXE boot. The shims are `ipxe-shimx64.efi`, `snponly-shimx64.efi`, `ipxe-shimaa64.efi` and `snponly-shimaa64.efi`. FOS uses them to check what the new dbx revokes.

FOS checks the new dbx before it writes anything. It uses the same trust chain as Firmware Update: the LVFS signature on the metadata, then the SHA-256 of the CAB file. FOS never passes `--force` to fwupd.

FOS refuses the task in these cases. It changes nothing on the host. A refusal is a result, not an error. FOS prints the refusal, scans the host, sends the inventory, and completes the task.

- The host has a BitLocker volume. A dbx change alters what the TPM measures, and BitLocker then asks for its recovery key.
- The new dbx revokes a shim that the FOG server serves. The host could no longer boot FOG with Secure Boot.
- The new dbx revokes a `*.efi` boot program on an EFI system partition of the host. FOS mounts every ESP read-only to check them.
- The new dbx has an entry of a type that FOS does not check. FOS checks SHA256 and X509 entries only.
- FOS cannot read the dbx update, cannot check a boot program, or cannot mount an ESP.

A FOG server with no `MOK.der` serves no Secure Boot chain. FOS then skips the shim check and prints "FOG serves no Secure Boot chain; no shim to check". A server that serves `MOK.der` but not the shims gets the refusal "cannot check FOG's Secure Boot shim; update the FOG server". An older FOG server publishes no shims.

The task prints each refusal as a line that starts with `refused:`. The task also prints `skipped:` when fwupd finds no Secure Boot dbx on the host, and `failed:` when a step fails. See [[kb/troubleshooting/secure-boot-dbx-update-refused|Secure Boot dbx Update Refused]] for every message.

#### Permission

A role grants this task as `tasktype.32`. This permission is separate from `tasktype.30` of Firmware Update. A role with only `tasktype.30` cannot start this task. The task shows under **Advanced** tasks only for a role that has `tasktype.32`. See [[management/web/roles|Roles]].

### Network Discovery

>[!info]
>Applies to FOG 1.7 and later, with FOS Latest. An older FOS does not know this task and stops it with `Unknown mode :: netdiscovery`. Update FOS to Latest.
>An older FOS does not send the report token, so the server refuses its report posts. The task still runs, but the host's report data stays as it was. Update FOS; the installer pulls the latest FOS release.

This task shows which switch and port each network adapter of a host is connected to. It is a separate Basic task for a host or a group. It is in the basic task list of a host and of a group.

The host network-boots FOS. FOS listens for LLDP on each network adapter for at most 65 seconds. FOS then reports what it heard. The task completes after the report.

The task only listens. It sends nothing to the switch. It changes nothing on the host.

The task runs only when you start it. It never runs during a deploy.

The result shows on the **Network Discovery** tab of the host. Each run replaces the previous result. See [[management/web/hosts#Network Discovery tab|Network Discovery tab]].

#### Permission

A role grants this task as `tasktype.31`. See [[management/web/roles|Roles]].

### Test Disk

This task starts the TestDisk tool for each disk. The tool can find lost partitions and repair a partition table. It is a menu, so a person must be at the computer. For which disks it uses, see [[management/web/tasks#Disk Surface Test|Disk Surface Test]].

A FOS from 2026-12-29 or earlier hides this menu, and the task waits without a word. See [[task-waits-for-enter|A Task Waits for Enter Before It Restarts]].

### File Recovery

This task will load an application that can be used to recover lost files from the hard disk. For which disks it uses, see [[management/web/tasks#Disk Surface Test|Disk Surface Test]].

### Virus Scan

>[!warning] Removed in FOG 1.6
>Both virus-scan task types are gone in 1.6, and the upgrade drops the table
>behind them. On 1.6 the scan had no working endpoint to report to, so it
>scanned and discarded every result. See
>[[kb/reference/virus-scan-removed|The virus scan is gone in 1.6]] for
>what the upgrade removes and what to do instead. The description below
>applies to **FOG 1.5**.

This task will update and load ClamAV and scan the partition for viruses. It will either scan and report or scan and quarantine files, it will also report back to the management portal with the results of the scan.

### Hardware Inventory

>[!info]
>Applies to FOG 1.6 and later. An older FOS does not send the report token, so the server refuses its inventory post. The task still runs, but the host's inventory stays as it was. The server still accepts the inventory post of a registration that arrives within 120 seconds of host creation. Update FOS; the installer pulls the latest FOS release.

[Video Tutorial](http://freeghost.sourceforge.net/videotutorials/InventoryUpdate.swf.html)

The hardware inventory task will execute the same task as the fog.reginput client side task. Since the host is already registered, all it will do is update the computers inventory and restart. It is visioned that this task could be run on a regular interval on a group of all computers in your network, or some sub group of computers in your network. Then on the next reboot of those computers an inventory would be performed.

## Which image a deploy used

>[!info] Applies to FOG 1.9 and later

FOG records which copy of the image each deploy used, with its generation
number.

1. Open **Task Management → Task Logs**.
2. Set **Entry Type** to **State changes** or **All**.
3. Find the row of the deploy with the state **Complete**, and read its
   **Message**. Click the row to see the full text.

| Message | Meaning |
|---|---|
| `Current generation 3` | The deploy used the current image. Its generation was 3 when the computer checked in. |
| `Archived generation 0` | The deploy used an archived generation. 0 is a valid number. |
| No message | FOG did not record it. The deploy finished before the update to this version, or it was running during the update. |

FOG records the copy when the computer checks in. The record stays when you
delete the task, or when the archive removes that generation. For a multicast,
each computer gets its own record.

The audit log gets the same fact as a `task.deploy.source` event. See
[[management/web/images#Audit events|Audit events]]. To deploy an older
copy, see
[[management/web/images#Deploy an archived generation|Deploy an archived generation]].

## Fields that show and hide

>[!info] Applies to FOG 1.9 and later

The task form shows only the fields that apply to your choices.

| Field | When it shows |
|---|---|
| **Start Time** | With **Schedule Later**. You must fill it in. |
| **Cron Entry** | With **Schedule Crontab Style**. You must fill in all five fields. |
| **Schedule Later**, **Schedule Crontab Style**, **Shutdown when complete** | While **Debug Task** is off |
| **Update firmware first** | With **Schedule Immediately** |
| **Choose the target disk at the client**, **Image generation**, **Multicast IP family** | With **Schedule Immediately** |

The three fields in the last row also stay on the form when you already made a
choice in them. FOG refuses that choice on a scheduled task, so you see what to
change.

## Scheduling

As of version 0.27 of FOG, select tasks can be scheduled using a static date/time combination or using a cron style repetitive task scheduling. Task scheduling can be performed on either single hosts, or on groups of computers. One thing to note about task scheduling that isn't intuitive is that it **requires an image to be associated with the host, even for non-image based tasks!** The reason for this is because tasks are only run on the master storage node associated with that host, and the only way to tie a storage node to a host is via an image. We did this to prevent multiple storage nodes to try running the same task for a specific host.

### Single Execution Scheduling

Single task execution will run a task at a single date and time, then the task will be discarded. To scheduled a single execution task, you would go to the tasks section of fog, then select the host or group you would like to schedule the task, then select the task you would like to schedule. You will then be presented with the screen show below.

![[Sched.png]]

To schedule a single execution task, click on white text box below "Schedule Single Task Execution?" and a pop up calendar will load and allow you to select your date and time for the task. Click on the date to close the calendar, then start you task.

### Cron Style Task Scheduling

A cron style task runs again and again on a schedule. It stays in the list after it runs. A single execution task does not. To make one, schedule the task as for a single execution task. Then select **Schedule Cron Style Task Execution**, and fill in the five fields:

| Field | Values |
| --- | --- |
| min | Minute, 0 to 59 |
| hour | Hour, 0 to 23 |
| dom | Day of the month, 1 to 31 |
| month | Month, 1 to 12 |
| dow | Day of the week, 0 to 7. Sunday is 0 or 7, Monday is 1, Saturday is 6. |

The fields use the server's time zone, the **FOG_TZ_INFO** setting. They do not use the time zone of the user who made the schedule.

This schedule runs a Capture at 10:00 PM every day:

	0 22 * * *

The minute is **0** and the hour is **22**. The `*` in the last three fields means every day of the month, every month, and every day of the week.

This schedule runs on every second day of the month, the 1st, 3rd, 5th, and so on:

	0 22 */2 * *

This schedule runs on every second day of the month, but only on Monday to Friday:

	0 22 */2 * 1-5

This schedule runs at 1:30 AM on the 1st of every month:

	30 1 1 * *

#### What a field can hold

| Form | Example | Meaning |
| --- | --- | --- |
| A number | `4` | 4 only |
| A list | `4,5,6,7` | each number in the list |
| A range | `4-7` | 4 to 7 |
| Ranges and lists | `4-7,10` | 4 to 7, and 10 |
| A step | `*/5` | every fifth value, from the first value of the field |
| A range with a step | `0-30/10` | 0, 10, 20, and 30 |
| A start with a step | `5/15` | 5, 20, 35, and 50 |
| A wildcard | `*` | every value |

A step counts from the first value of the field. So in the day of the month, `*/2` is the 1st, 3rd, 5th, and so on. In the month, `*/3` is January, April, July, and October.

FOG refuses a schedule that cannot run. Examples are a minute of 99, a range that goes down such as `30-10`, and a date that does not exist such as `0 0 30 2 *` (February 30).

FOG does not support month names, day names, or the `@daily` style of shortcut. Use numbers.

#### The day of the month and the day of the week

These two fields work together, the same as in cron:

- If both fields hold a restricted value, the task runs on a day that matches **either** field. `0 0 1 * 1` runs on the 1st of the month **and** on every Monday.
- If one of the two fields starts with `*`, the task runs on a day that matches **both** fields. `0 22 */2 * 1-5` runs on odd days that are also weekdays.

#### Daylight saving time

On the day the clocks go forward, a time in the skipped hour runs one hour later. For example, a task at 2:30 AM runs at 3:30 AM. Standard cron runs it at 3:00 AM. On the day the clocks go back, a time in the repeated hour runs one time, at its first occurrence. A schedule with `*` in the minute or the hour, such as `*/15 * * * *`, does not run during the second occurrence of that hour. Standard cron runs it then. FOG does not.

#### When a cron task runs

The FOG Task Scheduler service checks the schedules on each pass. The **SCHEDULERSLEEPTIME** setting sets the time between passes. A pass runs each task that was due since the last pass, one time. A task does not run twice in one minute, and a late pass does not skip it.

If a pass is late, the scheduler looks back at most 10 minutes, or two sleep intervals if that is longer. So a scheduler that was blocked does not run old schedules hours late. When the FOG Task Scheduler service starts, it checks only the current minute. A task that was due while the service was stopped does not run.

#### The Next Run column

Tasks > Scheduled Tasks shows a **Next Run** column. For a single execution task, it is the date and time that you selected. For a cron style task, it is the next time that the schedule matches. The page shows the time in your own time zone. The REST API gives the time in UTC, as it does for every other date.

#### Changes from earlier versions

FOG cron schedules now follow the rules of standard cron. Some saved schedules run at different times after the update. The reason is the same for each change: a schedule must mean in FOG what it means in cron. Then a schedule copied from a crontab, or from a cron guide, does what the guide says.

| Schedule | Before | Now | Why |
| --- | --- | --- | --- |
| `*/2` in the day of the month | even days: 2nd, 4th, 6th | odd days: 1st, 3rd, 5th | Cron counts a step from the first value of the field. The day of the month starts at 1. FOG counted from 0. |
| `*/3` in the month | March, June, September, December | January, April, July, October | The month starts at 1, so the same rule applies. |
| `*/2` in the day of the month, with a day of the week such as `1-5` | a day that matches either field | a day that matches both fields | In cron, a field that starts with `*` does not restrict the day by itself. |
| any schedule, on FOG 1.6.0 | the fields were read as UTC | the fields are read in FOG_TZ_INFO | The fields are local times. FOG 1.6.0 read them in the storage time zone, which is UTC. |
| a minute or hour that the scheduler checked late, or twice | the task could be skipped, or run twice | the task runs one time | The scheduler now checks every minute since its last pass. |

To keep the old days for a `*/2` day-of-month schedule, write the even days as a step from 2: `2-30/2`. To keep the old months for `*/3`, write `3-12/3`.

>[!info] FOG 1.6 and later
>The behavior in this section is in FOG 1.6.1 and later. See [[cron-schedule-runs-at-the-wrong-time|Cron Schedule Runs at the Wrong Time]] for the symptoms on earlier versions.

For more information on cron, see [https://en.wikipedia.org/wiki/Cron](https://en.wikipedia.org/wiki/Cron).
