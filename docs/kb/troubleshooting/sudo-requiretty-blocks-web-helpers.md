---
title: "Kernel Signing Fails — sudo: sorry, you must have a tty to run sudo"
aliases:
    - Kernel Signing Fails — sudo requiretty
    - "sudo: sorry, you must have a tty to run sudo"
    - "Error: Failed to sign the kernel for Secure Boot"
    - Kernel Update Fail with Secure Boot on a hardened server
description: Why Secure Boot kernel signing and other FOG web helpers fail on a server whose sudoers sets requiretty, and how to fix it
context_id: sudo-requiretty-blocks-web-helpers
tags:
    - troubleshooting
    - secure-boot
    - certificates
    - installation
---

# Kernel Signing Fails — sudo: sorry, you must have a tty to run sudo

>[!info] FOG 1.6 and later
>The fix is in FOG 1.7.0 ([#2303](https://github.com/FOGProject/fogproject/issues/2303)). Run the installer to apply it.

## Symptom

On **Imaging > Boot > Kernels & Inits** (**FOG Configuration > Kernel Update** in FOG 1.8.0 and earlier), the kernel downloads, and then the update stops with this message:

```
Kernel Update Fail

Error: Failed to sign the kernel for Secure Boot: sudo: sorry, you must have a tty to run sudo
```

The same cause also stops the **Certificates** page from making changes, and stops the server from issuing a certificate to a storage node or a FOG Agent.

The kernel that the clients boot does not change. FOG keeps the existing kernel when signing fails.

## Cause

The web server user (for example `apache` or `www-data`) runs a small set of root helpers through sudo: `fog-sign-kernel`, `fog-sign-node-cert`, and `fog-pki-admin`. The installer writes one sudoers rule for each helper, in `/etc/sudoers.d/fog-secureboot`, `/etc/sudoers.d/fog-pki`, and `/etc/sudoers.d/fog-pki-admin`.

A web request has no terminal (TTY). Some hardened servers, for example with a CIS or STIG profile, set `Defaults requiretty` in sudoers. sudo then refuses every command that does not come from a terminal, so the helpers cannot run.

## Fix

Update to a FOG version that has the fix, and run the installer. Each sudoers rule now also has this line, for its own helper only:

```
Defaults!/opt/fog/bin/fog-sign-kernel !requiretty
```

The line removes the terminal check for that one helper. It gives the web server user no new command. `requiretty` still applies to every other command.

The installer leaves the line out when the server uses `sudo-rs`, the default sudo on Ubuntu 26.04. `sudo-rs` has no `requiretty` setting and never asks for a terminal, so it does not need the line.

## Workaround on older FOG 1.6 builds

Run these commands as root. They add the same lines by hand:

```
echo 'Defaults!/opt/fog/bin/fog-sign-kernel !requiretty' >> /etc/sudoers.d/fog-secureboot
echo 'Defaults!/opt/fog/bin/fog-sign-node-cert !requiretty' >> /etc/sudoers.d/fog-pki
echo 'Defaults!/opt/fog/bin/fog-pki-admin !requiretty' >> /etc/sudoers.d/fog-pki-admin
visudo -c
```

Skip a line if its file does not exist on your server. Do not add these lines on a server that uses `sudo-rs`: it rejects them, and it does not have this problem. If FOG is installed in a folder other than `/opt/fog`, change the paths to match. `visudo -c` must report every file as `parsed OK`.

Do not use `Defaults:apache !requiretty`. That line removes the terminal check from every command the web server user runs, not only from the FOG helpers.

After the change, download the kernel again on the same page.
