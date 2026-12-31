---
title: Troubleshooting the FOG Agent
aliases:
    - Troubleshooting the FOG Agent
    - FOG Agent Troubleshooting
description: What to look at when a FOG Agent will not enroll, stops checking in, or a capability reports a failure
context_id: fog-agent-troubleshooting
tags:
    - 1_6-changes
    - troubleshooting
    - agent
    - fog-agent
---

# Troubleshooting the FOG Agent

>[!info] FOG 1.6 and later
>This page is about the FOG Agent, which works only with a FOG 1.6 server.
>For the legacy FOG client see [[install-fog-client|Install the FOG client]].

Two things answer most questions. On the machine, the agent's log:
`C:\Program Files\FOG\fog-agent.log` on Windows
(`C:\ProgramData\FOG\fog-agent.log` up to v0.1.51), `journalctl -u fog-agent`
on Linux. It writes one line per change of state rather than one per poll, so
a quiet log is a healthy one, and it never contains a key, certificate or
token, so it is safe to attach to a forum post. On the server, the host's
**History Items → Agent Activity** tab, which carries every result and the
reason for every failure the agent reported. Start with whichever you can
reach.

## The install fails on Windows

Read the `msiexec` log you asked for with `/l*v`. Two things fail the
install on purpose: a `CA` path that does not exist or is not a PEM file,
and a state directory the installer cannot write. A server that is not
answering does **not** fail the install; the token is kept and the service
keeps trying.

If the installer exits `1603` and the log shows the Setup action exiting
`2`, an older unversioned `fog-agent.exe` was left on disk by a hand
install or a rolled-back attempt. Delete `%ProgramFiles%\FOG\fog-agent.exe`
and run the MSI again.

Windows SmartScreen warning on install, or Defender quarantining the
binary: releases are not yet code-signed. See the download section of
[[installation/client/install-fog-agent#download|Install the FOG Agent]].

### The silent install returns at once and installs nothing

The symptom: `msiexec /i .\fog-agent-<version>-x64.msi /qn ...` returns
immediately. No `fog-agent.exe` appears, and the legacy FOG client is still
installed. The `/l*v` log is short and has these lines:

```
MSI (s) (90:8C) [12:35:12:555]: Note: 1: 1324 2: . 3: 1
MSI (s) (90:8C) [12:35:12:555]: MainEngineThread is returning 2
```

The cause is the `.\` before the file name. PowerShell tab completion adds
it. `msiexec` rejects the `.` path part and stops before it opens the
package, with exit code `1619`. With `/qn` it shows no message. This is
`msiexec` behavior. It is the same for every agent version.

The fix: give the bare file name or the full path.

```
msiexec /i fog-agent-<version>-x64.msi /qn SERVER=https://fog.example.org/fog CAFINGERPRINT=<fingerprint> /l*v C:\fog-agent-install.log
```

From PowerShell, `msiexec` always returns at once, before the install ends.
To wait for it and read the exit code, use `Start-Process`. `0` is success.

```
(Start-Process msiexec.exe -Wait -PassThru -ArgumentList '/i', "$PWD\fog-agent-<version>-x64.msi", '/qn', 'SERVER=https://fog.example.org/fog', 'CAFINGERPRINT=<fingerprint>', '/l*v', 'C:\fog-agent-install.log').ExitCode
```

## The agent does not start after the update to v0.1.52

The symptom, on Windows only: the server shows the update as applied, and
then the host stops checking in. The service does not stay running, or the
MSI exits `1603`. The agent's log and the Application event log have a line
like this one:

```
C:\ProgramData\FOG belongs to PC01\student, not to SYSTEM or Administrators. A user could have changed the server this agent obeys, so it does not start. Install the agent again with the SERVER option
```

The line can also say that a path `can be changed by an account that is not
an administrator`, or that it `is a link or not what the agent made`.

The cause: v0.1.52 moves its state from `%ProgramData%\FOG\agent` to
`%ProgramFiles%\FOG\agent`. It does not use an old directory that another
account owns or can change, and an update that the agent installed itself
does not go back to the old version.

The fix: install the MSI again with `SERVER`, and with `CAFINGERPRINT` or
`CA` if you use them. The agent starts with a new key, and the host enrolls
again. Then delete `%ProgramData%\FOG` by hand.

If the line names an administrator's own account and you are sure of the
content, give the files to Administrators and restart the service. The host
then keeps its identity:

```
icacls "%ProgramData%\FOG" /setowner *S-1-5-32-544 /T
```

## It never enrolls

Run `fog-agent status`. `enrolled: false` with `has_key: true` means the
request is being made and is not being answered with a certificate. The
log says which case you are in.

**"pending approval on the server (reason); waiting".** Someone has to
approve it on **Host Management → Pending Agents**, or you need a token.
The reason tells you what the server saw; the table on
[[installation/client/install-fog-agent#enrollment-and-approval|Install the FOG Agent]] explains
each. Two are worth pausing on:

- `rebind`: the host record already has a *different* agent key bound for
  this same OS. If you reimaged the machine outside FOG, or reinstalled the
  OS by hand, this is expected: approve it. If you did neither, something
  else is presenting this machine's firmware identity. On a server without
  dual-boot support (before the December 11, 2026 stable release), the other OS of a dual-boot machine also arrives as
  `rebind`, and approving it retires the first OS's key.
- `new-seat`: the host has an agent on a different OS, as on a dual-boot
  machine. Approve it to add an agent for this OS. See
  [[management/web/fog-agent#Dual-boot hosts: one agent per OS|Dual-boot hosts]].
- `identity-conflict`: the firmware identity matches more than one host.
  Usually two host records for one machine, one registered by MAC years ago
  and one by a shared USB NIC. Merge or delete one, then the agent's next
  attempt matches cleanly. [[host-identity|Host Identity]] explains how FOG
  matches firmware identity. A second cause is a firmware default that
  many machines share. On some hardware, `dmidecode -s chassis-asset-tag`
  prints `Asset-1234567890`. Before the December 11, 2026 stable release,
  FOG uses that value as a tiebreaker, so an unrelated host can win the
  match. The fix ignores that value. On an older server, clear the asset
  tag in the firmware setup, or set a unique asset tag for each machine.
  If another shared default causes the same conflict, add it to
  `FOG_HOST_IDENTIFY_SMBIOS_IGNORE` on FOG Settings → General Settings.
  A third cause is AMI's unprogrammed UUID in the other byte order,
  `03000200-0400-0500-0006-000700080009`. A batch of boards reports the
  same value, so each request waits with `identity-conflict`, and Approve
  fails with `enrollment_identity_unresolved`. FOG 1.7.0 ignores that value. On an older
  server, set `FOG_HOST_IDENTIFY_SMBIOS` to `off`. FOG then matches these
  machines by MAC address.
  From the January 11, 2027 stable release, there is one more cause: every MAC
  address of the computer already belongs to another host, for example to a
  docking station or to a pending host. See
  [[kb/troubleshooting/fog-agent-troubleshooting#A new agent waits as identity-conflict with no host|the steps]].
- `seat-removed`: an admin removed this agent's seat on the host page. A
  token does not approve it. Approve it on Pending Agents to let this key
  back in, or deny it. See
  [[management/web/fog-agent#Removing an agent seat|Removing an agent seat]].

**"denied by the server; retrying hourly".** An admin denied this key. The
agent will never be approved with that key. Stop the service, delete the
state directory, start it again, and it arrives as a new pending agent.

**`enroll: HTTP 409 with status "error"`, again and again, although the
computer is approved.** The agent started before the network was up, so it
could not ask the server which features it has. Its request then left one
out, and the server refuses it. The line `directory rejoin: could not ask the
server which features it offers` in the log, before the first 409, shows this case. Restart the
`fog-agent` service while the network is up. The agent then collects its
certificate, and you do not approve it again. Agents up to v0.1.55 have this
fault. v0.1.56 asks the server again by itself
(FOGProject/fogproject#4168).

**"server does not support agent protocol 1".** The server URL points at a
FOG 1.5 server, or at a 1.6 server whose web root does not serve the
`/agent/` routes. Check that `https://fogserver/fog/agent/v1/enroll`
answers with JSON rather than a redirect to the login page. On a server
upgraded from an older 1.6 build, re-running the installer writes the
`<Location /fog/agent/>` block the web server needs.

**A TLS error naming the certificate.** The agent trusts only the bundle
you gave it. If the web UI uses FOG's own CA, the bundle must be
`management/other/ca.cert.pem` from *this* server; if the web UI uses a
public certificate, the bundle must be that public CA. A server whose
certificate was re-minted since the agent was installed needs the new
bundle: run `fog-agent run --once --ca newbundle.pem` (Windows: re-run the
MSI with `CA=`) and the agent stores it for every later poll.

**"x509: certificate signed by unknown authority" after the web
certificate changed to a corporate or self-signed one.** The agent does
not read the Windows certificate store, so importing the CA there does not
help. Give the agent the root CA of the new certificate with `--ca` or
`CA=`, as the entry before this one describes. Export the root as Base-64
from the browser's Certification Path tab. If the error stays with the
root CA, the web server does not send its intermediate certificate.
Browsers fetch a missing intermediate, but the agent does not. Add
`SSLCertificateChainFile /path/to/intermediate.pem` under the
`SSLCertificateFile` line in FOG's Apache vhost, and reload Apache. Check
it with `openssl s_client -connect <server>:443 -showcerts`, which must
list the server certificate and the intermediate. A later FOG installer
run keeps that line.

**Setup shows "Setup could not decide which certificate to trust".** The
wizard checked the server with no CA file. The server's certificate is not
issued by the CA FOG publishes, and this PC does not trust its issuer.
That is the case for a corporate certificate on a PC that is not yet on
the domain. The wizard has no field for a CA file. Run the MSI from an
administrator command prompt with
`msiexec /i fog-agent.msi SERVER=https://<server>/fog CA="C:\path\root.cer"`.
Or put the root CA in the PC's Local Machine Trusted Root store before the
install, for example in the image. The **External root CA** tab on FOG
Configuration does not help here. It makes the server trust a root, and
the agent never sees it.

**Nothing at all in the log.** The service is not running or cannot reach
the server. `fog-agent service status` on Windows, `systemctl status
fog-agent` on Linux. Then try `fog-agent run --once` from an administrator
or root shell, which prints what the service would have logged.

**Enrollment fails, and the error starts with
`sudo: unable to resolve host <name>`.** That line is only a warning, not the
reason. The name of the FOG server itself is not in DNS or in `/etc/hosts`, so
`sudo` prints the warning before the signing helper runs. Read the line after
the warning: that is the reason. To remove the warning, add the name of the
server to its `/etc/hosts`. The server now leaves the warning out and shows
only the reason (FOGProject/fogproject#4085). If the warning is the only output,
the error still shows it.

### A new agent waits as identity-conflict with no host

An agent cannot take a MAC address that another host has. This applies from the
January 11, 2027 stable release. Before, the request moved the address to the
new pending host, or it failed with HTTP 500.

- **Some addresses are free:** FOG makes the pending host with the free
  addresses only. The other hosts keep theirs.
- **No address is free:** the request waits as `identity-conflict` with no host.
  **Approve** refuses it with `enrollment is not bound to a host`.
- **The computer is known only as a pending host, and only by a MAC address:**
  a Windows agent with the directory feature waits the same way, and a token
  does not approve it. This happens when the old FOG Client registered the
  computer, when the pending host has no matching serial number, or when
  `FOG_HOST_IDENTIFY_SMBIOS` is off. The page names the pending host. Approve
  that host first. The next request of the agent is then tied to it, and you
  approve the agent.
  After the update to that release, look at your old pending hosts once, and
  delete the ones that you do not know. Before, a network boot could change the
  serial number of a pending host.
- **The agent reports more than 64 addresses:** the request waits the same way.
  This can happen on a computer with many virtual network interfaces.
  It cannot be approved later. Remove interfaces that the computer does not need,
  deny the request, and enroll again with a new key. See
  [[kb/troubleshooting/fog-agent-troubleshooting#Starting over on one machine|Starting over on one machine]].

The error log of the web server names the addresses. To solve it:

1. Find the host that has the address. Search for the address on the **Hosts**
   page and in the list of pending hosts.
2. If it is a pending host for the same computer, approve that host. If the
   address is on the wrong host, for example from a shared dock, delete the
   address there.
3. Wait until the agent asks again, up to five minutes. The request then shows
   the host under **Host in FOG**.
4. Check that it is the right host, then approve the request. An enrollment
   token does not approve it, also when you already approved the pending host.

If FOG answers `This request names another host now. Load the page again and
check it.`, the request changed after the page was loaded.

## It was enrolled and stopped checking in

**"server no longer recognizes this certificate; enrolling again".** The
host was deleted from FOG, or a different agent key was approved for it. The
agent has done the right thing: it dropped its certificate and is pending
again as `reissue` or `rebind`. Approve it if that is what you meant.

**"server refused this certificate (…); keeping it and retrying".** A 401
that is *not* about this host's binding: the database was down, a proxy
answered instead of FOG, or the web root stopped serving the agent routes
mid-upgrade. The agent keeps its certificate because re-enrolling would cost
you an approval, and retries. Fix the server; the agent recovers on its own.
It gives up and re-enrolls only after seven days of continuous refusal.

**Last Agent Check-In is old but Last Successful Ping is recent.** The
machine is up and the agent is not talking. Same steps as "nothing at all
in the log" above.

## A capability reports a failure

Every one of these appears in **Agent Activity** with the agent's own
sentence about why.

**Software: every entry is `cannot_run`.** Chocolatey is not at
`%ProgramData%\chocolatey\bin\choco.exe`. Install it, set the Chocolatey
Install Script setting so the agent installs it, or ship it in the image.
The agent checks for the binary every poll and converges as soon as it
appears. See [[software|Software Management]].

**Software: Flatpak or Snap entries are `cannot_run`.** The tool is not
installed on the host. Install Flatpak or `snapd`. The agent checks again at
every poll and converges after that. See
[[software#Flatpak (Linux)|Flatpak]] and [[software#Snap (Linux)|Snap]].

**Software: WinGet entries are `cannot_run` with "winget is not installed".**
App Installer is not on the host, which is common on Windows Server and
LTSC editions. Install App Installer in the image. The agent checks again at
every poll. See [[software#WinGet (Windows)|WinGet]].

**Software: a WinGet entry is `cannot_run` with "this agent has no winget
backend".** The host runs fog-agent 0.1.28 or earlier. Update the agent to
0.1.29 or later.

**Software: a WinGet entry is `cannot_run` with "winget cannot use the
msstore source from the service".** The entry's Source is `msstore`. The
Microsoft Store source does not work under SYSTEM. Use the `winget` source.

**Software: Snap reports "cannot communicate with server".** The `snapd`
socket is not running. Run `sudo systemctl enable --now snapd.socket`.

**Software: a Flatpak entry on a Windows host is `cannot_run`.** The details
say "flatpak runs only on Linux". Put Windows and Linux hosts in separate
groups.

**Software: an uninstall reports success, but the program is still
installed.** This applies to Chocolatey entries. Agent Activity shows
`removed`, and the details say, for example, `putty has been successfully
uninstalled`. Many Chocolatey packages are meta packages. For example, `putty`
only installs `putty.portable` or `putty.install`, and that second package
holds the program. Before fog-agent 0.1.41, the uninstall removed only the
meta package. Update the agent to 0.1.41 or later. It also removes the
dependencies that no other installed package needs. On an older agent, add a
second entry for the real package (for example `putty.install`) with the
state Absent.

**Software: a WinGet uninstall reports success, but the program is still
installed.** Agent Activity shows `removed, exit 0, success` and `installed`
with a version, and the details end in `Successfully uninstalled`. Steam
(`Valve.Steam`) does this. WinGet runs the program's own uninstaller without
its silent switch, because the program does not register one. The uninstaller
then waits for a click that the service cannot give, and WinGet reports
success at once. From fog-agent 0.1.42, the agent checks the list again for up
to 5 minutes. If the package is still installed, it reports `timeout` with
`The uninstaller exited 0, but Valve.Steam is still installed`. To remove the
program, use a snapin that runs its uninstaller with the silent switch. For
Steam: `"C:\Program Files (x86)\Steam\uninstall.exe" /S`. Then remove the
software link from the host. Otherwise the agent runs the uninstall again on
every check. This workaround also works on an older agent.

**Software: a package stays installed after you remove it from the host.**
This is the default. A host on the Assigned level stops managing a package
when its link is removed or the entry is disabled. It does not uninstall it.
To uninstall, set the link to Uninstall, or put the host on the Exclusive
level. Exclusive removal does not apply to WinGet.

**Software: `retry` that never clears.** Another installer is holding the
Windows Installer mutex on every check. Look for a stuck `msiexec` on the
machine.

**Printers: `unsupported` against every printer.** The agent could not read
the installed printer set, so it refused to touch anything rather than
reinstall the lot. On Windows that is usually the Print Spooler service
stopped. On Linux, CUPS is not running.

**Printers: a printer will not install.** The URI or driver is wrong for
that machine. The error the spooler gave is in the `paError` column of the
**Printer Deployment** report and in Agent Activity. An empty driver against
a `socket://`, `lpd://` or `smb://` URI makes a raw queue; an empty driver
only means driverless against an `ipp://` or `ipps://` URI.

**Directory: the join succeeded and now I cannot reach the machine.** On
Windows a join moves the network profile from Private to Domain, and
firewall rules scoped to Private stop applying. RDP usually survives; ping
and SSH often do not. The agent is fine, because its traffic is outbound.
Scope your inbound rules to the Domain profile.

**Hostname: `pending ... this one runs after <time>`.** A domain rename
waits for the server's gap between join and rename attempts. The gap is
one hour, or `FOG_AGENT_JOIN_COOLDOWN` on FOG 1.6.0-RC-11 and later. This
is normal after a join, or after a second rename within the gap. Leave
it: the rename runs on the first poll after that time. To skip the wait on
FOG 1.6.0-RC-11 and later, reimage the host: a completed deploy task
clears it. See
[[management/web/fog-agent#renaming-a-machine-that-is-already-in-a-domain|Renaming a machine that is already in a domain]].

**Hostname: `failed ... this machine is in a domain ... the server sent no
rename`.** The agent will not rename a domain member alone, and the server
did not send the rename. Check these in order:

- The server is FOG 1.6.0-RC-8 or later. Earlier servers never send a
  rename to a joined host.
- The host's **Active Directory** tab has the domain, username and
  password, and the domain matches the one the machine is in.
- An agent older than 0.1.13 cannot tell you about the wait, and reports
  it as this failure. Look at the time of the last join or rename. If it
  was within the wait (one hour, or `FOG_AGENT_JOIN_COOLDOWN`), wait.

**Directory: `failed (access denied; the AD account may not rename computer
objects in this OU ...)`.** The join account may create computer objects
but not rename them. Grant it write access to `sAMAccountName`,
`dNSHostName` and `servicePrincipalName`, and the right to rename, on
computer objects in that OU.

**Directory: a Linux host joined but users cannot log on with domain
accounts.** Expected. The agent joins with `adcli`, which creates the
machine account and keytab and configures no name service. sssd or winbind
is still yours to configure.

**Directory: the OU in FOG changed and the computer object did not move.**
Server-side placement is off by default. Set `FOG_DIRECTORY_PLACEMENT_ENABLED`
and the `FOG_DIRECTORY_*` bind account, delegated to move computer objects
in the right subtree. The **Directory Membership** report shows the drift
and the last placement error.

**Directory Membership: the Join cell is blank for a host that joined after a
Deploy.** Through FOG 1.6.0 stable, the report read only the agent's own join
result. A join after a Deploy uses the rejoin protocol, which records its
result elsewhere, so the cell stayed blank. The host is joined. On an install
before the UTC storage change with a non-UTC time zone, the join wait could
also end early or late by the zone offset. Both are fixed in FOG 1.6.1
(fogproject#2125). On an earlier version,
check the host's **Active Directory** tab for the rejoin result. The
[Join column](https://docs.fogproject.org/en/latest/management/web/reports/#the-directory-membership-join-column)
table lists every value.

**Directory: the log repeats "directory rejoin: blocked
(directory_observation_required)" and the PC never joins.** One such line
after a check-in is normal: the server asks for a fresh observation, and the
agent sends it at the next poll. When the line repeats, the PC cannot find a
domain controller for the **Domain Name** on the host's **Active Directory**
tab, so it never sends the observation. The usual cause is a stale copy.
FOG copies **FOG Configuration → FOG Settings → Active Directory Defaults**
into a host only when the host is created. A later change to the defaults
does not change existing hosts. From fog-agent 0.1.50, the log line and the
host's Agent Activity say `could not find a domain controller for
<domain>, the Domain Name on the host's Active Directory tab in FOG`. An
earlier agent logs only `directory observation: directory controller
discovery failed`. To fix it, correct the **Domain Name** on the host's
**Active Directory** tab. Check **Domain Username**, **Domain Password** and
**Organizational Unit** at the same time, because they are copies too.
The PC joins at its next poll. If the
**Domain Name** is right, check that the PC's DNS server can resolve the
domain.

**Directory: "rejoin: blocked (directory_observation_unknown)" and the
workgroup PC never joins.** The host's **Active Directory** tab can also show
"Current directory observation does not match this host". That line is normal
for a PC that has not joined yet. The server joins a workgroup PC only when it
knows the PC is in a workgroup. The agent sends that report only when its
membership changes. FOG 1.6.0.158 and earlier read the report only from the
poll that carried it. A server upgraded from 1.6.0 or 1.6.0.14 never got the
report again, so every workgroup PC stayed blocked. Fixed in FOG 1.6.1
(fogproject#2142): the server reads the report it stored. On an earlier
version, run this in the `fog`
database. It sets the workgroup flag on every host that the server has stored
as an unjoined workgroup PC:

```sql
UPDATE hostDirectory
SET hdRejoinState = JSON_MERGE_PATCH(hdRejoinState, '{"workgroup":true}')
WHERE hdJoined = 0 AND hdKind = 'workgroup' AND hdRejoinState IS NOT NULL;
```

The PC joins at its next agent poll. A PC that is already in a domain is not
affected, because the join also requires that the PC reports no domain. If a
PC deployed later shows the same line, run the statement again.

**Directory: "rejoin: blocked (directory_observation_unknown)" on a FOG 1.6.1
server, and the workgroup statement above does not help.** FOG 1.6.1 uses
this one reason for five different causes. Later servers name the cause, and
agents that know the new reasons add what to check. See the reason table in
[[management/web/ad-rejoin-placement#Troubleshooting|AD Rejoin and OU Placement]].
On 1.6.1, check these on one affected PC:

- Is the deployed image joined to a domain? An image captured in the domain
  and renamed by the Deploy has no computer account for the new name. The
  secure channel check then gives no answer, and the host stays blocked.
  Capture the image out of the domain.
- Does the host's **Domain Name** in FOG match the domain the PC is in?
- Can the PC reach the domain controller on TCP port 445?

**Directory: a re-imaged workgroup PC stays blocked with
"rejoin: blocked (directory_observation_unknown)" or
"rejoin: blocked (directory_membership_unknown)".** In **Reports**, then
**Directory Membership**, the host's **Observed domain** still shows a
domain, and **Reported** is older than the Deploy. The PC was in the domain
before the Deploy. The agent sends a fact only when it differs from the copy
it saved of the last one it sent. That copy is on the disk, so an image can
bring back an older copy that matches the new disk. The agent then sends
nothing, and FOG keeps the old "joined" record. FOG 1.6.1 and earlier ask
again only for a fact they never stored. Fixed in FOG 1.7.0
(FOGProject/fogproject#2403): after a completed Deploy, the server asks the
agent for every fact again. On an earlier version, run this in the `fog` database for each affected host.
Replace `PC-NAME` with the host's name in FOG:

```sql
DELETE FROM hostFactState
WHERE hfsHostID = (SELECT hostID FROM hosts WHERE hostName = 'PC-NAME');
```

This deletes only FOG's record of which facts it has. At its next poll, the
agent sends all its facts again, and the PC joins at the poll after that.
For a lab whose host names start with `LAB1-`, use this:

```sql
DELETE FROM hostFactState
WHERE hfsHostID IN (SELECT hostID FROM hosts WHERE hostName LIKE 'LAB1-%');
```

**Directory: the log says "directory rejoin: the saved host ID differs from the
one this certificate belongs to; off until the agent restarts", then "directory
result: result: HTTP 404 with status "error": not this host's membership".**
The host ID in the agent's `config.json` is not the host that its certificate
belongs to. This happens when a script or a restore puts back only some of the
files in the state directory. Up to v0.1.56, a restart does not correct it, and
domain join results do not reach FOG. Later versions take the host ID that the
server confirms. On an earlier version, reset the agent as
[[#Starting over on one machine|Starting over on one machine]] describes. Do
not copy or edit single files in the state directory.

**Directory: the "Confirm that this account is assigned to this host"
checkbox does nothing.** Through FOG 1.6.1, the tab saved the confirmation
but never showed it, and the checkbox always shows clear. The confirmation
was saved. Later servers show the account under **Confirmed account**. They
also rebind after a Deploy task with no confirmation, so a re-imaged lab
needs no click for each host. If the host is also blocked with a
`directory_*` reason, fix that first. The confirmation is not read until
that block clears.

**Directory: `failed: the computer object exists and domain policy blocks
this account from reusing it (NERR_AccountReuseBlockedByPolicy)`.** An
account with the host's name exists in AD. Since Microsoft KB5020276,
Windows lets a join reuse an existing account only when the join account
created it, is a domain admin, or is listed in the Group Policy setting
**Domain controller: Allow computer account re-use during domain join**.
List FOG's join account in that setting, or delete the old computer account
and let FOG create a new one. Do not make the join account a domain admin:
that turns the check off, so a wrong host name can take over another
computer's account.

**Directory: `failed: The system cannot find the file specified. (native
0x00000002)`, or Native status `0x00000002` on the Active Directory tab.**
During a join, Windows could not find the OU that FOG asked it to create
the computer in. The OU does not exist, it is not a full distinguished
name, or its `DC=` parts spell a different domain from the domain name on
the tab. For example, the OU `CN=Computers,DC=corp,DC=example,DC=com`
works only with the domain name `corp.example.com`. On the host's **Active
Directory** tab, fix the OU or the domain name, or clear the OU to use the
default Computers container. From fog-agent 0.1.46, the log says `the OU
was not found in the domain being joined (ERROR_FILE_NOT_FOUND)`. Then
release the failed attempt as the next entry describes.

**Directory: after a failed join, the log repeats "directory rejoin: blocked
(directory_local_operation_requires_review)", even after you fixed the cause
in AD.** The host's **Active Directory** tab shows the failed attempt. The
agent keeps its own record of the failed join on the machine, in
`directory-rejoin-attempt.json` in the agent's state folder. The record
stops the agent from repeating a change that may have touched the
directory. From fog-agent 0.1.43, Agent Activity also shows `directory
failed ... rename and domain join held:` with this reason after two
check-ins. Up to fog-agent 0.1.44, nothing on the server could release it,
so only a new Deploy freed the machine. Fixed in fog-agent 0.1.45 with FOG
1.7.2 and later (forum topic 18363). Fix the cause first, for example the
`NERR_AccountReuseBlockedByPolicy` entry above. Then, on the host's
**Active Directory** tab, select **Clear directory operation review** and
save. At its next check-in the agent keeps the failed record as history and
joins again. Do not clear or edit the host's directory rows in the database
instead: the server then has no record of your clear, and the agent stays
blocked. On an older agent or server, deploy the host again.

A workgroup machine that FOG joins with no Deploy behind it was also refused
up to fog-agent 0.1.44, with "directory rejoin plan invalid: invalid task
join plan" in the log. That includes the join after **Clear directory
operation review**. Update the agent to 0.1.45 or later.

**Directory: the machine is never renamed or joined, and the log repeats
"directory rejoin: directory rejoin domain mismatch".** The agent refused
the server's directory plan, because the plan does not fit the domain the
machine is in. For example, the server planned a rename in a domain, and the
machine is in a workgroup. While the agent refuses the plan, it holds the
rename and the domain join. So neither one runs. From fog-agent 0.1.43, the
log line names the planned operation, the planned domain, and where the
machine is. Agent Activity shows `directory failed ... rename and domain join
held:` with the same reason after two check-ins with the same hold. Before
0.1.43, only the machine's log shows the hold. Check the domain on the
host's **Active Directory** tab in FOG against the machine's real domain.

**Snapin: a large snapin never runs, and the log shows "fetch: context
deadline exceeded (Client.Timeout or context cancellation while reading
body); will retry next poll".** Up to agent v0.1.35, the agent gave a whole
snapin download 30 seconds. A large file, such as a Microsoft Office
installer, takes longer than that, so the download stopped part of the way
and started again at every poll. Small snapins were not affected. Agent
v0.1.36 and later have no limit on the total download time. They stop a
download only when the server sends no data for two minutes. On an older
agent, make the snapin file smaller, for example an installer that
downloads its own payload, or update the agent.

**A snapin that reboots in the middle of an install is not run again after
the reboot.** The snapin task is closed and the install stays half done. The
installer exits with its own "reboot needed" code, for example 11641, 13010
or -125071. That code is not in the snapin's **Return Codes** table, so FOG
treats it as `failed` and closes the task. On FOG 1.5, the legacy client
often did not report the result before the shutdown. To fix it, map the code
to `reboot_rerun` in the **Return Codes** table, for example
`11641=reboot_rerun`. This needs a FOG 1.6 server with schema 492 or later,
and fog-agent 0.1.38 or later. The agent then reboots the computer and runs
the snapin again, up to the snapin's **Max reboot re-runs** limit (default 5).
See
[[management/web/snapins#Installers that reboot mid-install|Installers that reboot mid-install]].
On older versions, stop the installer from rebooting by itself. Return 3010
from the script, so that FOG does the reboot. Or split the install into one
snapin for each stage.

**Snapin or update: "payload: the FOG server at ... sent no data for 2m0s".**
Agent v0.1.36 and later show this line when a download starts and then the
server stops sending. Check the network between the machine and the server,
and the load on the server. The agent tries again at its next poll.

**Task reboot: "the firmware lists no network boot entry to arm".** The
machine's UEFI has a boot manager with no network boot option, usually
because PXE or network boot is disabled in firmware setup. The agent refuses
to reboot for the task, because the reboot would land on the local disk and
achieve nothing. Enable network boot in the firmware. The task stays queued
and runs at the next poll after you do. VirtualBox guests behave this way by
design and cannot be netbooted from an agent-armed entry.

Lenovo ThinkPads showed this line up to agent v0.1.31 even with network boot
enabled. Their firmware has one generic `PXE BOOT` entry, and those agent
versions did not recognize it. Agent v0.1.32 and later arm it. On an older
agent, update the agent. As a one-time workaround, set the next boot from an
elevated prompt in Windows, then restart:
`bcdedit /set {fwbootmgr} bootsequence {<id of the PXE BOOT entry>}`.
`bcdedit /enum firmware` lists the entry and its id.

**"update: deferred, a reboot is pending" on every poll, next to the line
above.** Up to agent v0.1.32, the agent deferred its self-update while a
task reboot was pending, even a task reboot it refused to do. So a host
with a stuck task never updated. Agent v0.1.33 and later update anyway. On
an older agent, cancel the queued task. The agent updates at its next poll.
Then queue the task again.

The same line also showed up to agent v0.1.33 when a reboot was waiting for
a signed-in user to leave, for example after a software install. A PC where
someone stayed signed in got no agent updates. Agent v0.1.34 and later
update while the reboot waits. On an older agent, sign the user out or
restart the PC once. The agent updates at its next poll.

**The machine reboots for a task, comes back to Windows, and the task is
still queued.** A BIOS machine, or a UEFI machine where arming succeeded
but the firmware ignored `BootNext`. The agent does not reboot a second
time for the same task in the same boot. Set the firmware boot order to
network first, as the legacy client always required.

On an IPv6-only network, agents up to v0.1.34 also did this. They always
armed the IPv4 network boot entry, which finds no DHCPv4 server there.
Agent v0.1.35 and later arm the IPv6 entry when the machine has no usable
IPv4 address. On an older agent, turn off the UEFI IPv4 network stack in
firmware setup, so that only the IPv6 entry remains.

**Auto log out never fires on a Linux desktop.** The desktop environment
is not telling logind it is idle, so the agent cannot know and does
nothing, which is the safe direction. Check `loginctl show-session <id> -p
IdleHint`.

**A user was logged off with no warning.** `FOG_CLIENT_AUTOLOGOFF_WARN` is
0, or the session is a graphical Linux session, which the agent cannot warn.

## Installed Software shows only one OS on a dual-boot host

**Symptom.** On a host with two agent seats (a dual-boot machine), the
**Installed Software** tab lists the programs of one OS only. The list
switches to the other OS after that OS checks in. The host's history shows
an entry like this at each switch:

`agent reported 565 installed programs: 565 added, 17 removed`

**Cause.** A server before database schema 469 keeps one installed-software
list per host. Each OS reports its complete list, so each report closed the
programs of the other OS.

**Fixed in.** Database schema 469 on the FOG 1.6 Patches channel. The list
is now kept per OS, and the tab and the Installed Software report show an
**OS** column. After the update, each OS sends its list again at its next
check-in. See
[[management/web/fog-agent#Dual-boot hosts: one agent per OS|Dual-boot hosts]].

**Workaround on an older server.** None that keeps both lists. Read the
list right after the OS you care about checks in.

**Not a dual-boot machine?** If the host should have one OS, check
**General → Agent Seats**. A second seat means another machine with the
same firmware identity enrolled as a new OS, for example a cloned virtual
machine that kept the original's system UUID. Give the clone a new system
UUID, then remove its seat with **Remove** on that line. See
[[management/web/fog-agent#Removing an agent seat|Removing an agent seat]].

## Host name in FOG does not change after Intune renames the machine

**Symptom.** Intune, Entra or Autopilot gives the machine a new name, for
example after a re-image. The agent still binds to the same host by MAC
address, and the host in FOG keeps its old name. Sometimes the machine goes
back to the old name.

**Cause.** FOG owns the name by default. The agent does not report the
machine's name to the host record. If **Hostname Changer** is on for the host,
the agent renames the machine back to the FOG name.

**Fix.** Turn on `FOG_AGENT_NAME_FROM_CLIENT` under **FOG Configuration → FOG
Settings → FOG Agent**. FOG then takes the name the agent reports. This needs
a FOG server with the setting (FOG 1.7.1 and later), and fog-agent 0.1.44 or
later. On Windows, FOG takes the new name at the first
check-in after the machine reboots. FOG renames only when **Hostname Changer**
and **AD join** are off for the host. See
[[management/web/fog-agent#Let the machine own its name|Let the machine own its name]].

**A name FOG refused.** The host keeps its old name. The audit log has one
`agent.rename` entry with the reason. FOG takes only a name of letters, digits
and inner hyphens, at most 15 characters, that no other host has. A name with
an underscore, for example `LAB_PC1`, is refused. AD join on for the host is
also a reason.

**Workaround on an older version.** Turn **Hostname Changer** off for these
hosts, so the agent stops renaming the machine back. Rename the host in FOG by
hand.

## A scheduled shutdown or restart does not happen

The symptom: Power Management has a scheduled shutdown for the host. The
computer stays on that night, and shuts down on other nights.

The cause: the agent was installing software or running snapins when the
scheduled time came. Versions up to v0.1.54 skip a schedule that comes due
during that work
([fog-agent#107](https://github.com/FOGProject/fog-agent/issues/107)).

The fix: update the agent to a version after v0.1.54. The schedule then runs
when the work ends, at most two hours late. After two hours it is skipped, so
a laptop that slept during the work does not shut down the next morning.

**Workaround on an older version.** Add a second shutdown schedule one or two
hours after the first.

## Two agents on one machine

If the legacy FOG client and the agent are both installed, whichever polls
first consumes an on-demand shutdown or a queued snapin and the other never
sees it, and both report to the same host record. The MSI removes the
legacy client; a hand install does not. Uninstall "FOG Service" from Apps &
Features on Windows, or stop and remove the legacy service on Linux.

## Starting over on one machine

You do not need this after a normal Deploy. The agent finds out that it is on
another machine, and enrolls again by itself.

On Windows, with agent v0.1.19 or later, run this in an administrator
PowerShell:

```powershell
Stop-Service fog-agent
& "$env:ProgramFiles\FOG\fog-agent.exe" enroll --reset-identity --once
Start-Service fog-agent
```

The agent makes a new key and enrolls again. It keeps the server address and
the CA it trusts (`ca.pem`). FOG approves the new key with no click after a
recent Deploy from this server. Otherwise, approve it under **Hosts → Pending
Agents**.

The reset keeps the record of an unfinished domain operation,
`directory-rejoin-attempt.json` in the state directory. If that file came with
an image, it holds the rename and the domain join. Delete it while the service
is stopped.

To remove everything on Windows, stop the service and delete the state directory
`%ProgramFiles%\FOG\agent`. Delete `%ProgramData%\FOG\agent` too if it is
there. The server address was in that directory, so run the MSI again with
`SERVER`. On Linux, stop the service, delete `/var/lib/fog-agent`, run
`fog-agent enroll` again with `--server`, and start the service. The agent
generates a new key and arrives on Pending Agents as a new request for
the same host, with reason `rebind`, because the host still has the old key
bound. Approving it replaces the binding. After a recent Deploy from this
server, FOG approves it with no click.
