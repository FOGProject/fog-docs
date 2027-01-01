---
title: Install the FOG Agent
aliases:
    - Install the FOG Agent
    - Install FOG Agent
    - fog-agent
description: Install and enroll the FOG Agent, the management agent that replaces the legacy FOG client on FOG 1.6 servers
context_id: install-fog-agent
tags:
    - 1_6-changes
    - install
    - client
    - agent
    - fog-agent
    - silent-install
    - setup
---

# Install the FOG Agent

>[!info] FOG 1.6 and later
>The FOG Agent talks to the `/agent/v1` routes that exist only on a FOG 1.6
>server. Against a 1.5 server it logs "server does not support agent
>protocol 1" and retries hourly, doing nothing else. For 1.5, install the
>legacy client instead: [[install-fog-client|Install the FOG client]].

The FOG Agent (`fog-agent`) is the program that runs on the machines you
manage. It replaces the legacy FOG client. Where the old client polled for
jobs and ran them, the agent holds the state your FOG server describes for
the host and keeps the machine in it: the hostname, directory membership,
printers, software, power schedule, and auto log out. It also reports what
the machine actually is, so hardware inventory, installed software, logon
sessions, and Secure Boot posture on the host page come from the agent
rather than from the last imaging task.

This page gets the agent onto a machine and enrolled. What it does once it
is running, and how you steer it from the web UI, is on
[[fog-agent|The FOG Agent]].

## Before you start

- **A FOG 1.6 server reachable over HTTPS.** The agent never speaks plain
  HTTP. The server URL is the same one the web UI uses, plus `/fog`, for
  example `https://fog.example.org/fog`.
- **The CA certificate the agent should trust.** The agent trusts only the
  certificate bundle you hand it at install, never the operating system's
  trust store. For a server using FOG's own certificate authority, that file
  is published at `https://fog.example.org/fog/management/other/ca.cert.pem`.
  If your web UI uses a public certificate, for example from Let's Encrypt,
  give the agent that CA's PEM instead.
- **A way to approve the enrollment.** Either an enrollment token from
  **Host Management → Agent Enrollment Tokens**, or a person who will approve
  the host on **Host Management → Pending Agents** after install. See
  [Enrollment and approval](#enrollment-and-approval).
- **Supported platforms.** Windows 10 and later on x64 and arm64 is the
  supported install and the only one with a packaged installer. Linux on
  x64, arm64 and armv7 runs the same agent from a service unit you provide.
  macOS binaries are built but the agent is not yet supported there.

>[!warning] The legacy FOG client must not run beside the agent
>Both talk to the same host record. When both are installed, whichever asks
>first consumes an on-demand shutdown or a queued task and the other never
>sees it. The Windows installer removes the legacy client for you. On
>Linux, uninstall it yourself before enrolling the agent.

## Download

Releases are published on GitHub at
<https://github.com/FOGProject/fog-agent/releases>. Each release carries:

| File | Use |
|---|---|
| `fog-agent-<version>-x64.msi` | Windows installer, 64-bit. The supported way to install on Windows |
| `fog-agent-windows-amd64.exe`, `fog-agent-windows-arm64.exe`, `fog-agent-windows-386.exe` | Bare Windows binaries, for a hand install |
| `fog-agent-linux-amd64`, `fog-agent-linux-arm64`, `fog-agent-linux-arm` | Linux binaries |
| `fog-agent-darwin-amd64`, `fog-agent-darwin-arm64` | macOS binaries, unsupported for now |
| `SHA256SUMS` | Checksums for everything above |

>[!warning] Releases are not yet code-signed
>The project has applied for a code-signing certificate but does not hold
>one yet. Until it does, Windows shows a SmartScreen warning on install and
>Defender may quarantine the binary. The release notes on GitHub say
>whether a given release is signed. Verify the download against
>`SHA256SUMS` before deploying it.

Unlike the legacy client, the agent is not served from your FOG server. One
release serves every FOG server, and the agent works against a server that
is behind it: features the server does not offer simply stay idle.

## Windows

The agent runs as a Windows service named `fog-agent`, display name
**FOG Agent**, under the SYSTEM account.

### The MSI

The MSI takes its settings as properties, so it works from a command line,
a Group Policy software installation, or any deployment tool:

```
msiexec /i fog-agent-1.2.3-x64.msi /qn SERVER=https://fog.example.org/fog CA=C:\path\ca.cert.pem TOKEN=... /l*v C:\fog-agent-install.log
```

>[!warning] No `.\` before the file name
>Give `msiexec` the bare file name or the full path. PowerShell tab
>completion adds `.\`, and with it `msiexec` exits `1619` and installs
>nothing. With `/qn` it shows no message. See
>[[fog-agent-troubleshooting#the-silent-install-returns-at-once-and-installs-nothing|the silent install returns at once and installs nothing]].

| Property | Meaning |
|---|---|
| `SERVER` | Base URL of the FOG server, the web UI's address plus `/fog` |
| `CA` | Path to the PEM bundle to trust: the FOG CA (`management/other/ca.cert.pem` on the server) or the public CA the web UI uses |
| `TOKEN` | An enrollment token. Optional. Without one the host waits on **Pending Agents** until someone approves it |
| `PROFILESPKIS` | Optional comma-separated list of verified Web certificate SPKIs for [credential profiles](#provision-credential-profiles-during-installation) |
| `WEBADDRESS`, `WEBROOT` | The legacy client's property names, honored when `SERVER` is absent. `SERVER` becomes `https://WEBADDRESS` + `WEBROOT`, so deployment scripts written for the old client keep working |

The installer, in order:

1. Removes the legacy FOG client ("FOG Service", fog-client 0.x) if it is
   installed.
2. Puts `fog-agent.exe` in `%ProgramFiles%\FOG`.
3. Runs `fog-agent setup` as SYSTEM. This writes the server URL and CA
   bundle into the state directory `%ProgramFiles%\FOG\agent`, which only
   SYSTEM and Administrators can open, and makes the first enrollment
   request.
4. Registers the service for automatic start and starts it.

A server that does not answer at install time is not an install failure.
The token is kept and the service keeps trying, so the MSI can go onto
machines that are off the network at that moment. A bad CA path or an
unwritable state directory does fail the install, and the reason is in the
`msiexec` log.

Running a newer MSI over an older one replaces the binary in place and
leaves the state directory alone. The host keeps its key and certificate
and does not re-enroll, and the properties are optional on an upgrade.
If the upgrade fails, Windows Installer puts the old version back. Before
v0.1.52 a failed upgrade could leave the machine with no agent.

Uninstalling through Apps & Features, or with `msiexec /x`, removes the
service and the binary. It deliberately leaves the state directory, so a
reinstall picks up the same identity without another approval. Delete
`%ProgramFiles%\FOG\agent` by hand if you want the machine to enroll fresh.

#### The state directory moved in v0.1.52

Up to v0.1.51 the state directory was `%ProgramData%\FOG\agent`, and the
log was beside it. The first start of v0.1.52 or later copies the state to
`%ProgramFiles%\FOG\agent`. The host keeps its identity, and you do nothing.
The old directory is deleted at the first check-in that is 15 minutes or
more after the copy. The old log stays where it is.

- The agent does not use an old directory that an account other than SYSTEM
  or Administrators owns or can change. See [[fog-agent-troubleshooting#the-agent-does-not-start-after-the-update-to-v0152|The agent does not start after the update to v0.1.52]].
- The server cannot set a Windows host back to a version before v0.1.52.
- Snapins run from `C:\Windows\FOGAgentCache`. `[FOG_SNAPIN_PATH]` points
  there, and the path has no space in it.
- A script or a monitoring tool that reads the old log path needs the new
  one.

### Hand install

From an administrator prompt:

```
fog-agent.exe service install --server https://fog.example.org/fog --ca ca.cert.pem [--token T]
```

This does what the MSI does using the binary itself: the `setup` step, a
copy to `%ProgramFiles%\FOG\fog-agent.exe`, the service registration with
restart on failure (10 seconds, 1 minute, then 5 minutes), an Application
event log source, and start. It does not remove the legacy client.

`fog-agent service status`, `service stop`, `service start` and
`service uninstall` manage the service afterward.

### Where things are on Windows

| What | Where |
|---|---|
| Binary | `%ProgramFiles%\FOG\fog-agent.exe` |
| State: key, certificate, server URL, CA bundle | `%ProgramFiles%\FOG\agent`, readable by SYSTEM and Administrators only. Up to v0.1.51: `%ProgramData%\FOG\agent` |
| Log | `C:\Program Files\FOG\fog-agent.log` (up to v0.1.51: `C:\ProgramData\FOG\fog-agent.log`), rolled to `fog-agent.log.1` past 1 MB. Readable by any user, and it never contains a key, certificate or token, so it is safe to post on the forums |
| Event log | Application log, source `fog-agent`: start, stop and fatal errors |
| Installer log | Wherever you pointed `/l*v` |

## Linux

There is no Linux package yet. The agent is a single static binary and runs
from a systemd unit you write. Everything runs as root: the agent changes
the hostname, joins directories, and manages CUPS.

1. Put the binary somewhere on the root path and make it executable:

   ```bash
   sudo install -m 0755 fog-agent-linux-amd64 /usr/local/bin/fog-agent
   ```

2. Enroll once. This creates the state directory `/var/lib/fog-agent`,
   generates the key, remembers the server and CA, and waits for the
   certificate to be issued:

   ```bash
   sudo fog-agent enroll --server https://fog.example.org/fog --ca ca.cert.pem --token T
   ```

   Without a token the command waits until someone approves the host on
   **Pending Agents**. Add `--once` to send one request and exit instead.

3. Create a unit. The agent writes its log to standard error, which the
   journal captures:

   ```ini
   [Unit]
   Description=FOG Agent
   After=network-online.target
   Wants=network-online.target

   [Service]
   ExecStart=/usr/local/bin/fog-agent run
   Restart=on-failure
   RestartSec=10

   [Install]
   WantedBy=multi-user.target
   ```

   Save it as `/etc/systemd/system/fog-agent.service`, then:

   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable --now fog-agent
   journalctl -u fog-agent -f
   ```

`fog-agent run` enrolls first if step 2 was skipped, using `--server`,
`--ca` and `--token` if you put them on the `ExecStart` line, so the
separate enroll step is a convenience for watching the approval happen.

## macOS

Binaries are built for both Intel and Apple Silicon and the agent will
enroll and poll from `/Library/Application Support/fog-agent`, but no
capability has been proven on macOS and there is no launchd integration
or package. Treat it as unsupported for now.

## Enrollment and approval

The agent identifies the machine by its firmware identity, the SMBIOS
system UUID, serial numbers and asset tag, plus its MAC addresses, the same
values FOG records at PXE boot. It authenticates with a private key it
generates on the machine and never sends. Enrollment is the agent asking
the server to issue a certificate for that key, and the server deciding
which host record the key belongs to.

Approval is automatic in exactly two cases:

- **A valid enrollment token.** Mint one at **Host Management → Agent
  Enrollment Tokens**. A token is shown once, has a required expiry, and
  allows a fixed number of uses or unlimited uses until it expires. Revoke
  it there at any time. A token also registers a machine FOG has never seen,
  so it is how you enroll a host that was not imaged by FOG.
- **A deploy FOG just finished.** If this server completed a deploy task to
  the matched host within `FOG_AGENT_ENROLL_DEPLOY_WINDOW` hours (default 24,
  under FOG Configuration → FOG Settings → General Settings), the agent is
  enrolled without a click. The deploy was the approval. Set it to 0 to turn
  this off.

Everything else waits on **Host Management → Pending Agents**, where the
reason is shown:

| Reason | What it means |
|---|---|
| `unknown-host` | Nothing matched. A pending host record was created, so approving also registers the machine |
| `known-host-no-agent` | The host exists and has never had an agent |
| `new-seat` | Shown as "New OS on a host that already has an agent". The host has an agent on a different OS, as on a dual-boot machine. Approving adds an agent for this OS and keeps the other. See [[management/web/fog-agent#Dual-boot hosts: one agent per OS\|Dual-boot hosts]] |
| `rebind` | The host already has a different key bound to it for this same OS. Either it was reimaged without a deploy FOG knows about, or something is claiming an enrolled machine's identity. Look before approving |
| `identity-conflict` | The firmware identity matches more than one host, or every MAC address belongs to another host. Fix the host records first. See [[kb/troubleshooting/fog-agent-troubleshooting#A new agent waits as identity-conflict with no host\|the steps]] |
| `seat-removed` | Shown as "Agent seat removed by an admin". An admin removed this key's seat on the host page. A token or a recent deploy never approves it: only an admin's Approve lets that key back in. See [[management/web/fog-agent#Removing an agent seat\|Removing an agent seat]] |
| `reissue` | The same key, asking again after its certificate was lost. The agent kept its key but not its certificate |
| `no-mac` | The request carried no usable MAC address |

Approving issues the certificate, which the agent collects on its next
attempt, every five minutes while pending. Denying pins the key as refused.
A denied agent keeps asking hourly and keeps being refused until it is
enrolled with a new key, which means deleting its state directory. In FOG 1.10
and later, you can also [[#Allow a denied agent again|allow it again]].

Once enrolled, every request is mutual TLS and the certificate maps to the
host record. Renames, address changes and DHCP moves do not touch it. The
certificate lasts one year and the agent renews it over its existing
session inside the last 120 days. If the host is deleted from FOG, or a
different key is approved for the same OS of that host, the old certificate
stops working at once and the agent goes back to pending.

### Allow a denied agent again

>[!info] Applies to FOG 1.10 and later

An agent that someone denied by mistake does not need a new key:

1. Open **Host Management → Pending Agents** and select the **Denied** tab.
2. Select one or more requests.
3. Click **Allow Again**, and confirm.
4. Open the **Pending** tab, select the same requests, and approve them.

**Allow Again** only moves the request back to **Pending**. It issues no
certificate. Someone must still click **Approve**: an enrollment token, a recent
deploy or another FOG server never approves such a request.

- The agent keeps its key and its host. You do nothing on the computer.
- A denied agent asks once an hour. So it can take up to an hour until it
  collects its certificate after the approval.
- The audit log records who allowed the request again.
- You need the same permission as for **Approve** and **Deny**.
- When another person changed the request in the meantime, FOG changes nothing and
  asks you to load the page again.

A program can do the same with the API, see
[[kb/integrations/api-v1#Agent requests|version 1]] or
[[kb/integrations/api-v2#Webhooks, boot PINs and agents|version 2]].

## Several FOG servers on one name

>[!info] fog-agent 0.1.51 and later
>Credential profiles are off by default. An agent without them works as
>described above, with one server.

Some sites run independent FOG servers behind one HTTPS name, for example
one server for each building, with DNS that sends each client to its local
server. Each server issues its own agent certificates. Without credential
profiles, the agent keeps one certificate. A DNS move to the other server
makes that certificate useless there.

With credential profiles, the agent keeps one profile for each server. The
agent identifies a server by the SHA-256 hash of the public key (SPKI) of
its verified web certificate. Each profile holds its own certificate, host
id and state. A DNS move selects the profile of the server that answers.
The agent never sends a certificate to a server that has no approved profile.

All the servers must use the same HTTPS name, and their web certificates
must pass the agent's normal CA and hostname check.

### Get each server's SPKI

On each FOG server, open **FOG Configuration → Certificates → Web server
certificate** and copy **Web certificate SPKI (SHA-256)**. See
[[management/web/certificates#Web server certificate|The Certificates Page]].
The installer also prints this value when it finishes.

On the machine, while the DNS name reaches one server, run:

```
fog-agent profiles probe
```

It prints the SPKI of the server that answers now. Compare it with the value
you copied from that server. Do not approve a value that you did not compare.

### Provision credential profiles during installation

Use the **Web certificate SPKI (SHA-256)** from each server's Certificates
page. Verify each value through a trusted channel before adding it. All
servers must use the same HTTPS hostname, and each server must have a
distinct Web certificate key. Each pin is 64 lowercase hexadecimal
characters.

For an unattended Windows install, pass the comma-separated list through
the MSI's optional **PROFILESPKIS** property. Run from an administrator
prompt or use your managed deployment tool. The example uses synthetic pins.

~~~powershell
$pins = (('a' * 64), ('b' * 64)) -join ','
msiexec /i C:\Packages\fog-agent-1.2.3-x64.msi /qn SERVER=https://fog.example.org/fog "PROFILESPKIS=$pins" /l*v C:\fog-agent-install.log
~~~

Supply **CA** or **CAFINGERPRINT** when the HTTPS certificates need a
configured trust anchor. The agent still checks the certificate chain and
hostname. Setup checks the entire list before saving approvals and reports
the resulting set. Duplicate values are accepted once. Leave **TOKEN**
empty. Each server applies its own enrollment policy. If the machine was
already waiting for approval, it submits a new request with a profile key
and clears the token from the earlier request.

On Linux or macOS, stop the agent's service unit before running setup.
Set the shell variable **pins** to the verified comma-separated list. Use
**--ca** or **--ca-fingerprint** if the HTTPS trust setup requires it. See
[macOS](#macos) for platform support.

~~~bash
sudo fog-agent setup --server https://fog.example.org/fog --profile-spkis "$pins"
~~~

### Add approvals after installation

A newer MSI can add approvals during an upgrade with **PROFILESPKIS**.
Omitting the property preserves existing approvals and credentials.
Repairs and repeat installations of the same MSI cannot add approvals.
[Windows Installer discards command-line properties in its repair mode](https://learn.microsoft.com/en-us/windows/win32/msi/command-line-options).
On an installed Windows agent, use an elevated PowerShell prompt with
the verified additional pins in **$pins**.

~~~powershell
Stop-Service fog-agent
& "$env:ProgramFiles\FOG\fog-agent.exe" setup --profile-spkis $pins
if ($LASTEXITCODE -ne 0) { throw 'FOG Agent setup failed.' }
Start-Service fog-agent
~~~

If the agent already has a single-server enrollment, first bind its current
credential using the verified migration procedure below. Then add the other
approvals. If the installed version lacks the **profiles** command, upgrade
without **PROFILESPKIS** before migrating.

### First setup, with no enrollment yet

1. Install the agent, but do not start the service yet. On Windows, stop it
   with `fog-agent service stop`.
2. Turn on profiles and save the server name and CA:

   ```
   fog-agent profiles enable --server https://fog.example.com/fog --ca ca.pem
   ```

3. While the name reaches server A, approve it:

   ```
   fog-agent profiles allow --spki <SPKI of server A>
   ```

4. Do step 3 again for each other server, while the name reaches that server.
5. Start the service.

The agent enrolls separately with each server it reaches. Profile mode never
sends an enrollment token, so the request waits on **Host Management →
Pending Agents** of that server. An admin of that server approves it, or a
deploy that server just finished approves it, as described above.

### An agent that is already enrolled

The existing certificate becomes the profile of the server that issued it.
The agent does not enroll again.

1. Stop the service. `profiles enable` refuses while the service runs.
2. While the name reaches the server that issued the certificate, run
   `fog-agent profiles probe` and compare the value with that server.
3. Bind the existing enrollment to that server:

   ```
   fog-agent profiles enable --spki <SPKI of that server>
   ```

4. Start the service.
5. Add the other servers with `fog-agent profiles allow --spki <SPKI>`, while
   the name reaches each one.

`profiles enable` also refuses while a self-update is in its probation time.
Wait until the update completes, then run it again.

The running service reads a new approval at its next selection attempt. To
use the new approval at once, restart the service.

### When a server changes its web key

A server with a new web key has a new SPKI. The agent has no profile for it,
so the agent sends no certificate there and polls nothing. It logs
`server SPKI has no approved credential profile` with the new value and
waits. Compare the new value with the server, then run `fog-agent profiles
allow --spki <new SPKI>`. A renewed certificate that keeps the same key keeps
the same SPKI and needs nothing.

### When a server removes the agent

When one server refuses the certificate, for example after an admin removes
the agent seat or deletes the host, the agent drops the certificate of that
profile only. It asks that server to enroll again with the same key, and the
request waits for an admin there. The other profiles keep working. See the
`seat-removed` reason above.

## Check that it worked

On the machine:

```
fog-agent status
```

prints the state directory, the server URL, whether a key exists, whether
the machine is enrolled, and the host id it enrolled as. `fog-agent
identity` prints the firmware identity the server matched on, which is the
thing to compare against the host's record when a match goes wrong.

On the server, the host's page shows **Last Agent Check-In** on the General
tab, and the **Agent Activity** tab under History Items lists what the agent
has done.

## Upgrading

An enrolled agent can update itself once you choose an update mode on the
server — see [[management/web/agent-self-update|Agent Self-Update]]. That is
the normal way to move a fleet, and it is off until you choose Pinned or
Latest, so nothing starts moving on its own.

By hand, which is how you get to a version that can self-update and how you
fix a machine you are standing at: on Windows run the newer MSI, on Linux
replace the binary and restart the unit. Enrollment survives both, because
the state directory is untouched.

The agent is released more often than FOG, and a newer agent against an
older 1.6 server is the expected case: the server tells the agent which
capabilities it has, and the agent leaves the rest idle.

## Capturing an image with the agent installed

Install the agent on the reference machine and capture it. You do not
remove the agent's key or certificate first. The captured state directory
holds the key and the firmware identity it was made for. Each deployed
machine has a different firmware identity, so the agent discards the
captured key and enrolls as itself. A deploy from this server approves
that enrollment with no click, as [Enrollment and
approval](#enrollment-and-approval) describes.

One exception: firmware with no UUID or serial of its own (all blank, or
one placeholder on every unit). The agent cannot tell those machines
apart. On such hardware, stop the service and delete `key.pem` and
`cert.pem` from `%ProgramFiles%\FOG\agent` immediately before capture. If
`%ProgramData%\FOG\agent` is still there from an older version, delete it
too.

### Sysprep

Run Sysprep with the agent installed and its service left as it is. You
do not disable it, and you do not need `SetupComplete.cmd` for it. The
legacy client needed both. The agent does nothing until Windows setup has
finished. It does not enroll, check in, or reboot during the specialize
and OOBE passes. It starts when setup reports itself complete, before the
first logon. A reference machine in audit mode never enrolls.

This matters because of the reboot rule: with nobody logged in, the agent
reboots at once for a rename or a domain join (see
[[fog-agent#How and when it reboots|How and when it reboots]]). A reboot
during OOBE stops setup with "Windows could not complete the
installation".

>[!note] Agents older than 0.1.23
>An older agent does not wait for setup. Update the reference machine's
>agent, or disable the service before Sysprep
>(`sc config fog-agent start= disabled`) and turn it back on in
>`C:\Windows\Setup\Scripts\SetupComplete.cmd` with
>`sc config fog-agent start= delayed-auto` and `sc start fog-agent`.

### Firewall

The agent needs no inbound firewall rule. It opens no listening port. It
only connects out to the FOG server, on the port in the server URL (443
for `https://`). Add an outbound rule only if your site blocks outbound
traffic by default.

## Moving from the legacy client

Nothing on the server has to change first. Hosts, groups, printers, snapins,
power schedules and module toggles all carry over, and the legacy client's
endpoints stay live, so a fleet can run both generations while you migrate.
Per host, install the agent and let the installer remove the old client.
The differences an admin notices are on [[fog-agent|The FOG Agent]]: printers
are described by URI rather than type, the Active Directory join no longer
sends the join password to every machine, and user tracking records sessions
rather than login and logout events.
