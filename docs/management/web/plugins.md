---
title: Plugins
aliases:
    - Plugins
    - Plugin Management
    - 1.6/management/web/plugins
    - plugins-versions
description: Turning the plugin system on, what the bundled plugins are, and how to install a third-party plugin
context_id: plugins
tags:
    - 1_6-changes
    - management
    - web-management
    - plugins
---

# Plugins

Plugins add functionality that some FOG sites want and others do not — LDAP
and OpenID Connect sign-in, Slack notifications, Windows product keys.
Each one is a directory of PHP that FOG discovers, activates on request, and
gives its own entry in the sidebar.

FOG ships a set of bundled plugins, and from FOG 1.6 you can also install
plugins written by other people.

>[!info] FOG 1.6
>This page describes FOG 1.6. The plugin system exists on 1.5.x too, but the
>screens and what you can do with them are different enough that 1.5 has its
>own page: [1.5 version](https://docs.fogproject.org/en/1.5/management/web/plugins/). Enabling it is the
>same on both.

## Turning the plugin system on

Plugins are off until you enable them.

1. Log in to the FOG web UI.
2. Go to **FOG Configuration → FOG Settings**.
3. Find the **Plugin System** section.
4. Tick **FOG_PLUGINSYS_ENABLED**.
5. Click **Save Changes**.

Reload the UI and a **Plugins** entry appears in the main menu, taking you to
**Plugin Management** — a single list of every plugin FOG can see. (On 1.5
this is a gear wheel leading to a three-page workflow instead — see the
[1.5 version](https://docs.fogproject.org/en/1.5/management/web/plugins/) of this page.)

## The Plugin Management list

| Column | What it tells you |
|---|---|
| **Plugin Name** | The plugin's machine name, and any status badge |
| **Description** | From the plugin's own manifest |
| **Version** | The plugin's version, or an em dash if it never declared one |
| **Path** | The directory the code was found in — this is how you tell a bundled plugin from one you installed yourself |
| **Activated** | Whether its hooks, pages and menu entry are live |
| **Installed** | Whether its database tables have been set up |

Tick the plugins you want to act on and use the buttons below the list:
**Activate selected**, **Deactivate selected**, **Install selected**,
**Uninstall selected**, **Update selected**, **Forget selected**.

### Activated and Installed are two different things

This trips people up, so it is worth being explicit:

- **Install** sets up the plugin's database tables. It is safe to re-run and
  never destroys data.
- **Activate** makes the plugin's code actually run — its hooks register, its
  pages route, its menu entry appears.

A plugin normally wants both. Deactivating a plugin stops it running but leaves
its tables and its data alone, so you can turn it back on and pick up where you
were.

### Badges

- **Update available** (amber, on the plugin name) — the plugin's code contains
  database steps this server has not applied yet, typically after a FOG
  upgrade. Click it, or use **Update selected**. This is the only badge that is
  also a button.
- **Incompatible** — the plugin says it does not support this FOG version.
  Hover it for the reason. FOG refuses to activate or install it.
- **Missing** — there is a row for the plugin but its directory is gone. See
  below.

## Compatibility

From 1.6 a plugin declares the range of FOG versions it supports, and FOG
enforces it:

- **Activating or installing outside the range is refused**, with the reason in
  the error message. If you ticked several plugins and one of them is out of
  range, the whole batch is refused — a half-applied change reported as success
  is worse than a clean failure.
- **If a FOG upgrade moves the server out of a plugin's range**, the next page
  load deactivates that plugin and logs why. Its tables and its applied
  migrations are left alone, so once a compatible version of the plugin is
  available, re-activating is one click and nothing has been lost.

A plugin that declares no range is treated as compatible with everything, which
is what keeps older plugins working.

## When a plugin's code disappears

Deleting a plugin's directory does not delete its row, and that is deliberate:
absence is not reliably permanent. An unmounted volume, or a web tree caught
mid-upgrade, makes every plugin vanish at once, and a system that reacted by
dropping their rows would throw away real state over a temporary condition.

So the row stays, badged **Missing**. It cannot be activated or installed. Put
the code back and it resumes exactly where it left off, applied migrations and
all.

If the plugin is gone for good, tick it and use **Forget selected** to delete
the row. Forget only works on rows whose code really is absent — if the plugin
is still on disk, FOG tells you to uninstall it instead.

>[!warning] Forget does not drop the plugin's tables
>What to drop is described by the plugin's own code, which is exactly what is
>no longer there. Its tables stay behind, and removing them is a manual job. If
>you still have the code, **Uninstall** first and Forget afterward.

## Where plugins live

There are two directories FOG looks in, and which one a plugin sits in decides
whether it survives an upgrade:

| Directory | Holds | Survives a FOG upgrade? |
|---|---|---|
| `<webroot>/lib/plugins/` | the plugins bundled with FOG | **No** — the installer re-lays this tree |
| `/opt/fog/plugins/` | everything third-party | **Yes** |

The installer deletes and rewrites the web root on every run, so a plugin
placed in `lib/plugins/` is silently removed by your next upgrade.
`/opt/fog/plugins/` sits outside the web root precisely so that cannot happen.
**Install third-party plugins there.**

The services that run as root do not load a plugin that you put in
`<webroot>/lib/plugins/` yourself. See
[[service-code-folder|Where the FOG services load their code]].

You do not need to do anything to make an external plugin's JavaScript, CSS and
images load — FOG maintains a symlink for it automatically.

### Where the bundled plugins come from

As of 1.6 the bundled plugins are no longer part of the `fogproject`
repository. They live in
[FOGProject/fog-plugins](https://github.com/FOGProject/fog-plugins), and each
FOG release pins a specific plugins release. `installfog.sh` downloads and
verifies that release during installation — there is nothing extra for you to
run.

Two consequences worth knowing:

- **The installer needs to reach GitHub** for plugins, just as it already does
  for iPXE binaries.
- **For an offline install**, unpack the matching `fog-plugins` release into
  `packages/web/lib/plugins/` before running the installer. The fetcher leaves
  a hand-placed tree alone rather than overwriting it.

## Installing a plugin from an archive

FOG 1.6 can install a third-party plugin from a `.tar.gz` through the web UI.
There is always the alternative of doing it yourself as root — `git clone` or
untar into `/opt/fog/plugins/` — which needs nothing switched on and is a
perfectly good answer.

### Switching uploads on

Two independent switches, both required:

1. **`FOG_PLUGIN_UI_INSTALL_ENABLED`** in **FOG Configuration → FOG Settings →
   Plugin System**.
2. **`sudo bin/fog-plugin-uploads.sh enable`** on the server, which makes
   `/opt/fog/plugins` writable by the web server and relabels it for SELinux.
   The same script takes `disable` and `status`.

>[!warning] Understand what you are turning on
>A plugin is PHP that FOG loads and runs as the web server user. Making its
>directory web-writable means any file-write bug anywhere in FOG becomes a way
>to put executable code on your server.
>
>That is why the second switch is a root command rather than something the
>settings page can do for itself: granting this authority is deliberately not
>something the application can grant to itself. Turn it on when you need it,
>and `disable` it again afterward if you prefer. `disable` does not approve a
>plugin. See [[#Approving a plugin for the FOG services|Approving a plugin for the FOG services]].

Uploading also needs the **`plugin.install`** permission, which is not part of
`plugin.edit`. Activating code that is already on the server and adding new
code to it are different authorities — see [[roles|Roles & Permissions]].

From FOG 1.8.1 an upload also needs full access (`*`), because the code in a
plugin runs with every right that FOG has. Without it FOG refuses with
`Only a user with full access can upload a plugin.` Installing and activating a
plugin that is already on the server is unchanged.

### Doing the upload

**Plugin Management → Upload plugin**, choose the archive, and FOG unpacks it
somewhere it cannot run from, reads the manifest, and shows you what it found
*before* anything is installed: the plugin's name, version, author, homepage,
the FOG versions and other plugins it requires, its description, how many files
it contains, and the archive's SHA-256. Compare that checksum against the one
the author published, then confirm.

FOG refuses the archive outright if:

- it is not a readable `.tar.gz`;
- it does not contain exactly one top-level directory named for the plugin;
- any path in it is absolute or contains `..`;
- there is no `<name>/config/plugin.config.php` manifest inside it;
- the manifest's name does not match the directory;
- the plugin does not support this FOG version;
- a bundled plugin already has that name;
- it is larger than 64 MB.

Uploading a plugin that is already installed is an upgrade: you are warned that
files will be replaced, and the old copy is only removed once the new one is in
place.

**Putting the files on the server does not activate the plugin.** You still
install and activate it from the list, so "the code is here" and "the code is
running" stay separate decisions.

## Approving a plugin for the FOG services

>[!info] Applies to each FOG version after 1.8.1.30

Most FOG services, such as `FOGScheduler` and `FOGMulticastManager`, run as root.
They load a third-party plugin only after root approves it. The web pages and the
API do not wait for an approval.

Until you approve a plugin, its hooks and events do not run in these services.
For example, a plugin that sends a message when a scheduled task starts can stay
silent. The plugin's own `Tasks/` need no approval.

>[!warning] After the upgrade, approve each third-party plugin one time
>This includes a plugin that you copied to `/opt/fog/plugins` yourself. FOG
>cannot tell it from a plugin that somebody else put there while uploads were on.
>The plugins that ship with FOG need no approval.

These places name each plugin that waits, with the command to run:

- the output of the installer
- the log of each FOG service, when the service starts
- the **Plugin Management** list

To approve a plugin, run this as root on each FOG server and storage node that
has it:

```bash
sudo /opt/fog/bin/fog-plugin-approve.sh approve <name>
```

The command shows the name, the version, the number of files and the SHA-256 of
the files. Answer `yes` only if you trust the code. Then let the command restart
the FOG services.

| Command | What it does |
|---|---|
| `list` | Shows each third-party plugin with its version and state |
| `approve <name>` | Approves the files as they are now |
| `approve --yes <name>` | The same without a question. You restart the services yourself |
| `remove <name>` | Takes the approval back |

| State | What it means |
|---|---|
| `approved` | The services load the same files as the web pages |
| `changed since` | The plugin changed. The services keep the approved version |
| `not approved` | The services do not load the plugin |

- **Update:** approve the plugin again after each update.
- **Delete:** if you delete the folder of a plugin by hand, run `remove` too. The
  services keep the approved copy until then.
- **Refused:** a plugin with a symbolic link, a plugin of 512 MB or more, or one
  with more than 50,000 files and folders. Composer makes links in `vendor/bin`.
  Delete that folder, because FOG does not use it.

The approved copies are in `/opt/fog/plugins-approved`. Do not edit them. The
services refuse a copy that does not belong to root or that another user can
change.

## The bundled plugins

This is the 1.6 set. See the [1.5 version](https://docs.fogproject.org/en/1.5/management/web/plugins/) of
this page for how it differs on the older line.

| Plugin | What it does |
|---|---|
| **capone** | Match a machine's DMI value against a key you define and deploy the associated image, without registering the host first. FOG 1.8 and earlier. See [[#Capone is retired in FOG 1.9\|Capone is retired in FOG 1.9]] |
| **directorygroups** | Keep a list of Active Directory domains, browse their OUs, and group hosts by OU. Replaces **ou**. See [[directory-groups\|Directory Groups]] |
| **helloworld** | A skeleton example plugin — the reference for people writing their own |
| **ldap** | Authenticate FOG users against an LDAP or Active Directory server. Needs your distribution's `php-ldap` package. See [[management/web/ldap\|LDAP Authentication]] |
| **location** | Point hosts at the storage node local to their site, for sites with more than one place to fetch an image from. FOG 1.8 and earlier. See [[#Location and OU are retired in FOG 1.9\|Location and OU are retired in FOG 1.9]] |
| **ntfy** | Notifications via ntfy.sh or your own ntfy server. Moves into FOG in 1.10. See [[#Notification plugins move into FOG in 1.10\|Notification plugins move into FOG in 1.10]] |
| **oidc** | Sign in to FOG with an OpenID Connect identity provider (Entra ID, Keycloak, Okta, ...). See [[oidc\|OpenID Connect Sign-in]] |
| **ou** | Predefine Active Directory OUs and associate them with hosts. Directory Groups replaces it. See [[directory-groups\|Directory Groups]]. FOG 1.8 and earlier. See [[#Location and OU are retired in FOG 1.9\|Location and OU are retired in FOG 1.9]] |
| **pushbullet** | Pushbullet notifications. Moves into FOG in 1.10. See [[#Notification plugins move into FOG in 1.10\|Notification plugins move into FOG in 1.10]] |
| **slack** | Slack notifications. Moves into FOG in 1.10. See [[#Notification plugins move into FOG in 1.10\|Notification plugins move into FOG in 1.10]] |
| **subnetgroup** | Assign hosts to groups automatically based on their IP subnet |
| **taskstateedit** | Create and edit FOG's task states |
| **tasktypeedit** | Create and edit FOG's task types |
| **windowskey** | Associate Windows product keys with images, applied to hosts on deploy. Keys stay with the host if the plugin is removed |
| **wolbroadcast** | Wake-on-LAN across separate broadcast addresses, for when you cannot configure your switches to forward it |

### Capone is retired in FOG 1.9

>[!info] Applies to FOG 1.9 and later

[[management/web/hardware-models#Images|Deploy by Hardware Model]] replaces the
Capone plugin. FOG 1.9 does not install or activate Capone. The upgrade removes
its settings, its permissions and its boot menu item.

Before you upgrade:

- If Capone or the plugin system is turned off, and you want to keep the Capone
  rules, turn it on. The upgrade converts the rules only when Capone is active.
- Remove each boot menu entry of your own that uses `mode=capone`. It stops
  working.

The upgrade converts the rules one time. Each different key becomes one hardware
model, with the images of that key and one **Equals** rule for any manufacturer.
The Capone DMI field sets the source of the rule:

| Capone DMI field | Source of the rule |
|---|---|
| `system-product-name` | System product |
| `system-version` | System version |
| `baseboard-product-name` | Board product name |
| `system-serial-number` | Serial number |
| `chassis-asset-tag` | Asset tag |

With another DMI field, the upgrade converts no rule. It also skips these:

- A rule with no key, or with no usable image
- A key that an **Equals** rule for any manufacturer has already
- A key that differs from another key only in an accent, such as `Café` and `Cafe`

The upgrade never offers an image with fewer limits than Capone had:

- It copies the menu password, the network limits and **Not Registered Hosts**
  from the Capone menu item to **Deploy by Hardware Model**.
- It converts no rule if it cannot copy the limits. Examples: a submenu above the
  Capone item has a limit, the item is shown to another group of hosts, or
  **Deploy by Hardware Model** has a limit of its own.

After the upgrade, open the **Audit Log** and find the row **Capone rules**. It
gives the counts and each rule that was not converted, with the reason. To add
such a rule by hand, create a hardware model with a rule and an image. Your old
rules stay in the `capone` database table.

If the Capone shutdown setting was on, the upgrade checks **Shut down after
deploy** on each hardware model that it makes. See
[[management/web/hardware-models#Shut down after the deploy|Shut down after the deploy]].

One thing differs from Capone: Deploy by Hardware Model is for unregistered and
pending machines only.

### Location and OU are retired in FOG 1.9

>[!info] Applies to FOG 1.9 and later

FOG 1.9 does not have the Location plugin or the OU plugin. The upgrade converts
their data, then removes them and their role permissions.

If one of these plugins is turned off and you want to keep its data, turn it on
before you upgrade. The plugin system (`FOG_PLUGINSYS_ENABLED`) must also be on.
The upgrade converts the data one time.

For locations, see
[[management/web/location#Move from the Location plugin|Move from the Location plugin]].

#### Move from the OU plugin

The **Organizational Unit** field of the host replaces the OU plugin.

>[!warning] Check `FOG_DIRECTORY_PLACEMENT_ENABLED` before you upgrade
>The FOG Agent reads the **Organizational Unit** of the host. It never saw the OU
>of the plugin. With this setting on, FOG can move a joined computer to the OU
>that the plugin gave it.

The upgrade writes the OU of each linked host into **Organizational Unit**. It
replaces the value of the host, because the plugin won over it.

- The upgrade does not convert an OU that has no name or no DN.
- A host in a group that Directory Groups manages keeps its value. If the value
  is empty, the host gets the OU of the plugin.
- The upgrade does not change the domain, the credentials or **Join Domain after
  image task**.

After the upgrade, open the **Audit Log** and find the row **OU plugin**. It says
which hosts kept their value and which values were replaced. Your rows stay in
the `ou` and `ouAssoc` database tables.

Full Host Registration does not ask for an OU. Set the OU on the host, or use
[[directory-groups|Directory Groups]]. If you install Directory Groups later, see
[[directory-groups#Moving from the ou plugin|Moving from the ou plugin]].

>[!note] Access Control is gone
>The Access Control plugin was replaced by native roles and permissions in
>1.6. For what happens to plugin-era roles on upgrade, see
>[[management/web/roles#Upgrading from the Access Control plugin|Roles & Permissions]].

>[!note] persistentgroups is gone, because the defect it worked around is fixed
>The plugin copied settings from a template host onto every machine that
>joined a group, because on 1.5 a group could not hand anything to a machine
>by itself. In 1.6 a group **grants** its snapins and printers to every
>member, including hosts added later, so there is nothing left to work around
>— and the template-host naming convention goes with it.
>
>**Upgrading removes it for you, trigger included.** The plugin installed a
>database trigger, and deleting the plugin's files never removed that: it
>would have kept copying settings onto every new group member, silently, long
>after the plugin that created it was gone. The upgrade drops the trigger and
>retires the plugin's row, and 1.6 refuses to install or activate the plugin
>again — including a copy kept in the external plugin root, which the upgrade
>does not touch. See
>[[management/web/groups#persistentgroups is retired|Group Management]].

>[!warning] If you ran persistentgroups: it copied Active Directory join passwords between hosts
>The plugin's trigger copied a fixed list of columns from a group's template
>host onto each host that joined the group, and that list included
>`hostADPass` — the AD join password. So adding a host to a group could copy
>the template's domain join credential onto it, in the database, below the web
>application, with no entry in the history log, for as long as the plugin
>existed.
>
>The credential never left your FOG server's own database and was already
>readable there to anything that could read the `hosts` table, so this is a
>notification, not a security advisory. It is here because if you rotate a
>domain join account you need to know the old one may be sitting on hosts you
>never edited by hand, and nothing in the interface would have shown you that.
>The copy happened only on "clean" adds — hosts sharing no printer or module
>setting with the template — so the affected set is not "every host in the
>group" and cannot be worked out after the fact.
>
>**What to do:** if you used the plugin and have rotated, or intend to rotate,
>an AD join account, treat every host that was ever in a
>persistentgroups-managed group as possibly carrying the template's old
>credential and reset it. **Hosts → select them → Mass edit → Active
>Directory** does this across a selection in one action. For one group, use
>**Mass edit** on the group's **Host Associations** tab.

>[!note] Site is gone too, and for the same reason
>Sites and per-site host visibility moved into 1.6 core, so there is no
>longer a Site plugin to activate — the feature is simply there. See
>[[management/web/site-scoping|Site Scoping]].

>[!info] Looking for FOG 1.5's plugin screens?
>1.5's plugin system is the same idea with a different, older interface — a
>three-page activate/install/installed workflow instead of one list, no
>upload, no version/compatibility manifest, and a different bundled plugin
>set (it still has `accesscontrol` and `site`, since 1.6's roles and core
>Sites replace them). See the [1.5 version](https://docs.fogproject.org/en/1.5/management/web/plugins/) of
>this page.

### Notification plugins move into FOG in 1.10

>[!info] Planned for FOG 1.10. Nothing changes in FOG 1.9

Notifications become a part of FOG, so the **slack**, **ntfy** and
**pushbullet** plugins are retired in FOG 1.10.

- **Your setup:** the upgrade to 1.10 moves each active setup, and it reports a
  setup that it cannot move.
- **The API:** it stays, but FOG itself has it and no longer a plugin. So its
  addresses change. This matters only when a script of yours adds, reads or
  changes these setups through the API.

| Address in FOG 1.9 | In FOG 1.10 |
|---|---|
| `/api/v2/ext/slack-accounts` | `/api/v2/notification-channels` |
| `/api/v2/ext/ntfy-topics` | `/api/v2/notification-channels` |
| `/api/v2/ext/pushbullet-accounts` | `/api/v2/notification-channels` |
| `slack`, `ntfy` and `pushbullet` in version 1 and in the addresses without a version | `/api/v2/notification-channels` |

The old addresses stop in FOG 1.10. The fields of the new one are not final. The
documentation of FOG 1.10 will describe them.

### Subnet lists of a subnet group

*fog-plugins v1.6.47 and later.*

FOG checks the **Subnets** list on the add page, on the edit page, in the REST API
and on import. It refuses a list with a wrong entry.

- Each entry has the form `a.b.c.d/0-32`, for example `192.168.1.0/24`.
- Put a comma between entries.
- Do not use leading zeros, as in `010.0.0.0/8`.

## Writing your own

The full guide is
[[plugin-development|Building a FOG Plugin — Start to Finish]], which walks
from an empty directory to a working, installable plugin using the bundled
`helloworld` example. Database changes have their own page:
[[plugin-schema-migrations|Plugin Schema Migrations]].
