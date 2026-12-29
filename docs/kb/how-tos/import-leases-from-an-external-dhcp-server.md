---
title: Import leases from an external DHCP server
aliases:
    - Import leases from an external DHCP server
    - Windows DHCP leases in FOG
    - Import-FogDhcpLeases
description: Send the leases of a Windows Server DHCP server to the FOG Leases page with a PowerShell script, using an account that holds only the network.leaseimport permission
context_id: import-leases-from-an-external-dhcp-server
tags:
    - how-to
    - network
    - dhcp
---

# Import leases from an external DHCP server

>[!info] Applies to FOG 1.6 and later
>FOG 1.5 has no lease import and no equivalent.

**Network → DHCP Leases** shows the leases of the DHCP service that FOG
manages. A site that gets its addresses from Windows Server DHCP sees an empty
page. A script on the Windows DHCP server fixes this. The script reads the
leases and sends them to FOG. FOG never connects to the Windows server and
stores no credential for it.

>[!warning] Not tested on a live Windows DHCP server
>The project has not yet run this script against a live Windows DHCP server.
>It ran with stubbed DHCP cmdlets only. Test it on one server first.

The script is `utils/FOGDhcpImport/Import-FogDhcpLeases.ps1` in the
`fogproject` repository. Its header holds the same steps as this page.

## What you need

- A Windows Server with the DHCP Server role. The script needs the
  `DhcpServer` PowerShell module, which the role installs.
- A FOG 1.6 server that the Windows server can reach over HTTPS.
- PowerShell 7 (`pwsh.exe`) or Windows PowerShell 5.1 (`powershell.exe`).

## Step 1: Create the FOG account

The script needs an account that can import leases and do nothing else.

1. In FOG 1.9 and later, click **Roles** to open the list, then click **Add**.
   In earlier versions, go to **Roles → Create New Role**. Name the role, for
   example, `Lease import`.
2. Open the role. On the **Permissions** tab, tick only the **Lease import**
   box in the **Network** row. This is the `network.leaseimport` permission.
   Click **Update**.
3. Create a user for the script, for example `svc-fogimport`. Add the user to
   the role. Give the user no other role.
4. Open the user. On the **API** tab, tick **User API Enable**.

A token of this account can call one route, `POST /fog/network/leases/import`.
Any other permission-mapped route answers `403 Forbidden`. For the role rules,
see [[roles|Roles & Permissions]].

## Step 2: Store the tokens in a file

The script needs two tokens. Copy both exactly as the FOG web UI shows them.
Do not decode them.

- The **API global token** is under **FOG Configuration → FOG Settings → API
  System**.
- The **API user token** is on the **API** tab of the user.

Make this file on the Windows server. The default path is
`C:\ProgramData\FOGDhcpImport\fog-tokens.json`:

```json
{"apiToken":"<FOG API token>","userToken":"<FOG user token>"}
```

Only the account that runs the script may read this file. Remove every other
account from its access list:

```powershell
icacls C:\ProgramData\FOGDhcpImport\fog-tokens.json /inheritance:r `
    /grant:r "DOMAIN\svc-fogimport:(R)"
```

The script never takes the tokens from the command line. A process list shows
every command-line argument.

## Step 3: Run the script

Copy the script to the Windows server, for example to
`C:\FOGDhcpImport\`. Run it once by hand:

```powershell
.\Import-FogDhcpLeases.ps1 -FogUrl https://fog.example.local
```

Use the address of the FOG server without `/fog`. The script reads the IPv4
leases of every scope. It sends them to `<FOG URL>/fog/network/leases/import`.
It prints a line like this:

```
FOG stored 212 leases and skipped 0 for dhcp01.example.local.
```

Open **Network → DHCP Leases**. The leases show with the source name and an
**imported** badge. See [[management/web/network#Leases from another DHCP server|Leases from another DHCP server]].

| Parameter | Meaning |
|---|---|
| `-FogUrl` | Required. The address of the FOG server, without `/fog`. |
| `-Source` | The name FOG keeps these leases under. The default is the FQDN of the Windows server. |
| `-TokenFile` | The path of the token file. |
| `-IncludeV6` | Send the IPv6 leases too. The default is IPv4 only. |

An IPv6 lease shows a DUID, not a MAC address. It never matches a FOG host.

A lease with no expiry time, for example a reservation, is stored with no
expiry. A lease that FOG cannot use is skipped, and the script output counts
it. For example, FOG skips a lease with a bad address or MAC address.

## Step 4: Run it every 5 minutes

Register a scheduled task. Run this once, in an elevated PowerShell. The
account must be the one that owns the token file:

```powershell
$action = New-ScheduledTaskAction -Execute 'pwsh.exe' -Argument `
    '-NoProfile -File C:\FOGDhcpImport\Import-FogDhcpLeases.ps1 -FogUrl https://fog.example.local'
$trigger = New-ScheduledTaskTrigger -Once -At (Get-Date) `
    -RepetitionInterval (New-TimeSpan -Minutes 5)
Register-ScheduledTask -TaskName 'FOG DHCP lease import' `
    -Action $action -Trigger $trigger `
    -User 'DOMAIN\svc-fogimport' -Password '<password>'
```

Use `powershell.exe` in place of `pwsh.exe` on Windows PowerShell 5.1. Add
`-IncludeV6` or `-Source` to the `-Argument` text when you need them.

## The source name

The source name tells FOG which server a lease came from. Each upload replaces
the leases of its own source and no others. So two DHCP servers need two
different source names.

- A source name has 1 to 64 characters: letters, digits, dot, underscore and
  hyphen.
- FOG compares names without regard to case. `DHCP01` and `dhcp01` are the
  same source.
- A source name may not equal the name of the FOG server, or the name or host
  name of a storage node. FOG refuses the upload with `400` and a reason.

The reason for the last rule: FOG's own DHCP service stores its leases under
the name of its server. An upload with that name would replace those leases,
or would look like them. FOG also checks the name on a storage node that is not
the master, so the rule holds for each node that receives the upload.

## What happens when a source stops sending

FOG does not remove the leases of a source that stops sending. Each lease keeps
its own expiry time. The Leases page shows it as expired after that time. To
remove them at once, send an empty list for that source. An empty `leases`
list is valid and empties that source.

## Limits

- The body of an upload may not be more than 8 MiB. FOG answers `413` before
  it decodes the body.
- An upload may hold at most 20,000 leases. FOG answers `413` and stores
  nothing.
- FOG removes characters that are not ASCII from a host name, because the
  database column cannot store them.
- An `expires` time with no time zone, or one that FOG cannot read, keeps the
  lease with no expiry. The script always sends UTC times.

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| `403 Forbidden` | The account lacks `network.leaseimport`, **User API Enable** is off, or a token is wrong. Copy the tokens again exactly as shown. |
| `403 Forbidden` from a network limit | The role has **Allowed Networks** that do not include the Windows server. See [[roles#Limiting where a role can sign in from\|Roles & Permissions]]. |
| `400` with a source message | The source name is not valid, or it equals the name of the FOG server or a storage node. Use `-Source` with another name. |
| `413` | The upload holds more than 20,000 leases. |
| The page shows no imported rows | Check that the task ran. Check that **Network → DHCP Leases** is not filtered by **Only leases with no FOG host**. |
