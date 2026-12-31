---
title: Snapin Management
aliases:
    - Snapin Management
description: index page for snapins
context_id: snapins
tags:
    - 1_7-changes
    - 1_9-changes
    - in-progress
    - management
    - web-management
    - web-ui
    - snapins
---

# Snapin Management

## Overview

-   The FOG Service has the ability to install snapins to the clients. Snapins can be anything from whole applications like Microsoft Office to registry keys or desktop icons. Snapins can even be used to uninstall applications or remove unwanted files. For the end use's point of view, they will not even noticed that a snapin is being installed until it is complete. At this point a message will notify them that a new application has been installed on their computer. Snapins can be in MSI (0.17) or EXE formats, and can be created with any snapin creation tool like InstallRite or already packaged MSI files (0.17). You can also push commands to the computer that include .vbs scripts / .cmd (commands) and .bat (batch scripts).

-   Snapin return codes are specified by the program that's being installed.

  

## Creating a Snapin / Overview

FOG doesn't provide a tool to create snapins, but instead allows you to push files and execute them on the remote computers. It is highly recommended that you push the actual installer to the computer instead of using a program such as InstallRite.

If you have never silently installed software to a computer, or created an answer file for a program please look at the website Appdeploy [Link](http://www.appdeploy.com/articles/) This website has an trove of information on how to push software to a computer remotely.

### Creating a Snapin for larger applications with SFX Maker

Some larger applications such as Microsoft Office and Adobe Products (Acrobat / Creative Suite) require multiple files to install properly. If you have an application that is not a single .exe please use SFX Maker. This tool is free for non commercial use, and most programs fall under the GPL. [SFX Maker's Website](http://www.isoft-online.com/)

For instructions on how to use this software please see the youtube videos below.

[Office 2003 Install](http://www.youtube.com/watch?v=ZSMJLnRjn94) [Office 2007 Install](http://www.youtube.com/watch?v=Qzc1Q9NW_cE)

SFX Maker takes an entire folder and encapsulates it or "folds" it into a single .exe which then "unfolds" to its original state and launches a file or command.

### Creating a Snapin with InstallRite

If for some reason you do wish to use Installrite please be aware it comes with issues and limitations (not compatible on all windows operating systems / can cause issues with the computer it is pushed to). Below is an example of how to build a package with that software

In this example we will use Epsilon Squared's InstallRite which can be downloaded from [http://www.epsilonsquared.com/installrite.htm](http://www.epsilonsquared.com/installrite.htm). This application will package up your snapin as an exe file which will be uploaded to the FOG server.

1.  To run InstallRite navigate to c:\program files\Epsilon Squared\InstallRite\InstallRite.exe
2.  Click on "Install new software and create an InstallKit"
3.  On the Configure screen, click Next.
4.  On the Snapshot screen click next to create a new system snapshot.
5.  On the next screen,click the browse button to select the application you wish to install, then click next.
6.  When installation is complete InstallRite will come into focus, click the next button. InstallRite will scan your system again.
7.  Enter a name for your snapin.
8.  Click "Build Install Kit"
9.  Select "Quiet Installation Mode", Never reboot, even if needed, and "Never prompt the user and only overwrite older files"
10.  Click OK and it will build your snapin.

## Preparing the FOG Server

The FOG installer sets PHP and the web server to accept uploads up to 3000 MiB. The
New Snapin page shows the limit of your server below the file field.

If that limit is lower than your file, or an upload is refused, see
[[upload-refused-php-limit|Upload Refused by the PHP Limit]].

## Uploading the Snapin

[Video Tutorial](http://freeghost.sourceforge.net/videotutorials/CreateSnapin.swf.html)

1.  In the FOG Management Portal click on the Snapin Icon (Puzzle Pieces).
2.  In FOG 1.9 and later, open the snapin list and click **Add**. In earlier
    versions, on the left-hand menu click on the New Snapin Button.
3.  Enter a Snapin Name and Description.
4.  Browse to the snapin file you wish to upload.
5.  If you want the computer to restart after the snapin is installed click on the "Reboot after install"
6.  Click "Add"

>[!info] Applies to FOG 1.7.2 and later
>FOG refuses an upload when another snapin already uses a file of the same name in
>the same place. The same place is the same storage group, or a group with a node at
>the same address and snapin path. The page shows an error, and the other snapin's
>file stays unchanged. Rename the file and upload it again. The check covers every
>snapin, including snapins on sites you cannot see. The REST route
>`POST /snapin/createwithfile` answers `409` in the same case. Before 1.7.2, the
>upload replaced the other snapin's file.

>[!info] Applies to FOG 1.9 and later
>FOG also refuses an upload over a file that a snapin in Recently Deleted needs. See
>[[kb/troubleshooting/capture-refused-deleted-image-folder#A snapin upload is refused (FOG 1.9)|A snapin upload is refused]].

  

As of version 0.17, fog supports using typical msi files as snapin files.

If the snapin file is a msi file you must perform these additional steps:

1.  Set **Snapin Run With:** to the path of msiexec.exe (ie: c:\windows\system32\msiexec.exe)
2.  Set **Snapin Run With Arguments:** to **/i**
3.  Set **Snapin Arguments:** to **/qn**

If the snapin file is a .vb script you must perform these additional steps:

1.  Set **Snapin Run With:** to the path of cscript.exe (ie: c:\windows\system32\cscript.exe)

  

**Documentation on list of support snapin's and command line arguments** 
<!-- (http://www.fogproject.org/wiki/index.php?title=Supported_Snapin%27s_and_Command_Line_Switches)]  -->
There are MANY more supported applications that can be installed via command line arguments. You might have better luck installing them directly via .EXE / .MSI / or scripting them via .VBS . For more info on this consult the forums --[Ssx4life](https://wiki.fogproject.org/wiki/index.php?title=User:Ssx4life&action=edit&redlink=1 "User:Ssx4life (page does not exist)") 09:04, 8 October 2009 (MST)

## Snapin Types: Normal vs Snapin Pack

When you create a snapin, the **Snapin Type** field offers two choices:

-   **Normal** runs a single uploaded file (an installer, script, or command).
-   **Snapin Pack** unzips an uploaded archive on the client, then runs a file from *inside* it. Use this when your install needs more than one file (for example a setup executable plus its configuration or MST files).

For a Snapin Pack, use the `[FOG_SNAPIN_PATH]` token in the argument fields to point at the folder where the archive is unzipped on the client. FOG replaces that token with the real extraction path at run time, so your command can reference the unpacked files regardless of where they land.

The optional **Template** drop-down on the create form is a convenience only: pick a type (MSI, PowerShell, etc.) to pre-fill the command fields with a sensible starting point, then edit them as needed. It does not change what is stored — only what the fields are seeded with.

>[!info] FOG 1.6: Chocolatey templates
>1.6 adds two [Chocolatey](https://chocolatey.org/) entries to the template
>lists — one for each snapin type — so you can hand package installs to
>Chocolatey instead of packaging installers yourself. They need a little
>setting up to be useful, so they have their own page:
>[[chocolatey-snapins|Install software with Chocolatey snapins]].

>[!tip] Keep a snapin package in desired state
>A snapin runs once. To keep a custom package present, with a detection rule
>and a revision, use a Software entry with the Snapin backend. See
>[Snapin (a custom package)](https://docs.fogproject.org/en/latest/management/web/software/#snapin-a-custom-package).

## Return Codes

>[!info] Applies to FOG 1.7 and later
>The **Return Codes** table and the `reboot_rerun` class apply to FOG 1.7 and
>later. The **Max reboot re-runs** field needs schema 493 or later. The
>`reboot_rerun` class needs a FOG 1.6 server with schema 492 or
>later, and fog-agent 0.1.38 or later.

Each snapin has a **Return Codes** table. The table tells FOG what each exit
code of the snapin means. Write one `code=class` pair on each line. A code can
be negative.

| Class | Meaning |
|---|---|
| `success` | The snapin finished. |
| `reboot` | The snapin installed. The computer must reboot to finish. |
| `reboot_rerun` | Reboot the computer, then run this snapin again. |
| `retry` | Try the snapin again at the next check-in. |
| `failed` | The snapin failed. |

An empty table uses these defaults:

```
0=success
1707=success
3010=reboot
1641=reboot
1618=retry
```

A non-zero code that is not in the table is `failed`.

### Installers that reboot mid-install

Some installers need more than one reboot. They exit with their own code that
means "not finished, reboot needed". Examples are Siemens TIA Portal (11641
`NotCompleteReboot` and 13010 `NotCompleteRebootRequired`) and NI Package
Manager (-125071, a system reboot is needed to complete the transaction).

Map these codes to `reboot_rerun`:

```
0=success
3010=reboot
11641=reboot_rerun
13010=reboot_rerun
```

When the snapin exits with a `reboot_rerun` code, this happens:

- The server puts the snapin task back in the queue.
- The agent reboots the computer. The reboot is forced. A signed-in user gets
  the usual warning first.
- The agent skips the rest of the snapin queue for that check-in.
- After the reboot, the agent runs the same snapin task again.

The agent does not run any snapin on that computer until the reboot happens.
If someone cancels the reboot, the snapins wait for the next reboot. They also
start again if you cancel the snapin task.

The **Max reboot re-runs** field on the snapin sets how many times one task can
run again this way. The default is 5. The range is 1 to 20. Some installers
need more reboots: TIA Portal can need up to 8. The `reboot_rerun` answer after
the limit marks the task failed. The task details say "Reboot and run again
limit (5) reached.", with the snapin's own limit in the brackets. The snapin task keeps the exit code of the last run. The agent
result audit log keeps the exit code of every run.

Follow these rules when you write the snapin:

- Pass the installer's exit code through as the exit code of the script.
- Stop the installer from rebooting by itself. FOG does the reboot. The agent
  must report the result first.
- Do not tick **Reboot after install** for this snapin. The agent already
  reboots.
- Set **Max reboot re-runs** to the most reboots the installer can need.
- Make the snapin safe to run again. It starts from the beginning each time.
  The installer must resume its own stages.

On Linux and macOS, the exit status keeps only the low 8 bits (0 to 255). Map
a code that the program can return.

The `reboot_rerun` class is for snapins only. The return-code table of a
[Software](https://docs.fogproject.org/en/latest/management/web/software/) entry ignores it.

An older agent does not know the class. It runs the task again at its next
check-in and does not reboot. It does this until the snapin's limit fails the
task. The legacy FOG Client also does not reboot for this class.

If a snapin that reboots in the middle of an install does not run again, see
[the FOG Agent troubleshooting page](https://docs.fogproject.org/en/latest/kb/troubleshooting/fog-agent-troubleshooting/).

## Linking the Snapin to Hosts

In order for a snapin to be deployed it must be linked with a host. To do this perform the following:

1.  In the FOG Management Portal, click on the Hosts Icon.
2.  Search for and select a host and click on the edit button.
3.  Scroll down to the snapin section.
4.  Select the snapin you just created from the drop-down box and click the "Add Snapin" button.

On a host that runs the FOG Agent with [Software Management](https://docs.fogproject.org/en/latest/management/web/software/), the
agent runs the host's software before its snapins. A software entry marked
**Stop snapins if this fails** holds the snapins until that entry installs.
**Abort snapin sequence on failure**, on the snapin task, stops the rest of
the queue after one snapin fails. A snapin marked **Run before software**
runs before the host's software instead of after. See
[Software runs before snapins](https://docs.fogproject.org/en/latest/management/web/software/#software-runs-before-snapins) and
[Snapins that must run before software](https://docs.fogproject.org/en/latest/management/web/software/#snapins-that-must-run-before-software).

On such a host, the snapins also wait while a rename or domain join waits for
its restart. On a PC where a user stays logged in, no snapin runs until that
restart. See
[Software waits for a rename or a domain join](https://docs.fogproject.org/en/latest/management/web/software/#software-waits-for-a-rename-or-a-domain-join).

On a dual-boot host with the FOG Agent in each OS, the snapin's **Run on**
field picks the OS that runs it: Any, Windows, Linux or macOS. A snapin set
to an OS with no agent on the host stays queued and never runs. See
[The FOG Agent: Snapins](https://docs.fogproject.org/en/latest/management/web/fog-agent/#snapins).

## Choose the primary storage group

>[!info] Applies to FOG 1.9 and later

On the snapin's **Storage Groups** tab, the **Primary** column of the table marks
the primary group. If no group is set as primary, FOG uses the lowest
associated group. To choose another one:

1. Tick one associated group that is not the primary group.
2. Click **Make primary**.
3. Read the question, then click **Make primary** again.

>[!warning]
>FOG copies this snapin from the new primary group to the other groups and
>replaces their file. Make sure that the new primary group has the right file
>before you confirm.

The checkbox of the primary group is locked while another group is associated.
Make another group primary first, or use **Remove selected**.

A request that names a group that is not associated is refused with
`This storage group is not associated. Nothing was changed.`

## Snapins Overview

>[!info]
>Applies to FOG 1.7.0 and later.

**Snapins** → **Overview** is a summary page for one snapin at a time. Use it
to see where a snapin is assigned and how its recent runs went.

-   The left list shows the snapins, with the number of hosts assigned to
    each. Type in the search box to filter the list by name. The list shows up
    to 200 snapins at a time.
-   Click a snapin to show its summary on the right. The summary refreshes
    every 10 seconds.

The page needs the same permission as **List All Snapins**.

When site scoping is on, the page counts only hosts in your sites. This
applies to the host count, the runs and the recent runs.

The summary shows:

| Item | What it shows |
|---|---|
| Hosts Assigned | The hosts this snapin is assigned to. |
| Last Run | When a host last completed this snapin. `None in the last year` means no run in the last 366 days. |
| Failure Rate, Last 30 Days | The share of the completed runs in the last 30 days that failed. `No runs` means none completed. |
| Snapin Runs, Last 30 Days | The completed runs on each day, by result: Success and Failed. Hover over a bar to see the date, the total for that day, and the count for each result. |
| Storage | Each storage group that serves the snapin, with its master node. |
| Recent Runs | The last 10 completed runs: the host, the time, the return code and the result. |

A run's result comes from its return code. A return code of 0 is Success. Any
other return code is Failed. The task state is not used: a run that finished
under a job canceled later still counts by its return code. See
[[#Return Codes|Return Codes]] for the codes an installer returns.

FOG does not record the size of a snapin on each storage node, so the Storage
card shows no size.

### Turn Enabled and Replicate on or off

>[!info]
>Applies to FOG 1.9 and later.

You can change **Enabled** and **Replicate** without the edit page. You need
the edit permission for snapins (`snapin.edit`). Without it, you do not see the
buttons.

**For several snapins:**

1. Open **Snapins** → **List All Snapins** and select the snapins.
2. Press **Enable**, **Disable**, **Replicate on** or **Replicate off** below
   the list. The buttons are off while no snapin is selected.
   **Disable** is in the menu of **Enable**, and **Replicate off** is in the menu
   of **Replicate on**. Click the arrow of the button to open its menu.

The **Enabled** column, and the **Replicate** column after it, show the result.
The message lists the snapins that changed and the ones that needed no change.
If FOG cannot change one of the snapins, the message names it and gives the
reason. The other snapins are still changed.

**For one snapin:** open **Snapins** → **Overview**. The **Storage** card
shows both settings, each with one button that changes it.

**Disable** and **Replicate off** ask first. After either one, no new copy to
the storage nodes starts. A copy that runs now can continue to its end. The
files on the storage nodes stay.

The FOG Agent does not use a disabled snapin as the install or uninstall snapin
of a managed software package. Software that is already installed stays.

### Clickable counts

>[!info]
>Applies to FOG 1.8.x and later.

On **Snapins** → **Overview**, the **Hosts Assigned** tile is a button. Click
it to open a small dialog that lists the hosts the tile counts, sorted by name.
Each name links to the edit page of the host. The list is read-only and
scrolls. Close the dialog to stay on the page.

A count of 0 is not a button. The tile is a button only when you hold the view
permission for hosts (`host.view`). When site scoping is on, the list shows
only the hosts in your sites.

The next time you image the computer the FOG Service will attempt to install that snapin. If you have problems, please see the fog log file located at c:\fog.log on the client PC.