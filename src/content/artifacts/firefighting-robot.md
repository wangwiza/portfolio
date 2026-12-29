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

An autonomous BrickPi3 robot for McGill ECSE211. It plans routes through a grid, follows coloured lines, identifies fires by colour, and deploys the matching suppressant block.

## highlights

- Planned shortest routes over a 4×4 grid with A\* to visit every fire and return to the start.
- Integrated gyro navigation, dual-sensor line following, and calibrated RGB colour classification.
- Automated suppressant selection and deployment with a rotating supply platform and push motor.
- Added navigation and deployment audio cues with `simpleaudio`.

## details

- **Team:** SeisLeches (ECSE211, McGill)
- **Stack:** Python, BrickPi3, Raspberry Pi, EV3 sensors, gyroscope
