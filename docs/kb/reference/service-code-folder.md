---
title: Where the FOG Services Load Their Code
aliases:
    - Where the FOG Services Load Their Code
    - Code folder of the root services
description: The services that run as root load FOG's code from /opt/fog/lib/web, a copy that only root can change. The services of the web server user load it from the web folder
context_id: service-code-folder
tags:
    - reference
    - security
    - services
    - installation
---

# Where the FOG services load their code

The FOG services that run as root load FOG's code from `/opt/fog/lib/web`. This is a copy that only root can change. The services that run as the web server user load the code from the web folder.

The web server user owns the web folder. So a service that runs as root must not load code from there. Without the copy, a bug in a web page that writes a file could let an attacker run code as root.

| Runs as | Services | Loads the code from |
|---|---|---|
| root | FileDeleter, ImageSize, ImageVerify, MulticastManager, NetworkServices, PingHosts, Scheduler, SnapinHash, SyncReplicator | `/opt/fog/lib/web` |
| web server user | AgentReleaseSync, PluginRunner, RetentionRunner, WebhookSender | the web folder |

The file `/opt/fog/service/etc/config.php` picks the folder by the user that runs the service. If that user cannot be read, the service gets the copy. The installer writes this file, so do not edit it.

The paths on this page are for a FOG program folder of `/opt/fog`.

## Your own PHP files in the web folder

>[!warning] The root services do not run your files in the web folder
>The web pages and the services of the web server user still load from the web folder. The services that run as root do not.

This includes a plugin in `lib/plugins` of the web folder that did not come with FOG, and a symbolic link there to a folder of your own. A root service names such a plugin in its log when it starts.

Put your plugin in `/opt/fog/plugins` and approve it. See [Approving a plugin for the FOG services](https://docs.fogproject.org/en/latest/management/web/plugins/#approving-a-plugin-for-the-fog-services).

## What is in the copy

The installer builds the copy on a main server and on a storage node. It copies these from the `packages/web` folder of its own source, never from the web folder:

- `commons`, `src`, `vendor` and `lib`, with the plugins that come with FOG
- `maintenance/node_creds.php`

The installer writes `commons/config.class.php` and `commons/fogpaths.php` in the copy. All of the copy belongs to root. Folders have mode `0755` and files have mode `0644`. The exception is `commons/config.class.php`, which has mode `0600`.

The copy has no web pages and no translations. The services use the English texts.

## The database password is in two files

There are two files with the database password:

- `commons/config.class.php` in the web folder
- `/opt/fog/lib/web/commons/config.class.php`, which only root can read

If you change the database password by hand, change it in **both** files, or run the installer again, which writes both. If you edit the file in the copy, keep it owned by root, with mode `0600`. A running service keeps the code that it started with, so restart the services.

`bin/fog-service-code.sh` takes the passwords for the copy from `/opt/fog/.fogsettings`. Before you run it, check that the `DB_*` values there are current. If they are not, the command puts the old password back in the copy.

## When a root service does not start

A service that runs as root checks the copy when it starts. It does not start if one of these is true:

- A file or a folder of the copy, or a folder above it, does not belong to root.
- The group or other users can write to one of them.
- One of them is a symbolic link.
- A part of the copy is gone.

The service writes one line to its log that names the installer, and ends. It never loads the code from the web folder instead. Run the installer again.

## What the installer does

The installer builds the new copy beside the old one, and puts it in place while the services are stopped. If the build fails, the installer ends with an error, and the old copy stays. These steps show in the installer output:

```
Checking the folders above the FOG folder
Building the code folder of the root services
Installing the code folder of the root services
```

`/opt/fog`, `/opt/fog/lib` and every folder above them must belong to root, and the group and other users must not be able to write to them. The installer sets this for `/opt/fog` and `/opt/fog/lib`. A folder above `/opt/fog` is yours to fix. The installer stops before it changes the database or FOG files, and names the folder:

```
 * <folder> can be changed by an account other than root. Give it to root (chown root) and close it for others (chmod go-w).
```

Do what the line says, then run the installer again.

## Build the copy again without a full install

This command is for developers. A change in `packages/web` reaches the root services only through the copy. A `copybacktrunk.sh` deploy does not change the copy.

Run it from a FOG checkout on the server:

```bash
sudo bin/fog-service-code.sh [<source>]
```

`<source>` is a FOG checkout, or its `packages/web` folder. The default is the checkout of the script. Root runs the code in `<source>`, so name only a folder that you trust.

The command:

- refuses the web folder as a source
- refuses a source without `lib/plugins`. Run `bin/fetch-plugins.sh` in that checkout first
- takes the passwords from `.fogsettings`
- stops the services that run now, and starts them again. A service that you stopped stays stopped
- writes its errors to `bin/error_logs/fog_service_code_error.log`

>[!warning] Run it only by hand, as root
>Do not start this command from the web server, and do not add a `sudo` rule for it. The web server user could then choose what root runs.

## Uninstall and revert

The uninstaller removes `/opt/fog/lib/web`, with the database password in it.

`bin/revertfog.sh`, which takes a server back to FOG 1.5, removes the copy and leaves the FOG services stopped. Run the 1.5 installer to start them.

## What this does not protect

- The web server user still controls the web pages and the database. It can create a task, change a setting and read what FOG stores. The root services act on that data.
- An old break-in is not cleaned. If an attacker already ran code as root, install the server again.
- The source folder of the installer is trusted. A user who can change the checkout that root installs from can change what root runs.
- The PHP configuration is trusted, for example `php.ini`, `auto_prepend_file` and `opcache.file_cache`. If you turn on a file cache for the PHP command line, only root must be able to write to that folder.
