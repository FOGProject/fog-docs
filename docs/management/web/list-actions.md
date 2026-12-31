---
title: Actions on List Rows
aliases:
    - Actions on List Rows
    - Row Actions
    - Selecting Rows
description: how FOG lists act on rows. You select the rows, then press one button below the list
context_id: list-actions
tags:
    - management
    - web-management
    - web-ui
---

# Actions on List Rows

A row in a FOG list does not carry buttons. You select the rows, then press
one button below the list. The button works on every selected row.

To select a row, click it, or tick its box when the list has a box column.
Hold Shift to select a range in a list that allows more than one row. A
button below a list stays off until the selection fits what it does.

On a narrow screen, a list hides the columns that do not fit, and each row starts
with an arrow. Click the arrow to open the hidden columns of the row. That does
not select the row. Click beside the arrow or the name to select it. In a list
where you cannot select a row, such as a report, the whole first cell opens the
hidden columns.

In FOG 1.9 and later, a button that is off says what to select first when you
point at it.

## How the buttons are arranged

>[!info] Applies to FOG 1.9 and later

Related actions share one button. Click the button for the first action, or click
its arrow for the others.

| Side | Button | In its menu |
|------|--------|-------------|
| Left | **Delete selected** | |
| Left | **Edit** (Hosts) | **Edit groups**, **Set hardware model**, **These belong to this server** |
| Left | **Enable** | **Disable** |
| Left | **Replicate on** | **Replicate off** |
| Right | **Deploy** (Hosts, Groups) | **Capture** (Hosts only), **Multi-Cast**, **Queue Task** |
| Right | **Add** | |

A list shows only the actions that it has, and only the ones that you may use. If
you may not use the first action, the next one is the button. An action that is
alone has no menu.

### Tables in cards and tabs

A table in a card or a tab, and a page such as **Pending MACs** or **Firmware**,
arranges its buttons in the same way:

- On the left, the red button first, then an amber button, then the gray buttons
  for the ticked rows.
- On the right, only the buttons that make or fetch something new. The blue button
  is the rightmost.

**Rotate secret** and **Apply rules now** are amber, because they can break
something that works now. An amber button is never in a menu.

![[card-buttons-oauth-clients.png|The OAuth Clients card of a user. Delete selected in red, Rotate secret in amber and Enable selected in gray are on the left, with Disable selected in the open menu. Create Client is on the right]]

| Where | Left | Right |
|-------|------|-------|
| **MAC Addresses** tab of a host | **Delete selected**, **Mark selected image ignore** (the other mark actions are in its menu) | **Add New MAC Address** |
| Pending MACs | **Delete selected**, **Approve selected** (**Approve all matching** is in its menu) | |
| Pending Hosts | **Delete selected**, **Approve selected** | |
| Pending Agents | **Deny selected**, **Approve selected** | |
| API tokens, also on the **API** tab of a user | The red delete button, **Enable selected** (**Disable selected** is in its menu) | **Issue Token** |
| **OAuth Clients** card of a user | **Delete selected**, **Rotate secret**, **Enable selected** (**Disable selected** is in its menu) | **Create Client** |
| **Firmware** page | **Clear selected**, **Approve selected** (**Exclude selected** is in its menu) | **Fetch approved firmware** |
| Deleted Menu Items | The red delete button, **Restore selected** | |
| Boot PINs | The red revoke button, **Reveal PIN** | |
| Webhooks | The red delete button, **View deliveries** (only without `webhook.edit`) | **Create Webhook** |
| **Deliveries** tab of a webhook | **Redeliver selected** | |
| Hardware model list | **Delete selected**, **Apply rules now** (amber) | |
| **Secret** tab of a webhook | **Rotate secret** (amber) | |
| **Rules** tab of a hardware model | **Remove selected**, **Apply rules now**, **Edit selected** | **Add rule** |
| **Firmware minimums** on the **General** tab of a hardware model | **Remove selected**, **Edit selected** | **Add firmware minimum** |
| **Active Tasks** | **Cancel Selected**, **Force start selected** (amber, because it can overload a storage node), **Shutdown After Deploy** (**Reboot After Deploy** is in its menu) | |
| **Active Multicast Tasks** | **Cancel Selected** | **Request PIN**, **Create session** |
| Hosts With No Model | **Apply rules now**, **Assign model to selected** | **Create rule from selected** |
| Agent Enrollment Tokens | The red revoke button | **Create token** |

## Lists that follow this pattern

| List | Select | Button below the list |
|------|--------|-----------------------|
| Host, group and bundle Software tab | one or more packages | **Remove selected** asks whether to stop managing the package or uninstall it. The answer applies to every selected package. **Link software** is in the footer. In FOG 1.9 and later, **Create New Software** is in the menu of that button. In earlier versions, it is a separate button. |
| Hosts | one or more hosts | **Edit** opens the mass edit form. **Deploy** and **Capture** work on one host. **Deploy** and **Multi-Cast** work on two or more. Each starts the task at once, and **Multi-Cast** opens the Queue Task form to ask for an image. |
| Images, Snapins | one or more | FOG 1.9 and later: **Enable**, **Disable**, **Replicate on** and **Replicate off** set the two settings of each selected item. You need the edit permission (`image.edit` or `snapin.edit`), and without it you do not see the buttons. See [[management/web/images#Turn Enabled and Replicate on or off\|images]] and [[management/web/snapins#Turn Enabled and Replicate on or off\|snapins]]. |
| Recent tasks | one finished task | **Run this task again** opens the deploy form for the same host and task type. |
| Active tasks | tasks that wait for a slot | **Force start selected** starts each of them now. A forced task shows (Forced) in its Status column. |
| Active multicast sessions | one session | **Request PIN** |
| Kernels and initrds | one build | **Download** |
| DHCP leases | one lease | **Reserve selected** reserves the address. **Create host from selected** opens the new host page with the lease filled in. |
| Boot PINs | one PIN that FOG can still show | **Reveal PIN** |
| Plugins | the plugins to change | A plugin with a newer version shows an **Update available** badge. **Apply pending updates** updates the selected plugins. |
| Webhook deliveries | deliveries that are dead or delivered | **Redeliver selected** queues them again. FOG refuses the whole request if one of them is still pending. |

## What stays on the row

The order arrows of the iPXE menu and of snapins, and the move handles in the
Software tab, change the order and not the data. They stay on the row.
