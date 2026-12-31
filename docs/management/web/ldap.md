---
title: LDAP Authentication
aliases:
    - LDAP
    - LDAP Plugin
    - Active Directory Login
    - Directory Authentication
    - 1.6/management/web/ldap
    - ldap-versions
description: How the LDAP plugin authenticates users against a directory and which role each one receives
context_id: ldap
tags:
    - 1_6-changes
    - 1_9-changes
    - management
    - users
    - roles
    - permissions
    - plugins
    - ldap
    - web-ui
    - web-management
---

# LDAP Authentication

## Overview

The **LDAP** plugin lets people sign in to FOG with their directory
account — Active Directory, OpenLDAP, FreeIPA, or any generic LDAP
server — instead of a password stored in FOG.

>[!info] FOG 1.6
>This page describes FOG 1.6. LDAP group handling changed significantly from
>1.5 — where a directory login gets one of two fixed tiers instead of
>per-group role mappings, and nested groups is a single AD-only checkbox
>instead of a choice of strategies. See the
>[1.5 version](https://docs.fogproject.org/en/1.5/management/web/ldap/) of this page for FOG 1.5.

You do not create these users by hand. The first time someone signs in
successfully, FOG creates a matching user account for them
automatically, and refreshes it on every later login.

### When FOG refuses to create or use the account

From plugin version `v1.6.42`, a directory sign-in never changes an account that
is not its own. FOG refuses the directory sign-in in these cases:

- a FOG account that LDAP does not own has that name already;
- a FOG account has a name that differs in more than upper and lower case, for
  example in an accent, and the directory says that it is another person;
- FOG cannot store the name unchanged, because it is too long or holds a
  character such as an emoji.

FOG also checks the password against the entry it finds by the **name
attribute**. From `v1.6.43`, FOG refuses the sign-in when a server has more than
one entry for the name. The error log and the audit entry `ldap.signin.refused`
say *the directory has more than one entry for the name*, with the server and the
name. Remove the duplicate value in the directory. A duplicate at one server does
not stop a person whose account already has an ID from another server that accepts
them. Choose an attribute that is unique and that people cannot change themselves,
such as `sAMAccountName`.

### Sign in with a full name

To let people sign in with a name such as `kim@company.com`, set the **name
attribute** to `userPrincipalName` or `mail`. From `v1.6.43`, this works with
group matching on and off. For `mail`, enter a bind account too. With
`sAMAccountName`, people type the short name.

For the last two cases in the list, FOG writes the reason to the web server's error log.

### One account belongs to one person

>[!info] Applies to the LDAP plugin from `v1.6.43`

A username can move to another person. So FOG also keeps the ID that the directory
gives to each entry, and signs a person in by that ID. FOG stores the ID at the
next sign-in. You do not have to do anything.

- When somebody's username changes in the directory, the person keeps the FOG
  account.
- When a username goes to a new person, FOG refuses the new person. Delete the old
  FOG account, and the new person gets a new one.

| Server | The ID that FOG reads |
| --- | --- |
| Active Directory | `objectGUID` |
| 389 Directory Server, FreeIPA | `nsUniqueId` |
| eDirectory | `GUID` |
| Every other server | `entryUUID` |

A user cannot change these attributes. If no server gives an ID, FOG uses the
username, as before. A server that is down then does not stop a person who has a
FOG account already. So FOG cannot see that the other server has a different person
with that username. To avoid this, use a directory that gives an ID.

>[!warning] Check your LDAP servers before you update
>At the first sign-in after the update, FOG asks every other LDAP server for the
>username. If a server is down, or its bind password is wrong, FOG refuses the
>sign-in, because that server can know another person with that username. So one
>old server entry that no longer works stops every directory user. Repair it or
>delete it before you update. Keep a FOG administrator with a local password.
>
>A second domain controller of the same domain that is down does not stop the
>sign-in, if FOG can tell that the two belong together. For this, use the same
>search base for both, and enter the host name in FOG, not the IP address.

FOG refuses the first sign-in when another LDAP server has a different person with
the same username. It does not guess. Let every server have a
[[#A domain for each LDAP server|domain]], rename one of the two in its directory, or
narrow the search base of one server so that it does not find that person. When
both servers accept the same password, FOG signs the person in and uses both.

A server without a bind account can refuse the search. Then FOG cannot check it,
accepts the sign-in, and writes a line to the error log.

#### See and remove directory links

Open the user, then **Plugins → Directory Links**. The list shows each directory
entry that can sign in to the account. A user with full access (`*`) can remove a
link. From `v1.6.49`, the account can then stay reserved for that person: see
[[#An account stays reserved]]. In earlier versions, the next person who signs in
with that username gets the account. Remove a link only when the username still
belongs to the owner of the account.

Remove the link in these cases:

- the person's directory account was deleted and made again, so it has a new ID;
- the LDAP server entry in FOG now points to another directory. For many people,
  delete the server entry in FOG and add it again. This also removes its group
  mappings.

The error log and the audit entry `ldap.signin.refused` say why FOG refused a
sign-in, and name the servers and the FOG account.

## What FOG stores for a directory user

- **The directory password is never stored.** The account is marked as
  authenticated by the directory itself; the password field is filled
  with a random value that no typed password can ever match.
- The account is stamped with its **source** so FOG knows it came from a
  directory rather than being created locally. That stamp is what keeps
  the upgrade, the CSV export and the local login path from treating
  directory accounts as ordinary FOG users.

>[!note] Upgrading from an earlier build
>Older versions of this plugin stored a hash of the user's real
>directory password in FOG. Those rows are cleaned up automatically
>on each user's first login after upgrading.

## The server form

>[!info] Applies to FOG 1.9 and later
>With fog-plugins v1.6.46 or later, the server form shows a field only when the
>field applies. On FOG 1.8, the form shows every field, except **Display Name
>Attribute**. That field shows only while **Use Display Name from Directory** is
>ticked.

| Field | When the form shows it | When the form requires it |
|---|---|---|
| **Certificate Verification** | **Use LDAP SSL** is ticked | |
| **CA Certificate Path** | **Use LDAP SSL** is ticked, or the field holds a value | |
| **Group Search DN** | **Group Matching** is ticked | |
| **Group Name Attribute**, **Group Member Attribute** | **Group Matching** is ticked | **Group Matching** is ticked |
| **Nested Groups** | **Group Matching** is ticked, or the value is **Chain** | |
| **Nested Depth** | **Group Matching** is ticked and **Nested Groups** is **Expand**, or the field holds a value | |
| **Kerberos realms** | **Kerberos sign-in** is ticked, or the field holds a value | **Kerberos sign-in** is ticked |
| **Bind DN** | Always | **Kerberos sign-in** is ticked |
| **Bind Password** | **Bind DN** holds a value | |
| **Display Name Attribute** | **Use Display Name from Directory** is ticked | **Use Display Name from Directory** is ticked |

A field that holds a value can stay on the screen after you turn its option off.
This happens when the server can refuse that value. Correct or clear the value.

A saved server can have **Kerberos sign-in** on with no realm or no **Bind DN**.
The edit form then does not require the field that is empty, so you can save
other changes.

The form does not require a **Bind Password**. A sign-in through a server that
has a **Bind DN** needs the password.

If **Display Name Attribute** is empty, or the directory entry has no value for
it, FOG uses the user name.

## Connecting over LDAPS

Tick **Use LDAP SSL** on the server and FOG connects with `ldaps://`
instead of `ldap://`, on whichever port you have set — normally 636.
Two fields on the server's **General** tab then decide how hard FOG
checks the certificate the directory presents.

| **Certificate Verification** | What FOG does |
|---|---|
| **Inherit - use the system ldap.conf setting** | Whatever `TLS_REQCERT` says on the FOG server itself. The default. |
| **Hard - require a valid certificate** | The certificate must be trusted *and* must match the address FOG connects to, or the sign-in fails. |
| **Never - do not verify (insecure)** | The connection is encrypted, but the certificate is not checked at all. |

**CA Certificate Path** is the absolute path to a PEM file holding the
CA that signed your directory's certificate. Leave it blank when that CA
is already in the server's system trust store — which is the case for
any publicly issued certificate, and for a private CA you have installed
system-wide.

Both fields are ignored on a server with **Use LDAP SSL** off, because
there is no certificate to check. There is no StartTLS option — a
connection is either LDAPS or plain LDAP.

### "Inherit" means the operating system, not FOG

**Inherit** does not inherit anything from FOG. It means *make no demand
of my own*, which leaves the decision to the OpenLDAP client library on
the FOG server. That library resolves it from configuration, in this
order:

1. the `LDAPTLS_REQCERT` environment variable, if it is set;
2. `TLS_REQCERT` in `$LDAPCONF`, `/etc/openldap/ldap.conf` or
   `/etc/ldap/ldap.conf`, whichever exists;
3. `demand` — verify, and refuse the connection if verification fails —
   when none of those say anything.

So on an untouched server, **Inherit** verifies. If someone has
previously relaxed `TLS_REQCERT` there to get an internal CA working,
**Inherit** keeps that arrangement running — which is exactly why it is
the default. The plugin asserted no TLS setting of its own before these
fields existed, so `ldap.conf` governed, and defaulting to **Hard** on
upgrade would have broken every install that depended on it.

### Both fields are per server, deliberately

One FOG install can have an Active Directory and an OpenLDAP configured
at the same time, and whether verification can succeed is a property of
the *directory*, not of FOG. Putting a server on **Hard** with its own
CA leaves every other server's setting alone.

>[!warning] Never is a diagnostic, not a fix
>**Never** encrypts the traffic but accepts any certificate at all,
>including one presented by a machine that is not your directory
>server. Use it to confirm that a connection problem really is
>certificate-related, then fix the certificate and move back off it.

### Getting Hard to work with a private CA

Two things have to be true, and only the first one is obvious:

- **FOG has to trust the CA.** Point **CA Certificate Path** at the CA's
  PEM file, or install that CA into the server's system trust store.
- **The certificate has to name the address FOG connects to.** A
  certificate issued as `CN=dc1.example.local` with no subjectAltName
  will not verify when the server's address in FOG is an IP address, no
  matter how correctly the CA is trusted. The failure reads *hostname
  does not match name in peer certificate*. Fix it by entering the name
  the certificate carries in **LDAP Server Address**, or by reissuing
  the certificate with the address you actually use as a
  subjectAltName.

>[!note] The path must be absolute, and readable by PHP
>A relative path is resolved against the PHP process's working
>directory, which is not where you would expect — always give a full
>path beginning with `/`.
>
>The file is opened by the **PHP-FPM pool user**, which is not
>necessarily the account that owns your web root (on RedHat with
>nginx, PHP runs as `apache` while nginx runs as `nginx`). If FOG
>cannot read the file, it writes a line to the web server's error log
>and carries on **without** it — so a private CA quietly stops being
>trusted and **Hard** starts failing until the permissions are fixed.
>
>FOG deliberately does not reject an unreadable path when you save
>it. Administrators routinely configure a server before its
>certificate is in place, and refusing the save would make that
>impossible.

>[!note] Settable outside the web UI too
>Both fields are part of the LDAP server CSV export and import, and
>both are readable and writable on `/fog/ldap/<id>` through the
>[REST API](../../kb/integrations/api.md). An illegal verification
>level, or a CA path that is relative or too long, is refused there
>with a **406** naming the value it rejected — the same rule the form
>applies.

## Time limits

*LDAP plugin v1.6.47 and later.*

| FOG waits for | Limit |
|---|---|
| The connection, at sign-in | 10 seconds |
| Each answer of the directory, at sign-in | 60 seconds |
| Each answer before FOG sends the password, when the entry has several addresses (v1.6.48 and later) | 10 seconds |
| The answer to the check for **Chain** support, when you save a server | 10 seconds |

The limit for an answer is 60 seconds because some sites put an LDAP proxy in
front of the directory. The proxy answers only after the person approves the
sign-in on a phone.

When a server does not answer the password check, FOG stops at once for that
server. It does not try the other forms of the user name. A wrong password still
tries them.

When a server stops answering during the group search, FOG refuses the sign-in at
that server. This applies to password and Kerberos sign-in. That server alone
changes no rights. FOG still asks the next server.

If another server accepts the person, that answer alone sets the directory roles
and user groups. This is the same as when the first server is down.

## What a directory user gets

Directory users are subject to [roles](roles.md) exactly like anyone
else, and — like anyone else — **a directory user with no role has no
access**. The plugin decides what each login earns.

You map **each directory group to whatever it should grant**. On the
server's **General** tab, click **Create New LDAP Group**, enter the
directory group's name, and pick the server it belongs to. Then open
that group and use its **Role Association** and **User Group
Association** tabs to say which [roles](roles.md) and which FOG user
groups it hands out.

The server's own **Grants** tab is a read-only summary of that: one
table listing every directory group on the server and the roles it
grants, another listing the user groups. The grants themselves are
always edited on the group, not here.

Group mappings are **additive**. A user in three mapped groups receives
everything all three grant; there is no ranking and no "highest wins".
Directory groups you have not mapped grant nothing.

>[!info] Looking for FOG 1.5's group model?
>1.5 has one **admin group** and one **user group** per server instead of
>per-group mappings — see the
>[1.5 version](https://docs.fogproject.org/en/1.5/management/web/ldap/#what-a-directory-user-gets) of this
>page.

One setting in **LDAP → Global Options** covers the case where there are
no groups to look at:

| Setting | Applies to |
|---|---|
| **Role when group matching is off** | The server has group matching disabled |

Leaving it unset means such a login earns no role, and therefore no
access.

>[!warning] Group matching off means *everyone*
>On a server with group matching disabled, FOG can authenticate the
>account but has no way to tell an administrator from anybody else.
>The "group matching is off" role is therefore granted to **every
>account in the directory that can bind** — not a subset. Choose it
>accordingly, or leave it blank.

>[!note] Where the old admin/user group settings went
>Earlier builds had a single **admin group** and **user group** per
>server, each mapped to one role. Those became per-group mappings so
>that different groups can grant different roles. Your existing group
>lists are converted automatically on upgrade, using the **Role for
>LDAP admin group** and **Role for LDAP user group** settings as the
>targets — which is all those two settings are still for. Nobody's
>access changes as a result of the conversion.

### The group name must match exactly

*LDAP plugin v1.6.44 and later.*

A mapping gives its rights only to the members of the group that has that
exact name. FOG accepts three forms. Capital letters do not matter.

| You type | It matches |
|---|---|
| `fog-admins` | The group with that name |
| `cn=fog-admins` | The group whose DN starts with that part |
| `cn=fog-admins,ou=groups,dc=corp,dc=example` | Only the group with this full DN |

A mapping for `fog-admins` does not match `not-fog-admins`, `fog-admins-old`,
or a group in a container named `fog-admins`.

Use the full DN when two groups in different containers have the same name. If
you move the group in the directory, change the mapping too.

The **Grants** tab warns you about a mapping that is only a part of a DN, such
as `dc=corp` or `ou=groups`. Such a mapping matches no group. Replace it with
the name of the group.

### Server templates

*LDAP plugin v1.6.44 and later.*

A template on the server form fills in the three attribute fields for your type
of directory. **OpenLDAP**, **Generic LDAP** and **FreeIPA** use `cn` for the
group name, and **Microsoft AD** uses `name`. A template changes only the form.
A server that you saved before keeps its values.

### Who can map a role

You can map a directory group only to a role whose permissions you all hold. For
a user group, that is every role of the user group. The same rule applies when
you rename a mapped group, and when you choose a role in **LDAP → Global
Options**. FOG refuses the change, and the REST API answers `403 Forbidden`. See
[[roles|Roles & Permissions]] for the rule. A mapping that is already stored is
not affected.

The server itself needs full access (`*`), because it decides who each person is
and which groups they are in. Without full access, you cannot add a server, and
you can change only the name and the description of one.

### Grants are re-evaluated on every login

The roles and user groups above are recomputed from the directory each
time the user signs in. Remove someone from a mapped group in your
directory and their next FOG login drops whatever that group granted.

FOG refuses the sign-in of a person who is in no mapped group. From LDAP plugin
v1.6.44 on, FOG then also ends what the directory gave before:

- It removes the roles and user groups that came from the directory.
- It turns off API access for the account, and disables its API tokens and
  OAuth clients.
- It deletes the remembered sign-ins of the account.

When the person is back in a mapped group, the next sign-in gives the roles
back. The API tokens and OAuth clients stay disabled until an administrator
enables them. API access comes back too, but not when an administrator turned it
off. See [[#API access]].

FOG ends rights only when the directory gives a clear answer. It removes nothing
when a server does not answer, when the password is wrong, or when none of the
mapped names is a group on the server. So if you delete the last mapping, or
type a wrong name, people cannot sign in, but they keep their stored rights and
tokens. To end those, change the account itself. FOG never removes the rights of
the last administrator.

Anything an administrator attached to that user **by hand** is left
alone. That carve-out is deliberate: without it the sync would silently
revoke grants you made on purpose, and you would have no way to give a
directory user anything extra.

## Nested groups

By default a user must be a **direct** member of a mapped group. If your
directory nests groups — a mapped group whose members include *other*
groups — those users match nothing until you turn nesting on.

For example, with only `all-techs` mapped:

```
all-staff ──▶ all-techs ──▶ chicago-techs ──▶ alice
```

`alice` is a member of `chicago-techs`, which is a member of
`all-techs`. With nesting off she matches nothing, because she is not a
direct member of anything mapped. Note that `chicago-techs` does **not**
need to be mapped — nesting is about reaching mapped groups through
unmapped ones.

Set this **per server**, on the server's own page, because whether
nesting works and what it costs depends on the directory:

| **Nested Groups** | What it does |
|---|---|
| **Off - direct membership only** | Today's behavior. Direct members only. |
| **Expand - walk the chain (any directory)** | FOG walks up the group tree itself, one query per level. Works on **every** directory. |
| **Chain - LDAP_MATCHING_RULE_IN_CHAIN (AD only)** | The directory resolves the whole chain server-side, in a single query. |

**If you are unsure, choose Expand.** It works everywhere and the cost
is small. Choose **Chain** on Active Directory when you want the lowest
possible query count.

>[!warning] Nesting widens access, including for users who already matched
>A parent group's roles reach **everyone beneath it**. That includes
>people who were already matching directly.
>
>In the example above, if `all-staff` is also mapped, then turning
>nesting on gives `alice` the roles from both `all-techs` and
>`all-staff` — and it does the same for a user who was already a
>direct member of `all-techs`, because that group is still beneath
>`all-staff`.
>
>Before enabling it, look at what your **top-level** groups are
>mapped to. A role attached to a broad parent group like "all staff"
>reaches every nested member of it.
>
>Turning nesting on can only ever **add** access, never remove it, so
>it is safe to enable in the sense that nobody loses anything.

### Chain is refused on directories that cannot do it

`LDAP_MATCHING_RULE_IN_CHAIN` is an Active Directory feature. OpenLDAP,
FreeIPA and other directories do not implement it, and a filter that
uses it there simply matches **nothing** — every nested login would
fail silently.

So FOG asks the directory before saving. Choose **Chain** against a
server that does not advertise support and the save is **rejected**,
with a message telling you to use **Expand** instead. This applies
however the setting is written, including through the REST API.

If FOG cannot reach the directory at all when you save, it cannot prove
support is missing, so the setting is stored and a note is written to
the web server's error log. Configuring a server before it is reachable
therefore still works.

### Depth limit (Expand only)

Walking the tree costs one directory query per level, so **Expand** has
a depth limit. **Chain** has none — the directory does the work — and
ignores this setting entirely.

- **LDAP → Global Options → Default nested group depth** sets the
  default. It ships as **10**.
- **Nested Depth** on an individual server overrides it. Leave it blank
  to inherit the global.

Ten levels is far deeper than most directories nest. If a walk does hit
the limit, FOG writes a line to the web server's error log naming the
server, the user and the depth — so a truncated result tells you it was
truncated rather than looking like a user who simply matched nothing.
If you see it, raise the depth.

Cycles are handled automatically. A group that contains a group that
contains the first one resolves correctly and does not consume the depth
limit.

>[!info] Looking for FOG 1.5's nesting setting?
>1.5 has a single **nested group** checkbox — `LDAP_MATCHING_RULE_IN_CHAIN`
>only, Active Directory only, and unreachable on most pre-February-2026
>installs. See the
>[1.5 version](https://docs.fogproject.org/en/1.5/management/web/ldap/#nested-groups) of this page.

>[!note] posixGroup / memberUid groups cannot nest
>If your groups record membership with `memberUid` rather than
>`member`, nesting cannot work — and that is a property of the schema,
>not a limitation of FOG. `memberUid` holds bare **usernames**, so
>there is no way to express "this group contains that group". Direct
>membership works exactly as before.

### Cost per login

Nesting adds directory queries to each sign-in:

| Strategy | Queries per login |
|---|---|
| Off | 1 |
| Chain | 1 |
| Expand | one per level, up to the depth limit |

There is deliberately **no caching** of group membership, so removing
someone from a directory group takes effect on their very next login
rather than whenever a cache expires.

If the extra queries matter for automation, note that a
[REST API token](../../kb/integrations/api.md) does not touch the
directory at all — only interactive sign-in does. Scripts using a token
cost nothing here, and revoking a token is immediate.

## Several addresses for one directory

*LDAP plugin v1.6.48 and later.*

When a directory has copies, such as two domain controllers of one Active
Directory, use **one** LDAP server entry. Put all the addresses in **LDAP Server
Address**, with commas:

```
dc1.example.com, dc2.example.com
```

FOG asks the first address. When it does not answer, FOG asks the next one. The
copies give the same groups, so a person keeps the same roles.

- All addresses of the entry use the same port, LDAPS setting, CA certificate and
  bind account.
- With LDAPS, the certificate of each server must hold the address that you enter.
- A refused password is never tried at another address. So one wrong password
  counts as one failed try in the directory.
- When a server stops answering after FOG sent the password, FOG refuses the
  sign-in. The person tries again.
- With no **Bind DN**, FOG first reads the root entry of the server without a
  password, to see that the server works. If your directory or LDAP proxy closes
  the connection on that read, enter a bind account.
- FOG does not remember which address answered. While the first one is down, each
  sign-in waits for it first.

Use a separate entry for each **different** directory.

## Multiple LDAP servers

If more than one LDAP server is configured, FOG tries them **all** and
combines the result. There is no order. See
[[#One account belongs to one person]] for a username that two servers know. Every role and user group earned on every server is
granted, the same way multiple group mappings on one server combine.

A server where the account does not exist contributes nothing and never
takes away a match found on another server.

Group mappings belong to the server they were created on, so the same
directory group name on two different servers is two separate mappings
and can grant different things.

The display name and the **allow API** setting are taken from the first
server that accepted the credential, rather than combined — otherwise a
server that grants nothing else could still hand out API access.

From plugin version `v1.6.48`, API access never turns on while a server is
silent. When a server before that first one gives no definite answer, for example
because it is down:

- an account without API access stays without it;
- a new account starts without it;
- an account that has it keeps it, if the server that accepted the person allows it.

The next sign-in where every server answers sets it again. From FOG 1.9 on, it
does not turn on what an administrator turned off. The web server's error log
names the server. If that server is gone for good, delete its entry.

## A domain for each LDAP server

>[!info] Applies to FOG 1.9
>FOG sets the domains, and nobody types them. For FOG 1.8, see
>[[#Domains on FOG 1.8]].

A domain says which directory a person belongs to, for example `example1.com` or
`example2.com`. So two directories can each have a `kim`. The LDAP server of the
chosen domain must accept the password, or FOG refuses the sign-in.

FOG reads the domain from the **Search Base DN** when you save a new LDAP server,
and stores it: `dc=example1,dc=com` gives `example1.com`. When another server has
that domain already, FOG puts the first part of the search base in front, for
example `students.example1.com`. The form shows the domain as text. It changes only
when you change the search base to another domain.

### Sign in with a domain on FOG 1.9

With an LDAP server, the sign-in page has a **Directory sign-in** button. It opens a
page with the username, the password and the **Domain**. With one LDAP server the
domain is chosen already. LDAP servers from before the update get their domain when
somebody opens the sign-in page.

| Page | Who signs in there |
|---|---|
| The sign-in page | People with a local FOG account. No directory gets the password. |
| **Directory sign-in** | People of an LDAP server. A local FOG password does not work. |

Every visitor sees the same domains, before typing a name. So the page tells nobody
which directory knows a person. Every refusal says "Invalid Login", and the web
server's error log gives the reason.

>[!warning] Tell your directory users about the button
>With domains, a directory username and password no longer work on the sign-in page
>for local accounts. Keep a FOG administrator with a local password.

The first time a person signs in there, FOG also asks the other LDAP servers, as it
did before domains, to find an account that the person has already. FOG makes a new
account only when it is certain that there is none. So it refuses that first sign-in
in these cases, and the error log says which one it is:

| Reason | What to do |
|---|---|
| Another LDAP server does not answer | Try again when that server is back |
| A disabled FOG account can be this person's | Enable that account when it is the same person. When it is another person's, rename it and remove its links and past links |

The boot menu, host registration and the API have no list of domains. There, the
name alone works as before. When that is refused, `kim@example1.com` names the
directory.

### Domains on FOG 1.8

FOG 1.8 has version `v1.6.49` of the plugin. There, an administrator types the domain
on the form of each LDAP server, and people type `kim@example1.com` to say which
directory they belong to. When two or more servers have a domain, nobody can sign in
through a server that has none.

### Two people with the same username

The first `kim` gets the FOG account `kim`. The `kim` of the other directory gets
an account with the domain in its name, such as `kim@example2.com`. The two
accounts have their own roles. A full name of more than 50 characters is refused.

With Kerberos sign-in, the realm says which server a person belongs to. When several
servers accept one realm, FOG asks all of them.

### An account stays reserved

When you delete an LDAP server or remove a link, FOG keeps a **past link** for
the account. So nobody else with that username can take the account and its roles.
The person gets the account back when you restore the server from Recently Deleted
(FOG 1.9), or add it again with the same search base.

To give the account to somebody else, open the user, then
**Plugins → Directory Links**, and remove the past link. This releases the
account. The next person who signs in with that username can then get it, with its
roles. If two servers have a person with that username, FOG cannot tell whose
account it is and refuses both. Delete the account in that case.

These accounts are not reserved:

- an account whose link was removed before `v1.6.49`;
- an account that never had a link.

## API access

Each LDAP server has its own **allow API** setting, which controls
whether accounts authenticated through that server may use the
[REST API](../../kb/integrations/api.md). A directory user's API token
still carries only their role's permissions — see
[[management/web/roles#API tokens follow roles|API tokens follow roles]].

>[!info] Applies to FOG 1.9 with LDAP plugin 1.8.0 or later
>**Allow API** is the upper limit for the people of this server, and the start
>value of a new account. FOG applies it at each sign-in:
>
>- **Off:** the person loses API access at the next sign-in here. Until then
>  the User API Token of the person still works. To stop it now, turn off API
>  access of the person.
>- **On again:** the person gets API access back at the next sign-in, if a
>  sign-in took it.
>- **On:** an administrator can still turn API access off for one person, and it
>  stays off. See
>  [[management/web/users#API access of a directory user|API access of a directory user]].
>
>Before, each sign-in wrote the setting of the server over the setting of the
>person.

## Kerberos sign-in

A user on a domain-joined PC already holds a Kerberos ticket. With Kerberos
sign-in on, FOG accepts that ticket, so the user does not type a password.
Apache checks the ticket (SPNEGO). FOG then finds the user on the LDAP
server and applies the same group mappings as a password login.

Requires LDAP plugin 1.7.0 or later, and Apache. FOG does not support
Kerberos sign-in behind nginx.

### How FOG decides

1. The browser opens `/fog/ext/ldap/kerberos`. Apache asks for a ticket
   and checks it against the FOG server's keytab.
2. Apache passes the principal, for example `jdoe@CORP.EXAMPLE.COM`, to
   FOG. FOG reads it on this one URL only, and only when Apache used
   Negotiate.
3. FOG asks each LDAP server that has **Kerberos sign-in** on and lists the
   realm (`CORP.EXAMPLE.COM`). It finds `jdoe` with the server's bind
   account and matches the groups.
4. No server finds the user, or the groups grant nothing: no session. The
   user returns to the sign-in form with a message.

A local account with the same name is never taken over. The role network
limits and the API-only refusal apply as they do to a password login. The
login history shows the session with the source `kerberos`.

### Server settings

| Setting | What it does |
|---|---|
| **Kerberos sign-in** | This server answers Kerberos sign-ins. It needs at least one realm and a bind DN, also when you save the server through the API or an import. A sign-in also needs the bind password. The bind account is needed because FOG does not have the user's password to search the directory with. |
| **Kerberos realms** | The realms this server answers for, comma-separated, for example `CORP.EXAMPLE.COM`. FOG stores them in capital letters and compares them without regard to case. |

The global setting `FOG_PLUGIN_LDAP_KERBEROS_REDIRECT` (FOG Configuration,
category **Plugin: LDAP**) sends the login page straight to Kerberos
sign-in. It is off by default. A browser without a ticket returns to the
sign-in form, and **Log out** goes to the sign-in form, so local password
login always stays available. Turn on automatic redirect for one provider
only. When an OpenID Connect provider also has it on, FOG 1.9 redirects nobody.
The sign-in page says so and asks the person to choose. FOG 1.8 goes to the
OpenID Connect provider.

### Set up the domain side

1. Create a service account for the FOG web server, for example
   `svc-fogweb`. Set its password to never expire.
2. Register the SPN for the name users type in the browser:
   `setspn -S HTTP/fog.corp.example.com svc-fogweb`
3. Create the keytab:
   `ktpass -princ HTTP/fog.corp.example.com@CORP.EXAMPLE.COM -mapuser CORP\svc-fogweb -crypto AES256-SHA1 -ptype KRB5_NT_PRINCIPAL -pass * -out fog-http.keytab`
4. Copy the keytab to the FOG server, for example to
   `/etc/apache2/fog-http.keytab` (`/etc/httpd/` on Red Hat family systems).
   Give it to root and the Apache group, mode `0640`.
5. Add the FOG name to the browsers' intranet zone (Edge and Chrome on
   Windows read the Local intranet zone; Firefox reads
   `network.negotiate-auth.trusted-uris`).

Use the name in the SPN to open FOG. A browser asks for a ticket for the
name in its address bar. An IP address gets no ticket.

### A server with more than one address

>[!info] Applies to FOG 1.9 and later

By default, Kerberos sign-in goes through the address in `FOG_WEB_HOST`. If
people also open FOG under another name, add that name:

1. Register an SPN for the name, and add its `HTTP/<name>` entry to the keytab.
   Without it, Windows gives no ticket for that name.
2. Open the LDAP server that has **Kerberos sign-in** on. In **Other addresses
   of this server**, enter each other name on its own line, for example
   `fog.example.com`. Enter it as the browser's address bar shows it. Add a port
   only if the browser shows one.
3. Click **Update**.
4. Add the name to the browsers' intranet zone, as in step 5 of
   [[#Set up the domain side]].

FOG uses a name only when the browser asked for exactly that name, with the
same port. For any other name, FOG uses `FOG_WEB_HOST`. The names of all LDAP
servers with Kerberos sign-in on count together, because they share one sign-in
address.

Only a user with full access can change this list. If the field is not there,
open the **Plugins** page and update the LDAP plugin.

### Set up Apache

Install the module: `libapache2-mod-auth-gssapi` (Debian, Ubuntu; then
`a2enmod auth_gssapi`) or `mod_auth_gssapi` (Red Hat family). Put this
block in its own file, not in the FOG site file. The FOG installer writes
the FOG site file again on every install and update, and does not touch
a separate file.

- Debian, Ubuntu: `/etc/apache2/conf-available/fog-kerberos.conf`, then
  `a2enconf fog-kerberos`.
- Red Hat family: `/etc/httpd/conf.d/fog-kerberos.conf`.

A `<Location>` block at this level applies to every site on the server,
the FOG HTTPS site included.

```apache
<Location "/fog/ext/ldap/kerberos">
    AuthType GSSAPI
    AuthName "FOG Kerberos sign-in"
    GssapiCredStore keytab:/etc/apache2/fog-http.keytab
    GssapiAllowedMech krb5
    GssapiLocalName Off
    GssapiBasicAuth Off
    Require valid-user
    ErrorDocument 401 "<html><head><meta http-equiv='refresh' content='0;url=/fog/management/login.php'></head><body><a href='/fog/management/login.php'>Sign in</a></body></html>"
</Location>
```

- `GssapiLocalName Off` keeps the realm in the principal. FOG needs it to
  pick the LDAP server, and refuses a principal without one.
- `GssapiBasicAuth Off` keeps the browser password box away. FOG refuses a
  Basic sign-in on this URL anyway.
- The `ErrorDocument` line sends a browser without a ticket to the sign-in
  form. It must be a quoted string. A URL there makes Apache send a
  redirect in place of the 401, and the browser then never offers its
  ticket.

Change `/fog/` if FOG is not at the default web root. Run
`apachectl configtest`, then reload Apache.

### When it does not sign in

The reason is in the web server error log, with the prefix
`FOG LDAP Kerberos`. The browser only shows "Kerberos sign-in did not
complete", so the page does not tell a visitor about your setup.

| Log says | Fix |
|---|---|
| `AUTH_TYPE is not Negotiate` | The `<Location>` block is missing, or it does not match the URL. |
| `REMOTE_USER has no realm` | Set `GssapiLocalName Off`. |
| `no LDAP server accepts the realm` | Add the realm to **Kerberos realms** on the server, and turn on **Kerberos sign-in**. |
| `Kerberos sign-in needs a bind account` | Set the bind DN and bind password on the server. |
| `no directory vouches for` | The user is not in the directory, or is in none of the mapped groups. |
| `belongs to another sign-in provider` | A local or OpenID Connect account has the same name. FOG does not take it over. |

## Upgrade notes

- **After the FOG update, open the Plugins page.** If the LDAP plugin shows
  **Update available**, select it and click **Update selected**. This adds the
  table for the directory ID of each person. Until then, FOG finds directory
  people by username only.
- **Check your group mappings before you update to LDAP plugin v1.6.44.**
  Earlier versions also accepted a mapped name that was only a part of the
  group's DN. Someone who had access only that way cannot sign in after the
  update until you map the real name of their group. Also check the roles of
  your directory accounts: a person who never signs in again keeps the role
  that is stored.
- **Existing directory accounts are not given a role by the upgrade.**
  The plugin assigns their role at login, so there is nothing useful for
  a one-time migration to say about them, and copying their old account
  type across would hand every directory account administrator access.
  Configure the three role settings above **before** telling users to
  sign in again.
- Before roles existed, every account this plugin created was in effect
  a full administrator. If that is not what you want, the role mapping
  is where you fix it.
- **Certificate verification does not change on upgrade.** Existing
  servers come through set to **Inherit**, which is the behavior they
  already had — whatever `TLS_REQCERT` on the FOG server says. Nothing
  starts failing because the setting arrived.
