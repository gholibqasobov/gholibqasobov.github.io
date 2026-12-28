---
title: "IsaacLegs: one policy controller for several legged robots"
short: "IsaacLegs"
line: "One ROS 2 controller runs any policy exported from Isaac Lab, on a ready-made twin of the robot. Open source."
ran: [simulation]
platform: "Unitree Go2, G1, G1 with 29 DoF"
stack: "Isaac Lab, Isaac Sim, ROS 2"
code: "https://github.com/gholibqasobov/IsaacLegs"
paper: "Under review"
group: "Legged and humanoid"
order: 3
img: "isaaclegs"
year: 2026
lead: 1
shape: "ls"
loop: "/assets/site/loops/isaaclegs"
collection: portfolio
---
Getting a trained policy out of Isaac Lab and onto a realistic robot model usually means robot-specific integration work, repeated for every platform. IsaacLegs does that work once.

Isaac Lab trains the policy and exports it. Isaac Sim hosts a ready-made twin of each robot, publishing joint states, IMU, odometry, RGB and depth images and LiDAR. A ROS 2 controller runs the exported policy against those standard topics and does not need to know which robot it is driving.

Other robots and environments can be added through Isaac Sim's USD workflow.

<figure class="fig"><video controls muted loop playsinline preload="metadata" src="{{ '/videos/isaaclegs_overview_vid.mp4' | relative_url }}"></video><figcaption>Go2 in a warehouse and with camera and 3D LiDAR in RViz; G1 on flat ground and, with 29 degrees of freedom, in a room.</figcaption></figure>
