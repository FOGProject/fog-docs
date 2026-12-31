---
title: Fog installer command line options
aliases:
    - Fog installer command line options
    - installfog.sh options
    - Installer flags
    - 1.6/installation/server/command-line-options
    - command-line-options-versions
description: Every option the FOG installer accepts, what it changes, and which ones are remembered in .fogsettings
context_id: command-line-options
tags:
    - 1_7-changes
    - 1_9-changes
    - installation
    - fog-server
    - configuration
    - certificates
    - secure-boot
---

# Fog installer command line options

>[!info] FOG 1.6
>This page describes FOG 1.6's installer options. FOG 1.5 takes a shorter
>list — no `--install-mode`, no `--netboot-proto`, no `--boot-delay`, no
>`--uefi-bootfile`, and
>`-S`/`--force-https` still carries its pre-1.6 meaning. See the
>[1.5 version](https://docs.fogproject.org/en/1.5/installation/server/command-line-options/) of this page.

The FOG installer takes a lot of options. Most installs need none of them —
the defaults are chosen for the common case, and anything you do pass is
recorded in [[management/server/install-fogsettings|the .fogsettings file]] so an upgrade keeps
it without you passing it again.

>[!note] Options beat the stored value
>The installer reads `.fogsettings` first and applies your command line after,
>so you never have to clear a setting before overriding it. The exception is
>`--install-mode`, which is a preset: it is applied *before* the individual
>options, so those still win over it.

## The four install modes

`--install-mode` sets four settings at once, and is the easiest way to pick a
combination that works. Full reasoning in
[[kb/reference/netboot-transport-and-pki|Netboot Transport and PKI]].

| Mode | `WEB_url_proto` | `BOOT_url_proto` | `PKI_web_cert_publicly_trusted` | `BOOT_rebuild_ipxe_with_my_ca` |
|---|---|---|---|---|
| `standard` *(default)* | https | http | no | no |
| `http-only` | http | http | no | no |
| `public-cert` | https | **https** | **yes** | no |
| `embed-ca` | https | **https** | no | **yes** |

An attended install offers these as a numbered prompt on a machine that has not
had FOG on it before. Under `-y`, on a re-install, or with any of the transport
options below, it does not ask: you get `standard` on a first install unless you
passed something else, and on an upgrade you keep what you already had.

>[!warning] `--install-mode` does not touch the HTTP→HTTPS redirect
>No mode sets or clears `WEB_https_redirect`. A server upgraded from a `-S`
>install keeps its redirect whichever mode you pick, because that setting is
>seeded once from the old `httpproto=https` and is then yours for good. Use
>`--no-https-redirect` to turn it off.

>[!note] The mode is asked once and remembered
>Your choice is stored as `FOG_install_mode` in
>[[management/server/install-fogsettings|.fogsettings]], so `--install-mode` only needs giving to
>*change* it — an upgrade keeps the mode you picked, and the four-mode menu is
>not shown again.
>
>This is also what makes `http-only` stick. `WEB_url_proto` is set back to
>`https` early in every run (443 listens on every install either way), and the
>preset is applied *after* that line — so the mode survives where it previously
>had to be passed again on every upgrade or it silently reverted.
>
>Any of the individual transport options below **clears** the remembered mode,
>because the result is no longer one of the four named shapes. That is
>deliberate: a mode name left in place would have the next upgrade re-apply the
>preset over the very setting you changed.

## Transport options

These are the individual settings the modes above are shorthand for. Any of
them can be given on its own.

| Option | What it does |
| --- | --- |
| `--netboot-proto http\|https` | The protocol iPXE uses to fetch `boot.php`. Otherwise derived every run: `https` when the certificate is public or iPXE was rebuilt with your CA. Passing it explicitly is **remembered as explicit**, so later runs stop re-deriving it |
| `--public-web-cert` | States that the web certificate chains to a **public** root, so iPXE can validate it with no rebuild. Needs an FQDN, not an IP. Also stops FOG re-issuing the leaf |
| `--rebuild-ipxe-with-my-ca` | Recompiles iPXE with the configured CA embedded, for HTTPS netboot behind a **private** CA. The build takes 10–25 minutes but is stamped against the pinned iPXE version and the CA, so it re-runs only when one of those changes. The installer installs the build tools on every run, and checks for them before it changes anything. A missing tool stops the run, with no change made (FOG 1.7.0 and later). See [[kb/troubleshooting/ipxe-rebuild-missing-build-tools\|iPXE Rebuild Fails]] |
| `-S`, `--force-https`, `--https-redirect` | Redirect HTTP to HTTPS, **and send HSTS**. All three spellings are the same option |
| `--no-force-https`, `--no-https-redirect` | Serve both HTTP and HTTPS without redirecting. This is the default |
| `--boot-delay <0-120>` | Seconds a client waits before its first DHCP attempt, for switches slow to come out of STP or port power-save. `0` writes no delay. Any non-zero value gives BIOS clients exactly ten seconds, because that is the only pre-built BIOS binary |
| `--uefi-bootfile <snponly\|ipxe>` | The UEFI loader that FOG's DHCP config hands out. `snponly` (the default) uses the firmware's own NIC driver. `ipxe` uses iPXE's built-in drivers. Use `ipxe` when clients load iPXE but never get a link, or hang at the handoff to the FOS kernel. The signed chain and the per-architecture names do not change: 64-bit UEFI gets `secureboot/ipxe-shimx64.efi` instead of `secureboot/snponly-shimx64.efi`. Remembered in `.fogsettings`. See [[installation/network-setup/dhcp-server-settings\|DHCP server settings]] |
| `--ipxe-ntp <SERVER>` | An NTP server that iPXE sets its clock from before it loads the menu over HTTPS. An IPv4 address or a host name. iPXE uses DHCP option 42 first, and this server when DHCP sends no option 42 or that server does not answer. Use it when you cannot add option 42 to your DHCP server, for example with ProxyDHCP. Without this option and without `-y`, the installer asks for the server one time. `--ipxe-ntp no` or an empty value clears it. Remembered as `BOOT_ipxe_ntp_server` in `.fogsettings`. See [[kb/troubleshooting/ipxe-https-chain-permission-denied-wrong-clock\|the wrong-clock troubleshooting entry]] |
| `--dhcp6-range <START,END>` | Writes the Kea DHCPv6 configuration, `/etc/kea/kea-dhcp6.conf`, for IPv6 network boot. The server needs an IPv6 address in the same /64 as the range. The installer remembers the range as `DHCP6_range_start` and `DHCP6_range_end` in `.fogsettings`. It opens 547/udp in the firewall. The configuration sends no DNS servers. Without this option, the installer writes no DHCPv6 file. FOG sends router advertisements only with `--dhcp6-ra`. With `--dhcp-engine dnsmasq`, FOG's `fog-dnsmasq` service serves the range from `/etc/fog/dnsmasq.conf` instead, and Kea DHCPv6 is not installed. That applies to FOG 1.7.0 and later. See [[kb/how-tos/ipv6-network-boot\|Boot FOG over IPv6]] |
| `--dhcp-engine <isc\|kea\|dnsmasq>` | The DHCP server that FOG sets up when it hosts DHCP. Without this option, the installer picks Kea or ISC for you, keeps the engine of an existing install, and never picks dnsmasq. With `dnsmasq`, FOG runs its own `fog-dnsmasq` service from `/etc/fog/dnsmasq.conf`. It does not change the system `dnsmasq` service or `/etc/dnsmasq.d`, so a dnsmasq that you run for DNS keeps working. FOG's dnsmasq serves no TFTP, and DNS only with `--dnsmasq-dns`. `isc` is refused on Alpine, which has no ISC package. Remembered as `DHCP_engine` in `.fogsettings`. A new interactive install asks for the engine, and the default is still Kea or ISC. If a switch stops a running DHCP server and the new engine then does not start, the installer starts the old server again and says so (FOG 1.7.0 and later). After a dnsmasq start, it warns about any other DHCP server running on the FOG server. FOG 1.7.0 and later. See [[installation/network-setup/proxy-dhcp\|Proxy DHCP with dnsmasq]] |
| `--dhcp-proxy` | Needs `--dhcp-engine dnsmasq`. FOG answers PXE clients only (proxyDHCP) and hands out no addresses. Your existing DHCP server keeps doing that. The installer does not ask for a router or DNS server. It opens 4011/udp as well as 67/udp. Remembered as `DHCP_proxy` in `.fogsettings` |
| `--no-dhcp-proxy` | Turns proxyDHCP off. FOG then stops hosting DHCP, unless the same run also gives `-s` and `-e` for a full DHCP pool |
| `--dnsmasq-dns` | Needs `--dhcp-engine dnsmasq` and FOG DHCP. `fog-dnsmasq` also serves DNS on FOG's network interface, with an A record (and an AAAA record when the server has IPv6) for the FOG server name. DHCP clients then get the FOG server as their DNS server. FOG forwards every other name, including reverse lookups, to the DNS servers saved for clients (the installer's DNS question and `--dhcp6-dns`), so clients still reach your site DNS, such as Active Directory. With no DNS server saved, as in proxy mode, the FOG server's own resolvers answer. It never listens on loopback, so the system resolver keeps working. The installer refuses while another DNS server holds port 53 on FOG's interface or on a wildcard address. It opens 53/udp and 53/tcp. Remembered as `DHCP_dnsmasq_dns` in `.fogsettings`. FOG 1.7.0 and later |
| `--no-dnsmasq-dns` | Turns FOG's DNS off again |
| `--dnsmasq-domain <DOMAIN>` | Needs `--dnsmasq-dns`. The local domain. DHCP clients get it, the names they send resolve under it, and `fog-dnsmasq` answers it itself and never forwards it. A short FOG server name also gets a record under the domain. In FOG 1.7.0 and later, the domain name itself also resolves to the FOG server, and DHCPv6 clients also get the domain as the DNS search list (option 24). Remembered as `DHCP_dnsmasq_domain` in `.fogsettings`. FOG 1.7.0 and later |
| `--no-dnsmasq-domain` | Drops the local domain again |
| `--dhcp6-stateless` | Needs `--dhcp-engine dnsmasq` and FOG DHCP. `fog-dnsmasq` serves DHCPv6 with no address pool: clients take their address from SLAAC, and get the boot file URL and the DNS servers from FOG. The FOG interface needs a static IPv6 address, because the range is built from it; an address learned by SLAAC does not count. It replaces `--dhcp6-range`, and the two are refused together. Many UEFI firmwares ask DHCPv6 for an address before they boot, so test your clients first. Opens 547/udp. Remembered as `DHCP6_stateless` in `.fogsettings`. FOG 1.7.0 and later |
| `--no-dhcp6-stateless` | Turns stateless DHCPv6 off again |
| `--dhcp6-ra <prefix\|router>` | Needs `--dhcp-engine dnsmasq`, and `--dhcp6-range` or `--dhcp6-stateless`. `fog-dnsmasq` also sends IPv6 router advertisements. With a pool they carry the managed (M) flag; with `--dhcp6-stateless`, the A and O flags. `prefix` sends router lifetime 0: clients learn the prefix and get no route through FOG. `router` offers the FOG server as the IPv6 default route, so use it only where FOG routes, or on an isolated network. The installer refuses while another router advertises on FOG's interface, or while `radvd` runs on the FOG server for that interface. A router that the server does not hear, for example with `accept_ra` off, is not detected. Remembered as `DHCP6_ra` in `.fogsettings`. FOG 1.7.0 and later |
| `--no-dhcp6-ra` | Stops the router advertisements |
| `--dhcp6-slaac` | Needs `--dhcp-engine dnsmasq`, a stateful `--dhcp6-range`, and `--dhcp6-ra`. The router advertisement also carries the address (A) flag. Clients then take a DHCPv6 address and a SLAAC address. The installer refuses it with `--dhcp6-stateless`, which already uses SLAAC. A saved setting that can no longer work is dropped with a note. Remembered as `DHCP6_slaac` in `.fogsettings`. FOG 1.7.0 and later. See [[kb/how-tos/ipv6-network-boot\|Boot FOG over IPv6]] |
| `--no-dhcp6-slaac` | Turns the SLAAC address off again |
| `--dhcp6-boot-only` | Needs `--dhcp-engine dnsmasq` or `kea` and a stateful `--dhcp6-range`. The DHCPv6 range gives addresses only to network boot clients: iPXE, and UEFI PXE firmware with client architecture 7, 9 or 11. Other clients use SLAAC. With dnsmasq and `--dhcp6-ra` it also needs `--dhcp6-slaac`. The installer refuses it with `--dhcp6-stateless`. A saved setting that can no longer work is dropped with a note. Remembered as `DHCP6_boot_only` in `.fogsettings`. FOG 1.7.0 and later. See [[kb/how-tos/ipv6-network-boot\|Boot FOG over IPv6]] |
| `--no-dhcp6-boot-only` | Serves all clients from the DHCPv6 range again |
| `--reissue-web-ca` | Re-issues the FOG Web CA so it covers the addresses of the server, IPv4 and IPv6. It keeps the same root and the same key. With `--rebuild-ipxe-with-my-ca`, the installer rebuilds iPXE on the server in the same run. Then rebuild USB and ESP boot media. Needed when `--server-ip` moves the server to an address the Web CA does not permit, and for clients that reach the server by a literal IPv6 address. IPv4 coverage: FOG 1.7.0 and later. It does not re-issue an admin-supplied CA. The installer does not save it to `.fogsettings`: it applies to this run. See [[kb/how-tos/ipv6-network-boot\|Boot FOG over IPv6]] |
| `--no-public-web-cert`, `--no-rebuild-ipxe-with-my-ca` | Undo the corresponding option |

>[!important] `-S` no longer means what it used to
>Before 1.6 `-S`/`--force-https` decided three unrelated things at once: the
>protocol FOG used for its own URLs, the redirect, and whether iPXE was
>recompiled. It now means **only** the redirect, which is what its help text
>always said. The other two are `--install-mode` and
>`--rebuild-ipxe-with-my-ca`.

>[!warning] HTTPS netboot needs `FOG_WEB_HOST` set to the certificate's name
>The boot script the installer writes uses the server's hostname, but FOG
>rebuilds every later boot URL from the `FOG_WEB_HOST` setting in the web
>interface — which holds the server's **IP address** unless you change it. On
>`public-cert` or `embed-ca`, set it to the same FQDN the certificate is issued
>to, or every fetch after the first fails iPXE's name check.

## The full option list

```
Usage: ./installfog.sh [-h?odEUHSCKYyXTFl] [-f <filename>] [-N <databasename>]
                [-D </directory/to/document/root/>] [-c <ssl-path>]
                [-W <webroot/to/fog/after/docroot/>] [-B </backup/path/>]
                [-s <192.168.1.10>] [-e <192.168.1.254>]
        -h -? --help                    Display this info
        -o    --oldcopy                 Copy back old data
        -d    --no-defaults             Don't guess defaults
        -U    --no-upgrade              Don't attempt to upgrade
        -H    --no-htmldoc              No htmldoc, means no PDFs
              --install-mode            Preset for the four settings below.
                                                standard (default): HTTPS web UI, HTTP
                                                  netboot, no redirect, no rebuild
                                                http-only: plain HTTP everywhere
                                                public-cert: a publicly-trusted cert, so
                                                  netboot can use HTTPS with no rebuild
                                                embed-ca: rebuild iPXE with your CA
                                                  (adds 10-25 min and a Secure Boot step)
        -S    --force-https             Force the HTTP->HTTPS redirect
              --https-redirect            (same thing, clearer name)
              --no-force-https          Undo --force-https: serve both HTTP and
              --no-https-redirect                       HTTPS without redirecting
              --public-web-cert         The web certificate chains to a PUBLIC
                                                root, so iPXE can validate it without
                                                a rebuild. Needs an FQDN, not an IP
              --no-public-web-cert      Undo --public-web-cert
              --rebuild-ipxe-with-my-ca Rebuild iPXE embedding the
                                                configured CA. Slow, and the
                                                result is not upstream's signed
                                                binary, so its MOK must be
                                                enrolled before a client netboots
              --no-rebuild-ipxe-with-my-ca      Undo the above
              --netboot-proto           http or https: the protocol iPXE uses to
                                                fetch boot.php. Defaults to http, and
                                                to https when the certificate is public
                                                or iPXE was rebuilt with your CA
              --boot-delay              seconds to sleep before the first DHCP
                                        attempt, for switches slow out of STP or
                                        powersave. 0 (default) writes no sleep.
              --ipxe-ntp                SERVER: an IPv4 address or host name that
                                        default.ipxe uses as the NTP server when
                                        DHCP sends no option 42 (ProxyDHCP sites)
                                        or that server does not answer. Kept
                                        across upgrades. Clear it with
                                        --ipxe-ntp no or an empty value
              --uefi-bootfile           snponly or ipxe: the UEFI loader DHCP
                                        hands out. snponly (default) uses the
                                        firmware's NIC driver; ipxe uses iPXE's
                                        own, for firmware that hangs at the
                                        handoff to FOS. Kept across upgrades
              --dhcp6-range            START,END: write the Kea DHCPv6 config for
                                        IPv6 network boot. Needs a server IPv6
                                        address in the same /64. Opens 547/udp.
                                        Sends DNS servers only with --dhcp6-dns.
                                        With --dhcp-engine dnsmasq, fog-dnsmasq
                                        serves it, not Kea. Kept across upgrades
              --dhcp6-dns              ADDR[,ADDR...]: IPv6 DNS servers that
                                        DHCPv6 clients receive (option 23).
                                        Needs --dhcp6-range. Kept across upgrades
              --dhcp-engine            isc, kea or dnsmasq: the DHCP server FOG
                                        sets up when it runs DHCP. Without it,
                                        isc or kea is chosen for you and dnsmasq
                                        is never chosen. dnsmasq runs as FOG's own
                                        fog-dnsmasq service and leaves the system
                                        dnsmasq alone. Kept across upgrades
              --dhcp-proxy             With --dhcp-engine dnsmasq: answer PXE
                                        clients only (proxyDHCP) and hand out no
                                        addresses. Your existing DHCP server keeps
                                        doing that. Kept across upgrades
              --no-dhcp-proxy          Turn proxyDHCP off again
              --dnsmasq-dns            With --dhcp-engine dnsmasq: fog-dnsmasq
                                        also serves DNS on FOG's interface, with
                                        a record for this server. Refused while
                                        another DNS server holds port 53 there.
                                        Kept across upgrades
              --no-dnsmasq-dns         Turn FOG's DNS off again
              --dnsmasq-domain         DOMAIN: with --dnsmasq-dns, the local
                                        domain. DHCP clients get it, their names
                                        resolve under it, and it is never
                                        forwarded. Kept across upgrades
              --no-dnsmasq-domain      Drop the local domain again
              --dhcp6-stateless        With --dhcp-engine dnsmasq: serve DHCPv6
                                        with no address pool. Clients take their
                                        address from SLAAC and get the boot file
                                        URL and DNS from FOG. Needs a static IPv6
                                        address on FOG's interface. Replaces
                                        --dhcp6-range. Kept across upgrades
              --no-dhcp6-stateless     Turn stateless DHCPv6 off again
              --dhcp6-ra               prefix or router: fog-dnsmasq also sends
                                        IPv6 router advertisements. prefix sends
                                        no route through this server; router
                                        offers it as the default route. Needs
                                        --dhcp6-range or --dhcp6-stateless.
                                        Refused while another router advertises
                                        on FOG's interface. Kept across upgrades
              --no-dhcp6-ra            Stop sending router advertisements
              --dhcp6-slaac            With --dhcp6-range and --dhcp6-ra: the
                                        router advertisement also carries the A
                                        flag, so clients take a DHCPv6 address
                                        and a SLAAC address. Not with
                                        --dhcp6-stateless. Kept across upgrades
              --no-dhcp6-slaac         Turn the SLAAC address off again
              --dhcp6-boot-only        With --dhcp6-range and --dhcp-engine
                                        dnsmasq or kea: the DHCPv6 pool serves
                                        network boot clients only (iPXE and UEFI
                                        PXE). Other clients use SLAAC. With
                                        dnsmasq and --dhcp6-ra it needs
                                        --dhcp6-slaac. Not with --dhcp6-stateless.
                                        Kept across upgrades
              --no-dhcp6-boot-only     Serve all clients from the pool again
              --reissue-web-ca          Re-issue the FOG Web CA so it covers this
                                        server's addresses, IPv4 and IPv6. Needed
                                        when --server-ip moves the server to an
                                        address the CA does not permit, and for
                                        clients that reach this server by a
                                        literal IPv6 address. Not saved: it
                                        applies to this run. If iPXE is built
                                        with your CA (--rebuild-ipxe-with-my-ca),
                                        rebuild USB and ESP boot media afterward
        -C    --recreate-CA             Recreate the CA Keys
                                                Implies --recreate-keys below, and
                                                re-anchors what fog-client pins
        -K    --recreate-keys           Recreate the SSL Keys
                                                Replaces the client communication
                                                keypair. EVERY registered fog-client
                                                must then be reinstalled or re-pinned
              --external-ca             Sign FOG's server certificate with an
                                                existing external/intermediate CA instead
                                                of generating a self-signed CA
              --ca-cert                 Path to the intermediate CA certificate (PEM)
              --ca-key                  Path to the intermediate CA private key (PEM)
              --ca-root                 Path to the root CA certificate (PEM)
        -Y -y --autoaccept              Auto accept defaults and install
        -f    --file                    Use different update file
        -c    --ssl-path                Specify the directory for the client
                                                communication key links
                                                defaults to /opt/fog/pki/client
        -D    --docroot                 Specify the Apache Docroot for fog
                                                defaults to OS DocumentRoot
        -W    --webroot                 Specify the web root url want fog to use
                                                (E.G. http://127.0.0.1/fog,
                                                      http://127.0.0.1/)
                                                Defaults to /fog/
              --fogprogramdir           Specify the FOG base directory
                                                defaults to /opt/fog
                                                remembered in /etc/fog/fog.conf, so it
                                                only needs giving on a first install
              --hostname                Override the vhost/cert hostname
                                        defaults to `hostname -f`, remembered in .fogsettings
              --server-ip               Use this IPv4 address for FOG. It must be on
                                        this server. An upgrade moves the old address
                                        to it, in Storage Management too
              --update-dhcp-subnet      When the new address is on another subnet,
                                        update the DHCP pool, router and DNS without
                                        asking. Without it, -y keeps them and warns
              --extra-server-name       Add an extra vhost/cert name (repeatable)
                                        alongside the primary hostname and detected IPs
              --extra-server-ip         Add an extra IPv4 address to the web certificate,
                                        after the primary (repeatable). The set you give
                                        replaces the remembered one. The Web CA must permit it
              --internal-domain         Permit this domain in the Web and Secure Boot
                                                CAs' name constraints (repeatable). The server's
                                                own domain is always permitted
              --internal-subnet         Restrict those CAs to this subnet, e.g.
                                                10.20.30.0/24 (repeatable). REPLACES the default
                                                of all RFC1918 ranges
              --web-ca-cert/-key/-root  Bring your own CA for the WEB zone only
                                                (equivalent to --external-ca --ca-*)
              --client-cert/--client-key Your own CLIENT COMMUNICATION keypair,
                                                the one every registered fog-client pins. Both
                                                or neither. Swapping it warns and proceeds --
                                                every client must then be reinstalled or
                                                re-pinned
              --secureboot-ca-cert      Your own SECURE BOOT intermediate: the
                                                certificate enrolled in firmware. Pair it with
                                                --secure-boot-key/--secure-boot-cert, which name
                                                the code-signing leaf issued from it. Rotate the
                                                leaf freely; the enrolled CA never changes
              --kernel-backup-count     How many prior kernel/init generations to
                                        keep (default 3). Restore one with
                                        bin/restorekernel.sh. See
                                        docs/SUPPORTED_CUSTOMIZATIONS.md
              --fos-channel             Which FOS kernel/init a release install
                                        downloads: release (default, the FOS build
                                        that matches this FOG release) or latest
                                        (the newest FOS build). Recorded in
                                        .fogsettings, so updates keep it
              --auto-update[=channel]   Opt in to unattended updates (FOG 1.9 and
                                        later): a root-side systemd timer
                                        (fog-update.timer, 03:00 plus up to 1h) runs
                                        updatefog.sh --unattended from
                                        /etc/fog/update.conf. channel is stable,
                                        patches, beta or rc; omit it to follow the
                                        tracked channel. Off by default, recorded in
                                        .fogsettings. Needs systemd
              --no-auto-update          Turn unattended updates off and disable the
                                        timer (FOG 1.9 and later)
              --restore-kernel-backup   Also restore the previous kernel/init set
                                        this run. Used by updatefog.sh when reverting;
                                        not normally passed by hand
        -N    --mysqldbname             Specify the FOG database name
                                                defaults to fog
        -B    --backuppath              Specify the backup path
              --uninstall               Uninstall FOG. Removes FOG's own files,
                                                services and config, and restores the
                                                files FOG replaced. Your database,
                                                images, snapins, PKI tree and the fog
                                                account are KEPT unless purged below.
                                                Packages are never removed.
              --dry-run                 With --uninstall, list what would be
                                                removed and exit without changing anything
              --force                   With --uninstall, skip the typed
                                                confirmation (-Y does NOT skip it)
              --purge-db                Also drop the FOG database
              --purge-images            Also delete the image storage
              --purge-snapins           Also delete the snapins
              --purge-ssl               Also delete the PKI tree: every CA certificate and key. This permanently
                                                breaks every deployed fog-client
              --purge-user              Also delete the fog Linux account
              --purge-all               All of the --purge-* options above
        -s    --startrange              DHCP Start range
        -e    --endrange                DHCP End range
        -E    --no-exportbuild          Skip building nfs file
        -X    --exitFail                Do not exit if item fails
              --skip-php-check          Continue when installed PHP is below
                                                FOG's minimum, or has no PHP-FPM of
                                                the same version. FOG will not run.
        -T    --no-tftpbuild            Do not rebuild the tftpd config file
        -F    --no-vhost                Do not touch the vhost file at all. FOG
                                                normally rewrites only the region between its
                                                MANAGED BLOCK markers and leaves your own
                                                additions alone, so skipping also skips its
                                                security fixes to the parts it owns.
                                                See docs/SUPPORTED_CUSTOMIZATIONS.md
        -l    --list-packages           List of the basic packages FOG needs for install or is currently installed for FOG
              --secure-boot-key         Private key used to re-sign the FOS
                                                kernels for UEFI Secure Boot
              --secure-boot-cert        Certificate matching --secure-boot-key
                                                        (both are required together)
              --no-secure-boot          Do not publish Secure Boot ENROLMENT
                                                material: no MOK.der, no PK/KEK/db.auth,
                                                and no 'Enroll Secure Boot Key' menu
                                                entry. Binaries are still signed -- a
                                                signature is inert with Secure Boot off
```

The `--uninstall`, `--dry-run`, `--force` and `--purge-*` options are
covered in detail in [[uninstall-fog-server|Uninstalling the Fog server]].
On a storage node, `--uninstall` skips the database backup, and `--purge-db` and
`--purge-all` are refused because the database is on the main server.

>[!note] Two flags were removed in 1.6
>`--no-ca-trust` and `--no-sb-name-constraints` are gone, along with the
>settings behind them. Both were opt-outs that put the safe answer behind a flag
>nobody passes until something has already broken — see
>[[installation/server/command-line-options#Certificate options|Certificate options]] and
>[[installation/server/command-line-options#Name constraints|Name constraints]]. Passing either is
>now an unrecognized option.

## Server address options

An upgrade reads the server's address and network interface from
`.fogsettings`. The installer now checks them against the server itself
before it changes anything:

| What the installer finds | What it does |
|---|---|
| The saved address is on the saved interface | Nothing changes. |
| The saved address is on another interface (for example, `eth0` became `ens18`) | It uses the new interface name. The address stays. |
| The saved address is on no interface | It shows the old and the new address, and asks before it uses the new one. With `-y`, it uses the new one. |

When the address changes, the installer also updates:

- this server's record in **Storage Management**, without changing its ID, group, master flag, credentials or paths,
- `FOG_TFTP_HOST` and `FOG_WEB_HOST`, each only when it still holds the old address. A host name you set there stays,
- the web server configuration and the boot files, which it builds from the new address,
- the web certificate, which it issues again for the new address. A storage
  node asks the master for a new certificate.

The Web CA permits only certain addresses: all private ranges by default, or
the subnets you gave with `--internal-subnet`. If the new address is outside
them, the installer stops before it changes anything:

```
 * The FOG Web CA does not permit <address>, so a certificate for it would not verify.
```

Run the installer again with `--reissue-web-ca` as well. It re-issues the Web
CA under the same root and with the same key, so registered FOG clients keep
working. Do not use `--recreate-CA` for this. It replaces the root CA, and every
registered FOG client trusts the old one. This stop is in FOG 1.7.0 and
later.

An older 1.6 installer does not stop. It moves the address, the new
certificate does not verify, and it stops at the database step with
`TLS verification failed talking to this server's own web tier`. Remove the
Web CA directory that its earlier warning names, then run the installer again.
It creates a Web CA that permits the new address.

`--server-ip <address>` picks the address yourself, for a server with more
than one. The address must already be on the server, or the installer stops.
The installer does not ask for confirmation, because the option is your answer.

`--update-dhcp-subnet` is for a server that is also the DHCP server. See
[[installation/network-setup/dhcp-server-settings#When the FOG server's address changes|DHCP when the address changes]].

Step-by-step instructions are in
[[change-fog-server-ip-address|Change FOG Server IP Address]].

## NFS exports

>[!note] FOG 1.6.1 and later
>This section describes the NFS exports change.

FOG keeps its own NFS exports in the file `/etc/exports.d/fog.exports`. The
installer does not rewrite `/etc/exports`. The NFS server reads
`/etc/exports` first, and then every `/etc/exports.d/*.exports` file.

The file `/etc/exports.d/fog.exports` holds two entries, for the image folder
(`/images` by default) and the `dev` folder in it (`/images/dev`). The
installer replaces this file at each install. Edits you make in it are lost.

Add your own exports in `/etc/exports`, or in your own file such as
`/etc/exports.d/site.exports`. The installer does not touch these.

On the first install after you update, the installer removes the old FOG
entries from `/etc/exports`. Old installers wrote them there, and the NFS
server would see each path twice. The installer removes only the lines whose
path is exactly the image folder or the `dev` folder in it. It keeps every other
line, comment and blank line. Paths such as `/images2` and `/images/devices`
stay. Before it changes the file, the installer saves the backup
`/etc/exports.fog-migrate.<timestamp>`. If `/etc/exports` has no FOG entry, the
installer does not change the file and does not make a backup.

If the installer cannot remove the old entries, it leaves `/etc/exports` as it
is. It does not write the new file, and it prints a warning. Remove the two
lines by hand and run the installer again.

The `-E` (`--no-exportbuild`) option keeps its meaning. The installer does not
build exports, so it does not write `/etc/exports.d/fog.exports` and does not
change `/etc/exports`. The warning about `no_root_squash` looks in both files.

Uninstall removes `/etc/exports.d/fog.exports`. It also removes
`/etc/exports.d/fog-pools.exports` and
`/etc/exports.d/fog-pools.exports.inactive`, but only when the installer wrote
them.
See [[uninstall-fog-server|Uninstalling the Fog server]].

## Certificate options

FOG generates its own Certificate Authority at install time and uses it to sign
this server's HTTPS certificate. These options change **which** CA does that
signing.

| Option | Use it when |
| --- | --- |
| *(none)* | The default. FOG generates a CA and a Web CA beneath it, and signs the vhost certificate from that. |
| `--web-ca-cert` + `--web-ca-key` + `--web-ca-root` | You want this server's HTTPS certificate signed by a CA **you** supply — your enterprise PKI, an internal ACME CA, or one issued by another FOG server. All three are required together. |
| `--external-ca` with `--ca-cert`/`--ca-key`/`--ca-root` | The older spelling of the same thing. It targets the same zone, which is what it has always effectively meant. |

Passing any one of `--web-ca-*` implies `--external-ca`, so you do not need
both. You supply the files **once** — they are imported and later upgrades
reuse the import without the flags.

All three are validated before anything is changed: the key must match the
certificate, the certificate must be a CA (`basicConstraints CA:TRUE`), and it
must verify against the root you supply. Any failure stops the install rather
than producing a server signed by the wrong thing.

>[!note] Both spellings now write one run-scoped input
>Before 1.6 these were six persisted settings holding three values — three from
>the prompt and three from the flags — resolved one against the other. That is
>what silently discarded anything typed at the prompt whenever the flags were
>also given, and made the flags appear to work *only* under `-y`. There is one
>set of import paths now, written by either spelling and by the prompt, and the
>canonical `PKI_web_ca_*` slots are set once the import validates.

>[!info] This does not affect fog-client
>`--web-ca-*` replaces the CA that signs the **web** certificate and nothing
>else. The root that fog-client pinned at registration is untouched, which is
>what makes this safe to do on a running fleet without re-registering a single
>machine.

### A second network interface

The web certificate names the addresses on the interface FOG uses for
imaging. If you open the web UI on another interface's address, a browser
such as Safari rejects the certificate ("certificate name does not match
input"). Add that address with `--extra-server-ip`:

```bash
sudo ./installfog.sh --extra-server-ip 192.168.1.20
```

- Give the option more than once to add more than one address. It takes
  IPv4 addresses only.
- The address comes after the server's own address in the certificate.
  FOG's own address does not change.
- The installer remembers the addresses in `.fogsettings`
  (`PKI_extra_ip_addresses`). A plain re-run keeps them, and so does a
  `--server-ip` move.
- The addresses you give on a run replace the remembered set. To remove an
  address, run the installer with the addresses you want to keep.
- The FOG Web CA must permit each address. The default CA permits the
  private IPv4 ranges. If it does not permit an address, the installer stops
  before it changes anything, and tells you to run again with
  `--reissue-web-ca` or to supply a Web CA that permits the address.
- A certificate you manage yourself is not re-issued. Re-issue it yourself.

Available in FOG 1.7.0.

### The client communication keypair

The `--web-ca-*` options cover the certificate that a browser and iPXE see. They
do not cover the keypair that FOG uses to encrypt and decrypt what it exchanges
with fog-client. That keypair is a separate zone.

| Option | Use it when |
| --- | --- |
| `--client-cert` + `--client-key` | You want FOG to use a client communication keypair that you supply, not the one it generates. Give both or neither. The installer refuses half a pair, and it refuses a key that does not match its certificate. |

>[!warning] Every registered client pins this keypair
>The installer accepts a different valid pair on a server that already has
>one. It warns and continues. Then **every registered host must have
>fog-client reinstalled or re-pinned**. Until then, that host fails to check
>in, and the server reports nothing.
>
>The same pair given again is not a re-pin and gives no warning. An upgrade
>that repeats the flags is safe.

The installer records the paths. It does not copy the files. `.fogsettings`
keeps them as `PKI_client_encrypt_cert` and `PKI_client_encrypt_key`, and FOG
reads the files where you put them. The names in `pki/client/` are symlinks to
your files. Two consequences:

- **Keep the files where they are.** If a recorded file is gone, the next
  install falls back to FOG's own keypair in `pki/client/leaf/`. Every
  registered client then fails to check in until it is re-pinned.
- **The installer sets the owner and mode of the private key** to
  `root:<web user>` and `0640`. The web server reads the key on every
  fog-client check-in, and a stricter mode fails each check-in with
  `Private key not readable`. The installer does not change the folder that
  holds the files, so the web user must be able to enter that folder. A folder
  under `/opt/fog` works. A folder under a home directory usually does not.

See [[kb/reference/pki-zones|FOG's Certificate Zones]] for the zone layout.

### Name constraints

FOG restricts the Web CA to a set of permitted names, so a compromised CA
cannot issue for the whole internet.

| Option | What it does |
| --- | --- |
| `--internal-domain <domain>` | Permit this domain in the Web CA's constraints, and add it to the certificate and the vhost `ServerAlias`. Repeatable. The server's own domain is always permitted |
| `--internal-subnet <cidr>` | Restrict the Web CA to this subnet. Repeatable, and it **replaces** the default of all private ranges rather than adding to it |

>[!important] Constraints are fixed when a CA is first created
>FOG never re-mints an existing authority, so changing these on a server that
>already has one does nothing until you remove the intermediate as well.

>[!warning] A CA you supply must constrain only by DNS name or IP address
>iPXE enforces name constraints, and only understands `dNSName` and
>`iPAddress` permitted subtrees. A CA carrying any other subtree type — or any
>`minimum`/`maximum` — **fails to parse**, and the whole chain with it. Leave
>your intermediate unconstrained or constrain it with those two only. This
>matters only when netboot is on HTTPS.

>[!note] The Secure Boot zone gets no constraints at all
>`--no-sb-name-constraints` is gone because there is nothing left to turn off.
>See [[installation/server/command-line-options#Secure Boot options|Secure Boot options]].

### The local trust store

The installer adds this server's own CA to this server's system trust store, so
`curl`, `wget` and PHP's stream wrapper on the FOG server can verify the FOG
server without being handed a CA file each time. The store is detected from the
host — `/etc/pki/ca-trust/source/anchors` on the RHEL family,
`/usr/local/share/ca-certificates` on Debian/Ubuntu/Alpine,
`/etc/ca-certificates/trust-source/anchors` on Arch.

This is unconditional since 1.6. `--no-ca-trust` used to skip it, and was
removed with the setting behind it: declining it left a server that could not
verify its own certificate, with the failures surfacing far from the flag that
caused them.

>[!warning] This does not make your browser stop warning
>Firefox keeps its own certificate store and Chrome reads a per-user one, so
>neither consults what this writes — and your browser is usually on a different
>machine entirely. Import the CA into the browser yourself; it is published at
>`https://<your-fog-server>/fog/management/other/ca.cert.der`.

For the per-zone mechanism in full see
[[kb/reference/bringing-your-own-ca|Bringing your own CA]]. To point **several** FOG servers
at a single CA so one import covers all of them, see
[[unify-certificates-across-fog-servers|Unifying certificates across several FOG servers]].

### Recreating certificates

| Option | What it does |
| --- | --- |
| `-C`, `--recreate-CA` | Recreate the CA keys. Implies `--recreate-keys`, and re-anchors what fog-client pins |
| `-K`, `--recreate-keys` | Recreate the SSL keys. Replaces the client communication keypair, so **every registered fog-client must then be reinstalled or re-pinned** |

Neither touches Secure Boot material — see below for why.

## Secure Boot options

Since FOG 1.6.0 the installer **generates Secure Boot signing material by
default** and signs the FOS kernels with it, so a stock server always has a
certificate fingerprint to check and an enrollment kit to hand out.

FOG creates a Secure Boot **certificate authority** and enrols that, then
issues a separate **signing certificate** beneath it. Because firmware trusts
the issuer, the signing material can be rotated without a second trip to every
machine.

| Option | Use it when |
| --- | --- |
| *(none)* | The default. The material is generated on first install and **reused, never regenerated**, on every later upgrade. |
| `--secure-boot-key` + `--secure-boot-cert` | You already have a signing key you want FOG to use. Both are required together; the certificate may be PEM or DER. Your key is never overwritten. |
| `--secureboot-ca-cert` | You are supplying your own Secure Boot **intermediate** — the certificate enrolled in firmware. Pair it with the two above, which then name the code-signing certificate issued from it. |
| `--no-secure-boot` | You do not want enrollment material published: no `MOK.der`, no `PK`/`KEK`/`db.auth`, and no "Enroll Secure Boot Key" menu entry. |

>[!note] `--no-secure-boot` declines enrollment, not signing
>Binaries are still signed. A signature is inert on a machine with Secure Boot
>off, so signing costs nothing; what the option turns off is publishing the
>material a client would enrol.

`--no-secure-boot` is remembered in `.fogsettings`, so an upgrade will not
hand back a key and a `sudoers` rule you deliberately declined.

>[!warning] The signing key is never regenerated on its own, and that is deliberate
>A new signing key silently invalidates enrollment on **every machine that
>already trusted the old one**, and nothing reports that until a client fails
>to boot — long after the install that caused it. So re-running the installer
>reuses what is already there, and `--recreate-keys` does not reach the Secure
>Boot zone.
>
>**`--recreate-CA` does.** It removes the root CA and every intermediate
>beneath it, this zone included — an intermediate orphaned by a new root would
>chain to nothing — so the Secure Boot authority comes back as a *different*
>certificate and every enrolled machine has to enroll again. Do not reach for
>that flag to fix an unrelated web-certificate problem on a server with Secure
>Boot clients.
>
>To rotate on purpose, remove only what you mean to: `leaf/` to re-issue the
>signing certificate with no client-side work, or the whole
>`/opt/fog/pki/secureboot/` tree to mint a new authority and re-enroll
>everything. Then re-run the installer.

>[!tip] Migrating this server?
>Copy `/opt/fog/pki/` forward, or already-enrolled clients need enrolling a
>second time for no reason — see
>[[installation/server/migrating-fog-server#migrating-the-secure-boot-signing-material|Migrating the Secure Boot signing material]].

The material lives under `/opt/fog/pki/secureboot/`: the enrolled authority in
`ca/` and the signing certificate in `leaf/sign.{key,pem}`, private keys `0600`
inside a directory owned by root. Nothing there is copied into the web root and
the web server cannot read it — see
[[kb/how-tos/secure-boot-signing|Secure Boot: signing FOS with your own key]] for the
full procedure and for what to do on each client, and
[[kb/reference/pki-zones|FOG PKI Infrastructure]] for the layout.

## PHP version check

The installer checks PHP after it installs the packages. It does this before
it copies any FOG file or changes the database. FOG needs PHP 7.4 or later.
The installer reads this minimum from the FOG code that it installs.

The check stops the installer in these cases:

| What the installer finds | What it prints |
| --- | --- |
| The PHP CLI is below the minimum | `PHP CLI is 7.3. FOG needs PHP 7.4 or later.` |
| No PHP-FPM has the same version as the PHP CLI | `PHP CLI is 8.5, but no PHP-FPM 8.5 is installed.` |

The web UI runs on PHP-FPM. The FOG services and the installer run on the
PHP CLI. A third-party repository can install two different versions, for
example a CLI of 8.5 and an FPM of 8.4. Then an extension can land on a PHP
that nothing runs.

Your existing install is not changed when the check stops. Install a
supported PHP, then run the installer again.

| Option | What it does |
| --- | --- |
| `--skip-php-check` | Continue after a failed PHP check. The web UI will not work until PHP is fixed. Applies to this run only; it is not saved in `.fogsettings`. `-X` (`--exitFail`) also continues past it |

The installer also checks that PHP loads the extensions FOG calls: `curl`,
`ftp`, `gettext`, `json`, `mbstring`, `openssl` and `pdo_mysql`, plus `pcntl`
and `posix` for the CLI. A missing extension prints a warning and does not
stop the installer. Arch skips this check, because the installer enables
Arch's extensions later in the run.

>[!info] Applies to FOG 1.6 and later.

## Kernel backups

| Option | What it does |
| --- | --- |
| `--kernel-backup-count <n>` | How many prior kernel and init generations to keep. Default 3. Restore one with `bin/restorekernel.sh` |
| `--restore-kernel-backup` | Also restore the previous kernel and init set on this run. Used by `updatefog.sh` when reverting; not normally passed by hand |

## FOS kernel channel

A stable release installs the FOS kernel and init built for that release. For
example, FOG 1.7.0 installs the FOS release tagged `1.7.0`. A server on the
`patches` channel always installs the newest FOS build, marked Latest.

To get the newest FOS build on a stable server too, pass `--fos-channel latest`
once:

    ./installfog.sh --fos-channel latest
    ./updatefog.sh --fos-channel latest -y

| Option | What it does |
| --- | --- |
| `--fos-channel release` | Install the FOS build that matches this FOG release. This is the default |
| `--fos-channel latest` | Install the newest FOS build, marked Latest, on every install and update |

An install from a shallow clone (`git clone --depth 1`) of a working branch,
such as `dev-branch`, installs the newest FOS build, marked Latest. A shallow
clone has no commit count, so it has no build version. Pass
`--fos-channel release` to install the FOS build that matches the release
instead. A checkout of `master`, a release tag, or a tarball keeps the FOS
build that matches its release.

The installer records the choice as `BOOT_fos_channel` in `.fogsettings`. Later
runs of `installfog.sh` and `updatefog.sh`, and updates from the web UI, keep
it until you pass `--fos-channel` again. The kernel and init always come from
the same FOS release. Kernel backups and Secure Boot signing work the same on
both channels.

>[!note] Applies to FOG 1.7.0 and later. Before that,
>`updatefog.sh --channel stable --fos-channel latest` updates without
>the option and says so. Use the **Kernel Update** tab on **Imaging → Boot → Kernels & Inits** in the web UI instead.

## `updatefog.sh -y` and `--force`

>[!info] Applies to FOG 1.9 and later

| Option | What it does |
| --- | --- |
| `-y`, `--yes` | Skip the confirmation prompt and run the installer unattended. Installs nothing when FOG and FOS are current |
| `--force` | With `-y`, install also when nothing is new. Does not imply `-y` |

To repair a server, or to apply a change in `.fogsettings`, use both:

    ./updatefog.sh -y --force

`-y` also installs without `--force` when an option or the path of the checkout
changes what the server records, when the last install did not finish, or when
FOG cannot check whether anything is new.
[[installation/server/install-fog-server#Update from a script or cron|Update from a script or cron]]
lists all the cases.

## Unattended updates

>[!info] Applies to FOG 1.9 and later

Unattended updates are off by default. Turn them on with the installer:

    ./installfog.sh --auto-update=stable

| Option | What it does |
| --- | --- |
| `--auto-update=<channel>` | Turn unattended updates on for `stable`, `patches`, `beta` or `rc`. Write the `=` |
| `--auto-update` | Turn them on for the channel this server already tracks |
| `--no-auto-update` | Turn them off and disable the timer |

The installer creates the systemd timer `fog-update.timer`. The timer starts one
run a day between 03:00 and 04:00 server time. If the server is off at that
time, systemd starts the missed run after the next boot. The run uses
`updatefog.sh --unattended`, which does the following:

- It reads the channel and the FOS channel from `/etc/fog/update.conf`. The
  installer writes that file. Do not edit it.
- It updates to that channel, which then becomes the channel this server tracks.
- It skips the run while an imaging task is queued or active.
- It skips the run while another FOG installation or update is running. See
  [[kb/troubleshooting/another-fog-installation-is-running|Another FOG Installation or Update Is Running]].
- It installs nothing when nothing is new, so the FOG services do not restart.
  Nothing is new when the last install finished, the channel has no newer
  commit, and the FOS files are the ones that the installer would download. The
  result is then **Success** with `already up to date`. After an install that
  failed or that left a step for the next run, the next run installs again. The
  run also installs when it cannot check one of these points, for example
  because GitHub does not answer, or when you changed a file in the `bin`, `lib`,
  `packages` or `src` folder of the checkout.

The setting stays on when you run the installer again without these options. To
change the channel, pass `--auto-update=<channel>` again. When you move the server
to another channel with `--channel`, unattended updates move with it.
`--auto-update` and `--no-auto-update` need systemd. Without it, the installer says so and changes nothing.

On the `rc` channel, each run installs the newest release candidate. After the final
release, the branch of the candidate is deleted. The run then ends as **Failed**
until you move the server, for example with `updatefog.sh --channel stable`.

The run works as root with no terminal and no SSH agent. A checkout with an SSH
`origin` can fail for that reason. The installer warns you when it finds this.

[[management/web/config#Automatic updates|Automatic updates]] describes
where the web UI shows the status and the log of the last run.

## See also

- [[kb/reference/netboot-transport-and-pki|Netboot Transport and PKI]] — what the install modes mean
- [[management/server/install-fogsettings|The .fogsettings file]] — where these options are remembered
- [[installation/server/install-fog-server|Installing the FOG server]]
- [[installation/network-setup/dhcp-server-settings|DHCP server settings]] — where `--boot-delay` shows up on the client
