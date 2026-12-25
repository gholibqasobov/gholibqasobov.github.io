---
title: "Vision-based teleoperation of the Unitree G1"
short: "Arm teleoperation from one camera"
line: "MediaPipe keypoints to G1 arm joints, through inverse kinematics that keep the arms off the body and off each other."
ran: [hardware, simulation]
platform: "Unitree G1"
stack: "MediaPipe, inverse kinematics, ROS 2 Humble, Isaac Sim, RViz"
group: "Legs"
order: 5
img: "teleop"
collection: portfolio
---
A person's arm and the G1's arm differ in proportions, joint limits and in what they can hit. Copying joint angles across produces poses the robot cannot reach or should not try.

Instead, MediaPipe tracks the operator's arm and hand keypoints, and an IK solver for each arm finds joint angles that respect the limits and avoid collisions with the torso and the other arm.

<figure class="fig"><img src="{{ '/images/rviz.png' | relative_url }}" loading="lazy" alt="G1 in Isaac Sim beside its RViz model"><figcaption>Commanded and executed joint states, compared in RViz.</figcaption></figure>

Solution stability, smoothness and collision behavior were checked on an Isaac Sim twin first.

<figure class="fig"><img src="{{ '/images/retargetting_isaacsim.jpg' | relative_url }}" loading="lazy" alt="G1 twin in Isaac Sim following an operator"><figcaption>The same pipeline driving the twin.</figcaption></figure>

<figure class="fig"><img src="{{ '/images/retargetting_real_robot_2.png' | relative_url }}" loading="lazy" alt="The G1 copying an operator with arms spread"><figcaption>And the robot, following in real time.</figcaption></figure>

{% include site/video.html id="P-laYIH3FBA" title="Teleoperation of the G1" %}
