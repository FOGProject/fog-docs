---
title: Directory Groups
aliases:
    - Directory Groups
    - Directory Domains
    - Directory Groups plugin
    - 1.6/management/web/directory-groups
description: Connect FOG to one or more Active Directory domains, browse their OUs, and group hosts by OU
context_id: directory-groups
tags:
    - 1_6-changes
    - 1_9-changes
    - management
    - web-management
    - plugins
    - active-directory
---

# Directory Groups

The **Directory Groups** plugin connects FOG to your Active Directory
domains. It keeps a list of domains, shows the OUs of each domain as a tree,
and groups hosts by OU. FOG uses the connection of a domain to move the computer
account of a host into the OU set on that host.

Directory Groups replaces the **ou** plugin. The **ou** plugin supports one
domain. Directory Groups supports many.

>[!info] FOG 1.6
>Directory Groups exists in FOG 1.6 only. For how placement works and how to
>set the AD fields on a host, see [[ad-integration|Active Directory Integration]].

## Turning it on

Directory Groups is a bundled plugin. Turn the plugin system on first. See
[[management/web/plugins|Plugins]].

1. Go to **Plugins**.
2. Tick **directorygroups** in the list.
3. Click **Install selected**. Install also activates the plugin.

Two entries appear in the main menu: **Directory Domains** and
**Directory Groups**.

## Directory Domains

A directory domain holds the connection details for one Active Directory
domain. Go to **Directory Domains → Create New Domain** to add one.

| Field | What to enter |
|---|---|
| **Domain Name** | The DNS name of the domain, for example `example.com` |
| **Description** | A note for your own use |
| **Server URI** | The directory server, for example `ldaps://dc1.example.com:636` |
| **Bind DN** | The account FOG uses to read the directory and to move computer accounts, for example `CN=fog-placement,CN=Users,DC=example,DC=com`. See [What the bind account needs](#what-the-bind-account-needs) |
| **Bind Password** | The password of the bind account |
| **CA Certificate Path** | The path on the FOG server to the CA certificate file, for example `/etc/ssl/certs/example-ca.pem` |
| **Computer Search Base** | The base DN where FOG looks for computer accounts, for example `DC=example,DC=com` |
| **OU Browse Base** | The DN where the OU tree starts. If you leave it blank, the tree starts at the domain root |
| **Join Username** | The account that joins hosts to this domain, for example `svc-join`. See [The join account](#the-join-account) |
| **Join Password** | The password of the join account |

>[!info] Applies to FOG 1.9 and later
>With fog-plugins v1.6.46 or later, the form shows **Bind Password** only while
>**Bind DN** holds a value. If you type a **Join Password**, the form requires a
>**Join Username**. The form does not require either password.

FOG never shows the **Bind Password** or the **Join Password** again after
you save it. When you edit a domain, leave the field blank to keep the stored
password. Neither password is part of any export or any API reply.

### What the bind account needs

The bind account does two jobs. Each job needs different rights.

| Job | When it runs | Rights it needs |
|---|---|---|
| Browse OUs | **Organizational Units** tab, **Browse Directory** button | Read access to the OUs under the **OU Browse Base** |
| Placement | Each agent check-in, when `FOG_DIRECTORY_PLACEMENT_ENABLED` is on | Read access to computer accounts under the **Computer Search Base**, and the right to move them |

Placement moves a computer account from one OU to another. A move is a
write to Active Directory. In each OU that a host can leave, delegate
**Delete Computer objects** to the bind account. In each OU that a host can
go to, delegate **Create Computer objects**. Delegate both on a parent OU to
cover all the OUs below it.

>[!warning] A read-only account can browse but cannot place
>With a read-only bind account, the OU tree and **Browse Directory** work.
>You can pick an OU and save it on the host. Placement then fails, and the
>computer account stays in its old OU. The **Directory Membership** report
>shows the error for each host, for example "Insufficient access". FOG tries
>again later, and fails the same way until the account gets the rights.

If you use FOG only to browse OUs, and `FOG_DIRECTORY_PLACEMENT_ENABLED` is
off, a read-only account is enough.

The bind account is not the domain join account. See
[The join account](#the-join-account).

### The join account

The join account joins a host to the domain. The host uses it, not the FOG
server. The FOG Agent, the legacy FOG Client, and the imaging environment
(FOS) all get the same account.

FOG picks the join account for a host in this order:

- The domain has a **Join Username** and a **Join Password**: FOG sends the
  domain's account. The **Domain Username** and **Domain Password** on the
  host's **Active Directory** tab are ignored.
- The domain has no join account, or only one of the two fields: FOG sends
  the host's own **Domain Username** and **Domain Password**.

FOG sends a join account only to a host with **Join Domain after image task** on.
A host with it off gets no account.

The FOG Agent and the FOG Client get a bare **Join Username** such as
`svc-join` with the domain in front of it, for example `example.com\svc-join`.
A name that already has a domain or an `@` is sent as it is. FOS gets the
name as you typed it, in `hostaduser`, with the domain in `hostaddomain`.

Give the join account **Create Computer objects** in each OU where a new
computer account can go, and the rights to rename and reset the computer
accounts it creates. It needs no rights to move accounts. Placement uses the
bind account for that.

>[!tip] One account per domain
>Set the join account on the domain, and leave the host fields blank. A
>password change is then one edit, not one edit per host.

### How FOG picks the domain for a host

FOG matches the **Domain Name** of the directory domain to the DNS name in the
**Domain Name** field on the **Active Directory** tab of the host. The match
ignores case. If the host domain is not in the list, FOG finds no connection
and does not place the host.

>[!note] FOG Settings
>While Directory Groups is installed, the **FOG Settings** page hides these
>five settings: `FOG_DIRECTORY_LDAP_URI`, `FOG_DIRECTORY_BIND_DN`,
>`FOG_DIRECTORY_BIND_PASSWORD`, `FOG_DIRECTORY_CA_CERT`, and
>`FOG_DIRECTORY_BASE_DN`. Each directory domain holds these values now.
>`FOG_DIRECTORY_PLACEMENT_ENABLED` stays visible. Uninstalling the plugin
>shows the five settings again.

## Adding OUs as groups

Open a directory domain and click the **Organizational Units** tab. The tab
shows the OUs under the **OU Browse Base** as a tree.

1. Type in the search box to find an OU.
2. Tick the OUs you want.
3. Click **Add selected as groups**.

Each OU becomes a directory group. The group name is the domain name followed
by the OU path, for example `example.com/Sales/Staging`. An OU that already has
a group shows its group ID and has no tick box.

## Grouping hosts by OU

Go to **Directory Groups** to see the groups and the hosts in each group.
A host also gets a **Directory Group** tab. Use the tab to set the group of
that host.

### Each directory group is a core group

FOG creates a core group for each directory group. The core group has the
same name and holds the hosts. Assign snapins, printers, modules and power
schedules to that core group on the **Groups** page. Each host in the
directory group then gets them, the same as for any other group.

If another group already has the name, or the name is longer than 50
characters, the core group name ends in ` #<id>`. Example: `Sales #12`.

You can add a host on any page that changes group membership: the
**Directory Group** tab, the **Groups** tab of the host, the **Groups**
page, mass edit, CSV import, registration or the API. The rules are the
same on each page:

- **A host is in one directory group at a time.** When a host joins a
  directory group, FOG removes it from its other directory group. Other
  groups are not changed.
- **Joining writes the OU onto the host.** FOG sets **Organizational Unit**
  on the **Active Directory** tab of the host to the OU of the group. If the
  group belongs to a directory domain, FOG also sets **Domain Name**.
- **Leaving changes nothing on the host.** The host keeps its OU and domain
  until you change them.

Deleting a directory group deletes its core group. Deleting the core group
on the **Groups** page deletes the directory group.

>[!note] The join account is not set by the group
>Joining a directory group does not set **Domain Username** or **Domain
>Password**. A join account per domain is tracked in
>[#1887](https://github.com/FOGProject/fogproject/issues/1887).

### Browse Directory on the host page

The **Active Directory** tab of a host has a **Browse Directory** button.

1. Click **Browse Directory**.
2. Pick a domain in the list.
3. Click an OU in the table.

FOG fills **Domain Name** and **Organizational Unit** on the tab. FOG saves
nothing until you click **Update**. The button shows only to users who hold
the `directorydomain.view` permission.

## Moving from the ou plugin

When you install Directory Groups, FOG migrates your existing setup:

- FOG creates the first directory domain from the `FOG_DIRECTORY_*`
  connection settings. FOG takes the domain name from the `DC=` parts of the
  base DN.
- If the **ou** plugin is installed, FOG copies its OUs and host links into
  Directory Groups. FOG keeps the IDs. A second install run copies nothing
  twice.
- FOG creates the core group for each directory group, and writes its OU,
  and its domain when it has one, onto each of its hosts. Before, the plugin
  set the OU only when the legacy client checked in. The host now holds the
  same value itself.

The **ou** plugin stays installed. Uninstall it when you are ready.

>[!warning] Install Directory Groups before you uninstall ou
>Uninstalling **ou** drops its database tables. Install Directory Groups
>first so the migration can copy the data.

>[!info] Applies to FOG 1.9 and later
>FOG 1.9 removes the **ou** plugin and keeps its `ou` and `ouAssoc` tables. See
>[[management/web/plugins#Move from the OU plugin|Move from the OU plugin]].
>When you install Directory Groups, FOG imports the old OUs. It links a host only
>if the **Organizational Unit** of the host is still that OU. A host with another
>value, or an empty value, keeps it and stays unlinked.

## Permissions

Directory Groups adds two permission areas. See [[roles|Roles & Permissions]].

| Area | Controls |
|---|---|
| `directorygroups` | Directory groups: **View**, **Create**, **Edit**, **Delete** |
| `directorydomain` | Directory domains and their bind accounts: **View**, **Create**, **Edit**, **Delete** |

The areas are separate. A role that groups hosts does not get access to the
bind accounts. To add OUs as groups, a role needs `directorygroups` **Create**,
`directorydomain` **View**, and `directorydomain` **Edit**.

## Uninstalling

**Uninstall selected** on the **Plugins** page drops the tables of the
plugin. These tables hold the directory domains and the directory groups. The
core groups stay, with their hosts and grants, as ordinary groups. Delete
them on the **Groups** page if you do not need them. The **ou** plugin is not
changed. The five `FOG_DIRECTORY_*`
connection settings show again on the **FOG Settings** page.
