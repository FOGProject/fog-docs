---
title: Webhooks
aliases:
    - API Webhooks
    - Task webhooks
    - 1.6/kb/integrations/webhooks
description: Signed HTTP messages that FOG sends when a task completes, fails or is canceled (and, from FOG 1.9, when a host, image or snapin changes), with the signature check, the retry schedule and the settings
context_id: webhook-events
tags:
    - 1_6-changes
    - kb
    - integrations
    - api
---

# Webhooks

> [!note]
> This page applies to FOG 1.7.2 and later.

## What your FOG version has

| FOG version | Webhook events |
|---|---|
| 1.7.2 | `task.completed`, `task.failed`, `task.canceled` and `webhook.test` |
| 1.9 (Beta) | Also nine [host, image and snapin events](#host-image-and-snapin-events), and a [data format](#data-format) for each webhook |

A webhook is an HTTP POST that FOG sends to a URL you choose when a task
ends. Your integration no longer has to poll the task list for the outcome.

FOG 1.7.2 and later send three task events:

| Event | When |
|---|---|
| `task.completed` | A task reaches Complete. |
| `task.failed` | A task fails, or a task that can never run, or a hostless task that never reported, is closed. |
| `task.canceled` | A task is canceled, one at a time or in bulk. |

## Before you start

- Run the 1.7.2 installer. An update runs it. The installer makes the
  signing key file and installs the `FOGWebhookSender` service.
- Only a `*` administrator can manage webhooks after the update. To delegate,
  give a role the `webhook` permissions: `view`, `create`, `edit` and
  `delete`. See [[management/web/roles|Roles]].
- Nothing is sent until someone creates a webhook. The sender runs and
  idles until then.

## Create a webhook

1. Go to **Administration** > **API** > **Webhooks**. In FOG 1.8.0 and earlier, go to **FOG Configuration** > **Webhooks**.
2. Click **Create Webhook**.
3. Enter the **URL** and an optional **Name**.
4. Tick the **Events** to send. If none is ticked, every event is sent.
5. In FOG 1.9 and later, choose the **Data format**. See [Data format](#data-format).
6. Click **Create**.
7. Copy the secret, then click **Done**.

> [!warning]
> The secret is shown once. FOG stores it encrypted and cannot show it
> again. If you lose it, click **Rotate secret** on the webhook.

Each row also has **Edit**, **Rotate secret**, **Test send** and
**Deliveries**. **Test send** queues a `webhook.test` event to that URL.

The same actions are on the REST API, on the unversioned routes and on
`/api/v1`:

| Route | Does |
|---|---|
| `GET /webhook` | Lists the webhooks you own. A `*` administrator sees all. |
| `POST /webhook` | Creates a webhook. The response holds the secret, once. |
| `GET`, `PUT`, `PATCH`, `DELETE /webhook/{id}` | Reads, changes or deletes one. |
| `POST /webhook/{id}/rotate` | Makes a new secret and returns it, once. |
| `POST /webhook/{id}/test` | Queues a test event. |
| `GET /webhook/{id}/deliveries` | Returns the delivery log and every attempt. |
| `POST /webhook/delivery/{id}/redeliver` | Queues a delivery again. |

`POST /webhook` does not honor `Idempotency-Key`. A replay would have to
store the response, and the response holds the secret.

The [[kb/integrations/api-v2|version 2]] preview (FOG 1.9) has these actions
under `/api/v2/webhooks`, with the same permissions. Create is
`POST /webhooks`, and a new secret is
`POST /webhooks/{id}/actions/rotate-secret`. Both show the secret once, and
both refuse an `Idempotency-Key`. See
[[kb/integrations/api-v2#A secret is shown once|what to do when the answer is lost]].

## What FOG sends

The body is JSON:

```json
{
  "id": "99d79915-24d7-4d62-b3b6-899954af9020",
  "type": "task.canceled",
  "occurredAt": "2026-12-12T20:46:17Z",
  "data": {"taskID": 539, "hostID": 105, "taskTypeID": 4, "stateID": 5}
}
```

`data` holds ids only. Read the task, the host or the image from the API
with those ids. A hostless task has `hostID` `null`.

### Data format

> [!note] FOG 1.9 and later

Each webhook has a data format. It selects the field names in the body. A new
webhook from the web page or version 1 uses API v1. A new webhook from
`POST /api/v2/webhooks` uses API v2, unless you send `apiVersion`.

| | API v1 | API v2 (preview) |
|---|---|---|
| Task events | `taskID`, `hostID`, `taskTypeID`, `stateID` | `taskId`, `hostId`, `typeId`, `stateId` |
| Host, image and snapin events | `hostID`, `imageID`, `snapinID` | `hostId`, `imageId`, `snapinId` |
| `fields` of a `*.updated` event | The property names of [[kb/integrations/api-v1\|version 1]] | The property names of [[kb/integrations/api-v2\|version 2]] |
| `webhook.test` | `endpoint` | `webhookId` |
| Beside `type` | | `"apiVersion": "v2"` |

The same event as in the example above, in the API v2 format:

```json
{
  "id": "99d79915-24d7-4d62-b3b6-899954af9020",
  "type": "task.canceled",
  "apiVersion": "v2",
  "occurredAt": "2026-12-12T20:46:17Z",
  "data": {"taskId": 539, "hostId": 105, "typeId": 4, "stateId": 5}
}
```

An update does not change a webhook that you already have: it stays on API v1. The event id, the
headers, the signature and the retries are the same in both formats.

To change the format, edit the webhook, or send `apiVersion` (`v1` or `v2`) with
`PATCH /api/v2/webhooks/{id}`. The change applies from the next pass of the `FOGWebhookSender`
service. A delivery that waits for a retry then uses the new format, so make sure that the receiver
can read both before you change it.

API v2 is a preview, and its names can change until it is final. The rest of this page uses the API
v1 names.

### Every event and its data

| Event | First FOG version | Fields in `data` |
|---|---|---|
| `task.completed` | 1.7.2 | `taskID`, `hostID`, `taskTypeID`, `stateID` |
| `task.failed` | 1.7.2 | `taskID`, `hostID`, `taskTypeID`, `stateID` |
| `task.canceled` | 1.7.2 | `taskID`, `hostID`, `taskTypeID`, `stateID` |
| `webhook.test` | 1.7.2 | `endpoint`, the id of the webhook |
| `host.created` | 1.9 (Beta) | `hostID`, and `restored` |
| `host.updated` | 1.9 (Beta) | `hostID`, `fields` |
| `host.deleted` | 1.9 (Beta) | `hostID` |
| `image.created` | 1.9 (Beta) | `imageID`, and `restored` |
| `image.updated` | 1.9 (Beta) | `imageID`, `fields` |
| `image.deleted` | 1.9 (Beta) | `imageID` |
| `snapin.created` | 1.9 (Beta) | `snapinID`, and `restored` |
| `snapin.updated` | 1.9 (Beta) | `snapinID`, `fields` |
| `snapin.deleted` | 1.9 (Beta) | `snapinID` |

`restored` is `true` when the object came back from Recently Deleted with its
old id. A new object has no `restored` field.

Every request carries these headers:

| Header | Value |
|---|---|
| `X-FOG-Event` | The event, for example `task.completed`. |
| `X-FOG-Delivery` | The event id. It is the same on every retry, so use it to drop a duplicate. |
| `X-FOG-Timestamp` | The time FOG signed the request, in Unix seconds. |
| `X-FOG-Signature` | `v1=` and the signature. During a secret rotation, two values separated by a comma. |

## Check the signature

The signature is the hex HMAC-SHA256 of this string, keyed with the
secret:

```
<X-FOG-Timestamp>.<X-FOG-Delivery>.<raw request body>
```

Do these checks before you act on a request:

1. Use the raw body bytes. Do not parse and re-encode the JSON first.
2. Refuse a timestamp more than 300 seconds old.
3. Compute `v1=<hex>` and compare it, in constant time, with each value in
   `X-FOG-Signature`. Accept the request if one matches.

For 24 hours after a **Rotate secret**, the header carries two values: the
new secret's first, then the old secret's. Move your receiver to the new
secret within that window.

Python:

```python
import hashlib, hmac, time

def fog_request_is_valid(secret: str, headers, raw_body: bytes) -> bool:
    ts = headers["X-FOG-Timestamp"]
    if abs(time.time() - int(ts)) > 300:
        return False
    signed = f"{ts}.{headers['X-FOG-Delivery']}.".encode() + raw_body
    expected = "v1=" + hmac.new(secret.encode(), signed, hashlib.sha256).hexdigest()
    return any(hmac.compare_digest(expected, sig.strip())
               for sig in headers["X-FOG-Signature"].split(","))
```

Node.js:

```javascript
const crypto = require('crypto');

function fogRequestIsValid(secret, headers, rawBody) {
  const ts = headers['x-fog-timestamp'];
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false;
  const signed = Buffer.concat([
    Buffer.from(`${ts}.${headers['x-fog-delivery']}.`), rawBody,
  ]);
  const expected = Buffer.from('v1=' +
    crypto.createHmac('sha256', secret).update(signed).digest('hex'));
  return headers['x-fog-signature'].split(',').some((sig) => {
    const got = Buffer.from(sig.trim());
    return got.length === expected.length &&
      crypto.timingSafeEqual(got, expected);
  });
}
```

In Node.js, read the body as a `Buffer` before any JSON parser runs, for
example with `express.raw({type: 'application/json'})`.

## Delivery and retries

- Answer with any 2xx status to accept a delivery. Answer within 10
  seconds.
- Any other status, a timeout or a connection error is a failed attempt.
  FOG tries again after 30 seconds, 2 minutes, 10 minutes, 1 hour and 6
  hours. Each delay varies by up to 10% either way. After that the delivery
  is dead.
- FOG pauses a webhook after 50 dead deliveries in a row. To resume it,
  click **Edit**, tick **Resume this paused endpoint**, and click
  **Update**.
- FOG does not follow a redirect, and it verifies the TLS certificate of an
  `https` URL.
- **Deliveries** shows every attempt: the time, the status and the
  duration. With `webhook.edit`, it also shows the error text and the
  first 1 KiB of a non-2xx answer. **Redeliver** queues a delivery again.

## Host, image and snapin events

> [!note] FOG 1.9 and later

From FOG 1.9, FOG sends nine more events:

| Class | Events |
|---|---|
| Host | `host.created`, `host.updated`, `host.deleted` |
| Image | `image.created`, `image.updated`, `image.deleted` |
| Snapin | `snapin.created`, `snapin.updated`, `snapin.deleted` |

The `data` member holds the id of the object: `hostID`, `imageID` or `snapinID`. A
`*.updated` event also holds `fields`. This is a sorted list of the names of the properties that
changed. It never holds a value. Read the object through the API to get the new values.

A `*.updated` event does not report a property that the server writes by itself. Examples are
the ping status and the last check-in of a host, and the size of an image. A change to only those
properties sends no event. If a user change comes with one of them, `fields` leaves that
property out.

FOG sends these events on a best-effort basis, after the change is saved. A crash between the
save and the event can lose an event.

### The event list

An endpoint with an empty event list receives every event. That includes the nine new events
and every event that FOG adds later. A receiver must ignore an event type that it does not know.
To receive only task events, name them in the event list. You can name the nine new events one
by one. `task.*` is the one prefix that an event list accepts.

## Which events a webhook receives

A webhook receives an event only for a task on a host in a site its owner
can read. See [[1.6/management/web/site-scoping|Site Scoping]]. A hostless task
has no site, so its events go only to an owner with no site limit. FOG
checks the owner again when it sends, so a role change stops the next send.

From FOG 1.9, a host, image or snapin event goes to an owner who holds `webhook.view` and the
`view` permission for that class. A site-limited owner receives a host event for a host in its
sites. A site-limited owner receives `*.deleted` when the object was in its sites at the moment
of the delete. An image or a snapin is not site-scoped, so a site-limited owner always qualifies
for those.

## Which URLs are refused

FOG refuses a URL that points at:

- loopback, link-local or unspecified addresses, in every spelling;
- this FOG server: its interface addresses, the `FOG_WEB_HOST` address,
  its hostname, the installer's `--extra-server-ip` and
  `--extra-server-name` values, and the names on the DNS Names page. FOG
  knows the `--extra-server-ip` list after the 1.7.2 installer runs.

Private ranges, such as `10.0.0.0/8`, are allowed. Every address a name
resolves to must pass, and FOG connects only to the address it checked.

## Settings

Go to **FOG Configuration** > **FOG Settings**.

| Setting | Default | Does |
|---|---|---|
| `WEBHOOKSENDERGLOBALENABLED` | `1` | Runs the sender. |
| `WEBHOOKSENDERSLEEPTIME` | `10` | Seconds between sender passes. Keep it below 30, the first retry. |
| `WEBHOOKSENDERLOGFILENAME` | `fogwebhooksender.log` | The log file of the sender, in the `webhooksender/` folder of the service log path. |
| `WEBHOOKSENDERDEVICEOUTPUT` | `/dev/tty3` | The terminal the sender writes to. |
| `FOG_WEBHOOK_RETENTION_DAYS` | `90` | Days to keep events, deliveries and attempts. `0` keeps everything. |
| `FOG_WEBHOOK_ALLOW_SELF` | `0` | `1` allows a URL that points at this server. |
| `FOG_WEBHOOK_ALLOW_PRIVATE` | `1` | `0` refuses private ranges. |

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Create or **Rotate secret** answers 503 `webhook.key_unavailable` | The signing key file `/etc/fog/pki/secrets/webhook.key` is missing or bad. | Run the installer. If the file was lost, rotate the secret of every webhook. |
| Create answers 400: "The URL name does not resolve" | The server cannot resolve the host name in the URL. | Check the name from the FOG server with `getent hosts <name>`. |
| Nothing arrives, and the delivery log is empty | The sender is not running, or the task's host is outside the owner's sites. | Check `systemctl status FOGWebhookSender` and the owner's sites. |
| Every delivery fails with a signature error | The receiver re-encodes the JSON before it checks the signature. | Sign the raw body bytes. |
