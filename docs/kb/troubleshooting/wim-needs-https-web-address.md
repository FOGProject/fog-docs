---
title: WIM Imaging Needs an https Web Address With a TLS Pin
aliases:
    - WIM imaging needs an https web address with a TLS pin for the FOG server.
description: Why the boot menu refuses a WIM task when the FOG server has no https web address or no TLS pin
context_id: wim-needs-https-web-address
tags:
    - troubleshooting
    - windows
    - boot-menu
    - tls
---

# WIM Imaging Needs an https Web Address With a TLS Pin

## Symptom

A host boots for a WIM task and does not start WinPE. The boot menu shows:

```
WIM imaging needs an https web address with a TLS pin for the FOG server.
```

The message shows on the screen of the host at boot.

This message is in FOG 1.9 and later.

## Cause

WinPE reaches the FOG server only over HTTPS, and it checks the TLS key of the
server against a pin. The boot has no https web address, or the server has no
pin. A server in the `http-only` install mode has no https address.

## Fix

- Set the web address of the FOG server to an https address. See
  [[server-identity|Server Identity]].
- Check that the server has a TLS key, so that FOG can make the pin. See
  [[certificates|The Certificates Page]].
- Boot the host again.
