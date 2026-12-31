---
title: Network
aliases:
    - Network
    - Network Overview
    - Network Services
    - DHCP Leases
    - Reservations
    - DHCP Scopes
    - Network Topology
    - Routing and Relay
    - PXE Health
    - VLANs
    - DNS Names
    - DNS Records
    - Network Settings
    - Network Profiles
description: The Network menu in the web UI, with the Overview, Services, DHCP Leases, Reservations, DHCP Scopes, Network Topology, Routing and Relay, PXE Health, VLANs, DNS Names, DNS Records, Settings and Profiles pages for the DHCP, DNS and router advertisement services that FOG manages
context_id: network-menu
tags:
    - 1_6-changes
    - 1_7-changes
    - 1_9-changes
    - management
    - web-management
    - web-ui
    - network
    - dhcp
---

# Network

>[!info] FOG 1.7.0 and later
>The Network menu is new in FOG 1.7.0. FOG 1.5 has no Network menu and no
>equivalent.

The **Network** menu holds thirteen pages: **Overview**, **Services**, **DHCP Leases**,
**Reservations**, **DHCP Scopes**, **Network Topology**, **Routing and Relay**, **PXE Health**, **VLANs**, **DNS Names**, **DNS Records**, **Settings** and **Profiles**. Earlier 1.6 builds had these pages under **FOG Configuration**.
The old links redirect to the new pages. The same permissions as before decide
who can open them.

## Overview

**Network → Overview** is the first page that opens when you click
**Network**. It shows one card for each of eleven other pages. Click a card
to open that page. **Network Topology** has no card. The page is read-only and needs the `settings.view`
permission.

Each card shows the main count of its page and one line of detail. A card also
shows a badge when something on that page needs attention:

| Badge | Cards | Meaning |
|---|---|---|
| Red | Reservations, DHCP Scopes, DNS Records | A reservation, a scope or a DNS record failed to apply. Open the page to read the message. The badge clears when you edit, disable or delete that row. |
| Red | VLANs, DNS Names, Settings | The most recent change failed. Open the page to read the message. The badge clears after the next change succeeds. |
| Red | PXE Health | A file or service check failed. |
| Yellow | PXE Health | A file or service check warns. |
| Yellow | Services | The DHCP interface is missing, is down, or does not have the FOG IP. |
| Yellow | DHCP Leases | The IPv4 pool is 90% full or more. |
| Yellow | VLANs | A VLAN change waits for your confirmation. If you do not confirm it in time, FOG rolls it back. |
| Blue | Reservations, DHCP Scopes, VLANs, DNS Names, DNS Records, Settings | A change waits for the FOGNetworkServices service to apply it. |

The **VLANs** card shows only to a user with the `network.vlan` permission,
the same as the VLANs page. A card shows **Not available** when FOG cannot read
its data, for example when FOG does not manage the DHCP service.

>[!info] Applies to FOG 1.7.0 and later

## Network Services

**Network → Services** shows the network state of this FOG
server. The page is read-only. It changes no setting and restarts no service.
The page needs the `settings.view` permission.

The **Network Interfaces** table lists each interface with its MAC address,
its state (up or down), and its IPv4 and IPv6 addresses with the prefix length.
A **FOG interface** badge marks the interface that the installer configured.

From FOG 1.7.0, the table also shows the link facts that Linux reports for
each interface:

| Column | Meaning |
|---|---|
| Link | The operational state: **Up**, **Down**, **Lower layer down** (no cable or no carrier), **Dormant** or **Not present**. |
| Speed | The negotiated speed, for example "1000 Mb/s". |
| Duplex | `full` or `half`. |

A value that Linux does not report shows **Unknown**. That is normal for a
virtual interface, such as a bridge, a VLAN interface or a VM's virtual NIC, and
for an interface with no link.

>[!info] Applies to FOG 1.7.0 and later

When FOG manages DHCPv4 or DHCPv6, the page checks the interface that DHCP is
set to listen on. A warning shows above the table in these cases:

| Warning starts with | Cause | What to do |
|---|---|---|
| "DHCP is set to listen on eth0, but this server has no interface with that name." | The interface was renamed or removed after the install. | Run the installer again and choose the interface. |
| "DHCP is set to listen on eth0, but that interface is down." | The interface is disabled (administratively down). An unplugged cable does not cause this warning. | Bring the interface up, for example with `ip link set eth0 up`. |
| "DHCP is set to listen on eth0, but eth0 does not have the FOG server address …" | The FOG server address moved to another interface, or it changed. | Clients that boot from this DHCP server are sent to an address that the interface does not have. Run the installer again with the correct interface and address. |

The **Services** table has one row for each network service that PXE boot and
imaging use:

| Service | Port |
|---|---|
| DHCPv4 | UDP 67 |
| PXE proxy (boot server) | UDP 4011 |
| DHCPv6 | UDP 547 |
| DNS | UDP 53 |
| TFTP | UDP 69 |
| HTTP | TCP 80 |
| HTTPS | TCP 443 |
| IPv6 Router Advertisement | none |

- **Status** shows whether a program on this server has the port open now.
  The status comes from the sockets the server holds. A program other than
  FOG's can hold the port, for example a second DHCP server.
- **Listening on** shows the addresses that the port is open on. `0.0.0.0`
  and `::` mean all addresses.
- **Managed by** shows whether FOG's installer configured the service, and
  with which engine (dnsmasq, Kea, or ISC DHCP). "Not managed by FOG" means
  the installer did not set up that service. An external DHCP server is an
  example.
- A router advertisement is not a socket, so its row shows no status. Its
  **Managed by** column shows whether fog-dnsmasq sends router advertisements,
  and in which mode.

>[!note] "Unknown — re-run the installer"
>This page reads the DHCP, DNS and RA settings from `/opt/fog/.fognetwork`,
>which the installer writes. (FOG 1.6.1 used `/opt/fog/.fognetwork.pub`; the
>installer removes that file now.) A server updated only by a web-tree copy does
>not have the file yet. Run `installfog.sh` or `updatefog.sh` once, and the
>DHCP, DNS and RA rows show the real value. See
>[the DHCP settings](https://docs.fogproject.org/en/latest/management/server/install-fogsettings/#dhcp_--fog-acting-as-a-dhcp-server).

## DHCP Leases

**Network → DHCP Leases** lists the leases of the DHCP service that
FOG's installer manages: fog-dnsmasq, Kea or ISC DHCP. It shows a lease from a
DHCP server that FOG did not set up only if that server is also one of these
three, or if a script on that server sends its leases to FOG. See
[[#Leases from another DHCP server|Leases from another DHCP server]]. The page
needs the `settings.view` permission.

Each row shows the address, the MAC address (IPv4) or DUID (IPv6), the
hostname the client sent, when the lease expires, and the FOG host:

- **A host name** is the FOG host that has that MAC address. Click it to open
  the host.
- **Unregistered** means no FOG host has that MAC address.
- **Not in your sites** means a FOG host has that MAC address, but it is not
  in a site you can see.

IPv6 leases show a DUID, not a MAC address, so they never match a host.

### IPv4 pool usage

>[!info] Applies to FOG 1.7.0 and later

Above the table, the page shows how full the IPv4 DHCP range is, for example
"IPv4 pool 192.168.1.100 to 192.168.1.200: 37 of 101 addresses leased (36%)."
A bar shows the same number. It is green below 75%, yellow from 75%, and red
from 90%.

- The count includes each address in the range that has a lease that has not
  expired. A lease that never expires counts.
- A reservation counts only when its client holds a lease. On ISC DHCP a
  reservation is outside the range, so it never counts.
- The line does not show when FOG does not manage DHCP, in dnsmasq proxy mode,
  or when the range is not set.
- The count comes from the leases that FOGNetworkServices last read, so it can
  be up to one read interval old.

### Where the leases come from

The web server often cannot read the lease files. Kea keeps its directory
closed to other users, and SELinux stops the web server from reading the DHCP
state files. So the **FOGNetworkServices** service reads the files as root and
copies the leases into the database. The page reads the database.

| Setting | Meaning |
|---|---|
| `FOGNETSERVICESSLEEPTIME` | Seconds between reads. The default is 60. |
| `FOGNETSERVICESLOGFILENAME` | The service log, `fognetworkservices.log` by default. |
| `FOGNETSERVICESLASTREAD` | When the service last finished a read. The service writes it. Do not change it. |

The page shows **Last read** from `FOGNETSERVICESLASTREAD`. The settings cache
can make that time up to five minutes old.

If `/opt/fog/.fognetwork` is missing or holds no valid setting, the service
keeps the leases it has and logs "The network settings file is missing or gives
no settings, so the leases are not updated". Run the installer once to write the
file.

- The service runs on the master FOG server only. A storage node does not read
  its leases.
- For Kea, the service also reads the `.2` and `.1` files that Kea's hourly
  lease cleanup leaves, so a lease that did not change since the cleanup still
  shows.
- ISC DHCPv6 leases (`dhcpd6.leases`) are not read.
- The page shows at most 20,000 leases, the ones that expire last. Above that
  it says "Showing the first 20,000 of N leases."

>[!note] The page is empty
>Check these in order:
>
>- **Network Services** must show DHCP as managed by FOG.
>- The FOGNetworkServices service must be running:
>  `systemctl status FOGNetworkServices`.
>- The service log, under **Logging → Log Viewer → Network Services**, says
>  why a read failed. For example, it names a file over the
>  32 MB limit.

The **Reserve** button on a lease row opens the reservation form on this page.
The form is filled from the lease, and it saves from here. The reservations
themselves are on the Reservations page. See [[management/web/network#Reservations|Reservations]].

### Leases from another DHCP server

>[!info] Applies to FOG 1.7 and later

A site can get its addresses from a DHCP server that FOG did not set up, for
example Windows Server DHCP. A script on that server sends its leases to FOG.
FOG never connects to that server and stores no credential for it. To set up
the script, see [Import leases from an external DHCP server](https://docs.fogproject.org/en/latest/kb/how-tos/import-leases-from-an-external-dhcp-server/).

An imported lease shows on this page like any other lease, with these
differences:

- The **Server** column shows the source name. The source name is the name the
  script uses for its server. An **imported** badge follows it.
- An imported row has no **Reserve** button. FOG cannot make a reservation on
  a DHCP server that it does not manage.
- Only this grid shows imported leases. These parts describe FOG's own DHCP
  server, so they ignore imported leases:
    - the pool usage line and the **Overview** card
    - the lease counts of each scope
    - the plan of **Reserve a group**
    - the lease counts of **Routing and Relay**
    - the scope filter of **Network Topology**
- The master server's own lease read never deletes imported rows. A new
  upload from a source replaces the rows of that source only.

Two controls help you register the machines that the external server serves:

- **Only leases with no FOG host** hides each lease that matches a FOG host. A
  lease that matches a host in a site you cannot see also stays hidden.
- **Create host** shows on each row that has no FOG host. It opens the host
  create page with the host name and the MAC address filled in. The button
  shows only to a user with the `host.create` permission.

The upload needs the `network.leaseimport` permission. An account with only
this permission can upload leases and can do nothing else in the API.

## Work on the ticked rows

The **Reservations**, **DHCP Scopes** and **DNS Records** tables work the same
way. Tick one or more rows, then use the buttons below the table. No row has
buttons of its own.

| Button | Rows | What it does |
|---|---|---|
| **Delete selected** | One or more | Lists the ticked rows and asks you to confirm. |
| **Edit selected** | Exactly one | Opens the form for that row. |
| **Enable selected** | One or more | Enables the ticked rows that are disabled. |
| **Disable selected** | One or more | Disables the ticked rows that are enabled. It is in the menu of **Enable selected**. |

FOG handles the rows one at a time, and a row that it refuses does not stop the
next one:

- A refused row stays in the delete dialog with its reason. Deleting again asks
  only for the rows that are left.
- Closing the delete dialog stops the rows that are not sent yet. It does not
  bring back a row that is already deleted.
- A request that gets no answer also stops the rows that are not sent yet.
- A row that FOG refuses to enable or disable keeps its tick, so you can try
  again.

In FOG 1.9 and later, the **Reservations** table follows
`FOG_TABLE_SCROLL_MODE`: with `infinite` it has no pages, and with `paged` it
has pages. The **DNS Records** table scrolls in its card with all its rows,
unless `FOG_TABLE_SCROLL_MODE` is `paged`. You can search and sort each table.
Addresses and numbers sort by value, so `10.0.0.9` comes before `10.0.0.10`.
After a change, only the table loads again. Your search text and your place in
the list stay.

## Reservations

>[!info] Applies to FOG 1.7.0 and later

**Network → Reservations** lists the reservations. A **reservation** gives one
client the same address every time. The page has the reservations table. To add,
edit, enable, disable or delete a reservation, you need the `settings.edit`
permission. **Add reservation** adds one. The buttons for the others are below
the table. See [[#Work on the ticked rows]].

- **Reserve**, on a lease row of the **DHCP Leases** page, opens the form filled
  from that lease: the MAC address for IPv4, the DUID for IPv6, the address, and
  the FOG host's name.
- On ISC DHCP, a lease address is always inside the DHCP range, and ISC DHCP
  does not allow a reservation there. So **Reserve** fills in the free address
  nearest the range instead: the first one after the range end, or else the
  last one before the range start. "Free" means no reservation or lease has it,
  and it is not the FOG server or the router. FOG cannot see a machine that set
  its own static address, so check that nothing uses the address before you
  save. The client moves to the new address when it renews its lease. For
  example, with the range 192.168.1.100 to 192.168.1.200, Reserve fills in
  192.168.1.201.
- An IPv4 reservation is keyed by MAC address. An IPv6 reservation is keyed by
  DUID. A Kea IPv6 lease also records a MAC address, but FOG never uses it for an
  IPv6 reservation.
- The hostname is optional. It uses lowercase letters, digits and `-`, and
  starts with a letter. `ignore` and `infinite` are refused, because dnsmasq
  reads them as keywords.

| Engine | IPv4 | IPv6 |
|---|---|---|
| dnsmasq | yes | yes, with a DHCPv6 range |
| Kea | yes | yes, with a DHCPv6 range |
| ISC DHCP | yes, outside the DHCP range | no |

An IPv4 reservation can be in the subnet of the FOG interface or in the subnet
of an enabled [[#DHCP Scopes|DHCP scope]]. The address decides which: the
**Network** column shows **Primary**, the scope's name, or **None** when no
subnet holds the address any more, for example after its scope was deleted.
FOG writes each reservation into the part of the DHCP configuration that serves
its subnet, so a client on a scope gets the scope's router and DNS servers.

The page refuses an IPv4 address that is outside both the subnet of the FOG
interface and every enabled scope. In the subnet that holds it, the page also
refuses the network or broadcast address, the FOG server's address, and the
router (the scope's **Router** for a scope address). On ISC DHCP, an address
inside the scope's range is refused, and the message names the scope and its
range. A reservation in a scope that is disabled or deleted is not applied. It
shows **Failed** until the scope is back. An IPv6 address must be in the /64 of
the DHCPv6 range or in the /64 of an enabled [[#IPv6 scopes|IPv6 scope]], and
it cannot be the network address or an address of this server. On Kea, FOG
writes an IPv6 reservation into the scope's own subnet. Two reservations cannot
share a client or an address. With dnsmasq in proxy DHCP mode, nothing can be
reserved.

### Reserve a group

**Reserve a group** reserves the current IPv4 lease of every host in one FOG
group, in one step. Each host keeps the address it has now: the page never
moves a host to another address. To see the button, you need both the
`settings.edit` and the `group.view` permissions. The list of groups shows only
the groups that your [[management/web/site-scoping|Site]] lets you see, and only the
hosts your Site lets you see are read.

1. Click **Reserve a group**.
2. Select the group. The page shows a preview and saves nothing yet.
3. Read the preview. It has one row for each approved MAC address of each host
   in the group. A MAC address that waits for approval is left out.
4. Click **Reserve N**, where N is the number of rows that the preview marks
   **Will add**.

Each preview row shows the host, the MAC address, the current lease, the address
that would be reserved, the hostname, and one of these verdicts:

| Verdict | Meaning |
|---|---|
| Will add | The lease address passes every check that a single reservation must pass. |
| Already reserved | The client already has an IPv4 reservation, at any address. The row shows the stored address and hostname. Nothing is changed. |
| Conflict | A check refuses the row. The message says why, for example an address that another client has, or a host name that is not a valid hostname. |
| No lease | The host has no current IPv4 lease, so there is no address to reserve. |

The page adds reservations only. It never edits or replaces a reservation, and
it never touches a lease. When you click **Reserve N**, the server checks each
row again. A row is skipped if anything changed since the preview: for example,
another user reserved the address, the host's lease moved to another address,
or the host left the group. The message tells you how many reservations were
added and how many were skipped. Each added reservation shows **Pending**, and
the service applies it like any other reservation.

IPv6 is not included, because a DHCPv6 lease is keyed by DUID, not by MAC
address. On ISC DHCP, a lease address is always inside the DHCP range, where ISC
DHCP does not allow a reservation. So on ISC DHCP every row with a lease inside
the range is a **Conflict**. Use **Reserve** on the **DHCP Leases** page to give
such a host an address outside the range, one host at a time.

### What happens when you save a reservation

The web server never writes a DHCP file. On each pass, the FOGNetworkServices
service:

- checks every enabled reservation again against the current Network Settings;
- writes `/opt/fog/.fogreservations` only if the result differs from the file,
  and keeps the old file as `/opt/fog/.fogreservations.bak`;
- runs the installer's own DHCP steps, which add the reservations to the
  DHCP configuration and restart the DHCP service.

If the DHCP steps fail, the service puts back the old file and runs them again.

Each reservation shows its state:

| State | Meaning |
|---|---|
| Pending | Saved. The service has not applied it yet. |
| Applied | The DHCP server has it. |
| Failed | Not applied. The message says why. |

A reservation that failed the check again, for example because the DHCP range
changed, is tried again on each pass. A reservation whose DHCP steps failed
waits until you edit it, or disable and enable it. Otherwise each pass would
restart the DHCP service.

The next run of the installer reads `/opt/fog/.fogreservations`, so it keeps
your reservations. The service refuses to apply if a user other than root owns
the file or can write to it, as it does for `/opt/fog/.fognetwork`.

## DHCP Scopes

>[!info] Applies to FOG 1.7.0 and later

**Network → DHCP Scopes** lets FOG-managed DHCP serve more IPv4 and IPv6
networks than the network of the FOG interface. A **scope** is one more subnet with its own
address range. The page opens with the `settings.view` permission. To add,
edit, enable, disable or delete a scope, you need `settings.edit`.

When the page opens, the first row is the **Primary** network: the subnet of
the FOG interface, from **Network → Settings**. You change it on that page, not
here.

To edit, delete, enable or disable scopes, tick their rows and use the buttons
below the table. You cannot tick a **Primary** row, and Select All skips it.
See [[#Work on the ticked rows]].

A scope is one of two kinds:

| Kind | When to use it | How the DHCP server finds the scope |
|---|---|---|
| Relay | A routed network. A DHCP relay (for example `ip helper-address` on the router or switch) forwards the client's request to the FOG server. | By the relay address in the request. |
| Direct | A network on a local interface of the FOG server that already exists, for example a VLAN interface `eno1.20` with the address `10.0.20.1/24`. | By the interface the request arrives on. |

FOG never creates, changes or deletes a network interface. Make a VLAN
interface with your distribution's own tools first. Then choose it as the
interface of a Direct scope. The **Interface** list shows each interface that
has an IPv4 address, except the FOG interface.

### The fields of a scope

| Field | Rule |
|---|---|
| Name | Required, up to 64 characters, unique. |
| VLAN | Optional, 1 to 4094. A label only: FOG does not tag traffic. |
| Network and prefix | The network address and its prefix length, 8 to 30. For example `10.0.20.0` and `24`. In FOG 1.9 and later, a [[#Sites with no network\|site with no network]] leaves both empty. |
| Range start and end | Inside the subnet. Not the network or broadcast address. |
| Router | Optional. Inside the subnet and outside the range. |
| DNS | Optional, 1 to 4 IPv4 addresses, comma separated. Empty sends the Primary network's DNS servers. |
| Lease time | Optional, 300 to 2592000 seconds. Empty uses the Primary network's lease time. |
| Registration profile | Optional. The [registration profile](https://docs.fogproject.org/en/latest/management/web/registration-profiles/#a-profile-for-each-network) for unregistered clients on this subnet. FOG then refuses that profile on other subnets. |
| Site storage nodes | Optional. The storage nodes that clients on this subnet deploy from. Empty uses every node whose address is in the subnet. See [[#Storage nodes for a scope]]. |
| Site nodes from storage group | Optional (FOG 1.8). A storage group whose enabled nodes are the site nodes, read at each boot. Use it or **Site storage nodes**, not both. See [[#Storage nodes for a scope]]. |
| Serve boot files from site nodes | Checkbox, off by default. An iPXE client in the scope loads the FOS kernel and init from a site node. See [[#Boot files from site nodes]]. |

### Counts for each network

>[!info] Applies to FOG 1.7.0 and later

Four columns show what is on each network. The Primary network has a row for
IPv4 and, when a DHCPv6 range is set, a row for IPv6.

| Column | Counts |
|---|---|
| Hosts | Registered hosts whose last known address is in the network. |
| Leases | Active DHCP leases in the network. |
| Pool | Leased addresses inside the range, out of the range size. An IPv6 row shows the count only. |
| Tasks | Queued and running tasks of the hosts in **Hosts**. |

A host counts in the first network that holds its address: Primary IPv4,
Primary IPv6, then the scopes in list order. The page uses the same test that
picks a client's scope at boot. **Hosts** and **Tasks** count only the hosts
that you are allowed to see. The last known address is the one the host last
reported. A host that has not reported an address counts nowhere.

An iPXE menu item can be limited to some scopes. The **Limited menu
entries** column shows how many items each scope limits. See
[[kb/customization/ipxe#Menu items for one network|Menu items for one network]].

The page refuses a scope that overlaps the Primary network or another scope. It
refuses a Relay scope whose subnet is on a local interface, because that
network is Direct. A Direct scope's interface address must be inside the
subnet, outside the range, and not the router. NTP servers and domain search
come from **Network → Settings** for every scope.

### Booting from a scope

Every scope sends the FOG server address (the address of the FOG interface) as
the boot server. So a client on a scope must be able to reach that address. On
a routed network this is normal. On a Direct network that has no other router,
set the scope's **Router** to the FOG server's address on that interface.

### Storage nodes for a scope

>[!info] Applies to FOG 1.7.0 and later

A client that PXE boots from an address in a scope deploys from a storage node
of that scope's site. Use it when each site has its own storage nodes, so that
a client does not image across the WAN from the node of another site.

The **site storage nodes** of a scope are one of these:

- The nodes you choose in **Site storage nodes** on the scope.
- The enabled nodes of the group you choose in **Site nodes from storage
  group** (FOG 1.8). FOG reads the group at each boot, so a node that you add
  to the group serves the scope with no change to the scope. A disabled node
  is not used.
- If you choose neither, every storage node whose address is inside the
  scope's network. For example, the scope `172.16.2.0/24` gets the nodes at
  `172.16.2.5` and `172.16.2.6` with no setup. A node entered by host name
  matches when its name resolves to an address inside the network.

>[!info] Applies to FOG 1.9 and later
>With neither chosen, the extra addresses of a node count too, for image deploys
>and captures. These are the addresses on the node's **Addresses** tab. The
>**Site storage nodes** cell of the scope list shows **(images only)** after the
>name of a node that only an extra address puts in the network. FOG sends image
>deploys and captures to that node there, but no snapins and no boot files.
>
>The list does not name a node that only an extra address puts in the network
>when **Serve images over HTTPS** is on for the node, and FOG has a certificate
>pin for it or it is the FOG server itself. A NAS has no pin, so the list names
>it with the box on. For all the cases where a scope does not choose a node by
>an extra address, see
>[Image deploys and captures from an extra address](https://docs.fogproject.org/en/latest/management/web/storage-node/#image-deploys-and-captures-from-an-extra-address).

Choose the nodes when they are on another network than the clients, for
example a server VLAN.

A scope takes one source: the page refuses a scope with both chosen nodes and a
storage group. A group with no enabled nodes gives the scope no site nodes, so
its clients get the least-loaded node in the image's group. If you delete the
group (FOG refuses to delete a group that still has nodes), the scope uses the
nodes inside its network again.

Site storage nodes can also serve cached WinGet installers to the hosts of the
scope. See
[[management/web/software#Serving the cache from storage nodes|Serving the cache from storage nodes]].
They can also serve firmware files to the hosts of the scope. See
[[management/web/tasks#Firmware files from storage nodes|Firmware files from storage nodes]].

FOG picks the node when the client PXE boots, because the client mounts that
node and does not ask again. The rule applies to a unicast deploy: a deploy
task, **Deploy Image** and **Quick Image** from the boot menu, a deploy by
boot PIN, and a deploy right after registration.

FOG uses a site node only when all of these are true:

- The node is in a storage group that the image is assigned to. It does not
  have to be the image's primary group. So a site with its own storage group
  works when the image is also assigned to that group.
- The node is enabled and its **Max Clients** is 1 or more.
- The node is online.

Of the site nodes that qualify, FOG picks the least-loaded one. So the clients
of a site spread across all of its nodes. If no site node qualifies, FOG picks
the least-loaded node in the image's group, as it does for a client on no
scope.

When every site node is full, the client waits for a free slot. It does not
move to a node outside the site, because that node can be at another site.

Some things do not change:

- A capture goes to the host's site master, as [[#Where a capture goes]]
  says. A multicast task uses the master node of the group.
- A debug, wipe or inventory task picks its node as before.
- A plugin that sets the node wins over the scope. The Location plugin (FOG 1.8
  and earlier) is an example.
- A client on the Primary network is not in a scope, so it keeps the
  least-loaded node.

#### Where a capture goes

>[!info] Applies to FOG 1.8 and later

A capture goes to the host's site master: a site node of the host that is the
master node of one of the image's storage groups. The host's **Site scope**
counts first, then its address. If no site node qualifies, the capture goes to
the master node of the image's primary group, as before. A capture never goes
to a group that the image is not in.

The group that took the capture holds the **newest copy** of the image. The
image's **Storage Groups** tab shows it with a **Newest copy** badge.

- **The branch sends the copy to the main site first.** While a group other
  than the primary group holds the newest copy, its master node copies the
  image to the master node of the primary group only.
- **Then the primary group takes over again.** When every file on the primary
  group's master node matches the newest copy, the badge clears. The primary
  group's master node then copies the image to the other groups, as before.
- **Replication does not overwrite the capture.** While a capture runs, and
  while a branch holds the newest copy, the primary group's master node does
  not copy that image into the branch's group.
- **Deploys do not change.** A deploy outside every scope, and a group deploy,
  still use the primary group.

Other sites get the new image one step later: from the branch to the main site,
then from the main site to them. If the branch's master node is offline before
its copy reaches the main site, no other site gets the new image until it is
back.

One image can have only one capture task at a time. A second capture task is
refused with "Image NAME already has a capture task (host HOST). Cancel it
first."

A capture goes only to a master node that is enabled and online. If the node
stops being the master during the upload, the task does not complete. The
upload stays on the node, and FOS retries.

A replication pass that started before the capture can still be copying into
the branch when a short capture completes. The next pass stops it.

A scope counts whether it is enabled or not. The scope list calls that switch
**DHCP enabled**: it turns the scope's DHCP on or off, nothing else. So a site that has its own DHCP
server can add a [[#Site-only scopes|site-only scope]] to name its subnet and
its nodes. If you delete a node, it leaves the list of every scope that names
it.

### Boot files from site nodes

>[!info] Applies to FOG 1.8 and later

When you check **Serve boot files from site nodes** on a scope, an iPXE client in that scope loads the FOS kernel and init from a site node of the scope. Without the checkbox, the client loads them from the main server. The checkbox is off by default. A new or upgraded scope changes nothing until you check it.

FOG uses a node for a boot file only when all of these are true:

| Precondition | Default |
|---|---|
| The scope has a site node. See [[#Storage nodes for a scope]]. | A scope has none until a node is in its network or you choose one. |
| The node is enabled and has an IP address. FOG never uses a node that you entered by host name. | A node is enabled when you create it. |
| The FOGAgentReleaseSync service runs on the main server and on the node. | The installer starts it on each server. |
| The main server's address (`FOG_WEB_HOST`) is an IP address. The node uses the main server's key pin to trust it, and FOG looks up a pin by IP address only. | The installer sets the address that you gave it. |
| The storage account of the node can write to `service/ipxe` over SFTP. | The storage account that you set on the node. |

The node copies the exact kernel and init files of the main server. The main server then fetches each file from the node and compares the SHA-256 hash. FOG uses the node only when the hashes match. The main server checks again on each pass of FOGAgentReleaseSync. A node is not used when its last good check is older than three times the sleep time of that service (setting `AGENTRELEASESYNCSLEEPTIME`, 3600 seconds by default).

A new node is not used until the main server has proved its files. After a Kernel Update, clients load from the main server until the node has the new files and the main server has proved them.

The **Boot files** column of the scope list shows the state:

| Column value | Meaning |
|---|---|
| No | The checkbox is off. |
| Yes (N of M nodes ready) | The checkbox is on. M is the site nodes of the scope. N is the nodes whose files the main server proved. |
| Yes | The checkbox is on, and the page cannot read the count. |

#### HTTPS

A client that booted over HTTP loads the files from the node over HTTP. A client that booted over HTTPS uses a node only when both of these are true:

- The node has **Serve images over HTTPS** on. See [Serve images over HTTPS](https://docs.fogproject.org/en/latest/management/web/storage-node/#serve-images-over-https-16).
- The node has a certificate that FOG issued, and the main server proved the files over HTTPS with the node's pin.

Otherwise the client loads from the main server over HTTPS. FOG never moves a client from HTTPS to HTTP. HTTPS to a node over IPv6 is off, so an IPv6 client uses a node over HTTP only.

Some TLS proxies send none of the `HTTPS`, `X-Forwarded-Proto` and `Forwarded` headers. FOG then treats the boot as HTTP.

#### Fallback and precedence

- If the node does not answer, iPXE loads the file from the main server. The timeout is 10 seconds.
- A plugin that sets its own kernel, init or web server wins. The Location plugin (FOG 1.8 and earlier) is an example.
- FOG does not rewrite a host that has a custom kernel path.
- With Secure Boot, the node serves the countersigned files of the main server byte for byte.
- U-Boot gets a second menu label that loads from the main server.

### WinPE media from site nodes

>[!info] Applies to FOG 1.8 and later

The same checkbox, **Serve boot files from site nodes**, also covers WinPE boot media. See [WinPE Boot Media](https://docs.fogproject.org/en/latest/management/web/winpe-media/). A site node copies each set of media that an iPXE menu entry uses. A client in the scope loads the three files (`bcd`, `boot.sdi` and `boot.wim`) from the node. The main server is the fallback. `wimboot` itself always comes from the main server.

Everything is off by default. A default install changes nothing, and clients load WinPE from the main server with no error. FOG uses a node for WinPE media only when all of these are true:

| Precondition | Default |
|---|---|
| The scope has **Serve boot files from site nodes** checked. | Off. |
| The scope has a site node, and the node meets the conditions in [[#Boot files from site nodes]]. | A scope has none until a node is in its network or you choose one. |
| An iPXE menu entry uses the media, and the media is **Ready**. | You make the entry. |
| For an HTTPS boot, the node's key pin, as for the kernel and init files. See [[#HTTPS]]. | Set when the node has a certificate that FOG issued. |
| The sshd of the node allows password login for the node's storage account. The node copies the files over SFTP, as it copies the kernel files. | Depends on the node's sshd settings. |

Without password login, the mirror does not run, and the node reports "cannot reach this node over SSH".

How the copy works:

- The node copies the exact files of the main server into its own `/opt/fog/winpe/<id>/` folder. It checks the SHA-256 hash of each file before it puts the file in place.
- The main server fetches each file from the node and compares the hash. FOG uses the node for a set only when the node holds all three files with the right hash. If one file is missing or old, the client loads all three from the main server.
- Each `initrd` line has the main server as fallback. If the node does not answer in 10 seconds, iPXE loads that file from the main server.
- The copy needs three passes of FOGAgentReleaseSync: the main server, then the node, then the main server again. The service sleeps one hour by default. So the first copy can take about two hours. A large `boot.wim` also takes transfer time.
- After you replace a file in the set, the hash of the node's copy no longer matches. Clients use the main server until the node copies the new file and the main server proves it.
- The node needs free space for the copy. The node writes each file under a temporary name first, and checks the free space before it starts. When a copy replaces an old file, the node holds both files for a short time.
- FOG does not remove node copies. A set that you delete or stop using stays in `/opt/fog/winpe/<id>/` on the node. Remove the folder by hand if you want the space back.

The same gaps as for the kernel files apply. A node that you do not control can change a file between two checks of the main server. A file that someone changes on the main server outside FOG is not noticed.

### Snapins from site nodes

>[!info] Applies to FOG 1.8 and later

A FOG client in a scope downloads its snapins from a site node of that scope. There is no setting to turn on. This applies to the legacy FOG client (0.13) and to fog-agent. fog-agent did this before 1.8, over HTTPS only.

The legacy FOG client uses a site node only when all of these are true:

| Precondition | Default |
|---|---|
| The client's address is in a scope that has a site node. See [[#Storage nodes for a scope]]. | A scope has none until a node is in its network or you choose one. |
| The node is enabled and is in one of the snapin's storage groups. | A node is enabled when you create it. |
| The node has the snapin file. Snapin replication copies it to every node of the group. | FOGSnapinReplicator runs on the main server. |
| The node runs the FOG web server, because the client fetches the file from the node's `service/snapins.file.php`. | Every storage node install includes it. |
| For a client that talks HTTPS: the node has **Serve images over HTTPS** on, and the main server proved the node's pin. | Off. The client then downloads from the main server, as before. |

If two site nodes qualify, the client uses the one with the lowest ID. If none qualifies, the client downloads from the main server, as before.

A client whose address the main server sees through NAT or a proxy matches no scope. It downloads from the main server.

The main server never sends the file through itself from a site node, because the file would then cross the WAN twice. A site node sends the file only when the client asks that node directly.

A plugin that sets the snapin's storage group or node wins. The Location plugin (FOG 1.8 and earlier) is an example. Its **Enable Sending via Location** setting on the snapin client service (`FOG_SNAPIN_LOCATION_SEND_ENABLED`) controls the Location plugin only. FOG 1.9 removes this setting.

### Site-only scopes

>[!info] Applies to FOG 1.7.0 and later

On many networks another DHCP server hands out the addresses, and FOG does not
manage DHCP. The page then still lets you add scopes. Each one is a
**site-only scope**: it names a site, but FOG hands out no addresses on it.
The page says so above the list.

A site-only scope gives a subnet the features that are not DHCP:

- [[#Storage nodes for a scope|Site storage nodes]].
- A [registration profile](https://docs.fogproject.org/en/latest/management/web/registration-profiles/#a-profile-for-each-network).
- [[kb/customization/ipxe#Menu items for one network|Menu items for one network]].

The form shows only the name, description, IP version, VLAN, network, prefix,
registration profile and site storage nodes. The network and prefix follow the
rules in [[#The fields of a scope]]. A site-only scope cannot overlap another
scope. It can overlap the Primary network, because the FOG server's own subnet
can be a site.

The list shows **Site only** in the state column and `—` for the range. A
site-only scope is always disabled, and the page offers no enable button. The
DHCP service never sees it, and [[#Routing and Relay]] does not list it.

The page switches to site-only scopes in these cases:

- FOG does not manage DHCP on this server.
- The DHCP engine is unknown.
- dnsmasq runs in proxy DHCP mode.

The page stays read-only when the server has no network settings, or when it
is not the master node.

A scope that you added while FOG managed DHCP keeps its range, its DHCP
settings and its enabled flag. In site-only mode you can change only the
fields that the form shows. You cannot change the network or prefix of such a
scope, because its range must stay inside the network.

When FOG manages DHCP, the page refuses to enable a scope that has no range:
"Add an address range before you enable this scope." Edit the scope and add a
range first.

### Sites with no network

>[!info] Applies to FOG 1.9 and later

A site can have no network. No address can choose this site. A host uses it
only in these two cases:

- You pin the host to it with **Site scope**. See
  [[#Pin a host to a site scope]].
- The operator chooses it during Full Host Registration.

For example, a repair bench is on the same subnet as the main office. The bench
has its own storage node. Add the site `Bench` with no network, and choose that
node in **Site storage nodes**. Then set **Site scope** to `Bench` on each bench
host.

To add a site with no network:

1. Go to **Network → DHCP Scopes**, then click **Add scope**.
2. Enter a **Name**.
3. Leave **Network** and **Prefix length** empty. If FOG manages DHCP, also
   leave the range, router, DNS servers and lease time empty.
4. Choose **Site storage nodes** or **Site nodes from storage group**. FOG
   refuses a site with no network that has neither.
5. Click **Save**.

The list shows **No network** in the **Subnet** column and **Site only** in the
**State** column.

A site with no network has these limits:

- It cannot have a registration profile. To clear the network of a scope that
  has a profile, first save it with no profile.
- It cannot limit a boot menu entry. To clear the network of a scope that limits
  an entry, first remove it from that entry.
- You cannot clear the network of a scope that has an address range. Delete the
  scope, then add it again.

If you delete the last storage node or the storage group of the site, the list
shows **No storage nodes**. Its hosts then use the usual storage group choice.

### Pin a host to a site scope

>[!info] Applies to FOG 1.8.0 and later

A scope finds a host's site from the host's address. Some hosts are at a site
that their address does not show. For example, a laptop of the `Annex` site
gets its address from the VPN pool of the main site. To keep that host on its
own site, pin it to the site's scope.

On the host, open the **General** tab. Set **Site scope** to the scope of the
host's site, then click **Update**. The blank choice, **None: use the host
address**, removes the pin.

>[!info] Applies to FOG 1.9 and later
>You can also set **Site scope** when you create a host, and with **Mass edit**
>on many hosts. Full Host Registration sets it when the operator chooses a
>[[#Sites with no network|site with no network]].

A pinned host uses the pinned scope for everything a scope decides:

- The node that it deploys from, and the multicast child session.
- The kernel and init, when the pinned scope has **Serve boot files from site nodes** on.
- The snapins, the software cache and the firmware files.

The pin replaces the address. If the pinned scope has no site nodes, the host
uses the usual storage group pick, not the scope of its address.

You can pin a host to any scope: a site-only scope, a scope that FOG serves
DHCP on, or an IPv6 scope. Each host still needs its own network segment to
PXE boot. The pin chooses only which nodes serve the host.

What wins, in this order:

1. FOG 1.8 and earlier: the Location plugin, when it is installed and the host is
   in a location.
2. The pin.
3. The scope of the host's address.

When you delete a scope, FOG removes the pin from each host pinned to it. The
host then uses the scope of its address.

The pin is also the **Site scope** column of the host list, the `siteScopeID`
column of the host CSV file (it holds the scope's name), and the `siteScopeID`
field of the host in the [[kb/integrations/api-v1|REST API]].

### IPv6 scopes

>[!info] Applies to FOG 1.7.0 and later

Choose **IPv6** as the IP version of a scope to serve one more IPv6 network.
An IPv6 scope uses the same DHCPv6 service as the Primary network, so set a
DHCPv6 range in **Network → Settings** first.

| Field | Rule |
|---|---|
| Network | A /64, for example `fd42:20::` with prefix `64`. Other prefix lengths are refused. |
| Range start and end | Inside the /64. |
| Router | None. IPv6 clients learn their router from router advertisements, not from DHCPv6. |
| DNS | Optional, 1 to 4 IPv6 addresses. Empty sends the Primary network's IPv6 DNS servers. |

The network must be a global address (`2000::/3`) or a unique local address
(`fc00::/7`). The page refuses the unspecified (`::`), link-local (`fe80::`) and
multicast (`ff00::`) networks. Every client has a link-local address, so a
link-local scope would match every client, for example when an iPXE menu item
is limited to that scope.

A Direct IPv6 scope needs an interface that already has an IPv6 address in the
/64. FOG sends that address as the boot server to the scope's clients. A Relay
IPv6 scope sends the FOG server's Primary IPv6 address, which the client
reaches through its router. Set the relay (for example `ipv6 dhcp relay
destination` on the router) to send to that same address: the FOG server's
address in the /64 of the DHCPv6 range. With a Relay IPv6 scope, Kea listens for
relayed requests on that address.

The router of each IPv6 network must send its own router advertisements. With
dnsmasq and router advertisements turned on, FOG also advertises on the
interface of a Direct IPv6 scope, with a router lifetime of 0. So the FOG
server is never the default router there. Kea sends no router advertisements.

| Engine | Direct IPv6 scope | Relay IPv6 scope |
|---|---|---|
| Kea | yes | yes |
| dnsmasq | yes | no: the page refuses it |
| ISC DHCP | no | no |

Stateless DHCPv6 and SLAAC are set for the Primary network only. An IPv6 scope
always hands out addresses from its range.

### Engines and limits

All three engines serve IPv4 scopes: ISC DHCP, Kea and dnsmasq. For IPv6, see
[[#IPv6 scopes|IPv6 scopes]]. With dnsmasq in proxy DHCP mode, a scope can only be
[[#Site-only scopes|site-only]]. A [[#Reservations|reservation]] can use an
address in a scope's subnet.

On ISC DHCP, a Direct scope's interface is added to `INTERFACESv4` in
`/etc/default/isc-dhcp-server`. FOG writes the line
`# FOG DHCP scope interfaces: ...` above it, so that it removes only the
interfaces it added when you delete a scope. An interface you listed yourself
stays. An empty `INTERFACESv4` (all interfaces) is left alone. Before FOG
changes the file, it keeps a copy as `/etc/default/isc-dhcp-server.fogscopes`.

### What happens when you save a scope

The web server never writes a DHCP file. On each pass, the FOGNetworkServices
service checks every enabled scope again against the current settings and the
current interfaces. It writes `/opt/fog/.fogscopes` only if the result differs
from the file, keeps the old file as `/opt/fog/.fogscopes.bak`, and runs the
installer's own DHCP steps. If they fail, it puts back the old file and runs
them again. Each scope shows **Pending**, **Applied** or **Failed** with a
message, as a reservation does. A scope that overlaps one saved before it is
refused, and the earlier scope is kept.

The next run of the installer reads `/opt/fog/.fogscopes`, so it keeps your
scopes.

## Network Topology

>[!info] Applies to FOG 1.7.0 and later

**Network → Network Topology** shows which switch and port each network
adapter of each host is connected to. The data comes from the Network Discovery
task. FOS listens for LLDP on each adapter and reports what it heard. See [[management/web/tasks#Network Discovery|Task Management]].
One row is one network adapter of a host and the switch it heard on the most
recent run.

The page needs the `settings.view` permission. It shows only the hosts in your
[[management/web/site-scoping|sites]]. A user who is not limited to sites sees
every host. The filter lists and the export follow the same limit. A switch,
VLAN or link speed that only hosts outside your sites use is not in the lists.
The **Group** list shows only the groups your sites let you see.

The network reports this data. FOG shows it and does not trust it. Do not use
it to decide access.

### The columns

| Column | What it shows |
|---|---|
| Switch | The name the switch reports for itself. The chassis ID when the switch reports no name. **No LLDP heard** when the adapter heard no LLDP. **Unknown switch** when the switch sent LLDP with no name and no chassis ID. |
| Port | The port ID the switch reports. |
| Host | The host name. Click it to open the host. |
| Interface | The name of the network adapter, for example `eth0`. |
| MAC | The MAC address of the adapter. |
| Port description | The port description the switch reports. |
| VLAN | The PVID, then the VLAN list in brackets, for example `30 (30,40)`. |
| Link speed | The speed of the link, for example `1000 Mbps`. |
| Duplex | The duplex mode of the link. |
| Last seen | When FOG stored the row. |

The rows sort by switch, then port, then host, so the hosts of one switch stay
together. Click a column title to sort by that column.

**No LLDP heard** means the adapter had a link but the switch sent no LLDP.
LLDP is off on the switch, or the switch is an unmanaged switch.

### Filters

The filters are above the list. Each filter that you set narrows the list. The
search box matches six fields:

- the host name
- the MAC address
- the switch name
- the chassis ID
- the port ID
- the port description

| Filter | What it shows |
|---|---|
| Switch | The rows of one switch. Each switch shows with its number of hosts. **Unknown switch** and **No LLDP heard** are also in the list. |
| VLAN | The rows with that PVID. |
| Link speed | The rows with that link speed. |
| Group | The rows of the hosts in that group. |
| DHCP scope | The rows of the adapters with an IPv4 DHCP lease inside that scope. See [[#DHCP Leases]]. |
| Last seen | The rows that FOG stored more than 7, 30 or 90 days ago. Use it to find hosts that nobody scanned recently. |
| Changed | The adapters that moved to another switch or port in the last 7 or 30 days. An adapter seen only once is not a change. |

### Export

**Copy** and **CSV** take the rows on the current page. **CSV (All)** downloads
every row that the filters and the search match, as
`fog-network-topology-YYYYMMDD-HHMMSS.csv`. FOG adds a leading `'` to a cell
that starts with `=`, `+`, `@`, a tab or a carriage return. A `-` that is not
a plain number gets the same `'`. The `'` stops a spreadsheet from running the
cell as a formula.

### Connection history

The **Network Discovery** tab of a host also shows a **Connection history**
list. Open the host, click **History Items**, then click **Network
Discovery**. The list shows every switch and port where FOG found each network
adapter of the host. You can see it if you can open the host.

One row is one connection: one adapter on one switch port. When the next run
finds the adapter on the same switch and port, FOG updates **Last seen** on
that row. When the adapter is on another switch or port, FOG adds a row. When
it moves back, FOG adds another row. **No LLDP heard** is a connection too.

| Column | What it shows |
|---|---|
| Interface | The name of the network adapter. |
| MAC | The MAC address of the adapter. |
| Switch | The same as the Switch column of the Network Topology page. |
| Port | The port ID the switch reports. |
| Port description | The port description the switch reports. |
| VLAN | The PVID, then the VLAN list in brackets. |
| Link speed | The speed of the link. |
| First seen | The first run that found this connection. |
| Last seen | The most recent run that found this connection. |

The newest connection shows first. The upgrade to FOG 1.7.0 adds one row for
each connection that the Network Discovery tab shows at that time. Its First
seen and Last seen are the date of that result.

The setting **FOG_NETDISCOVERY_HISTORY_RETENTION_DAYS** is in **FOG Configuration
→ FOG Settings → Logging Settings**. It sets how many days FOG keeps a row
after its Last seen date. The default is 0, which keeps the rows forever.

## Routing and Relay

**Routing and Relay** helps you check that a routed network can get DHCP from
FOG through a relay. The page is read-only. Anyone who can open **DHCP Scopes**
can open it.

A relay (an `ip helper-address` on a router) sends the client's DHCP request to
FOG as a unicast packet. The packet carries the router's address on the client
network (the giaddr). FOG picks the **Relay** scope that holds that address and
sends the offer back to it. So three things must work: the router must forward
the request, FOG must serve the scope, and FOG must have a route back.

### Relay scopes

The **Relay scopes** table has one row for each IPv4 **Relay** scope. A
**Direct** scope is not listed. The page does not check IPv6 relay scopes. When
one exists, a note says so. If there is no Relay scope, the page links to
**DHCP Scopes**.

| Column | What it shows |
|---|---|
| **Scope** | The name and the subnet. |
| **Service state** | The state from **DHCP Scopes**: **Pending**, **Applied**, **Failed**, or **Disabled**. |
| **Return route** | The interface and gateway that the offer leaves by, for example `eth0 via 10.0.0.1`, or `eth1 (connected)`. FOG looks up the route to the scope's **Router**. If the scope has no router, it looks up the route to the scope's subnet. |
| **Leases** | The number of current leases inside the subnet, and the newest one. |
| **Result** | **No problem found**, or **Problem** with a list of what is wrong. |

The page reports these problems, each with its fix:

- FOG does not serve DHCP on this server, so it does not serve relay scopes.
- Nothing listens on UDP port 67, so the DHCP service is not running.
- The scope is disabled, or the service failed to apply it.
- The server has no route back to the scope router or the scope network.
- The return route uses an interface that is down.

The page cannot see the router or the server's firewall. So **No problem
found** does not prove that relayed DHCP works. If clients still get no
address, check the helper address on the router, and check that the firewall
allows UDP port 67.

**No route** means the offer cannot go back to the relay. **Cannot read
routes** means the page could not read the routing table. It does not mean
that the route is missing.

A scope with no leases shows a hint: no client has received an address from
it yet. A new scope has no leases until a client boots, so this is not a
problem. If clients do boot and still get no address, check the router's
helper address.

### Router settings

This card gives the relay address to set on each router interface that faces
a client network. The address is the FOG server's IPv4 address. The card shows
examples for Cisco IOS, Juniper, and Linux `isc-dhcp-relay`. The FOG server's
firewall must allow UDP port 67 from the relay. The installer opens that port
when FOG serves DHCP.

### Another DHCP server

Use this card when a DHCP server that is not FOG, for example Windows DHCP,
answers the clients of a routed network. When FOG does not serve DHCP, the card
is highlighted.

- **Option 66** (TFTP server) is the FOG server's IPv4 address.
- **Option 67** (boot file) depends on the client architecture and on the
  server's Secure Boot and boot delay settings. When FOG does not serve DHCP,
  the installer lists the option 67 file for each architecture in its settings
  summary, before the install starts.

>[!info] Applies to FOG 1.8 and later

The card shows a table of the option 67 boot file for each client type: BIOS,
UEFI 32-bit, UEFI x64, ARM64, and `default.ipxe` for the second request that
iPXE sends. Each row names the vendor class that the client sends, for example
`PXEClient:Arch:00007`. The names are the ones the installer recorded on this
server, so they include the Secure Boot and boot delay choices.

Two examples follow the table, with this server's address and boot files:

- **ISC dhcpd example**: a `next-server` line and the `class` blocks that the
  installer writes when FOG serves DHCP.
- **dnsmasq ProxyDHCP example**: the configuration from
  [ProxyDHCP with dnsmasq](https://docs.fogproject.org/en/latest/installation/network-setup/proxy-dhcp/), for a
  network where you cannot change the DHCP server.

Every site uses the same values. Clients load the boot file from the main
server. A site storage node serves only the FOS kernel and init, and the
files of WinPE media (see
[Boot files from site nodes](#boot-files-from-site-nodes) and
[WinPE media from site nodes](#winpe-media-from-site-nodes)).

The card leaves out the examples in two cases, and shows one line that says
why: the installer recorded no address for this server, or it recorded no
boot file names.

[DHCP server settings](https://docs.fogproject.org/en/latest/installation/network-setup/dhcp-server-settings/)
shows how to set the options on Windows DHCP and other servers.

## PXE Health

**Network → PXE Health** checks whether this server is ready to network-boot
clients. The page is read-only. It changes nothing and needs the
`settings.view` permission.

>[!info] Applies to FOG 1.7.0 and later
>Run the installer once after you update. The installer records the boot file
>names that the page checks. Until it runs, the boot file rows show **Unknown —
>re-run the installer**.

| Check | Passes when |
|---|---|
| TFTP, HTTP, HTTPS | The service listens. TFTP and HTTP fail when they do not listen. HTTPS warns. |
| TFTP root | The TFTP root directory exists and the web server can read it. |
| Boot files | The boot file for each client type (legacy BIOS, UEFI 32-bit, UEFI 64-bit, ARM64) exists in the TFTP root and is not empty. These are the same files that DHCP option 67 names. |
| default.ipxe | `default.ipxe` exists in the TFTP root and chains to `boot.php`. |
| FOS kernel and init | The kernel and init for x86_64 exist. A missing 32-bit or ARM file warns. |
| Web certificate | The HTTPS certificate is valid for more than 30 days. It warns at 30 days or fewer and fails when it has expired. |
| iPXE menu | Click **Check the iPXE menu**. The server requests its own `boot.php` at the web host setting (`FOG_WEB_HOST`, with an optional port) and the web root, as iPXE does. The check passes when the answer is an iPXE script. An empty web host setting, or one that is not a host name or address, fails and sends no request. |
| Secure Boot signatures | Not checked. Signature checks need root tools, so this page does not claim them. |

When FOG does not run DHCP, the page says so above the table. Set DHCP option
67 on your DHCP server to the boot file names that the page lists. These are the
names that the installer recorded at its last run.

A boot file that exists but that the web server cannot read shows a warning,
not a failure. The TFTP service runs as another user and can still serve it.

A pass on this page shows that the server side is ready. It does not prove
that a client boots: the client firmware, the network path, and Secure Boot
trust on the client are outside what the server can see.

The **PXE Health** card on the **Overview** page runs the file and service
checks only. It does not request the iPXE menu or connect to the HTTPS port.

## VLANs

>[!info] Applies to FOG 1.7.0 and later

**Network → VLANs** adds an 802.1Q VLAN interface to this server, so FOG can
serve an imaging network that reaches the server as a tagged VLAN. FOG only
adds an interface. It never changes or removes an interface that it did not
make.

To see the page, and to add, confirm or remove a VLAN, you need the
`network.vlan` permission. Give it only to administrators who may change the
server's network.

FOG makes a VLAN with netplan or with NetworkManager. On any other system,
for example ifupdown, the page says that VLANs are not supported and shows no
**Add** button.

### Add a VLAN

Click **Add VLAN**. Choose the parent interface, enter the VLAN ID (1 to
4094) and the server's address on that VLAN in CIDR form, for example
`172.30.0.2/24`. FOG sets an address only. It sets no gateway, no DNS server
and no default route on the VLAN.

Read the warnings in the dialog before you click **Apply**:

- The switch port of the parent interface must carry this VLAN tagged.
- The switch port's untagged (native) VLAN must stay the same. If it changes,
  the server's existing traffic stops.
- Add a VLAN only on a port you trust: a device on the VLAN can reach the
  server.
- A DHCP scope on this subnet starts to serve on the new interface.
- The dialog shows the address you are connected from. If the new subnet
  contains that address, the server's replies to you can leave through the
  new VLAN, and your session can drop. Confirm from a computer on another
  subnet.

### Confirm the change

The FOGNetworkServices service makes the change and then waits for you. A
yellow line shows above the table. It names the interface, for example **The new
VLAN enp0s8.30 waits for confirmation.** or **The removal of enp0s8.30 waits for
confirmation.** It also shows the time left, as **Seconds left to confirm: 90**.
Click **Confirm** in that line before the time ends.

If you do not confirm, the server undoes the change by itself. This protects
you when a change cuts you off: you cannot confirm, so the change rolls back.
The time to confirm is the `FOG_VLAN_CONFIRM_SECONDS` setting, 120 seconds by
default (60 to 600). A server that restarts before you confirm also undoes the
change.

### Remove a VLAN

You can remove only a confirmed VLAN that FOG made. Tick the row of that VLAN,
then click **Remove selected** below the table. The button works only when
exactly one row is ticked and that VLAN is confirmed. In the dialog, type the
interface name, for example `enp0s8.30`, to enable the button there. A removal
waits for **Confirm** in the same way as an add.

FOG refuses a removal in these cases:

- The interface carries the server's default route.
- Your own request arrived on that interface.
- The server cannot read its default route, or the IPv4 address your request
  arrived on. Connect over IPv4 to remove a VLAN.

### What the page checks

The page refuses an add, with a message, when:

- the VLAN interface already exists, or the parent is itself a VLAN;
- the address is the network or broadcast address of its subnet;
- the subnet overlaps a network on a local interface, a DHCP scope, or another
  VLAN that FOG made;
- another VLAN change is not finished yet.

Each request and each refusal writes a row to the audit log.

## DNS Names

>[!info] Applies to FOG 1.7.0 and later

**Network → DNS Names** shows the names this server answers to. Viewing the
page needs the `settings.view` permission. Adding or removing a name needs the
`network.dns` permission (see [Add or remove a server name](#add-or-remove-a-server-name)).

The **DNS Names** table shows what the installer configured:

| Row | Where it comes from |
|---|---|
| **Server name** | The server's host name (`NET_hostname`). |
| **Aliases** | The extra names (`PKI_san_dns_names`), from `--extra-server-name` or the installer's prompt. |
| **IPv4 addresses** | The addresses in the web server and the certificate (`PKI_san_ip_addresses`). |
| **IPv6 addresses** | The same list, when it holds an IPv6 address. The row shows only then. |

The installer uses these names for the web server's aliases and for the
names in the web certificate. The page reads a copy that the installer
writes to `/opt/fog/.fognetwork`. If the page says **Run the FOG installer
once to show these names**, the copy is not there yet. Run the installer once.

The **Certificate Names** table shows the names in the certificate that this
server serves over HTTPS. The page reads the certificate as a browser does, so
it shows an ACME or other external certificate too. The certificate can carry
more names than the table above, for example `fogserver` and `fog-server`.

A name or address that the certificate does not carry gets a **not in the
certificate** badge. A browser or a FOG client that uses that name gets a
certificate warning. To add the name to the certificate, add it on this page
(below), or run the installer again with `--extra-server-name`. Either way,
FOG issues a new web certificate with the name. Two limits apply:

- An ACME or other external certificate is not changed. Issue it again with
  the new name yourself.
- FOG's own Web CA permits only the names it was created with. If the new
  name is outside them, the installer prints a warning, and clients do not
  trust the certificate. The warning tells you how to create the CA again.

An address is compared only with the
certificate's IP addresses, and a name only with its DNS names. A wildcard
name such as `*.example.com` covers one label, for example `fog.example.com`.

If the page says **The certificate names are not available: nothing answered
HTTPS on this server**, the web server did not answer HTTPS on this server's
own port 443.

### Add or remove a server name

>[!info] Applies to FOG 1.7.0 and later

An administrator with the `network.dns` permission can add an extra server
name on this page, without running the installer. FOG adds the name to the web
certificate and to the web server's aliases. A name has no address family, so
it works for IPv4 and IPv6. Point the name at this server in your DNS (an `A`
record, an `AAAA` record, or both).

To add a name:

- Open **Network → DNS Names**.
- In **Names Added Here**, click **Add server name**.
- In the dialog, type the name in **Server name**, for example
  `fog.example.com`.
- Click **Add**.

If the page refuses the name, the dialog stays open and shows why.

The page stores the request, and the FOGNetworkServices service applies it
within about a minute. The **Recent name requests** table shows the result.
When the state is **Applied**, the certificate and the web server carry the
name.

The page refuses a name in these cases:

- The name is not a valid host name, is an IP address, or is longer than 253
  characters.
- The name is a wildcard such as `*.example.com`. Add each name.
- The server already has the name.
- FOG's Web CA does not permit the name. The message lists the domains the CA
  permits. Use a name under one of them. A name in a different domain needs a
  new Web CA, and only the installer can create one.
- FOG does not issue this server's web certificate, for example an ACME
  certificate. Add the name to that certificate instead.

To remove a name:

- In **Names Added Here**, tick the row of the name. You can remove one name at
  a time.
- Click **Remove selected**.
- The dialog shows the name and says **FOG issues the web certificate again
  without this name.** Click **Remove**.

FOG removes only a name that was added on this page. The server name, the names
`fogserver` and `fog-server`, and the names given to the installer cannot be
removed here.

#### Where each name lives

The table **Names Added Here** lists the names added on this page.

| Name | Saved in | How to remove it |
|---|---|---|
| Added on this page | `/opt/fog/.fognetwork` (`NET_extra_server_names`) | **Remove selected** in **Names Added Here** |
| Given to the installer (`--extra-server-name`) | `/opt/fog/.fogsettings` (`PKI_san_dns_names`) | Run the installer with a new `--extra-server-name` list |

Each install or update uses both lists. So a later update keeps a name that
was added on this page. Running the installer with a different
`--extra-server-name` list does **not** remove a name added on this page. Use
**Remove selected** for that name.

If the change fails, FOG puts the previous certificate and web server
configuration back. The request then shows **Failed** with the reason.

## DNS Records

>[!info] Applies to FOG 1.7.0 and later

**Network → DNS Records** adds local DNS records and conditional forwarders
to the DNS service that FOG runs. Viewing the page needs the `settings.view`
permission. Adding, editing, deleting, enabling and disabling a record need the
`network.dns` permission, the same as [[#DNS Names|DNS Names]]. Each change
writes a row to the audit log.

The page works only when FOG runs DHCP with the dnsmasq engine and dnsmasq
also serves DNS (the `--dnsmasq-dns` installer option, or **FOG DNS (dnsmasq)**
in the Network Settings). In any other case the page shows the reason above the
table and has no **Add DNS record** button:

| The page says | Cause |
|---|---|
| FOG does not manage DHCP on this server. | FOG does not run DHCP. |
| FOG DNS runs on the dnsmasq engine only, and this server uses another DHCP engine. | The DHCP engine is Kea or ISC DHCP. |
| FOG does not serve DNS on this server. Turn on "FOG DNS (dnsmasq)" in the Network Settings, and DNS records work. | DNS is off. |

The records that you saved stay in the table while DNS is off. They show
**Failed** with the reason. When you turn DNS on again, FOG applies them again
by itself.

### Record types

| Type | Fields | What FOG serves |
|---|---|---|
| **Host** | **Name**, **IPv4 address** and/or **IPv6 address** | The name answers with the address or addresses (a dnsmasq `host-record`). Give at least one address. |
| **Alias** | **Alias**, **Target** | The alias points at the target name (a dnsmasq `cname`). The target must be a host record on this page, or one of this server's own names. |
| **Forwarder** | **Domain**, **DNS server address** | FOG sends every question about the domain, and the names under it, to that DNS server (a dnsmasq `server=/domain/address`). |

A name is lowercase letters, digits and hyphens in labels of 63 characters or
fewer, joined by dots, with no dot at the end. The whole name has 253
characters or fewer. The last label is not all digits, so an address is never a
name. FOG accepts upper case and stores it as lower case. A host name or an
alias can have one label, for example `fileserver`. A forwarder domain can also
have one label, for example an Active Directory domain named `corp`.

Names that FOG does not know go to the DNS servers in the Network Settings.
This page does not set those servers. See [[#Network Settings|Network Settings]].

### Add, change or remove a record

- Open **Network → DNS Records**.
- Click **Add DNS record**.
- Choose the **Type**, fill in the fields, and click the save button.

To change records, tick their rows and use the buttons below the table. Use
**Edit selected** to change one record. Use **Disable selected** to keep records
in the table but stop FOG from serving them, and **Enable selected** to serve
them again. Use **Delete selected** to remove them after you confirm. See
[[#Work on the ticked rows]].

The page stores the record. The FOGNetworkServices service checks it again,
writes the DNS configuration, and applies it within about a minute. The
**State** column shows the result:

| State | Meaning |
|---|---|
| **Pending** | The service has not applied the record yet. |
| **Applied** | FOG serves the record. |
| **Failed** | FOG did not apply the record. The **Message** column gives the reason. |

A disabled record shows a dash in the **State** column.

### What the page checks

The page refuses a record, with a message, in these cases:

- A name, an address or a target is not valid, or a field is longer than 400
  characters. A host needs an IPv4 address, an IPv6 address, or both. An alias
  and a forwarder take one value, and no IPv6 address.
- A host or an alias has a name of this server: its host name, that name under
  the local domain, or the local domain itself. FOG answers for these names
  already.
- A host has the name of an alias, or an alias has the name of a host.
- An alias points at itself.
- The target of an alias is not a host record on this page and is not a name of
  this server. dnsmasq answers an alias only for a name that it holds itself.
- The domain of a forwarder is the local domain, or a name under it. FOG answers
  the local domain and never forwards it.
- The address of a forwarder is an address of this server. FOG would ask itself.
- A record of the same type with the same name exists.

Disabled records do not count in the rules for aliases, hosts and targets.

### Where the records live

The FOGNetworkServices service writes the enabled records to
`/opt/fog/.fogdnsrecords`. The installer and the network apply script both read
this file, so an install or an update keeps the records. The uninstaller removes
the file. Do not edit it by hand: the service writes it again.

Both the service and the installer check each line again before it becomes part
of the dnsmasq configuration. They skip a line that breaks a rule and print a
warning with the line number.

### Troubleshooting

**dnsmasq does not start and reports "duplicate CNAME".** A file that an
administrator put in the dnsmasq configuration directory defines an alias with
the same name as an alias on this page. dnsmasq refuses the whole configuration.
A change that you make on this page is rolled back, and the record shows
**Failed**. The installer reports "dnsmasq configuration failed validation
(dnsmasq --test)" and puts the previous dnsmasq configuration back. Remove the
alias from one of the two places.

## Network Settings

>[!info] Applies to FOG 1.7.0 and later

**Network → Settings** changes the DHCP, DNS and IPv6 router
advertisement settings that FOG's installer manages. You do not have to run the
installer again to change a pool, a router or a DNS server.

To see the page, you need the `settings.view` permission. To save it, you need
`settings.edit`.

### What you can change

The **Set by the installer** box shows three values that you cannot change on
this page: whether FOG manages DHCP, the DHCP engine (dnsmasq, Kea or ISC DHCP),
and the FOG interface. To change them, run the installer.

The form shows only the fields that the DHCP engine on this server uses:

| Field | dnsmasq | Kea | ISC DHCP |
|---|---|---|---|
| DHCP range start and end (IPv4) | yes | yes | yes |
| Router (IPv4) | yes | yes | yes |
| DNS servers for DHCP clients (IPv4, up to 4) | yes | yes | yes |
| Lease time | yes | yes | yes |
| NTP servers (IPv4, up to 4) | yes | yes | yes |
| DNS search domains (up to 6) | yes | yes | yes |
| DHCPv6 range start and end | yes | yes | no |
| DHCPv6 DNS servers | yes | yes | no |
| Stateless DHCPv6 | yes | no | no |
| SLAAC with the DHCPv6 range | yes | no | no |
| DHCPv6 addresses for network boot clients only | yes | yes | no |
| IPv6 router advertisements | yes | no | no |
| FOG DNS (dnsmasq) and Local domain | yes | no | no |

With dnsmasq in proxy DHCP mode, FOG gives out no IPv4 addresses. So the
IPv4 range, router, DNS, lease time, NTP and search domain fields do not show.

Leave a field empty to keep the engine's own value. The lease time is in
seconds, from 300 (5 minutes) to 2592000 (30 days). Empty keeps 6 hours for
IPv4. On Kea and ISC DHCP, the longest lease a client can ask for is twice the
lease time. The IPv6 range uses the same lease time.

Each list is separated by commas, with no spaces, for example
`192.168.1.1,192.168.1.2`. The search domains go to clients as DHCP option 119.

The page cannot be used in these cases:

- FOG does not manage DHCP on this server.
- The server is a storage node. Change the settings on the master node.
- `/opt/fog/.fognetwork` is missing. Run the installer once to write it.

### What the page checks

Each field accepts only its own type: an IPv4 address, a list of IPv4
addresses, an IPv6 address, a list of IPv6 addresses, a number of seconds, yes
or no, a domain name, or a list of domain names. A list must not repeat an
entry. The page refuses a value with a
quote, a space or another character that the field does not use. There is no
free-text field.

The page also checks the values against each other:

- The IPv4 range and the router must be in the subnet of the FOG interface.
  That subnet is the server address and the netmask that the installer saved,
  not the prefix the interface has now.
- The end of a range must not be before its start.
- Give both ends of the IPv6 range, or neither.
- Stateless DHCPv6 and an IPv6 range cannot be used together.
- IPv6 router advertisements need an IPv6 range or stateless DHCPv6.
- The local domain needs FOG DNS to be on.
- SLAAC needs an IPv6 range and IPv6 router advertisements. It cannot be used
  with stateless DHCPv6.
- **DHCPv6 addresses for network boot clients only** needs an IPv6 range. It
  cannot be used with stateless DHCPv6. On dnsmasq with IPv6 router
  advertisements on, it also needs SLAAC, so that the other clients get an
  address. With this option, only iPXE and UEFI PXE clients get a DHCPv6
  address. Other clients use SLAAC. See
  [DHCPv6 addresses for network boot clients only](https://docs.fogproject.org/en/latest/kb/how-tos/ipv6-network-boot/#dhcpv6-addresses-for-network-boot-clients-only).

On Kea, clearing the IPv6 range stops and disables `kea-dhcp6`, and moves its
configuration to `<file>.<timestamp>`. FOG does this only when it wrote that
file itself: the file carries `"generated-by": "FOG"`. A `kea-dhcp6`
configuration that you wrote is left as it is. A file that an installer before
FOG 1.7.0 wrote has no marker. Save an IPv6 range once, or run the installer, to
add it.

If a value fails, the page saves nothing. It marks each field that failed.

### What happens when you save

The web server never writes a DHCP file. A save stores a **request** in the
database. The **FOGNetworkServices** service, which runs as root on the master
node, applies the newest request on its next pass, within about 60 seconds:

- It checks the values again.
- It copies `/opt/fog/.fognetwork` to `/opt/fog/.fognetwork.bak`, then writes
  the new values to `/opt/fog/.fognetwork`.
- It runs the installer's own DHCP steps, which write the DHCP configuration
  and restart the DHCP service. These steps are the same ones that
  `installfog.sh` runs.
- If those steps fail, it puts back the old `.fognetwork` and runs them again.
  So the old configuration comes back.

The **Recent requests** table shows each request, who made it, its state and
the service's message:

| State | Meaning |
|---|---|
| Pending | Saved. The service has not taken it yet. |
| Applying | The service is applying it now. |
| Applied | The new settings are live. |
| Failed | The settings were not applied. The message says why. |
| Superseded | A newer save replaced it before the service took it. |

The service applies only the newest request. If you save twice before the
service takes the first request, the first one shows **Superseded**.

The DHCP steps rename the old DHCP configuration file to
`<file>.<timestamp>` each time they run, as the installer does. Remove old
copies when you no longer need them.

The next run of the installer reads `/opt/fog/.fognetwork`, so it keeps what you
saved on this page.

>[!note] "The settings were not applied: ... is not owned by root"
>The service runs the installer's files under `/opt/fog/lib` as root. So it
>refuses to run them if a user other than root can change them. It checks
>`/opt/fog/lib`, `/opt/fog/.fogsettings`, `/opt/fog/.fognetwork`,
>`/etc/fog/fog.conf`, and each directory above them. The message names the
>file and the problem.
>
>From FOG 1.7.0 the installer makes `/opt/fog/lib` and `/opt/fog/utils` owned
>by root, and writable by root only. Before 1.7.0, these copies kept the owner
>of the checkout that you installed from. Run the installer again to reset
>the owners.

>[!note] A request stays failed with "The service stopped while it applied this request"
>The FOGNetworkServices service stopped during an apply, for example at a
>restart. Check **Network Services** to see the state of DHCP now. Then save
>the settings again.

## Network Profiles

>[!info] FOG 1.7.0 and later
>Network profiles are new in FOG 1.7.0.

A **network profile** is one JSON file. It holds the network configuration of
this server. Use it to keep a copy, to restore the configuration after a
change that went wrong, or to copy the configuration to another server.

**Network** > **Profiles** has two cards: **Export** and **Import**. Restore
is an import of a profile that you exported earlier. FOG keeps no copy of its
own.

### What a profile holds

| Section | What it holds |
|---|---|
| `settings` | The values that the **Settings** page edits. |
| `scopes` | The DHCP scopes, with the registration profile and the chosen site storage nodes of each scope by name. A scope with no chosen nodes has no `storageNodes` key, so the file imports on a server older than 1.7.0. A scope with a storage group carries its name in `storageGroup` (FOG 1.8). A scope may not carry both `storageNodes` and `storageGroup`. |
| `reservations` | The reservations, with whether each is on or off. |
| `vlans` | The confirmed VLANs. |
| `menuLimits` | Which iPXE menu entry is limited to which scope. |

The file names each object. A scope has its name. A reservation has its
family and its client. A VLAN has its interface and its VLAN id. A menu limit
has the name of the menu entry and the name of the scope. The file has no
database id.

The file has no password, no key and no other value of `.fogsettings`. It
has no lease and no request queue. It does not hold the **DNS Names** list.
The file also has no host, image or snapin.

### Export

Click **Download profile**. You need the `settings.view` permission. The
**VLANs** section is in the file only if you also have the `network.vlan`
permission. If you do not, the file names the section in `omitted`.

### Import

You need the `settings.edit` permission.

1. Click **Browse**. Choose the file.
2. Click **Preview**. FOG reads the file and writes nothing.
3. Read the result. Click **Apply** to write it.

The preview checks each object with the check that the page of that object
runs when you save it. Each object has one of four results:

| Result | Meaning |
|---|---|
| Add | The server has no such object. The import adds it. |
| Change | The server has the object with other values. The preview shows each value that changes, old and new. |
| Same | The server already has this object. The import does nothing. |
| Refused | The object is not valid on this server. The preview gives the reason. The import skips this object and continues with the others. |

An object is refused, for example, when its address is outside every subnet
of this server. It is also refused when it names a registration profile, a
storage node or a menu entry that this server does not have. Its section needs a permission that
you do not have. The preview then shows the reason.

When you click **Apply**, FOG reads the file again and checks it again. It
writes that result. It does not write the preview that you saw.

**The import never deletes.** A scope, a reservation, a VLAN or a menu limit
that is on the server and not in the file stays. A menu limit is added to the
limits that the menu entry has. The import does not remove one.

>[!warning] A first menu limit hides the entry on other networks
>A menu entry with no limit shows on every network. When the import adds the
>first limit to such an entry, the entry stops showing on networks other than
>its limited ones. The preview marks each such entry with this note: "This
>entry will stop showing on networks other than its limited ones."

The import writes like the pages do:

- A scope or a reservation is stored as a row. The **FOGNetworkServices**
  service applies it in its next pass, as in [[#DHCP Scopes|DHCP Scopes]].
- The settings are stored as a settings request. The service applies it as in
  [[#What happens when you save|What happens when you save]].
- A VLAN is stored as a request. The service makes it. Then you have the
  confirm time to click **Confirm** on the **VLANs** page. If you do not, the
  server undoes it. The import never confirms a VLAN for you.

Each change keeps the backup and the roll back that the service already makes
for that kind of change.

| Section | Permission to import it |
|---|---|
| Settings, scopes, reservations | `settings.edit` |
| VLANs | `network.vlan`, as well as `settings.edit` |
| Menu limits | `ipxe.edit`, as well as `settings.edit` |

The import writes one audit row for each object. It writes one more row for
the import, with the counts of each section.

### Rules to know

- The settings of the file must match the DHCP engine of this server. The file
  holds the keys of the engine that exported it. If the engines differ, the
  preview refuses the settings and names each key.
- One VLAN change can be in flight at a time. If the file has two new VLANs,
  the preview adds the first and refuses the second. Confirm the first. Then
  import the file again.
- A direct scope on a new VLAN is refused until you confirm the VLAN. Import
  the file again after you confirm it.
- On a server that does not manage DHCP, each scope imports as a
  [[#Site-only scopes|site-only scope]]: FOG reads only its site fields. A
  scope with no range imports as a disabled site-only scope on any server.
- A scope is found by its name. A reservation is found by its family and
  client. A scope that you renamed on the server is a new scope to the import.
- A menu entry that a registration profile manages keeps the networks of that
  profile. The import refuses a limit on it.
- The file must be at most 1 MiB, with at most 4096 objects in a section.
