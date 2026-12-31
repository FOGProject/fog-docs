---
title: The FOG Agent
aliases:
    - The FOG Agent
    - FOG Agent
    - Managing the FOG Agent
    - Pending Agents
    - Agent Enrollment Tokens
description: What the FOG Agent does on a managed host, how it decides when to reboot, and where in the web UI you approve, steer and observe it
context_id: fog-agent
tags:
    - 1_9-changes
    - 1_6-changes
    - management
    - web-management
    - agent
    - fog-agent
    - hosts
---

# The FOG Agent

>[!info] FOG 1.6 and later
>The FOG Agent works only with a FOG 1.6 server. On 1.5 the equivalent is the
>legacy FOG client, documented under
>[[service|Fog Service (aka Client) Management]].

The FOG Agent is the successor to the FOG client. Installing and enrolling it
is covered on [[install-fog-agent|Install the FOG Agent]]. This page is
about what it does once it is running, and where you deal with it in the web
UI.

The one idea to hold onto: **the agent keeps the host in the state the
server describes, and reports what the host actually is.** The legacy client
received jobs and ran them once. The agent fetches the host's desired state
whenever it changes, compares it with the machine, corrects the difference,
and reports the outcome. A snapin still runs once, because that is what a
snapin is, but a hostname, a domain, a printer set or a software set is held
continuously and re-checked, and a user who deletes an assigned printer gets
it back within the hour.

## What it manages, and which module switch controls it

The agent's capabilities are gated by the module switches you already have.
The global default is under **FOG Configuration → FOG Settings → FOG
Client**, and per host on the host's **Service Settings → Client Settings**
tab, with group grants resolved the way [[group-shared-state|Group Shared State]]
describes. Turning a module off for a host turns that capability off; the
agent stays idle on it and logs one line saying so.

>[!info] Applies to FOG 1.9 and later
>The settings and the hosts of each module are on one page,
>[[management/web/service#Agent/Client Settings|Agent/Client Settings]].

| Capability | Module | What the agent does |
|---|---|---|
| Hostname | Hostname Changer | Renames the machine to the host's name. A rename that needs a reboot waits for the reboot coordinator |
| Directory membership | Hostname Changer | Joins the machine to the Active Directory domain set on the host. Never unjoins |
| Snapins | Snapin Client | Runs queued snapin tasks, verifying each payload's SHA-512 before it runs |
| Software | Software | Keeps the host's assigned software set present, at the version policy each entry names, through Chocolatey or WinGet on Windows, Flatpak or Snap on Linux, and a FOG snapin with a detection rule (Snapin backend) on any OS. See [[software\|Software Management]] |
| Printers | Printer Manager | Installs assigned printers, sets the default, and in exclusive mode removes the rest |
| Power schedules and on-demand actions | Power Management | Fires scheduled shutdowns and reboots on the machine's own clock; carries out Shut Down and Restart from the host list |
| Wake relay | Power Management | Sends a Wake-on-LAN packet for a neighbour when the server asks. Off until `FOG_AGENT_WAKE_RELAY_ENABLED` is set |
| Auto log out | Auto Log Out | Logs an idle user off after the host's timeout, with a warning first |
| Task reboot | Task Reboot | Reboots the machine into a queued imaging task, arming a one-time network boot first where the firmware allows |
| User sessions | User Tracker | Reports who is logged in, as sessions with a start and an end |
| Facts | `FOG_AGENT_INVENTORY_ENABLED` | Hardware inventory, installed software, Secure Boot posture, printers present, directory membership, network interfaces |
| Self-update | *none — an update mode, not a module* | Replaces its own binary with the version the server names, after verifying it against a signing certificate compiled into itself. See [[agent-self-update\|Agent Self-Update]] |

Self-update is the one row with no module behind it, because there was no
legacy module to inherit. It is gated on `FOG_AGENT_UPDATE_MODE`, and that
ships as Latest, like the self-update of the legacy FOG Client. Each host
follows the newest release after the delay of its update ring. Set the mode
to Off to turn it off.

Display Manager, GreenFOG and the auto log out background image are gone.
The agent does not implement them and their settings were removed from 1.6.

## Approving and denying agents

**Host Management → Pending Agents** lists every agent waiting for a decision,
with the host it matched, the reason it is waiting, and the machine's
reported hostname and identity. The reasons, and when approval is automatic,
are explained in the install guide under
[[installation/client/install-fog-agent#enrollment-and-approval|Enrollment and approval]].

- **Approve selected** issues each selected agent a certificate. The
  agent collects it on its next attempt, within five minutes.
- **Deny selected** refuses the key. A denied agent keeps asking, hourly,
  and keeps being refused until it is enrolled with a new key.

**Host Management → Agent Enrollment Tokens** is where you mint the tokens
that let an install approve itself. Give a token a name, a number of uses or
unlimited, and an expiry, which is required. **Create token** is below the list
on the right. The token value is shown once,
with a Copy button, and only its hash is stored. Revoking a token stops it
approving anything further; enrollments it already approved are unaffected.

## Dual-boot hosts: one agent per OS

>[!info] New in FOG 1.6, November 2026
>On the Patches channel since November 20, 2026, and in the stable release
>of December 11, 2026. An older 1.6 server holds one agent key per host, so
>a second OS replaces the first one's key.

A dual-boot machine has one firmware identity, so both of its operating
systems match the same FOG host. The host keeps one agent seat per OS. A
seat is one agent key and its certificate, plus that agent's own version and
check-in. Install the agent in each OS the usual way. No agent setting
changes.

- **Enrolling the second OS.** The first OS enrolls as usual. The second OS
  arrives on **Pending Agents** with the reason "New OS on a host that
  already has an agent" (`new-seat`). Approving it adds a seat and leaves the
  first OS's key alone. A token or a recent deploy approves it automatically,
  the same as any other enrollment. When the second OS first boots weeks or
  months after imaging, the deploy window has closed, so approve it on
  Pending Agents or give its install a token.
- **Snapins.** A snapin's **Run on** field picks the OS it runs on. A
  snapin set to Windows waits in the queue until the Windows install polls.
  **Any** runs it on whichever OS polls first. See [[#Snapins]].
- **Hostname.** Both OSes take the host's one name.
- **Domain join and Windows activation.** One seat owns the directory: the
  Windows seat, else the only seat. That seat alone joins the domain,
  renames inside it, and reports directory membership. The other OS is left
  out, so the two never fight over one computer account. The product key
  goes to a Windows seat only. A host with two or more seats and no Windows
  seat gets no join at all, and its page says so.
- **Self-update.** Each seat updates to the build for its own platform, under
  the host's update mode, ring and desired version.
- **Installed software.** Each OS keeps its own list. The OS is the one the
  seat enrolled with, not a value guessed from the package source. The
  host's **Installed Software** tab and the Installed Software report show
  an **OS** column, and you can filter on it. A report from one OS closes
  only that OS's programs. A server before database schema 469 keeps one
  list per host, so each OS's report replaced the other's. See
  [[kb/troubleshooting/fog-agent-troubleshooting#Installed Software shows only one OS on a dual-boot host|Installed Software shows only one OS]].

Two installs of the same OS on one disk share one seat. Each one's
enrollment replaces the other's key, as a `rebind`.

### Removing an agent seat

>[!info] Applies to FOG 1.6 and later, from the Patches channel after
>November 24, 2026.

**General → Agent Seats** has a **Remove** button on each seat. Use it when
a seat does not belong on the host: a cloned machine that enrolled as a new
OS, a test install, or an OS you took off the disk. You need the Host edit
permission. Removing a seat:

- Revokes that agent's key. The agent stops authenticating at its next poll.
  The host's other seats keep working.
- Closes that OS's programs on the **Installed Software** tab. The other
  OS's programs stay.
- Puts the key on **Pending Agents** with the reason "Agent seat removed by
  an admin" (`seat-removed`). A token or a recent deploy never approves it.
  The key comes back only if an admin approves it there. Deny it to refuse
  that key for good.
- Writes an `agent.seat.remove` row to the audit log, with the OS, the key
  prefix and who removed it.

The REST API does the same with `POST /host/{id}/seat/remove` and the body
`{"os": "windows"}`. It needs the same permission. A host you cannot see,
or a host with no seat for that OS, returns 404.

To move a machine to its own host record, for example a clone that kept the
original's system UUID, give it a new system UUID first. Then remove its
seat here, and delete the agent's state directory on the clone so it
enrolls with a new key.

## The host page

These places on a host's page belong to the agent:

- **General → Desired Agent Version.** The version this host should be
  running, overriding the update mode. Empty means it follows the mode. The
  host list carries both this and **Agent Version**, what the machine is
  actually running, so a rollout is a matter of watching the two agree —
  see [[agent-self-update|Agent Self-Update]].
- **General → Agent Update Ring.** The host's ring when the update mode is
  Latest. Ring 0 updates first, and a blank ring is the last ring. Mass edit
  sets it for many hosts — see
  [[management/web/agent-self-update#Update rings|Update rings]].
- **General → Last Agent Check-In.** When the agent last polled. It sits
  beside Last Client Check-In and Last Successful Ping, and the same "ping
  recent, check-in old" reading described on
  [Host Management](https://docs.fogproject.org/en/latest/management/web/hosts/#when-was-this-host-last-seen)
  applies: a machine that answers pings but has not checked in has an agent
  that is stopped, broken, or not installed. On a dual-boot host this field,
  and **Agent Version** in the host list, show the OS that checked in last.
- **General → Agent Seats.** One line per OS that has an agent: the OS, its
  agent version, its last check-in, and when its certificate expires. This
  is where you see when each OS of a dual-boot host last checked in. Each
  seat has a **Remove** button. See [[#Dual-boot hosts: one agent per OS]]
  and [[#Removing an agent seat]].
- **History Items → Agent Activity.** Every capability result and every
  fact the agent reported for this host, newest first, with the outcome and
  detail. When a printer will not install or a join fails, the reason is
  here. The same feed across all hosts is under **Logging → Agent Activity**
  in the main menu.
- **History Items → Software Status, Installed Software, Login History.**
  What the agent reports for the software you assigned, the software the
  machine actually has, and the sessions it has seen.

Deleting a host revokes the certificate of every agent on it immediately.
Approving a different agent key for one OS of a host revokes the old key
for that OS only. A revoked agent drops back to pending on its next poll.

## How and when it reboots

Only one thing in the agent reboots the machine, and every capability that
needs one asks it. The coordinator collects the reasons pending on this
poll, looks at who is logged in, and applies one rule:

- **Nobody logged in:** reboot now, for any reason.
- **Someone logged in:** reboot only for a *forced* reason, after a warning
  of `FOG_GRACE_TIMEOUT` seconds (FOG Configuration → FOG Settings). An
  imaging task is forced when `FOG_TASK_FORCE_REBOOT` says so. A hostname
  change or a domain join is forced when the host's **Enforce Hostname | AD
  Join Reboots** flag is set. A scheduled or on-demand power action is always
  forced, because an admin asked for it.
- Reasons that are not forced wait until the user logs off. One reboot
  satisfies every reason pending at the time.
- A mix of shutdown and reboot reasons reboots. A shutdown would leave a
  machine that needed to come back, for an imaging task or a rename, sitting
  off.
- While a hostname change or a domain join waits for its reboot, the agent
  runs no software and no snapins on a host that has software assigned. An
  unforced rename on a PC in use therefore holds them until the user logs
  off. See
  [[software#Software waits for a rename or a domain join|Software waits for a rename or a domain join]].

The warning on Windows is the operating system's own shutdown countdown, so
users see the standard dialog. On Linux the agent notifies terminal sessions;
graphical sessions get no warning.

### Reboots into an imaging task

When a task is queued for the host, the agent reboots it, but first asks the
firmware to boot from the network **once** by setting the UEFI `BootNext`
variable to the machine's network boot entry. The firmware clears it itself,
so a task that is cancelled, or a machine that loses power, costs at most one
extra netboot, and iPXE with no task chains to the local disk as it always
has. Nothing permanent changes: `BootOrder` is left alone, and a machine
already set to boot network-first behaves exactly as before.

If the firmware has a boot manager but **no network boot entry** at all, the
agent refuses to reboot for the task. The task stays queued and the reason
appears in Agent Activity: *the firmware lists no network boot entry to arm;
enable PXE or network boot in firmware setup*. That is a far better outcome
than the legacy behaviour, which rebooted the machine to its own disk, saw
the task still waiting, and rebooted it again in a loop. Other reasons
pending at the same time still proceed.

A BIOS machine has no boot manager to ask, so the agent arms nothing and
reboots anyway, relying on the firmware boot order reaching the network as
it always has.

#### WIM tasks start from the local disk

>[!info] Applies to FOG 1.9 and later, with agent v0.1.53 or later

For a WIM task on Windows, the agent first tries to start WinPE from the local
disk, without PXE. It downloads the WinPE media, checks each file, and restarts
the computer into WinPE once through Windows Boot Manager. When this is not
possible, the agent arms the network boot as described above. See
[Start WinPE without a network boot](https://docs.fogproject.org/en/latest/management/web/wim-imaging/#start-winpe-without-a-network-boot)
for the conditions.

The log has one line for each step:

| Log line | Meaning |
|---|---|
| `winpe: task <id>: staging WinPE on the local disk` | The download and the checks started |
| `winpe: task <id>: WinPE is staged` | The files are ready. The computer restarts by the rules in [[#How and when it reboots\|How and when it reboots]] |
| `winpe: armed the local WinPE for one boot` | The next start is WinPE |
| `winpe: removing the staged WinPE of task <id>; it is not needed any more` | The task ended, was canceled or was replaced |
| `winpe: task <id> uses PXE: <reason>` | The task uses the network boot. The reason names what to check |

When the task is canceled, the agent deletes the files and the boot entries.

## Hostname and directory membership

The hostname comes from the host's name in FOG, compared
case-insensitively. Windows needs a reboot to finish a rename, which goes
through the coordinator above.

### Let the machine own its name

>[!info] Applies to FOG 1.6 and later
>This needs a FOG server with the setting (FOG 1.7.1 and later), and fog-agent
>0.1.44 or later. An older fog-agent sends no name, and the host keeps
>its name in FOG.

Some sites let another system name the machine, for example Intune, Entra or
Autopilot. A machine with no serial number can get a new name at each
re-image. The agent binds to the existing host by MAC address. Before this
setting, the host in FOG kept its old name.

Turn on `FOG_AGENT_NAME_FROM_CLIENT` to reverse the direction. The setting is
under **FOG Configuration → FOG Settings → FOG Agent**. It is a checkbox and
it is off by default. When it is on, the agent reports the machine's name at
each check-in, and FOG renames the host record to match.

FOG renames the host only when all of these are true:

- The setting is on.
- **Hostname Changer** is off for the host. With it on, FOG owns the name,
  and the agent renames the machine to the FOG name instead.
- **AD join** is off for the host in FOG. FOG-managed Active Directory
  membership needs the FOG name.
- The report comes from the host's directory seat. On a host with several OS
  seats, that seat is the Windows agent. Otherwise it is the only agent.
- The name is valid. FOG cuts the name at the first dot. The result must
  differ from the host name by more than letter case. It must hold only
  letters, digits and inner hyphens, at most 15 characters. It must not
  belong to another host.

FOG writes an audit entry for each rename, with the old name and the new
name. When FOG refuses a name, the host keeps its old name. FOG then writes
one `agent.rename` audit entry with the reason.

On Windows, a rename by Intune takes effect after the machine reboots. FOG
takes the new name at the first check-in after that reboot.

### Renaming a machine that is already in a domain

A domain member has a computer object in Active Directory, and the object
carries the machine's name. Renaming the machine alone breaks it: after the
reboot, the machine looks for an account that no longer matches, and Windows
reports "The trust relationship between this workstation and the primary
domain failed". So the agent never renames a Windows domain member on its
own. It renames the machine and its computer object together, with the
native `NetRenameMachineInDomain` call, the same way `Rename-Computer
-DomainCredential` does. The object keeps its SID, its group memberships and
everything stored on it.

The machine cannot rename its own object, so the rename needs the join
credential from the host's **Active Directory** tab. The server sends it
to a joined host only while a rename is outstanding, and only to a Windows
host. What you need:

- FOG 1.6.0-RC-8 or later, and FOG Agent 0.1.12 or later.
- The host's AD domain, username and password filled in.
- An account that may rename computer objects in that OU. Renaming needs
  more than joining: write access to `sAMAccountName`, `dNSHostName` and
  `servicePrincipalName`, and the right to rename the object.

>[!note] A wait between attempts
>After any join or rename attempt, successful or not, the server waits
>before it sends the credential to that host again. A bad password is a
>failed sign-in against your domain controller, and without the wait a
>fleet could lock the join account out. So a host renamed twice within the
>wait holds the second rename. With FOG Agent 0.1.13 and FOG 1.6.0-RC-9
>or later, the agent log says so and gives the time:
>`hostname: pending (... this one runs after 14:20 CDT)`. Nothing is wrong;
>leave it, and the rename runs on the first poll after that time.
>
>The wait is one hour. From FOG 1.6.0-RC-11 you can change it: go to
>**FOG Configuration → FOG Settings → FOG Agent** and set
>`FOG_AGENT_JOIN_COOLDOWN` in seconds, from 60 to 86400. A shorter wait
>means more failed sign-ins per hour if the join password is wrong, so
>check your domain's account lockout policy first.
>
>From FOG 1.6.0-RC-11 a completed deploy task also clears the wait for that
>host. The last attempt was made by the machine the deploy replaced, so a
>host renamed and then reimaged joins on its first poll.

A Linux host keeps its local rename only. Its keytab still holds the old
machine account, so it keeps working, and the **Directory Membership**
report shows the object's old name.

The directory join uses the host's existing **Active Directory** tab: the
domain, OU and join credential you already fill in, seeded from the
`FOG_AD_DEFAULT_*` settings. What changes is how the agent treats them:

- **It only ever joins.** It never unjoins a machine and never re-joins one
  that is already in the target domain. Leaving a domain is a deliberate act
  you take on the machine, never a side effect of editing a host.
- **The join password no longer travels to every machine.** The legacy client
  received it on every check-in for the life of the host. The agent receives
  it only inside a poll answer for a host that is not joined and should be,
  holds it in memory for the join, and never writes or logs it. A joined
  estate carries no join credential anywhere.
- **The machine reports where it is.** The observed domain, computer object
  DN, machine account and site appear in the **Directory Membership** report
  under Reports, with a Drift column that compares what you asked for with
  what the machine says.
- **The OU is enforced by the server, not the machine.** Editing a host's OU
  used to do nothing after the initial join. Now the server can move the
  computer object itself with one LDAP rename, no reboot, no re-join. That
  writes to your directory, so it is off until you set
  `FOG_DIRECTORY_PLACEMENT_ENABLED` and give FOG a bind account under the
  **FOG Agent - Directory Placement** settings (`FOG_DIRECTORY_LDAP_URI`, `FOG_DIRECTORY_BIND_DN`,
  `FOG_DIRECTORY_BIND_PASSWORD`, `FOG_DIRECTORY_BASE_DN`,
  `FOG_DIRECTORY_CA_CERT`). Delegate that account only *create and delete
  computer objects* on the OU subtree FOG should manage. An account refused
  outside its subtree is the point.

On Windows the join uses the native `NetJoinDomain` call. On Linux it uses
`adcli`, which joins the machine and writes its keytab but configures no
name service: if you want domain logons on a Linux host, sssd or winbind is
still yours to set up. Samba AD domains are Active Directory from the
machine's point of view and need nothing special.

>[!warning] A Windows join changes the firewall profile
>A successful join moves the machine's network profile from Private to
>Domain, and inbound firewall rules scoped to the old profile stop applying.
>On a freshly joined host, RDP may stay reachable while SSH and ping stop
>answering. The agent is unaffected, because its traffic is outbound, and it
>will not open a firewall the site closed. Expect it, and scope your rules
>to the Domain profile before joining.

## Printers

A printer in 1.6 is described the way both print subsystems describe one: a
**Device URI** (`socket://10.0.4.20:9100`, `ipp://printer.corp/ipp/print`,
`lpd://host/queue`, `smb://server/share`) and a driver, or no driver for an
IPP Everywhere printer. The four legacy printer types were really four code
paths, three of which failed on any given platform. Existing printers were
converted to a URI on upgrade and the old fields are kept; a row whose URI
could not be derived is listed in the Printer Deployment report rather than
dropped.
One printer entry now serves Windows and Linux hosts alike.

The host's **Printer Management Level** keeps its three values:

| Level | What the agent does |
|---|---|
| No Printer Management | Touches nothing |
| Add/Remove Managed Printers | Installs and maintains the assigned printers and sets the default. Anything else on the machine is left alone |
| All Printers | As above, and removes printers FOG did not assign |

The agent re-checks the printer set when the assignment changes and once an
hour otherwise, so a queue a user deleted comes back. It compares printers
by URI, never by driver name, because the spooler reports its own driver
string and comparing them would reinstall every printer every poll. If it
cannot read the installed printers it changes nothing and reports why. On
Windows it uses the `Add-Printer` family of PowerShell commands; on Linux,
`lpadmin`, which the legacy client could add with but never remove with.

The **Printer Deployment** report shows every host with printer management on against
what it reported: assigned, installed, default, and a state of `ok`,
`missing`, `extra`, `failed` or `never reported`, with the last error. A
failed install finally has somewhere to be seen.

## Snapins

Snapins work as before, from the same **Snapin Associations** and the same
queued tasks, in the same order. The agent fetches each payload over its own
authenticated session, refuses it unless the SHA-512 matches what the server
declared, runs it with the interpreter and arguments the snapin carries, and
reports the exit code and the tail of the output. A snapin's reboot or
shutdown flag is handed to the reboot coordinator rather than acted on
directly. For software that a package manager can express, prefer
[[software|Software Management]], which knows whether the thing is already
there.

A snapin's **Run on** field (Any, Windows, Linux or macOS) matters on a
host with agents on more than one OS. The snapin runs only when an agent on
that OS polls; the task stays queued until then. **Any**, the default, runs
it on whichever OS polls first. A snapin set to an OS that has no agent on
the host stays queued and never runs, so leave the field at Any unless the
snapin needs one OS.

### Download a snapin from a storage node

>[!info] Applies to FOG 1.8.0 and FOG Agent v0.1.49 and later

The agent can download a snapin from a storage node in the host's site. It
uses HTTPS. By default, it downloads from the main server.

The agent falls back to the main server on any failure of the node. A failure
is one of these: no answer, an error status, a redirect, a TLS pin mismatch,
or a stall. A file with a wrong SHA-512 is also a failure. The SHA-512 check
covers every source, the node and the main server. A fallback writes one line
to the agent log.

The agent trusts the node by its TLS public-key pin. The main server sends the
pin in the desired state of the agent. The node certificate does not need to
chain to a CA.

All of these must be true before the agent uses a node:

- The FOG server is 1.8.0 or later.
- The agent is v0.1.49 or later.
- The storage node has **Serve images over HTTPS** on, and it has a **TLS
  Pin**. These are the node settings that FOS uses to pull images over HTTPS.
  See [Serve images over HTTPS](https://docs.fogproject.org/en/latest/management/web/storage-node/#serve-images-over-https-16).
- A scope under **DHCP Scopes** covers the address of the host. It lists the
  node in **Site storage nodes**, or the **IP Address** of the node is inside
  the scope. An extra address on the **Addresses** tab does not count. See
  [[management/web/network#Storage nodes for a scope|Storage nodes for a scope]].
- The node is in the storage group of the snapin.
- The node is not on the main server itself.

If several nodes qualify, the agent uses the node with the lowest ID.

This feature has no new setting. The server makes a secret setting,
`FOG_AGENT_CONTENT_SECRET`, by itself. The UI hides it.

A default single-server install changes nothing. No node qualifies, so the
agent downloads from the main server as before. An older agent ignores the
node and downloads from the main server. A FOG server older than 1.8.0 never
names a node, so a new agent downloads from the main server.

## Power

Power Management on the host and group pages is unchanged. Scheduled
shutdowns and reboots are sent to the agent as desired state and fire on the
machine's own clock, so a shutdown happens on its minute whether or not a
poll landed there. **Shut Down** and **Restart** from the Hosts list reach
the agent on its next poll, and the request is consumed only when the agent
acknowledges it, so a click that never reached a machine is not silently
lost. Both kinds count as forced reasons, so logged-in users get the grace
countdown.

Wake-on-LAN schedules are not handed to the agent; the server and storage
nodes send those packets as they always have.

### Waking a host on a subnet with no FOG server

A magic packet is a broadcast, so FOG can only wake a host on a link where
it has a server or storage node. With `FOG_AGENT_WAKE_RELAY_ENABLED` set
(FOG Configuration → FOG Settings → FOG Agent; off by default), the server may
also ask an enrolled, awake agent on the target's own subnet to send the
packet. The existing fan-out to storage nodes still runs first and this is
additional.

The server picks the senders: agents on the same network and prefix, on a
wired interface that is up, that checked in within the last fifteen minutes.
It asks more than one. The agent sends only to its own broadcast addresses
and only for MAC addresses of hosts FOG knows, at most a bounded number per
poll; there is no field in which to give it any other address. Because the
neighbour learns of the request at its next poll, a relayed wake can take up
to five minutes, which is fine for the scheduled overnight window it exists
for.

[[management/web/agent-wake-relay|Agent Wake Relay]] explains how FOG finds
the hosts on one subnet, which agents it asks, and why a wake can fail.

## Auto log out

The host's auto log out time, and the global default under FOG Configuration
→ FOG Settings → FOG Client, work as before, with the same five-minute
minimum. New in 1.6 is `FOG_CLIENT_AUTOLOGOFF_WARN`, the seconds of warning
before the log out (default 60; 0 warns nobody), edited beside the timeout.
Idle time is checked every thirty seconds, not every poll, so a
fifteen-minute policy is enforced at fifteen minutes.

On Windows the warning is a message box shown inside the user's own session;
moving the mouse or pressing a key cancels the log out. The legacy client's
styled countdown window with a background image is gone, and so is the
`FOG_CLIENT_AUTOLOGOFF_BGIMAGE` setting. On Linux, text sessions are warned
on their terminal; graphical sessions get no warning but are still logged
off. A session whose idle time the operating system cannot report is left
alone, so the capability fails in the safe direction.

## What the agent reports

With `FOG_AGENT_INVENTORY_ENABLED` on (the default), the agent collects a set
of facts about the machine once an hour and sends only the ones that changed:

| Fact | Where it lands |
|---|---|
| Hardware inventory | The host's **Inventory** tab and the Hardware report, the same place a FOS inventory task writes |
| Installed software | The host's **Installed Software** tab and the Installed Software report: every program the OS knows, with version, publisher and install date |
| Secure Boot posture | The host's Secure Boot state, which previously only updated at a netboot. A machine that turned Secure Boot on after its last imaging no longer looks like an enrollment target |
| Printers present | The Printer Deployment report |
| Directory membership | The Directory Membership report |
| Network interfaces | Used to work out which agents share a link, for the wake relay. Gathered every poll |

User sessions are separate and gated by the **User Tracker** module. The
agent samples the logged-in sessions every thirty seconds and reports each
one as a row with a start, an end, an end reason, the account and domain,
the type (console, remote, tty, X11, Wayland) and, for a remote session,
where it came from. A machine that loses power never sends a logout; the
server closes the open session at the time it was last seen and marks the
end as *inferred*, so the **User Sessions** report and the host's **Login
History** never show a session that has been open for six months. When the
module is off for a host, the agent does not collect sessions at all.

Two settings under FOG Configuration → FOG Settings:
`FOG_USERTRACKING_COMPAT_WRITE` (default on) also writes each session to the
legacy user tracking table so the Activity page keeps working during a
migration, and `FOG_HOSTUSERSESSION_RETENTION_DAYS` (default 365) ages the
sessions out.

For a plain statement of what leaves the machine, see
[[kb/reference/fog-agent-reference#what-the-agent-sends|What the agent sends]].

## Settings added for the agent

All under **FOG Configuration → FOG Settings**, in the category named.

| Setting | Category | Default | Meaning |
|---|---|---|---|
| `FOG_AGENT_ENROLL_DEPLOY_WINDOW` | FOG Agent | 24 | Hours after a deploy during which the deployed host's agent enrolls without approval. 0 turns the shortcut off |
| `FOG_AGENT_UPDATE_MODE` | FOG Agent | Latest | How enrolled hosts update: Off, Pinned or Latest. See [[agent-self-update\|Agent Self-Update]] |
| `FOG_AGENT_DESIRED_VERSION` | FOG Agent | empty | The exact version every host runs in Pinned mode. A host's own Desired Agent Version overrides it |
| `FOG_AGENT_UPDATE_RINGS` | FOG Agent | `0,3,7` | The update ring delays in days, for Latest mode |
| `FOG_AGENT_MIN_VERSION` | FOG Agent | empty | The lowest version any host may run, in every mode |
| `FOG_AGENT_KEEP_VERSIONS` | FOG Agent | 3 | How many of the newest releases the server keeps after hosts stop needing them |
| `FOG_AGENT_UPDATE_MANIFEST_URL` | FOG Agent | empty | Where the server downloads the signed release manifest. Empty means `fogproject.org` |
| `FOG_AGENT_INVENTORY_ENABLED` | FOG Agent | 1 | Whether agents collect and report facts at all |
| `FOG_AGENT_WAKE_RELAY_ENABLED` | FOG Agent | 0 | Whether the server may ask an agent to wake a neighbour |
| `FOG_AGENT_NAME_FROM_CLIENT` | FOG Agent | 0 | Whether FOG renames a host to the name its agent reports. See [[management/web/fog-agent#Let the machine own its name\|Let the machine own its name]] |
| `FOG_SOFTWARE_DRIFT_INTERVAL` | FOG Agent | 21600 | Seconds between software re-checks when the set has not changed. Shown as *Re-check Interval* on the Software module's settings |
| `FOG_SOFTWARE_CHOCO_BOOTSTRAP_URL` | FOG Agent | empty | Chocolatey install script for hosts with software assigned but no Chocolatey. Empty means never install it |
| `FOG_SOFTWARE_CHOCO_NUPKG_URL` | FOG Agent | empty | A `.nupkg` the bootstrap script installs Chocolatey from, for hosts with no route to the community feed |
| `FOG_SOFTWARECACHE_NODES` | FOG Client | 0 | Whether storage nodes serve the cached WinGet installers to the hosts of their site. See [[management/web/software#Serving the cache from storage nodes\|Serving the cache from storage nodes]] |
| `FOG_CLIENT_AUTOLOGOFF_WARN` | FOG Client - Auto Log Off | 60 | Seconds of warning before an automatic log out |
| `FOG_USERTRACKING_COMPAT_WRITE` | FOG Agent | 1 | Also write agent sessions to the legacy user tracking table |
| `FOG_HOSTUSERSESSION_RETENTION_DAYS` | FOG Audit | 365 | Days of agent-reported sessions to keep. 0 keeps them forever |
| `FOG_DIRECTORY_PLACEMENT_ENABLED` and the `FOG_DIRECTORY_*` account settings | FOG Agent - Directory Placement | off, empty | Server-side OU placement, described above |

The release sync service has four more settings, in the service
categories. They are listed on [[agent-self-update|Agent Self-Update]].

`FOG_GRACE_TIMEOUT` and `FOG_TASK_FORCE_REBOOT` are existing settings the
agent's reboot coordinator now honours. Both clients read them, so they
stay in their own categories, and their descriptions say that the agent
reads them too.

## Reports

Under **Reports**, the agent feeds:

- **Directory Membership**: desired versus observed domain and OU per host,
  with drift.
- **Printer Deployment**: assigned versus installed printers per host, with
  the last error.
- **Installed Software** and **Software Report**: what is on each machine,
  and how the assigned software set is converging.
- **User Sessions**: sessions with start, end and end reason.

And under **Logging → Agent Activity**, the raw feed of everything every
agent reported.
