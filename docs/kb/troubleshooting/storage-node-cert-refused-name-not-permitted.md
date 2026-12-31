---
title: Storage Node Web Certificate Refused — The FOG Web CA Does Not Permit the Name
aliases:
    - Storage Node Web Certificate Refused — The FOG Web CA Does Not Permit the Name
    - the FOG Web CA does not permit the name(s)
    - The master declined to issue a web certificate
    - this node has no resolvable hostname, and its Storage Node name is not usable as one
description: Why a storage node install cannot get a web certificate from the main server when its hostname is short or outside the Web CA's permitted names, and how to rename the node record or widen the CA
context_id: storage-node-cert-name-not-permitted
tags:
    - troubleshooting
    - storage-node
    - certificates
    - security
    - installer
---

# Storage Node Web Certificate Refused — The FOG Web CA Does Not Permit the Name

>[!info] FOG 1.6.0 and later
>A storage node requests its web certificate from the main server on FOG 1.6.0
>and later.

## Symptom

A storage node install ends with the step "Requesting a web certificate from
the master" marked `Skipped`. Above it, the installer prints one of these
lines:

```
 * The master declined to issue a web certificate: the FOG Web CA does not permit the name(s) fog5c-node. It permits names under: example.com. Rename this storage node to a hostname under one of them in Storage Management, or give it a PTR record under one of them, then retry.
```

```
 * The master declined to issue a web certificate: this node has no resolvable hostname, and its Storage Node name (10.0.0.5) is not usable as one. Give it a PTR record in DNS, or rename it to a hostname in Storage Management, then retry.
```

The node keeps its own self-signed certificate. The node edit page shows an
empty **TLS Pin** field.

## Cause

The main server builds the names of the node's certificate from what it
knows. It does not read them from the node. It tries these in order:

- The address the request came from, and the address recorded for the node.
- The reverse DNS (PTR) name of that address.
- The Name of the storage node record, when reverse DNS gives no usable name.

The certificate must carry at least one DNS name. The signing helper
`fog-sign-node-cert` checks every DNS name against the name constraints of the
FOG Web CA. It refuses a name outside them. Then the main server tries the
node's Name in place of a refused reverse DNS name.

The refusal happens when both names fail. A short name such as `fog5c-node`
has no domain, so the Web CA does not permit it. The installer registers the
node record with the same short name, so the fallback fails too. The Web CA
permits the names of the main server, and every domain given with
`--internal-domain` at install. The domain of the main server is always
permitted.

The second line above has the same cause. The Name of the node record is an IP
address, or it is not a valid hostname, and reverse DNS gives nothing.

The node gets no certificate, so it has no TLS pin. FOS pins the web
certificate key of a node. Without a pin, the node serves no HTTPS image
deploys, agent snapins or firmware files. Deploys use NFS, as before, and FOG
shows no error. See
[The TLS pin](https://docs.fogproject.org/en/latest/management/web/storage-node/#the-tls-pin).

## Fix

Rename the storage node record to a name that the Web CA permits:

1. Open **Storage Management**, and edit the storage node.
2. Change **Name** to a fully qualified name under the domain of the main
   server, for example `fog5c-node.example.com`. Update the node.
3. On the storage node, run this command as root:

```
systemctl start fog-cert-renew.service
```

The service requests the certificate again. When it succeeds, the node edit
page shows the TLS pin.

The name you give must be a valid hostname. The main server uses the Name
only when reverse DNS gives no name, or when the Web CA refuses the reverse
DNS name. A PTR record under a permitted domain also works. The node does not
need a rename then.

## Alternative: widen the Web CA

Run the installer on the main server again, with the domain of the node:

```
./installfog.sh --internal-domain example.com --reissue-web-ca
```

`--internal-domain` adds a domain to the name constraints of the Web CA and
the Secure Boot CA. You can repeat it. `--reissue-web-ca` re-issues the Web CA
with the same root and key, so the new constraints take effect. After that,
run the installer on the storage node again, or start `fog-cert-renew.service`
there. See
[Fog installer command line options](https://docs.fogproject.org/en/latest/installation/server/command-line-options/).

This changes the names that the Web CA permits for every certificate that it
issues. Use the rename when one node is the only problem.

## See also

- [The TLS pin](https://docs.fogproject.org/en/latest/management/web/storage-node/#the-tls-pin)
- [Fog installer command line options](https://docs.fogproject.org/en/latest/installation/server/command-line-options/)
