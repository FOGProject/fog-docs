---
title: Upload Refused — "Choose all three files" or No File Was Uploaded
aliases:
    - Upload Refused by the PHP Limit
    - Choose all three files the BCD store boot.sdi and boot.wim
    - The upload is larger than this server accepts
description: Why a large upload to FOG arrives empty, and how to raise the PHP upload limits
context_id: upload-refused-php-limit
tags:
    - troubleshooting
    - web-ui
    - winpe
    - snapins
---

# Upload Refused — "Choose all three files" or No File Was Uploaded

## Symptom

You select every file and submit a large upload. FOG says that files are missing:

```
WinPE Boot Media Create Fail
Choose all three files: the BCD store, boot.sdi and boot.wim.
```

Later versions give the real reason:

```
The upload is larger than this server accepts (100M). Raise post_max_size and upload_max_filesize in php.ini.
```

## Cause

PHP has its own upload limits, `post_max_size` and `upload_max_filesize`. When a
request is larger than `post_max_size`, PHP drops the whole form. FOG then sees no
files.

The installer raised the limits only when `php.ini` held the stock values `8M` and
`2M`. Another value, for example `100M`, stayed.

## Fixed in

`dev-branch` after 1.8.1, and the next stable release. In these versions:

- The installer raises both limits to `3000M` when they are lower. A higher value,
  or no limit, stays.
- The installer prints a warning when another PHP file sets a lower value. It does
  not change that file.
- FOG names the limit when an upload is too large.

Run the installer again after the update. It makes the change.

## Workaround

1. Open the `php.ini` that PHP-FPM uses. On RHEL, Fedora, Rocky and Oracle Linux it
   is `/etc/php.ini`. On Debian and Ubuntu it is `/etc/php/<version>/fpm/php.ini`.
2. Set these two values:

    ```ini
    post_max_size = 3000M
    upload_max_filesize = 3000M
    ```

3. Restart PHP-FPM. The service is `php-fpm` on RHEL, Fedora, Rocky and Oracle Linux.
   It is `php<version>-fpm` on Debian and Ubuntu.
4. Submit the upload again.

If the limit does not change, another file sets it. Look for the two names in the
`.ini` files that PHP loads after `php.ini`, and in the PHP-FPM pool file.
