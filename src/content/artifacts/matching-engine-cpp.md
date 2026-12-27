---
title: "matching engine (C++)"
description: "High-performance, low-latency financial order matching engine written in modern C++."
category: personal
pubDate: 2025-03-08
tags:
  - cpp
  - concurrency
  - matching engine
  - unix sockets
  - systems
repo: https://github.com/wangwiza/matching-engine-cpp
---

## overview

A high-performance, low-latency matching engine for financial instruments built with C++20. It implements price-time priority for buy and sell orders and communicates with clients over a UNIX socket API.

Built alongside a [Go implementation](https://github.com/wangwiza/matching-engine-golang) to compare shared-memory and message-passing concurrency models.

## details

- **Stack:** C++20, UNIX sockets, Make
- **Concurrency model:** Shared memory with fine-grained locking
- **Role:** Lorem ipsum dolor sit amet, consectetur adipiscing elit.
- **Outcome:** Lorem ipsum dolor sit amet, consectetur adipiscing elit.
