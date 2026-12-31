---
title: The Certificates Page
aliases:
    - The Certificates Page
    - 1.6/management/web/certificates
    - Certificate Management
    - FOG Configuration Certificates
description: Reading FOG's certificate chain from the web UI, importing a corporate root CA, and setting the PKI preferences the next installer run acts on
context_id: certificates-page
tags:
    - 1_6-changes
    - 1_9-changes
    - management
    - web-management
    - certificates
    - pki
    - https
    - security
---

# The Certificates Page

>[!info] FOG 1.6 and later
>This page describes a feature introduced in FOG 1.6. FOG 1.5 has no
>Certificates page and no equivalent.

**FOG Configuration → Certificates.** New in 1.6.

FOG uses certificates for three unrelated jobs — the web server, the encrypted
fog-client check-in, and the signature on the FOS kernels. They are issued by
separate CAs beneath one anchor, so replacing any one of them leaves the other
two alone. [FOG PKI Infrastructure](https://docs.fogproject.org/en/latest/kb/reference/pki-zones/) explains the
split; this page is about the screen.

## What it is for

Three questions, answerable without an SSH session:

- **What does this server actually present, and when does it expire?**
- **Can the web application read a CA private key?** It should not be able to.
- **What will the next installer run do?**

And two things it can change: importing a root CA into the server's trust, and
setting the PKI preferences.

>[!important] Changes here need the `system.pki` permission
>It is **deny-by-default and not seeded**, so immediately after an upgrade
>nobody holds it except users with the `*` wildcard. A role-scoped
>administrator sees the page read-only until you grant `system.pki` — see
>[[roles|Roles & Permissions]]. Viewing the page needs only
>`settings.view`, which is unchanged.
>
>It is a separate permission on purpose. `settings.edit` is shared by six page
>nodes, and "may edit the OUI table" should not also mean "may change what this
>server trusts".

## The cards

### Certificates

The **trust anchor** — its subject and its SHA-256 fingerprint. This is the
certificate published as `ca.cert.der` and pinned by every fog-client.

The fingerprint is the useful part. When a client stops authenticating, compare
this value against what is in that client's trust store: if they differ, the
server's root was replaced and the client never re-pinned.

### Private keys are readable by the web server

**This card is only shown when there is a problem.** Not seeing it is the
correct outcome.

FOG's CA private keys live `0400 root:root` inside `0700` directories,
specifically so that a compromise of the web application cannot reach them.
This card tests that assumption from inside PHP and names any key it can
actually open.

Two keys are excluded because the web tier is *supposed* to read them: the
client-communication key, which `certDecrypt()` opens on every fog-client
handshake, and the web server's own key when the certificate is managed outside
FOG (an ACME client, a corporate issuance process).

>[!warning] If this card appears, the separation is not holding
>Something has widened the permissions on a key directory. Re-running
>`installfog.sh` re-asserts them. Until it does, treat any compromise of the
>web application as a compromise of the CA.

### The certificate chain

Every certificate this server holds, with subject and expiry.

In FOG 1.9 and later, they are in a table with the columns **Certificate**,
**Subject**, **Expires** and **SHA-256**. You can search and sort the table. To
download a certificate, select its row, then click **Download** below the table,
on the right.

- You can select only one row at a time.
- **Download** is off when no row is selected, and when a search hides the
  selected row. Its tooltip then says "Select a certificate first".
- One click on a fingerprint marks all of it, ready to copy. That click does not
  select the row.

Before FOG 1.9, each row has its own **Download** link.

| Row | What it is |
|---|---|
| Root | The root. Published as `ca.cert.der`, pinned by fog-client |
| Web CA | Signs the web server certificate and every storage node certificate |
| Web trust chain | Web CA plus the root that anchors it — what a client needs to verify this server |
| Trust anchor bundle | What this server itself trusts: FOG's root, plus any root imported below |
| Web server certificate | What the browser is shown. Replaced by an ACME renewal where one is configured |
| Client communication certificate | The public half of the keypair fog-client encrypts its check-in to |
| Secure Boot CA | Signs the FOS kernel signing certificate. Not a web certificate |
| Imported root | A root CA uploaded on this page. Absent unless one was imported |

Downloads are **public certificates only**. There is no path through this page
that emits a private key — the helper behind it has a fixed list of eight
downloadable slots and no way to name a file.

A row reading "N certificates in this file" is a bundle rather than a single
certificate; the download gives you the whole bundle.

### Web server certificate

The **Web server certificate** tab has the line **TLS pin for remote FOG
servers**. It shows the pin of the key that this server's web address serves. The
admin of another FOG server compares this pin with the pin that the other server
read. Then the admin confirms the pin and saves an API token. See
[Remote FOG Servers](https://docs.fogproject.org/en/latest/management/web/remote-fog-servers/).

If the web server does not serve HTTPS on this address, the line says that the
pin is not available.

This applies to FOG 1.7.2 and later. An older server
shows no such line.

The tab also shows **Web certificate SPKI (SHA-256)**, with a **Copy**
button. This is the same served key as the pin above, written as 64
lowercase hex characters. Compare it with the value that
`fog-agent profiles probe` prints before you trust this server in a FOG
Agent credential profile. The installer prints the same value in its
summary when it finishes.

A storage node shows no Web server certificate tab, because its web address
names the main server. If the key cannot be read, the line says that the
value is not available.

The SPKI line applies to FOG 1.8.1.77 and later.

### External root CA

Upload a root CA in PEM and FOG installs it into the server's OS trust store,
the same way the installer's own `--ca-root` import does.

What it accepts is deliberately narrow. Of everything in the file you upload it
keeps **only certificates that are self-signed, are marked as a CA, and have not
expired**. An intermediate in the bundle is discarded rather than anchored, and
so is an expired root — silently trusting either is how a "why does this verify
on my laptop but not here" afternoon starts.

**Remove imported root** takes it back out and rebuilds the anchor bundle.

>[!note] This is separate from the root fog-client pins
>An imported root is fed to the **web** zone's trust path only. It is recorded
>under its own setting and never conflated with FOG's own root, which is the
>whole reason the zones are split. Importing your corporate root does not make
>fog-client trust it.

### Install preferences

Four switches. **Nothing here takes effect until the installer runs again** —
the page records the preference, it does not rewrite the web server
configuration or reissue anything. The table describes three of them.

| Switch | What it means |
|---|---|
| The web certificate chains to a public CA | A statement you make, never a measurement. FOG adds its own CA to the host trust store, so a probe would answer "trusted" for FOG's own certificate — exactly the case that needs the iPXE rebuild |
| Redirect HTTP to HTTPS | **Off by default on purpose.** Trust in FOG's CA reaches a client when fog-client installs it there, so on a server whose clients are not enrolled yet a forced redirect breaks exactly the machines that cannot fix themselves. Turn it on once trust is in place |
| Rebuild iPXE with this server's CA | Compiles the CA into the iPXE binaries so HTTPS netboot verifies. A long build — unnecessary when the certificate is publicly trusted |

The card links out to [[lets-encrypt-setup|Let's Encrypt with FOG]] for a worked
example of the first one.

### Using your own PKI

Prose plus the exact `installfog.sh --external-ca …` command for this server,
composed with its real paths, ready to copy.

>[!danger] Rotating the root CA is not a button, and that is deliberate
>The root is what every registered fog-client pins. Replacing it un-trusts the
>entire estate until each client re-pins, so it is a planned migration with a
>rollback, not a click. The page hands you the command; running it is a decision
>you make deliberately at a shell.

## How the page reaches the PKI

Worth understanding, because it explains why the page can do some things and not
others.

The web application **cannot** read the key material, and that is the point —
PHP is the threat model. `.fogsettings` is `0600 root:root`, and the CA
directories are `0700 root:root`, so the page cannot read even the *public* Web
CA certificate on its own.

So it does not try. It calls a small root helper, `fog-pki-admin`, through a
narrow `sudo` rule. The helper takes **no path arguments** — every path it
touches comes from a root-only configuration file written at install time — and
it offers exactly five operations: report status, export one of eight named
certificate slots, import a root, clear the imported root, and set a named
preference to `yes` or `no`.

That last one is the load-bearing part. `.fogsettings` is **sourced as shell, by
root**, on the next installer run — so an unvalidated value written into it is a
root shell with extra steps. The list of writable keys and the `yes|no` value
check live inside the helper, on the far side of `sudo`, where a compromised web
tier cannot remove them.

>[!info] "The certificate management helper is not installed on this server"
>The page says this rather than silently showing less. Two causes:
>
>- **The installer has not run since upgrading.** Re-run it.
>- **You are on a storage node.** Expected — a node has no CA of its own.

## Where the files live

As of 1.6 the PKI tree is at **`/etc/fog/pki`**. Keys and certificates are
configuration, and `/etc` is what a backup policy and a config-management run
already capture; `/opt` is for a package's own static files.

`/opt/fog/pki` still works — it is a symlink to the new location, so existing
documentation, renewal cron entries and recorded certificate paths need no
changes. The move happens once, automatically, on the next installer run.

See [FOG PKI Infrastructure](https://docs.fogproject.org/en/latest/kb/reference/pki-zones/) for the layout beneath
it.

## See also

- [FOG PKI Infrastructure](https://docs.fogproject.org/en/latest/kb/reference/pki-zones/) — the zones, and what lives where
- [Bringing your own CA](https://docs.fogproject.org/en/latest/kb/reference/bringing-your-own-ca/)
- [[lets-encrypt-setup|Let's Encrypt with FOG]]
- [[external-ca-lets-encrypt|External CA & Let's Encrypt certificates]]
- [[roles|Roles & Permissions]] — granting `system.pki`
- [.fogsettings reference](https://docs.fogproject.org/en/latest/management/server/install-fogsettings/)
