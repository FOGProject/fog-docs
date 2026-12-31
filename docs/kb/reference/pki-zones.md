---
title: FOG PKI Infrastructure
aliases:
    - FOG PKI Infrastructure
    - FOG's Certificate Zones
    - PKI Zones
    - Certificate Zones
    - 1.6/kb/reference/pki-zones
    - pki-zones-versions
description: How FOG separates its certificates into independent zones, what changes on the endpoints, and how to bring your own CA for each one
context_id: pki-zones
tags:
    - reference
    - security
    - certificates
    - pki
    - https
    - secure-boot
---

>[!info] Most of this page also applies to FOG 1.5
>The three-zone split described here isn't 1.6-exclusive — see the
>[1.5 version](https://docs.fogproject.org/en/1.5/kb/reference/pki-zones/) of this page for the same
>hierarchy on that line. [Storage nodes](#storage-nodes),
>[Certificate paths](#certificate-paths), and the per-zone bring-your-own-CA
>and Setup Mode callouts below are what 1.6 adds on top of it.

# FOG PKI infrastructure

FOG uses certificates for three unrelated jobs. This page describes how
they're kept separate, what that buys you, and how to replace any of them
with your own CA. For the Secure Boot signing workflow specifically (client
enrollment, rotating keys, Setup Mode), see
[[kb/how-tos/secure-boot-signing|Secure Boot: signing FOS with your own key]]. For
Let's Encrypt/ACME and fog-client's certificate pinning, see
[[external-ca-lets-encrypt|External CA & Let's Encrypt certificates]]. This
page is the reference the other two link back to.

>[!info] Availability
>The zone split described here applies to every server, generated
>automatically — there's no opt-in flag and no second layout to choose
>between. **Per-zone bring-your-own-CA, storage node certificate issuance,
>and Setup Mode firmware enrollment are FOG 1.6 additions**, flagged inline
>below as they come up.

## The three zones

| Zone | What it protects | Lifetime | Cost of changing it |
|---|---|---|---|
| **Web TLS** | The browser/API connection to the FOG web UI | Leaf: 825 days, Apple's limit (Web CA: 30 years) | None. Browsers just need the issuer trusted. |
| **Client Communication** | fog-client's encrypted check-in with the server | 10 years fixed | Medium. Every registered client must re-pin. |
| **Secure Boot** | The signature on the FOS kernels | CA (what's enrolled): 30 years · leaf: 5 years | High. Firmware re-enrollment on every machine. |

The root "FOG Server CA" itself is fixed at 30 years too, same as both
intermediates — only the two leaf types (web, Secure Boot) default shorter.

They have nothing in common except that FOG generates all three, and their
costs differ by orders of magnitude — which is exactly why they don't share
key material.

## Why they were separated

In the historic layout, one self-signed CA did the first two jobs, and one
self-signed leaf did the third. That produced two problems with the same
shape:

**`.srvprivate.key` was the web server's TLS key *and* the key that decrypts
every fog-client handshake.** `FOGBase::certDecrypt()` opens that exact path
on every `authorize()` call. So an ACME renewal, a purchased certificate
dropped in place, or `--recreate-keys` installed a perfectly valid
certificate and silently broke client authentication, with nothing in the
logs connecting the two.

**The enrolled Secure Boot key was the signing certificate itself.** Because
the thing in the firmware was a leaf that can issue nothing, rotating or
revoking the signing key meant a physical MokManager trip to every machine.

Both are the same mistake: one file serving as both a *trust anchor* and an
*operational key* — the thing you must never change, and the thing you want
to change routinely, were the same object. Separating them is also the fix
for a real advisory
([GHSA-94p8-jg9j-99v4](https://github.com/FOGProject/fogproject/security/advisories/GHSA-94p8-jg9j-99v4)):
an unconstrained root CA key let anyone who could read it mint trusted certs
for arbitrary domains, or sign arbitrary binaries Windows would run without
warning.

## The layout

```mermaid
graph TD
    Root["FOG Server CA<br/>self-signed · the existing CA<br/>published as ca.cert.der"]

    Root --> WebCA["FOG Web CA<br/>serverAuth · name-constrained"]
    Root --> SBCA["FOG Secure Boot CA<br/>codeSigning · name-constrained<br/>published as MOK.der · enrolled in firmware ONCE"]
    Root -.->|leaf, no intermediate| Comm["srvpublic.crt + .srvprivate.key<br/>encrypts client check-ins"]

    WebCA --> WebLeaf["web server certificate<br/>served by Apache/nginx"]
    SBCA --> Sign["code-signing leaf<br/>rotatable without re-enrollment"]

    WebCA ~~~ Comm
```

The anchor is the CA your server already has — nothing above it is created,
so `ca.cert.der` doesn't change and no fog-client re-pins.

>[!tip] A useful consequence
>Because the certificate fog-client pins **is** the root, the Web CA sits
>beneath something every client already trusts. Trusting `ca.cert.der` once
>also validates the web certificate the Web CA later issues.

Under `$fogprogramdir/pki/` (default `/opt/fog/pki/`), one subfolder per
zone, each split into `ca/` (the zone's own CA material) and `leaf/` (what
that CA issues day to day):

| Path | What it is |
|---|---|
| `root/ca/.fogCA.{key,pem}` | The anchor. Key never regenerated, `0400 root:root`. The certificate is a real file, `0644`. |
| `root/ca/.fogCA.srl`, `root.cnf` | The root's serial and the config it was made from. They move with the certificate. |
| `client/leaf/.srvprivate.key`, `.srvpublic.crt` | The client communication keypair. The real files. |
| `client/.srvprivate.key`, `.srvpublic.crt` | Symlinks to the files in `client/leaf/`. This folder is `$PKI_client_cert_dir` by default. |
| `web/ca/.fogWebCA.{key,pem}` | Signs the vhost's certificate |
| `web/ca/.fogWebCAchain.pem` | CA + web intermediate |
| `web/leaf/.webLeaf.{key,pem}` | What the web server actually serves |
| `secureboot/ca/.fogSBCA.{key,pem,der}` | Signs the code-signing leaf; `.der` is the same certificate `MOK.der` publishes |
| `secureboot/leaf/sign.{key,pem}` | What `sbsign` actually signs with |

The tree is `/etc/fog/pki`. `/opt/fog/pki` is a symlink to it, so both names
reach the same files.

An install that already ran an earlier layout migrates its existing
key/cert material into this tree. Nothing is re-issued.

## What an upgrade does and does not change

| | |
|---|---|
| `pki/root/ca/.fogCA.pem` | **unchanged**, byte for byte. It moves here from `snapins/ssl/CA` |
| `ca.cert.der` | **unchanged** — no client re-pins |
| `.srvprivate.key` | **unchanged** — client authentication is unaffected |
| the web certificate | **new**, issued by the Web CA, on its own keypair |
| the Secure Boot MOK | **new** — see [[kb/how-tos/secure-boot-signing\|the Secure Boot guide]], this one needs action |

The only endpoint-visible change is Secure Boot.

## The snapin folder holds no SSL material

>[!info] Applies to FOG 1.6 and later
>FOG used to keep the root certificate and the client communication key links
>in `/opt/fog/snapins/ssl`. That folder is for snapins you upload. FOG now
>keeps all per-server SSL material in the PKI tree and creates nothing under
>the snapin folder (FOGProject/fogproject#2336).

On the first installer run after the upgrade, a master and a storage node do
the following:

- The installer moves the root certificate, the serial and `root.cnf` into
  `pki/root/ca/`. It compares the sha256 of the certificate before and after.
  It leaves the root where it was when the two differ.
- The certificate keeps the same bytes, so every fog-client keeps trusting the
  server.
- The installer removes the FOG links and moved files from `snapins/ssl`, then
  the empty folders. A file that FOG did not put there stays, and the installer
  warns you and lists it.
- `PKI_root_ca_cert` and `PKI_client_cert_dir` in `.fogsettings` change to the
  new paths when they named `snapins/ssl`.
- `PKI_client_cert_dir` defaults to `/opt/fog/pki/client`. That folder holds
  only the `.srvprivate.key` and `.srvpublic.crt` links. Set another folder with
  `-c`/`--ssl-path`.
- The database update changes the storage node SSL path in the web UI. A node that
  uses the old default, `/opt/fog/snapins/ssl`, gets `/opt/fog/pki/client`. A
  path you set stays as you set it.
- A node whose certificate does not match its key gets a warning. The
  installer does not make a new certificate.

The installer now stops when it finds the root **key** but not the root
**certificate**. It does not make a new root over the key. Restore the
certificate. To make a new root on purpose, run the installer with
`--recreate-CA`. That choice makes every deployed fog-client lose trust.

`--purge-snapins` no longer deletes the CA. See
[[installation/server/uninstall-fog-server|Uninstalling the Fog server]].

## Private key protection

The CA private key used to be readable by the web user — a remote code
execution in the PHP application could read the key the entire installation
trusts. `_hardenPkiPermissions` now locks each zone's CA key down after
generation:

| File | Mode | Why |
|---|---|---|
| `pki/root/ca/.fogCA.key` | `0400 root:root` | nothing on a running server needs it |
| `pki/secureboot/ca/.fogSBCA.key` | `0400 root:root` | same |
| `pki/web/ca/.fogWebCA.key` | `0600 root:root` | used only by root, through the sudo helper |
| `.srvprivate.key` | `0640 root:<apache>` | `certDecrypt()` must read this one |

>[!warning] This is pseudo-offline
>It protects the keys from a compromise of the web application, not from a
>compromise of the machine itself.

## Taking a key offline

```bash
/opt/fog/pki/fog-offline-ca-key /mnt/vault                  # the CA key
/opt/fog/pki/fog-offline-ca-key /mnt/vault --zone secureboot
```

The helper copies the key, verifies the copy still matches the certificate
that stays behind, and only then shreds the original — the key is what
leaves, never the certificate.

>[!warning] It's the certificate that must never move, not the key
>This warning is about a *different* file than the one you just offlined.
>Everything on the server chains to the CA's certificate, and the installer
>uses its presence — not the key's — to recognize that a CA already exists.
>Move or delete the *certificate* (root or intermediate alike) and the next
>run mints a brand new CA in its place, orphaning every intermediate and
>leaf beneath it and every client that already trusts what's enrolled.

Day to day nothing needs the key — only issuing a **new** intermediate, or a
new leaf beneath one whose own key is offline, does. The installer detects
an offlined key and says what to restore rather than failing inside
openssl.

## Leaf renewal

The web leaf lasts 825 days. That is the longest validity macOS and iOS
accept for a TLS server certificate, a private CA's included. The web leaf
also carries an extended key usage of serverAuth, which Apple requires too.
Any installer run in the web leaf's last 30 days signs a new one.

A daily job also renews the web leaf when it has 30 days or fewer left. It
runs `renewal-helper --zone web --if-due`, which does nothing until then.
The installer installs the job:

| System | Job |
|---|---|
| systemd | `fog-cert-renew.timer` and `fog-cert-renew.service` |
| Alpine | `/etc/periodic/daily/fog-cert-renew` |
| Others | `/etc/cron.daily/fog-cert-renew` |

The job skips a web certificate that FOG does not issue, such as one from
Let's Encrypt. It also skips a storage node: the node's web certificate
comes from the main FOG server. To see when the job runs next on systemd:

```bash
systemctl list-timers fog-cert-renew.timer
```

FOG shows a [[management/web/dashboard#Notices|notice]] above every page when the served certificate has 30 days or
fewer left. See [[management/web/dashboard#certificate-expiry-warning|Certificate expiry warning]].

The Secure Boot signing leaf defaults to 5 years. Nothing renews it
automatically. To rotate either leaf sooner:

```bash
/opt/fog/pki/renewal-helper --zone web
/opt/fog/pki/renewal-helper --zone secureboot
```

The web leaf re-issues from the online Web CA and reloads the web server.
The Secure Boot leaf re-issues from the Secure Boot CA and needs no
reload — nothing has to be re-enrolled in firmware, because it's the
intermediate that's enrolled, not the leaf. See
[[kb/how-tos/secure-boot-signing#rotating-or-removing-a-key|Rotating or removing a key]]
for the fleet-wide implications of that.

Either invocation refuses, and tells you the exact path to restore, if the
signing CA's private key isn't on this server. The web leaf invocation also
refuses on a leaf managed outside FOG — one whose canonical path resolves
outside this zone directory. Renew that one through your ACME client instead; see
[[external-ca-lets-encrypt|External CA & Let's Encrypt certificates]].

Nothing here runs on a timer — wire it into your own cron if you want
unattended renewal.

## Name constraints

Both intermediates carry `nameConstraints` and an `extendedKeyUsage`, so
neither can issue outside its zone or outside your network:

```
Web CA:          extendedKeyUsage = serverAuth
Secure Boot CA:  extendedKeyUsage = codeSigning
both:            permitted DNS: this server's hostname and domain
                 permitted IP:  all RFC1918 ranges, plus this server's own
```

Extend or narrow with:

```bash
./installfog.sh --internal-domain branch.example.local   # repeatable
./installfog.sh --internal-subnet 10.20.30.0/24          # repeatable; REPLACES
                                                          # the RFC1918 default
```

>[!warning] Constraints are fixed when the CA is issued, and a CA is never re-issued
>Renaming the server, or adding an `--extra-server-name` outside the
>permitted domains, produces a valid certificate that nothing accepts. The
>installer verifies the leaf against its issuer after signing and names the
>`rm -rf` that lets the CA be re-created with the new constraints.

**The Secure Boot CA carries no name constraints at all**, and since FOG 1.6
there is deliberately no setting or flag to add them. They don't constrain
anything that matters for code signing — a code-signing certificate carries no
names anyone resolves — and they sit in the one certificate UEFI and shim
actually parse, where a critical extension the firmware mishandles costs a
physical trip to every machine.

`--no-sb-name-constraints` used to make them opt-out, and was removed with the
setting behind it: an opt-out put the safe answer behind a flag nobody passes
until a fleet has already failed to boot. Existing servers keep whatever their
Secure Boot intermediate already carries, since an intermediate is never
re-minted. Constraints stay on the **Web** CA, where iPXE is a verifier FOG can
patch and firmware is not.

>[!note] A related trap, measured rather than assumed
>OpenSSL applies DNS constraints to the subject **CN** when a certificate
>carries no DNS SAN. A CN of `evil.example.com` under a `corp.local`
>constraint is rejected; the Secure Boot signing CN passes only because
>"FOG Project Secure Boot Signing" isn't hostname-shaped. Depending on that
>would mean a rename of that CN stops the fleet booting, so the signing leaf
>carries a permitted DNS SAN instead.

## Bringing your own CA

>[!info] FOG 1.6
>Per-zone bring-your-own-CA is a FOG 1.6 addition. On earlier releases, only
>bringing your own Secure Boot signing key/cert (a leaf, not a CA) is
>available.

Each zone is independently replaceable with a CA or key you already
run — the Web zone (`--web-ca-*`, or the legacy `--external-ca`) and the
Secure Boot zone (`--secureboot-ca-cert`, or a flat leaf via
`--secure-boot-key`/`--secure-boot-cert` on earlier releases) each have
their own flags and their own gotchas. **The Client Communication zone is
not replaceable this way, deliberately** — it's anchored at the certificate
every fog-client has already pinned, so replacing it means re-deploying
trust to every registered machine by some other means (GPO, client
reinstall); there's no built-in path for it. Full detail, commands, and
the flat-vs-CA distinction for Secure Boot: see
[[kb/reference/bringing-your-own-ca|Bringing your own CA]].

**If your CA carries `pathlen:0`** — an ordinary thing for an enterprise to
issue — it can't anchor an intermediate. The installer detects this, says
so, signs the web certificate directly from it instead, and leaves Secure
Boot on its self-signed key. Nothing is silently broken.

## Storage nodes

>[!info] FOG 1.6
>Storage node certificate issuance is a FOG 1.6 addition.

A storage node used to generate its own independent self-signed
`FOG Server CA`, so a fleet of five nodes had six unrelated CAs. Nodes now
ask the master for a certificate from the Web CA instead — authenticating
with the fogstorage database password they already hold, so nothing new
has to be distributed.

Two consequences worth knowing:

- **The node must be registered first.** A node the master doesn't know is
  refused, by design.
- **Any failure falls back to a self-signed certificate**, exactly as
  before, with an explanation — a node install must not break against a
  master that hasn't been updated yet.
- **An installer run renews it in its last 30 days.** A node asks the master
  for a new certificate when its own has 30 days or fewer left, the same
  window as the main server. If the master does not answer, the node keeps
  its current certificate and the installer prints the expiry date.
- **The daily job renews it too.** The same daily job as on the main server
  runs on a storage node. In the last 30 days it asks the master for a new
  certificate, the same way the installer does. If the master refuses or
  cannot be reached, the node keeps its current certificate, and the job
  exits with an error, so the timer or cron shows the failure. A
  certificate managed outside FOG is not touched.
- **An older master cannot renew a node.** A master without
  `service/nodecert.php` answers every request with an error, and the job
  fails each day. Update the master first.

## Certificate paths

>[!info] FOG 1.6
>Canonical-path symlink indirection is a FOG 1.6 addition.

FOG's own consumers — the vhost, `sbsign`, `certDecrypt()` — only ever
reference fixed canonical paths. Those paths may be symlinks, so the real
files can live wherever you keep certificates:

```bash
ln -sf /etc/pki/fog/server.key /opt/fog/pki/web/leaf/.webLeaf.key
ln -sf /etc/pki/fog/server.pem /opt/fog/pki/web/leaf/.webLeaf.pem
```

Relocating a certificate then never means editing the vhost. Two of these paths
work either way round: leave `PKI_web_vhost_cert`/`PKI_web_vhost_key` alone and
make each **resolve** to your file, as above, or set them in `.fogsettings` to
where your files really are. The installer resets one only while it still holds
a default of its own, so a path of your own survives every later run.
`PKI_web_trust_chain` behaves the same way. The other keys under the
`## Derived` marker genuinely are recomputed each run, and editing those does
nothing.

Either way FOG reads the target, sees it is outside this zone, and leaves it
alone.

>[!note]
>SELinux labels follow the symlink **target**, so a certificate outside the
>expected directories may need `restorecon` or `semanage fcontext` on the
>real path. And a private key relocated into a world-readable directory
>silently defeats the separation the Secure Boot signing helper depends on.

### Where to put a certificate you brought

>[!info] FOG 1.6
>The customizations tree is a FOG 1.6 addition.

`/etc/fog/customizations/pki/`, recorded as `PKI_custom_dir`. It is a
**sibling** of `/etc/fog/pki/`, not a directory inside it, and that is the whole
mechanism rather than a filing preference: FOG asks whether the canonical path
resolves inside the web zone, so anything here answers "the administrator's"
with no flag to set and nothing that can go stale. A `custom/` directory *under*
`/etc/fog/pki` would answer the opposite and be regenerated over.

The installer creates it and applies the right SELinux label, which is also the
fix for the labelling problem noted above — a directory FOG creates carries the
correct label instead of whatever an arbitrary location happened to have.

**Drop a pair in and re-run the installer.** Two names:

```
/etc/fog/customizations/pki/web-leaf.pem
/etc/fog/customizations/pki/web-leaf.key
```

FOG detects them, points the canonical paths at them, and stops re-issuing that
leaf. There is nothing to edit.

Both files are required, and they have to be a genuine pair — compared by
subject public key rather than RSA modulus, so an EC key is judged correctly. A
missing or mismatched key is **not** adopted: FOG's own leaf still serves,
whereas adopting one would point the vhost at a certificate the web server
cannot start with. Other filenames are not guessed at; record the path
explicitly instead.

`/etc/fog/customizations` is not `/opt/fog/customizations`, and the two run in
opposite directions — FOG *writes* the `/opt` one (copies of your files, made
before a run rebuilds the tree they lived in) and only *reads* the `/etc` one.
There is a `readme.txt` in each saying so. Certificates and keys are on the
`/etc` side for the same reason the PKI tree itself lives there; kernels and boot
images stay under `/opt`, because the filesystem standard does not put binaries
in `/etc`. See
[[management/server/supported-customizations|Supported customizations]].

## HTTPS and netboot

iPXE's netboot fetches (`boot.php`, the kernel, the initrd) are not tied to
FOG's own CA the way fog-client is:

| Web certificate issued by | Web UI / API / fog-client | iPXE netboot |
|---|---|---|
| Public CA (Let's Encrypt) | HTTPS, trusted natively | **HTTPS with no rebuild**, FQDN only |
| FOG's own PKI (this page) | HTTPS once `ca.cert.der` is trusted | HTTP by default; HTTPS with `embed-ca` |
| Your internal PKI | HTTPS once your root is trusted | HTTP by default; HTTPS with `embed-ca` |

The full decision, including what each install mode sets and what `embed-ca`
costs, is in [[kb/reference/netboot-transport-and-pki|Netboot Transport and PKI]].

Stock iPXE ships an unconditional public-CA fallback
(`ca.ipxe.org`) that cross-signs real-world public roots — Let's Encrypt
included — at connect time, independent of whether FOG rebuilt the binary
with its own CA baked in, and independent of Secure Boot enrollment status.
So a web certificate from a public CA on an FQDN gets you HTTPS netboot with
**no rebuild, and no loss of the signed Secure Boot shim.** That only fails
on a fully air-gapped network with no route to `ca.ipxe.org`.

Getting HTTPS netboot to work with FOG's own or your internal (non-publicly
trusted) CA instead means rebuilding iPXE with that CA baked in (`TRUST=`),
which is what `--install-mode embed-ca` does. That rebuilt binary is not
upstream's *Microsoft-signed* one — but it is not unsigned either. FOG signs
every EFI binary in its own TFTP tree with this server's Secure Boot signing
key, and upstream's signed shim will load it once that key has been enrolled
as a MOK on the machine. So the trade is not "lose Secure Boot"; it is **enrol
this server's key before the machine can netboot**, which reverses the usual
order in which a machine netboots first and enrols afterwards. See
[[kb/how-tos/secure-boot-mok-enrollment|Secure Boot MOK Enrollment]].

Enrolling your CA directly into UEFI firmware (`db`/`KEK`/`PK`, "Setup Mode" —
see [[secure-boot-setup-mode-enrollment|Secure Boot Setup Mode Enrollment]]) is
an alternative that bypasses shim entirely, not the only route.

Netboot stays on HTTP unless something asks otherwise, on fresh installs and
existing servers alike. It moves to HTTPS when the web certificate is declared
public (`PKI_web_cert_publicly_trusted`) or the rebuild is requested
(`BOOT_rebuild_ipxe_with_my_ca`).
A value FOG derived is re-derived on every run, so turning the trigger back off
returns netboot to HTTP. Override either way with `--netboot-proto http|https`,
which is remembered.

>[!note]
>Public Let's Encrypt for netboot works only on an FQDN in a domain you
>control — it doesn't need to be publicly reachable, DNS-01 is enough — and
>only on that exact FQDN, not a short hostname and not an IP. Set
>`FOG_WEB_HOST` to that FQDN or the generated boot URLs won't match the
>certificate.

>[!info] FOG 1.6
>The web/API-vs-netboot protocol split described above (`BOOT_url_proto`,
>`--netboot-proto`) is a FOG 1.6 addition, and its Nginx support is
>unverified — see [Still unverified](#still-unverified).

## Secure Boot

The Secure Boot zone follows the same shape as the web zone: the CA issues a
**FOG Secure Boot CA**, that intermediate is what gets enrolled in firmware
(`MOK.der`), and it issues a short-lived **code-signing leaf** that actually
signs the FOS kernels. `sbsign --addcert` embeds the intermediate in the
signature so shim can chain the leaf back to what was enrolled.

The point is rotation. Under the old flat model the enrolled certificate
*is* the signer, so replacing a signing key means a physical MokManager trip
to every machine. Enrolling the issuer instead means leaves can be rotated
or reissued while the fleet keeps booting.

Start at [[kb/how-tos/secure-boot-signing|Secure Boot: signing FOS with your own key]]
for the concepts and rotating/removing a key; enrollment itself is split
into [[kb/how-tos/secure-boot-mok-enrollment|MOK enrollment]] (any release) and
[[secure-boot-setup-mode-enrollment|Setup Mode enrollment]] (FOG 1.6,
unattended).

>[!warning] Servers that already enrolled a flat MOK
>A server that generated a self-signed MOK under an earlier build is moved
>onto the intermediate, and any machine that enrolled the old key must
>enroll once more. This only affects very early testers of the redesign —
>see
>[[kb/how-tos/secure-boot-signing#the-old-flat-mok|the note in the Secure Boot guide]].

## Still unverified

- **Nginx.** Vhost changes for this redesign (the managed-block splice, the
  `BOOT_url_proto` redirect exclusion) have been exercised on Apache only.
- **Secure Boot with name constraints, on hardware.**
- **Node certificate issuance against a real second machine.** The endpoint
  and the signing helper are each verified in isolation; the two halves
  haven't been run against each other across a network.

If you've tested one of these and can confirm it working (or not), please
open a pull request against this page — an inline edit on GitHub is enough —
or post on the [FOG forums](https://forums.fogproject.org/) so this page can
be updated with a confirmed result instead of a caveat.
