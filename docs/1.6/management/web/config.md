---
title: Fog Configuration
aliases:
    - Fog Configuration
    - Fog Config
description: Documentation on the configuration settings in the web ui
context_id: config
tags:
    - in-progress
    - management
    - web-management
    - web-ui
    - config
---

# Fog Configuration

much more content is needed here

## Certificates

The Certificates tab has its own page: [[management/web/certificates|The Certificates Page]].

## Multicast Settings

The settings under **FOG Settings → Multicast Settings**
control how many multicast sessions may run at the same time, which ports and
addresses they use, and how long a session waits for its clients before it starts
transmitting.

`FOG_MULTICAST_PORT_OVERRIDE` in particular used to force every session onto a
single port; it is now a comma separated pool of base ports, and **each port in
the list is one session that can run concurrently**. A single port still works
and behaves as a pool of one. (This changed on both the 1.6 and current 1.5.x
lines — it is not something that distinguishes them.)

These are documented in full, with their upgrade implications, on the
[Multicast Sessions](multicast.md) page.

## Boot PINs

**FOG Configuration → Boot PINs** lists every PIN requested for a multicast
session or for an image. It shows the scope (**Multicast session** or
**Image**), the target (the session or the image), who requested the PIN, when
it was created and expires, and its state. You can revoke PINs here. The page
needs the `task.task` permission. A user with the `bootpin.reveal` permission
can also click **Reveal** to show an active image PIN again. See
[[1.6/management/web/images#Show a PIN again|Show a PIN again]]. See
[[1.6/management/web/multicast#Join by PIN|Join by PIN]] and
[[1.6/management/web/images#Deploy Image by PIN|Deploy Image by PIN]].
The **Created** and **Expires** times show in your display time zone. The length
of a PIN and its default lifetime are set by `FOG_BOOT_PIN_LENGTH` and
`FOG_BOOT_PIN_MINUTES` under **FOG Settings → Multicast Settings**. The person
who requests a PIN can give it a different lifetime, up to
`FOG_BOOT_PIN_MAX_MINUTES` (default 1440).

## Network Services

**FOG Configuration → Network Services** shows the network state of this FOG
server. The page is read-only. It changes no setting and restarts no service.
The page needs the `settings.view` permission.

The **Network Interfaces** table lists each interface with its MAC address,
its state (up or down), and its IPv4 and IPv6 addresses with the prefix length.
A **FOG interface** badge marks the interface that the installer configured.

>[!info] Applies to FOG 1.6.2 and later

When FOG manages DHCPv4 or DHCPv6, the page checks the interface that DHCP is
set to listen on. A warning shows above the table in these cases:

| Warning starts with | Cause | What to do |
|---|---|---|
| "DHCP is set to listen on eth0, but this server has no interface with that name." | The interface was renamed or removed after the install. | Run the installer again and choose the interface. |
| "DHCP is set to listen on eth0, but that interface is down." | The interface is disabled (administratively down). An unplugged cable does not cause this warning. | Bring the interface up, for example with `ip link set eth0 up`. |
| "DHCP is set to listen on eth0, but eth0 does not have the FOG server address …" | The FOG server address moved to another interface, or it changed. | Clients that boot from this DHCP server are sent to an address that the interface does not have. Run the installer again with the correct interface and address. |

The **Services** table has one row for each network service that PXE boot and
imaging use:

| Service | Port |
|---|---|
| DHCPv4 | UDP 67 |
| PXE proxy (boot server) | UDP 4011 |
| DHCPv6 | UDP 547 |
| DNS | UDP 53 |
| TFTP | UDP 69 |
| HTTP | TCP 80 |
| HTTPS | TCP 443 |
| IPv6 Router Advertisement | none |

- **Status** shows whether a program on this server has the port open now.
  The status comes from the sockets the server holds. A program other than
  FOG's can hold the port, for example a second DHCP server.
- **Listening on** shows the addresses that the port is open on. `0.0.0.0`
  and `::` mean all addresses.
- **Managed by** shows whether FOG's installer configured the service, and
  with which engine (dnsmasq, Kea, or ISC DHCP). "Not managed by FOG" means
  the installer did not set up that service. An external DHCP server is an
  example.
- A router advertisement is not a socket, so its row shows no status. Its
  **Managed by** column shows whether fog-dnsmasq sends router advertisements,
  and in which mode.

>[!note] "Unknown — re-run the installer"
>This page reads the DHCP, DNS and RA settings from `/opt/fog/.fognetwork`,
>which the installer writes. (FOG 1.6.1 used `/opt/fog/.fognetwork.pub`; the
>installer removes that file now.) A server updated only by a web-tree copy does
>not have the file yet. Run `installfog.sh` or `updatefog.sh` once, and the
>DHCP, DNS and RA rows show the real value. See
>[[1.6/management/server/install-fogsettings#`DHCP_` — FOG acting as a DHCP server|the DHCP settings]].

## DHCP Leases

**FOG Configuration → DHCP Leases** lists the leases of the DHCP service that
FOG's installer manages: fog-dnsmasq, Kea or ISC DHCP. It shows a lease from a
DHCP server that FOG did not set up only if that server is also one of these
three. The page needs the `settings.view` permission.

Each row shows the address, the MAC address (IPv4) or DUID (IPv6), the
hostname the client sent, when the lease expires, and the FOG host:

- **A host name** is the FOG host that has that MAC address. Click it to open
  the host.
- **Unregistered** means no FOG host has that MAC address.
- **Not in your sites** means a FOG host has that MAC address, but it is not
  in a site you can see.

IPv6 leases show a DUID, not a MAC address, so they never match a host.

### IPv4 pool usage

>[!info] Applies to FOG 1.6.2 and later

Above the table, the page shows how full the IPv4 DHCP range is, for example
"IPv4 pool 192.168.1.100 to 192.168.1.200: 37 of 101 addresses leased (36%)."
A bar shows the same number. It is green below 75%, yellow from 75%, and red
from 90%.

- The count includes each address in the range that has a lease that has not
  expired. A lease that never expires counts.
- A reservation counts only when its client holds a lease. On ISC DHCP a
  reservation is outside the range, so it never counts.
- The line does not show when FOG does not manage DHCP, in dnsmasq proxy mode,
  or when the range is not set.
- The count comes from the leases that FOGNetworkServices last read, so it can
  be up to one read interval old.

### Where the leases come from

The web server often cannot read the lease files. Kea keeps its directory
closed to other users, and SELinux stops the web server from reading the DHCP
state files. So the **FOGNetworkServices** service reads the files as root and
copies the leases into the database. The page reads the database.

| Setting | Meaning |
|---|---|
| `FOGNETSERVICESSLEEPTIME` | Seconds between reads. The default is 60. |
| `FOGNETSERVICESLOGFILENAME` | The service log, `fognetworkservices.log` by default. |
| `FOGNETSERVICESLASTREAD` | When the service last finished a read. The service writes it. Do not change it. |

The page shows **Last read** from `FOGNETSERVICESLASTREAD`. The settings cache
can make that time up to five minutes old.

If `/opt/fog/.fognetwork` is missing or holds no valid setting, the service
keeps the leases it has and logs "The network settings file is missing or gives
no settings, so the leases are not updated". Run the installer once to write the
file.

- The service runs on the master FOG server only. A storage node does not read
  its leases.
- For Kea, the service also reads the `.2` and `.1` files that Kea's hourly
  lease cleanup leaves, so a lease that did not change since the cleanup still
  shows.
- ISC DHCPv6 leases (`dhcpd6.leases`) are not read.
- The page shows at most 20,000 leases, the ones that expire last. Above that
  it says "Showing the first 20,000 of N leases."

>[!note] The page is empty
>Check these in order:
>
>- **Network Services** must show DHCP as managed by FOG.
>- The FOGNetworkServices service must be running:
>  `systemctl status FOGNetworkServices`.
>- The service log, under **Logging → Log Viewer → Network Services**, says
>  why a read failed. For example, it names a file over the
>  32 MB limit.

### Reservations

>[!info] Applies to FOG 1.6.2 and later

A **reservation** gives one client the same address every time. The
**Reservations** card on this page lists them. To add, edit, enable, disable or
delete one, you need the `settings.edit` permission.

- **Reserve**, on a lease row, opens the form filled from that lease: the MAC
  address for IPv4, the DUID for IPv6, the address, and the FOG host's name.
- An IPv4 reservation is keyed by MAC address. An IPv6 reservation is keyed by
  DUID. A Kea IPv6 lease also records a MAC address, but FOG never uses it for an
  IPv6 reservation.
- The hostname is optional. It uses lowercase letters, digits and `-`, and
  starts with a letter. `ignore` and `infinite` are refused, because dnsmasq
  reads them as keywords.

| Engine | IPv4 | IPv6 |
|---|---|---|
| dnsmasq | yes | yes, with a DHCPv6 range |
| Kea | yes | yes, with a DHCPv6 range |
| ISC DHCP | yes, outside the DHCP range | no |

The page refuses an address that is outside the subnet of the FOG interface,
the network or broadcast address, the FOG server's address, or the router. An
IPv6 address must be in the /64 of the DHCPv6 range. Two reservations cannot
share a client or an address. With dnsmasq in proxy DHCP mode, nothing can be
reserved.

#### What happens when you save

The web server never writes a DHCP file. On each pass, the FOGNetworkServices
service:

- checks every enabled reservation again against the current Network Settings;
- writes `/opt/fog/.fogreservations` only if the result differs from the file,
  and keeps the old file as `/opt/fog/.fogreservations.bak`;
- runs the installer's own DHCP steps, which add the reservations to the
  DHCP configuration and restart the DHCP service.

If the DHCP steps fail, the service puts back the old file and runs them again.

Each reservation shows its state:

| State | Meaning |
|---|---|
| Pending | Saved. The service has not applied it yet. |
| Applied | The DHCP server has it. |
| Failed | Not applied. The message says why. |

A reservation that failed the check again, for example because the DHCP range
changed, is tried again on each pass. A reservation whose DHCP steps failed
waits until you edit it, or disable and enable it. Otherwise each pass would
restart the DHCP service.

The next run of the installer reads `/opt/fog/.fogreservations`, so it keeps
your reservations. The service refuses to apply if a user other than root owns
the file or can write to it, as it does for `/opt/fog/.fognetwork`.

## Network Settings

>[!info] Applies to FOG 1.6.2 and later

**FOG Configuration → Network Settings** changes the DHCP, DNS and IPv6 router
advertisement settings that FOG's installer manages. You do not have to run the
installer again to change a pool, a router or a DNS server.

To see the page, you need the `settings.view` permission. To save it, you need
`settings.edit`.

### What you can change

The **Set by the installer** box shows three values that you cannot change on
this page: whether FOG manages DHCP, the DHCP engine (dnsmasq, Kea or ISC DHCP),
and the FOG interface. To change them, run the installer.

The form shows only the fields that the DHCP engine on this server uses:

| Field | dnsmasq | Kea | ISC DHCP |
|---|---|---|---|
| DHCP range start and end (IPv4) | yes | yes | yes |
| Router (IPv4) | yes | yes | yes |
| DNS servers for DHCP clients (IPv4, up to 4) | yes | yes | yes |
| Lease time | yes | yes | yes |
| NTP servers (IPv4, up to 4) | yes | yes | yes |
| DNS search domains (up to 6) | yes | yes | yes |
| DHCPv6 range start and end | yes | yes | no |
| DHCPv6 DNS servers | yes | yes | no |
| Stateless DHCPv6 | yes | no | no |
| SLAAC with the DHCPv6 range | yes | no | no |
| IPv6 router advertisements | yes | no | no |
| FOG DNS (dnsmasq) and Local domain | yes | no | no |

With dnsmasq in proxy DHCP mode, FOG gives out no IPv4 addresses. So the
IPv4 range, router, DNS, lease time, NTP and search domain fields do not show.

Leave a field empty to keep the engine's own value. The lease time is in
seconds, from 300 (5 minutes) to 2592000 (30 days). Empty keeps 6 hours for
IPv4. On Kea and ISC DHCP, the longest lease a client can ask for is twice the
lease time. The IPv6 range uses the same lease time.

Each list is separated by commas, with no spaces, for example
`192.168.1.1,192.168.1.2`. The search domains go to clients as DHCP option 119.

The page cannot be used in these cases:

- FOG does not manage DHCP on this server.
- The server is a storage node. Change the settings on the master node.
- `/opt/fog/.fognetwork` is missing. Run the installer once to write it.

### What the page checks

Each field accepts only its own type: an IPv4 address, a list of IPv4
addresses, an IPv6 address, a list of IPv6 addresses, a number of seconds, yes
or no, a domain name, or a list of domain names. A list must not repeat an
entry. The page refuses a value with a
quote, a space or another character that the field does not use. There is no
free-text field.

The page also checks the values against each other:

- The IPv4 range and the router must be in the subnet of the FOG interface.
  That subnet is the server address and the netmask that the installer saved,
  not the prefix the interface has now.
- The end of a range must not be before its start.
- Give both ends of the IPv6 range, or neither.
- Stateless DHCPv6 and an IPv6 range cannot be used together.
- IPv6 router advertisements need an IPv6 range or stateless DHCPv6.
- The local domain needs FOG DNS to be on.
- SLAAC needs an IPv6 range and IPv6 router advertisements. It cannot be used
  with stateless DHCPv6.

On Kea, clearing the IPv6 range stops and disables `kea-dhcp6`, and moves its
configuration to `<file>.<timestamp>`. FOG does this only when it wrote that
file itself: the file carries `"generated-by": "FOG"`. A `kea-dhcp6`
configuration that you wrote is left as it is. A file that an installer before
FOG 1.6.2 wrote has no marker. Save an IPv6 range once, or run the installer, to
add it.

If a value fails, the page saves nothing. It marks each field that failed.

### What happens when you save

The web server never writes a DHCP file. A save stores a **request** in the
database. The **FOGNetworkServices** service, which runs as root on the master
node, applies the newest request on its next pass, within about 60 seconds:

- It checks the values again.
- It copies `/opt/fog/.fognetwork` to `/opt/fog/.fognetwork.bak`, then writes
  the new values to `/opt/fog/.fognetwork`.
- It runs the installer's own DHCP steps, which write the DHCP configuration
  and restart the DHCP service. These steps are the same ones that
  `installfog.sh` runs.
- If those steps fail, it puts back the old `.fognetwork` and runs them again.
  So the old configuration comes back.

The **Recent requests** table shows each request, who made it, its state and
the service's message:

| State | Meaning |
|---|---|
| Pending | Saved. The service has not taken it yet. |
| Applying | The service is applying it now. |
| Applied | The new settings are live. |
| Failed | The settings were not applied. The message says why. |
| Superseded | A newer save replaced it before the service took it. |

The service applies only the newest request. If you save twice before the
service takes the first request, the first one shows **Superseded**.

The DHCP steps rename the old DHCP configuration file to
`<file>.<timestamp>` each time they run, as the installer does. Remove old
copies when you no longer need them.

The next run of the installer reads `/opt/fog/.fognetwork`, so it keeps what you
saved on this page.

>[!note] "The settings were not applied: ... is not owned by root"
>The service runs the installer's files under `/opt/fog/lib` as root. So it
>refuses to run them if a user other than root can change them. It checks
>`/opt/fog/lib`, `/opt/fog/.fogsettings`, `/opt/fog/.fognetwork`,
>`/etc/fog/fog.conf`, and each directory above them. The message names the
>file and the problem.
>
>From FOG 1.6.2 the installer makes `/opt/fog/lib` and `/opt/fog/utils` owned
>by root, and writable by root only. Before 1.6.2, these copies kept the owner
>of the checkout that you installed from. Run the installer again to reset
>the owners.

>[!note] A request stays failed with "The service stopped while it applied this request"
>The FOGNetworkServices service stopped during an apply, for example at a
>restart. Check **Network Services** to see the state of DHCP now. Then save
>the settings again.

## Email Settings

FOG can send an email when an image task completes. The settings are in:

> FOG Configuration → FOG Settings → FOG Email Settings

| Setting | What it does |
| --- | --- |
| `FOG_EMAIL_ACTION` | Turns the image task completion email on or off. |
| `FOG_EMAIL_ADDRESS` | The recipients. Separate addresses with commas. `${user-name}` becomes the user who created the task, and `${server-name}` becomes the storage node name. |
| `FOG_FROM_EMAIL` | The address on the From line. `${server-name}` becomes the storage node name. If it is empty, FOG uses `noreply@fogserver.com`. |

### Mail command

The **Mail command** row shows the command that PHP uses to send all FOG
email. It is `sendmail_path` in the `php.ini` that PHP-FPM reads, for example
`/usr/sbin/sendmail -t -i`. The row is read-only, because PHP reads that value
only at startup. To change it, edit `php.ini`, then restart PHP-FPM. A PHP-FPM
pool file can also set it, with `php_admin_value[sendmail_path]`. A pool value
overrides `php.ini`.

If the command is not installed, the row shows a red message under the value.
Install a mail server, such as postfix, or point `sendmail_path` at a command
that is installed.

>[!note] FOG_EMAIL_BINARY is removed
>Older builds had a `FOG_EMAIL_BINARY` setting. It never had an effect: PHP
>always used `sendmail_path`. The schema update removes the setting, and the
>**Mail command** row replaces it.

### Bounce address

Each email also has a hidden bounce address (the envelope sender). The mail
server sends failure notices to it, and some relays use it to accept or
refuse a message. FOG does not set it, so it is the mail command's default:
usually the web server account, for example `apache@yourserver`.

To use a different bounce address, add `-f` to `sendmail_path`, then restart
PHP-FPM:

```ini
sendmail_path = /usr/sbin/sendmail -t -i -f fog@example.com
```

### Send a test email

Under the email settings, **Send a test email to** sends one message through
the same path as the image task completion email. Type one or more addresses,
separated by commas, then click **Send test email**. The form shows only to a
user with the `settings.edit` permission. Each send writes an `email.test` row
to the audit log.

| Result | Meaning |
| --- | --- |
| **Test Email Sent** | The local mail server accepted the message. This does not mean it was delivered. Check the inbox. If the message does not arrive, read the mail server log, for example `journalctl -u postfix`. |
| **Test Email Queued, Not Sent** | The mail command is postfix, exim or sendmail, and it accepted the message, but nothing listens on port 25 on this server. The mail server is probably stopped, so the message waits in the queue. Start it, for example `systemctl enable --now postfix`. The same warning shows under **Mail command**. |
| **The mail command ... is not installed or is not executable** | `sendmail_path` names a command that is not there. See [[#Mail command]]. |
| **The mail command refused the email.** | The command ran and failed. The text after it is PHP's reason. |

>[!warning] The test From can differ from the real From
>Both emails leave from the main FOG server, because every client reports
>its task to that server. But `${server-name}` in `FOG_FROM_EMAIL` fills in
>differently. A real image task email uses the name of the storage node that
>served the task, for example `noreply@node1.com`. The test has no task, so
>it uses `fogserver`, for example `noreply@fogserver.com`. A relay can accept
>one and refuse the other. To make the two the same, set `FOG_FROM_EMAIL` to
>a fixed address on your own domain, such as `fog@example.com`.

For more help, see [[kb/troubleshooting/troubleshoot-email|Troubleshooting email]].

## Other Settings

## Table display mode (infinite scroll vs. paging)

>[!info] FOG 1.6
>This setting does not exist on FOG 1.5, which renders management tables with
>an older, different JavaScript table library and has no scroll-mode toggle.
>See the [[1.5/management/web/config|1.5 version]] of this page.

The management list and export tables (Hosts, Images, Snapins, and so on) can
page through records in one of two ways, controlled by a single install-wide
setting:

> Other Settings → FOG Settings → FOG View Settings → FOG_TABLE_SCROLL_MODE

- **infinite** *(default)* — virtual scroll: rows load in chunks as you scroll
  and there is no page-number bar. Best for quickly skimming large lists.
- **paged** — the classic page-number pager with a per-page length selector.

The setting applies to every management table on the next page load. Choose
**paged** if you prefer page numbers, or if infinite scroll doesn't suit your
browser or workflow.

>[!note]
>A few tables — such as the FOG Settings table itself — always use paging
>regardless of this setting, because they are grouped and search-driven.

## Host identity (MAC address vs. firmware)

>[!info] FOG 1.6
>This setting does not exist on FOG 1.5, which identifies a host by its MAC
>address alone.

FOG identifies a booting machine by its MAC address. Because a MAC belongs to
a network interface rather than to a machine, that breaks wherever the
interface is shared or replaced - a USB NIC carried around a bench, a docking
station, a laptop with no onboard Ethernet, a swapped network card. FOG 1.6
can additionally read the machine's SMBIOS identity (system UUID, system
serial, baseboard serial and chassis asset tag) and use it as a second
opinion.

> Other Settings → FOG Settings → General Settings → FOG_HOST_IDENTIFY_SMBIOS

- **Off - MAC address only** - the firmware values are ignored entirely.
- **Log - MAC decides, log disagreements** *(default)* - the MAC still decides
  every question. Whenever the firmware would have answered differently, one
  line is written to the web server error log naming both answers. This mode
  changes no behaviour; it exists so you can find out what your own hardware
  reports before trusting any of it.
- **Enforce - firmware identity wins** - a unique firmware match overrides the
  MAC at boot, and at registration a machine with an unknown MAC whose
  firmware names exactly one host is attached to that host rather than
  registering as a duplicate. Overrides are still logged.

Leave it on **Log** until your own error log tells you your hardware is
trustworthy, then switch. Going back is the same single change.

[[host-identity|Host Identity]] covers the matching rules, the log lines and
how to read them, and a step-by-step procedure for moving from Log to Enforce.

## Boot Image Key Map

It is possible to change the keymap or keyboard layout of the linux boot
image. In order to change the key map, go to:

> Other Settings → FOG Settings → General Settings → FOG_KEYMAP

You can expand the possible values for keymaps below, if left blank it
will default to **us**.

```
azerty
be-latin1
fr-latin0
fr-latin1
fr-latin9
fr
fr-old
fr-pc
wangbe2
wangbe
ANSI-dvorak
dvorak-l
dvorak
dvorak-r
tr_f-latin5
trf
bg_bds-cp1251
bg_bds-utf8
bg-cp1251
bg-cp855
bg_pho-cp1251
bg_pho-utf8
br-abnt2
br-abnt
br-latin1-abnt2
br-latin1-us
by
cf
cz-cp1250
cz-lat2
cz-lat2-prog
cz
defkeymap
defkeymap_V1.0
dk-latin1
dk
emacs2
emacs
es-cp850
es
et
et-nodeadkeys
fi-latin1
fi-latin9
fi
fi-old
gr
gr-pc
hu101
hypermap.m4
il-heb
il
il-phonetic
is-latin1
is-latin1-us
it2
it-ibm
it
jp106
ko
la-latin1
lt.baltic
lt.l4
lt
mk0
mk-cp1251
mk
mk-utf
nl2
nl
no-latin1.doc
no-latin1
no
pc110
pl2
pl
pt-latin1
pt-latin9
pt
ro
ro_win
ru1
ru2
ru3
ru4
ru-cp1251
ru
ru-ms
ru_win
ru-yawerty
se-fi-ir209
se-fi-lat6
se-ir209
se-lat6
se-latin1
sk-prog-qwerty
sk-qwerty
sr-cy
sr-latin
sv-latin1
tralt
tr_q-latin5
trq
ua
ua-utf
ua-utf-ws
ua-ws
uk
us-acentos
us
croat
cz-us-qwertz
de_CH-latin1
de-latin1
de-latin1-nodeadkeys
de
fr_CH-latin1
fr_CH
hu
sg-latin1-lk450
sg-latin1
sg
sk-prog-qwertz
sk-qwertz
slovene
```

## Settings Cache

>[!info] FOG 1.6
>1.5 has no settings cache at all — every setting read hits the database
>directly, every time. See the [[1.5/management/web/config|1.5 version]] of
>this page.

FOG reads its global settings constantly — on every page load, and inside the
background services. To avoid asking the database for the same values over and
over, FOG keeps a short-lived **cache** of those settings. You normally never
need to think about it: settings you change in the web UI take effect as usual,
and cached values are automatically re-read once the cache **TTL** expires
(5 minutes by default).

You can inspect and control the cache at the bottom of:

> FOG Configuration → FOG Settings

### Viewing the cache

At the bottom of the **FOG Settings** page is a read-only cache readout:

| Field | Meaning |
| --- | --- |
| **Keys cached** | How many distinct settings are currently held in the cache. |
| **Hits / Misses / Queries** | For the page you are viewing: how many setting reads were served from the cache (hits) versus the database (misses), and how many database queries that took. A high hit rate means the cache is doing its job. |
| **TTL** | How long, in seconds, a cached value is trusted before it is re-read from the database. |
| **Persistent file** | Whether the shared, cross-request cache file exists and how old it is. While it is present and fresh, a page load is served entirely from it with **no database queries**. Shown as *disabled* only if the persistent file cache has been turned off. |
| **Last flush** | How long ago the cache was last flushed, across all FOG processes. |
| **Cached keys** | The names of the settings currently cached. |

>[!note]
>The Hits / Misses / Queries figures reflect the **page you are currently
>viewing** — reload the page to take a fresh sample. Thanks to the persistent
>file, a normal reload is usually served entirely from cache, so you will
>typically see **0 queries** even though the counters reset each page load.
>Only setting **names** are ever shown here; setting **values** (which can
>include passwords and API tokens) are never exposed.

>[!warning] Sensitive settings
>Passwords, tokens and other secrets are **never written to the persistent
>cache file** — they are always read straight from the database. So those
>particular settings will always show as a query rather than a cache hit, by
>design.

### Flushing and refreshing

Two buttons on the FOG Settings page let you control the cache by hand:

- **Flush Settings Cache** — discards the cached values, so every setting is
  re-read from the database the next time it is needed.
- **Refresh Settings Cache** — reloads all settings from the database right away
  and reports how many were loaded.

Both actions raise a cross-process signal, so **every** FOG process — the web UI
*and* the background services — picks up the change on its next read, not just
the worker that handled your click.

>[!tip]
>You rarely need these. The main reason to use them is when you have changed
>a setting **outside** the web UI — for example directly in the database — and
>want FOG to pick it up immediately instead of waiting up to the TTL
>(5 minutes). Changes made through the web UI do not require a manual flush.

### Automating with the API

The same actions are available through the FOG API for scripting. Like any FOG
API call, they need an authenticated request &mdash; an `Authorization: Bearer`
API token, or the `fog-api-token` + `fog-user-token` pair. See
[[1.6/kb/integrations/api#Authentication]]:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/fog/settings/cache` | Return the cache stats shown above as JSON (names and counters only — never values). |
| `POST` | `/fog/settings/cache/flush` | Flush the cache. Returns `{"status":"flushed"}`. |
| `POST` | `/fog/settings/cache/refresh` | Reload all settings. Returns `{"status":"refreshed","count":N}`. |

## FOG Client Kernel

### Overview

In FOG, there aren't really drivers you need to find and download for
your clients to work, this is because we ship a Linux kernel that has
the majority of hardware device built into it. What this means is if you
have a device that doesn't work with FOG you need to either build a new
kernel yourself or try a newer kernel that has been released via our
kernel updater.

### Kernel Types

We currently build two "lines" of kernels, one called KS or
KitchenSink. This kernel tries to include drivers for as many devices as
possible, sometimes as the cost of performance, and this is the kernel
that we ship with FOG by default. The other "line" is the PS kernel or
the Peter Sykes kernel, which is a based on a config submitted by a
user. This kernel line tries to be faster, but may not include as many
drivers as the KS kernel.

### Updating the Kernel

It is possible to update your client kernel from within the UI of FOG.
To do this perform the following steps:

-   Log into the FOG Management UI.
-   Go to **Other Information**
-   Select **Kernel Updates**
-   Select the Kernel you would like to download, typically the newest
    kernels are on the top of the list.
-   Click the download icon
-   Select a file name for your kernel, to make it the default kernel leave the name as **bzImage**
       * *!!! tip
	    If you set it to a different name, you can set a host to use t in the [[1.6/management/web/hosts#Kernel|Kernel]]
-   Click the **Next** Button
