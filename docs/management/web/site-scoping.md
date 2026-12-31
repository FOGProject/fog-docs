---
title: Site Scoping
aliases:
    - Sites
    - Site Scoping
    - Site Plugin
    - Object Scoping
    - Multi-Site
    - Site Grants
    - 1.6/management/web/site-scoping
    - site-scoping-versions
description: How sites narrow a user's access to only the hosts, users and groups that belong to their site
context_id: site-scoping
tags:
    - 1_6-changes
    - 1_7-changes
    - management
    - users
    - roles
    - permissions
    - sites
    - web-ui
    - web-management
---

# Site Scoping

## Overview

[Roles & Permissions](roles.md) control **what actions** a user can
perform — view hosts, edit images, start tasks, and so on. They do not
control **which objects** a user sees: a role that grants Host edit
lets that user edit *every* host on the server.

**Sites** add that second dimension. You group hosts, users, groups and
user groups into sites, and a site-scoped user only sees and touches
the objects in their own site(s). A site-scoped help-desk admin at the
"Chicago" site sees only Chicago's hosts, both in the web UI and
through the [REST API](../../kb/integrations/api.md).

Site scoping is layered **on top of** roles, not instead of them. A
user's role still decides what they can do; their sites decide which
objects those actions apply to. Scoping only ever *narrows* — it cannot
grant access a role does not already allow.

>[!info] Sites are part of FOG in 1.6
>Sites used to be a plugin you installed from **FOG Configuration →
>Plugin System**, scoping only hosts and users with no roles or grants. In
>1.6 they are part of FOG itself: the **Sites** section is always in the
>main menu, and there is nothing to enable. Upgrading carries your existing
>sites and their members across. See the
>[1.5 version](https://docs.fogproject.org/en/1.5/management/web/site-scoping/) of this page for how the
>plugin worked.

## Creating sites

1. In FOG 1.9 and later, click **Sites** to open the list, then click **Add**.
   In earlier versions, go to **Sites → Create New Site**.
2. Give the site a unique name (and optional description) and click
   **Create**.

Repeat for each physical location or team you want to scope by.

## Putting objects in a site

A site can contain four kinds of object: **hosts**, **users**,
**groups** and **user groups**. Assignment is always explicit — a
group's site is its *own* setting, not inferred from the sites of its
member hosts.

You can assign from either direction, and both write the same thing:

- **From the site.** Open a site and use its **Associations** tabs —
  Host Association, User Association, Group Association, User Group
  Association — to add or remove members in bulk.
- **From the object.** Open a host, user, group or user group and use
  its **Site Association** tab to choose which site it belongs to, then
  click **Update**.

## Granting a site to a role or a user group

Listing every user on every site works, but it means maintaining the
same list twice: once as "who is in the help-desk role" and once as
"who is in the Chicago site". **Grants** remove the second list.

A site can be granted to:

- a **role** — everyone holding that role gets the site, whether they
  hold it directly or through a user group;
- a **user group** — every member of that group gets the site.

Set them up from either end, exactly like the associations above:

- **From the site.** Open a site and use its **Granted To** tabs —
  **Roles** and **User Groups**.
- **From the role or the user group.** Open a role or a user group and
  use its **Site Grants** tab.

A grant is inherited the moment it applies. Add someone to the
"Chicago Techs" user group and they are in the Chicago site on their
next request; remove them and they are out of it. Nothing is copied, so
the two never drift.

### A grant is not a membership

The distinction matters, and it is why they are separate tabs:

|  | What it means |
|---|---|
| **Association** (Host / User / Group / User Group) | This object *is in* the site. It is one of the things a scoped user at that site can see. |
| **Grant** (Roles / User Groups) | Holders of this role, or members of this user group, *get* the site. It is what puts a person in scope. |

So putting the "Chicago Techs" user group in a site's **User Group
Association** tab makes that group an object Chicago's staff can open
and edit. Putting it in the site's **Granted To → User Groups** tab
gives its members Chicago's hosts. They are different questions about
the same two things, and you may well want one without the other.

### Grants only ever add

A user's sites are the union of everything that reaches them —
their own assignment, plus every grant they inherit. There is no grant
that takes a site away, so adding one can never narrow what somebody
already sees.

## Restricting a user to their site

Two things make a user site-scoped:

1. **They hold a role that is not full access.** A role granting
   **Administrator (full access)** bypasses site scoping entirely. A
   user with *no* role has no access at all and so is never scoped
   either — see [[management/web/roles#Users without a role|Users without a role]].
2. **They reach one or more sites**, through their own **Site
   Association**, through a role they hold, or through a user group
   they belong to.

Once both are true, that user only sees the hosts, users, groups and
user groups in those sites — in list views, in search, on edit pages,
and over the API. Trying to open an out-of-scope object directly
returns them to the dashboard with a permission error.

Tasks follow their host: a scheduled or active task is in scope if the
host it runs against is. Images, snapins and printers are **not**
scoped — they are shared resources, and every user who can see them at
all sees all of them.

One rule follows from the host scope. An image carries no site, but a
user limited to some sites cannot delete an image that a host outside
their sites uses, or has an active task for. FOG refuses the delete and names the count, for
example "2 hosts outside your sites use this image." A user with no
site limit is not refused. See
[[kb/troubleshooting/image-delete-refused-hosts-outside-sites|Deleting an Image Is Refused When Hosts Outside Your Sites Use It]].

>[!info] Fixed on dev-branch
>This refusal is on `dev-branch` now
>([fogproject#3299](https://github.com/FOGProject/fogproject/issues/3299)).
>It is in `stable` with the next release. Earlier builds let a
>site-limited user delete the image, which cleared the image from the
>hosts of every site.

### Pending approvals and logs follow your sites (1.8.1)

The **Pending Hosts**, **Pending MACs** and **Pending Agents** pages, the
pending totals on the dashboard, the task log list, the user login activity
and the Pending MACs report show only the rows of hosts in your sites. A row
that has no host, such as the login of an unknown computer, shows to every user
who can open the page.

From the January 11, 2027 stable release, an agent request with no host is the
exception. You see it only when a host in your sites has one of its MAC
addresses, and no host outside your sites has one. A user with no site limit
sees all requests, and handles the ones that match no host. Before, each user who
could open **Pending Agents** saw them, and could deny them.

**Pending Agents** shows the oldest 10,000 requests. From that release, the page
says so when more requests wait. Deny the ones that you do not know to see the
rest. When a request holds much more data about the computer than an agent
sends, the list shows a part of that data. An approval uses all of it.

Approve, deny and delete act only on rows that you can see. **Approve all
matching**, on **Pending MACs**, is in the menu of **Approve selected**. It
approves the rows in your list that match the filter, and needs no ticked row. If one row in a request is outside your sites,
or someone else already handled it, FOG changes nothing and answers
`An item in this request was not found. Nothing was changed.` Reload the page,
then select the rows again.

To delete a pending host you need the delete permission for hosts
(`host.delete`). Approve needs `host.edit`.

>[!info] Fixed on dev-branch
>This is on `dev-branch` from build 1.8.1.625
>([fogproject#3414](https://github.com/FOGProject/fogproject/issues/3414)).
>It is in `stable` with the next release. In earlier builds these pages also
>held rows of other sites.

### Lists, reports and association tabs follow your sites (1.8.1)

The rest of the web UI follows the same rule. A user limited to sites sees
and changes only the rows of their own sites in:

- the task lists, the task history, the snapin tasks and the multicast
  sessions, with their Cancel buttons;
- the Fleet, Imaging, Hardware, Run History, software, printer, user session
  and directory reports, their tiles, their charts and their exports;
- the association tabs of an image, a snapin, a printer, a role and a user
  group, and the totals on those tabs;
- the DHCP reservations, the audit log, and the people and groups that a
  saved filter is shared with.

Three effects are easy to notice:

- **Smaller numbers.** A report of a site-limited user counts their own hosts
  only, so its totals can be lower than before. A user with full access, and a
  user in the catch-all site, see the same totals as before.
- **Hidden rows stay.** When you save an association tab, FOG keeps the rows
  that you cannot see. It does not remove them.
- **Work outside your sites has no name.** A storage node shows its true
  number of used slots. A slot of another site shows
  `A multicast session outside your sites`.

>[!info] Fixed on dev-branch
>This is on `dev-branch` from build 1.8.1.793
>([fogproject#3414](https://github.com/FOGProject/fogproject/issues/3414)).
>It is in `stable` with the next release.

### The site of a new object

When a user who is limited to sites creates a host, a user, a group or a user
group, FOG puts it in a site, so that its creator can see it:

| The creator is in | Web UI | REST API |
|---|---|---|
| one site | The object joins that site. | The object joins that site. |
| more than one site | The form asks for the site. | Send `siteID`. Without it, FOG creates the object in no site, as before. |
| no site | FOG creates the object in no site and says that the creator cannot see it. | FOG creates the object in no site, as before. |

An import of hosts or groups has its own rule. See
[[kb/troubleshooting/import-hidden-from-site-limited-user|Imported Host or Group Is Not Visible to a Site-Limited User]].

A script that sends no `siteID` keeps working. FOG refuses a `siteID` that is
not one of the creator's sites. For a user with no site limit, nothing changes.

A multicast session is different, because hosts of every site can join a
session with no site. A user in more than one site must name the site of the
session.

### Deleting the last site needs full access (1.8.1)

>[!info] Applies to FOG 1.8.1 and later
>With no sites left, FOG stops limiting users by site. So only a user with full
>access (`*`) can delete the last site. FOG refuses another user with
>`Only a user with full access can delete the last site, because site limits then stop for every user.`

### Group actions reach only the hosts in your sites

A group can hold hosts from several sites, because its site is its own
setting. When a site-scoped user acts on a group, the action reaches
only the members in that user's sites. The other members stay in the
group, untouched.

This applies to every action that fans out to the members: deploy,
capture, Multi-Cast, snapins, Wake-Up and the other group tasks; the
power actions and **Clear schedules**; cancelling the group's tasks;
setting the image, Active Directory or auto log out on the members;
**Reset Encryption Data**; and deleting the group with its hosts. The
confirmation states how many hosts the action reaches.

For example, the group "Lab 2" holds 20 hosts, 12 in Chicago and 8 in
Denver. A user scoped to Chicago clicks **Restart all**. The
confirmation reads 12 hosts, and only those 12 restart.

If the user reaches no member of the group, the action does nothing. A
task is refused with "No hosts to task".

>[!note] Applies to FOG 1.7.0 and later
>Earlier 1.6 releases sent a group action to every member, inside the
>user's sites or not.

### Schedules and group settings on a mixed group

Some group changes run later, with no user attached: a scheduled task,
a power schedule, and a printer, snapin, software or module added to the
group. FOG cannot apply your sites to them when they run, so they would
reach every member.

So on a group that has hosts outside your sites, a site-scoped user
cannot:

- schedule a task for the group (the **Schedule** options on the
  deploy and task forms);
- add a power schedule on the group's **Power Management** tab;
- add a printer, snapin, software or module to the group.

FOG refuses the change with a message that says why, and writes
nothing. For example: "This group has hosts outside your sites. A
scheduled task runs on every member, so you cannot schedule one for
this group. Run the task now, or ask an administrator."

These still work on a mixed group:

- running a task now (it reaches only your hosts, as above);
- removing a printer, snapin, software, module or power schedule;
- renaming an existing scheduled task, changing its time, or
  deactivating it.

A user without a site boundary, and a group whose hosts are all in your
sites, are not affected. Over the API the refusal is HTTP 403 with the
same message.

## The catch-all site

One site can be marked **Catch-All**, on its General tab. Its members
are in scope for **everything**, including hosts registered after they
were added — it is a flag, not a copied list, so it cannot go stale.

Upgrading to 1.6 creates a catch-all site and puts every existing
account in it, which is why an upgrade changes nothing about who sees
what. New accounts join it too, but only for as long as the catch-all
is the *only* site on the server: once you create a real site, which
site a new user belongs to becomes an administrative decision rather
than a default.

Only one site can be the catch-all at a time. Ticking the box on a
second site moves the flag.

>[!tip] Scoping switches itself on when you start using it
>While the catch-all is the only site that exists, scoping is
>inactive and everyone sees everything. Creating your first real
>site is what turns it on. That is deliberate: it means the upgrade
>does not silently start restricting a feature nobody has set up.

## Deny-all: a role but no site

>[!warning] A restricted user who reaches no site sees nothing
>Once real sites exist, any user who holds a role (other than a
>full-access one) and reaches **no site at all** — no assignment, no
>grant through a role, no grant through a user group — sees an
>**empty list** of hosts, users, groups and user groups. This is
>deliberate: scoping fails closed, so a user is never shown objects
>you did not grant.

    If a user should see everything, give them a role with
    **Administrator (full access)** ticked, or add them to the
    catch-all site. Otherwise make sure every scoped user reaches at
    least one site.

## Who is never scoped

- **Full-access roles** — any role with **Administrator (full access)**
  ticked bypasses site scoping entirely.
- **Members of the catch-all site.**

Users with no role are not "unscoped" — they have no access to scope in
the first place.

## Who can change all this

Site pages and tabs follow the ordinary [role
permissions](roles.md) for the **Site** node: `view` to see them,
`edit` to change them, `create` to add a site, `delete` to remove one.

The **Site Grants** tabs on the Role and User Group pages are the one
place worth calling out. They take the **Site** permissions, not the
Role or User Group ones — granting a site to a role widens what every
holder of that role can see, so being able to edit roles is not by
itself enough to hand out access. Someone with role edit but no site
edit will not see those tabs at all.

The catch-all site is the exception to the ordinary **Site** permissions.
Only a user with full access (a role with **Administrator (full access)**
ticked) can tick or untick the **Catch-All Site** box, or delete the
catch-all site. The catch-all flag changes what every member sees, so
`site.edit` and `site.delete` are not enough. Anyone else gets a 403, and
FOG records a denied `site.catchall` entry in the audit log. An API token
whose owner has full access but whose scopes are narrower is refused too.

A user without full access may change a site's name, description, members or
grants, or delete a site, only for a site they belong to. They can never do it for the
catch-all site, even if they belong to it. The one exception is an install
with no site except the catch-all: scoping is off there, so FOG does not
check changes to the name, description, members and grants. Deleting the
catch-all site and changing the **Catch-All Site** box stay refused on every
install. This covers:

- the **General** tab of the site's own edit page and `PUT` or `PATCH
  /site/{id}`, when they change the name or the description;
- the bulk edit `PUT /site/join`, when it changes the name or the description.
  FOG checks every site in the request before it changes any. If one site is
  the catch-all or a site you do not belong to, FOG answers 403 and changes
  none of them;
- the **Hosts**, **Users**, **Groups**, **User Groups**, **Grant Roles** and
  **Grant User Groups** tabs of the site's own edit page;
- the **Site** tab of a host, user, group or user group. FOG checks the site
  you choose and every site the object is in now, because the tab replaces
  all memberships. So the change is refused when any of them is the
  catch-all or a site you do not belong to, and that includes a blank
  choice, which removes the object from every site;
- the **Site Grants** tab of a role or user group;
- importing hosts from a CSV or JSON file with a site in the **associations**
  column. FOG checks the site of every row before it imports any row. If one
  row names the catch-all or a site you do not belong to, FOG answers 403 and
  imports nothing;
- deleting a site, in the web UI or through the API.

FOG answers 403, changes nothing, and records a denied entry in the audit
log (`site.catchall` for the catch-all, `site.manage` for a site you do not
belong to). If FOG cannot read your own sites, it refuses the change. A user
with full access can do all of this for any site.

A user without full access can add a host, user, group or user group to a
site only if they can already see that object. An object is visible when it
is in one of your sites, the same rule the lists use. So you cannot add a
host from another site to your own site and so gain reach over it. FOG
answers 403, writes nothing, and records a denied `site.manage` entry. A user
who belongs to the catch-all site sees every object, so this check does not
refuse them. While the catch-all is the only site, scoping is off and FOG does
not check the add.

>[!info] Changed in FOG 1.7.2 by fogproject#2748
>Earlier builds let any user with `site.edit` change the flag, and any user
>with `site.delete` delete the catch-all site. They also let such a user
>change the members or grants of any site, and delete any site. The
>restrictions are in FOG 1.7.2.

## The REST API respects sites

Scoping applies to [[management/web/roles#API tokens follow roles|API tokens]] the
same way it applies to the web UI. A site-scoped user's token returns
only in-scope hosts, users, groups and user groups from list and search
endpoints, and is denied out-of-scope objects on single-object
requests. Scripts and integrations that need to see everything should
authenticate as a user holding a full-access role.

The same applies to the objects a request *names*. A create, edit or
join request can name another object by id: a `hostID`, a `groupID`, a
`userID`, a `usergroupID`, a `taskID`, or a `hosts` or `groups` list.
Each id must be an object the token's user can see. If one id is out of
scope, FOG refuses the whole request with `404` and the message
`A referenced object does not exist.`, and it writes nothing. For a
site-scoped user, each id must also be a whole number; any other value
gets `400` and `A referenced id must be a whole number.`

An edit that sends a `hosts` or `groups` list sets the whole membership,
but it removes only members the user can see. Members in another site
stay where they are.

>[!info] Changed in FOG 1.7.0 by fogproject#2295
>Earlier builds did not check the ids a request named. The check is in
>FOG 1.7.0.

## Removing scoping

- **Change what one user sees** — unassign them from their site(s), and
  remove any grant that reaches them. Check the role and user group
  grants too; an assignment removed on its own leaves an inherited site
  in place.
- **Make somebody an administrator again** — give them a full-access
  role, or add them to the catch-all site.
- **Turn scoping off entirely** — delete every site except the
  catch-all. Scoping goes inactive on its own, and every user's role
  permissions ([Roles & Permissions](roles.md)) are unchanged.
