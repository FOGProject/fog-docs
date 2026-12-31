---
title: Software Management
aliases:
    - Software Management
    - Software
description: Assign software to hosts and groups as desired state that the FOG Agent keeps installed, upgraded or absent through Chocolatey, WinGet, Flatpak or Snap
context_id: software
tags:
    - 1_6-changes
    - 1_7-changes
    - 1_9-changes
    - management
    - web-management
    - software
    - agent
    - fog-agent
    - chocolatey
    - winget
    - flatpak
    - snap
---

# Software Management

>[!info] FOG 1.6 and later
>The Software node and the agent that acts on it are new in FOG 1.6 and need
>the [[install-fog-agent|FOG Agent]] on the host. On 1.5, and for anything a
>package manager cannot express, use [[snapins|snapins]].

A snapin runs a file once and reports its exit code. It cannot tell whether
the program was already installed, whether it is still there a month later,
or what version the machine ended up with. **Software** is the other shape:
an entry says *package X should be present on this host, at this version
policy*, and the agent keeps the machine that way and reports the truth.

| | Snapin | Software |
|---|---|---|
| Unit | a file plus arguments, run once per task | a package id plus a version policy, held continuously |
| Knows what is installed | no | yes, from the package manager |
| Drift | invisible | corrected at the next check and reported |
| Upgrade | queue another task | *Latest* upgrades at each check |
| Remove | write a second snapin that uninstalls | set the state to *Absent*, for the entry or for one host or group |
| Reporting | one exit code | installed version, status, when last checked, per host |

Snapins are not going anywhere. They remain the escape hatch for anything a
package manager cannot do.

## Backends

Each software entry names a **backend**. You choose the backend for each
entry. The agent never chooses one for you.

| Backend | OS | What Source means | Version policies |
|---|---|---|---|
| Chocolatey | Windows | The package feed or folder, passed as `--source` | Any, Latest, Pinned |
| WinGet | Windows | The WinGet source name. Empty means `winget`. `msstore` is refused | Any, Latest, Pinned |
| Flatpak | Linux | The Flatpak remote name. Empty means `flathub` | Any, Latest |
| Snap | Linux | The snap channel. Empty means the default channel of the snap | Any, Latest |
| Snapin | Any | Not used. The payload is a FOG snapin. See [[#Snapin (a custom package)]] | Any, Pinned |

The agent groups the entries of a host by backend and converges each group
with its own package manager. A backend that the host cannot run reports
`cannot_run` for its entries. The other entries continue.

>[!note] Agent version
>Flatpak and Snap entries need fog-agent 0.1.22 or later. Older agents run
>every entry through Chocolatey, so the server sends them only their
>Chocolatey entries. Update the agent on those hosts. See
>[[agent-self-update|Agent Self-Update]].
>
>WinGet entries need fog-agent 0.1.29 or later. An agent from 0.1.22 to
>0.1.28 reports a WinGet entry as `cannot_run` with "this agent has no
>winget backend".

### Chocolatey (Windows)

[Chocolatey](https://chocolatey.org/) is a Windows backend. The agent runs
as SYSTEM under the Windows service, and Chocolatey is built for exactly
that. Chocolatey also accepts a folder or share as a package source, which
is what an offline lab needs. For hosts with internet access, see also
[[#WinGet (Windows)|WinGet]]. Nothing else in the Software tables is
Chocolatey-specific except the package ids.

The agent calls `%ProgramData%\chocolatey\bin\choco.exe` by full path, for
the reason [[chocolatey-snapins|the Chocolatey snapin guide]] gives: the
service's `PATH` predates Chocolatey's entry in it.

**Chocolatey has to be on the host.** A host with software assigned but no
Chocolatey reports every entry as `cannot_run`, says once on its Software
Status tab that Chocolatey is not installed, and then checks for the binary
on every poll so it converges the moment Chocolatey appears. You have three
ways to get it there:

- Put it in the image.
- Set **Chocolatey Install Script** (`FOG_SOFTWARE_CHOCO_BOOTSTRAP_URL`) on
  the Software module's settings page under FOG Configuration → FOG Settings
  → FOG Client. The agent fetches that script and runs it as SYSTEM, then
  converges in the same run. The public script is
  `https://community.chocolatey.org/install.ps1`; a copy on a server you
  control works too. This is empty by default because it runs a downloaded
  script as SYSTEM, and you should decide that on purpose. **Chocolatey
  Package Source** (`FOG_SOFTWARE_CHOCO_NUPKG_URL`) points the script at a
  `.nupkg` you host, for machines with no route to the community feed.
- A snapin that runs the bootstrap script, as before.

### WinGet (Windows)

>[!info] fog-agent 0.1.29 and later

[WinGet](https://learn.microsoft.com/windows/package-manager/winget/) is the
package manager that ships with Windows 10 1809 and later, as part of App
Installer. The agent runs WinGet as SYSTEM, so it installs for the whole
machine only (`--scope machine`). It never installs per-user packages.

WinGet ships as an MSIX app, so it is not on the `PATH` of the service.
The agent finds `winget.exe` under
`C:\Program Files\WindowsApps\Microsoft.DesktopAppInstaller_*\` at every
run, and uses the newest folder. An App Installer update moves that folder,
and the next run finds the new one. Microsoft does not formally support
WinGet under SYSTEM. The agent works with the parts that do work there: the
`winget` source and machine-scope packages.

For each entry, the agent runs these commands:

| Action | Command |
|---|---|
| List | `winget export -o <file> --include-versions --accept-source-agreements --disable-interactivity` |
| Install | `winget install --id <package> --exact --source <source or winget> --scope machine --silent --accept-package-agreements --accept-source-agreements --disable-interactivity [--version <pinned>] <extra arguments>` |
| Upgrade | `winget upgrade --id <package> --exact --source <source or winget> --scope machine --silent --accept-package-agreements --accept-source-agreements --disable-interactivity <extra arguments>` |
| Remove | `winget uninstall --id <package> --exact --source <source or winget> --scope machine --silent --accept-source-agreements --disable-interactivity` |

**Package** is the WinGet package identifier, for example `7zip.7zip` or
`Mozilla.Firefox`. Find it with `winget search <name>`. **Source** is a
WinGet source name. An empty Source means `winget`, the community
repository. A private REST source that you added on the host also works.

**The `msstore` source is refused.** The Microsoft Store source does not work
under SYSTEM. The agent reports an entry with Source `msstore` as
`cannot_run` and runs nothing.

WinGet supports all three version policies:

- **Latest**: when no newer version exists, WinGet says "No available
  upgrade found". The agent reports that as converged, not as a failure.
- **Pinned**: WinGet does not downgrade a package. When a newer version is
  installed, the agent uninstalls it and then installs the pinned version.
- WinGet reports some versions with extra zero parts, for example
  `26.02.00.0` for 7-Zip 26.02. The agent treats those as the same version,
  so a pin to `26.02` converges.

**WinGet has to be on the host.** Windows 10 1809 and later and Windows 11
include it through App Installer. A host without it reports `cannot_run`,
and the agent checks again at every poll. Windows Server and LTSC editions
can lack App Installer. Install it in the image.

**Exclusive does not remove WinGet packages.** The WinGet list includes
Windows components, such as App Installer itself. The agent cannot tell
which of those FOG may remove. See
[[#Software management level|Software management level]].

#### Caching the installer on the FOG server

>[!info] Applies to FOG 1.7 and later
>The host side needs FOG Agent 0.1.31 or later. An older agent ignores the
>cache and installs from the internet, as before.

Turn on **Cache on this server** for a WinGet entry to download its installer
once, on the FOG server. Each host then downloads the installer from the FOG
server, not from the internet.

How it works:

- The FOG Agent Release Sync service checks the WinGet source on its normal
  schedule. It reads Microsoft's WinGet index, finds the version the entry
  asks for, and downloads every installer that version lists.
- The server checks each file against the SHA-256 in the package manifest.
  It keeps only a file that matches.
- The host gets the manifest over the agent's authenticated connection. The
  installer links in it point at the FOG server. The host runs
  `winget install --manifest`, and WinGet checks the SHA-256 again before it
  installs.

**The FOG Agent Release Sync service must be on.** The cache step runs inside
that service, on the FOG server. Storage nodes run their own pass of the same
service. See [[#Serving the cache from storage nodes]]. When the service is
off (the global setting `AGENTRELEASESYNCGLOBALENABLED` is 0), the server
caches nothing. The host does not fall back to the internet. It reports
"Waiting for the FOG server to cache this package" until the service runs.
The entry's edit page says when the service is off.

**Use it only for public packages.** The server shares cached installers over
plain HTTP at `http://<fog-server>/fog/softwarecache/`, with no sign-in. Any
device on the network can download them. That is safe for packages from the
public `winget` source, which anyone can download anyway. Do not cache a
package that holds a license key or other private data. The cache reads only
the public source: an entry whose Source is not empty or `winget` is not
cached, and installs from its own source as before. Its edit page says so.

**It keeps every installer variant.** A package often lists 32-bit, 64-bit and
ARM installers, or both an `.exe` and an `.msi`. WinGet picks one on each host.
So the server keeps all of them, and disk use can be several times the size of
one installer.

**Where the files go.** The server stores the files in
`/opt/fog/softwarecache`, which is usually on the root disk. The server starts
a new download only when that disk has 5 GiB or more free. Otherwise the entry
fails with "Less than 5 GiB is free on the disk that holds ...". To use a bigger
disk, mount it at `/opt/fog/softwarecache`, then run the installer again so it
sets the owner and the permissions on the new mount. The check counts free
space before each new download, so one large installer can still take the
disk below 5 GiB.

**When a check fails**, for example when the server cannot reach Microsoft,
hosts keep the last version the server cached. The agent shows a warning that
the server could not check for a newer version. The edit page shows the state,
the cached package and version, the message and the time of the last check.

A package that lists dependencies on other packages cannot be cached yet. The
entry fails with "has package dependencies; caching is not supported for it
yet". Install it without the cache.

The installer adds the PHP `pdo_sqlite` and `zip` extensions, which the server
needs to read the WinGet index.

##### Serving the cache from storage nodes

>[!info] Applies to FOG 1.8.0 and later

A storage node can serve the cached installers to the hosts of its site. The
hosts then download from the node, not from the FOG server. This saves
bandwidth on the WAN link to the FOG server.

This feature is off by default. A default install changes nothing. All hosts
download from the FOG server, as before.

To use it, do these steps:

- Go to **FOG Configuration → FOG Settings**. Open the category **FOG Client**.
  Turn on `FOG_SOFTWARECACHE_NODES`.
- Keep the **FOG Linux Service Enabled** setting `AGENTRELEASESYNCGLOBALENABLED`
  on. This is the same switch that the cache on the FOG server needs.
- Make sure the network scope of the host names the node. Use **Site storage
  nodes** on the scope, or give the node an address inside the scope. See
  [[management/web/network#Storage nodes for a scope|Storage nodes for a scope]].

The node must meet all of these conditions:

- The node is enabled and has an address.
- The node is not the FOG server itself.
- The node reaches `cdn.winget.microsoft.com` over HTTPS.
- The node reaches the FOG server over HTTP.
- The disk of the node store has 5 GiB or more free.

Each node runs its own pass in the FOG Agent Release Sync service. The node
downloads each installer from the FOG server. It reads the package manifest
from the Microsoft CDN, to learn which installers the current version needs.
The node checks every file against the SHA-256 in the manifest. It keeps only
a file that matches.

The FOG server offers a node to a host only when all of these are true:

- The node holds every installer of the current manifest.
- The node checked its files within the last 3 times the **Release Sync**
  interval. The interval is `AGENTRELEASESYNCSLEEPTIME`. The default is 3600
  seconds, so the default time is 3 hours.

Otherwise the host downloads from the FOG server. If several nodes qualify,
the node with the lowest ID serves the host.

**The node serves the files over plain HTTP, with no sign-in.** Any device on
the network can download them. This is the same as on the FOG server. Every
node that serves the cache shares the same public installers. WinGet checks
the SHA-256 of each file, so a wrong file fails to install.

**An older storage node never reports what it holds.** The FOG server never
offers it to a host. The hosts download from the FOG server.

This feature needs no change to the FOG Agent. The agent installs from the link
in the manifest, as before.

#### Doing it by hand

These commands give the same result without FOG. Run them from an elevated
prompt.

```bat
winget install --id 7zip.7zip --exact --source winget --scope machine --silent --accept-package-agreements --accept-source-agreements
winget upgrade --id 7zip.7zip --exact --source winget --scope machine --silent --accept-package-agreements --accept-source-agreements
winget uninstall --id 7zip.7zip --exact --source winget --scope machine --silent
winget export -o installed.json --include-versions
```

### Flatpak (Linux)

The Flatpak backend installs applications from a Flatpak remote such as
[Flathub](https://flathub.org/). The agent runs as root, so it works on the
system-wide installation only (`--system`). It never installs per-user
Flatpaks. For each entry, the agent runs these commands:

| Action | Command |
|---|---|
| List | `flatpak list --system --app --columns=application,version` |
| Install | `flatpak install --system -y --noninteractive <source or flathub> <package> <extra arguments>` |
| Upgrade | `flatpak update --system -y --noninteractive <package> <extra arguments>` |
| Remove | `flatpak uninstall --system -y --noninteractive <package>` |

**Package** is the application ID, for example `org.videolan.VLC`.
**Source** is the remote name. An empty Source means `flathub`.

Flatpak supports two version policies: **Any version** and **Latest**. The
server refuses a **Pinned** entry when you save it. Flatpak pins an
application by commit, not by a version string, so the agent cannot install
"version 3.0.20" and keep it there. The agent also refuses a pinned Flatpak
entry that exists from older data, and reports it as `cannot_run`.

**The host needs two things in place before the agent can use Flatpak.** The
agent does not set them up. Do this once, in the image or with a snapin:

- Install Flatpak:
  - Fedora and RHEL: `sudo dnf install flatpak`
  - Debian and Ubuntu: `sudo apt install flatpak`
  - openSUSE: `sudo zypper install flatpak`
- Add the remote to the system-wide installation:
  `sudo flatpak remote-add --system --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo`

Check the result with two commands. `flatpak remotes --system` lists the
remote. `flatpak search <id>` finds the application.

>[!warning] Fedora can ship a filtered Flathub
>On some Fedora versions, the `flathub` remote is a filtered remote. The
>output of `flatpak remotes --system` shows "filtered". A filtered remote
>hides some applications, and the agent then reports that the package is not
>found. To remove the filter, run
>`sudo flatpak remote-modify --system --no-filter flathub`.

#### Doing it by hand

These commands give the same result without FOG. Run them as root.

```sh
flatpak install --system -y --noninteractive flathub org.videolan.VLC
flatpak update --system -y --noninteractive org.videolan.VLC
flatpak uninstall --system -y --noninteractive org.videolan.VLC
flatpak list --system --app --columns=application,version
```

### Snap (Linux)

The Snap backend installs snaps from the Snap Store through `snapd`. For each
entry, the agent runs these commands:

| Action | Command |
|---|---|
| List | `snap list` |
| Install | `snap install <package> [--channel=<source>] <extra arguments>` |
| Upgrade | `snap refresh <package> [--channel=<source>] <extra arguments>` |
| Remove | `snap remove <package>` |

**Package** is the snap name, for example `code`. **Source** is the channel,
for example `latest/stable` or `2/beta`. An empty Source means the default
channel of the snap. **Extra arguments** carries flags such as `--classic`.
A snap with classic confinement does not install without `--classic`.

Snap supports two version policies: **Any version** and **Latest**. The
server refuses a **Pinned** entry when you save it. Snap pins a snap by
revision, not by a version string. Also, `snapd` refreshes snaps on its own
schedule. For this reason, **Latest** mostly makes the host refresh now,
instead of waiting for `snapd`. The agent also refuses a pinned Snap entry
that exists from older data, and reports it as `cannot_run`.

>[!note] Holding a snap on a version
>To stop `snapd` from refreshing a snap on a host, run
>`sudo snap refresh --hold <name>`. With no value, the hold has no end date.
>The hold does not block the explicit `snap refresh <name>` that the agent
>runs for a **Latest** entry. For a held snap, use **Any version**.

**The host needs `snapd` and, for classic snaps, the `/snap` path.** The agent
does not set them up. Do this once, in the image or with a snapin:

- Install `snapd` and start its socket:
  - Ubuntu: `snapd` is already installed.
  - Fedora: `sudo dnf install snapd`
  - Debian: `sudo apt install snapd`
  - openSUSE: add the `system:snappy` repository first. See
    [Installing snap on openSUSE](https://snapcraft.io/docs/installing-snap-on-opensuse).
  - Then run `sudo systemctl enable --now snapd.socket`.
- Create the `/snap` link. Classic-confinement snaps (the ones that need
  `--classic`) require the `/snap` path. Fedora and other distributions put
  snaps in `/var/lib/snapd/snap`, so `/snap` does not exist. This is the
  filesystem requirement that admins find. Create the link with
  `sudo ln -s /var/lib/snapd/snap /snap`. Ubuntu needs nothing.
- On SELinux distributions, `snapd` needs its own policy package. On Fedora,
  the package is `snapd-selinux`, and the `snapd` package installs it for you.
- After the first snap install, log out and back in, or reboot. This puts
  `/var/lib/snapd/snap/bin` on the `PATH` of your users. The agent does not
  need it. Users who start the applications do.

Check the result with `snap version`. It shows a `snapd` version and no
"cannot communicate with server" error.

#### Doing it by hand

These commands give the same result without FOG. Run them as root.

```sh
snap install code --classic
snap refresh code
snap remove code
snap list
```

### Snapin (a custom package)

A package manager cannot install every package. A custom package, for example
a PSAppDeployToolkit pack, has no package manager to say whether it is
installed. A software entry with the backend `snapin` solves this. The payload
is a FOG snapin, and the detection rule of the entry decides whether the
package is present. The agent then holds the package in its desired state at
every drift check, not only at a one-time run.

The entry carries these parts:

- An **install** snapin and, optionally, an **uninstall** snapin. The agent
  downloads each one, checks its sha512, and runs it as it runs a snapin task.
  The timeout of the entry applies.
- A **detection rule**. It says whether the package is present and which
  version is installed.
- A **revision** number. A higher revision runs the install snapin again.

>[!info] Applies to FOG 1.6 and later
>The snapin backend needs fog-agent 0.1.45 or later. An older fog-agent
>reports the entry as `cannot_run: this agent has no snapin backend`.

#### Fields on the edit page

These fields belong to the **Snapin** backend. Each one has the help text
"Snapin backend only." An entry on another backend ignores them.

| Field | Meaning |
|---|---|
| Install snapin | Required. The snapin that installs the package and runs it again for a new revision |
| Uninstall snapin | Optional. The snapin that removes the package. Required when the **State** is *Absent*. **None** means no uninstall snapin |
| Detection type | `registry`, `fileversion`, `msi` or `script`. See [[#Detection rules]] |
| Detection value | The value of the rule. Required. At most 65,535 bytes |
| Revision | A whole number. Start at 1 and raise it to run the install snapin again |

Set the other fields as follows:

- **Package** is your own id for the package, for example `acme-vpn`. It must
  be unique among the Snapin entries. The comparison ignores case.
- **Version** is empty for any version, or an exact version. FOG refuses
  `latest`, because a snapin has no source to track.
- **Source** is not used.
- **Timeout** applies to the install snapin and to the uninstall snapin. The
  timeout, the OS filter and the reboot or shutdown action of the snapin are
  not used.

FOG checks these rules at every save, in the web page and in the REST API. A
save that breaks one rule shows its message:

| Message | Cause |
|---|---|
| A snapin entry needs an install snapin. | No valid install snapin |
| A snapin entry needs a detection rule. | The type is not one of the four, or the value is empty |
| The detection rule is too long. | The value is more than 65,535 bytes |
| A snapin entry has no source to track; set an exact version or leave it empty. | The version is `latest` |
| An absent snapin entry needs an uninstall snapin. | The **State** is *Absent* and no uninstall snapin is set |
| Another snapin entry already uses this package id. | The package id is not unique |

If you delete a snapin that an entry uses, the entry keeps its other fields
and loses that link. The agent then reports `cannot_run` for the action that
needs the snapin. Later saves of the entry, such as a host assignment, still
work.

#### Example: Acme VPN

The package is a PSAppDeployToolkit folder, zipped as a snapin pack named
"Acme VPN PSADT". The deployment script writes
`HKLM\SOFTWARE\Acme\VPN\Version` when it finishes.

1. Create the snapin "Acme VPN PSADT" as a snapin pack, and upload the zip.
2. In FOG 1.9 and later, open the **Software** list and click **Add**. In
   earlier versions, go to **Software → Create New Software**.
3. Set **Software Name** to `Acme VPN`, **Backend** to *Snapin* and **Package**
   to `acme-vpn`.
4. Set **Install snapin** to "Acme VPN PSADT".
5. Set **Detection type** to `registry`. Set **Detection value** to
   `HKLM\SOFTWARE\Acme\VPN\Version`.
6. Set **Revision** to `1`. Click **Create**.
7. On the group "Lab", open the **Software** tab. Link "Acme VPN". Click
   **Save changes**.

At the next poll, each host in Lab reads the value. A host without the value
downloads and runs the snapin. A host with the value runs nothing. To roll out
a change to the package, upload the new zip, then raise the **Revision** to
`2`. Each host that applied revision 1 runs the snapin again.

#### How the package reaches the host

The host downloads the snapin file from the FOG server, which reads it from
the storage nodes. The host needs no Internet access and no share
credentials. The host downloads only the snapins of an enabled entry that
the host receives. A snapin of any other entry, and a snapin of a disabled
entry, answers "not found". The agent checks the sha512 of the file before it
runs it.

The agent unpacks the file into a work folder and deletes the folder after
the run. Nothing stays on the host, and nothing goes into a captured image.

A **disabled** install snapin is treated as missing. The agent reports
`cannot_run` for the action that needs it.

#### Unassigning and removing

Unassigning a snapin entry does not uninstall the package. The host stops
receiving the entry, and the snapins of the entry answer "not found" to that
host. To remove the package, set the **State** to *Absent* first. The entry
needs an uninstall snapin for that. Unassign the entry after the hosts report
the package as removed.

Return codes, reboot handling, assignment to hosts, groups and bundles, and
the status pages work as for the other backends.

#### Detection rules

| Type | Value | Present when | Version |
|---|---|---|---|
| `registry` | `HKLM\<key>\<value name>` | The value exists, in the 64-bit view, else the 32-bit view | The string data, or a DWORD or QWORD in decimal. A value of another type counts as present, with no version |
| `fileversion` | An absolute path. Environment variables are expanded | The file exists | The file version resource as `a.b.c.d`. Empty when the file has none |
| `msi` | A product code `{GUID}` | `SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\{GUID}` exists, in the 64-bit view, else the 32-bit view | The `DisplayVersion` of that key |
| `script` | Script text | The script exits 0 | The first non-empty line of the script's output, trimmed, at most 64 characters |

- `registry`, `fileversion` and `msi` work only on Windows. On another OS they
  report the error "detection type <type> needs Windows".
- A `registry` rule reads `HKLM` only. `HKEY_LOCAL_MACHINE` is accepted as the
  long name. Any other hive is an error. A trailing backslash names the
  default value of the key. There is no `HKCU` rule, because the agent runs as
  SYSTEM.
- A malformed `{GUID}` is an error. An unknown type is an error. A path in a
  `fileversion` rule that is a folder is an error.
- The `msi` rule reads the Uninstall key only.
- A `script` rule runs with a limit of 60 seconds. A non-zero exit means the
  package is absent. A timeout, an empty script, or a script that cannot start
  is an error. A pass that is cancelled during the script is also an error, not
  "absent".
- On Windows the script runs in Windows PowerShell
  (`-NoProfile -NonInteractive -ExecutionPolicy Bypass -File`). Elsewhere it
  runs with `/bin/sh`. The agent writes the script under `software-snapins` in
  its state directory and deletes it after the run.

A detection error affects only its own entry. The entry reports
`cannot_run` with the error as its details.

#### How the agent converges a snapin entry

An empty version means any version. An exact version is compared with the
detected version, and a difference runs the install snapin. `latest` is
refused, because a snapin has no source to track.

The agent checks each snapin entry in this order. The first check that fails
reports `cannot_run`, and nothing runs:

| Check | Details it reports |
|---|---|
| A second entry has the same package | `duplicate package id <package>` |
| The version policy is `latest` | `a snapin entry cannot track latest` |
| The backend is not wired | `snapin backend not wired` |
| Detection fails, or the server sent no snapin object | The error, for example `the server sent no snapin payload` |

The result of the snapin maps to the report of the entry:

| Snapin result | Report |
|---|---|
| The payload never arrived | `cannot_run`, `download failed: …` |
| Hash mismatch | `cannot_run`, `hash mismatch: …` with the details of the snapin, which give both hashes |
| Timeout | `timeout` |
| `cannot_run` | `cannot_run`, with the details of the snapin |
| The snapin ran | `installed`, `upgraded` or `removed`, with the exit code of the program |

A missing install snapin reports `cannot_run` "the install snapin no longer
exists". A state of *Absent* with no uninstall snapin reports `cannot_run`
"this entry has no uninstall snapin". After an uninstall that exits 0, the
agent runs the detection rule again. If the rule still detects the package,
the entry reports `timeout`, not `removed`.

#### Revisions and adoption

The agent keeps the revision that each snapin entry applied in its
`config.json`, as `software_revisions`. The map holds the entry id and the
revision. The server does not keep it, because a status write from the agent
must not move the desired-state revision.

- A detected package whose record is below the revision of the entry runs the
  install snapin again. It reports `upgraded`, even when the version did not
  change.
- A detected package with **no** record runs nothing and reports `converged`.
  The agent records the current revision. This is adoption. A re-imaged PC, a
  reinstalled agent, or a PC that already has the application does not run
  every installer at the same time.
- After the server answers, the agent records the revision when the outcome is
  `success` or `reboot` and the status is `installed`, `upgraded` or
  `converged`. It deletes the record after a `removed` report with the outcome
  `success`. A failed outcome changes nothing, so the next check runs the
  snapin again.
- The agent drops the record of an entry that is no longer a snapin entry.

>[!tip]
>A re-imaged PC that must apply a new configuration needs that configuration
>in the detection rule, for example a registry value that the package script
>writes. Adoption trusts the rule.

#### Exclusive management

A snapin backend has no list of installed packages. Under the **Exclusive**
level, the agent never removes a snapin package. It logs that the protected
set is unknown.

### What the agent does not do

- The agent does not install Flatpak, `snapd` or WinGet, and it does not add
  remotes or sources. A host without the tool reports `cannot_run` and gives the reason.
  The agent checks again at every poll, so the entry converges soon after you
  install the tool. Only Chocolatey has an optional bootstrap.
- The agent does not run a backend on the wrong OS. A Flatpak entry on a
  Windows host, for example in a mixed group, reports `cannot_run` with
  "flatpak runs only on Linux". Use a separate group for each OS to keep the
  reports clean.
- Homebrew (macOS) is not a backend yet.

## Creating a software entry

In FOG 1.9 and later, open the **Software** list and click **Add**. In earlier
versions, go to **Software → Create New Software**. The fields are:

| Field | Meaning |
|---|---|
| Software Name, Description | For you |
| Backend | Chocolatey, WinGet, Flatpak, Snap or Snapin. See [[#Backends]] |
| Package | The id the package manager knows, for example `googlechrome` or `7zip` for Chocolatey, `org.videolan.VLC` for Flatpak, `code` for Snap. For Snapin, your own unique id, for example `acme-vpn` |
| Version policy | **Any version**: present, whatever version is there. **Latest (upgrade at each check)**: `choco upgrade` at every check. **Pinned**: install exactly this version, and reinstall if the machine has another. Chocolatey only: Flatpak and Snap refuse a pinned entry at save |
| Version | Required for a pinned entry |
| State | **Present** or **Absent**. Absent removes the package if it is installed and does nothing otherwise |
| Source | Optional. For Chocolatey, passed verbatim as `--source`, for an internal feed or a folder. The community feed rate-limits fleets, so a shop with more than a handful of machines wants its own. For Flatpak, the remote name. For Snap, the channel |
| Extra arguments | Extra switches for the backend command, for example `--classic` for Snap |
| Timeout | Seconds before the agent gives up on one operation. 0 for none |
| Return Codes | Which exit codes mean success, retry, reboot required, or failure, in the same `code=class` form as snapins. Chocolatey's `350` (pending reboot) and the MSI `1618` (another installer running) are handled by default. A Windows exit code above `2147483647` can be written either way: `4294967295=failed` and `-1=failed` are the same code. The snapin-only class `reboot_rerun` has no effect here, see [[management/web/snapins#Installers that reboot mid-install\|Installers that reboot mid-install]] |
| Enabled | Disabled entries are not sent to any host |
| Stop snapins if this fails | Off by default. When it is on and this entry fails, the host's snapins wait until the entry succeeds. See [[#Software runs before snapins]] |
| Cache on this server | WinGet only, off by default. The FOG server downloads the installer once, and hosts download it from the FOG server. Public `winget` packages only. See [[#Caching the installer on the FOG server]] |
| Install snapin, Uninstall snapin, Detection type, Detection value, Revision | Snapin backend only. See [[#Fields on the edit page]] |

## Assigning it

Assign entries on a host's **Software** tab or a group's, in order. Each tab
has one grid. A host's set is its own entries followed by each group's,
deduplicated by entry. If the same entry is assigned twice with different
policies, the first assignment wins and the host's tab says so.

The grid has these columns:

| Column | What it shows |
|---|---|
| **#** | The order. Drag the handle, or use the up and down arrows. Only entries linked here get a number |
| **Software**, **Package**, **Backend** | The entry |
| **Action** | **Inherit**, **Install** or **Uninstall**. On a host, the action the agent gets and where it comes from show beside it: *this host*, *group X*, or *package default* |
| **Last result** | Host only. The agent's last status for the entry, and when it was checked |
| **Remove** | Removes the link. See [[#Removing an entry from a host or a group]] |

On a host, the grid also lists the entries that come only from its groups.
Their **#** cell is empty. Set an action on one of them to link it to the
host with that action.

Use **Link software** to add entries, and **Create New Software** to make a
new entry and link it. In FOG 1.9 and later, **Create New Software** is in the
menu of the **Link software** button. Nothing changes until you click
**Save changes**. The **Unsaved changes** badge shows that an edit is waiting.

A host gets one entry for each backend and package. When two enabled entries
name the same package, the first one in that order applies and the other one
is not sent. So an Absent entry assigned to a host overrides a Present entry
for the same package from one of its groups. Builds before this rule sent
both entries; see
[Software Installs and Uninstalls on Every Check](https://docs.fogproject.org/en/latest/kb/troubleshooting/software-installs-and-uninstalls-repeatedly/).

To give the same list of entries to many groups or hosts, put the entries in
a bundle and grant the bundle. See [[bundles|Bundles]].

### Install or uninstall on one host or one group

The entry's **State** applies everywhere the entry is assigned. A host or a
group can override it for itself, without a second entry:

- Open the host's or the group's **Software** tab.
- Set the entry's **Action** to **Install** or **Uninstall**. **Inherit**
  sets nothing. On a group, the Inherit option reads **Not set**.
- Click **Save changes**.

FOG uses the first state that is set, in this order:

| Order | Where | Applies when |
|---|---|---|
| 1 | The host's own assignment | It is set to Install or Uninstall |
| 2 | The host's groups, in group order | The first group that sets Install or Uninstall |
| 3 | The entry | No host or group sets a state |

An assignment that sets nothing does not hide a group. A host that has the
entry assigned directly, left on **Inherit**, still follows its groups.

Example: the *Classroom* group installs `everything` on every member. To
remove it from one PC, open the PC's **Software** tab. The `everything` row
shows *Install (group Classroom)*. Set its **Action** to **Uninstall**, then
save. The other PCs keep the package. To undo, set the PC's row back to
**Inherit**.

### Remove a program from Installed Software

>[!info] Applies to FOG 1.9 and later

Open the host's **Installed Software** tab. Select the rows of one or more
programs, for the relevant operating system, and click **Remove** below the
list. The dialog has one line for each program. In each line, choose the existing
software package that manages that program. The dialog counts how many programs
it can remove. Confirm with **Remove**. It sends only the lines with a package.
You need permission to edit the host and view the software catalog.

FOG sends one request for each program, and then shows one message. It names each
program that FOG refused, with the reason. The refused lines stay in the dialog,
so you can try again. **Cancel** stops the requests that FOG has not sent yet.

FOG sets each chosen package to **Absent** on this host. That direct assignment takes
precedence over **Present** from a group or bundle. The agent uninstalls the
package on its next software reconciliation if the package is present. If the
agent already finds it missing, it reports `converged`. Check **Software
Status** for the agent's result. The inventory updates when the agent reports
the installed list again.

FOG remembers your selection for that inventory source and program name. The
picker can suggest the same package on another host. Confirm **Remove** on
that host to apply it there.

Eligible choices include WinGet on Windows and custom Windows Snapin entries
with an enabled, Windows-only uninstall snapin and native Registry, MSI, or
file-version detection. The backend or detector limits where the host's
policy can act on a dual-boot system.

The Linux inventory reports dpkg and RPM packages. FOG cannot remove those
packages through this picker. Use the host's **Software** tab to set a managed
Flatpak or Snap package to **Absent**.

To stop enforcing removal, edit or remove the direct assignment on the host's
**Software** tab. Check the effective policy afterward because an inherited
**Present** assignment can apply again.

### Removing an entry from a host or a group

Removing a link does not uninstall the package. So **Remove** asks which
result you want:

- **Stop managing (leave installed)** removes the link. The package stays on
  the PC, and the agent stops checking it.
- **Uninstall from this host** sets the action to **Uninstall** and keeps the
  link. After the agent reports `removed` or `converged`, the row shows
  **Remove link**. Click it, then save, to drop the row.

To remove several entries, select their rows and click
**Remove selected**. Before FOG 1.9, select their checkboxes instead. The same choice applies to all of them. If a group still
grants an entry, the row stays on the host as inherited after the save.

On an **Exclusive** host, **Remove** does not offer **Stop managing**. An
Exclusive host uninstalls a backend package it no longer gets. See
[[#Software management level]].

### Software management level

> [!note]
> Applies to FOG 1.6 and later, with a fog-agent that supports the Exclusive
> level. An older agent treats an Exclusive host as Assigned.

The level works like the printer management level. Each host has its own
level. A group never sets it, but group mass edit can write it to every
member.

| Level | What the agent does |
|---|---|
| **Assigned** (default) | It installs and uninstalls only the entries the host gets. A package FOG never assigned is left alone |
| **Exclusive** | It also uninstalls every package its backends (Chocolatey, Flatpak, Snap) installed that the host does not get. WinGet packages are never removed this way |

Exclusive never touches software outside the backends. Programs that the
Windows registry or `dpkg` lists stay. The agent also keeps:

- Chocolatey itself and its `chocolatey-*.extension` packages
- the dependencies of each assigned package, read from its nuspec
- snap bases, `core`, `snapd`, and the content snaps an assigned snap uses
- Flatpak runtimes (the agent lists apps only)
- the apps the OS shipped with: the snaps in the snapd seed (on Ubuntu
  Desktop, for example Firefox, App Center and Firmware Updater), and the
  Flatpak apps named in `preinstall.d`. A distro that bakes Flatpak apps into
  its image without a `preinstall.d` entry is not recognized, so check the
  preview, and assign any such app the host should keep
- the packages of **disabled** entries: disabling an entry stops FOG acting
  on it, it does not remove the package

The agent removes nothing for a backend on a pass where something is wrong:
an assigned package failed to install, the backend reported `cannot_run`, or
a nuspec or snap command could not be read.

To set the level:

- Open the host's **Software** tab.
- In **Software Management Level**, select **Exclusive**.
- Read the preview. It lists the packages Exclusive would remove, from the
  agent's last report and the saved assignments. The count is an upper
  bound, because only the agent can see dependencies and the apps the OS
  shipped with. On Ubuntu, for example, Firefox can be listed but is kept.
  The preview also names
  the backends that have not reported yet.
- Click **Update**.

Save or undo any grid change before you change the level. The page refuses
the level change while the grid has unsaved edits.

Example: a lab host gets `7zip` and `vlc` from Chocolatey. Someone installs
`googlechrome` with `choco install` by hand. On an Exclusive host, the next
check uninstalls `googlechrome`. On an Assigned host, it stays.

The host's **Software Status** tab shows, per entry, what the agent
reported: the status, the installed version, and when it was checked. It
lists only the entries the host gets now. A row for an entry the host no
longer gets (removed, its group left, or replaced by another entry for the
same package) stays in the database but is not shown.

An image deploy clears the host's Software Status rows. The rows describe
the machine that the deploy overwrote, so the tab is empty until the agent on
the new install reports. Nothing installs again because of this. The agent
decides what to install from the package manager, not from these rows. A FOG
server released before this change keeps the old rows after a deploy.

| Status | Meaning |
|---|---|
| `converged` | Already in the desired state; nothing was done |
| `installed`, `upgraded`, `removed` | The agent changed it on this check |
| `reboot` | The installer wants a reboot. Handed to the reboot coordinator as a normal, non-forced reason, so it waits for the user to log off |
| `retry` | A transient failure, usually another installer holding the MSI mutex. Tried again at the next re-check |
| `failed` | The installer returned a failure code; the details column has its output |
| `cannot_run` | The backend is missing, is not executable, or does not run on this OS. The details column gives the reason |

## When it runs

The agent converges the software set when the assignment changes and
otherwise every **Re-check Interval** seconds (`FOG_SOFTWARE_DRIFT_INTERVAL`,
default six hours). Each check lists what each backend has installed once, then
walks the entries in order, one at a time, sharing the agent's single run
queue with snapins so two installers never run at once from FOG's side. A
host that is converged and stays converged reports once per check, which is
also the heartbeat the Software Status tab shows. Keep the interval in hours:
every check runs the package manager against every entry.

### Software waits for a rename or a domain join

A freshly deployed host usually gets a new name and a domain join, and both
finish at a restart. The agent does not run software while that restart is
pending. The snapins wait with it. Its log says
`software: deferred; a rename or domain join is waiting for its restart`.
After the restart, the first check-in runs the software set under the new
name, in the new domain. It does not wait for the **Re-check Interval**.

The wait protects two kinds of installer:

- An installer that keeps working after it exits. For example, an antivirus
  MSI can return in seconds and then download the real product. A restart in
  that window leaves the install half done, while the result still says it
  succeeded.
- An installer that registers the machine name with a management console.
  Before the restart, it would register the image's name.

The join runs before the software for the same reason: its restart is then
known before the software runs. A join that fails asks for no restart, so the
software runs as usual.

The software also waits before the join starts. The FOG server can hold a
join for a few check-ins, for example while it waits for the agent's fresh
view of the domain. During that hold, if the machine's name is not yet the
host's name, the agent knows a rename is coming. It logs
`software: deferred; the server has not renamed this machine yet` and runs
nothing. A host whose name already matches is never held this way.

> [!warning] A renamed PC in use gets no software and no snapins until it restarts
> The wait and the restart come together. The agent cannot install safely
> before the rename or join restart, so it installs nothing until that
> restart happens.
>
> - On a fresh deploy nobody is logged in. The restart happens at once, and
>   the software runs on the next check-in.
> - On a PC that someone uses, the restart waits for every user to log off.
>   Until then, the agent installs no software and runs no snapins on that
>   PC. That includes an urgent package or snapin you assign meanwhile.
> - The agent log shows the wait on each check-in:
>   `software: deferred; a rename or domain join is waiting for its restart`.
> - A PC whose name is not yet the host's name, and whose join the server
>   holds, also waits. An example is a PC that cannot reach a domain
>   controller. Its log says
>   `software: deferred; the server has not renamed this machine yet`. It
>   waits until the join can run. This wait has no time limit: an off-site
>   laptop gets no software and no snapins until it reaches a domain
>   controller and is renamed.
>
> To end the wait, do one of these:
>
> - Restart the PC, or have its user log off.
> - Turn on **Enforce Hostname | AD Join Reboots** on the host. The agent
>   then warns the logged-in user and restarts after the grace period
>   (`FOG_GRACE_TIMEOUT`).
>
> A host with no software assigned is not affected. Its snapins run as
> before.

The FOG Agent carries this rule. An older agent runs the software before the
rename and join restart. FOG Agent 0.1.30 waits for the restart. The wait
before a held join needs a later agent, 0.1.37 or newer.

## Software runs before snapins

When a host has both software and snapins to run, the agent always runs the
software set first, then the snapin queue. So a snapin can rely on the
packages that are assigned to the same host. The usual case is a final
Sysprep snapin that shuts the machine down for capture: it must not run
before Chocolatey has finished.

By default, a failed software entry does not stop the snapins. The failure
shows on the Software Status tab, and the entry is tried again at the next
re-check. That suits a host where the snapins do not depend on the package.

Turn on **Stop snapins if this fails** for an entry that a snapin depends on.
Then, when that entry's result is `failed` or `retry`:

- The agent does not run the snapin queue on that check-in. Its log says
  `snapin: waiting; <package> did not install and is marked to stop snapins`.
- The snapin tasks stay queued. Nothing is cancelled.
- At the next check-in, the agent runs the software set again first. When
  the entry succeeds, the snapins run in their usual order.

A `reboot` result does not stop the snapins: the install finished and only
wants a restart.

The two failure controls are separate, and each one answers its own question:

| Control | Where | What it stops |
|---|---|---|
| **Stop snapins if this fails** | on the software entry | every snapin for a host where that entry fails |
| **Abort snapin sequence on failure** | on the snapin task, when you create it | the rest of that snapin queue, after one snapin fails |

For an image-capture build, turn on the first one for each package the image
needs. Then turn on the second one when you queue the snapins, so Sysprep does
not run after a failed configuration snapin.

Either side gives you the order. A FOG server that has this change tells
every agent to run software first, and an agent that has it runs software
first even with an older server. The **Stop snapins if this fails** field
needs both: an older agent ignores it, and an older server does not send it.

### Snapins that must run before software

Some snapins must run before a package installs. For example, security
software can block PowerShell once it is installed, so a PowerShell snapin
must run first. Turn on **Run before software** on that snapin, under
**Snapins → the snapin → General**. It is off by default.

With it on, the agent works in three steps on each check-in:

| Step | What runs |
|---|---|
| 1 | snapins marked **Run before software**, in their queue order |
| 2 | the host's software set |
| 3 | every other snapin, in its queue order |

- The flag is on the snapin, so it applies on every host and in every group
  that gets the snapin.
- If a step 1 snapin has not finished, for example it got `retry`, the
  software and the step 3 snapins wait until the next check-in.
- If a step 1 snapin fails in a task with **Abort snapin sequence on
  failure**, the step 3 snapins do not run. The software still runs, because
  the abort is about snapins only.
- **Stop snapins if this fails** holds only the step 3 snapins. A step 1
  snapin has already run by then.

**Run before software** needs both the FOG server and the FOG Agent to carry
it. An older agent ignores the flag and runs the snapin after the software.

## Reports

**Reports → Software Report** is the fleet view: every host and entry with
its status and installed version, filterable, so "which machines are not on
the latest Chrome" is one page. **Reports → Installed Software** is the other
side, everything the operating system says is installed, whether FOG put it
there or not; it comes from the agent's facts and is documented on
[[management/web/fog-agent#what-the-agent-reports|The FOG Agent]].

## Software Overview

>[!info]
>Applies to FOG 1.7.0 and later.

**Software** → **Overview** is a summary page for one software entry at a
time. Use it to see which hosts the entry reaches and what each host reported.

-   The left list shows the software entries, with the number of hosts each
    entry targets. Type in the search box to filter the list by name. The list
    shows up to 200 entries at a time.
-   Click an entry to show its summary on the right. The summary refreshes
    every 10 seconds.

The page needs the same permission as **List All Software**.

When site scoping is on, the page counts only hosts in your sites. Software
entries themselves are not limited by site.

The summary shows:

| Item | What it shows |
|---|---|
| The line under the name | The backend, the package, the desired state (Present or Absent), the version, and whether the entry is enabled. |
| Hosts Targeted | The hosts the agent is sent this entry, directly or through a group. |
| A tile for each status | How many targeted hosts last reported that status. |
| Installed Versions | The versions that targeted hosts report as installed, with the number of hosts for each. It shows the 10 most common versions. |
| Hosts | Each targeted host: its status, the installed version, the exit code, and when it last checked. Hosts with a problem come first. The table shows up to 200 hosts. |

The status tiles are:

| Tile | Meaning |
|---|---|
| Not reported yet | The host has not reported on this entry since it was assigned. |
| Converged | The host already matched the entry. The agent changed nothing. |
| Installed, Upgraded, Removed | The agent made that change on its last run. |
| Reboot | The change waits for a restart. |
| Retry | The agent tries again on its next run. |
| Failed, Timed Out, Cannot Run | The agent could not apply the entry. Read the exit code in the **Hosts** table. |

A host that reports a status FOG does not know shows **Other** in the
**Hosts** table. No tile counts it.

The number in the left list can be higher than **Hosts Targeted**. This
happens when another enabled entry has the same backend and package. The agent
gets only one of the two entries on a host, the one linked first. **Hosts
Targeted** leaves out the hosts that get the other entry. The left list does
not.

### Clickable counts

>[!info]
>Applies to FOG 1.8.x and later.

On **Software** → **Overview**, the **Hosts Targeted** tile and each status
tile are buttons. Click one to open a small dialog that lists the hosts the
tile counts, sorted by name. A status tile lists the targeted hosts in that
status. Each name links to the edit page of the host. The list is read-only and
scrolls. Close the dialog to stay on the page.

A count of 0 is not a button. A tile is a button only when you hold the view
permission for hosts (`host.view`). When site scoping is on, the list shows
only the hosts in your sites.
