---
title: "tcp server"
category: personal
priority: 90
sector: Developer Tools
startDate: 2025-08-08
endDate: 2025-08-08
repo: https://github.com/wangwiza/tcp-server-rust
---

## overview

An asynchronous TCP task server built in Rust with a hybrid concurrency model. A Tokio runtime handles non-blocking network I/O, while a separate Rayon thread pool processes CPU-bound work so it does not block the async event loop.

## details

- **Stack:** Rust, Tokio, Rayon
- **Coordination:** `tokio::sync::oneshot` channels bridge async tasks and CPU worker threads
- **Role:** Lorem ipsum dolor sit amet, consectetur adipiscing elit.
- **Outcome:** Lorem ipsum dolor sit amet, consectetur adipiscing elit.
