---
title: Prometheus Metrics
aliases:
    - Prometheus Metrics
description: Read FOG's tasks, storage, agents and API numbers with Prometheus
context_id: prometheus-metrics
tags:
    - 1_9-changes
    - kb
    - integrations
    - api
---

# Prometheus Metrics

> [!note]
> This page applies to FOG 1.9 (Beta) and later.

`GET /fog/api/v1/system/metrics` gives numbers about your FOG server in the
Prometheus text format. Prometheus, and any tool that reads its format, can
graph them and send alerts. A scraper that asks for OpenMetrics 1.0 in the
`Accept` header gets that format.

The numbers are totals for the whole server. They are not limited to a site.

## Make a token

The endpoint accepts only an API token that is made for it.

- [ ] Give a user a role with the **View metrics** permission. You find it on
      the role's **Permissions** tab, in the **System** row.
- [ ] Go to **Administration → API → API Tokens** and select **Issue Token**.
- [ ] Select that user, and give the token a name such as `prometheus`.
- [ ] Select **Custom** access, and tick only **View metrics** in the
      **System** row.
- [ ] Copy the token. FOG shows it one time.

An OAuth client works too, with the scope `system.metrics.view`.

>[!warning] A full-access token is refused
>The token must name `system.metrics.view` itself. A full-access token, or one
>with the whole **System** row, gets `403`. A monitoring server keeps its token
>in a file, so that token must not be able to do anything else.

## Set up Prometheus

Save the token in a file that only Prometheus can read. Then add a job:

```yaml
scrape_configs:
  - job_name: fog
    scheme: https
    metrics_path: /fog/api/v1/system/metrics
    scrape_interval: 15s
    authorization:
      type: Bearer
      credentials_file: /etc/prometheus/fog.token
    tls_config:
      ca_file: /etc/prometheus/fog-ca.pem
    static_configs:
      - targets: ['fog.example.com']
```

`ca_file` is the CA certificate of your FOG server. You do not need
`tls_config` when a public CA signed the server's certificate.

## Metrics

| Metric | Type | Labels | What it counts |
|---|---|---|---|
| `fog_build_info` | gauge | `version`, `schema`, `schema_steps`, `php_version` | Always 1. The labels hold the versions |
| `fog_tasks_active` | gauge | `state`, `type` | Tasks that are queued, checked in or in progress |
| `fog_multicast_sessions_active` | gauge | | Multicast sessions that are not finished. A session of a site node is not counted again |
| `fog_storage_nodes` | gauge | `state`: `up`, `down`, `disabled` | Storage nodes |
| `fog_storage_group_free_bytes` | gauge | `storage_group_id` | The least free space of the group's nodes that reported it |
| `fog_agents_checked_in` | gauge | `window_minutes`: `5`, `60`, `1440` | Hosts whose agent checked in within the window |
| `fog_webhook_deliveries` | gauge | `state`: `pending`, `dead` | Webhook deliveries |
| `fog_webhook_endpoints_paused` | gauge | | Webhook endpoints that are paused |
| `fog_api_rate_limited_requests` | gauge | | API requests over the rate limit in this minute |
| `fog_api_failed_sign_ins` | gauge | | Failed API sign-ins in the current window |
| `fog_http_metrics_available` | gauge | | 1 when API requests are counted, 0 when they are not |
| `fog_scrape_family_success` | gauge | `family` | 0 when FOG could not count that metric |
| `fog_http_requests_total` | counter | `route`, `method`, `status_class` | API requests. Needs APCu |
| `fog_http_request_duration_seconds` | histogram | `route`, `method`, `status_class`, `le` | The time to answer an API request. Needs APCu |

`fog_tasks_active` has no sample when there is no active task.

A task state or type that you added yourself shows as `custom_` and its ID.

No label holds a host name, a MAC address, an IP address or a user name.

## Count API requests with APCu

FOG counts API requests only when the PHP extension **APCu** is on. FOG does
not install it. Without it, the two `fog_http_` request metrics are left out,
and `fog_http_metrics_available` is `0`. All the other metrics still work.

Install the package for your system, then reload PHP-FPM:

| System | Package |
|---|---|
| Debian, Ubuntu | `php-apcu` |
| Fedora, RHEL, Rocky, Alma | `php-pecl-apcu` |
| Arch | `php-apcu` |

Each web server counts its own requests. The counts start again at 0 when
PHP-FPM restarts. Prometheus expects that.

## Example alerts

```yaml
groups:
  - name: fog
    rules:
      - alert: FogStorageNodeDown
        expr: fog_storage_nodes{state="down"} > 0
        for: 5m
      - alert: FogStorageGroupLowSpace
        expr: fog_storage_group_free_bytes < 50e9
        for: 15m
      - alert: FogWebhookDeliveriesDead
        expr: fog_webhook_deliveries{state="dead"} > 0
      - alert: FogMetricNotCounted
        expr: fog_scrape_family_success == 0
        for: 5m
```

## Load on the server

FOG keeps the result for 5 seconds, and what the storage nodes answered for 60
seconds. So two Prometheus servers do not double the work. A scrape has a
deadline of 8 seconds, and it leaves out what it could not count.

One scrape every 15 seconds is 4 requests a minute, which is far below the
default rate limit.

## Problems

| What you see | Cause |
|---|---|
| `401` | There is no Bearer token, or it is disabled, expired or deleted. A browser session and the `fog-api-token` headers do not work here |
| `403` | The token does not name `system.metrics.view`, or its user does not have the permission. Or you sent the token over plain HTTP |
| `404` | The path has no `/v1`, or the server runs a FOG version before 1.9 |
| A metric is missing | Look at `fog_scrape_family_success` for that metric. If it is `0`, the PHP error log has the reason |
