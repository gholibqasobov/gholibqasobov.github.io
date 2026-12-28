---
title: "Autonomous elevator operation with a quadruped"
short: "A quadruped that takes the elevator"
line: "Finds the panel, docks, presses the button. Floor transitions are 90% reliable."
ran: [hardware]
platform: "Unitree Go2"
stack: "AprilTag, ROS 2, Unitree SDK"
paper: "Under review"
group: "Legged and humanoid"
order: 6
img: "elevator"
year: 2025
lead: 1
shape: "ls"
collection: portfolio
---
A legged robot can climb stairs, but inspecting several floors of a real building means using the elevator, and the elevator was not built for robots.

The Go2 locates the panel with AprilTags, docks precisely enough to reach it, and presses the button, with nobody helping. Detection has to hold up under changing light and viewing angle.

In the inspection system built around it, floor transitions are 90% reliable and inspection precision is 95%.

{% include site/video.html id="XWEpMyBKOvU" title="The Go2 operating an elevator" %}
