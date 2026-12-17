---
title: MTDS robot arm
summary: A low-cost robot arm for laparoscopic surgery training by teleoperation, built around a mechanically fixed remote center of motion.
status: featured
order: 2
role: Control software and simulation (university research project)
team: 3
ownership: >-
  Built as a team of three with no fixed split of tasks. My focus was the control
  software and simulation: the C++ motion layer (inverse kinematics and
  tool-space control), the research on the remote center of motion,
  the browser 3D simulator and the Fusion 360 automation.
stack: [C++, ESP32, Arduino Mega, Python, JavaScript, Fusion 360]
tags: [hardware, robotics]
links: {}
media: []
year: 2026
---

<!-- Sources: inputs/cv/resume.tex (Projects > MTDS), authoritative per Teo
(2026-11-11: "the repo is out of date"). Problem and constraints from
odd/evidence/mtds.md (mtds-brazo-robot repo: CONTEXTO_PROYECTO.md,
05_hardware_electronica.md). Double parallelogram: Teo, 2026-12-17, plus the
sources listed in odd/evidence/mtds.md (Update 2026-12-17). Team: Teo, 2026-11-11: "We built the robot arm as a
team, didn't divide the tasks"; teammates are not named. Repos are private: no
repo link. Order 2 chosen by Teo.
Media candidates, not copied yet: 04_Produccion/Imagenes/modelo_3d_mtds.png
(render); Fotos_Hardware/Control Remoto - frente.jpg (check for people first).
Demo video brazo_robot_demo.mp4 (552 MB). -->

## Problem

University settings need a low-cost, reproducible robot arm to train laparoscopic surgery by teleoperation. Laparoscopic tools pivot about a fixed point at the incision, the remote center of motion (RCM). Our first plan was to hold that point in software. The final design holds it mechanically, with a double parallelogram.

## Constraints

- Reuse hardware that was already bought: NEMA17 stepper motors, DRV8825 drivers, a RAMPS 1.6 board, an Arduino Mega and two ESP32 boards.
- A team of three, trained mostly in software, working in an area of engineering we did not know well.

## Decisions

- **Check before going further.** We tested the idea of holding the fixed point in software with calculations, and saw that it was not enough on that arm.
- **Let the mechanics hold the fixed point.** We moved to a double parallelogram: a set of bars whose shape makes the tool always turn around the same point.
- **The operator only thinks about the tip.** They move the tip of the instrument and the software works out how to move each joint.
- **3D-printed parts and a spring that helps.** The supports and gearboxes are printed, and the spring offsets part of the arm's weight so the motors do not do all the work.
- **A simulator in the browser**, so the team and the client can try the arm without the hardware.

## What I owned

We built the arm as a team of three, without a fixed split of tasks. My focus was the control software and simulation: the C++ motion layer, the research on the RCM, the simulator and the Fusion 360 automation.

## Result

- I validated the motion calculations of the first arm (the inverse kinematics) against its 3D model, with automated tests.
- Five numerical checks showed that the first plan was not possible on the built arm, so we changed in time to the double parallelogram.
- The new design covers the four movements laparoscopy needs: tilting the tool in two directions, moving it in and out, and rotating it. In the 3D model, the fixed point did not move in any of the six positions tested.
- The arm's support is ready to print and assemble, with a seven-step manual.
- I built a browser simulator to operate the arm without hardware.

## What I'd change


- We did research before starting, but not enough. I'd do more thorough research up front and settle on a model before buying the components.
