---
title: "An autonomous mobile robot for additive manufacturing logistics"
short: "Tending a 3D printer farm"
line: "Swaps full containers for empty ones between printers, docking on AprilTags and reporting to a PLC."
ran: [hardware, simulation]
platform: "Built from scratch: aluminum frame, Jetson Orin, LiDAR"
stack: "ROS 2 action servers, Nav2, Isaac Sim, Fusion 360"
with: "Abzhal Aybergen, Polina Ryaguzova, Nurtay Kaziyev"
group: "Wheels and water"
order: 11
img: "sorting"
year: 2026
collection: portfolio
---
Printing is automated; what happens after a part is finished mostly is not. Someone walks over, takes the full container and leaves an empty one. This robot does that round, so the printers can keep going.

<figure class="fig"><img width="1261" height="839" src="{{ '/images/pbd_isaacsim.png' | relative_url }}" loading="lazy" alt="Printer farm with full and empty container sections"><figcaption>The cycle: full containers out, empty ones in.</figcaption></figure>

<figure class="fig"><img width="584" height="651" src="{{ '/images/fbd.jpg' | relative_url }}" loading="lazy" alt="Functional diagram"><figcaption>Functional diagram.</figcaption></figure>

## Twin first

The robot was modeled in Fusion 360, converted to URDF and placed in an Isaac Sim warehouse, so that kinematics, sensors and the TF tree could be checked before anything was built.

<figure class="fig"><img width="1560" height="852" src="{{ '/images/isaacsim_dd.png' | relative_url }}" loading="lazy" alt="Simulated warehouse in Isaac Sim"><figcaption>The warehouse in Isaac Sim.</figcaption></figure>

<div class="pair"><figure class="fig"><img width="878" height="875" src="{{ '/images/slam.png' | relative_url }}" loading="lazy" alt="Occupancy grid"><figcaption>SLAM map.</figcaption></figure><figure class="fig"><img width="857" height="867" src="{{ '/images/nav.png' | relative_url }}" loading="lazy" alt="Costmap with inflated obstacles"><figcaption>Costmap.</figcaption></figure></div>

## The machine

A modular aluminum frame carries the Jetson, LiDAR, IMU and depth camera. ROS 2 action servers exchange tasks and results with the PLC, and AprilTags give the last centimeters of docking accuracy.

<figure class="fig"><img width="1451" height="892" src="{{ '/images/architecture_sys.png' | relative_url }}" loading="lazy" alt="Hardware architecture"><figcaption>Hardware architecture.</figcaption></figure>

<figure class="fig"><img width="1167" height="1129" src="{{ '/images/robot_assembly.png' | relative_url }}" loading="lazy" alt="The assembled robot from above"><figcaption>Assembled.</figcaption></figure>

{% include site/video.html id="OQcwlTI0U-g" title="The robot at work" %}
