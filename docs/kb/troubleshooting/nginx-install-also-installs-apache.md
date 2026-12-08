---
title: nginx Install Also Installs Apache
aliases:
    - nginx Install Also Installs Apache
    - nginx install installs apache2
description: The FOG installer with nginx also installs the Apache packages on Debian, Ubuntu and RHEL-family servers, so both web servers are present
context_id: nginx-install-also-installs-apache
tags:
    - troubleshooting
    - installer
    - nginx
---

# nginx Install Also Installs Apache

> [!info] Applies to FOG 1.6
> This happens only when you choose nginx as the web server. Apache is the
> default and is not affected.

## Symptom

You install FOG with `WEB_server_engine=nginx`. The server then has both web
servers. On Debian 13, apt installs `apache2` and `libapache2-mod-php8.4`.
Apache must be purged before nginx alone holds ports 80 and 443.

## Cause

The installer package list names `php`. On Debian and Ubuntu, `php` is a
metapackage that depends on `libapache2-mod-php8.x | php8.x-fpm | php8.x-cgi`.
When apt resolves it in the same batch as `php-fpm`, it takes the first
alternative, the Apache module. On Fedora and RHEL-family systems, `php` is
`mod_php` and requires `httpd`, and so does `mod_ssl`. On Arch, the installer
added `apache` whatever the web server engine.

## The fix

An nginx install no longer requests an Apache package. The installer drops
the Apache names, and the names that pull Apache in, from the package list
for each distro family. `php-cli` and `php-fpm` stay, and they give FOG the
PHP it needs.

The installer applies the same filter to a package list that an upgrade reuses
from `.fogsettings`. An Apache rerun over a list that an nginx install saved
now gets the Apache packages back, including `mod_ssl`, and drops nginx.

On `dev-branch` now; in stable with the next release.

The fix comes from FOGProject/fogproject#2564.

## Workaround for older versions

Use one of these workarounds:

- Install with Apache. Apache is the default web server.
- Update to `dev-branch`, then run the installer again.
- Remove Apache after the install. On Debian and Ubuntu, run
  `systemctl stop apache2`, then `apt purge apache2 libapache2-mod-php*`.
  On RHEL-family systems, run `systemctl stop httpd`, then
  `dnf remove httpd mod_ssl`. Then restart nginx.
