---
title: Dashboard
description: Describes the various sections of the fog homepage/dashboard
context_id: dashboard
aliases:
  - Web UI Dashboard
  - Dashboard
tags:
  - 1_7-changes
  - 1_8-changes
  - 1_9-changes
  - dashboard
  - management
  - web-management
  - web-ui
---

# Dashboard

## Overview

![[Dashboard-1.6.png]]

-   The FOG dashboard is the first page you are presented with after
    login.
-   This page just gives you an overview of what is happening on your
    FOG server.

## Changes from FOG 1.5

>[!info] Applies to FOG 1.6 and later

FOG 1.6 has a new web UI, so the dashboard looks different. It shows the same five cards, in the same places:

| Card | Position | Same data as FOG 1.5 |
|---|---|---|
| System Overview | top row, left | yes, without the user name |
| Storage Group Activity | top row, middle | yes |
| Storage Node Disk Usage | top row, right | yes |
| Imaging Over the last | middle row | yes, plus more time ranges |
| Bandwidth | bottom row | yes |

From FOG 1.9, the [[#Needs attention]] card is in the top left, in place of **System Overview**.

What changed:

-   The main navigation is a menu on the left side. The icon bar at the top of FOG 1.5 is gone. Click ☰ at the top to collapse the menu.
-   The name of the signed-in user is at the top of the left menu, not in **System Overview**.
-   The group and node selectors are in the top right corner of their cards.
-   **Imaging Over the last** has **60 Days**, **90 Days**, **6 Months** and **1 Year** next to **30 Days**.
-   **Bandwidth** has a **Real Time** switch and a **5 Minutes** range.

FOG 1.6 has no setting that brings back the FOG 1.5 layout. The FOG 1.5 dashboard looked like this:

![[Dashboard.png]]

## Notices

A notice is a warning about a problem on the FOG server. Notices show above every page, not only on the dashboard.

FOG shows the most serious notice. The others wait behind the **N more** button, where N is how many are waiting. A red notice is more serious than a yellow one.

A name in a notice, such as a storage group or an image, is a link to its page.

### The notices and who sees them

| Notice | Color | Shows when | Who sees it |
|---|---|---|---|
| "1 plugin needs a database update", or "N plugins need a database update" | yellow | An installed plugin waits for a database update. **Open Plugins** goes to the Plugins page. | A user who may apply a plugin update |
| "Host login records are kept forever" | yellow | `FOG_USERTRACKING_RETENTION_DAYS` is 0 and FOG holds login records. **Choose a window** opens that setting. | A user with the `audit.manage` permission |
| "Stored secret key missing or wrong" | red | `stored.key` is missing, or is from another server, and FOG holds encrypted values. See [[stored-key-missing\|Stored secret key missing or wrong]]. | Every signed-in user |
| "The HTTPS certificate expires in N days", or "The HTTPS certificate has expired" | yellow, or red when expired | See [[#Certificate expiry warning]]. | Every signed-in user |
| "1 image has no newest copy in a storage pool", or "N images have no newest copy in a storage pool" | yellow | FOG 1.9 and later: an image has waited 4 hours or more for an extra storage pool of another storage node. **Open the image** goes to the image that has waited longest. See [[management/web/images#A storage pool that waits for the newest copy\|A storage pool that waits for the newest copy]]. | A user with the `image.view` permission, for the images, storage groups and storage nodes that the user may see |
| With one group, a title that does not name the group. With more, "N storage groups have more than one master node" | yellow | A storage group has two or more enabled master nodes. With more than one group, the notice names up to five, and **Open Storage Groups** goes to the list. See [[kb/troubleshooting/storage-group-two-master-nodes\|A Storage Group Has More Than One Master Node]]. | A user with the `storagegroup.view` permission, for the storage groups that the user may see |

A plugin can also add notices of its own.

FOG checks the notices when the browser loads a page, and each time you open the dashboard. On other pages, FOG can use a result that is up to 5 minutes old. So a problem that you solved can still show there for that long. A link to another page does not refresh the notices. Open the dashboard to check again. The certificate is the exception: see [[#Certificate expiry warning]]. The 5 minutes do not apply to the notice about an image with no newest copy, or to the notice about two master nodes.

### Hide a notice

1.  Click the close button of the notice. A menu opens.
2.  Click **Hide for a week** or **Hide permanently**.

The notice goes away after FOG saves your choice. If FOG cannot save it, the notice stays and FOG shows an error. Your choice does not change what other users see. See [[management/web/users#Hidden notices|Hidden notices]].

### When a hidden notice shows again

-   After a week, if you chose **Hide for a week** and the problem is still there.
-   For FOG's own notices, when you solved the problem and it came back. FOG must see that it was solved while you use the web UI, so open the dashboard after you fix a problem.
-   For the plugin update notice, when the list of plugins that wait for an update, or their versions, changes.
-   For the certificate notice, when a certificate that was near its end expires, or when the server serves a certificate with a different end date that is also expired or near its end.
-   For the notice about an image with no newest copy, when the images and storage nodes that have waited 4 hours or more change.
-   For the notice about two master nodes, when the set of storage groups with two or more master nodes changes. A new name for a group does not count.
-   For a notice that a plugin added, when the plugin says that the notice changed.

You can also show a hidden notice again yourself. See [[management/web/users#Saved for you|Saved for you]].

## Certificate expiry warning

>[!info] Applies to FOG 1.7 and later

FOG warns you before the server's HTTPS certificate expires:

| Days left | What FOG shows |
|---|---|
| More than 30 | Nothing |
| 30 or fewer | A yellow warning: "The HTTPS certificate expires in N days" |
| 0 or fewer | A red warning: "The HTTPS certificate has expired" |

FOG reads the certificate that the server actually serves, and reads it again once an hour, even when you open the dashboard. The PXE health check on the **Network** page uses the same value. FOG shows no notice when it cannot read the certificate, or when the server does not answer on HTTPS.

A daily job renews a certificate that FOG issued, in its last 30 days. If you see this warning, that job did not run or could not renew the certificate. Run the FOG installer, or run:

```bash
sudo /opt/fog/pki/renewal-helper --zone web
```

A certificate from Let's Encrypt or your own CA is not renewed by FOG. Renew it where it is issued. See [[kb/reference/pki-zones#leaf-renewal|Leaf renewal]].

## Needs attention

>[!info] Applies to FOG 1.9 and later

The **Needs attention** card is the top left card on this page. It replaces the **System Overview** card. It shows one line for each kind of problem that exists now. Each line has a count and is a link to the page that shows the problem.

A line shows only when its count is more than 0, and only to a user who has its permission. The counts include only what that user may see. The lines are always in the order of this table.

| Line | Counts | Permission | The link opens |
|---|---|---|---|
| "1 task failed in the last 24 hours", or "N tasks failed in the last 24 hours" | Tasks that failed in the last 24 hours and were not done again | `task.view` | The Recent tab of **Tasks**, with **Failed** and **All Types** selected |
| "1 storage node does not answer", or "N storage nodes do not answer" | Enabled storage nodes that do not answer | `storagenode.view` | The page of the node when the count is 1, else the list of storage nodes |
| "1 computer has a failing or hot disk", or "N computers have a failing or hot disk" | Hosts that are not pending, with a failing or hot disk in their latest disk health report | `host.view` | The [[management/web/reports#The Disk Health list\|Disk Health report]] |
| "1 image has a copy that failed its check or cannot be read", or "N images have a copy that failed its check or cannot be read" | Images with such a copy on an enabled storage node | `image.view` | The [[management/web/reports#The Image Integrity list\|Image Integrity report]] |
| "1 pending host", or "N pending hosts" | Pending hosts | `host.view` | The list of pending hosts |
| "1 pending MAC", or "N pending MACs" | Pending MAC addresses | `host.view` | The list of pending MAC addresses |
| "1 pending agent", or "N pending agents" | Agents that wait for approval | `host.view` | The list of pending agents |

When there is no line to show and every check gave an answer, the card shows "Nothing needs attention". This covers only the checks that your permissions allow.

### When a failed task or a damaged copy counts

-   A failed task no longer counts when the same host has a newer complete task of the same type. For a failed deploy, a newer complete deploy of any deploy type counts too. A failed task with no host counts for the full 24 hours.
-   A copy that failed its check counts only when the check was of the current generation of the image. A failed check of an older generation does not count. A copy that cannot be read counts.

### Which storage nodes do not answer

An enabled storage node counts as not answering when neither its web port nor SSH answers. This includes a NAS, or other [[management/web/storage-node#External storage (no FOG software)|external storage]]. A node that is not enabled is not checked.

### Refresh times

-   The storage node line refreshes every five minutes. The other lines refresh every minute.
-   A browser tab that is hidden does not ask for new counts. When you show it again, it asks at once if a refresh was due.

### Some checks gave no answer

The card shows "Some checks gave no answer." when FOG does not know the whole answer. For example, a count cannot be read, a request to the server fails, or FOG cannot read your permissions. It also shows when the check of the storage nodes takes too long: after 10 seconds, FOG starts no more node checks, so some nodes are not checked.

Do not read the card as all clear while this text shows. A problem can be missing from the card, a count of storage nodes can be too low, and a line can be from an earlier check.

### Fields that plugins add

A plugin can add fields to this card through `DASHBOARD_SYSTEM_FIELDS`. They show below the lines.

## System overview

In FOG 1.8 and earlier, the **System Overview** card is the top left card on this page. From FOG 1.9, the [[#Needs attention]] card replaces it.

The information presented in this card is:

-   **Web Server**: the IP address or hostname of your web server
-   **Load Average**: the system load
-   **System Uptime**: how long the system has been running without restart

## Storage Group Activity

-   The **Storage Group Activity** card is in the top row, the middle card.
-   Select the storage group in the top right corner of the card.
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

## Storage Node Disk Usage

-   The **Storage Node Disk Usage** card is the top right card of the
    dashboard page.
-   This is a semi-realtime display of the storage remaining on the
    storage server.
-   Select a storage node in the top right corner of the card to
    monitor its disk usage.
-   Click the chart to open the server information of that node. It shows the
    same as the node's [[management/web/storage-node#Information tab|Information tab]].

## Active Tasks

>[!info] Applies to FOG 1.8 and later

The **Active tasks** card sits above the **Imaging Over the Last** graph. It shows
the tasks that are queued, checked in or in progress, with the host, the task
type, the status and the progress.

-   The card shows at most 10 tasks. When more are active, it says how many
    more are not shown.
-   **View all tasks** opens **Tasks** → **Active Tasks**. Scheduled tasks,
    multicast sessions and cancel actions are on that page.
-   The card refreshes every 5 seconds.
-   The card shows only to a user who may view tasks (the `task.view`
    permission). For other users it is not on the dashboard.

### Deployment progress warnings

>[!info] Applies to FOG 1.10 and later, with a FOS build that supports Task Health

The card shows **No progress for …** below the progress bar when a confirmed
deployment transfer has made no progress for 600 seconds. When reports also
stop, it adds **No report since …**. The warning clears on refresh after
progress resumes. See [[management/web/tasks#A deployment that stops making progress|Task progress warnings]]
for how FOG assesses the transfer.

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

From FOG 1.7.0, the **Agent Versions** card is on **Hosts** → **Overview**, not on the dashboard. See [[management/web/hosts#Hosts Overview|Hosts Overview]].

## Side menu

>[!info] Applies to FOG 1.9 and later

The menu on the left has sections, such as **Inventory** and **Imaging**. A
section holds areas and pages, and an area such as **Hosts** holds pages of its
own. Each level starts further to the right than the one above it.

- **A section:** click its heading to open or close it. FOG remembers the closed
  sections for each user.
- **An area:** click its name to open it and show its first page, usually the
  Overview. Click the arrow beside the name to only open or close it.
- **An area with no page of its own,** such as **Logging** or **Reports:** the
  whole row is one button that opens and closes it.

The section that holds the current page is open after the page loads, also when
you closed it. A section that you closed closes again when you leave its pages.

To open a page in a new tab or window, hold Ctrl, Cmd or Shift when you click
it.

To open all sections again, reset **Closed sections** in
[[management/web/users#Saved for you|Saved for you]].

## Menu Bar

On FOG 1.6 and later, the menu on the left side of every page replaces this menu bar. The links in the table below are the same.

>[!info] Applies to FOG 1.8 and later
>The left menu groups its entries under headings. Every page keeps its address; only its place in the menu changes.
>
>| Heading | Entries |
>| --- | --- |
>| (none) | Dashboard |
>| **Inventory** | Hosts, Groups, Tasks, Registration Profiles |
>| **Imaging** | Images, Post-download Scripts, FOS Secrets, iPXE Menu |
>| **Infrastructure** | Storage Groups, Storage Nodes, Storage Sync, Remote FOG Servers, Network |
>| **Agent** | Client Settings, Modules, Bundles, Software, Snapins, Printers, FOG Client |
>| **Reports** | Reports, Firmware, Logging |
>| **Administration** | FOG Configuration, Users, User Groups, Roles, Sites, Plugins |
>| **Plugins** | menu entries that a plugin adds |
>| **Plugin Options** | the options pages of the installed plugins |
>| **Resources** | API Documentation, Donate, News, Forums, Documentation |
>
>From FOG 1.9, **Client Settings** and **Modules** are one entry,
>[[management/web/service#Agent/Client Settings|Agent/Client Settings]].
>
>A heading shows only when you may open at least one entry under it. Before FOG 1.9, no heading collapses. Users, User Groups and Roles were under a **User Administration** entry before 1.8.

![[MenuBar.png]]

On FOG 1.5, this menu appears at the top of every page on Fog's web UI. The icons
are, from left to right:

Menu Logo | Name | Description
---       | --                   | ---
![[dashboard-ico.png]] | **Home/Dashboard** | This is the home screen of the FOG management portal.
 ![[users-ico.png]] | **[User Management](users.md)** |  Individual administrators of the FOG resources.
![[hosts-ico.png]] | **[hosts](hosts.md)** |  This section houses the hosts, which are the pcs to be imaged or to extract images from.
![[groups.ico.png]] | **[[management/web/groups\| Group Management]]** | This section houses groups, which are similar PCs that need tasks done en-masse. On FOG 1.6 a group also **owns** the snapins and printers it hands to its members.
![[images-ico.png]] | **[[management/web/images\| Image Management]]** | This section allows you to manage the image files stored on the FOG server.
![[Storage-ico.png]] | **[storage-node](storage-node.md)** | This section allows you to add/remove storage nodes from the FOG system.
![[snapin-ico.png]] | **[Snapin Management](snapins.md)** | This section provides ways to automate various post-imaging tasks such as silently installing programs
![[printer-ico.png]] | **[printers](printers.md)** | This section allows for management of printers, allowing you create printer objects that can later be assigned to hosts or groups.
![[service-ico.png]] | **[Service Management](service.md)** | This section allows you to control how the *client* service functions.
![[tasks-ico.png]] | **[Task Management](tasks.md)** | This section allow you to perform imaging tasks such as acquiring or deploying images.
![[reports-ico.png]] | **[Report Management](reports.md)** | Reports let you pull information from the FOG database either as HTML, pdf, or csv.
![[Config.png]] | **[Fog Configuration](config.md)** | The section has the rest of the settings that don't fit anywhere else like the kernel updater, client service updater, iPXE edits, MAC address list, Log viewer
![[plugins-ico.png]] | **[Plugin Management](plugins.md)** | Plugins add more functionality to FOG. Must be enabled in *Fog Configuration*
![[logout-ico.png]] | **Logout** | Click this to log off/out of the Fog web UI
