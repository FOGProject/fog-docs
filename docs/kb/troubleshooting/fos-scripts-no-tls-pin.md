---
title: FOS Refuses to Fetch the Scripts — Cannot Verify the TLS Certificate
aliases:
    - FOS Refuses to Fetch the Scripts — Cannot Verify the TLS Certificate
    - Refusing to fetch the scripts FOS runs as root
    - Cannot verify the TLS certificate and the kernel command line has no fogpin
description: Why FOS prints "Refusing to fetch the scripts FOS runs as root" or "does not match fogpin=", what causes it, and how to make the FOG server send fogpin= or use a certificate that FOS trusts
context_id: fos-scripts-no-tls-pin
tags:
    - troubleshooting
    - fos
    - security
    - post-init
    - post-download
---

# FOS Refuses to Fetch the Scripts — Cannot Verify the TLS Certificate

>[!info] The next FOS release and FOG 1.6 dev-branch
>The refusal is in the next FOS release. It needs a FOG server on FOG 1.6
>dev-branch or later, which sends `fosscripts=`. An older FOS ignores
>`fosscripts=` and keeps reading the share. It never shows these lines.

## Symptom

A task stops at the start, in the post-init step. Before the "An error has
been detected!" screen, FOS prints one of these lines:

```
 * Cannot verify the TLS certificate of https://fog.example.com/fog/, and the kernel command line has no fogpin=. Refusing to fetch the scripts FOS runs as root. Make the FOG server send fogpin=, or give it a certificate the init trusts.
```

```
 * The FOG server's TLS key does not match fogpin= on the kernel command line. Refusing to talk to it.
```

The error screen then shows one of these reasons. See
[[kb/troubleshooting/fos-scripts-fetch-failed|FOS Stops With "The postinit scripts from the FOG server failed"]]:

- `no request was sent: the TLS key of the FOG server cannot be checked`
- `the FOG server's TLS key does not match fogpin= (curl exit 90)`

## Cause

FOS fetches the scripts that it runs as root from the FOG server. It fetches
them only over a connection that it can check:

- The kernel line carries `fogpin=`, the hash of the FOG server's TLS key. FOS
  accepts only that key.
- Or the init trusts the certificate chain of the FOG server.

Other FOS requests continue without a check when neither holds. The script
fetch does not. It stops, and it sends no request.

The FOG server sends `fogpin=` whenever `web=` names the FOG server itself, so
a default install is not affected. A reverse proxy, or a separate web host
with a private certificate authority, is affected. Then `web=` names a host
whose key the FOG server does not pin, and the init does not trust the
certificate. The second line above means the key of that host changed, or
something other than the FOG server answers.

## Fix

Use one of these:

- Make `web=` name the FOG server itself, so that the FOG server sends
  `fogpin=`.
- Give the web server a certificate from a certificate authority that the init
  trusts.
- Build a custom init that trusts your certificate authority. See
  [[kb/how-tos/customize-the-fos-init|Customize the FOS init]].

For the second line, check that the certificate of the FOG server did not
change. If it changed on purpose, the FOG server sends the new `fogpin=` with
the next boot menu. Boot the host again.

## Workaround for older versions

An older FOS ignores `fosscripts=` and reads the scripts from the share. It
does not refuse. It also gets none of the protection of the script store. A
script that runs a file from a share reopens the hole.

## See also

- [[kb/troubleshooting/fos-scripts-fetch-failed|FOS Stops With "The postinit scripts from the FOG server failed"]]
- [[kb/how-tos/post-init-scripts|Post-init Scripts]]
