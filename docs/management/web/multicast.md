---
title: Multicast Sessions
aliases:
    - Multicast
    - Multicast Sessions
    - Multicast Deploy
    - 1.6/management/web/multicast
    - multicast-versions
description: How FOG multicast sessions work, how clients join them, how to configure concurrent sessions, and how to run multicast across multiple sites
context_id: multicast
tags:
    - 1_6-changes
    - 1_7-changes
    - 1_8-changes
    - 1_9-changes
    - management
    - web-management
    - web-ui
    - tasks
    - multicast
---

# Multicast Sessions

## Overview

A multicast session deploys one image to many machines at the same time. Instead
of sending a separate copy to each client, the server runs a single `udp-sender`
process that transmits the image once, and every client receiving it writes the
same stream to disk.

That single transmission is the whole point, and it is also the constraint: a
machine that arrives after the transmission has started cannot be given the part
it missed. Everything below follows from that.

## Creating a session

There are three ways to start one.

**From Image Management** — creates a *named* session that other machines can
join by name. You give it a name, the number of clients to expect, and how long
to wait for them. This is the usual choice when you are imaging a room and want
machines to join as they boot.

>[!info] In FOG 1.9 and later, start a named session from one of these places
>- **The image list:** select one image, then click **Multi-Cast**.
>- **The edit page of an image:** click **Multi-Cast**.
>- **Task Management → Active Multicast Tasks:** click **Create session**, then
>  choose the image.
>
>The **Multicast Image** entry is no longer in the Images menu. Its old address
>opens **Active Multicast Tasks**. If your role cannot view and cancel tasks,
>you keep the old page.
>
>You need the `image.task` permission and the Multi-Cast task type. FOG refuses
>a disabled image with `Image is not enabled`.

**From a host or a group** — creates a session for exactly those machines. Group
tasking is the common case: every host in the group is added up front, so there
is nobody left to wait for.

**From a booting machine** — a machine at the boot menu can join a session by
name, and if no session has that name it can create one. FOG asks two questions
before it does:

- *Clients expected to join, including this one* — the number of machines that
  will receive the image.
- *Minutes to wait for them before starting* — how long the session stays open.

Both answers are required. A session with no expected size cannot be joined by
name by anyone else, so creating one without them would produce a session that
only ever images the machine that made it.

>[!note]
>Creating a session from a booting machine requires a login that holds the
>`task.task` permission, the same permission needed to create tasking anywhere
>else. See [Roles & Permissions](roles.md).

### Split slow hosts into their own session

Every host in a multicast session writes at the speed of the slowest host. A
few slow hosts can hold up a whole room. When you start a multicast deploy from
a group, or from hosts selected in the host list, FOG checks the speed history
of the hosts first.

A host is **slow** in two cases:

- FOG predicts that a split makes the hosts finish sooner, and the host falls
  on the slow side of that split. See
  [How FOG decides a split pays](#how-fog-decides-a-split-pays).
- Its latest [[disk-health-check|disk health check]] says **Failing**.

The rate of a host is the median of its recent unicast deploys, from up to its
last 20 deploys. FOG leaves out multicast deploys, because a multicast rate is
the speed of the whole session. A host with no unicast deploy has no rate. It
stays with the other hosts. A disk health result of **Unknown** never marks a
host slow.

When no host is slow, the deploy starts as before, with no question. When some
hosts are slow, FOG shows the box **Some hosts would slow the multicast down**.
The box lists each host, its rate, and a **Standard** or **Slow** choice. You
can move a host to the other list. Then click one of two buttons:

- **Split** starts two sessions. The hosts on **Slow** get a session of their
  own. Its name is the task name with ` - slow` at the end.
- **Keep one session** starts one session for every host, as before.

For example, four hosts have rates of 6.0, 5.5, 5.8 and 2.4 GB/min, and the
image is 20 GiB. FOG predicts that a split lets the three fast hosts finish
much sooner on average, so the 2.4 GB/min host is slow. **Split** gives it its
own session, and the other three hosts finish at their own speed.

#### See why a host is slow

>[!info]
>Applies to FOG 1.7.0 and later.

The box also has four more columns: **Switch**, **Port**, **Link speed**, and
**VLAN**. They read the same as on the session page, for example `lab-sw-3`,
`Gi1/0/14`, `100 Mbps`, `20`. A slow host is often slow because of its link: a
100 Mbps port, a bad cable, or the wrong VLAN. The columns let you find that
before you deploy.

The data comes from the Network Discovery task, for the adapter of the host's
primary MAC address, as on the session page. See
[See the switch and port of each host](#see-the-switch-and-port-of-each-host).
**Not discovered** in the Switch column means FOG has no Network Discovery
result for that adapter. The columns only report. They do not change which
hosts are slow.

The columns show only to a user who can see this data elsewhere: the user
needs `host.view` or `settings.view`. Other users see the box without them.

#### How FOG decides a split pays

>[!info]
>Applies to FOG 1.7.0 and later. Before that, FOG
>marked a host slow when its rate was below half the rate of the fastest host.
>That rule split some deploys that gained almost nothing, and it did not split
>some deploys that gained a lot.

FOG predicts how long the deploy takes with one session, and with two sessions.
It suggests a split only when both of these are true:

- The average host finishes at least 20% sooner with the split.
- The last host finishes no more than 50% later than it does with one session.

The prediction uses these inputs:

- **The rate of each host.** This is the median of its recent unicast deploys.
  FOG multiplies it by 0.88 when the host is limited by its network link. FOG
  multiplies it by 0.42 when the host is limited by its disk. A host is limited
  by its disk when its median rate is below 70% of its known link speed. A host
  with no known link speed counts as limited by its link.
- **The size of the image.** FOG adds the sizes of the image partitions. When
  the size is 0 or unknown, FOG uses 1 GiB.
- **The start cost of a session.** FOG adds 60 seconds for each session.

A session moves at the speed of its slowest host. So the predicted time of a
session is 60 seconds plus the image size divided by the lowest predicted rate
among its hosts. FOG tests each place to cut the list of hosts, fastest first.
It picks the cut with the lowest average finish time that meets both limits
above.

A host with a **Failing** disk health result is always slow, and it takes no
part in the test. A host with no unicast deploy is always standard, and it
takes no part in the test. A host with a median rate of 0 counts as having no
deploy history, so it is standard.

For example, the image is 20 GiB. Hosts A and B use their link at 6.0 GB/min.
Host C is limited by its disk at 2.4 GB/min on a 1000 Mbit/s link. With one
session, all three hosts finish in about 22 minutes. With a split, A and B
finish in about 5 minutes, and C finishes in about 22 minutes. The average
finish time falls by about 51%, so FOG suggests the split. With a 1 GiB image,
the 60-second start cost of the second session takes most of the gain. Hosts
at 6.0 and 2.9 GB/min then save only 7.7%, so FOG keeps one session.

The 50% limit on the last host does not change a result today. The two
sessions do not compete for bandwidth in the prediction, so the slow session
takes the same time as one session for all hosts.

The box **Some hosts would slow the multicast down** shows the prediction under
the host lists, for example: *Predicted: hosts finish on average in 11 min
instead of 23 min; the last host in 23 min.* When the hosts use two or more
storage groups, each line starts with the name of the storage group. A group
with no prediction has no line.

Every multicast session that a group deploy creates also stores its predicted
time. This holds when you choose **Keep one session**, and when the group
splits slow hosts automatically. The session page shows it (see
[See the clients of a session](#see-the-clients-of-a-session)). A session with
no host that has deploy history has no predicted time. **Retry incomplete
hosts** and the other ways to start a multicast do not store one.

When the hosts use two or more storage groups, FOG first asks to start one
session for each group (see
[One task for hosts at several sites](#one-task-for-hosts-at-several-sites)).
It then checks the speed within each group. A session never mixes storage
groups.

>[!note]
>A scheduled multicast and a task created through the API never show the box.
>They start one session, as before, unless the group splits slow hosts
>automatically (see below). The speed history fills from deploys after
>the server update to FOG 1.7.0 or later, so a new
>install has no rates to compare yet.

#### Split slow hosts automatically

A group can split its slow hosts without asking. The setting is off by default.
To turn it on, open the group, go to the **General** tab, and tick **Split slow
hosts automatically**. Then click **Update**.

When the setting is on, a multicast deploy of that group does not show the
**Some hosts would slow the multicast down** box. FOG uses the same rule as
above to find the slow hosts. It puts them in a session of their own, as
**Split** does. The task name of that session ends with ` - slow`.

- **Instant deploy from the group's Tasks menu.** The deploy page confirms the
  split: *Slow hosts were split into their own session automatically: X of Y
  hosts.* X is the number of slow hosts. Y is the number of hosts in the
  deploy.
- **Scheduled deploy.** The Task Scheduler splits the hosts when the task runs.
  It writes *Slow hosts split into their own session* to its log, with the
  group name and the number of slow hosts.

A group with only slow hosts, or only standard hosts, keeps one session. When
the hosts use two or more storage groups, FOG checks each storage group on its
own, as above.

When the setting is off, nothing changes. An instant deploy from the UI still
shows the box, and a scheduled deploy still starts one session.

>[!note]
>A multicast task that you create through the API ignores this setting. It
>starts one session, as before, whether the setting is on or off.

## Multicast an archived generation

>[!info] Applies to FOG 1.9 and later

You can multicast an archived generation of an image to many machines. The
current image stays as it is. **Current** is the default. See
[[management/web/image-archive|Image Archive]] for how FOG keeps generations.

### Pick the generation

Each of these forms has an **Image generation** field:

- **One host:** open the host and start a **Multi-Cast** task.
- **A group:** open the group and start a **Multi-Cast** task. The list shows
  the generations of the image that you select in the form.
- **A named session:** create a session (see
  [[management/web/multicast#Creating a session|Creating a session]]). The
  list shows the generations of the session image that you select.

The task or the session must start now. You cannot schedule an archived
multicast. **Queue Task** on the Hosts list offers no generation for a
multicast. For the API, see
[[kb/integrations/api-v1#Deploy an archived generation|the API page]].

### What the generation needs

- The generation is in the state **Archived**.
- The generation has a capture manifest. Without one, the option is disabled
  and shows `Unavailable: multicast needs a capture manifest`.
- The imaging engine of the generation is Partclone.
- An enabled storage node, in one of the storage groups of the image, holds it.

### Which node sends it

The storage node that holds the generation sends it.

| Form | FOG selects the sender in this order |
|---|---|
| Host or group | A site storage node that serves the host and holds the generation. Then the master node of the host's storage group, if it holds it. Then another enabled node that holds it, in one of the image's storage groups. |
| Named session | The master node of the image's storage group, if it holds it. Then an enabled node that holds it, in one of the image's storage groups. |

If no node qualifies, FOG refuses the task or the session.

>[!warning] The stream can cross the WAN
>A site node sends an archived generation only if it holds the generation. If
>it does not, another node sends the stream. The stream must then reach the
>hosts across the link between the sites. See
>[[management/web/multicast#Multicast across multiple sites|Multicast across multiple sites]].

### How the session behaves

- An archived multicast always starts a new session. It does not add the host to
  a waiting session.
- FOG uses the engine and the image settings that it recorded with the
  generation. It does not use the settings of the current image. This also
  applies to a host that joins by name.
- The architecture is fixed when the session starts. FOG refuses a host that
  cannot run that architecture.
- **Retry incomplete hosts** does not work for an archived session. FOG shows
  `Create a new archived multicast session to retry this deployment`. Start a
  new task with the generation.

### The preparation state

The sender rebuilds the files of the generation before the transfer. Until they
are ready, the boot menu shows `Preparing archived generation {generation}` and
tries again. The sender does not start before the files are ready.

If FOG cannot prepare the files, it cancels the session. The log of the
**FOGMulticastManager** service says that the archived generation could not be
prepared. Read `fogimageverify.log` on the storage node for the cause.

## The site of a session

>[!info] Applies to FOG 1.8.1.762 and later.

When sites are in use, a session belongs to one site or to all sites
(FOGProject/fogproject#3535).

| How the session starts | Its site |
|---|---|
| A named session | The site you choose in **Site**. If you are limited to one site, it is that site. If you are limited to several, choose one of them |
| A host, a group, or hosts you select | The one site that all the hosts share. If they share none or several, the session is for all sites. For a user who is limited to sites, FOG counts only that user's sites |
| **Retry incomplete hosts** | The site of the first session, if every host in the retry can join it. If not, or if the first session is for all sites, the one site that the hosts share |

A session of one site takes only hosts of that site, and hosts with no site. A
host of another site cannot join it by name, by PIN, or through the API. The boot
menu shows `That session belongs to another site.` A session for all sites takes
every host.

A user of the site sees the session and can cancel it, also before a host joins.
The cancel includes the hosts with no site.

A user who is limited to sites but has no site cannot create a session. FOG shows
`Your account has no site, so it cannot make a multicast session.` Give the user a
site first. See [[management/web/site-scoping|Site scoping]].

You cannot change the site of a session. When you delete a site, its sessions
become sessions for all sites.

## A session with hosts of several sites

A user who is limited to sites can act on a session only when every host in it
is in those sites. This applies to **Start Now**, **Request PIN**, a retry of
hosts, and **Shutdown after deploy**. For any other session FOG shows
`No such multicast session, or it has hosts outside your sites.` A session that
has no host yet is allowed. This applies from the first FOG release after 1.8.1.

When you start **Multi-Cast** on one host, FOG adds the host to a waiting
session of the same image and storage group, if there is one. When sites are in
use, FOG does this only if every host in that session is in the same sites as
the new host. If not, the host gets a session of its own. This keeps each
session in the hands of the users who started it. It applies to every user,
administrators and scheduled tasks included.

- To send one stream to hosts of several sites, start the multicast on a group
  or on the hosts you select in the host list. You can also join the session by
  name or by PIN.
- A named session has no host at first. When sites are
  in use, hosts join it only by name or by PIN. For hosts of several sites, set
  **Site** to **All sites**.
- Each session counts against `FOG_MULTICAST_MAX_SESSIONS`.

## Joining a session

A machine joins by selecting the multicast join option at the boot menu, logging
in, and entering the session name.

The session stays open to new machines until the transmission actually begins,
which happens when **either**:

- every expected client has joined, **or**
- the wait period expires.

After that the session is closed and a machine trying to join is told the session
has already started. This is deliberate. Previously a late machine was allowed to
join, received only the tail of the image, and was still reported as a successful
deployment.

If you typo the session name, FOG offers to create a session with that name
rather than dropping you out of the menu. Answer `0` to the expected-clients
prompt to go back and re-enter the name instead.

### Waiting for the multicast session to start

>[!info] Applies to FOS releases that include FOGProject/fos#308

A multicast deploy now joins the session before it writes the disk. The screen
shows this line before the partition layout:

```
Waiting for the multicast session to start
```

FOS writes to the disk only after the first data of the right file arrives. A
computer that misses the session keeps its disk. The task stops with a message
such as this:

```
No multicast sender answered on port <port> within <seconds> seconds. The session may have started without this host or been canceled
   This deploy wrote nothing to the disk.
```

A computer that joins after the first file stops with this message:

```
This computer joined the multicast session too late: the server is already sending <file>, and this deploy starts with <file>. Start a new deploy for this computer
   This deploy wrote nothing to the disk.
```

These are the limits:

- The sender drops a computer that takes no data for about three minutes. The
  other computers wait while one computer writes its partition table.
- With several NVMe disks that need a new sector size, one 60-second warning
  names all of them. The format of each disk adds more time.
- A debug multicast task writes the partition table before it joins. A late
  one can still lose its disk.
- A FOG server without the `mcstreamid` capability does not name its files.
  Then FOS cannot see which file arrives first.
- Unicast deploys and MBR-only deploys do not change.

### Which session a name joins

>[!info] Applies to FOG 1.9 and later

A join by name picks a session by the image of the host. For a registered host,
FOG takes the first match in this order:

| Order | Session with that name |
|---|---|
| 1 | An archived session of the host's image, in the host's storage group |
| 2 | A current session of the host's image, in the host's storage group |
| 3 | An archived session of the host's image, in another storage group |

- A join by name counts a current session only when it sends the host's image.
- If no session matches, and an archived session of another image has the name,
  FOG refuses the join.
- If FOG refuses the join, it shows the reason and starts no new session.
- At the boot menu, when no archived session has the name, a typed name can
  still join a current session of another image. The host then gets that image.
  The API never joins a session of another image by name.
- A `%` in a session name is a normal character. It is not a wildcard.

>[!tip] Start with the generation, not the name
>To be sure of the generation, start the task with the generation. An ended
>session has no name. A join by name just after the end of an archived session
>starts a new current session.

A group task cannot join an archived session by name. FOG refuses a group task
that names an archived session of an image that the task deploys.

For a machine with no host record, see
[[management/fos/using-fog-boot-menu#When FOG refuses a multicast join|When FOG refuses a multicast join]].

## Join by PIN

>[!info]
>Applies to FOG 1.7 and later.

A boot PIN lets a technician join one multicast session at the iPXE boot menu
without a username and password. An administrator requests the PIN. The
technician types only the PIN. The join by session name, with a username and
password, does not change.

### Request a PIN

You need the `task.task` permission and the **Multi-Cast** task type. See
[[roles|Roles & Permissions]].

1. Go to **Task Management → Active Multicast Tasks**.
2. Select the session. Click **Request PIN** below the list. A window opens.
3. Optional: set how long the PIN works. Type a number in **Lifetime** and
   choose a unit: **Minutes**, **Hours**, **Days**, **Weeks**, **Months**, or
   **Years**. Or fill in **Expires at** for an exact end time. This replaces
   **Lifetime** and the unit. The window shows the default and the maximum in
   human units, for example **Default: 1 hour** and **Maximum: 1 day**.
4. Click **Request PIN** in the window.
5. Read the PIN and its expiry time. Give the PIN to the technician.

>[!info] FOG 1.7.0 and later
>The lifetime in human units needs FOG 1.7.0 or later (FOGProject/fogproject#2644).

A month and a year follow the calendar. FOG disables a unit that is longer than
`FOG_BOOT_PIN_MAX_MINUTES`. On a default install, **Weeks**, **Months**, and
**Years** are disabled. A preview line shows the expiry time before you click
**Request PIN**. With both fields empty, it shows **Default lifetime: 1 hour**.
The window shows an error and sends nothing when **Expires at** is not later
than now, when the lifetime is under 1 minute, or when it is over the maximum.
See [[management/web/images#PIN lifetime|PIN lifetime]] for the messages.

FOG shows the PIN one time. FOG stores only a SHA-256 hash of it, so FOG cannot
show it again. Request a new PIN if you lose it.

A PIN opens that one session only. With both fields empty, it expires after
`FOG_BOOT_PIN_MINUTES` minutes. The window shows the expiry time.

### Use the PIN at the boot menu

1. At the iPXE boot menu, choose **Join Multicast Session by PIN**.
2. Type the PIN at the prompt.
3. Read the confirm screen. It shows the multicast session, the image, and the
   action after the deploy (Reboot or Shutdown). For an archived session, the
   screen also shows the generation (FOG 1.9 and later).
4. Choose **Join** to join the session. Choose **Back** to return to the boot
   menu.

>[!info] Applies to FOG 1.9 and later
>A PIN for an archived session refuses a registered host that has a different
>image. A PIN for a current session gives the host the image of the session.

The task is owned by the administrator who requested the PIN. The task and the
session show that account, not the technician.

An unregistered host follows the same rule as **Join Multicast Session**. The
**Menu Show with** setting of the **Join Multicast Session by PIN** item starts
with the value of the **Join Multicast Session** item. If the item is set to
**Registered Hosts**, FOG refuses an unregistered host before it reads the PIN:

```
This host must be registered before it can be imaged.
```

### Site of the host

>[!info] FOG 1.7.0 and later
>The site check needs FOG 1.7.0 or later (FOGProject/fogproject#2641).

A session PIN also checks the site of the host. FOG refuses a registered host
that is outside the sites of the account that requested the PIN. The boot menu
shows `This host is not in a site this account manages.`

The refusal does not count as a wrong PIN. The PIN stays usable on other hosts.
FOG does not refuse a pending or unregistered host for its site. See
[[management/fos/using-fog-boot-menu#Site scope of the console login|Site scope of the console login]].

### When a PIN stops working

A PIN stops working when any of these happens:

- It expires.
- An administrator revokes it.
- The session can no longer be joined. The session started, finished, or was
  canceled.
- The administrator who requested it loses the `task.task` permission or the
  Multi-Cast task type.
- The account of that administrator is deleted.

FOG checks all of this when the technician uses the PIN, not only when the PIN
is requested.

The boot menu shows these messages:

| Case | Message |
|---|---|
| The technician sends an empty PIN | `Enter the PIN.` |
| The PIN is wrong, expired, or revoked | `That PIN is not valid.` |
| The client is locked out | `Too many wrong PINs. Wait a few minutes and try again.` |
| The PIN is right, but the session can no longer be joined | `That session can no longer be joined.` |
| The PIN is right, but the requester lost the permission | `The account that requested this PIN may no longer start multicast tasks.` |

An empty PIN, and a PIN that is right but refused, do not count as a wrong PIN.

### Lockout

FOG counts each wrong PIN. It counts the client IP address, the client MAC
address, and the whole server.

| Limit | What happens |
|---|---|
| 5 wrong PINs from one IP address in 5 minutes | That IP address is locked for 5 minutes |
| 5 wrong PINs from one MAC address in 5 minutes | That MAC address is locked for 5 minutes |
| 50 wrong PINs on the whole server in 5 minutes | PIN entry is paused for every client for 5 minutes |

A wrong PIN for **Deploy Image by PIN** counts in the same budget. See
[[management/web/images#Deploy Image by PIN|Deploy Image by PIN]].

A locked client gets the lockout message, even when it sends the right PIN. The
lockout affects PIN entry only. The join by username and password is not
affected.

### Revoke a PIN

Go to **Imaging → Boot → Boot PINs**. Select the PINs. Click **Revoke
selected**, then confirm. The PIN stops working at once.

The list has these columns:

| Column | Meaning |
|---|---|
| Scope | What the PIN opens: **Multicast session** or **Image**. |
| Target | The name of the session or the image. An ended session shows `(ended) #<id>`. A deleted image shows `(deleted image) #<id>`. |
| Requested By | The administrator who requested the PIN. |
| Created | When the PIN was requested. |
| Expires | When the PIN stops working. |
| State | **Active**, **Expired**, or **Revoked**. |
| Mode | **Unattended** or **Interactive** for an image PIN. Blank for a session PIN. |

The list cannot show a PIN. You need the `task.task` permission to see it and
to revoke.

### Audit log

FOG writes these audit entries. None of them holds the PIN.

| Entry | When |
|---|---|
| `bootpin.issued` | An administrator requests a PIN |
| `bootpin.revoked` | An administrator revokes a PIN |
| `bootpin.used` | A technician joins a session with a PIN. The entry names the host MAC address. |
| `bootpin.rejected` | A wrong PIN, a locked-out client, or a right PIN that FOG refuses |

>[!info] Applies to FOG 1.9 and later

Each confirmed session PIN writes one `bootpin.used` entry. The entry says how
the join ended. The change log rows of the join attach to it.

| Outcome | Text of the entry | Meaning |
|---|---|---|
| `allowed` | `matched, join requested by host` | The join runs. |
| `allowed` | `joined by host` | The host is in the session. |
| `allowed` | `is being prepared` | FOG prepares the archived generation. The host has not joined yet. |
| `denied` | The reason | FOG refused the join. |
| `failed` | `matched but the join failed` | A server fault stopped the join. For example, FOG could not save the task, or the session lock was busy. The reason is in the server log. |

### API

Request and revoke a PIN with the API. See
[[kb/integrations/api-v1#Boot PINs|Boot PINs in the API page]].

## Watching a session

Active sessions appear under **Task Management → Active
Multicast Tasks**. In FOG 1.9 and later the list also shows the image, the
progress and, when sites are in use, the site of each session. In FOG 1.8 and
earlier, **Image Management → Multicast** also lists the named sessions.

The client column reads **joined / expected** — for example `7 / 30` means seven
machines have checked in of the thirty the session is waiting for. A session
created from a host or a group has no expected count of its own, so the column
shows the number of hosts tasked in the session.

### See the clients of a session

>[!info]
>Applies to FOG 1.7 and later.

Click the **joined / expected** number in a session's row. The session page
opens. The page refreshes every 5 seconds. To go back, click **Active
Multicast Tasks** at the top of the page.

The tiles at the top count the hosts in the session:

| Tile | What it counts |
|---|---|
| Expected | The hosts that the session waits for. |
| Waiting | The hosts that are `Queued` or `Checked In`. They have not started to receive the image. |
| Active | The hosts that are `In-Progress`. |
| Complete | The hosts that have written the full image. |
| Failed | The hosts that stopped with an error. The tile turns red when this count is more than 0. |

The session card shows the image, the start time, the maximum wait, the port,
the interface, and whether the hosts shut down after the deploy. It also shows
a **Predicted** row after **Started**, in minutes, when FOG stored a predicted
time for the session (see
[How FOG decides a split pays](#how-fog-decides-a-split-pays)). The row does
not refresh, because the value never changes.

The progress bar shows the progress of the whole session. All hosts receive one
stream, so the session moves at the speed of its slowest host. The bar shows
the lowest percent of the hosts that are `In-Progress`. Failed and canceled
hosts are not counted. Below the bar, FOG shows how many hosts are complete, and
the average speed of the hosts that receive data.

The speed is the image data that a host writes to its disk each minute, after
decompression, for example `13.11 GB/min`. It is the average since the host
started the current partition. It is not the compressed data on the network. The unit is KB, MB or GB, in powers of 1000. A version that
shows no unit, such as `13.11/min`, has the fault that
[[imaging-speed-shows-no-unit|Imaging Speed Shows a Number With No Unit]]
describes.

The table has one row for each host in the session. A host that was canceled
out of the session, for example by **Start Now**, stays in the table as
`Cancelled`:

| Column | What it shows |
|---|---|
| Host | The host name. A task whose host was deleted shows its MAC address. |
| State | The task state, as Active Tasks shows it: `Queued`, `Checked In`, `In-Progress`, `Complete`, `Failed`, or `Cancelled`. |
| Progress | The percent of the image that the host has written. |
| Speed | The data that the host writes to its disk each minute, with its unit. |
| Data | The data copied, of the total. |
| Previous rate | The speed of the host's last finished deploy before this session, or nothing when the host has none. A rate from a multicast deploy shows `(multicast)`, for example `3.20 GB/min (multicast)`. |

**Previous rate** helps you find the host that holds up a session. A host that
was slow on its own unicast deploy is likely slow again. A multicast rate is
the speed of that whole session. Every host in a multicast session writes at
the speed of the slowest host, so a fast host can show a slow multicast rate.
Compare unicast rates when you can.

Use the page to find the host that holds up a session. A host that stays
**Queued** has not booted into the task. A host that shows **Failed** stopped
with an error. A failed host leaves the session, so the other hosts do not wait
for it. For example, a host can fail the
[[disk-health-check|disk health check]] before the transfer starts.

### Read the failure report of a host

>[!info]
>Applies to FOG 1.7 and later.

A host with the state `Failed` shows its state as a link. Click the link to open the **Failure report** window. The window shows:

| Field | What it shows |
|---|---|
| Host | The host name. |
| Time | The time of the newest error row of the task in Task Logs. |
| Message | The full error report that FOS sent, from Task Logs. |

Click **Copy** to copy the message. Click **Close** to close the window.

When the task has no error row, the message reads `No error report was recorded for this task.`

### See the switch and port of each host

>[!info]
>Applies to FOG 1.7.0 and later.

The table can show the switch and the port of each host. Use it to find a slow link, a wrong VLAN, or many hosts on one switch. The data comes from the Network Discovery task.

The table shows five more columns after **Previous rate**:

| Column | What it shows |
|---|---|
| Switch | The name the switch reports. The chassis ID when the switch reports no name. **Unknown switch** when the switch sent LLDP with no name and no chassis ID. **No LLDP heard** when the switch sent no LLDP. **Not discovered** when FOG has no Network Discovery result for the host. |
| Port | The port ID the switch reports. |
| Link speed | The speed of the link, for example `100 Mbps`. The column sorts by the number. |
| VLAN | The PVID, then the VLAN list in brackets, for example `30 (30,40)`. |
| Last network discovery | When the Network Discovery task last reported for the host. |

FOG shows the adapter of the host's primary MAC address only. The session images through that adapter. A second adapter on another switch does not show here. To see every adapter, open the [[management/web/hosts#Network Discovery tab|Network Discovery tab]] of the host.

**Not discovered** means that FOG has no Network Discovery row for the host's primary MAC address. The task never ran on the host, or it ran before the primary MAC address changed. A task whose host was deleted also shows **Not discovered**. To fill the columns, run the Network Discovery task on the host. See [[management/web/tasks#Network Discovery|Task Management]].

The five columns show only to a user who can already see this data elsewhere. The user needs `task.view`. The user also needs `host.view` or `settings.view`. `host.view` opens the Network Discovery tab of a host. `settings.view` opens [[management/web/network#Network Topology|Network → Network Topology]]. A user with `task.view` only sees the table without the five columns.

The switch sends this data. FOG shows it and does not trust it. Do not use it to decide access.

### Start a session now

>[!info]
>Applies to FOG 1.7 and later.

A session waits until every expected host has joined, or until the maximum wait
ends. When one host never boots, every other host waits for the full time. To
start with the hosts that have joined, click **Start Now**, then confirm.

- FOG cancels the task of each host that is still `Queued`. These hosts did
  not boot into the task.
- The session then waits only for the hosts that are left. When their
  receivers connect, the transfer starts. This is usually within one refresh.
- A host that boots after the start cannot join the session. Deploy it again
  later.

The button shows only while the session waits, and only for a user with the
`task.task` permission. FOG refuses **Start Now** when no host has joined yet.

>[!note]
>A host that is `Checked In` but whose receiver never connects still holds the
>start. The session then starts when the maximum wait ends, as before.

### Change Shutdown after deploy

>[!info]
>Applies to FOG 1.6 and later. The hosts must boot FOS from the 1.7.0 release,
>or from Latest.

The session page has a **Shutdown after deploy** switch. Turn it on or off
while the session runs. FOG changes the session and each of its tasks that is
`Queued`, `Checked In`, or `In Progress`. The message says how many hosts
changed. A host that already finished keeps the value it had.

FOS reads the new value when the host finishes the deploy. This also applies
to a host that joined the session by name or by PIN. **Retry incomplete hosts**
uses the new value.

The switch shows only for a user with the `task.task` permission who may start
Multi-Cast tasks. Other users see Yes or No.

Some sources always shut the host down, and the switch does not override them:
`shutdown=1` in the task type's kernel arguments, in the host's kernel
arguments, in the `FOG_KERNEL_ARGS` setting, or from a boot menu item. An older
FOS ignores the switch and uses the value that the session had when the host
booted.

To change one unicast task, see
[[management/web/tasks#Change Shutdown after deploy on a running task|Change Shutdown after deploy on a running task]].

### Retry incomplete hosts

>[!info]
>Applies to FOG 1.7 and later.

After a session, some hosts can be left without the image. A host failed during
the transfer, or **Start Now** canceled it because it had not joined. To deploy
the image to them again, click **Retry incomplete hosts**.

A window lists each host in the session that is `Failed` or `Cancelled`, with
its state. Every host is selected. Clear the check box of a host that must not
be deployed again, for example a host that you canceled because it is broken.
Then click **Retry**.

- Two or more hosts get one new multicast session. It deploys the same image as
  the first session, with the same shutdown setting and IP family. Its name is
  the first session's name with "retry" added. A link to the new session shows
  when it is created.
- One host gets a normal (unicast) deploy task of the same image. The host's
  own assigned image does not change.
- FOG leaves out a host that already has an active task, and lists it in the
  message. A custom task type with `type=up` or `type=down` counts as an
  imaging task.
- A host that completed its deploy is never in the list. This includes a host
  that failed or was canceled here and completed a deploy later. Every type of
  deploy counts, custom task types included.

The button shows only when the session has a `Failed` or `Cancelled` host, and
only for a user with the `task.task` permission.

To stop the session, click **Cancel session**, then confirm. This cancels the
task of every host in the session. The button shows only for a user with the
`task.task` permission. A user with `task.view` can open the page but cannot
cancel.

More detail is available on the client itself with [ctl]+[alt]+f2, and the
server keeps a per-session log under `/opt/fog/log`.

## Multicast across multiple sites

A session is served by exactly **one** `udp-sender`, and that process runs on the
master node of the session's storage group. Multicast traffic also does not
ordinarily cross a router, a WAN link or a site-to-site VPN.

Put those two facts together and the rule falls out: **the stream reaches only
the machines that share a network with the group's master node.** Hosts at any
other site reach the gparted screen and wait there for a transmission that
cannot arrive, until the wait period expires.

Having a storage node at each site is not by itself enough. Nodes that are not
the master do not transmit — they hold a replica of the image, which is what
makes *unicast* imaging work locally, and that is why unicast can look fine while
multicast hangs.

### What to configure

Give each site **its own storage group**:

1. Create a storage group per site.
2. Make that site's node the **master** of its own group.
3. Associate the image with **every** group. Each site's node must physically
   hold the image file, or its sender has nothing to transmit.
4. FOG 1.8 and earlier: install the **Location** plugin, create a location per
   site pointing at that site's group, and assign each host to its location.
   FOG 1.9 has no Location plugin. Use
   [[#Site storage nodes in one storage group]].
5. Confirm `FOGMulticastManager` is running on every node.

Each site's hosts then get their own session — its own port, its own local
sender — and each site images at local network speed.

### One task for hosts at several sites

>[!info] Applies to FOG 1.7 and later
>A group multicast, or a multicast of hosts you select in the host list, can
>start one session for each storage group.

FOG asks the same question for each host that it asks for a single host. With
the Location plugin (FOG 1.8 and earlier), a host's location names its storage
group. Without the plugin, every host uses the storage group of the image. When all the hosts
use one storage group, FOG starts one session, as before.

When the hosts use two or more storage groups, one session cannot reach all of
them. FOG creates nothing and asks you first. For example, you start a
multicast for 100 hosts, and 60 are in Building 1 and 40 are in Building 2:

| Storage group | Hosts |
| --- | --- |
| Building 1 | 60 |
| Building 2 | 40 |

The box asks "Start 2 multicast sessions?". Choose **Start the sessions** to
continue. Choose **Stop** to create nothing.

FOG then starts one session for each group. The name of each session is the
name of the task, then a dash, then the name of its storage group. The task
name already holds the group name and the date, for example
`Multi-Cast Task - Lab 2026-12-02 18:00:00 - Building 1`. It uses its own port. It streams from the
master node of its storage group, and each group counts the hosts it holds.
The sessions count against `FOG_MULTICAST_MAX_SESSIONS`. If the server does not
have room for all of them, FOG creates none.

If a host cannot be placed, FOG creates nothing and names the host. For
example, the storage group of the host does not hold the image.

>[!note] A scheduled multicast must use one storage group
>A multicast that is scheduled for a later time, or on a cron schedule, has no
>one to ask when it runs. FOG refuses to save it when its hosts use two or more
>storage groups. The box lists the groups and has no **Start the sessions**
>button. Start the multicast now and split it, or schedule the hosts of each
>storage group separately. The API answers `400` with the same message, even
>when the body has `splitByStorageGroup` set to `true`.
>
>A location can change after you save a schedule. If the hosts then use two or
>more storage groups when it runs, FOG skips it. The task scheduler log says
>`the multicast spans N storage groups`.

### Site storage nodes in one storage group

>[!info] Applies to FOG 1.8 and later
>A storage node that a scope names as a site storage node sends the
>multicast for that site's hosts. The sites can share one storage group.

You do not need a storage group per site, or the Location plugin. Keep one
storage group, and set the **Site storage nodes** of each site's scope (see
[[management/web/network#Storage nodes for a scope|Storage nodes for a scope]]).

You start one multicast, as usual. FOG starts one session on the master node of
the storage group. When a host boots, FOG picks its storage node from its scope,
the same way it does for a unicast deploy:

-   If the node is the master, the host joins the master's session.
-   If the node is a site storage node, the host joins a **site session** on
    that node. FOG creates one site session for each site node, when the first
    host of that site boots. Its name is the session name, a dash, and the node
    name, for example `Multi-Cast Task - Lab - Building 2 Node`. It has its own
    port. The site node sends it on its own network.

The master's session and its site sessions start together. They wait for every
host of the task to boot and connect, or until the session's wait time ends.

A host stays in the master's session in these cases:

-   FOG 1.8 and earlier: the Location plugin gives the host a storage node.
    Location still decides.
-   You joined the session from the boot menu, by name or with a PIN.
-   The site node has no address in the session's IP family.
-   The server is at `FOG_MULTICAST_MAX_SESSIONS`.
-   The host boots after the session's wait time ended.

What each site node needs:

-   The image file. Set the image's replication so that the site nodes hold it.
-   `FOGMulticastManager`, running on the node.
-   The database right to remove the task links of a session it ends. The
    installer gives this right. **Run the installer again on each existing
    storage node after you update to 1.8.**

If no node starts a site session for two passes of the multicast service, the
**Tasks** list shows a note on that session. The note names the two usual
causes: `FOGMulticastManager` is not running on the site node, or the image is
missing on the site node. The site node's multicast log names the session and
the image path it checked.

If you create a multicast while another session is being created, FOG can wait
up to 5 seconds for it. After that, the page shows "Another multicast session
is being created. Try again." and creates nothing. The API answers `503`.

>[!warning] Before FOG 1.6
>Cross-site multicast could not be made to work by configuration alone. A
>session was always stamped with the image's *primary* storage group no matter
>where the host was, so only that group's master ever transmitted, and the
>Location plugin was not consulted when tasking. Rearranging storage groups on
>an older release will not help. This is still current behavior on FOG 1.5 —
>see the [1.5 version](https://docs.fogproject.org/en/1.5/management/web/multicast/#multicast-across-multiple-sites)
>of this page. Keep multicast within the site holding the master and use
>unicast elsewhere until you upgrade.

## Multicast IP family

>[!info] Applies to FOG 1.7 and later
>This section applies to FOG 1.7 and later.

An instant multicast deploy from a host or a group shows the **Multicast IP
family** select. It sets the IP family of the session.

| Choice | What it does |
| --- | --- |
| Auto | The session uses the address of the storage node, as in earlier builds. This is the default. |
| IPv4 | The clients and the sender use an IPv4 address of the node. |
| IPv6 | The clients and the sender use an IPv6 address of the node. |

For IPv4 or IPv6, FOG picks the address of the node in this order:

- The primary address, if it is an address of that family.
- A host name primary address, resolved in that family.
- The first extra address of that family from the **Addresses** tab. See
  [[management/web/storage-node#Addresses (1.6)|Storage Node Management]].

FOG never uses an address of the other family.

If the node has no address in the family, the task fails to boot. The message
is:

```
The storage node has no IPv6 address for this multicast session
```

The message shows `IPv4` when you chose IPv4. The sender does not start the
session. Add an address of that family to the node, or choose Auto.

A scheduled task must use Auto. FOG refuses another family with this message:

```
A scheduled task can only use the Auto multicast IP family
```

Other ways to start a multicast session also use Auto. These are the API, the
task scheduler and the boot menu.

A new deploy joins a queued session only if the session has the same IP
family. A deploy with another family starts a new session.

## Multicast over IPv6

>[!info] Applies to FOG 1.7 and later
>This section applies to FOG 1.7 and later. It needs a FOS release that includes IPv6 multicast (FOGProject/fos#210).

FOG runs an IPv6 multicast session when the IP Address of the storage node is an IPv6 literal, for example `fd00:f06:0:1::1`. A node that you enter by host name stays IPv4. To send a session in IPv6 from a node with an IPv4 primary address, add an IPv6 address on its **Addresses** tab and choose **IPv6** in [[management/web/multicast#Multicast IP family|Multicast IP family]]. Upper case, lower case, and brackets are all accepted. FOG compares the canonical form of the address.

The session works the same way as an IPv4 session. It waits for the hosts in the task, as set by the session waiting time and the maximum wait. It drops a host that stops answering. It starts on the same signals. There is no new setting.

### Requirements

- The server needs the udpcast that the installer builds from this release. Run the installer again to upgrade.
- The clients need the matching FOS init. Use **Kernel Update** (on **Imaging → Boot → Kernels & Inits**) to get it.
- All hosts in a session use the family of the storage node. A session with mixed families is not supported.

### Multicast addresses

FOG uses `FOG_MULTICAST_ADDRESS` and `FOG_MULTICAST_RENDEZVOUS` only when their family matches the session. On an IPv6 session, FOG ignores an IPv4 value and logs it. On an IPv4 session, FOG ignores an IPv6 value and logs it. To use the defaults, set `FOG_MULTICAST_ADDRESS` to `0` and leave `FOG_MULTICAST_RENDEZVOUS` empty. These are the values after an install.

| Address | IPv6 default |
| --- | --- |
| Rendezvous | `ff02::1` (all nodes, link local) |
| Data group | `ff15::7564:0:<low 32 bits of the server address>` |

FOG adds the offset of the task to the low 32 bits of an IPv6 multicast address. It does the same for an IPv4 one.

### Network

- The clients must be on the same layer 2 segment as the storage node. Otherwise the network must route the multicast groups (PIM). The rendezvous address `ff02::1` is link local.
- Enable MLD snooping on the switches. MLD snooping is the IPv6 counterpart of IGMP snooping. Without it, the stream floods every port.
- On IPv6, udpcast sends blocks of 1436 bytes by default. On IPv4 it sends 1456 bytes. An IPv6 packet then fits a 1500-byte MTU with no fragmentation.
- Open the multicast UDP port range for IPv6 in the firewall. The iptables summary of the installer now prints an ip6tables line for it. The ufw and firewalld rules already cover both families.

See also [[kb/how-tos/ipv6-network-boot|Boot FOG over IPv6]].

## Bandwidth budget per node

>[!info] Applies to FOG 1.7.0 and later.

Two multicast sessions on one storage node share its network link. If both
start at once, both run slower. The bandwidth budget makes a new session wait
until the node has room for it.

To turn it on, tick `FOG_MULTICAST_BUDGET_ADMISSION` under **FOG Configuration
→ FOG Settings → Multicast Settings**.

**The budget.** The budget of a node is its **Imaging Bandwidth Budget
(Mbit/s)** field on the storage node page. When the field is 0, the default,
the budget is the link speed the node reports. Set a lower value to leave room
for other traffic. See [[management/web/storage-node#Imaging Bandwidth Budget (1.6)|Imaging Bandwidth Budget]].

**The demand of a session.** FOG predicts the rate of a session from the
imaging history of its hosts. The session rate is the rate of its slowest
host. A host with no imaging history does not count.

**The rule.** A new session starts when the demand of the sessions that run on
the node, plus its own demand, fits in the budget. Otherwise it waits, and the
multicast manager checks it again on its next pass. A session that waits also
holds the newer sessions on the same node, so sessions start in the order you
created them.

A session always starts when:

- it is the only session on the node
- the node has no budget (field 0 and no link speed reported)
- no host in the session has imaging history

The budget decides only when a session starts. It never slows a session that
runs.

**Example.** A node has a budget of 1000 Mbit/s. Session A runs at 528 Mbit/s.
Session B needs 440 Mbit/s. 528 + 440 = 968, which fits, so B starts. Session C
needs 264 Mbit/s. 968 + 264 = 1232, which does not fit, so C waits. When A
finishes, the node uses 440 Mbit/s, and C starts on the next pass.

**An older storage node.** A node on an older FOG does not report its link
speed. On that node, the budget is the Imaging Bandwidth Budget field only.
With the field at 0, the node has no budget, and its sessions start at once.

The multicast log shows `Waiting for bandwidth on this node` with the budget,
the demand, and the bandwidth in use, once for each session that waits.

### Unicast deploys

>[!info] Applies to FOG 1.7.0 and later.
>The setting needs schema step 534. The web updater runs the step.

The same budget can hold a unicast deploy. Without it, a unicast deploy starts
when the node has a free slot. Ten fast hosts can then start on a node whose
link carries three. To turn the hold on, tick `FOG_UNICAST_BUDGET_ADMISSION`
under **FOG Configuration → FOG Settings → Multicast Settings**. It is off by
default. With the box off, nothing changes.

With the box on, a deploy that has a free slot on its storage node starts only
when the node has room for it. Otherwise the host waits in line and FOS asks
the server again. The **Max Clients** limit of the node still applies first. See
[[management/web/tasks#Force a queued task to start|Force a queued task to start]].

**The demand of a deploy.** FOG uses the unicast imaging rate of the host from
its imaging history. A host with no history starts at once.

**The rule.** The rule is the same as for a multicast session. The bandwidth in
use is the sum of these:

- the unicast deploys that run on the node
- the multicast sessions that the node sends

The hosts in line before the host also count. So a small host that comes later
cannot take the room that an earlier, waiting host needs.

A deploy always starts when:

- nothing runs on the node and no host is in line before it
- the node has no budget (field 0 and no link speed reported)
- the host has no imaging history

A capture never waits and never counts. A capture uses the other direction of
the link. A forced task never waits. The budget decides only when a deploy
starts. It never slows a deploy that runs.

A waiting host shows this message on the FOS screen. The numbers are examples:

```
Waiting for bandwidth on this node: budget 1000 Mbit/s, demand 800 Mbit/s, used 900 Mbit/s. There are 2 before me on this node. Got in line at 2026-12-07 10:15:00.
```

The message gives the budget, the demand of the host, the bandwidth in use, the
number of hosts in line before the host, and when the host got in line.

## Settings

All of these live under **FOG Configuration → FOG
Settings → Multicast Settings**.

### FOG_MULTICAST_PORT_OVERRIDE

The base ports FOG may use for multicast, as a comma separated list:

```
63100,63200,63300
```

**Each port in the list is one session that can run at the same time.** The
example above allows three concurrent sessions. A session uses the port you list
plus the one immediately above it, so ports must be even and between 1024 and
65534; anything else in the list is ignored.

Leave it at `0` (the default) to let FOG pick a port for each session
automatically.

>[!warning]
>This setting used to be a single port, and every session was forced onto it — so
>setting it meant only one multicast session could ever really run, and a second
>would silently collide with the first. If you have a single port set today it
>keeps working: it is simply a pool of one. Add more ports to allow more
>concurrent sessions.

### FOG_MULTICAST_MAX_SESSIONS

The maximum number of multicast sessions allowed to run at once. Attempting to
create one beyond the limit fails with a message rather than starting a session
that cannot run.

>[!note]
>This limit used to be checked only when creating a session from Image
>Management — sessions created from a host, a group, or a booting machine
>ignored it. It now applies to every path, so a server that was quietly running
>more sessions than this number may start refusing them. Raise the value if that
>is not what you want.

### FOG_MULTICAST_BUDGET_ADMISSION

When this box is ticked, a new session starts only when its storage node has
bandwidth for it. The default is off. With the box off, every session starts
at once, as before. See [[#Bandwidth budget per node]].

### FOG_UNICAST_BUDGET_ADMISSION

When this box is ticked, a unicast deploy that has a free slot starts only when
its storage node has bandwidth for it. The default is off. With the box off, a
deploy starts when the node has a free slot, as before. See
[[#Unicast deploys]].

### FOG_UDPCAST_MAXWAIT

The default number of **minutes** a session waits for its expected clients before
transmitting anyway. Sessions created from a booting machine ask for this value
directly instead of using the default.

### FOG_MULTICAST_ADDRESS

An alternate multicast data address. Each concurrent session needs its own
address; when a port pool is configured FOG derives one per pool entry, which is
what keeps two sessions from colliding.

### FOG_UDPCAST_STARTINGPORT

The port FOG starts from when no port pool is configured. FOG moves this along
by itself as sessions are created; you do not normally need to touch it.

### FOG_BOOT_PIN_LENGTH

The number of digits in a new boot PIN. Valid values are 4 to 8. The default is
6. See [[#Join by PIN]].

### FOG_BOOT_PIN_MINUTES

The number of minutes a boot PIN works after you request it, when the request
gives no lifetime. The default is 60. FOG caps it at `FOG_BOOT_PIN_MAX_MINUTES`.
A change applies to new PINs only.

### FOG_BOOT_PIN_MAX_MINUTES

The longest a boot PIN may work, in minutes. A person who requests a PIN can
choose any lifetime from 1 minute to this value. The default is 1440 (24 hours).
FOG sets no upper limit on this value. The value is your choice for your
environment.

A longer lifetime gives more time to guess a PIN. The wrong-PIN lockout still
applies. A lower maximum does not shorten PINs that were already issued. Revoke
those on **Imaging → Boot → Boot PINs**.

## Troubleshooting

**A session sits waiting and never starts.** It is waiting for clients that have
not arrived. It will transmit when the wait period expires. Check the expected
client count is right — if it is higher than the number of machines you are
actually imaging, every session waits the full period.

**Machines reboot after the deploy, but Session Shutdown was ticked.** The
session's **Session Shutdown** box was not passed to the machines that joined
it by name, so each one rebooted. FOG 1.7.0 fixes this.
On an older version, put the machines in a group and start a
Multi-Cast task from the group with its shutdown option ticked. That option
is stored on each machine's task, so it works on older builds too.

**A machine is told the session has already started.** The transmission is
already under way and it cannot be added. Start a new session for it.

**A machine cannot join a session by name.** Only sessions created with an
expected client count can be joined by name. Sessions created directly from a
host or group have no name to join.

**Sessions fail to start when several run at once.** Check
`FOG_MULTICAST_PORT_OVERRIDE`. If it holds a single port, only one session can
run; add more ports to the list.

**Machines at one site image fine, machines at another sit at gparted.** The
sender runs only on the master node of the session's storage group, and its
traffic does not cross the link between sites. See
[Multicast across multiple sites](#multicast-across-multiple-sites). Unicast
working at the remote site does not rule this out — it only shows the image is
replicated there, not that anything is transmitting it.

**The client shows the wrong node's IP.** The host is being pointed at the
master of the image's storage group rather than at its local node. Check the host
is assigned to a location, and that the location points at a group whose master
is the local node.

**The multicast log says a session is already being sent by another node.** Two
nodes can reach the same session and only one may transmit it. This is the
server declining to start a second sender, not an error. If the session never
starts anywhere, the node that holds it is either offline or missing the image
file.

## See also

- [Task Management](tasks.md)
- [Image Management](images.md)
- [Storage Node Management](storage-node.md)
- [Roles & Permissions](roles.md)
