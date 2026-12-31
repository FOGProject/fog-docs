---
title: FOG Agent Reference
aliases:
    - FOG Agent Reference
    - fog-agent command line
    - fog-agent reference
description: The fog-agent commands, the files it keeps, how it authenticates, how often it does things, and exactly what it sends to the server
context_id: fog-agent-reference
tags:
    - 1_6-changes
    - reference
    - agent
    - fog-agent
    - security
    - privacy
---

# FOG Agent Reference

>[!info] FOG 1.6 and later
>The FOG Agent works only against a FOG 1.6 server. Installing it is on
>[[install-fog-agent|Install the FOG Agent]]; what it does day to day is on
>[[fog-agent|The FOG Agent]]. This page is the reference behind both.

## Commands

`fog-agent` is one binary with subcommands. Every command that touches the
state directory takes `--dir DIR` to use a different one; the default is the
platform's state directory below.

| Command | What it does |
|---|---|
| `fog-agent identity` | Prints the firmware identity and MAC list the agent will present: system UUID, system and board serials, chassis asset tag, SMBIOS version. This is what the server matches against a host record |
| `fog-agent enroll --server URL --ca FILE [--token T] [--once]` | Creates the key if needed, sends the enrollment request, and waits until a certificate is issued. `--once` sends one request, prints the answer as JSON and exits |
| `fog-agent enroll --reset-identity [--once]` | Windows, v0.1.19 and later. Discards the key and the certificate, makes a new key and enrolls again. It keeps the server address and the trusted CA. Needs an administrator prompt and a stopped service. See [[fog-agent-troubleshooting#Starting over on one machine\|Starting over on one machine]] |
| `fog-agent run [--server URL] [--ca FILE] [--token T] [--once]` | The service loop: enroll if there is no certificate, then poll. `--server` and `--ca` are needed only the first time; both are remembered. `--once` does one poll and exits |
| `fog-agent status` | Prints the state directory, server URL, host id, whether a key exists and whether the machine is enrolled |
| `fog-agent renew` | Renews the certificate now for the same key, regardless of expiry |
| `fog-agent profiles probe` | Prints the SHA-256 SPKI of the server the HTTPS name reaches now, after the normal CA and hostname check. It sends no certificate. See [[#Credential profiles]] |
| `fog-agent profiles enable [--spki SHA256] [--server URL --ca FILE]` | Turns on credential profiles. With `--spki`, binds the existing enrollment to that server, after it checks that the live server has that SPKI. Refuses while the Windows service runs, or while a self-update is in probation |
| `fog-agent profiles allow --spki SHA256` | Approves a profile for a server. Refuses unless the server the name reaches now has that SPKI |
| `fog-agent version` | Prints the version, OS and architecture |
| `fog-agent update --to VERSION [--manifest URL]` | Verifies and installs a version now, instead of waiting for a poll. Takes the same path the server-driven update takes — same signature check, same rollback arming, same swap. It takes an exact version only. The server resolves Latest mode, see [[management/web/agent-self-update#Update modes\|Agent Self-Update]] |
| `fog-agent update-revert` | Puts back the binary an update replaced. A separate command on purpose: the code that reverts must not live inside a process too broken to run |
| `fog-agent setup --server URL --ca FILE [--token T]` | Windows. Prepares the state directory, its permissions and the first enrollment request without registering a service. The MSI runs this |
| `fog-agent service install --server URL --ca FILE [--token T]` | Windows. `setup`, then copies the binary to Program Files, registers and starts the service |
| `fog-agent service uninstall`, `start`, `stop`, `status` | Windows service control. On Linux and macOS the agent is run by systemd or launchd and this command refuses |

The agent has no configuration file to edit. The server URL and CA bundle
are written into the state directory at enrollment; everything else comes
from the server on each poll.

## Files

| Platform | State directory | Log |
|---|---|---|
| Windows | `%ProgramFiles%\FOG\agent`, SYSTEM and Administrators only. Up to v0.1.51: `%ProgramData%\FOG\agent` | `C:\Program Files\FOG\fog-agent.log` (up to v0.1.51: `C:\ProgramData\FOG\fog-agent.log`), rolled to `.log.1` at 1 MB; start, stop and fatal errors also in the Application event log, source `fog-agent` |
| Linux | `/var/lib/fog-agent`, root only | Standard error, so the journal of whatever unit runs it |
| macOS | `/Library/Application Support/fog-agent` | Standard error |

The state directory holds the private key, the issued certificate, the CA
bundle the agent trusts, the server URL, the host id, the firmware identity
the key was generated for, and a small amount of bookkeeping (which desired
state revision was applied, hashes of the facts last sent, the minute a
schedule last fired).

From agent v0.1.53, a WIM task on Windows adds the folder `winpe` to the state
directory. It holds the staged WinPE, about 500 MB. SYSTEM can write to it, and
Administrators can read it. The agent deletes it when the task ends. A WIM
capture leaves it out of the image. See
[Start WinPE without a network boot](https://docs.fogproject.org/en/latest/management/web/wim-imaging/#start-winpe-without-a-network-boot).

Self-update adds three things beside the binary: a record of what an update
replaced and by when the replacement must prove itself, the highest release
manifest sequence this agent has accepted, and the previous binary itself
with a `.prev` suffix. The previous binary is kept after probation passes,
so `fog-agent update-revert` still works hours later — see
[[management/web/agent-self-update#Rollback|Agent Self-Update]]. The log records what the agent did. It never contains
the key, the certificate, a token, or a credential the server sent.

## Identity and trust

**Which host is this?** is answered by the firmware identity plus MAC list,
the same values FOG reads at PXE boot, so an agent, iPXE and FOS all name a
machine the same way. That identity is discoverable by anyone, so it may
resolve a host record but never authenticates.

**Is this really that host?** is answered by an ECDSA P-256 key the agent
generates on the machine and never sends. The key is generated *for* an
identity: if the firmware identity changes underneath it, a motherboard swap
or a captured image with an enrolled agent's key inside it landing on
different hardware, the agent discards the key and enrolls again as a new
machine. A clone cannot present as the original.

Enrollment sends a certificate signing request. The server signs it with a
dedicated **FOG Agent CA**, an intermediate under the FOG root that issues
client certificates only, so nothing it signs can pose as a server. The
certificate's subject is `fog-agent host N` and nothing else: it names a
host row, not a hostname or address, so renames and re-addressing never
touch it. It lasts one year; the agent renews it over its existing session
during the last 120 days.

Every request after enrollment is mutual TLS. The web server verifies the
client certificate on `/agent/`, PHP verifies it again independently, and
the certificate's key fingerprint is looked up on the host row. There are no
shared secrets, no per-host AES key, and nothing to rotate. Revocation is
the database: clearing the fingerprint, deleting the host, or approving a
different key all refuse the old certificate at once, and the agent, seeing
that refusal, drops its certificate and goes back to enrolling.

The agent trusts only the CA bundle it was given at install, never the
operating system trust store, and it talks to exactly one server. A
different server with a valid public certificate is still not its server.
Credential profiles, below, are the one opt-in exception: the agent then
talks to each server you approved, and only to those.

Self-update is the one narrow exception, and it costs nothing. From 0.1.8,
the agent first takes the release manifest and the file from its own FOG
server, over its client certificate. When that copy fails a check, or the
server has none, the agent fetches from the origin: the manifest URL and
the download address in the manifest. That fetch consults the system trust
store plus the FOG server's own CA, because it goes to `fogproject.org`,
GitHub or a mirror rather than to FOG — but TLS is not what is trusted
there. The manifest carries its own signature and the artifact carries its
own hash, both checked against a code-signing certificate compiled into the
agent binary. That is why the server may hand over the bytes or nominate a
mirror at all: the transport is bandwidth and privacy, not a trust decision.

Where the FOG certificate authorities sit relative to each other is on
[FOG PKI Infrastructure](https://docs.fogproject.org/en/latest/kb/reference/pki-zones/).

## Credential profiles

>[!info] fog-agent 0.1.51 and later
>Off by default. The setup steps are on
>[[installation/client/install-fog-agent#Several FOG servers on one name|Install the FOG Agent]].

Credential profiles let one agent keep a separate enrollment with each of
several independent FOG servers that share one HTTPS name.

**Which server is this?** The agent opens a TLS connection with no client
certificate and checks the web certificate against its CA bundle and the
server name, as for any request. It then takes the SHA-256 hash of the
verified leaf certificate's public key (SPKI). That hash names the server.
Two servers with the same web key are the same profile. A renewed
certificate with the same key keeps its profile.

**Which servers may it use?** Only an SPKI that you approved with `profiles
enable --spki` or `profiles allow --spki`. Both commands check the value
against the live server first. The agent never adds a profile by itself.

**What does each profile hold?** Its own certificate, host id and operating
state, in `profiles/<SPKI>/` under the state directory. A new profile starts
with the device key and the firmware identity record, and nothing else from
another profile. A bound legacy enrollment stays in the state directory
itself. Self-update and its probation are for the whole device: a
successful poll on any profile ends the probation.

**What does each connection check?** Every connection of a profile checks
the CA, the name and the selected SPKI before it sends the client
certificate or any request. A server with a different SPKI gets nothing.

**When does the agent change profile?** The running service checks which
server the name reaches on a separate connection with no certificate. It
checks when the name resolves to different addresses, when a poll fails,
and every 15 minutes with random jitter. When the server has changed, the
agent ends the session for the old profile and starts the profile of the
new server. If the new server has no approved profile, the agent waits and
logs its SPKI.

**What does a refusal do?** When one server refuses the certificate, the
agent drops that profile's certificate only and enrolls again there with the
same key. The request waits for an admin of that server. Profile mode never
sends an enrollment token. On Windows, if Directory Identity on that server
needs a new key, the agent makes a new key for that profile only.

## The protocol

HTTPS and JSON, outbound from the agent only, under `/agent/v1/` on the FOG
server. Both the routes and their schemas are in the server's own OpenAPI
document, see [[api-openapi-reference|the API reference]].

| Route | Purpose |
|---|---|
| `POST /agent/v1/enroll` | Server-authenticated TLS only; the agent has no certificate yet. Idempotent: the agent repeats the identical request until it gets `issued` or `denied` |
| `POST /agent/v1/poll` | The heartbeat. Carries the agent version, the machine's name (`hostname`), the desired-state revision it applied, and any facts or sessions that changed. The answer carries the poll interval, and the full desired state only when the revision the agent applied is not current |
| `GET /agent/v1/payload/{capability}/{id}` | Fetches a payload over the authenticated session: a snapin, checked against the SHA-512 the desired state declared, or the server's copy of an agent release (`update`), checked against the SHA-256 in the signed manifest. From FOG 1.8.0 and agent v0.1.49, a snapin can come from a storage node first; this route is the fallback (see [[management/web/fog-agent#Download a snapin from a storage node\|Download a snapin from a storage node]]) |
| `GET /service/ipxe/winpe/...`, `GET /service/winpe/...` | The WinPE media and the FOG script for a WIM task, from the FOG web root. Checked against the SHA-256 and the size in the poll answer |
| `POST /agent/v1/result` | What the agent did with one capability at one revision. The server answers with the outcome, which is what the agent acts on |
| `POST /agent/v1/renew` | A new certificate for the same key |

The agent owns the contract and the server answers what it can. On every
poll the server lists the capabilities it supports, and the agent exercises
only those. A capability the server does not list leaves that provider
idle, with one informative log line, never an error. This is why a current
agent runs against an older 1.6 server without complaint, and why the
project releases the agent independently of FOG.

Self-update needed no route of its own. The desired version, the server's
copy of the manifest and the id of its copy of the file are values in the
poll answer's existing state, alongside every other capability, and the file
comes through the payload route above. An older agent that does not
understand a field ignores it — the agent discards fields it does not know. The agent's own version rides up on every poll,
which is what the host list's Agent Version column shows.

The server uses the `hostname` field only when `FOG_AGENT_NAME_FROM_CLIENT`
is on (**FOG Configuration → FOG Settings → FOG Agent**, off by default). It
then renames the host record to the reported name, under the conditions in
[[management/web/fog-agent#Let the machine own its name|Let the machine own its name]].
An older fog-agent sends no `hostname`, and the host keeps its name.

Credentials never ride a routine poll. The domain-join credential appears
only inside a poll answer for a host that is not joined and should be, and
is not sent again once the host reports it is joined.

## Timing

| What | How often |
|---|---|
| Poll | Every 300 seconds, set by the server in each answer |
| Pending enrollment retry | Every 5 minutes, or the interval the server names |
| Denied or unsupported-protocol retry | Hourly |
| Certificate renewal | Attempted after a successful poll, inside the last 120 days of validity |
| Facts (inventory, installed software, Secure Boot, printers, directory) | Collected hourly; sent only when the hash changed or the server asked |
| Network interfaces | Every poll; sent only when changed |
| Session sampling, idle check for auto log out | Every 30 seconds |
| Full session set resync | Hourly, even when unchanged |
| Domain join or rename credential, after an attempt | Not again for `FOG_AGENT_JOIN_COOLDOWN`, default 3600 seconds, range 60 to 86400 (FOG 1.6.0-RC-11 and later; one hour before). A completed deploy task clears the wait |
| Software re-check | `FOG_SOFTWARE_DRIFT_INTERVAL`, default 21600 seconds, plus at every change of the assigned set, plus every poll while any backend (Chocolatey, WinGet, Flatpak or Snap) is missing |
| Printer set re-check | Hourly, plus at every change of the assigned set |
| Power schedules | On their own cron minute, on the machine's clock |
| Update probation | 15 minutes from the swap. One successful authenticated poll clears it; the deadline passing without one puts the previous binary back |
| Credential profile check (profiles on) | The name is looked up every 10 seconds. A TLS check runs when the addresses change or a poll fails, at most once every 10 seconds, and every 15 minutes with jitter |
| Credential profile selection retry (profiles on) | While the server is not reachable or has no approved profile: from 10 seconds, doubling to 5 minutes, with jitter |
| WinPE staging for a WIM task | Starts in the poll that brings the task, and stops after 45 minutes. The restart comes at the next poll, which follows at once |
| Release sync, on the server | `AGENTRELEASESYNCSLEEPTIME`, default 3600 seconds. A new release reaches a host at the first poll after the sync that sees it and the host's ring delay |

## Snapin outcomes

The agent runs a snapin and sends its exit code to `POST /agent/v1/result`.
The server maps the code to a class with the snapin's **Return Codes** table.
An empty table uses `0=success`, `1707=success`, `3010=reboot`, `1641=reboot`
and `1618=retry`. A non-zero code that is not in the table is `failed`.

| Class | What the agent does |
|---|---|
| `success` | Marks the task complete |
| `reboot` | Marks the task complete. Hands a reboot to the reboot coordinator |
| `reboot_rerun` | The server puts the task back in the queue. The agent reboots the computer, forced, with the usual warning to a signed-in user. It skips the rest of the snapin queue for that check-in. After the reboot, it runs the same task again |
| `retry` | The server keeps the task in the queue. The agent tries it again at the next check-in |
| `failed` | Marks the task failed |

`reboot_rerun` needs a FOG 1.6 server with schema 492 or later, and fog-agent
0.1.38 or later. One task runs again at most the snapin's **Max reboot
re-runs** times: 1 to 20, default 5 (schema 493). The next `reboot_rerun`
answer marks the task failed with "Reboot and run again limit (N) reached." in
its details. The snapin task keeps the last exit code. The agent result audit
log keeps the exit code of every run. An older agent runs the task again at its
next check-in without a reboot, until the limit fails it. A Software entry
ignores this class. See
[[management/web/snapins#Installers that reboot mid-install|Installers that reboot mid-install]].

## What the agent sends

The agent sends data to exactly one place: the FOG server the machine is
enrolled with, run by the organisation that owns the machine. It contacts
no other host, contains no telemetry or crash reporting, and sends nothing
to the FOG Project. The organisation running the FOG server is the data
controller for everything below.

| Category | Contents |
|---|---|
| Machine identity | Hostname, SMBIOS UUID, serial numbers, MAC addresses |
| Hardware inventory | Manufacturer, model, BIOS, CPU, memory, motherboard, chassis, disk model and serial, GPU |
| Installed software | Package or product name, version, publisher, install date |
| Logon sessions | Account name and domain, OS security identifier, session type and state, the remote host of a remote session, logon and logoff times |
| Firmware posture | Secure Boot state, boot mode, boot entry configuration |
| Printers | Queue name, device URI, driver name, default and shared flags |
| Directory membership | Domain, NetBIOS name, computer object DN, machine account, site |
| Network interfaces | Addresses and prefixes, for the wake relay |
| Task results | Exit code and output of snapins and software operations |
| Agent state | Version and the time of each check-in |

**Logon sessions identify people.** That reporting exists so an admin can
see which machine a user is on and which machines are in use, and it is
gated by the per-host and per-group **User Tracker** module. When the module
is off for a host, the agent does not collect sessions, rather than
collecting and discarding them.

Never sent: passwords or any credential the agent is given (the join
credential is held in memory for the join and never written or logged),
file contents, documents, browser history, keystrokes, screen or clipboard
contents, and the agent's own private key. Uninstalling the agent stops all
reporting immediately; the records already on the FOG server are the
administrator's to delete.

The authoritative version of this statement is `PRIVACY.md` in the
[fog-agent repository](https://github.com/FOGProject/fog-agent), whose git
history is its change log.

## Platforms and what each can do

| | Windows 10 and later | Linux | macOS |
|---|---|---|---|
| Enroll, poll, facts, sessions | yes | yes | enrolls and polls; unproven |
| Hostname | yes | yes | code exists, unproven |
| Directory join | `NetJoinDomain` | `adcli` (keytab only; no sssd configuration) | no |
| Printers | PowerShell `Add-Printer` family | CUPS `lpadmin` | no |
| Software | Chocolatey, or WinGet (0.1.29 and later) | Chocolatey, if a `choco` is on the path; Flatpak or Snap, if the tool is installed on the host | no |
| Snapins | yes | yes | no |
| Power schedules, on-demand | yes | yes | no |
| Wake relay | yes | yes | no |
| Auto log out | warning as a message box in the session | warning on text terminals only | no |
| Task reboot with network-boot arming | UEFI `BootNext` | UEFI `BootNext` via efivarfs | no |
| Secure Boot fact | yes | yes | not sent |
| Packaging | MSI | none yet; run from a unit | none |

Go dropped Windows 7, 8 and 8.1 some releases ago, so Windows 10 is the
floor and there is no 32-bit macOS build.
