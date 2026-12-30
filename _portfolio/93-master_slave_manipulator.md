---
title: "OpenManipulator Master and Slave"
line: "Move one arm by hand and the other mirrors it in real time."
platform: "Two OpenManipulator arms"
stack: "ROS Noetic"
group: "Teleoperation and Interaction"
order: 13
img: "follower"
year: 2024
archived: true
collection: portfolio
---
The leader arm runs with torque off, so it can be moved by hand. Its joint angles and tool value are streamed to the follower, which reproduces them in real time.

{% include site/video.html id="d7HouiMMz5A" title="Project demo: second arm following the main one" %}
