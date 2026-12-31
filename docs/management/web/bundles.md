---
title: Bundles
aliases:
    - Bundles
    - Bundle Management
description: Name a list of software, snapins and printers once, and grant it to many groups or hosts
context_id: bundles
tags:
    - 1_6-changes
    - management
    - web-management
    - bundles
    - software
    - snapins
    - printers
    - groups
---

# Bundles

>[!info] FOG 1.6 and later
>This page describes a feature introduced in FOG 1.6. FOG 1.5 has no
>bundles and no equivalent.

A bundle is a named list of software entries, snapins and printers. A group
or a host grants the bundle. Each host then gets every item in the bundle.

## What a bundle is

You name the list once. You grant it to as many groups and hosts as you
need. When you change the list, every group and host that grants it gets the
change at its next check-in.

One item can sit in many bundles. One bundle can hold software, snapins and
printers together.

You choose how to cut your bundles. Some examples:

- By grade, for example "Grade 6".
- By department, for example "Finance".
- By lab, for example "CAD lab".
- By role, for example "Baseline" for the items every host needs.

A group can grant more than one bundle. For example, the group
`Aula_Destrezas` grants "Baseline" and "CAD lab". You add one item to
"Baseline". Every group that grants "Baseline" gets the item.

A bundle does not hold modules or power schedules. A bundle cannot hold
another bundle.

Bundles do not change tasking, multicast, image assignment or site
membership. Those features read host groups only.

## Create a bundle

1. Open **Bundles** in the main menu.
2. In FOG 1.9 and later, **Bundles** opens the list. Click **Add**. In earlier
   versions, click **Create New Bundle**.
3. Enter the **Bundle Name**. The name must be unique.
4. Enter a **Description**. The description is optional.
5. Save the form.

In FOG 1.9 and later, the dialog closes and the list updates. Open the new
bundle from the list. In earlier versions, the bundle page opens. The bundle
page has these tabs:

| Tab | What it does |
|---|---|
| **General** | Edits the name and the description. Deletes the bundle. |
| **Software** | Lists the software entries in the bundle. |
| **Snapins** | Lists the snapins in the bundle. |
| **Printers** | Lists the printers in the bundle. |
| **Granted to** | Lists the groups and hosts that grant the bundle. |

### Add software

1. Open the **Software** tab.
2. Click **Link software**. Select the entries to add.
3. Set the **Action** of each entry. Use **Install** to keep the package
   present. Use **Uninstall** to keep it absent. Use **Inherit** to set
   no action in this bundle.
4. Drag the rows to set the order.
5. Click **Save changes**.

Nothing changes until you click **Save changes**.

A bundle sets the action for its own hosts. A direct link on the host or the
group wins over the bundle. See [[#What a host gets]].

### Add snapins and printers

1. Open the **Snapins** tab or the **Printers** tab.
2. Select the items to add. Click **Add selected**.
3. Set the order in the **Snapin Run Order** card or the **Printer Order**
   card. Click **Save order**.
4. To remove an item, select it and click **Remove selected**.

Adding a snapin to a bundle does not run it. Deploy the snapin from the
**Tasks** tab when you want it to run. Order only changes how snapins run when
*Abort snapin sequence on failure* is on for the task.

A bundle never sets the default printer. Set the default printer with a direct
link on the host or the group.

## Grant a bundle

You grant a bundle from a group, from a host, or from a hardware model. A
model grants a bundle to every host of the model. See
[Hardware Models](https://docs.fogproject.org/en/latest/management/web/hardware-models/#bundles). The steps below
are for a group or a host.

1. Open the group or the host.
2. Open **Associations**, then the **Bundles** tab.
3. Select the bundles to add. Click **Add selected**.
4. Set the order in the **Bundle Order** card. Click **Save order**.

You can also click **Create New Bundle** on this tab. FOG creates the bundle
and you can then add it.

A host gets the items of a bundle that its group grants. This includes hosts
you add to the group later. The host needs no other change.

To stop a grant, select the bundle on the same tab and remove it.

## What a host gets

FOG works out the list for each host at each check-in. It reads the sources
in this order:

1. The items linked directly to the host.
2. The items linked directly to each group of the host.
3. The bundles that the host grants, in the host's bundle order.
4. The bundles that each group of the host grants, in the group's bundle
   order.
5. The bundles that the hardware model of the host grants, in the order you
   added them. FOG skips a grant with an OS that the host's image does not
   have. This source applies to FOG 1.9 and later.

Inside a bundle, the items keep the order you set on the bundle.

An item appears once. FOG keeps its first position. A direct link therefore
wins over a bundle.

For software, the first source that sets an action decides it. The action
follows the same order as the list above.

The host's **Software** tab shows the source of each action. An action that a
bundle set reads "(bundle `<name>`)", with the name of the bundle.

Example. The host H is linked directly to software S1. The group G of H is
linked directly to S2 with the action Uninstall. G also grants the bundle B.
B holds S2 with the action Install, and S3. H gets S1, S2 and S3. S2 has the
action Uninstall, because the direct link on G wins.

## The Granted to tab

The **Granted to** tab of a bundle lists the groups and the hosts that grant
it. From FOG 1.9 it also lists the hardware models that grant it, in the card
**Hardware models that grant this bundle**. The tab is read only.

A site-limited admin sees only the groups and hosts in their own sites. The
tab shows one more line with the number of the others, for example "2 more
outside your sites".

## Delete a bundle

Open the **General** tab of the bundle. Click **Delete**.

FOG removes the bundle, its list of items and every grant of the bundle. FOG
does not delete the software entries, the snapins or the printers. They stay
in their own pages and in every other bundle that holds them.

A group or host that granted the bundle no longer gets its items. An item
that the host also gets from a direct link stays.

## Bundles shared across sites

A bundle is global, like a software entry. A group or a host in any site can
grant it. A change to a bundle reaches every host that gets the bundle. So
FOG limits what a site-limited admin can change.

A bundle is shared across sites when it is granted to a group or a host
outside your sites. A group is outside your sites when it has a member
outside them. For this bundle, you cannot do these things:

- Add an item.
- Remove an item.
- Change the order of the items.
- Change the action of a software item.
- Delete the bundle.

You also cannot unlink the bundle from a group or a host outside your sites.
You cannot unlink it from a group that has hosts outside your sites.

The bundle page shows a callout: "This bundle is granted to hosts outside
your sites. Only an administrator with access to those sites can change its
items or delete it." The controls that make these changes are disabled.

You can still do these things:

- Edit the name and the description.
- Link the bundle to your own groups and hosts.
- Unlink the bundle from your own groups and hosts.

Why: a change to a shared bundle reaches the hosts of every site. A
site-limited admin must not change the software, snapins or printers of a
site they cannot access.

What to do:

- Make a copy of the bundle for your site. Create a new bundle, add the items
  you need, and grant it to your groups and hosts. Then unlink the shared
  bundle from them.
- Or ask an administrator with access to all those sites to make the change.

A user with access to all sites has no such limit. For site scoping in
general, see [[site-scoping|Site Scoping]].

## See also

- [Group Management](https://docs.fogproject.org/en/latest/management/web/groups/) — what a group grants to its
  members.
- [[software|Software Management]], [[snapins|Snapin Management]] and
  [[printers|Printer Management]] — create the items that a bundle holds.
- [[group-shared-state|Group Shared State]] — the detail of resolution order
  and precedence.
