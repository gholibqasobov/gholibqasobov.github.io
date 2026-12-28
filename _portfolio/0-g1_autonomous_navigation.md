---
title: "Autonomous navigation for the Unitree G1 humanoid"
short: "Navigation on a base that sways"
line: "Nav2 assumes the sensor stays put. On a walking G1 it never does."
ran: [hardware]
platform: "Unitree G1"
stack: "ROS 2 Humble, Nav2, SLAM Toolbox"
group: "Legged and humanoid"
order: 5
img: "g1nav"
year: 2026
lead: 1
shape: "sq"
collection: portfolio
---
On wheels, the sensor stays roughly where the planner thinks it is. On a walking G1 the body oscillates, the viewpoint changes with every step, and the base can move in any direction.

The robot builds an occupancy grid with SLAM Toolbox, then switches to localization in that map. Nav2 plans globally and locally, with layered costmaps for static and moving obstacles, and its velocity commands go to the G1's omnidirectional locomotion controller.

Most of the effort went into integration and parameter tuning on the physical robot, until trajectories stayed smooth despite the gait.

{% include site/video.html id="3kplVYuTJsw" title="Mapping and navigation on the G1" %}
