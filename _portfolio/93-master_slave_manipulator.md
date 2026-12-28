---
title: "Leader and follower with two OpenManipulator arms"
short: "Leader and follower arms"
line: "Move one arm by hand and the other mirrors it in real time."
ran: [hardware]
platform: "Two OpenManipulator arms"
stack: "ROS Noetic"
group: "Arms and control"
order: 18
img: "follower"
year: 2025
collection: portfolio
---
The leader arm runs with torque off, so it can be moved by hand. Its joint angles and tool value are streamed to the follower, which reproduces them in real time.

{% include site/rig.html name="follower" caption="Drag the tip of the leader arm." buttons="run" %}

{% include site/video.html id="d7HouiMMz5A" title="One arm following the other" %}
