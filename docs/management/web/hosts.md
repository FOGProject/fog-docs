---
title: Host Management
aliases:
    - Host Management
    - 1.6/management/web/hosts
    - hosts-versions
description: index page for hosts
context_id: hosts
tags:
    - 1_7-changes
    - 1_9-changes
    - in-progress
    - management
    - hosts
---

# Host Management

## Hosts

[Video Overview of
Hosts](http://freeghost.sourceforge.net/videotutorials/hostinfo.html)

-   A host in FOG is typically a computer, but it can be any network
    device.
-   Hosts are used to identify a computer on the network and are used to
    manage the device.

## Hosts Overview

>[!info] Applies to FOG 1.7.0 and later

**Hosts** → **Overview** is the first item in the **Hosts** menu. It shows the state of the whole fleet on one page, and it refreshes every 30 seconds while it is open.

-   **Tiles**: **Hosts**, **Online**, **Offline**, **Disk issues**, **Pending Approval**, **Active Tasks** and **Agents Enrolled**. Click the **Hosts**, **Pending Approval** or **Active Tasks** number to open that list. Click the **Disk issues** number to open the **Disk Health** report.
-   **Offline Hosts**: up to 25 offline hosts, most recently seen first. A line below the table gives the number of offline hosts that are not listed. Click **Refresh** on the card to update it now.
-   **Agent Versions**: every host with an enrolled agent, one row each, with its version and update state. The headline gives how many agents run the target version, for example "4 of 6 agents on 0.1.40". Click a host name to open that host. Click a version to open the host list filtered to it. Click **refused** or **cannot** to open the hosts in that update state. Search, sort, and page the table like any host list. The table loads when you open the page and does not update every 30 seconds. Click **Refresh** on the card to reload the table and the headline.

**Disk issues** counts the hosts whose latest disk health report has a failing or hot disk. See [[disk-health-check#Where the result shows|Where the result shows]] and [[management/web/reports|Report Management]].

Online and offline come from the `FOGPingHosts` service, as the **Ping Status** column does (see [[#Host Status]]). A host that the service has not tested yet counts in **Hosts** only. When *FOG\_HOST\_LOOKUP* is off, **Online** and **Offline** show "—".

The page needs the same permission as **List All Hosts**. A user limited to some sites sees the numbers for the hosts in those sites only.

### Clickable counts

>[!info]
>Applies to FOG 1.8.x and later.

The **Online**, **Offline** and **Agents Enrolled** tiles are buttons. Click one to open a small dialog that lists the hosts the tile counts, sorted by name. Each name links to the edit page of the host. The list is read-only and scrolls. Close the dialog to stay on the page.

A count of 0 is not a button. A count is a button only when you hold the view permission for hosts (`host.view`). When site scoping is on, the list shows only the hosts in your sites. The **Hosts**, **Disk issues**, **Pending Approval** and **Active Tasks** tiles keep their links to the full pages.

## Hardware model and asset tag columns

*FOG 1.9 and later.* Open **Hosts** → **List All Hosts** and use
**Column Visibility** to show **Hardware Model**, **Other Tag #1**, or
**Other Tag #2**. All three are hidden by default. FOG saves your column
choices for the next time you open the list. The tag headings follow the
labels set in **FOG Configuration** → **FOG Settings**.

Use the main search box with the columns visible to find a complete or partial
asset number or model name. Click a heading to sort, use **Column search** to
search one field, or use **Filter** to combine conditions across fields.
These controls search all hosts you can view across all pages. A host without
an assigned model or inventory stays in the list with empty cells.

A hidden column does not count in the main search box. A **Filter** rule, a
column search or a sort on a hidden column still works, so a saved filter gives
the same hosts when the column is off.

### The same columns on other lists

These lists have the same three columns under **Column Visibility**, and they
are hidden by default:

- **Pending Hosts**
- **Active Tasks**, **Scheduled Tasks** and **Recent Tasks**. A scheduled task
  of a group has empty cells, because it is not for one host.
- the **Hosts** tab of a group, an image, a snapin, a software item, a printer,
  a module and a site
- the host lists on the **Overview** pages of hosts, groups, snapins and
  software
- the login, imaging and snapin history of a group
- the **Software Status** list and the task **Logs**

A history entry whose host was deleted stays in the list with empty cells.

The **Host devices** table on the **Firmware** page always shows the hardware
model, and it has the two tag columns.

You need the view permission for hosts (`host.view`) to see, search or sort
these columns on a list outside the host pages. Without it, the list opens
without the columns. Three Overview lists are then also limited: 200 hosts of a
software item, 10 runs of a snapin and 5 recent tasks of a group.

On **Export Hosts**, **CSV (All)** downloads every row matching the filters on
that export page. The `hardwareModelID` field contains the model name.
The `otherTag1` and `otherTag2` fields contain the inventory tag values
as plain text. You can import the file again. **Import Hosts** accepts the two
tag columns, but it does not write the tag values to the hosts.

>[!info] Applies to FOG 1.9 and later
>When your role may both export and import hosts, the **Hosts** menu has one
>**Import & Export** entry. It opens one page with the export part at the top
>and the import part below it.

## Adding a new host

[[management/web/storage-node#Adding a Storage Node|Adding a Storage Node]]

### Method 1: Adding a new host via Full registration

-   This is the preferred method, and maybe the easiest method for getting a host into the FOG database, but it requires you to visit the host.

    -   When at the client computer, during the boot up process when
        you see the PXE/iPXE boot menu select **Perform Full Host
        Registration and Inventory**. In FOG 1.8.1.30 and later, select
        **Registration → Full Registration** instead.
    -   During this phase you will be prompted for information about
        the host like hostname, operation system, image, groups,
        Product Key, and other information.
    -   **FOG 1.9 and later:** registration asks for a location when a
        [[management/web/network#Sites with no network|site with no network]]
        exists. The choice sets **Site scope** on the host. Registration does
        not ask for an OU.
    -   If you enter a valid operating system and image id, you will
        be asked to Image Now.
    -   If desired, you can set the task and it will deploy the
        image on the next network boot.
    -   **FOG 1.6.1 and later:** the deploy starts in the same FOS boot,
        with no reboot. This needs the 1.6.1 FOS release, and the host and
        image must use the running kernel, init, and kernel arguments.
        If FOS wrote a Secure Boot key, the host reboots as before.

-   After the requested information is entered, FOG will pull a quick
    hardware inventory the client.

-   This method of registration will register the mac address(primary
    wired only), serial number(if available in BIOS), Make/Model, and
    other Hardware information with the FOG server.

-   For more information on these commands please see: [[management/fos/using-fog-boot-menu#Perform Full Registration and Inventory|Perform Full Registration and Inventory]]

### Method 2: Adding a new host via Quick Registration

-   Quick registration is very much like the Full host registration,
    with the exception that it will not prompt you for any input, nor
    give you the option to image the computer directly from the
    registration screen. When the host is added to the FOG server, it
    will be named with the hosts primary mac address. This method is
    great for adding a lab of 30 computers to FOG quickly and easily.
-   In FOG 1.8.1.30 and later, the menu entry is **Registration → Quick Registration**.
-   This feature is disabled by default, to enable this feature:

1.  Go to **FOG Configuration**

2.  Select **FOG Settings**

3.  Find section **FOG Quick Registration**

4.  Tick ON **FOG_QUICKREG_AUTOPOP** to &#10004;

5.  Set **FOG_QUICKREG_IMG_ID** to the image ID you would like to use
    for all newly created hosts.

6.  **FOG_QUICKREG_OS_ID** will be auto populated when "Save Changes"
    is selected. (OS is now associated within the image so no need to
    select an OS)

7.  Change **FOG_QUICKREG_SYS_NAME** to what you would like to name you new machines, where `*` will be replaced by a number.

    -   If you would like to zero pad numbers you can use
        **LAB300-**\*\* which would result with **LAB300-03** or
        **LAB300-09**.

8.  Set **FOG_QUICKREG_SYS_NUMBER** to the first number you would like to use.

    -   After each registration the computer will automatically
        image and the **FOG_QUICKREG_SYS_NUMBER** will incremented
        by 1.

-   To give each lab its own mask, counter, image and groups, use
    [[management/web/registration-profiles|Quick Registration Profiles]].

### Method 3: Manually Adding

[Add Host Video
Tutorial](http://freeghost.sourceforge.net/videotutorials/addimghost.html)

-   Adding a new host can be done in the hosts section of FOG.
-   In FOG 1.9 and later, open the host list and click **Add**. In earlier
    versions, click on the "Add New Host" button on the left hand menu.
-   At least a hostname and a MAC address must be entered in order to
    add the host to the FOG database.

------------------------------------------------------------------------

#### __Required__{ .red } Fields

A host consists of the following __Required__{ .red } Fields:

##### Hostname

> A string used for the Windows Hostname of client, this must be less
> than 15 characters long.

##### MAC address

> This field is used in for for a unique identifier for the host. The
> string must be separated by `:` (colon), in the format of
> `00:11:22:33:44:55`.

> [!NOTE]
> The MAC Address has a description field. It can be whatever you want it to be.
> You can set it on the host's **MAC Addresses** tab (see [[#Describing a MAC address|Describing a MAC address]]), or with the API.
> For example you could use the [FOGApi powershell module](https://github.com/darksidemilk/FogApi) to set the mac descriptions to the make/model of the adapter like so

```
$fogHost = Get-FogHost
$fogHostMacs = Get-FogHostMacs -hostid $foghost.id;
$fogHostMacs | ForEach-Object {
    $fogmac = $_;
    $netAdapter = Get-NetAdapter -IncludeHidden | Where-Object macaddress -eq $fogmac.mac.replace(":","-");
    if ($Null -ne $netAdapter) {
        $fogMac.description = "$($netAdapter.name) - $($netAdapter.InterfaceDescription)"
        Update-FogObject -type object -coreObject macaddressassociation -jsonData ($fogMac | convertto-json) -IDofObject $fogmac.id -vb
    }
}
```

This does a POST to `{fogurl}/fog/macaddressassociation/{macID}/edit` with a json formatted like the following for each mac address on a windows machine that already exists in FOG.

```
{
  "id": 6355,
  "hostID": 1847,
  "mac": "f4:a4:75:ab:93:d4",
  "description": "Wi-Fi - Intel(R) Wi-Fi 6E AX210 160MHz",
  "pending": "0",
  "primary": "0",
  "clientIgnore": "0",
  "imageIgnore": "0"
}
```

------------------------------------------------------------------------

#### Optional Fields

Hosts can also include, but are not required:

##### Description

> Information for your own reference.

##### Image Association

> This field is a drop down box that will allow you select an image
> object created in the **Images** section.

##### Operating System

> Drop down box that allow you to select the primary type of operating
> system running on this host.

##### Kernel

> This is only used if you want to overwrite the default kernel used for
> FOG. Needs to be specified as fog/kernel/mybzImage

##### Kernel Arguments

> This allows you to add additional kernel arguments for booting the
> host (ie: vga=6, or irqpoll).
>
> Two arguments change which disk FOG images when **Primary Disk** is
> empty and the image is a single-disk type:
>
> - `largesize=1` picks the largest disk by capacity.
> - `smallsize=1` picks the smallest disk by capacity.
>
> Without either, FOG takes the first disk the kernel enumerates. USB and
> removable devices are only considered when no internal disk is present,
> so a USB stick or a USB device that exposes its driver files as a small
> disk is never chosen over an internal drive.
>
> To apply either argument to many hosts, add it to every host at once in
> **FOG Configuration → FOG Settings → General Settings → FOG_KERNEL_ARGS**,
> or tick the hosts on the Hosts list and use **Mass edit** (**Edit** in FOG 1.9 and later). For a whole
> group, use **Mass edit** on the group's **Host Associations** tab. A group
> does not keep kernel arguments for later members in 1.6.

##### Primary Disk

> This option allows you to force a device to use during imaging if fog
> fails to detect the correct device node.
>
> The value can be a device path such as `/dev/nvme0n1`, or, because
> device paths can change between boots, the disk's serial number, WWN,
> filesystem UUID, or exact size in bytes. Naming a USB or removable
> device here works: the automatic rules above only apply when this field
> is empty.
>
> To pick the disk at the computer for one deploy, without changing this
> field, see [[management/web/tasks#Choose the target disk at the client|Choose the target disk at the client]].

##### Site scope

*FOG 1.9 and later.* This pins the new host to a site. **None: use the host
address** lets the address choose the site. See
[[management/web/network#Pin a host to a site scope|Pin a host to a site scope]].

------------------------------------------------------------------------

#### Hardware model and Other Tags

*FOG 1.9 and later.* The form also has **Other Tag #1**, **Other Tag #2** and
**Hardware model**. They are the same fields as on the **Inventory** tab of the
host edit page, and you need the `host.create` permission to see them. Leave
them empty and the host is created as before.

A model that you choose here is a manual choice: the rules never change it. To
let the rules choose, leave **Automatic**. See
[[management/web/hardware-models#How a host gets a model|How a host gets a model]].

>[!note]
>This page also allows for configuration of Active Directory integration,
>but this topic will be covered later.


**When all settings are added, click on the "Add" button.**

### Method 4: Importing Host Information

-   When getting started with FOG, you need to enter the host
    information for the devices on your network. We understand this can
    be a long difficult process, so in order to make this process easier
    we created a page that allows you to import most of the host
    information from a CSV file.

>[!note]
>The CSV format changed significantly in FOG 1.6 (headered **or**
>positional columns, an `associations` column for groups/snapins/printers,
>and name-resolved foreign keys). See [[kb/reference/csv_import_export|CSV Import / Export]]
>for the full, current column layout and format rules — the safest workflow
>is **Export → edit → Import**, so you always start from a file FOG already
>considers valid.
>
>On FOG 1.5, the CSV format is strictly positional with no header row and no
>`associations` column — see the
>[1.5 version](https://docs.fogproject.org/en/1.5/management/web/hosts/) of this page for that layout.

#### Importing the File

1.  After the file is prepared and saved, you will need to log into the
    FOG Management Portal.
2.  Then click on the Hosts icon .
3.  On the left-hand menu, click on **Import Hosts**. In FOG 1.9 and later, a
    user who may also export clicks **Import & Export**, and uses the import
    part below the export part.
4.  Browse for your file, then click "**Upload CSV**".

#### Create CSV From Network Scan

Per a community user in the forums. You can also use powershell to scan
the network and create a csv. See [Creating a csv host import from a
network
scan](https://forums.fogproject.org/topic/9560/creating-a-csv-host-import-from-a-network-scan?_=1602530061175)

``` {.powershell emphasize-lines="3,12"}
# examples, just gotta put subnets minus the final .x in a string array
# Could also be params if this was a function
$subnets = @("192.168.1", "192.168.2", "10.2.114", "192.168.0");
$subnets | ForEach-Object { # loop through each subnet
    for ($i=0; $i -lt 255; $i++) { # loop through 0 to 255 of the subnet
        $hn = nslookup "$_.$i"; # run nslookup on the current ip in the loop
        if ($hn[3] -ne $null -AND $hn[3] -ne "") { # does the ip have a dns entry
            $hostN = $hn[3].Replace("Name:","").Trim(); # parse the nslookup output into a fqdn host name
            $mac = getMac /S $hostN; # does the hostname have a mac addr. Can also add /U and /P for user and password if not running from a administrative account
            if ($mac -ne $null) { # was there a mac for the host?
                $macAddr = $mac[3].Split(' ')[0]; # use the first found mac address and parse it
                "$hostN,$macAddr" | Out-File C:\hosts.csv -Append -Encoding UTF8; # add the hostname,macaddress to the csv
            }
        }
    }
}
```

### Set the hardware model of many hosts

*FOG 1.9 and later.* Tick the hosts on the Hosts list and click **Set hardware
model**, below the rows. Choose **Automatic**, **None** or a model. A model or
**None** is a manual choice, so the rules never change it. You need the
`host.edit` permission, and every selected host must be in your sites. One host
outside your sites refuses the whole request. See
[[management/web/hardware-models#Set the model of many hosts|Set the model of many hosts]].

## Managing Hosts

### Quick tasks on the host list

>[!info] Applies to FOG 1.9 and later

Select hosts in the list. **Deploy** below the list starts that task on the
selected hosts with one click. **Capture**, **Multi-Cast** and **Queue Task** are in
its menu: click the arrow. Each action stays off until the selection fits it:

| Selected hosts | Actions on |
|----------------|------------|
| One | Deploy, Capture |
| Two or more | Deploy, Multi-Cast |

**Multi-Cast** opens the **Queue Task** form, because one session needs one
image. An action shows only for a user who may task hosts and may start that
task type. Use **Queue Task** for a task that needs options, for example to
[[management/web/images#Deploy an archived generation|deploy an archived generation]].

### Recover a deleted host

>[!info] Applies to FOG 1.9 and later
>Open **Administration → Recently Deleted** to recover a deleted host.

1. Set **Object type** to **Host**.
2. Select the host and click **Restore selected**.
3. Read any restore notes, then open the host to verify its configuration.

The host keeps its original ID, saved MAC addresses, and available
associations. FOG reports assignments it skips when the other object has
been removed or is outside your sites. If the saved host ID, name, or a MAC
address is already in use, the restore stops and the archived entry stays
available.

FOG leaves deployment and snapin tasks, executable schedules, and host
credentials out of recovery. Reconfigure credentials and schedule any
needed jobs after reviewing the restored host. FOG does not restore
agent-reported data, such as software and hardware facts, because the agent
sends it again.

Viewing entries requires `host.view`. **Restore** requires `host.create` and
**Delete permanently** requires `host.delete`. Your current site access
applies to the archived host. FOG records these actions in the audit log.
The shared retention window also applies to hosts. See
[[management/web/config#Recently Deleted|Recently Deleted]].

### General

-   Once hosts have been added to the FOG database you can modify or
    delete them. Finding a host which you wish to edit can be done in
    two ways, the first is by listing all the hosts that exist. This is
    done by clicking on the "List All Hosts" button. The second way to
    locate a host is to use the search function. To search for hosts
    click on the "New Search" button, if you would like to search for
    all hosts you can enter a "\*" or "%". The search function will
    search in the host's name, description, IP and MAC address.
-   Once a host is located, it can be edited by clicking on the edit
    button or on the Host Name itself. Clicking on the edit button will
    display all the properties that were shown during host creation with
    the addition of snapin, printers, active directory, service
    settings, hardware, and login information.
-   A host can also grant a bundle: a named list of software, snapins and
    printers. Use **Associations** → **Bundles** on the host. See
    [[bundles|Bundles]].
-   The **General** tab has a **Site scope** choice in FOG 1.8 and later.
    It pins the host to the site of a network scope, whatever its address.
    See [[management/web/network#Pin a host to a site scope|Pin a host to a site scope]].
-   The **Inventory** tab has a **Hardware model** choice in FOG 1.8 and
    later. See [[management/web/hardware-models|Hardware Models]].
-   The entire host object can be removed from the FOG system by
    clicking on the delete option at the bottom of the Host Menu.

### Last imaging rate

>[!info]
>Applies to FOG 1.7.0 and later.

The **General** tab of a host shows **Last imaging rate** under **Last
Deployed**. It is the speed of the host's last finished deploy, the link
speed of its network card, and the date. For example:

```
13.11 GB/min, link 1000 Mb/s, 2026-12-04 14:37
```

The rate is the image data that the host wrote to its disk each minute, after
decompression. A slow rate on a fast link points at the disk or the storage
node. A slow rate on a 100 Mb/s link points at the network.

- **Multicast.** A rate from a multicast deploy reads
  `3.20 GB/min (multicast: shared by every host in the session)`. All hosts in
  a multicast session write at the speed of the slowest host. So this rate
  describes the session, not only this host.
- **Link speed unknown.** The line reads `link speed unknown` when FOS did
  not report a speed. An older FOS does not report one. Update FOS to **Latest** with **Kernel
  Update** to get it. A virtual network card often reports no speed.
- **No line.** A host shows no line until it finishes a deploy on a FOG version
  that records the rate. A capture or a wipe does not record a rate.

FOG keeps the 20 newest rates for each host. A later version will use them to
suggest multicast groups.

### Multiple MAC Address Support

-   When FOG first registers your HOST computer it uses the first
    connected Ethernet cable and defaults it to the Primary MAC Address.
    Once the FOG Client is installed and reporting data back to the FOG
    server it may register other additional MAC addresses, such as
    wireless and other wired connections. Also, an additional MAC can
    also be added directly under the Host definition.

-   These new MAC Addresses will need to be approved before FOG will take advantage of them.

    1.  **Host Management** → **\[Selected Host\]** → *Additional MAC*
    2.  **Fog Configuration** → **MAC Address List** → *Approve Pending Addresses*

>[!note] A MAC is not the only way FOG can recognise a machine
>FOG 1.6 can also identify a booting host by what its firmware reports - the
>system UUID, serials and chassis asset tag - which covers shared USB NICs,
>docking stations and replaced network cards. It is a second opinion, not a
>replacement, and it changes nothing until you turn it up. See
>[[host-identity|Host Identity]].

-   **Fog Configuration** → **MAC Address List** At this location
    you can also *"Update Current Listings"* giving updated
    information on the MAC Addresses and their manufactures, listing it
    under the Host.

#### The buttons on the MAC Addresses tab

The buttons are below the table of the host's **MAC Addresses** tab:

-   On the left, the red **Delete selected**, then the gray **Mark selected image
    ignore**. Its arrow opens a menu with the other mark actions, such as
    **Unmark selected image ignore**.
-   On the right, **Add New MAC Address**.

![[card-buttons-host-mac.png|The MAC Addresses tab of a host, with the menu of Mark selected image ignore open]]

#### Describing a MAC address

Each MAC address on a host has an optional description, such as
`Dock NIC` or `Wi-Fi - Intel AX210`. The host's **MAC Addresses** tab
shows it in the **Description** column.

-   To set it when you add a MAC address, fill in **Description** in the
    **Add New MAC Address** dialog.
-   To change it later, click the pencil icon in the row's
    **Description** cell. The **Edit MAC Address** dialog shows the MAC
    address read-only. Enter the new description, then click **Update**.
    To remove the description, clear the field and click **Update**.

The description is a label for people. FOG does not use it to find or
boot a host.

#### Moving a MAC address to another host

Use this when a network adapter moves between machines, for example a
USB NIC or a dock. FOG finds a booting machine by its MAC address, so the
machine with this adapter then boots as the new host.

1.  On the host that has the MAC address now, open the **MAC Addresses**
    tab.
2.  Click the pencil icon in the row's **Description** cell.
3.  In **Host**, type part of the new host's name, then select the host.
    The list shows only the hosts you can see.
4.  Click **Update**. The row leaves this host's list.

The MAC address arrives on the new host as an additional MAC address.
The new host keeps its own primary MAC address.

You cannot move a host's primary MAC address. FOG shows "Cannot move the
primary MAC address. Make another MAC address primary first." Select a
different MAC address as **Primary** on that host, then move the address.

You cannot move a MAC address while either host has an active task, of
any type, queued or in progress. A move changes which host the machine
boots as, so a queued task on the new host could run on this machine.
FOG shows "Cannot move the MAC address while *host* has an active task.
Cancel or finish the task first." A scheduled task is not an active task
until it starts, so it does not block a move.

### Replacing a host's hardware

>[!info] Applies to FOG 1.9 and later

When a computer gets new hardware, keep the host. Do not delete it and
register it again. PXE boot the new computer and choose **Registration**, then
**Replace Existing Host**. The host keeps its ID, name, image, groups, snapins,
printers, Active Directory settings, site and history. Only the MAC addresses
and the hardware data change.

The account that signs in needs `host.edit` on a host in its sites. FOG refuses
a host with an active task. See
[[management/fos/using-fog-boot-menu#Replace Existing Host|Replace Existing Host]]
for the steps, what FOG resets, and the refusals.

### Host Status

The **Ping Status** column on the host list shows whether the `FOGPingHosts`
service could reach the machine the last time it ran.

>[!warning] It is not an ICMP ping
>The check opens a **TCP connection to a single port** — port 445 by default —
>and reports whether it succeeded. A host that answers `ping` at the command
>line but does not listen on that port is reported unreachable, and that is
>working as designed. Linux hosts, Windows hosts with file and printer sharing
>off, and anything behind a host firewall are all affected.
>
>The port and the timeout are settings in 1.6: **FOG Configuration** →
>**FOG Settings** → **Ping Host Settings**. See
>[[kb/reference/ping-hosts-service|The Ping Hosts Service]] for how to choose them.

-   Hosts are looked up by **name**, so you need an internal DNS server tied in
    with your DHCP server, so that when a DHCP address is handed out the DNS
    server is notified of the new IP. Confirm the FOG server can resolve a host
    with:

        getent hosts somehostname

-   If that fails, the check cannot succeed whatever port you pick, and the
    host will always show as unreachable. If the name only resolves as a FQDN:

        #Replace fogproject.org with your domain suffix
        getent hosts somehostname.fogproject.org

-   then add your domain to the DNS **Search domains:** setting on your server.

-   If names resolve and a host still shows unreachable, check its
    **Last Client Check-In** below. If that is current, the machine is fine and
    only the port test is failing — usually a host firewall, or a host that
    genuinely does not run a service on that port.

>[!note] `FOG_HOST_LOOKUP` is not a performance setting
>Older documentation advised unticking **FOG Configuration** → **FOG Settings**
>→ **General Settings** → *FOG\_HOST\_LOOKUP* on fleets of 250+ hosts, on the
>grounds that the host list pinged each row as it loaded. It does not — the
>column renders a value the service already recorded, so the page costs the
>same either way. In 1.6 the setting controls whether the Ping Status column is
>**shown** at all.

### When was this host last seen?

Every host records two timestamps, shown on its **General** tab and as columns
on the host list. Both read **Never** until the event has happened at least
once, and neither can be edited — they are facts the server records, not
settings.

| Field on the host | Column on the list | What it proves |
|---|---|---|
| **Last Successful Ping** | Last Ping | the machine answered, at that time — it was powered on, on the network and routable from the server |
| **Last Client Check-In** | Last Check-In | the FOG client was installed, running, and able to reach the server, at that time |

"Answered" covers three ways of answering, and Last Successful Ping advances
for all of them:

- it replied to a real **ICMP echo request** — since 1.6 that is tried first;
- something answered on the TCP port FOG falls back to;
- it **refused** that connection. A host that is up with nothing listening
  still sends a TCP reset, and only a live machine can do that. Those show as
  **Up, port closed**.

Last Successful Ping records *how* the host answered, so it reads
`2026-08-23 01:14:52 (ICMP)` or `(TCP)`. A ping that gets no answer at all
leaves the field alone, so a host that has been off for a month is still
distinguishable from one that stopped answering ten minutes ago.

The pair is more useful than either half, because the interesting cases are
where the two disagree:

| Last Ping | Last Check-In | What it usually means |
|---|---|---|
| recent | recent | healthy |
| recent | old or Never | the machine is up but **the FOG client is broken, stopped, or was never installed** |
| old or Never | recent | the client is fine; the host is silently dropping both the echo request and the connection rather than refusing them — a host firewall. Not a fault, but the ping cannot see this machine |
| old | old | the machine has genuinely been off since the later of the two |

The second row is the one worth acting on. Full detail, including how to pick a
port for a mixed fleet: [[kb/reference/ping-hosts-service|The Ping Hosts Service]].

### Secure Boot state

The **General** tab shows **Secure Boot (reported)**: the state the machine
last reported, and when. The host list has a **Secure Boot** column for the
same value.

| Shown | What the machine reported |
|---|---|
| Secure Boot ON | UEFI, User Mode, Secure Boot enforcing |
| Secure Boot OFF | UEFI, User Mode, Secure Boot off |
| Setup Mode (unattended enrollment) | UEFI with no platform key, so FOG can write the keys with nobody at the console |
| UEFI, state unreadable | UEFI, but the firmware variables could not be read |
| Legacy BIOS (no Secure Boot) | a BIOS or CSM boot |
| Never reported | nothing has reported a state for this host yet |

Four things report the state:

- **iPXE, on every PXE boot.** With iPXE v2.0.0-fog.12 or later, which the
  FOG installer installs, the boot menu request carries the firmware's
  `SecureBoot` and `SetupMode` values. So a host that only PXE-boots to the
  menu still reports its state.
- **FOS, on every run.** In FOG 1.8.1.239 and later, with FOS from Latest,
  FOS sends it when a task checks in, and with the inventory post of a Full
  or Quick Registration. So a host with no operating system and no FOG agent
  reports its state the first time it registers or runs any task.
- **The FOG agent**, on its regular poll. See
  [[management/web/fog-agent|FOG Agent]].
- **The Enroll Secure Boot task**, when it finishes.

An older FOS sends no state, so the field keeps its last value.

A report changes only this field and its time. It never changes the
**Secure Boot Enrolled** fields, which record what FOG enrolled and how.

>[!warning] Advisory only
>The machine reports its own state, and FOG does not verify it. FOG uses it
>to filter hosts and to choose enrollment targets, never for a security
>decision.

### Disk Health tab

>[!info]
>Applies to FOG 1.7 and later, with FOS Latest.
>An older FOS does not send the report token, so the server refuses its report posts. The task still runs, but the host's report data stays as it was. Update FOS; the installer pulls the latest FOS release.

The **Disk Health** tab of a host lists the SMART health of its disks. It has one row for each disk for each run. A run is a deploy, a capture, or a Disk Diagnostics task.

| Column | What it shows |
|---|---|
| Date | When FOG recorded the row. |
| Disk | The device that FOS checked. |
| Model | The model of the drive. |
| Serial | The serial number of the drive. |
| Result | Passed, Passed (hot), Failing, or Unknown. |
| Temp (°C) | The temperature of the drive. |
| Wear (%) | The wear of the drive. For NVMe, this is the percentage used, and it can exceed 100. For ATA, it is the endurance indicator, when the drive has one. |
| Media errors | The count of media errors. |
| Reallocated | The count of reallocated sectors. |
| Pending | The count of pending sectors. |
| Power-on hours | The hours that the drive has been on. |
| Self-test | Passed, Failed, Aborted, Unsupported, Timed out, or Not run. The cell is empty for a deploy or a capture. |
| Source | Deploy, Capture, or Diagnostics. |

An empty cell means the drive did not report that value.

Behind Intel RST, Intel VMD, or a RAID controller, FOS often cannot read SMART. The Result is then Unknown, and the detail columns are empty.

FOG records a row only for a registered host with an active task. An unregistered (quick) deploy records nothing. The setting **FOG_DISKHEALTH_RETENTION_DAYS** in **Logging Settings** sets how many days FOG keeps the rows. The default is 0, which keeps them forever.

To start a check without an image task, use the Disk Diagnostics task. See [[management/web/tasks#Disk Diagnostics|Task Management]]. For what each Result and Self-test value means, see [[disk-health-check|Disk Health Check Before Deploy]].

### Performance tab

The **Performance** tab of a host is under the **History** menu. It is read only. It has one row for each run of the Performance Test task, newest first. The columns are Date, Disk, Disk MB/s, Network MB/s, Decompress MB/s, Ratio, Format, Limited by, Kernel and Init. A rate of `not measured` means that FOS skipped the stage. **Limited by** names the slowest stage. In FOG 1.9 and later, the link **Compare with this model** opens the [[management/web/reports#The Performance Report|Performance Report]] for the model of the host. See [[slow-imaging-performance|Slow Imaging — How to Measure Where the Time Goes]].

### Firmware tab

>[!info]
>Applies to FOG 1.7 and later, with FOS Latest.
>An older FOS does not send the report token, so the server refuses its report posts. The task still runs, but the host's report data stays as it was. Update FOS; the installer pulls the latest FOS release.

The **Firmware** tab of a host lists the firmware that FOS found on the host. It is under the **History** menu on the host edit page. It has one row for each device that has firmware.

| Column | What it shows |
|---|---|
| Device | The name of the device. |
| Vendor | The vendor of the device. |
| Version | The firmware version of the device. |
| Plugin | The fwupd plugin that handles the device. |
| Updatable | Whether fwupd can update the device. |
| GUIDs | The fwupd GUIDs of the device. |
| Last seen | When FOG last stored the row. |

In FOG 1.9 and later, a line above the table shows the vendor, the version and the date of the BIOS from the hardware inventory of the host. Compare the version with the website of the manufacturer. When the line says `none yet`, run a Hardware Inventory task.

Each run of the Firmware Inventory task or the Firmware Update task replaces the previous list. After an update, the list shows the new versions. A host that FOG never scanned shows: "No firmware inventory yet. Run the Firmware Inventory task. It needs FOS from Latest."

An older FOS sends no credential, so the server refuses its firmware inventory post, and the host's Firmware tab stops updating until FOS is updated.

The releases that the hosts offer are listed on the **Firmware** page of the main menu, where an administrator can approve or exclude them. See [[management/web/tasks#Firmware Update|Task Management]].

To scan a host, use the Firmware Inventory task. See [[management/web/tasks#Firmware Inventory|Task Management]]. To install the updates that fwupd offers, use the Firmware Update task. See [[management/web/tasks#Firmware Update|Task Management]].

### Network Discovery tab

>[!info]
>Applies to FOG 1.7 and later, with FOS Latest. An older FOS does not know the Network Discovery task and stops it with `Unknown mode :: netdiscovery`. Update FOS to Latest.
>An older FOS does not send the report token, so the server refuses its report posts. The task still runs, but the host's report data stays as it was. Update FOS; the installer pulls the latest FOS release.

The **Network Discovery** tab of a host shows which switch and port each network adapter of the host is connected to. It is next to the **Firmware** tab on the host edit page. It has one row for each adapter and switch it heard.

| Column | What it shows |
|---|---|
| Interface | The name of the network adapter, for example `eth0`. |
| MAC | The MAC address of the adapter. |
| Link speed | The speed of the link, for example `1000 Mbps`. |
| Duplex | The duplex mode of the link. |
| Switch | The name the switch reports for itself. The chassis ID when the switch reports no name. **Unknown switch** when the switch sent LLDP with no name and no chassis ID. |
| Chassis ID | The chassis ID the switch reports. |
| Port | The port ID the switch reports. |
| Port description | The port description the switch reports. |
| VLAN | The PVID, then the VLAN list in brackets, for example `30 (30,40)`. |
| Management IP | The management IP address the switch reports. |
| Last seen | When FOG stored the row. |

Each run of the Network Discovery task replaces the previous result. A host that FOG never scanned shows: "No network discovery yet. Run the Network Discovery task."

From FOG 1.7.0, the tab also keeps a **Connection history** of each switch and port where FOG found the adapters. See [[management/web/network#Connection history|Connection history]]. To see every host by switch and port, use [[management/web/network#Network Topology|Network → Network Topology]].

**No LLDP heard** in the Switch column means the adapter had a link but the switch sent no LLDP. LLDP is off on the switch, or the switch is an unmanaged switch.

The network reports this data. FOG shows it and does not trust it. Do not use it to decide access.

To scan a host, use the Network Discovery task. See [[management/web/tasks#Network Discovery|Task Management]].

### Editing many hosts at once

Tick the hosts you want on the Hosts list and click **Mass edit** (**Edit** in FOG
1.9 and later). The form
opens as *Edit selected hosts*. To edit every host in a group, open the group
and use **Mass edit** on its **Host Associations** tab instead. It opens the
same form over the group's current members, so you do not have to filter and
select them here. See
[[management/web/groups#Settings that are no longer on the group page|Group Management]].

This is where the settings that used to be pushed from a group page now live —
image, kernel, kernel arguments, primary disk, init, product key, BIOS and EFI
exit type, printer management level, Active Directory, hostname enforcement,
screen resolution and auto-logout.

The form is split into tabs the same way a single host's own page is —
**General**, **Active Directory** and **FOG Client**, plus a **Plugins** tab
when a plugin has added a field — so a setting is in the same place here as it
is on the host you would otherwise open. The tabs are only a layout: every
field is submitted whichever tab is on top, so you never have to visit a tab
to "confirm" the fields you left alone.

**Host Printer Management Level** is the one field whose tab may surprise you.
On a host's own page it sits on *Printer Associations*, and there is no such
tab here — you cannot assign printers in bulk, because printers are granted by
a group rather than copied onto hosts. What is left is the setting that decides
how hard the FOG client works on printers at each check-in, so it is on **FOG
Client** alongside screen resolution and auto-logout.

Every field carries its own action, and the default is always to do nothing:

| Action | What it does |
|---|---|
| **No change** | Leave every selected host's value alone |
| **Set on all** | Write the value you type to every selected host |
| **Clear on all** | Empty the field on every selected host |

Fields that are only on or off — joining the domain, hostname enforcement —
offer *No change* and *Set on all*, with a yes/no value beside them. *Set on
all* with *No* turns the setting off.

>[!note] Plugins can add fields here
>In FOG 1.8 and earlier, the settings of the **Location** and **OU** plugins
>appear in this form alongside the built-in ones. Both used to have their own
>group tab that rewrote the value on every member; they use this form now, so
>*No change* works for them exactly as it does for everything else.

In FOG 1.9 and later, the **General** tab of the form has **Site scope**. **Set
on all** pins the selected hosts to one site. **Clear on all** removes the pin,
so the address of each host chooses its site. See
[[management/web/network#Pin a host to a site scope|Pin a host to a site scope]].

In FOG 1.9 and later, you can change a value only after you select **Set on
all** for that field. This includes the file pickers of the kernel and the init.

Two things follow from the action being separate from the value:

- **A form you open and submit without touching anything changes nothing.**
  There is no way to overwrite a field by forgetting about it.
- **"Set this to blank" and "leave this alone" are different instructions.**
  Choosing *Set on all* with an empty box makes the field blank; that is what
  *Clear on all* does explicitly, and it is why you never have to type a magic
  word to clear something.

Where the selection holds different values, the form says so — `(varies)` —
rather than picking one of them to show you.

>[!info] Coming from FOG 1.5?
>On 1.5 the only way to change a setting across many machines was to put them
>in a group and press *Update* on the group page. That wrote the value onto
>whichever hosts were members at that moment. *Mass edit* works on
>any selection you can build — a search, a filter, a handful of ticks — and
>can be repeated. Those group-page controls are **gone** in 1.6. The group
>page has a **Mass edit** button instead, which opens this same form over the
>group's members. See
>[[management/web/groups#Settings that are no longer on the group page|Group Management]]
>for the complete map of where each one went.
>
>**Power Management** used to be the exception here, and is not any more. A
>group's power *schedules* are grants like everything else in that table; only
>an immediate shut down, restart or wake is still a one-time push, because
>that is a task and a task acts on who is a member right now.

### Multi-Cast from the host list

>[!note] Applies to FOG 1.7.0 and later.

A multicast sends one image to every selected host, so you choose that image.
Tick two or more hosts and press **Multi-Cast**, or pick **Multi-Cast** from
**Queue Task**. Both open the task form with **Image to deploy** first.

- The image is preselected when every selected host has the same image
  assigned. With more than 200 hosts selected, nothing is preselected.
- Hosts with a different image, or with no image, still join the multicast.
  Each host keeps its own assigned image.
- A request with no image is refused with *Select an image to deploy*.

Before this change, a multicast from the host list started without the form
and refused with *All hosts must have the same image assigned* when the
selected hosts had different images. **Deploy** and **Capture** still start
in one click, because each host uses its own assigned image.

### Shutting down, restarting and waking hosts

Shut down, restart and wake are on the **Queue Task** list, in a **Power**
pane between *Basic Tasks* and *Advanced Tasks*. Tick the hosts, press *Queue
Task*, open **Power**, pick one.

They are there because they are tasks: each acts on whatever is selected the
moment you press it and leaves nothing standing behind it. A host that joins
the selection a minute later is not affected, and nothing is scheduled.

| Action | How it reaches the machine |
|---|---|
| **Wake** | The server sends a wake packet over the network. Nothing has to be installed on the machine, but the network in between has to carry it. |
| **Shut Down** | The FOG client carries it out at its next check-in. |
| **Restart** | Same as Shut Down — the FOG client, next check-in. |

>[!note] Shut Down and Restart need the FOG client
>They are handed to the machine rather than pushed at it, so a machine that
>is already off, or has no FOG client installed, is simply unaffected — you
>will not get an error saying so. Wake is the other way round: it is the
>server that sends it, so it works on a machine with nothing installed at all.

The same three are on a single host's own page, on the same **Queue Task**
button, so you do not have to go back to the list to restart one machine.

>[!info] Applies to FOG 1.9 and later
>On a host's own page, the **Tasks** tab is one table with a **Category** filter. Click the name of a task to start it. **Wake-Up**, **Shut Down** and **Restart** are in the **Power** category. See [[management/web/tasks#The Tasks tab of a host and of a group|The Tasks tab]].

That is now the *only* place to ask for one. A host's **Power Management**
tab used to carry a *Create New Immediate* button beside its schedules; it
does not any more, and the tab is schedules only. Two things that behave
completely differently were sharing one card, and the immediate one belongs
with the other tasks.

>[!tip] For a *repeating* shutdown, use a schedule
>These three are one-offs — nothing is written down and nothing repeats.
>"Every weeknight at 22:00" is a power schedule: set it on the host's own
>**Power Management** tab, or grant it from a group so every member gets it. See
>[[management/web/groups#What a group gives its members|Group Management]].

>[!info] FOG 1.6
>Shutting down or restarting a *selection* could not be asked for before —
>the only route was one host's Power Management tab, one machine at a time,
>through a form built for scheduling. Wake could, but it was filed under
>*Advanced Tasks* beside Memtest and the disk wipes. All three are together
>now, and Wake has moved rather than been duplicated, so it is no longer
>under Advanced. *Create New Immediate* has gone from the host's Power
>Management tab in the same change — the tab is schedules only.

### Creating Host Groups

Group membership is editable straight from the Hosts list, which is usually
the fastest way to label a fleet:

1.  Filter or search until the machines you want are on screen. The **Groups**
    column shows each host's groups as links, in the order group assignments
    are applied, and it can be searched and filtered like any other column —
    so "everything in *Third Floor* that is not in *Dell PCs*" is a filter
    rather than a cross-referencing exercise.
2.  Tick the hosts, or use the check-all box in the title row.
3.  Click **Edit groups** (in the menu of **Edit** in FOG 1.9 and later), pick one or more groups, and choose **Add** or
    **Remove**.

Typing a name that is not a group yet **creates it** when you add. *Remove*
only works on groups that already exist.

>[!important] On FOG 1.6 that is the whole job
>A group **grants** its snapins, printers, client modules and power schedules
>to its members rather than copying them, so adding forty machines to a group
>is all it takes for those machines to receive what the group holds — there is
>no second step and no button to press afterwards. Removing a host takes them away again. See
>[[management/web/groups|Group Management]].
