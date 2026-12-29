---
title: "firefighting robot"
category: personal
priority: 65
sector: Robotics
startDate: 2026-12-29
endDate: 2026-12-29
repo: https://github.com/wangwiza/firefighting-robot
---

## overview

An autonomous BrickPi3 robot built for the McGill ECSE211 design project. The robot plans a route through a grid, follows coloured lines, identifies fires by colour, and deploys the matching suppressant block.

## highlights

- Planned shortest routes over a 4×4 grid with A\* pathfinding to visit every fire and return to the starting cell.
- Integrated gyro-assisted navigation, dual-sensor line following, and calibrated RGB colour classification for red, blue, green, and wood surfaces.
- Automated suppressant block selection and deployment using a rotating supply platform and push motor.
- Added audio cues for navigation and deployment events with `simpleaudio`.

## details

- **Role:** Software architecture, implementation, and integration
- **Team:** SeisLeches (ECSE211, McGill University)
- **Stack:** Python, BrickPi3, Raspberry Pi, EV3 colour sensors, EV3 gyroscope, A\*
- **Repository:** [firefighting-robot](https://github.com/wangwiza/firefighting-robot)
