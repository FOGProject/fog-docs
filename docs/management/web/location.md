---
title: Location Plugin
aliases:
    - Location
    - Location Plugin
    - Move from Location to scopes
description: The Location plugin is retired in FOG 1.8 and removed in FOG 1.9. Network scopes send each client to its own site. This page tells you what moved and how to move from Location.
context_id: location-plugin
tags:
    - 1_9-changes
    - management
    - web-management
    - web-ui
    - plugins
    - network
    - storage
---

# Location Plugin

>[!warning] Retired in FOG 1.8
>Network scopes now do the job of the Location plugin, by the client's address. The plugin still works in 1.8. FOG 1.9 removes it. See [[#Move from the Location plugin]].

This page describes FOG 1.8, except for the section below for FOG 1.9.

## Move from the Location plugin

>[!info] Applies to FOG 1.9 and later

FOG 1.9 removes the Location plugin. A site on **Network → DHCP Scopes** replaces
a location. The upgrade converts your locations one time.

Before you upgrade, turn on the plugin and the plugin system
(`FOG_PLUGINSYS_ENABLED`). The upgrade converts the data only when both are on.

What the upgrade does:

- It makes one [site with no network](https://docs.fogproject.org/en/latest/management/web/network/#sites-with-no-network) from each location.
- It pins the hosts of the location to the site. It replaces a pin that a host
  already has.
- It gives the site the storage node of the location. With no storage node, it
  gives the site the storage group.
- It copies the boot files setting.
- It removes the plugin, its role permissions and the setting
  `FOG_SNAPIN_LOCATION_SEND_ENABLED`. Your rows stay in the `location` and
  `locationAssoc` database tables.

The upgrade does not convert a location whose node and group are both gone. Its
hosts keep the site that they have.
FOG manages at most 256 scopes. Past that number, the upgrade converts no more
locations that have no hosts. The **DHCP Scopes** page then saves no scope until
you delete some.

A host in more than one location gets one site. It is the last linked location
that gave a storage node.

After the upgrade, open the **Audit Log** and find the row **Locations**. It
says what was not converted and which pins were replaced.

A site differs from a location:

| Subject | A site in FOG 1.9 |
|---|---|
| Snapins | A host gets the snapin from the site node only if the node is in a storage group of the snapin. For the FOG Agent, the node must also serve HTTPS with a valid pin. If not, the master node of the group sends it. |
| Deploy | FOG uses the site node only if it is enabled, online and in a storage group of the image. If not, FOG chooses a node as for a host with no site. |
| Capture | The site node takes a capture only if it is the master of a storage group of the image. |
| Boot files | The site node sends them only if its address is an IP address and the main server checked its files. If not, the main server sends them. |
| HTTP or HTTPS | A site cannot choose the protocol. |
| Storage node with no valid storage group | The location had no effect on a task. Its site has one. |
| Storage group with no enabled node | The site has no node. Its hosts use no other site, even when their address is in one. |
| Full Host Registration | It still asks for a location. It offers the sites with no network. FOG chooses a site with a network by address. |
| Host CSV file | It has no `location` label. |

## Overview

The Location plugin sends a host to the storage node of its site. You put each host in a location by hand, and the location names a storage group or a storage node.

In FOG 1.8, a [network scope](https://docs.fogproject.org/en/latest/management/web/network/#dhcp-scopes) does the same job by address. A client whose address is in a scope uses the site storage nodes of that scope. You do not set anything on the host.

>[!info] Location form
>With fog-plugins v1.6.46 or later, the location form shows and requires
>**Storage Group** only while no **Storage Node** is set. A storage node brings
>its own storage group, and FOG saves that group.

## What moved to network scopes

Set each of these on **Network** > **DHCP Scopes**, on the scope of the site:

| Location did | A scope does it with | Docs |
|---|---|---|
| Deploy an image from the site's node | The scope's site storage nodes (FOG 1.7 and later) | [Storage nodes for a scope](https://docs.fogproject.org/en/latest/management/web/network/#storage-nodes-for-a-scope) |
| Multicast from the site's node | A child session on the site node (FOG 1.8) | [Multicast](https://docs.fogproject.org/en/latest/management/web/multicast/) |
| Kernel and init from the site's node (**Kernels/Inits from location**) | **Serve boot files from site nodes** (FOG 1.8) | [Boot files from site nodes](https://docs.fogproject.org/en/latest/management/web/network/#boot-files-from-site-nodes) |
| Snapins from the site's node | The scope's site storage nodes (FOG 1.8) | [Snapins from site nodes](https://docs.fogproject.org/en/latest/management/web/network/#snapins-from-site-nodes) |
| Use the least-loaded node of a storage group | **Site nodes from storage group** on the scope (FOG 1.8) | [Storage nodes for a scope](https://docs.fogproject.org/en/latest/management/web/network/#storage-nodes-for-a-scope) |
| Capture to the master node of the site | The host's site master takes the capture when it is the master node of one of the image's storage groups (FOG 1.8) | [Where a capture goes](https://docs.fogproject.org/en/latest/management/web/network/#where-a-capture-goes) |

A scope does not need FOG to run DHCP for the site. A [site-only scope](https://docs.fogproject.org/en/latest/management/web/network/#site-only-scopes) only names the subnet and its nodes.

## What Location still does

**A host whose site is not its address.** From FOG 1.8, pin the host on its **General** tab with **Site scope**. See [Pin a host to a site scope](https://docs.fogproject.org/en/latest/management/web/network/#pin-a-host-to-a-site-scope). A host in a location still uses the location, even when it has a pin or its address is in a scope.

Remove each host from its location, and the scope decides for it. The migration helper moves each host to its new scope, or pins it to its site when no new scope covers it. See [[#What Move hosts does]].

These Location features have no scope equivalent:

| Feature | What happens without Location |
|---|---|
| The pin of a host to a site | **Site scope** on the host (FOG 1.8). Take the host out of its location after you set it. |
| **Storage Node Protocol** on a location | A scope follows the scheme of the boot. See [HTTPS](https://docs.fogproject.org/en/latest/management/web/network/#https). |
| The Location report | No scope report lists the hosts by site. |

## VPN clients

A VPN gives its clients addresses from a pool. Add a site-only scope over that pool, with the storage nodes of the main site as its site nodes. Agents on the VPN then use the main site's nodes. You do not need the Location plugin for this.

A client does not image over a VPN, because PXE needs the client's own network segment.

## Move from Location to scopes

The plugin proposes one site-only scope for each network of each location. You choose which proposals to create.

1. Go to **Location Management**.
2. Click **Propose scopes from locations**. This button shows only if you have the permission to change settings (`settings.edit`), which is the same permission that **Network** > **DHCP Scopes** needs.
3. Read the proposals. Each row is one location and one network:
    - **Network** comes from the addresses that the location's hosts last checked in from. FOG proposes the `/24` of each IPv4 address and the `/64` of each IPv6 address.
    - **Hosts** is the number of the location's hosts in that network. A host that never checked in has no address, and FOG proposes nothing for it.
    - **Site nodes** is the storage node of the location. A location with only a storage group proposes that group, so the scope reads the group's enabled nodes at each boot (FOG 1.8; older versions copy the enabled nodes).
    - **Boot files from site nodes** is **Yes** when the location has **Kernels/Inits from location** on. The new scope then has **Serve boot files from site nodes** on.
    - A row that overlaps a scope you already have shows the reason, and you cannot select it.
4. Change the **Prefix** or the **Name** of a row if you need to. For example, use `/22` for a site that has four `/24` networks, and do not select the other three rows.
5. Leave **Move hosts** checked, or clear it for a row whose hosts must stay in the location. See [[#What Move hosts does]].
6. Check **Create** on each row to create.
7. Click **Create selected scopes**.

FOG creates each scope as a site-only scope. The message says how many scopes it created, how many hosts it took out of their location, and how many hosts it pinned to their site. If a host cannot leave its location, the message also gives the number of those hosts. Location still decides for them.

After you create the scopes, check them on **Network** > **DHCP Scopes**.

### What Move hosts does

A host in a location ignores every scope. So a new scope does nothing for a host until the host leaves its location.

With **Move hosts** checked, FOG takes hosts out of the location after it creates the scope. It takes each host of that location whose last address is inside the new scope's network. The scope then decides for those hosts.

FOG also pins each host that the moves leave behind, with any address or none. It sets **Site scope** on the host to the lowest new scope of its location, and takes the host out of the location. A host that you moved is not pinned again.

For example, the location `Annex` has three hosts: `10.1.1.20`, `10.1.1.21` and `10.7.7.7`. You create the scope `10.1.1.0/24` with **Move hosts** checked. The first two hosts leave `Annex`. The host at `10.7.7.7` is at another site. It gets the pin of `Annex 10.1.1.0/24` and leaves `Annex`.

The helper also proposes a row for `10.7.7.0/24`, because a host of `Annex` checked in from there. Do not create that row for a roaming host. If you create it with **Move hosts** checked, the host moves to that scope and has no pin.

Clear **Move hosts** on a row to keep only the hosts of that row's network in the location. FOG still pins the other hosts of the location if another row of it has **Move hosts** checked.

FOG takes hosts out only when the scope was created. A row that fails changes no host.

Two locations can have hosts on one network. Then only the first location's row can create the scope, and the other row overlaps it. No host of the other location moves to that scope. If the scope should decide, take those hosts out on that location's **Hosts** tab. To put a host back, add it to the location again on the location's **Hosts** tab.

A location gets no pin when no row of it can be created with **Move hosts** checked. This happens when all its hosts have no address, or when its only network is in the scope of another location. Set **Site scope** on each of its hosts, then take them out of the location on its **Hosts** tab.

## Uninstall

On FOG 1.8, uninstall stops while any host is in a location. It also stops when Location cannot count its host links. It deletes and drops nothing in that case.

The message reads "Location still links N host(s). Run Move from Location to scopes, or remove the hosts from their locations, then uninstall." It ends with "Activate Location again to run the helper."

To uninstall, do these steps:

1. Activate Location again, if the plugin is inactive.
2. Run [[#Move from Location to scopes]], or remove the hosts from their locations by hand.
3. Uninstall Location again.

With no host in a location, uninstall works as before.
