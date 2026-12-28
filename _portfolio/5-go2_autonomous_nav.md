---
title: "Multi-goal navigation on the Unitree Go2"
short: "Multi-goal navigation on the Go2"
line: "Mapped once by hand, then on its own from goal to goal."
ran: [hardware]
platform: "Unitree Go2"
stack: "ROS 2 Humble, LiDAR, IMU"
group: "Legged and humanoid"
order: 8
img: "go2nav"
year: 2025
collection: portfolio
---
The robot is driven through the building once to build the map. After that, goal points can be saved, and it visits them in turn: as it nears one goal, the next becomes active. It navigates on LiDAR and IMU.

{% include site/video.html id="QtXxL-VNbwk" title="Visiting several goals" %}
