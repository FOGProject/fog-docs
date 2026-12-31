---
title: Too Many Failed Sign-Ins
aliases:
    - Too many failed sign-ins
    - Locked out of the FOG web UI
description: Why the sign-in page refuses even the right password for a few minutes, and how to get back in
context_id: too-many-failed-sign-ins
tags:
    - troubleshooting
    - security
    - users
    - web-ui
    - boot-menu
---

# Too Many Failed Sign-Ins

## Symptom

The sign-in page refuses the right password and shows:

```
Too many failed sign-ins. Try again in 4 minutes.
```

On the boot menu, the right password gets `Invalid login!`.

This limit is in FOG 1.9 and later.

## Cause

FOG stops testing passwords after too many wrong ones, so nobody can try
passwords without end. During the wait, the right password is refused too.

| Where | Wrong passwords | Wait | Counted for |
|---|---|---|---|
| The sign-in page and the API, together | 20 | Up to 5 minutes | One IP address with one username |
| The boot menu, the advanced menu and host registration, together | 5 | Up to 5 minutes | One IP address, all usernames |

The message is the same for a username that does not exist.

For the sign-in page and the API, `kim`, `KIM` and `kim@example.com` are one username.
They share one count.

## Fix

Do one of these:

- Wait until the time in the message is over. The boot menu shows no time: wait
  5 minutes.
- Sign in from another computer. The limit holds only for the address that sent
  the wrong passwords.
- Use single sign-on, if you have it. The limit does not count it.

Somebody else at the same address can cause this. Behind a reverse proxy, FOG sees
the address of the proxy for every person. So wrong passwords from one person can
block the same username for everybody until the wait is over. The audit log shows the
failed sign-ins.

## Change the limit

The sign-in page uses the settings of the API, in **FOG Configuration → FOG
Settings → API System**:

| Setting | Default | What it does |
|---|---|---|
| `FOG_API_AUTH_FAIL_LIMIT` | 20 | The number of wrong passwords. `0` turns the limit off. |
| `FOG_API_AUTH_FAIL_WINDOW` | 300 | The seconds that FOG counts, and the longest wait. |
| `FOG_API_RATE_LIMIT_ENABLED` | on | When it is off, this limit is off too. |

The limit of the boot menu has no setting.

See [rate limits](https://docs.fogproject.org/en/latest/kb/integrations/api-write-safety/#rate-limits) for the API.
