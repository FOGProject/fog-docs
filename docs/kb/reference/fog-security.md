---
title: FOG Security
aliases:
    - FOG Security
    - Security
description: How FOG protects itself, and how to harden your FOG server and imaging network
context_id: fog-security
tags:
    - security
    - hardening
    - https
    - firewall
    - csrf
    - reference
---

# FOG Security

This page covers two things: what FOG already does to protect itself, and the
steps you can take to harden your FOG server and imaging network.

## What FOG does to protect itself

You get the following out of the box — no configuration required:

-   **Hardened web responses.** Every page is served with a strict
    Content-Security-Policy plus `X-Frame-Options`, `X-Content-Type-Options:
    nosniff`, and `X-XSS-Protection` headers. When HTTPS is enabled, FOG also
    sends HSTS.
-   **Output escaping and input sanitization.** User-supplied data is HTML-escaped
    on output, and inputs are filtered and stripped of null bytes before use, to
    guard against XSS and injection.
-   **CSRF protection.** State-changing requests in the web UI require a
    per-session CSRF token (compared with a constant-time check) and an origin
    check, so a malicious page can't act on your logged-in session.
-   **Hashed passwords.** Web UI account passwords are stored as bcrypt hashes,
    never in plain text.
-   **Encrypted client communication.** The FOG client and server exchange data
    using a per-host RSA key pair plus AES encryption, so client/server traffic
    isn't sent in the clear.
-   **Root services run their own copy of the code.** The FOG services that run
    as root load FOG's code from a folder that only root can change, not from
    the web folder. See [[service-code-folder|Where the FOG services load their code]].
-   **API tokens.** The REST API is gated by a server-wide API token plus
    per-user tokens — see [the API page](https://docs.fogproject.org/en/latest/kb/integrations/api-v1/).
-   **Report token.** FOS reports firmware, disk health, network discovery,
    performance test, Secure Boot and inventory data to the server. The
    server stores a report only when it carries the report token of the
    host's active task. `service/hostinfo.php` makes a new token each time
    FOS asks for the task. The server keeps only a hash of the token. A
    tokenless inventory post is accepted only in the first 120 seconds after
    a host is registered. The limit: any machine that knows the MAC address
    of a host with a task can ask `service/hostinfo.php` for a token. Set
    **FOG_HOSTKEY_ALLOWED_SOURCES** in **FOG Configuration → FOG Settings →
    Security** to your imaging networks. Then only a machine inside them
    can get a token. An older FOS sends no report token, so the server
    refuses its reports. Update FOS with the server.

## Use HTTPS

The single highest-impact thing you can do is run FOG over HTTPS. You can enable
it during installation; when enabled, the web server redirects HTTP to HTTPS
and sends HSTS. Whether netboot itself also goes over HTTPS depends on which
CA issued your web certificate — see
[HTTPS and netboot](https://docs.fogproject.org/en/latest/kb/reference/pki-zones/#https-and-netboot) for the current behavior and
trade-offs.

FOG's certificates are split into independent zones (web, Secure Boot, and
client communication) so that replacing one doesn't put the others at risk —
see [FOG's Certificate Zones](https://docs.fogproject.org/en/latest/kb/reference/pki-zones/) and
[the PKI glossary](https://docs.fogproject.org/en/latest/kb/reference/pki-glossary/). For setting up a trusted web certificate
(including free Let's Encrypt certificates), see
[[external-ca-lets-encrypt|Using an external CA / Let's Encrypt]]. For
signing FOS kernels under UEFI Secure Boot, see
[Secure Boot signing](https://docs.fogproject.org/en/latest/kb/how-tos/secure-boot-signing/).

## Hardening recommendations

These are not required, but they meaningfully reduce your exposure.

### Isolate the imaging network

PXE and TFTP are **unauthenticated by design** — the firmware on a booting
client has no way to verify the server, and TFTP has no authentication. This is
inherent to network booting, not specific to FOG. The practical mitigation is to
run imaging on a **trusted, segregated network** (a dedicated VLAN or an isolated
lab/provisioning network) rather than on an untrusted or public LAN. Treat any
machine that can PXE boot from your FOG server as something that network already
trusts.

### Firewall

FOG uses a number of services (HTTP/HTTPS, TFTP, NFS, FTP, MySQL, multicast). If
you run a local firewall, you need to allow the ports those services use — see
[[network-and-firewall-requirements|Network and Firewall Requirements]] for the
list. The installer offers to disable the local firewall (and SELinux on RedHat
systems) because a misconfigured ruleset is a common cause of imaging failures;
if you'd rather keep them enabled, plan to manage the rules yourself.

### Use strong credentials

Change the default `fog` web UI password immediately after install, and use a
strong, unique password for the database and FTP accounts FOG creates.

### Secure the database

Don't expose MySQL/MariaDB to the network if it only needs to serve the local
FOG server, and give the FOG database user a strong password. Run your
distribution's MySQL hardening step (for example `mysql_secure_installation`) on
a fresh server.

### Protect your images and database

Your `/images` store and the FOG database contain everything an attacker would
need to clone or tamper with your deployments. Restrict filesystem and share
access to them, and keep backups (the installer can back up the database during
upgrades — see [Install FOG Server](https://docs.fogproject.org/en/latest/installation/server/install-fog-server/)).

### Keep FOG updated

Run a current release. Security and stability fixes land in the dev/stable
branches over time, and staying reasonably up to date is the easiest way to pick
them up.

## References and further reading

-   [[network-and-firewall-requirements|Network and Firewall Requirements]]
-   [FOG's Certificate Zones](https://docs.fogproject.org/en/latest/kb/reference/pki-zones/)
-   [PKI & Secure Boot Glossary](https://docs.fogproject.org/en/latest/kb/reference/pki-glossary/)
-   [[external-ca-lets-encrypt|Using an external CA / Let's Encrypt]]
-   [Secure Boot signing](https://docs.fogproject.org/en/latest/kb/how-tos/secure-boot-signing/)
-   [FOG API](https://docs.fogproject.org/en/latest/kb/integrations/api-v1/)
-   [Firewall configuration (FOG forums)](https://forums.fogproject.org/topic/6162/firewall-configuration)
-   [SELinux policy discussion (FOG forums)](https://forums.fogproject.org/topic/6154/selinux-policy)
