---
title: "Patreon"
description: "Software Engineer Intern — notification infrastructure, reliability tooling, and testing systems."
category: professional
pubDate: 2026-08-01
tags:
  - distributed systems
  - dynamodb
  - aws
  - python
  - react
  - datadog
  - sentry
---

Software Engineer Intern at Patreon from May to August 2026 in San Francisco, CA.

## overview

Worked on notification infrastructure and internal tooling. Lorem ipsum dolor sit amet, consectetur adipiscing elit.

## highlights

- Increased throughput of the 1.9M notifications/day expiration API by 5.1x; redesigned sequential per-item read-modify-write into no-read key-based asynchronous batch updates to DynamoDB.
- Restored push notifications for 100k users by root-causing 4 production SNS endpoint bugs behind 2k Sentry errors/day for 9 months, deploying canaries and monitoring the fix with percentage-based rollout in Datadog.
- Cut manual notification testing from 2h to 12s by building a full-stack testing platform (Python + React) for end-to-end email/feed/push with defense-in-depth security, adopted by 40 engineers org-wide.
- Optimized in-house Celery task serialization (10 ms → 50 µs) by removing deep copies of immutable payloads.

## details

- **Role:** Software Engineer Intern
- **Team:** Lorem ipsum dolor sit amet, consectetur adipiscing elit.
- **Location:** San Francisco, CA
- **Dates:** May 2026 – August 2026
- **Stack:** Python, React, DynamoDB, AWS SNS, Sentry, Datadog, Celery
