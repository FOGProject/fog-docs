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
    - 1_7-changes
    - management
    - web-management
    - quick-registration
    - ipxe
---

# Quick Registration Profiles

>[!info] Applies to FOG 1.7 and later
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

To add a profile in FOG 1.9 and later, click **Add** on the list. In earlier
versions, use **Create New Registration Profile**. Select a profile in
the list to edit it. The edit page has a **General** tab and a **Group
Association** tab.

## The fields

| Field | What it does |
| --- | --- |
| Name | The name shown in the list. |
| Slug | The name that the boot option uses. It holds lower case letters, digits and hyphens. It starts with a letter or a digit. It has 64 characters at most. Each slug is unique. |
| Description | A free text note. |
| Hostname Mask | The host name pattern. Each `*` is one digit of the host number, padded with zeros. `LAB-A-***` names the first host `LAB-A-001`. The mask needs at least one `*`. |
| Next Number | The number that the next registration receives. See [[#The counter\|The counter]]. |
| Image | The image that new hosts receive. It is optional. The image must exist. |
| Collect BIOS Product Key | Stores the BIOS product key of each new host. |
| Deploy after registration | Starts imaging the host after it registers. |
| Shutdown after deployment | FOG 1.9 and later. Off by default. It shows only when **Deploy after registration** is on. See [[#Shut down after the deployment\|Shut down after the deployment]]. |
| Enabled | A disabled profile refuses registrations. See [[#Unknown or disabled profiles\|Unknown or disabled profiles]]. |
| Manage iPXE menu entry | On by default. FOG keeps one iPXE menu entry for the profile. See [[#The menu entry\|The menu entry]]. |
| Boot options | Shown on the edit page only. It is the line for the iPXE menu entry. FOG puts it in the entry when **Manage iPXE menu entry** is on. |

On the **Group Association** tab, select the groups that new hosts join. Each
group must exist.

FOG refuses to save a profile with a bad slug, a duplicate slug, a mask with no
`*`, or an image or group that does not exist. The message names the problem.

## Shut down after the deployment

>[!info] Applies to FOG 1.9 and later

Turn on **Shutdown after deployment** to power off each computer when its image
is on it. Use it, for example, when several laptops share one USB network
adapter.

![[registration-profile-shutdown.png|The General tab of a registration profile. Deploy after registration is on, and Shutdown after deployment is on below it]]

- It applies only to the deployment that the profile starts. The host and its
  later tasks do not change.
- The computer powers off after the post-download script and the hostname change
  are done and the server has recorded the task as complete.
- Do not call `shutdown` in a post-download script. The script runs before the
  hostname change and before the task is complete.
- Snapins of the host run when Windows starts the next time.

>[!warning] A computer that is off is not always done
>A failed deployment can power off the computer too. When a computer is off,
>check its task in FOG before you use the computer. FOS shows the error for one
>minute and sends it to the server.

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

## The menu entry

When **Manage iPXE menu entry** is on, FOG creates one iPXE menu entry for the
profile and keeps it current. You do not edit the **iPXE Menu** page to use the
profile. The box is on by default, on the create page and on the edit page.

FOG creates the entry when you save the profile. A profile that existed before
this feature gets its entry the next time you save it.

| Entry field | Value |
| --- | --- |
| Menu Name | `fog.reg.<slug>` |
| Menu Description | `Register: <profile name>` |
| Boot Options | `mode=autoreg regprofile=<slug>` |
| Menu Parameters | Empty |
| Show with | **Not Registered Hosts** while the profile is enabled. **Do not list on menu** while the profile is disabled. |
| Display Order | Directly after **Quick Registration and Inventory** (`fog.reg`) |

What each change to the profile does to the entry:

| Change on the profile | Change to the entry |
| --- | --- |
| Rename the profile | FOG replaces the description with `Register: <profile name>`. |
| Change the slug | FOG updates the name and the boot options. |
| Any other change | FOG updates the name and the boot options, and empties the parameters. It keeps the description. |
| Clear **Enabled** | FOG sets **Show with** to **Do not list on menu**. |
| Tick **Enabled** | FOG sets **Show with** to **Not Registered Hosts**. |
| Clear **Manage iPXE menu entry** | FOG deletes the entry. |
| Delete the profile | FOG deletes the entry. |

FOG writes the description when it creates the entry, and again only when you
rename the profile. If you edit the description on the entry, a save that does
not rename the profile keeps your text. A rename replaces it.

FOG sets **Show with** only when you change **Enabled**. If you set **Show with**
by hand on the entry, a save that does not change **Enabled** keeps your value.
FOG sets the display order once, when it creates the entry. It never changes the
order again, so you can move the entry on the **Boot Menu Order** page.

FOG refuses to save the profile if another menu entry already has the name
`fog.reg.<slug>`. The message names the entry. Rename or delete that entry, or
change the slug. FOG never takes over or changes an entry that it did not
create.

FOG changes only the entry that it created for the profile. A menu entry that
you made by hand is never changed or deleted, even if it has the same
boot options.

On the **iPXE Menu** page, the edit page of a managed entry shows the name, the
parameters and the boot options as read-only, with the note "Managed by
registration profile". Change the profile instead: its slug sets them. You can still change the description, **Show with**,
the hot key, the default choice and the display order. To delete a managed
entry, delete the profile or clear **Manage iPXE menu entry**. The **iPXE Menu**
page refuses to delete it.

>[!note] REST API
>The field `manageMenu` turns the entry on or off. The field `menuID` holds the
>id of the entry. FOG maintains it. A `PUT` that sends `menuID` is accepted, and
>FOG ignores the value.

## Use a profile from a menu entry you make by hand

Clear **Manage iPXE menu entry** if you want to build the menu entry yourself.
The default **Quick Registration and Inventory** menu item (`fog.reg`) has the
boot option `mode=autoreg`. To use a profile, add `regprofile=<slug>` next to
it:

```
mode=autoreg regprofile=lab-a
```

The **Boot options** line on the profile edit page shows the exact text.

1. Select **iPXE Menu** in the sidebar.
2. Create a menu item, or edit one. Do not change the item that other labs use.
3. Put the line in the **Boot Options** box. Leave **Menu Parameters** empty.
4. Save the menu item.

Create one menu item for each profile.

>[!warning] Not in Menu Parameters
>**Menu Parameters** holds iPXE script lines. A boot option there runs as an
>iPXE command, and the entry does not boot. When **Menu Parameters** is empty,
>FOG boots the FOS kernel with the **Boot Options**. Managed entries made by
>FOG versions before 1.7.0 had this fault; the schema update
>moves them.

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

## A profile for each network

>[!info] Applies to FOG 1.7.0 and later

A DHCP scope can name a registration profile. Choose it in the **Registration
profile** field of the scope on **Network → DHCP Scopes**. See
[[management/web/network#DHCP Scopes|DHCP Scopes]].

When a scope names a profile, FOG does three things:

| Where | What FOG does |
| --- | --- |
| **Quick Registration and Inventory** | A client on that scope's subnet registers with the scope's profile. The `fog.reg` entry needs no `regprofile`. |
| The profile's own menu entry | FOG lists `fog.reg.<slug>` only to clients on a subnet of a scope that names the profile. |
| The server | FOG refuses the profile for a client on any other subnet. A hidden menu entry is not the control: the refusal is. |

A profile that no scope names works on every network, as before. A client on a
subnet that no scope covers, or on a scope that names no profile, uses the
global `FOG_QUICKREG_*` settings. The same happens when the scope names a
disabled profile.

FOS shows this message when it refuses a profile:

```
Registration profile "<slug>" is not available on this network.
```

FOG matches the address that the request comes from. A NAT or a proxy between
the clients and the FOG server hides that address, so FOG sees the NAT address.
A profile that a scope names is then refused, and plain Quick Registration uses
the global settings. The Primary network has no scope row, so it cannot name a
profile.
