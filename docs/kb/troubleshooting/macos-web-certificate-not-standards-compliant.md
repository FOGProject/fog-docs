---
title: Safari Rejects the FOG Web Certificate — Not Standards Compliant
aliases:
    - certificate is not standards compliant
    - Safari does not trust the FOG web UI
    - macOS FOG certificate Always Trust does not work
description: Why Safari and other macOS and iOS browsers reject the FOG web certificate as "not standards compliant", even with the FOG CA trusted, and how to fix it
context_id: macos-web-certificate-not-standards-compliant
tags:
    - troubleshooting
    - certificates
    - https
---

# Safari Rejects the FOG Web Certificate — Not Standards Compliant

>[!info] FOG 1.6 and later
>Fixed in FOG 1.6 dev-branch builds after 2026-12-08. It ships in the next stable release.

## Symptom

You trust the FOG CA on a Mac, as [[kb/integrations/external-ca-lets-encrypt|the certificate pages]] describe. Windows browsers then accept the FOG web UI. Safari on macOS does not. The certificate details show this, in red:

```
"<server name>" certificate is not standards compliant
```

Setting the certificate to "Always Trust" does not help. When you reload the page, the error comes back. Firefox works only with an exception.

## Cause

Apple sets two rules for every TLS server certificate on macOS and iOS. The rules also apply to a private CA, such as the one FOG creates:

- The certificate must have an extended key usage of **serverAuth** (TLS Web Server Authentication).
- The certificate must be valid for **825 days or fewer**.

Earlier FOG 1.6 versions signed the web certificate with no extended key usage, for 1825 days. It broke both rules. Trust in the CA cannot override them.

## Fix

Update FOG to a version that has the fix, and run the installer. The installer signs a new web certificate with serverAuth, valid for 825 days. You do not need to trust the CA again: the new certificate comes from the same CA.

Then reload the FOG web UI in Safari. If you set "Always Trust" on the old server certificate in Keychain Access, delete that entry. Keep the trust on the FOG CA.

The certificate now lasts 825 days. Any installer run in its last 30 days signs a new one. You can also renew it at any time:

```bash
sudo /opt/fog/pki/renewal-helper --zone web
```

## Workaround on earlier versions

There is no workaround in FOG. The installer always signs the old shape. Use a browser that does not apply Apple's rules, or use a certificate from your own CA, as [[kb/integrations/external-ca-lets-encrypt|Using an External CA or Let's Encrypt]] describes.

## See also

- [[1.6/kb/reference/pki-zones#leaf-renewal|Leaf renewal]]
