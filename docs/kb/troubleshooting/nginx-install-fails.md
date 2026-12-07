---
title: Install With nginx Fails or Shows PHP Source
aliases:
    - nginx installer fails
    - "chown: invalid user: 'nginx:nginx'"
    - "Schema deploy failed: HTTP 404"
    - Login page shows PHP source
description: What to do when the FOG installer fails on nginx, or when the login page shows raw PHP code
context_id: nginx-install-fails
tags:
    - troubleshooting
    - installer
    - nginx
---

# Install With nginx Fails or Shows PHP Source

> [!info] Applies to FOG 1.6
> The first three faults happen only when you choose nginx as the web server.
> Apache is the default and is not affected. The `wget` fault happens on Fedora
> 44 with either web server.

## Symptom

You install FOG with nginx, or on Fedora 44. One of these things happens.

- On Debian or Ubuntu, the installer stops with this line:

  ```
  chown: invalid user: 'nginx:nginx'
  ```

- On any distribution, the installer stops at the database schema step with
  this line:

  ```
  Schema deploy failed: HTTP 404
  ```

- On Debian or Ubuntu, the install finishes. The login page then shows raw
  PHP source code instead of the FOG login form.

- On Fedora 44, the installer reports that a package does not exist:

  ```
  wget (Does not exist)
  ```

## Cause

Each symptom has its own cause.

**`chown: invalid user: 'nginx:nginx'`.** The Debian and Ubuntu nginx package
runs as the user `www-data`. The installer tried to use a user named `nginx`.
That user does not exist on these systems.

**`Schema deploy failed: HTTP 404`.** The schema step can run for longer than
60 seconds. nginx stops a PHP request after 60 seconds by default. The
FOG nginx configuration also pointed its error page at a file that no
distribution ships. So nginx answered the timeout with a 404 instead of a 504.

**The login page shows raw PHP source.** The installer wrote the FOG nginx site
file but did not enable it. nginx then answered with the Debian default site.
That site does not run PHP, so it sent the `.php` files as plain text.

> [!warning] Raw PHP source is a security risk
> The PHP files can contain settings of your server. Do not leave a server in
> this state on a network that others can reach.

**`wget (Does not exist)`.** Fedora 44 ships the `wget` command in the package
`wget2-wget`. The package named `wget` does not exist there. The installer
looked for `wget` and found nothing.

## The fix

The installer now does these things:

- It uses `www-data` as the web user on Debian and Ubuntu for both web servers.
- It enables the FOG nginx site and removes the Debian default site link.
- It sets a 600 second PHP timeout for nginx, the same as Apache.
- It removes the broken error page, so nginx shows the real status code.
- It installs `wget2-wget` on Fedora 44, where the `wget` package does not
  exist.

On `dev-branch` now; in stable with the next release.

The fix comes from FOGProject/fogproject#2512.

## What to do

On a version with the fix, run the installer again. The install completes with
no other action.

On an older version, use one of these workarounds:

- Install with Apache. Apache is the default web server.
- Update to `dev-branch`, then run the installer again.

For `wget (Does not exist)` on Fedora 44, run this command before you install
FOG. Then run the installer again.

```
sudo dnf install wget2-wget
```

If the login page already shows PHP source, run the installer again from
`dev-branch`. The installer enables the FOG site and removes the default site.
