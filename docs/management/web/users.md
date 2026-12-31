---
title: User Management
aliases:
    - User Management
description: Details how to manage users in the ui
context_id: users
tags:
    - in-progress
    - management
    - users
    - web-ui
    - web-management
---


# User Management

## Overview

Users in fog can log into the web gui and can run password protected
tasks from the pxe menu (i.e. deploy/capture)

## Creating Accounts

All accounts are created under the **Users** section of the FOG Web UI.

-   To create a new account in FOG 1.9 and later, open the user list and click
    **Add**. In earlier versions, click on the "New User" button on the left
    hand side of the page.

    -   All accounts must have a unique username, and a password.

        -   You can also give API access or a friendly display
            name

-   After filling in the required information click on the "Create
    User" button.

## Modifying users

FOG accounts can be modified from within the users section.

-   First you must locate the account you wish to modify by clicking on
    the "List all Users" button on the left hand side of the page.

-   When a user is located, click on the username to get to the edit
    page

-   Make Changes to the General (name), password, or api settings.

    -   Hit **Update** to save changes
    -   Use the tabbed navigation to find the general, password, and
        api settings

>[!info] Applies to FOG 1.7.2 and later
>The API tab does not show the user's stored API token. The token field is
>empty, and its placeholder says `Unchanged - use Reset Token to replace`. Leave
>it empty to keep the stored token. Click **Reset Token** to make a new one. To
>stop the user from using the API, clear **User API Enable**. You cannot clear the
>token from this page. Before 1.7.2, the tab showed the token.

### Change several users at once (1.9)

>[!info] Applies to FOG 1.9 and later
>In the user list, select one or more users. The buttons are below the table.
>**Enable selected** has a menu with the other three.
>
>| Action | What it does |
>|---|---|
>| **Enable selected** | The accounts work again, with the API access they had. |
>| **Disable selected** | The users are signed out at their next request. Their API tokens stop until you enable the accounts again. |
>| **Turn on API access** | The same as **User API Enable** on the API tab. |
>| **Turn off API access** | The User API Token and Basic sign-in stop. Tokens that start with `fog_` keep working. To stop those, disable the account or the token. |
>
>Disable and Turn off ask first. FOG changes one user after the other. Cancel
>stops the users that FOG did not change yet.
>
>You need `user.edit`, and the rules of the edit page apply to each user. A
>refused user stays selected, and the message says why. For example, FOG does
>not disable your own account, and it does not disable the last administrator.
>
>For a user who signs in through LDAP or OpenID Connect, an account that you
>disable stays disabled, and API access that you turn off stays off. If "Allow
>API" is off on the LDAP server or the provider, the next sign-in turns API
>access off again. The message then says so.

### Who can change how another user signs in (1.8.1)

>[!info] Applies to FOG 1.8.1 and later
>You can always change your own sign-in fields. To change the name, the
>password, the type or an API setting of another user, you need every
>permission and every site of that user. A user with full access (`*`) meets
>this for any user.
>
>Two changes always need full access:
>
>- the sign-in source of an account, such as **Return To Local Login**;
>- the name of an account that signs in through LDAP.
>
>If you do not meet the rule, FOG saves nothing and refuses with
>`You cannot change how an account signs in when it has access that you do not have.`
>or
>`Only a user with full access can change the sign-in source of an account, or rename an account that has one.`
>The API answers HTTP 403. Each refusal writes a denied row to the audit log.
>
>For example, a help desk user can reset the password of a user with fewer
>permissions, but not the password of an administrator. Other fields, such as
>the display name, need only `user.edit`.
>
>An API token with a scope list can change the sign-in fields of its own
>account only when the list covers everything the account holds.

### Who can delete another user, or take a role away (1.8.1)

>[!info] Applies to FOG 1.8.1 and later
>You can take away only the access that you have.
>
>- To delete a user, you need `user.delete`, and every permission and every
>  site of that user.
>- To take a role or a user group off a user, you need everything that the role
>  or the user group gives. See [Roles](https://docs.fogproject.org/en/latest/management/web/roles/).
>
>A user with full access (`*`) meets this for any user. You can still delete a
>user with no role.
>
>If you do not meet the rule, FOG deletes nothing and refuses with
>`You cannot delete an account that has access that you do not have.`
>The API answers HTTP 403. The refusal writes a denied row to the audit log.
>
>For example, a help desk user can delete a user with fewer permissions, but
>must ask an administrator to delete an administrator.

### Who can set or issue a token for another user (1.7.2)

>[!info] Applies to FOG 1.7.2 and later
>You can always change your own token. To set or issue a token for another
>user, you need two things:
>
>- the `apitoken.create` permission, and
>- every permission and every site of that user. A user with full access (`*`)
>  meets this for any user.
>
>The rule applies to each place that hands over a credential for another user:
>
>- **Reset Token** on the user's API tab;
>- **Issue Token** on the user page;
>- issuing a token for a user on the API Tokens page;
>- creating, rotating or enabling an OAuth client for a user.
>
>If you do not meet the rule, FOG refuses with
>`You can only set a token for a user whose permissions and sites are within your own.`
>If you lack `apitoken.create`, FOG refuses with
>`You do not have permission to issue API tokens.`
>FOG hides **Reset Token** when it would refuse.
>
>Each refusal writes a denied row to the audit log, with the reason. The row
>never holds a token.
>
>Before 1.7.2, `user.edit` was enough to set another user's legacy token. An
>issuer could also issue a token for a user in sites outside their own.

>[!info] Changed in FOG 1.8.1
>- **The User API Token of another user** (the field on the **API** tab, and
>  **Reset Token**) needs full access (`*`). This older token cannot carry
>  limits. Use **Issue Token** instead: it makes a `fog_` token.
>- **A `fog_` token for another user** that you issue without a scope list gets
>  the permissions you hold as its scopes. It does not gain more when that user
>  gets a new role. A user with full access can still issue a token with no
>  limits.
>- Tokens that exist already do not change.

## Password rules

Three settings in **FOG Configuration → FOG Settings → User Management**
set the rules for a FOG password:

| Setting | What it does | Default |
|---|---|---|
| `FOG_USER_MINPASSLENGTH` | The minimum number of characters. | `4` |
| `FOG_USER_VALIDPASSCHARS` | A regular expression. The password must match it. | `(?=.*){4,}` (any password) |
| `FOG_USER_VALIDPASSHELPMSG` | The text FOG shows after "Does not meet the requirements." | `Must be at least 4 characters.` |

`FOG_USER_VALIDPASSCHARS` is a regular expression, not a list of allowed
characters. The browser runs it as a JavaScript regular expression.
For example, this pattern requires a lowercase letter, an uppercase letter,
and a digit:

```
^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$
```

If you change the pattern, change `FOG_USER_VALIDPASSHELPMSG` to describe it.

FOG Settings refuses a pattern that no password can match, or that does not
compile. It also refuses PCRE syntax that JavaScript reads differently: an
escape such as `\A`, `\z` or `\p`, a POSIX class such as `[[:alpha:]]`, and an
inline flag such as `(?i)`. See
[[password-does-not-meet-the-requirements|Password "Does not meet the requirements."]].

>[!note] The server checks these rules
>FOG checks the rules on the server for every password a person sets. This
>covers the add form, the **Password** tab, the API (create, edit and bulk
>edit), and an import that gives a typed password. The API answers a refused
>password with HTTP 400 and the same message the User page shows.
>
>FOG does not check a password that it generates, such as the random
>password of an API-only account. It does not check an imported password
>hash, because the password inside a hash cannot be read.
>
>The API also refuses a `FOG_USER_VALIDPASSCHARS` value that FOG Settings
>refuses.
>
>Before FOG 1.7.0, only the User page in the
>browser checked the rules.

## Disabling an account

>[!info] New in FOG 1.9
>An account can be turned off without being deleted. Older FOG servers have no
>**Enabled** box.

To turn an account off, open the user, clear **Enabled** on the **General** tab,
and click **Update**. To turn it on again, select **Enabled** and click
**Update**. You need the `user.edit` permission, and all the access that the
account has.
To do this for several users, see
[Change several users at once](#change-several-users-at-once-19).

A disabled account keeps its roles, groups, sites, API tokens and OAuth
clients. FOG refuses it everywhere it can be used:

- the web login, the iPXE menu login and the FOS credential check;
- an open browser session, which ends on its next request;
- a remember-me cookie;
- an identity provider sign-in (OpenID Connect, LDAP);
- the API with a Bearer token, the `fog-user-token` header or Basic
  authentication;
- the OAuth token URL, for a client of the account;
- impersonation, of the account and by the account;
- a boot PIN the account requested;
- the webhook endpoints the account owns, which stop getting events.

The refusal is the same answer that a wrong password or a wrong token gets. It
does not show that the account exists. The audit log records each refusal as
denied, with the text `account disabled`.

When you enable the account again, all of these work again. FOG keeps the
tokens and the sessions do not come back: the user signs in again.

The **Users** list shows the state in the **Enabled?** column. The API field is
`disabled`: `1` is disabled, `0` is enabled.

FOG refuses these changes:

- You cannot disable your own account. On your own account the **Enabled**
  box is locked.
- You cannot disable the last enabled administrator. FOG refuses with
  `This would leave no account able to administer FOG.`
- You cannot disable or enable an account that has access that you do not have.
  FOG refuses with `You cannot change how an account signs in when it has access
  that you do not have.`

A disabled administrator does not count as an administrator. So FOG also
refuses to delete the last enabled administrator, or to take its role away,
when the only other administrators are disabled.

## Accounts that sign in through a directory

An account created by — or handed to — an identity provider does not have
a **Password** tab. FOG refuses a local password for those accounts by
design, so a password typed there could only ever be one that nothing
would accept, and being told *"User updated!"* about it is worse than not
being offered the box.

Instead, the **General** tab shows a read-only **Signs In With** field
naming the source, so you can tell at a glance which accounts these are.

### Returning an account to a FOG password

On that same tab, tick **Return To Local Login** and press **Update**. The
Password tab appears on the next page load, and you can set a password.

>[!warning] Set the password straight afterwards
>Whether the account can still sign in through its provider once you do
>this depends on the provider:
>
>- **[LDAP](https://docs.fogproject.org/en/latest/management/web/ldap/)** sign-in **stops working**. FOG only accepts LDAP's
>  word for an account that carries the source stamp — that restriction is
>  what stops a plugin authenticating a local account — so removing the
>  stamp removes the LDAP login too.
>- **[OpenID Connect](https://docs.fogproject.org/en/latest/management/web/oidc/)** sign-in is **unaffected**. It never goes
>  through FOG's password check at all.
>
>Either way, an account with no auth source and no password set cannot
>sign in with a password. Do both steps in one sitting.

There is no way to go the other direction from this page. Handing an
account *to* a directory takes its local password away, which is how an
install locks itself out, and that is not something a general-details form
should do as a side effect. See [The Local Login Page](https://docs.fogproject.org/en/latest/management/web/local-login/).

### API access of a directory user

>[!info] Applies to FOG 1.9 with LDAP plugin 1.8.0 and OpenID Connect plugin 1.7.0 or later

Two things decide about the API access of a person who signs in through LDAP or
OpenID Connect:

- **Allow API** on the LDAP server or the provider is the upper limit. When it
  is off, the next sign-in turns API access off.
- **User API Enable** on the **API** tab of the person is your decision for this
  person. When you turn it off, no sign-in turns it on again.

FOG remembers who turned API access off, and the **API** tab says it:

| Text on the API tab | What it means |
|---|---|
| `A sign-in keeps API access off: the directory does not allow it, or did not answer.` | A sign-in took it. A later sign-in gives it back when the directory allows it. |
| `API access is off, and no sign-in turns it on, also when "Allow API" is on.` | An administrator turned it off, or FOG does not know who did. Only an administrator turns it on. |

To make an off by a sign-in your own decision, turn API access on and click
**Update**. Then turn it off and click **Update** again.

When you turn API access on while the server or the provider does not allow it,
FOG saves it and shows a warning. The next sign-in turns it off again.

>[!warning] After the update to FOG 1.9
>FOG cannot know who turned API access off before the update. So each directory
>user whose API access is off keeps it off, also when **Allow API** is on. To
>give it, turn it on once on the page of the user.

**API clients:** a request that sends `api` with the value off counts as the
decision of an administrator, also when it only sends back what it read before.
So a program that reads a user, changes the display name and sends the whole
user back can make an off by a sign-in permanent. Send only the fields that you
change. The field `apiOffBy` shows `signin` when a sign-in turned API access off.
No client can set it.

## OAuth clients

>[!info] FOG 1.7.2 and later
>An older FOG server has no OAuth clients and no token URL. It answers
>`404 Not Found` on `/api/v1/oauth/token`.

An OAuth client lets a script or an integration get a short-lived API token
with a client ID and a secret. The API page describes the token request. See
[API](https://docs.fogproject.org/en/latest/kb/integrations/api-v1/#oauth-20-client-credentials).

A client is bound to one **API-only** user. A user who is not API-only cannot
have a client. A client of a user who stops being API-only stops working.

### Create a client

1.  Open the **API** tab of the API-only user.
2.  Find the **OAuth Clients** card.
3.  Click **Create Client**.
4.  Enter a **Name** that says what the client is for.
5.  Choose the **Access**. The choices are below this procedure.
6.  Click **Create Client**.
7.  Copy the **Token URL**, the **Client ID** and the **Client secret**. The
    script sends the ID and the secret to the token URL to get a token.

>[!info] FOG 1.8.0 and later
>An older FOG server shows only the **Client ID** and the **Client secret**
>after you create the client. The token URL is in the first sentence of the
>**OAuth Clients** card. It is `{webroot}/api/v1/oauth/token`.

>[!info] FOG 1.8.0 and later
>In FOG 1.7.2, the form has one list of permission names and no Access choice.
>You pick each scope by name.

The **Access** choice sets the client's scopes:

| Access | Scopes the client gets |
|---|---|
| Everything this client can hold | Every permission that the bound user and you both hold. Managing users, user groups, roles, API tokens and OAuth clients is never included. This is the default. |
| Read-only | Only the `view` permissions that the bound user and you both hold. |
| Custom | Only the permissions you tick in the grid. |

FOG saves the scopes as a list when you create the client. A permission added
later, for example by a plugin, is not in that list. To give a client the new
permission, create a new client.

The **Custom** grid has one row for each area, such as **Hosts** or **Images**.
The columns are **All**, **View**, **Create**, **Edit**, **Delete** and
**Task**. **Other** holds the actions that only one area has, such as **Enroll**
for agent credentials or one box for each task type. **All** gives every action
of the area (`host.*`), and it locks the other boxes of the row. A box that is
greyed out is a permission that the bound user or you do not hold. FOG would
refuse it.

>[!warning] FOG shows the secret once
>FOG stores only a hash of the secret. You cannot read it again. If you lose it,
>rotate the secret.

A client always names its scopes. A client cannot hold `*`, `apitoken`,
`oauthclient`, `user`, `usergroup` or `role`. Both the bound user and you must
hold each scope you pick.

You need the `oauthclient.create` permission to create a client. `oauthclient.view`,
`oauthclient.edit` and `oauthclient.delete` control the other actions.

A client token gets exactly what its scopes allow. This includes agent enrollment
(`host.create`, `host.edit`), boot PINs (`task.task`) and webhook secrets
(`webhook.*`). Pick only the scopes the job needs.

### Rotate, enable, disable and delete

Select a client in the card, then click the button. The buttons are below the
table. **Delete selected**, the amber **Rotate secret** and **Enable selected**
are on the left. **Disable selected** is in the menu of **Enable selected**: click
the arrow beside it. **Create Client** is on the right.

| Button | What happens |
|---|---|
| **Rotate secret** | FOG makes a new secret and shows it once. The old secret stops working. Every token the client holds stops working. |
| **Disable selected** | The client cannot get tokens. Every token it holds stops working. |
| **Enable selected** | The client can get tokens again. Its old tokens stay disabled. |
| **Delete selected** | FOG deletes the client and every token it issued. You cannot undo this. |

To rotate or enable a client, you must hold every scope of the client. The bound
user's permissions must also fit inside yours. FOG answers `403` if they do not.
Disable and delete need only `oauthclient.edit` and `oauthclient.delete`,
because they hand nothing over.

The **Enabled** column and the **Last Used** column show the state of each
client. Change how long a token lives with the setting `FOG_OAUTH_TOKEN_TTL`
(default 3600 seconds) in **FOG Configuration → FOG Settings → API System**.

## Hidden notices

You can hide a [[management/web/dashboard#Notices|notice]] for a week or permanently. FOG saves the choice for your user account, so it follows you to any browser. Other users still see the notice.

To show a hidden notice again, use [[management/web/users#Saved for you|Saved for you]]. A hidden notice can also come back by itself. See [[management/web/dashboard#When a hidden notice shows again|When a hidden notice shows again]].

## Saved for you

FOG remembers some of your choices. To see and undo them, open the user menu and select **Preferences**. The **Saved for you** section lists what FOG remembers for your user account.

The list has these groups. A group with nothing in it does not show.

| Group | What it lists | Button |
|---|---|---|
| **Hidden notices** | Each notice that you hid, with **permanently** or **until** and a date and time | **Show again** |
| **Table layouts** | Each list or table with a saved [[list-layout\|layout]] | **Reset** on each row, and **Reset all table layouts** for the group |
| **Log viewer** | **Lines and order**, the log viewer options | **Reset** |
| **Side menu** | **Closed sections**, the [[management/web/dashboard#Side menu\|sections of the side menu]] that you closed (FOG 1.9 and later) | **Reset** |
| **Other** | Any other saved item, shown by its key | **Reset** |

Your theme, language, time zone and time format are not rows in this list. They have their own controls in the same dialog.

With nothing saved, the dialog says **Nothing is saved.** If FOG cannot read the list, it says **The saved preferences cannot be read.**

### Show a hidden notice again

Click **Show again**. If the notice still applies, it comes back at once.

### Reset

-   **Reset** removes the one item on its row.
-   **Reset all table layouts** removes every saved table layout.
-   **Reset all preferences**, at the end of the section, removes every hidden notice, every table layout, the log viewer options and everything else in the list. Your theme, language, time zone and time format also go back to the server default. FOG asks first. Click **Reset all preferences** again to confirm, or **Cancel** to keep everything.

A reset layout is also gone in your other browsers.

After **Reset**, **Reset all table layouts** or **Reset all preferences**, the page loads again when you close the dialog. Until then, FOG does not save changes to a table layout.

## Restricting what a user can do

Starting with FOG 1.6, each user account has a **Roles** tab where you
can assign one or more roles to limit what the account can see and do.
A user with no role has no access at all, so every account needs at
least one. See [Roles & Permissions](https://docs.fogproject.org/en/latest/management/web/roles/) for details.
