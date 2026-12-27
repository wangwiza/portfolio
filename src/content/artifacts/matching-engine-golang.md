---
title: "matching engine (Go)"
description: "Concurrent message-passing matching engine written in Go."
category: personal
pubDate: 2025-08-08
tags:
  - go
  - concurrency
  - matching engine
  - order book
repo: https://github.com/wangwiza/matching-engine-golang
---

## overview

A concurrent Central Limit Order Book written in Go. The engine supports market and limit orders, maintains buy and sell priority queues, and matches orders using price-time priority.

Built alongside a [C++ implementation](https://github.com/wangwiza/matching-engine-cpp) to compare shared-memory and message-passing concurrency models.

## details

- **Stack:** Go
- **Concurrency model:** Message passing with goroutines and channels
- **Role:** Lorem ipsum dolor sit amet, consectetur adipiscing elit.
- **Outcome:** Lorem ipsum dolor sit amet, consectetur adipiscing elit.
