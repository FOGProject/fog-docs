---
title: Quick Registration Profiles
aliases:
    - Registration Profiles
    - Quick Registration Profiles
    - regprofile
description: Named quick registration settings. Each profile has its own host name mask, counter, image and groups, and an iPXE menu item picks one with regprofile=slug
context_id: registration-profiles
tags:
    - 1_6-changes
    - management
    - web-management
    - quick-registration
    - ipxe
---

# Quick Registration Profiles

>[!info] Applies to FOG 1.6 and later
>Quick registration profiles do not exist in FOG 1.5.

A **registration profile** is a named set of quick registration settings.
Without profiles, quick registration has one host name mask, one counter, one
image and one set of groups. Every iPXE menu item shares them. With profiles,
each lab or room gets its own set. An iPXE menu item picks the profile.

For the global settings, see
[[1.6/management/web/hosts#Method 2 Adding a new host via Quick Registration|Host Management]].

## Where to find it

Select **Registration Profiles** in the sidebar. The list shows these columns:

| Column | What it shows |
| --- | --- |
| Name | The profile name |
| Slug | The short name that the iPXE menu item uses |
| Hostname Mask | The host name pattern |
| Enabled | Whether the profile accepts registrations |

Use **Create New Registration Profile** to add a profile. Select a profile in
the list to edit it. The edit page has a **General** tab and a **Group
Association** tab.

## The fields

| Field | What it does |
| --- | --- |
| Name | The name shown in the list. |
| Slug | The name that the boot option uses. It holds lower case letters, digits and hyphens. It starts with a letter or a digit. It has 64 characters at most. Each slug is unique. |
| Description | A free text note. |
| Hostname Mask | The host name pattern. Each `*` is one digit of the host number, padded with zeros. `LAB-A-***` names the first host `LAB-A-001`. The mask needs at least one `*`. |
| Next Number | The number that the next registration receives. See [[#The counter|The counter]]. |
| Image | The image that new hosts receive. It is optional. The image must exist. |
| Collect BIOS Product Key | Stores the BIOS product key of each new host. |
| Deploy after registration | Starts imaging the host after it registers. |
| Enabled | A disabled profile refuses registrations. See [[#Unknown or disabled profiles|Unknown or disabled profiles]]. |
| Boot options | Shown on the edit page only. It is the line to paste into the iPXE menu item. |

On the **Group Association** tab, select the groups that new hosts join. Each
group must exist.

FOG refuses to save a profile with a bad slug, a duplicate slug, a mask with no
`*`, or an image or group that does not exist. The message names the problem.

## Permissions

Four permissions control the page. Set them on a role. See
[[roles|Roles & Permissions]].

| Permission | What it allows |
| --- | --- |
| `regprofile.view` | See the list and open a profile |
| `regprofile.create` | Create a profile |
| `regprofile.edit` | Change a profile, its groups and its counter |
| `regprofile.delete` | Delete a profile |

The REST API uses the same permissions. The route class is `regprofile`.

## The counter

Each profile has its own **Next Number**. The counter of one profile never
changes the counter of another profile, or the global
`FOG_QUICKREG_SYS_NUMBER` setting.

The counter moves in two cases only:

- A host registers with the profile. The host takes the current number, and the
  counter moves up by one. Two hosts that register at the same moment never
  receive the same number.
- You change **Next Number** on the profile page, and you save.

Saving other fields never moves the counter.

When you change **Next Number**, FOG checks that the counter still holds the
value that the page showed when it loaded. If a registration moved the counter
meanwhile, FOG refuses the change. The message says the number changed after
the page loaded, and shows the current number. The other fields are saved. Reload
the page, and set the number again.

>[!note] REST API
>A `PUT` to a profile that sends `nextNumber` is accepted, and FOG ignores the
>value. Change the counter on the profile page.

## Use a profile from an iPXE menu item

The default **Quick Registration and Inventory** menu item (`fog.reg`) has the
menu parameter `mode=autoreg`. To use a profile, add `regprofile=<slug>` next
to it:

```
mode=autoreg regprofile=lab-a
```

The **Boot options** line on the profile edit page shows the exact text.

1. Select **iPXE Menu** in the sidebar.
2. Create a menu item, or edit one. Do not change the item that other labs use.
3. Put the line in the **Menu Parameters** box.
4. Save the menu item.

Create one menu item for each profile. See
[[kb/customization/ipxe-menu-variables|iPXE Menu Variables]] for the other
things that Menu Parameters can hold.

With no `regprofile` in the parameters, the global `FOG_QUICKREG_*` settings
apply, as before.

## FOS requirement

The boot option works only with FOS that sends the slug to the server. You need
FOS from
[FOGProject/fos#218](https://github.com/FOGProject/fos/pull/218) or later. An
older FOS does not send the slug. The server sees no profile, and it uses the
global `FOG_QUICKREG_*` settings.

## Unknown or disabled profiles

If the slug does not match a profile, or the profile is disabled, FOG refuses
the registration. FOS shows this message:

```
Registration profile "<slug>" does not exist or is disabled.
```

FOG never falls back to the global settings in this case. A host that is named
and imaged by the wrong rules is worse than a stopped registration. To fix it,
correct the slug in the menu item, or tick **Enabled** on the profile.
