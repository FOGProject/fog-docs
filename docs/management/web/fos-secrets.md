---
title: FOS Secrets
aliases:
    - FOS Secrets
    - FOGSECRET
    - Script secrets
description: Save a password or a key on the FOG server, and read it from a post-init or post-download script as a $FOGSECRET_ variable
context_id: fos-secrets
tags:
    - post-download
    - post-init
    - security
    - management
    - web-management
    - web-ui
---

# FOS Secrets

> [!note]
> This page applies to FOG 1.6 and later.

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

## What the secret store does not protect

-   A script runs as root in FOS. Anything that runs in the script, or in the
    same FOS session, can read the value.
-   A computer inside **FOG_HOSTKEY_ALLOWED_SOURCES** can ask for the token
    of a queued task. It needs only the MAC address of that host. With the
    token, it can then ask for the secrets. Keep the imaging networks apart
    from user networks. Use a join account that can only join computers to
    the domain.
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
