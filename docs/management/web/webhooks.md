---
title: Webhooks
aliases:
    - Webhooks
    - Outbound Webhooks
description: Create, edit and test the webhooks that FOG sends when a task ends, and read their delivery log
context_id: webhooks
tags:
    - management
    - web-management
    - web-ui
    - api
    - webhooks
---

# Webhooks

A webhook is a URL that FOG sends a signed message to when something happens.
FOG sends a message when a task completes, fails or is canceled. It also sends
messages when a host, an image or a snapin is created, updated or deleted.
You find the page under **API** > **Webhooks** in the sidebar.

## The list

The list shows one row for each webhook: its name, URL, events, whether it is
enabled, whether the sender paused it, and the number of failed deliveries in
a row.

- Click the name of a webhook to open its edit page. The name is a link only
  if you hold the `webhook.edit` permission.
- Select one or more rows, then click **Delete selected** below the list.
- Click **Create Webhook** below the list to make a new one.
- If you hold `webhook.view` but not `webhook.edit`, select one row and click
  **View deliveries** to read the delivery log of that webhook. The log is read
  only.

You see the webhooks that you made. A user who holds all permissions (`*`) sees
every webhook.

## Create a webhook

1. Click **Create Webhook**.
2. Enter the URL. The URL must resolve.
3. Enter a name, tick the events to send, and click **Create**.

FOG shows the signing secret once. Copy it before you click **Done**. FOG stores
the secret encrypted and cannot show it again. If no event is ticked, FOG sends
every event.

## The edit page

Click the name of a webhook to open its edit page. It has three tabs.

### General

Change the URL, the name, the events and the **Enabled** box, then click
**Update**. If the sender paused the webhook after many failed deliveries, the
tab shows **Resume this paused endpoint**. Tick it and click **Update** to set
the failure count to 0.

Click **Test send** to queue one test message. The sender sends it on its next
pass. The test message appears in the **Deliveries** tab.

### Secret

Click the amber **Rotate secret**, on the left, and confirm. FOG makes a new secret and shows it once.
The old secret keeps working for 24 hours, so the receiver can switch over.

### Deliveries

The tab lists every delivery of this webhook: the event, the type, the state,
the number of attempts, the next attempt, the last status and the last
duration. Click the arrow at the left of a row to see each attempt.

To send deliveries again, click the row of each dead or delivered
delivery, then click **Redeliver selected** below the list. The button stays off
while a pending delivery is selected.

## Permissions

| Action | Permission |
|---|---|
| See the list and the delivery log (read only) | `webhook.view` |
| Create a webhook | `webhook.create` |
| Open the edit page, update, test, rotate the secret, redeliver | `webhook.edit` |
| Delete selected | `webhook.delete` |

See [Roles & Permissions](https://docs.fogproject.org/en/latest/management/web/roles/) for how to give a role a permission.
