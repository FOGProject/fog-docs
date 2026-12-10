---
title: Dashboard
description: Describes the various sections of the fog homepage/dashboard
context_id: dashboard
aliases:
  - Web UI Dashboard
  - Dashboard
tags:
  - 1_7-changes
  - dashboard
  - management
  - web-management
  - web-ui
---

# Dashboard

## Overview

![[Dashboard.png]]

-   The FOG dashboard is the first page you are presented with after
    login.
-   This page just gives you an overview of what is happening on your
    FOG server.

## Certificate expiry warning

>[!info] Applies to FOG 1.7 and later

The dashboard warns you before the server's HTTPS certificate expires:

| Days left | What the dashboard shows |
|---|---|
| More than 30 | Nothing |
| 30 or fewer | A yellow warning: "The HTTPS certificate expires in N days" |
| 0 or fewer | A red warning: "The HTTPS certificate has expired" |

The dashboard reads the certificate that the server actually serves, and checks it again once an hour. The PXE health check on the **Network** page uses the same value.

A daily job renews a certificate that FOG issued, in its last 30 days. If you see this warning, that job did not run or could not renew the certificate. Run the FOG installer, or run:

```bash
sudo /opt/fog/pki/renewal-helper --zone web
```

A certificate from Let's Encrypt or your own CA is not renewed by FOG. Renew it where it is issued. See [[1.6/kb/reference/pki-zones#leaf-renewal|Leaf renewal]].

## System overview

-   The system overview box is the the top left hand box on this page.

-   The information presented in this box is

    > -   the current user
    > -   the server IP addresses or hostnames for your web server
    > -   the server IP addresses or hostnames for your tftp server
    > -   the server IP addresses or hostnames for your storage server
    > -   This section also gives you the system uptime or how long the
    >     system has been running without restart
    > -   The system load

## System Activity

-   The system activity box is in the top row, the middle box.
- This section shows the unicast queue, or the number of unicast deploys that are currently in progress.
	- The queue size can change and is based on the the Storage Group(s).
        -  Each storage node has a setting **Max Clients** making this the maximum number of hosts that this node can image to.
	        - If there are 2 nodes with a max of 10 each then your maximum queue amount is 20.
                - However, remember the more you increase the **Max Clients** the lower each particular host will be to deploy the image.
-   This means that after 20 hosts are receiving images (at once) the
    21st will wait for one of the hosts in progress to complete before
    starting.
-   The reason this was created was so that you could queue up 100
    machines with different images (all unicast) and still keep the
    system functional.
-   We have heard of this queue being used to re-image an entire
    building of computers ( \~ 1000+ ) overnight.
-   This section updates in real time.
-   It will display all the queued, running, etc\... tasks and updates
    at the same interval as the Bandwidth graph.
-   You can also edit which type of tasks get counted toward the "queue".
      -   This edit can be performed by going to
        **FOGConfiguration** ![[Config.png]] → **FOG Settings** → **General Settings** → **FOG_USED_TASKS**.
        -   The text field is numeric values (so you'll need to know which task id's are which type.
        -   This text field is a CSV setup. If you type (1,2,3,4,5) it will display all tasks of Deploy, Capture, Debug, Memtest, and Testdisk as queued/active depending on their current state.
        -   The exception to this rule, is Task Type ID 8 (multicast) in
            which case it takes the Jobs, not each individual host task,
            as a queued slot.
        -   A multicast job takes one slot, on the master node of the
            job's storage group. The master sends the multicast, so the
            other nodes in the group keep their slots for unicast tasks.
            Before FOG 1.7.0, every node counted every multicast job,
            and counted each host in the job again.

## Disk Information

-   The disk information box is the top, right hand section of the
    dashboard page.
-   This is a semi-realtime display of the storage remaining on the
    storage server.
-   There is also a drop-down box that can be changed to your storage
    nodes to monitor their Disk Information.
-   If you get an error in this box, please see \[\[Dashboard Error:
    Permission denied\...\]\] #page doesn't exist in rst yet

## Imaging Over the Last

-   This graph shows how many machines were imaged each day.
-   Click **30 Days**, **60 Days**, **90 Days**, **6 Months** or **1 Year** to change the window.

>[!info] Applies to FOG 1.7.0 and later
>Each day is a stacked bar, with one color for each job type:
>-   **Deploy**: a unicast deploy, including the debug and "no snapins" deploys.
>-   **Capture**: a capture, including a debug capture.
>-   **Multicast**: a host's part of a multicast session.
>-   **Other**: any other type, or a run whose type FOG cannot tell.
>
>The bar height is the total for that day. A **Computers Imaged** line also shows the daily total, as the graph did before 1.7.0. Point at a day to see the total and the count for each type.
>
>Click a type or **Computers Imaged** in the legend to hide it from the graph, and click it again to show it. The graph keeps your choice when it refreshes.
>
>A run recorded before 1.7.0 counts as **Other** when its task is gone and its recorded type name matches no current task type. Deleting a host deletes its tasks.
>
>Some older multicast runs recorded no image, so the graph did not count them. The update to schema 514 gives each such run the image of its multicast session, when that session still exists. After the update, the graph counts those runs, so the totals for past days can go up.

## Bandwidth

-   This graph shows the transmit or receive rate of each storage node interface, live.
-   Click a node in the legend to hide its line, and click it again to show it.
-   From FOG 1.7.0, the graph keeps your choice when it refreshes. Before 1.7.0, the line came back on the next refresh.

## Agent Versions

From FOG 1.7.0, the **Agent Versions** card is on **Hosts** → **Overview**, not on the dashboard. See [[1.6/management/web/hosts#Hosts Overview|Hosts Overview]].

## Menu Bar

![[MenuBar.png]]

This menu appears at the top of every page on Fog's web UI. The icons
are, from left to right:

Menu Logo | Name | Description
---       | --                   | ---
![[dashboard-ico.png]] | **Home/Dashboard** | This is the home screen of the FOG management portal.
 ![[users-ico.png]] | **[User Management](users.md)** |  Individual administrators of the FOG resources.
![[hosts-ico.png]] | **[hosts](hosts.md)** |  This section houses the hosts, which are the pcs to be imaged or to extract images from.
![[groups.ico.png]] | **[[1.6/management/web/groups\| Group Management]]** | This section houses groups, which are similar PCs that need tasks done en-masse. On FOG 1.6 a group also **owns** the snapins and printers it hands to its members.
![[images-ico.png]] | **[[1.6/management/web/images\| Image Management]]** | This section allows you to manage the image files stored on the FOG server.
![[Storage-ico.png]] | **[storage-node](storage-node.md)** | This section allows you to add/remove storage nodes from the FOG system.
![[snapin-ico.png]] | **[Snapin Management](snapins.md)** | This section provides ways to automate various post-imaging tasks such as silently installing programs
![[printer-ico.png]] | **[printers](printers.md)** | This section allows for management of printers, allowing you create printer objects that can later be assigned to hosts or groups.
![[service-ico.png]] | **[Service Management](service.md)** | This section allows you to control how the *client* service functions.
![[tasks-ico.png]] | **[Task Management](tasks.md)** | This section allow you to perform imaging tasks such as acquiring or deploying images.
![[reports-ico.png]] | **[Report Management](reports.md)** | Reports let you pull information from the FOG database either as HTML, pdf, or csv.
![[Config.png]] | **[Fog Configuration](config.md)** | The section has the rest of the settings that don't fit anywhere else like the kernel updater, client service updater, iPXE edits, MAC address list, Log viewer
![[plugins-ico.png]] | **[Plugin Management](plugins.md)** | Plugins add more functionality to FOG. Must be enabled in *Fog Configuration*
![[logout-ico.png]] | **Logout** | Click this to log off/out of the Fog web UI
