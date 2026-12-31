---
title: OpenID Connect Sign-in
aliases:
    - OIDC
    - OIDC Plugin
    - Single Sign-On
    - SSO
    - Entra ID Login
    - Keycloak Login
    - Google Workspace Login
    - Single Logout
    - Forced SSO
description: How the OpenID Connect plugin lets people sign in to FOG with an identity provider, and which role each one receives
context_id: oidc
tags:
    - 1_9-changes
    - 1_6-changes
    - management
    - users
    - roles
    - permissions
    - plugins
    - oidc
    - web-ui
    - web-management
---

# OpenID Connect Sign-in

## Overview

The **OIDC** plugin lets people sign in to FOG with an identity
provider — Entra ID, Keycloak, Okta, Google Workspace, or anything else
that speaks OpenID Connect — instead of a password stored in FOG.

>[!note] This page describes FOG 1.6
>The plugin needs extension points that landed during 1.6 development
>and does not exist on 1.5. Its manifest refuses to activate on anything
>older.

It differs from [LDAP Authentication](https://docs.fogproject.org/en/latest/management/web/ldap/) in one way that matters
before anything else: **nothing types a password into FOG**. The browser
is redirected to your provider, the person signs in there, and comes
back carrying a signed token. FOG never sees the credential, so there is
nothing for it to store or leak.

Local password login always keeps working. That is not a setting you can
turn off — see [[#Break-glass]].

## Adding a provider

**OpenID Connect → Create New OpenID Connect Provider.**

| Field | What to put in it |
|---|---|
| **Name** | Whatever you want on the login button, e.g. `Company SSO` |
| **Issuer** | The issuer URL from your provider, `https://` only |
| **Client ID** | From the application you registered at the provider |
| **Client Secret** | From the same place |
| **Scopes** | Defaults to `openid profile email` |
| **Username Claim** | Which claim names the FOG account. Defaults to `preferred_username` |
| **Group Claim** | Which claim carries group membership. Defaults to `groups` |
| **Other addresses of this server** | Only when people open FOG under more than one name. Empty by default — see [[#A server with more than one address]] |
| **Enabled** | Off until you switch it on |
| **Single Logout** | Signing out of FOG also ends the session at the provider. Off by default — see [[#Signing out]] |
| **Redirect Login To This Provider** | Send everyone straight to the provider instead of showing FOG's login form. Off by default — read [[#Sending everyone straight to the provider]] before ticking it |

You do not enter the authorization, token or key endpoints. FOG reads
them from `<issuer>/.well-known/openid-configuration` on every sign-in,
so they cannot drift from what your provider currently publishes.

>[!note] A new provider is created switched off
>Adding the row is not the same act as putting a new way into your
>server, and filling in a client secret takes a few minutes. Nothing is
>reachable until you tick **Enabled**.

### The redirect URI to register at your provider

The provider needs to know where to send people back. FOG shows the
exact value on the provider's own page — copy it from there rather than
typing it, because it is built from your `FOG_WEB_HOST` and
`FOG_WEB_ROOT` settings and has to match byte for byte. It looks like:

```
https://fog.example.com/fog/ext/oidc/callback
```

>[!warning] HTTPS only
>The issuer must be `https://`, and so must every endpoint your provider
>publishes. FOG refuses anything else. A sign-in carries a token that
>proves who somebody is; over plain HTTP anybody on the path can take
>it.

### A server with more than one address

>[!info] Applies to FOG 1.9 and later

By default, every sign-in goes through the address in `FOG_WEB_HOST`. That
setting is often a local address, because PXE clients and agents use it. If
people also open FOG under another name, for example a public name behind a
tunnel, a sign-in that starts there goes to the local address and fails.

To let a sign-in start and end on another name:

1. Open the provider. In **Other addresses of this server**, enter each other
   name on its own line, for example `fog.example.com`. Enter it as the
   browser's address bar shows it. Add a port only if the browser shows one.
2. Click **Update**, and then reload the page.
3. **Redirect URI** now shows one value for `FOG_WEB_HOST` and one for each
   other name. Register each of them at your provider.
4. If you use **Single Logout**, register each **Post-Logout Redirect URI**
   too.

Leave `FOG_WEB_HOST` as it is.

A few rules apply:

- Enter a host name or an IP address, with an optional port. FOG refuses
  `https://`, a path, a space and a wildcard. An IPv6 address needs brackets,
  for example `[2001:db8::1]`.
- Enter an international name in its `xn--` form, also when the browser shows
  the letters. For example, enter `xn--bcher-kva.example` for
  `bücher.example`.
- FOG uses a name only when the browser asked for exactly that name, with the
  same port. For any other name, FOG uses `FOG_WEB_HOST`.
- Each address must answer on `https://`.
- A proxy or tunnel in front of FOG must pass on the name that the browser
  asked for (the `Host` header).
- A name counts only for the provider that lists it. With two or more
  providers, enter a name on each provider that people use under that name. A
  sign-in with any other provider goes to `FOG_WEB_HOST`.

### Which claim names the account

`preferred_username` is the default because Entra ID and Keycloak both
populate it, and its value looks like the username an administrator has
already typed into FOG. Some providers leave it empty — bare Google, and
some Okta configurations — which is why it is a field and not a
constant. `email` is the usual alternative.

Whatever you choose has to match the FOG **username**, not the display
name.

## Setting up your provider

Three worked examples. The FOG half is the same every time — name,
issuer, client ID, client secret, tick **Enabled** — so what follows is
mostly what to do at the provider, and the one trap each of them has.

Before you start, copy the redirect URI from the FOG provider page. You
need it in all three.

### Keycloak

The example this section was written against, and the easiest one to
stand up if you want to try the plugin before committing to a company
directory.

1. **Clients → Create client.** Client type *OpenID Connect*, Client ID
   `fog-web`.
2. On the next step turn **Client authentication** *on* — that makes it
   a confidential client, which is what issues a secret. Leave *Standard
   flow* ticked and turn the rest off.
3. **Valid redirect URIs**: paste the value from FOG. A wildcard such as
   `https://fog.example.com/fog/*` also works while you are testing.
4. **Credentials** tab → copy the **Client secret**.
5. **Client scopes → `fog-web-dedicated` → Add mapper → By configuration
   → Group Membership.** Name it `groups`, set **Token Claim Name** to
   `groups`, and turn **Full group path** *off* unless you intend to map
   full paths.

>[!warning] Full group path is on by default
>Left on, Keycloak sends `/fog-admins`, not `fog-admins`, and a mapping
>written as the bare name silently matches nothing. Either turn it off,
>or write your FOG mappings with the leading slash — but be consistent.

In FOG:

| Field | Value |
|---|---|
| Issuer | `https://keycloak.example.com/realms/<realm>` |
| Client ID | `fog-web` |
| Client Secret | from the Credentials tab |
| Username Claim | `preferred_username` |
| Group Claim | `groups` |

### Microsoft Entra ID (Microsoft 365)

1. **Entra admin centre → App registrations → New registration.**
2. **Redirect URI**: platform **Web**, and paste the value from FOG. It
   must be the *Web* platform — not *Single-page application*, which
   issues no client secret.
3. Copy the **Application (client) ID** and the **Directory (tenant)
   ID** from the Overview page.
4. **Certificates & secrets → New client secret.** Copy the *Value*, not
   the Secret ID, and note the expiry — an expired secret is an outage.
5. **Token configuration → Add groups claim** if you want group
   mapping. Pick which groups to emit, and open **ID** →
   *Customize token properties by type* to choose what identifies them.

>[!warning] Use the tenant issuer, never `common`
>`https://login.microsoftonline.com/common/v2.0` publishes its issuer as
>the literal string `https://login.microsoftonline.com/{tenantid}/v2.0`
>— a template, not a URL. FOG checks that the token's `iss` matches the
>issuer you configured, so every sign-in through `common` fails. Use
>your tenant's own GUID:
>
>```
>https://login.microsoftonline.com/<tenant-guid>/v2.0
>```
>
>You can confirm what any tenant publishes by fetching
>`https://login.microsoftonline.com/<your-domain>/v2.0/.well-known/openid-configuration`
>and reading the `issuer` value back out.

| Field | Value |
|---|---|
| Issuer | `https://login.microsoftonline.com/<tenant-guid>/v2.0` |
| Client ID | Application (client) ID |
| Client Secret | the secret *Value* |
| Username Claim | `preferred_username` |
| Group Claim | `groups` |

Entra's `groups` claim carries group **object IDs** — GUIDs — unless you
configure it otherwise, so that GUID is what goes in the FOG provider
group. See [[#Getting the group values right]].

>[!note] Large group memberships
>Entra omits the `groups` claim entirely for a user in more than about
>200 groups, substituting a pointer to the Graph API that FOG does not
>follow. Such a user signs in and receives nothing. Emit only the groups
>you need rather than all of them.

### Google Workspace

1. **Google Cloud console → APIs & Services → OAuth consent screen.**
   Configure it as *Internal* for a Workspace domain.
2. **Credentials → Create credentials → OAuth client ID.** Application
   type **Web application**.
3. **Authorised redirect URIs**: paste the value from FOG.
4. Copy the **Client ID** and **Client secret**.

| Field | Value |
|---|---|
| Issuer | `https://accounts.google.com` |
| Client ID | ends in `.apps.googleusercontent.com` |
| Client Secret | from the same page |
| Username Claim | `email` |
| Group Claim | leave as is; nothing will match it |

>[!warning] Google sends no groups, so group mapping does not work
>A Google ID token carries `email`, `name` and the rest of the profile —
>it has no groups claim of any kind, and Workspace group membership is
>only readable through the Admin SDK, which is a separate API call FOG
>does not make. Nothing in the plugin can map a Google group to a role.
>
>Use Google for **authentication only**. Turn on **Create Users On First
>Login**, let each person sign in once, and then assign the role by hand.
>Until you do, the new account has no role and sees nothing. To keep people
>outside your organization out, set the Google consent screen to **Internal**.

>[!note] `preferred_username` is empty on Google
>Set the Username Claim to `email`, or every sign-in fails to resolve an
>account. The FOG username then has to be the full email address.

### GitHub is not an option

GitHub is not an OpenID Connect provider. GitHub OAuth Apps speak plain
OAuth 2.0: there is no discovery document at
`https://github.com/.well-known/openid-configuration`, no ID token, and
no key set to verify one against. FOG has nothing to check, so there is
nothing this plugin could do with it.

(GitHub does publish an OIDC issuer at
`token.actions.githubusercontent.com`, but that exists so a GitHub
Actions workflow can prove what it is to a cloud provider. It does not
authenticate people.)

## What FOG stores for a provider user

The first time somebody signs in, FOG records the provider's subject
identifier (`sub`) against their FOG account and uses that identifier
from then on.

That matters because a username can be reassigned. If somebody leaves
and their username is later reissued to a new starter, the recorded
subject is what stops the new person inheriting the old one's FOG
account. If the two ever disagree, the sign-in is **refused** rather
than resolved — both readings are somebody signing into an account that
may not be theirs.

Nothing else is stored. The client secret is never shown in the edit
form after you save it, never returned by the API, and is stripped from
the CSV export.

## Who is allowed in

**By default, only people who signed in through this provider before can sign
in.** Holding an account at your identity provider is not the same thing as being
allowed into FOG. A FOG account that an administrator makes by hand does not let
somebody in through the provider. See
[[#When a FOG account with that name exists already]].

To let new people in, tick **Create Users On First Login** on the provider. FOG
then makes an account for each person at the first sign-in. It ships off.

>[!warning] Provisioning applies to everyone the provider will authenticate
>With it on, anybody who can sign in at your provider gets a FOG account
>— which for a company-wide directory is the whole company. What they
>can *do* is decided entirely by the group mappings below, and an
>account with no mapped group receives nothing and sees nothing. That is
>the safe combination; the unsafe one is switching provisioning on and
>then mapping a group broadly.

## When a FOG account with that name exists already

>[!info] Applies to the OIDC plugin from `v1.6.43`
>Version `v1.6.42` asked for the FOG password, or for an administrator's
>approval, and then joined the two accounts. From `v1.6.43` FOG does not join
>accounts. Everybody who signs in through a provider today keeps their account.

Each FOG account has one owner: FOG itself, an LDAP directory, or one identity at
a provider. The provider says who somebody is at the provider. It does not prove
that the FOG account with the same name is theirs. So FOG refuses a new identity
whose username is taken, and changes nothing. The person sees *This username
cannot sign in here yet. Ask your FOG administrator.* The web server's error log
and the audit entry `oidc.signin.refused` give the reason.

### Move a person from a local or LDAP account to the provider

1. Write down the roles, user groups and sites of the old account.
2. Rename the old account, or delete it.
3. Make sure that **Create Users On First Login** is on.
4. Ask the person to sign in with the provider. FOG makes a new account.
5. Give the new account its roles, user groups and sites. A group mapping does
   this for you.

### See and unlink identities

Open the user, then **Plugins → Identity Provider Links**. **Linked Identities**
lists every identity that can sign in to the account. Click **Unlink** to remove
one. A session that is open stays open.

An unlinked identity does not come back by itself. FOG refuses its next sign-in
while a FOG account has its username. To give the account a FOG password again,
tick **Return To Local Login** on its **General** tab, and then set a new
password.

### When you delete a provider

>[!warning] The identities go with the provider
>When you delete a provider, or uninstall the plugin, FOG also removes the
>identities of its people. The accounts stay, but nobody can sign in to them
>through a new provider entry. To stop sign-ins for a while, disable the provider
>instead.

If it happened already, do one of these:

- In FOG 1.9 and later, restore the provider from
  [Recently Deleted](https://docs.fogproject.org/en/latest/management/web/config/#recently-deleted).
- Tick **Return To Local Login** on the account and set a new password.
- Delete the account. The next sign-in makes a new one, if **Create Users On First
  Login** is on.
- Link the identity to the account again through the REST API class
  `oidcidentity`. This needs full access (`*`).

## What a provider user gets

Provider users are subject to [[roles|roles]] exactly like anyone else,
and — like anyone else — **a user with no role has no access**.

You map **each group value to whatever it should grant**. Go to
**OpenID Connect Groups → Create New Provider Group**, enter the value
as your provider publishes it, and pick the provider it belongs to. Then
open that group and use its **Role Association** and **User Group
Association** tabs to say which [[roles|roles]] and which FOG user
groups it hands out. Both tabs can create the role or user group without
leaving the page.

Mappings are **additive**. Somebody in three mapped groups receives
everything all three grant; there is no ranking and no "highest wins".
Group values you have not mapped grant nothing.

>[!note] Prefer mapping to a user group
>A FOG user group holds roles, so mapping a claim value to a user group
>keeps policy in one place and leaves the provider deciding only who is
>in which bucket. Mapping straight to a role works and is fine for
>simple cases.

You can map a group only to a role whose permissions you all hold. For a user
group, that is every role of the user group. A mapping gives the role to other
people, so the rule in [[roles|Roles & Permissions]] for assigning a role
applies. It also applies when you rename a mapped group.

The provider itself needs full access (`*`), because it decides who each person is
and which groups they are in. Without full access, you cannot add a provider, and
you can change only the name and the description of one.

### Getting the group values right

The value has to match what your provider actually *sends*, which is
often not what its admin UI shows you:

- **Entra ID** sends group **object IDs** by default — raw GUIDs — not
  display names. You can configure it to send names instead, and it is
  worth doing before you map anything.
- **Keycloak** sends group **paths**, e.g. `/it/fog-admins`, unless the
  mapper is configured otherwise.
- **Okta** sends whatever the groups claim expression selects.

If a mapping is not taking effect, this is almost always why. The value
is matched exactly — FOG does not split, trim to a last segment, or
guess a delimiter, because every candidate delimiter is legal inside a
group name and a wrong guess would silently match a mapping you did not
write.

### Grants are re-evaluated on every sign-in

The roles and user groups above are recomputed from the provider each
time somebody signs in. Remove them from a mapped group at the provider
and their next FOG sign-in drops whatever that group granted.

Anything an administrator attached to that user **by hand** is left
alone. That carve-out is deliberate: without it the sync would silently
revoke grants you made on purpose, and you would have no way to give a
provider user anything extra.

Deleting a mapping revokes it too, at everyone's next sign-in. FOG keeps
a record of what it granted each person precisely so that removing a
mapping does what it looks like it does.

## Signing out

>[!info] Applies to FOG 1.9 and later
>With fog-plugins v1.6.46 or later, the **General** tab of a provider shows
>**Single Logout** and **Redirect Login To This Provider** only while
>**Enabled** is ticked. It shows **Post-Logout Redirect URI** only while
>**Enabled** and **Single Logout** are ticked.

By default, **Log out** ends FOG's session and nothing else. Your provider's
own session is untouched, so clicking the provider button again signs the
same person straight back in with no prompt. That is the standard behaviour
of single sign-on and is often what people expect.

It is a problem in one case: an account owned by a provider cannot sign in
with a local password, so on a shared computer there is no way to hand over
to somebody else short of clearing cookies.

Tick **Single Logout** on the provider to end the provider's session too.
It ships **off**, deliberately: it is only the right answer where FOG is
the only application behind that provider. If you share an identity
provider with your mail, your ticket system and your VPN, then signing out
of FOG signing people out of all of them is a surprise reaching
applications FOG has nothing to do with.

### Register the post-logout redirect URI

The provider needs to know where to send people after it ends their
session, and — like the sign-in redirect URI — it will only accept a value
you have registered in advance. Most providers refuse an unregistered one
and show their own error page instead of coming back, which looks exactly
like FOG being broken.

FOG shows the exact value on the provider's page, next to the setting.
Copy it from there. It looks like:

```
https://fog.example.com/fog/management/index.php
```

Where to put it: **Keycloak** — the client's *Valid post logout redirect
URIs*. **Entra ID** — the app registration's *Front-channel logout URL*.
**Okta** — the application's *Sign-out redirect URIs*.

>[!tip] Keycloak may already accept it
>Leave *Valid post logout redirect URIs* **empty** and Keycloak treats it
>as `+`, meaning "the same list as the sign-in redirect URIs". So a client
>registered with `https://fog.example.com/fog/*` already accepts this
>value, and there is nothing to add. Fill the field in and that
>inheritance stops — from then on the list is exactly what you typed, and
>the sign-out value has to be in it. Check before you go looking for a
>problem you do not have.

>[!warning] This value changed in plugin v1.6.10
>On v1.6.9 it was `…/management/login.php`. If you turned Single Logout on
>at that version, re-register the new value — providers that follow the
>spec refuse an unregistered one and show their own error page instead of
>coming back to FOG.

That is FOG's ordinary login page, and on an install that also has the
redirect below turned on it sends you back to the provider. That is the
point: the provider session was just ended, so it asks who you are instead
of waving you through. Signing out and signing in as somebody else is one
journey.

If the provider publishes no `end_session_endpoint`, FOG cannot do this at
all. It logs that to the web server's error log and signs you out of FOG
only, which is otherwise indistinguishable from the setting being off.

## Sending everyone straight to the provider

On an install where every account lives at your provider, FOG's username
and password box is a dead end — it cannot accept those credentials, so all
it does is add a click. Tick **Redirect Login To This Provider** and an
anonymous visitor goes straight to the provider instead.

>[!warning] Read this before you tick it
>This setting can lock every administrator out of your server. If the
>provider becomes unreachable, its certificate expires, its client secret
>is rotated, or its issuer was mistyped, a login page that unconditionally
>redirects has no way back through a browser.
>
>**The way back is [[local-login|The Local Login Page]]:**
>`https://fog.example.com/fog/management/login.php`, which always shows
>FOG's own form and can never be redirected. FOG prints that URL next to
>the checkbox. Bookmark it, and confirm a local administrator can sign in
>there, before you turn this on.

It ships **off**, and a newly created provider always has it off.

Three things it deliberately does not do:

- **It does not affect anyone already signed in.** The redirect happens
  only when an anonymous visitor is about to be shown the login form.
- **It does not interfere with the sign-in coming back.** The callback is a
  different route and is never redirected.
- **It does not trap you in a loop when the provider refuses.** A failed
  sign-in lands on the local login page with the reason attached, rather
  than bouncing straight back out to the provider that just said no.

### Two providers cannot both do it

If more than one enabled provider has this ticked, FOG **refuses to
redirect at all** and shows its normal login form, naming the providers
involved in the web server's error log.

That is on purpose. The login page cannot redirect to two places, and
silently picking one would send everybody to a provider that was never
chosen — on the one page you are least able to debug. Showing the form is a
working login for everybody and visibly not what you asked for.

If you want this behaviour, pick one provider and untick the others.

### Logging out with this on

**Turn [[#Signing out|Single Logout]] on as well.** With both on, signing
out ends the provider session and returns you here, which sends you back to
the provider — and because its session is genuinely gone, it asks for
credentials. That is the behaviour people expect from "log out".

If Single Logout is **off**, that same journey would sign you straight back
in: your provider session is untouched, so the redirect is answered
silently. FOG avoids that by sending you to
[[local-login|the local login page]] instead. You are signed out of FOG,
still signed in at the provider, and looking at a form rather than back
where you started — correct, but a little surprising, and the reason to
turn Single Logout on.

A **failed** sign-in always lands on the local login page too, whatever
these settings say. Bouncing back to a provider that just refused you is a
loop.

## Break-glass

**Local password login can never be turned off.** There is no setting
for it. That is deliberate: an expired client secret, a mistyped issuer
or a provider outage must not be able to lock you out of your own
server.

It has its own page, because it is the thing to reach for when everything
here has gone wrong: [[local-login|The Local Login Page]], at
`https://fog.example.com/fog/management/login.php`. That URL always shows
FOG's own form and can never be redirected to a provider.

Two rules back it up, and you will meet them as refusals:

- **You cannot delete the last administrator who can sign in with a
  local password**, even if other administrators exist through a
  directory.
- **You cannot convert that account to an external identity** either.

The same floor covers making the account API-only or disabling it. See
[[local-login|The Local Login Page]].

FOG refuses each with *"This would leave no account able to administer
FOG without its identity provider."* To get past it, give another
administrator account a local password first.

From `v1.6.42` of the plugin there is a third rule. FOG refuses to unlink an
identity, to delete a provider, a user or a link, or to disable a provider, when
no administrator could sign in to FOG afterward. The message says to make sure
that another administrator can sign in first.

>[!note] Only some accounts are locked to the provider
>An account that an administrator made keeps its local password — it is the way
>back in. An account that FOG made at a first sign-in has no usable local
>password (it gets a random token that nobody has ever seen), so its owner
>can only sign in through the provider.

An API token is a second, weaker way in — token authentication never
touches a password or a provider — but it reaches the API and not the
web UI, and it is a secret that can be rotated or lost. Do not treat it
as your break-glass plan.

## Auditing

The login history records **how** each session was established, not just
who owns it, so a sign-in through a provider is distinguishable from a
local password one. After an incident that is usually the first question
asked.

This is separate from which provider owns an account: an account owned
by a directory can still be signed into by something else, and that is
exactly the case worth being able to see.

## API access

Tick **Allow API** on the provider to give the accounts it provisions
API access. It applies to accounts FOG creates; an account an
administrator made keeps whatever API setting it already had until its first
sign-in through the provider.

>[!info] Applies to FOG 1.9 with OpenID Connect plugin 1.7.0 or later
>**Allow API** is the upper limit for each account that signs in through this
>provider, and the start value of a new account. FOG applies it at each sign-in:
>
>- **Off:** the person loses API access at the next sign-in here. Until then
>  the User API Token of the person still works. To stop it now, turn off API
>  access of the person.
>- **On again:** the person gets API access back at the next sign-in, if a
>  sign-in took it.
>- **On:** an administrator can still turn API access off for one person, and it
>  stays off. See
>  [[management/web/users#API access of a directory user|API access of a directory user]].
>
>Before, each sign-in wrote the setting of the provider over the setting of the
>person.

>[!warning] API basic auth needs the provider to be up
>An account owned by a provider cannot authenticate with a local
>password, and API **basic** auth is a local password. Such an account
>reaches the API by **token** only. Tokens keep working during an
>outage; basic auth does not.

## Troubleshooting

| What you see | Usually means |
|---|---|
| *This username cannot sign in here yet. Ask your FOG administrator.* | Either the username belongs to a FOG account already, or **Create Users On First Login** is off. The error log and the audit entry `oidc.signin.refused` say which. See [[#When a FOG account with that name exists already]]. |
| *The provider returned a configuration for a different issuer* | The **Issuer** field does not match what the discovery document says. Copy it from the provider exactly, with a trailing slash only if the provider shows one. On plugins before `v1.6.32`, a provider whose issuer ends in a slash (Authentik) always fails. See [[oidc-issuer-trailing-slash\|OIDC Sign-in Fails — Configuration for a Different Issuer]]. |
| *The ID token was issued to someone else* | Wrong **Client ID**, or the redirect URI registered at the provider belongs to a different application. |
| *This identity is linked to a different FOG account* | The recorded subject and the username claim disagree. Somebody's username was probably reassigned; unlink the stale identity on the user's **Identity Provider Links** tab. |
| A sign-in that starts on a public name goes to the local address of the server | The public name is not in **Other addresses of this server** on the provider that the person signs in with. See [[#A server with more than one address]]. |
| The provider refuses the redirect URI, but only under one of the names of the server | The redirect URI for that name is not registered at the provider. Copy each value from the provider's page in FOG. |
| *This is not a host name or an IP address with an optional port* | A line in **Other addresses of this server** has `https://`, a path or another character that does not belong there. An international name needs its `xn--` form. The message ends with the value. |
| *The sign-in took too long; please start again* | More than ten minutes between clicking the button and coming back. |
| *The FOG account changed during the sign-in; please start again* | The account was renamed, deleted or created while the sign-in was in progress. |
| *The identity provider sent a username that FOG cannot store* | The name is too long, or holds a character such as an emoji. Choose another username claim. |
| *Unknown identity provider*, on a provider that is configured and enabled | The provider row failed validation, or the sign-in URL arrived without its `?provider=` parameter. Both were fixed during 1.6 development; update the server and the bundled plugins. |
| *That identity provider is not enabled* | Checked on the way back as well as on the way out, so disabling a provider ends sign-ins already in progress. |
| Signs in fine but sees nothing | No mapped group, or the group value does not match what the provider sends. See [[#Getting the group values right]]. |
| The provider button brings you straight back to the FOG login page, with no message | The REST API is switched off (`FOG_API_ENABLED`) on FOG 1.8.0 or earlier. The sign-in pages went off with it, and so did the Kerberos sign-in of the LDAP plugin. From FOG 1.8.1 both keep working. On an older version, switch the API on. |
| The login page never appears — it always goes to the provider | **Redirect Login To This Provider** is on. Use [[local-login\|the local login page]] to get in and untick it. |
| The login page still appears although the redirect is ticked | More than one enabled provider has it ticked, so FOG refused to choose. Check the web server's error log; untick all but one. |
| Logging out leaves you signed in — the provider button lets you straight back | **Single Logout** is off. That is the default. |
| Log out ends at the provider's error page instead of returning to FOG | The post-logout redirect URI is not registered at the provider. See [[#Register the post-logout redirect URI]]. |
| Log out signs you out but does not end the provider session, with **Single Logout** on | The provider publishes no `end_session_endpoint`. FOG logs this to the web server's error log. |

Anything the person in the browser should not see — a signature failure,
an unreachable endpoint, a refused subject — is written to the web
server's error log with the detail, and shown to them as a short
message. Check the log first.
