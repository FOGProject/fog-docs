---
title: Searching from the Sidebar
aliases:
    - Searching from the Sidebar
    - Sidebar Search
    - Universal Search
description: how the search box at the top of the FOG sidebar finds pages and records, and what each group in its results means
context_id: sidebar-search
tags:
    - management
    - web-management
    - web-ui
---

# Searching from the Sidebar

>[!info] Applies to FOG 1.6 and later
>The **Pages** group came in a FOG 1.6 patch on 2026-11-30. Earlier builds
>show the record groups only.

The **Search** box at the top of the sidebar searches all of FOG at once. Type
one or more letters. A list opens under the box, with the results in groups.

## Pages

The first group is **Pages**. It lists the sidebar menu entries whose name
contains what you typed. Each entry shows the menu it is under. For example,
`host` gives:

- Hosts › List All Hosts
- Hosts › Pending Hosts
- Reports › Host Product Keys

Before FOG 1.9, the list also shows **Hosts › Create New Host**. In FOG 1.9 and
later, the menu has no such entry. To create a host, open the host list and
click **Add**.

Select an entry to open that page. Use this when the sidebar is long or your
screen is small. You do not have to open the menu to find a page.

The **Pages** group shows only the pages that your sidebar shows. If your role
does not give you a page, the search does not find it. The external links under
**RESOURCES** (Donate, News, Forums, Documentation) are not in the group.

The group shows at most ten pages. Type more letters to find a page that is
not in the list.

## Records

Below **Pages**, there is one group for each kind of object that has a match:
hosts, groups, images, snapins, settings, and the others. Each group shows the
first five records whose name contains what you typed. Select a record to open
its edit page.

The last line of each group, **See all results**, opens the full list for that
kind of object, filtered by what you typed.

The **settings** group also matches a setting's category. Type a category
name, for example `Rebranding`, to get the settings in that category. **See all
results** opens **FOG Configuration → FOG Settings** with every setting of that
category shown. The search box on the FOG Settings page matches category names
the same way.

To search one list by column instead, see [[filtering-lists|Filtering Lists]].
