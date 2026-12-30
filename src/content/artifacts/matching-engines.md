---
title: "matching engines"
category: personal
priority: 100
sector: FinTech
startDate: 2025-03-08
endDate: 2025-03-08
repo: https://github.com/wangwiza/matching-engines
---

## overview

Compare two limit-order matching engines with the same price-time priority book and protocol: a C++20 engine using shared-memory mutex locking and a Go engine using message passing with per-instrument worker goroutines.

## details

- **Stack:** C++20, Go, UNIX sockets, Make, Python
- **Protocol:** 32-byte requests and 12-byte ACKs over `AF_UNIX`
- **Concurrency:** C++ shared-memory locking vs. Go channels and message passing
- **Benchmarks:** At 8 clients C++ reached 454k/478k ops/s (`hot`/`fanout`), about 2× Go, with lower latency; single-thread core C++ was 2.5–2.7× faster.
- **Verification:** Conformance, protocol, and smoke tests; C++ ASan/UBSan/TSan, Go race detector.
