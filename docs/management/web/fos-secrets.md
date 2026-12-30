---
title: FOS Secrets
aliases:
    - FOS Secrets
    - FOGSECRET
    - Script secrets
description: Save a password or a key on the FOG server, and read it from a post-init or post-download script as a $FOGSECRET_ variable
context_id: fos-secrets
tags:
    - 1_7-changes
    - post-download
    - post-init
    - security
    - management
    - web-management
    - web-ui
---

# FOS Secrets

> [!note]
> This page applies to FOG 1.7 and later.

> [!warning] Set FOG_HOSTKEY_ALLOWED_SOURCES first
> FOS sends no secrets until **FOG Settings → FOG_HOSTKEY_ALLOWED_SOURCES**
> lists your imaging networks. The setting is empty on a new install. Until
> you set it, every script sees each `$FOGSECRET_` variable empty, with no
> error. The page shows a warning while the setting is empty.
>
> To set it:
>
> 1.  In the web UI, open **FOG Configuration → FOG Settings**, and find
>     **FOG_HOSTKEY_ALLOWED_SOURCES** in the **Security** section.
> 2.  Enter the networks your hosts image from, as a comma-separated list of
>     CIDR ranges or single addresses, for example `10.0.0.0/8,192.168.5.20`.
> 3.  Save, and deploy one host to check that the script gets the value.
>
> The same setting controls the domain join password and the product key. See
> [[kb/how-tos/post-download-scripts#Domain join password and product key|Domain join password and product key]].

The **FOS Secrets** menu keeps passwords, keys and tokens on the FOG server,
apart from your scripts. A [[kb/how-tos/post-download-scripts|post-download script]]
or a [[kb/how-tos/post-init-scripts|post-init script]] names a secret by a
variable. The script text never holds the value. So the script, its history
and its database backups hold no password.

## What a secret is

A secret has a name and a value.

| Part | Rule |
|---|---|
| Name | Starts with a capital letter. Holds only capital letters, digits and underscores. At most 64 characters. A name must match `[A-Z][A-Z0-9_]{0,63}`, for example `DOMAIN_JOIN_PW`. |
| Value | From 1 to 4096 bytes. |

FOG never shows a value again after you save it. The list shows only the
name, the variable name, who changed the secret, and when. No page, export or
REST API call returns a value. Only FOS, with the token of its task, gets the
values. To change a value, enter the name and a new value,
and select **Replace value**. To remove a secret, select it in the list and
delete it.

Secrets are global. Every storage group and every script set sees the same
secrets.

### Permissions

| Permission | Allows |
|---|---|
| `fossecret.view` | See the list of names |
| `fossecret.create` | Add a new name with a value |
| `fossecret.edit` | Replace the value of a name |
| `fossecret.delete` | Delete a name |

Give these permissions only to administrators. A script that names a secret
runs as root on the host, and it can read the value.

## Save a secret

1.  Open **FOS Secrets** in the web UI.
2.  In **Secret name**, enter the name, for example `DOMAIN_JOIN_PW`.
3.  In **Secret value**, enter the value.
4.  Select **Add secret**.

## Read a secret in a script

A script reads the secret as `$FOGSECRET_<NAME>`. For the name
`DOMAIN_JOIN_PW`, the variable is `$FOGSECRET_DOMAIN_JOIN_PW`:

```bash
#!/bin/bash
# Join the deployed computer to the domain. The password is a FOS secret.
[[ -n $FOGSECRET_DOMAIN_JOIN_PW ]] || { echo " * No join password"; return 0; }
# ... use "$FOGSECRET_DOMAIN_JOIN_PW" here
```

FOS sets the variable as a plain shell variable. FOS does not export it, so a
child process does not see it. For example, `env` in the script does not list
it. To give a value to a child process, pass it yourself:

```bash
SMB_PASS="$FOGSECRET_SMB_PASS" ./mount-share.sh
```

FOS unsets each variable right after it runs the entry script. A variable does
not exist after `fog.postinit` or `fog.postdownload` ends. It is also gone
after the task ends.

### When a script gets a secret

A script gets the secrets only when all of these are true:

-   The FOG server sends the script. FOS fetches the post-init and
    post-download scripts from the script store on the FOG server. A script
    that FOS reads from the share gets no secret.
-   `web=` uses `https://`. FOS asks for secrets only over HTTPS. A `web=`
    that uses `http://` gives the scripts no secrets, because the secrets
    would cross the network in clear text.
-   The boot has a task. FOS must hold the token of its task. A boot with no
    task gets no secret. These boots have no task: registration, quick
    inventory, `sysinfo`, debug from the menu, and Secure Boot enrollment. To
    use a secret on such a computer, queue a task, for example an Inventory
    task, in place of the menu item. A registration that continues into a
    deploy gets a task at that point. Its post-download scripts get the
    secrets. Its post-init scripts get none.
-   **FOG_HOSTKEY_ALLOWED_SOURCES** is set, and the host is inside the
    listed networks.

If one of these is not true, the script sees each `$FOGSECRET_` variable
empty. FOS does not stop the task and does not print an error. Test the
variable in your script, as in the example above.

An older FOS never asks for secrets, so its scripts see no `FOGSECRET_`
variable.

## Which computer gets the secrets

FOG sends the secrets of a task to one computer. That computer is the first
IP address that boots the task.

### The first computer owns the task

The first IP address that boots a task owns the secrets of that task. One of
these events makes the owner:

-   The PXE boot menu runs for the task.
-   The hostless boot runs for the task.
-   FOS sends its first host-information request for the task. This is how a
    USB boot gets armed. It is also how a registration that continues into a
    deploy gets armed.

Another IP address can never take over the task. The REST task record shows
the owner as `bootIP`.

### The secrets go out once for each boot

The FOG server sends the secrets one time for each boot. It sends them only
to the owner IP address. A new PXE boot from the same IP address sends them
again. For example, a firmware-first deploy reboots inside the task. The
reboot gets the secrets again.

### Cases that give no secrets

In each of these cases the script sees each `$FOGSECRET_` variable empty.
FOG shows no error to the computer.

-   FOS asks for the secrets a second time in one boot.
-   A second USB boot of the same task. No PXE boot menu runs, so the task
    is not armed again.
-   The IP address of the computer changes between the PXE boot and FOS. A
    second network card, a new DHCP lease, or IPv6 for PXE and IPv4 for FOS
    can cause this. See [The IP address changes between PXE and FOS](#the-ip-address-changes-between-pxe-and-fos).
-   Any request from an IP address that does not own the task.

### The IP address changes between PXE and FOS

By default, FOG fails closed here. FOS has an IP address that differs from the
boot IP address, so FOG sends no secrets.

To tell that this happened, read `faults-web.log`. The result
`refused: not the boot IP` names the owner IP address.

This happens in these cases:

-   A VLAN or a DHCP relay changes between the PXE stage and FOS.
-   Two DHCP servers give out different pools.
-   A custom iPXE script changes the DHCP client ID.
-   The lease time is short.

A normal DHCP server gives iPXE and FOS the same address. FOG's iPXE and FOS
send the same client ID.

To fix it, turn off the boot IP match:

1.  Open **FOG Configuration → FOG Settings**.
2.  Find **FOG_FOS_SECRETS_REQUIRE_BOOT_IP** in the **Security** section.
3.  Clear the check box, and save.

The setting is on by default. It applies to the whole server.

When the setting is off, these rules stay on:

-   The task needs a PXE boot. A task that no boot armed gets no secrets.
-   The secrets go out once for each boot.
-   FOG logs every request.
-   **FOG_HOSTKEY_ALLOWED_SOURCES** still limits the networks.

The cost: a computer on the allowed networks can ask between the real PXE
boot and the real FOS request. That computer takes the secrets. The real
computer then gets none. The log shows
`released: IP differs from boot IP <IP> (boot IP match off)` for the other
computer. Turn the setting off only when your network gives FOS another IP
address than the PXE boot.

### The log

FOG writes each arm and each request for the secrets to `faults-web.log`. To
read it, open the **Log Viewer** and select **FOG Errors (web pages)**. A line
has this shape:

```
FOG bootarm: host <name> task <id> ip <IP>: <result>
FOG fossecrets: host <name> task <id> ip <IP>: <result>
```

| Result | Meaning |
|---|---|
| `arm: owned` | This IP address is now the owner of the task. |
| `arm: re-armed` | The owner booted the task again. It can get the secrets again. |
| `arm refused: task owned by <IP>` | A second computer booted the task. The line names the owner. |
| `arm: other IP <ip>, owner <IP> (boot IP match off)` | A second IP address booted the task while the boot IP match is off. The arm changes nothing. |
| `released` | FOG sent the secrets to the owner. |
| `released: IP differs from boot IP <IP> (boot IP match off)` | The boot IP match is off. FOG sent the secrets to an IP address that is not the boot IP. |
| `refused: not the boot IP (owner <IP>)` | A second computer asked for the secrets. The line names the owner. |
| `refused: already released` | The owner asked a second time in one boot. |
| `refused: no boot` | No computer armed the task. |
| `refused: token` | The task token was not valid. |
| `refused: no mac` | The request held no MAC address. |
| `arm failed: …` | The server could not save the owner of the task. No secret goes out for that task until a later arm succeeds. |

> [!warning]
> The result `arm refused: task owned by <IP>` or `refused: not the boot IP`
> means a second computer asked for the secrets of this task. Treat it as a
> possible theft. Change the secret, and find the computer with that IP
> address.

A log line never holds a secret value or a token.

### Behind a proxy or NAT

Behind a proxy or NAT, every request comes from one IP address. The IP rule
then adds nothing. The once-for-each-boot rule and the log still work.

## What the secret store does not protect

-   A script runs as root in FOS. Anything that runs in the script, or in the
    same FOS session, can read the value.
-   A computer inside **FOG_HOSTKEY_ALLOWED_SOURCES** can copy the MAC
    address of a host with a queued task. If that computer asks first, it
    gets the secrets. The real computer then gets none, and its script
    fails. The log shows both IP addresses. FOG cannot stop this. Only a key
    that the computer itself holds could stop it, and FOG does not have one.
    Keep the imaging networks apart from user networks. Use a join account
    that can only join computers to the domain.
-   A person with `fossecret.edit` can replace a value. A person with the
    script editor permission can write a script that prints a value. Give
    both permissions to administrators only.

## The key that seals the values

FOG seals each value with AES-256 before it writes the value to the database.
The key is the server's bootpin key, in `pki/secrets/` on the FOG server.

> [!warning]
> If the bootpin key is replaced, FOG can no longer read the saved secrets.
> The server then sends none of them, and it logs a fault for each secret
> that it cannot read. Delete each secret and add it again.

Back up the `pki/secrets/` folder with the rest of your FOG server backup. A
database backup alone cannot restore the values.

## Related

-   [[kb/how-tos/post-download-scripts|Post Download Scripts]]
-   [[kb/how-tos/post-init-scripts|Post-init Scripts]]
-   [[management/web/post-download-scripts-editor|Post-download Scripts Editor]]
