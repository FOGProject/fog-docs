---
title: Adding a Pushbullet Account Shows an Error
aliases:
    - Adding a Pushbullet Account Shows an Error
    - The server answered 500 with no readable message
description: Why the Pushbullet add page shows an error although FOG saved the account
context_id: pushbullet-add-account-shows-error
tags:
    - troubleshooting
    - plugins
---

# Adding a Pushbullet Account Shows an Error

## Symptom

On **Pushbullet Accounts → Create New Pushbullet Account**, FOG shows an error:

```
Bad Response
The server answered 500 with no readable message.
```

The account is in the list anyway. The PHP error log shows
`Call to undefined method stdClass::pushNote()`.

## Cause

FOG saved the account. Then the page sent the welcome message in a wrong way and
stopped.

## Fixed in

fog-plugins v1.6.47 or later. In these versions:

- A welcome message that fails goes to the error log. The add succeeds.
- A token that Pushbullet refuses saves nothing. The page says
  `Pushbullet did not accept the token`.
- When the FOG server cannot reach Pushbullet, the page says
  `Pushbullet did not answer`, and saves nothing.
- A notification that fails for one account does not stop the other accounts.

## Workaround

None is necessary. The account is saved. Check it under
**Pushbullet Accounts → List All Pushbullet Accounts**. Do not add it again.
