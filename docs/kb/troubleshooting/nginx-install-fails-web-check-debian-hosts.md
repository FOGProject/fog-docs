---
title: 'nginx Install Fails "Checking web server serves FOG…Failed!" on Debian'
aliases:
    - 'nginx Install Fails "Checking web server serves FOG…Failed!" on Debian'
    - Checking web server serves FOG Failed
description: The FOG installer with nginx stops at its web check on a default Debian /etc/hosts, because the server name resolves to 127.0.1.1 and nginx listens only on the server IP address
context_id: nginx-install-fails-web-check-debian-hosts
tags:
    - troubleshooting
    - installer
    - nginx
---

# nginx Install Fails "Checking web server serves FOG…Failed!" on Debian

> [!info] Applies to FOG 1.6
> This happens only when you choose nginx as the web server. Apache is the
> default and is not affected.

## Symptom

You install FOG with nginx on Debian with the default `/etc/hosts`. The
installer stops with this message and exits with status 1:

```
Checking web server serves FOG…Failed!
```

## Cause

Debian maps the FQDN of the server to `127.0.1.1` in `/etc/hosts`. The
installer checks the web server at `https://<fqdn>/`, so it connects to
`127.0.1.1`. The FOG nginx configuration listens on the server IP address
on port 443 only. Nothing listens on `127.0.1.1`, so the check fails.

Apache listens on every address, so an Apache install passes the same check.

## The fix

The installer now connects to the server IP address for its own web checks
and for the schema step. It still sends the server name, so the certificate
check uses the name. The nginx listener stays bound to the server IP address.

The token request of the schema step no longer follows redirects. A redirect
now stops the deploy with an error. The token can no longer go to another
host.

On `dev-branch` now; in stable with the next release.

The fix comes from FOGProject/fogproject#2562.

## Workaround for older versions

Use one of these workarounds:

- Install with Apache. Apache is the default web server.
- Update to `dev-branch`, then run the installer again.
- Edit `/etc/hosts`. Change the line that maps the FQDN of the server to
  `127.0.1.1`. Map the FQDN to the IP address of the server instead. Then run
  the installer again.
