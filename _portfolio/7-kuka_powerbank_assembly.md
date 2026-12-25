---
title: "Power bank assembly with a KUKA arm"
short: "One tool, two jobs"
line: "A single end-effector with a vacuum gripper and a screwdriver, so the arm assembles a power bank without a tool change."
ran: [hardware, simulation]
platform: "KUKA arm"
stack: "RoboDK, Fusion 360"
with: "Dosymzhan Birzhanuly, Esimzhan Akniyazov"
group: "Arms and control"
order: 14
img: "kuka"
collection: portfolio
---
Assembling a power bank takes picking and screwing. We put both on one end-effector, each with its own tool center point, and printed it. The program was written and tested in RoboDK, then run on the real arm, which completed the assembly.

<figure class="fig"><img src="https://github.com/user-attachments/assets/0ce4c084-9411-4a1f-8d31-a5df85d6da6c" loading="lazy" alt="CAD of the end-effector and power bank"><figcaption>End-effector and power bank in Fusion 360.</figcaption></figure>

{% include site/video.html id="67aNfh2fUpI" title="The assembly on the real cell" %}

{% include site/video.html id="SLWoPt5JoZ0" title="First version in RoboDK, before the conveyor and the second arm" %}
