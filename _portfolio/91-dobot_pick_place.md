---
title: "DoBot Pick and Place Using AprilTag Technology in ROS"
line: "Object poses from AprilTags, transformed into the end-effector frame and placed on a conveyor."
platform: "DoBot"
stack: "ROS Noetic, AprilTag"
group: "Manipulation"
order: 19
img: "dobot"
year: 2025
collection: portfolio
---
Tags on the objects give their pose in the camera frame. Camera calibration and a transform chain bring that into the end-effector frame, and the arm places each object at a precise position on a conveyor.

{% include site/video.html id="j8sDyNnr51I" title="Pick and place onto the conveyor" %}
