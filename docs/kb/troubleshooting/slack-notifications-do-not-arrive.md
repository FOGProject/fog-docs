---
title: Slack Notifications Do Not Arrive
aliases:
    - Slack Notifications Do Not Arrive
    - Slack plugin sends no messages
description: Why the Slack plugin sends no notification to Slack, and which version fixes it
context_id: slack-notifications-do-not-arrive
tags:
    - troubleshooting
    - plugins
---

# Slack Notifications Do Not Arrive

## Symptom

The Slack plugin has an account, but no notification arrives in Slack. This
applies to every notification: a failed sign-in, an image that completes or
fails, and a completed snapin or snapin task.

## Cause

The plugin sent the notifications without the token of the account. Slack refuses
such a message.

## Fixed in

fog-plugins v1.6.46 or later.

## Workaround

None.
