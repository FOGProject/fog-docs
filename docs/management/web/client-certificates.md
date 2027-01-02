---
title: Client Certificates
aliases:
    - Client Certificates
description: The list of the CA certificates that the computers must trust, which files FOG accepts, and who may change the list
context_id: client-certificates
tags:
    - 1_10-changes
    - management
    - web-management
    - web-ui
    - certificates
---

# Client Certificates

>[!info] Applies to FOG 1.10 and later

**Client Certificates** is the list of the CA certificates that your computers must
trust, for example the CA behind your reverse proxy.

>[!note] FOG does not install them yet
>In this Beta version you can only keep the list. To give a certificate to hosts,
>and to install it with the FOG agent, come in a later version of 1.10. Until then,
>use a [[management/web/software|software entry]] or a Group Policy.

It has nothing to do with the certificates of the FOG server. Those are on
[[management/web/certificates|the Certificates page]].

## Add a certificate

1. Open **Client Certificates**, then **Create New**.
2. Give it a name.
3. Choose the certificate file, and create the entry.

FOG reads the rest from the file: the kind, the names, the SHA-256 and the dates.

| The certificate | FOG |
|---|---|
| A root: it is signed by its own key | Accepts it, also when it is the certificate of one server |
| An intermediate CA: another CA signed it | Accepts it |
| The certificate of a server, signed by a CA | Refuses it. Upload the CA that signed it |
| A file with a private key, such as a `.pfx` | Refuses it, and does not store it |
| More than one certificate, or one that has ended | Refuses it |

The file can be PEM or DER, with up to 16 KiB for the certificate.

You can change only the name and the description later. When a CA is renewed, add
the new certificate as a new entry. The list marks a certificate that ends within
60 days.

## Who may use the page

The page has a permission of its own, **Client Certificates**. After the update, only
a role with full access has it.

>[!warning] Give this permission only to a person whom you trust fully
>The owner of a CA that the computers trust can read their encrypted traffic.
