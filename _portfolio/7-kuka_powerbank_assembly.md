---
title: "A power-bank assembly cell that stops for people"
short: "A power-bank cell that stops for people"
line: "One end-effector that both grips and screws, in a cell whose digital twin keeps people out of the arm's reach."
ran: [hardware, simulation]
platform: "KUKA arm"
stack: "RoboDK, YOLOv8, Fusion 360"
with: "Dosymzhan Birzhanuly, Esimzhan Akniyazov"
group: "Arms and control"
order: 14
img: "kuka"
year: 2025
paper: "JMST 40, 5605–5612 (2026)"
paper_url: "/publication/2026-08-01-vision-based-safety-hrc-digital-twin"
collection: portfolio
---
Assembling a power bank takes picking and screwing. We put a vacuum gripper and a screwdriver on one end-effector, each with its own tool center point, and printed it. No tool change is needed. The program was written and tested in RoboDK, then run on the real arm, which completed the assembly.

<figure class="fig"><img width="934" height="431" src="https://github.com/user-attachments/assets/0ce4c084-9411-4a1f-8d31-a5df85d6da6c" loading="lazy" alt="CAD of the end-effector and power bank"><figcaption>End-effector and power bank in Fusion 360.</figcaption></figure>

## Keeping people out of reach

The cell later grew a second arm and a safety system, which became the paper. One overhead RGB camera watches the workspace, and YOLOv8 segmentation finds the person in it. The floor is divided into green, yellow and red zones. The red one is not drawn by hand: a real-time twin in RoboDK computes it from what the robot can reach, and entering it triggers a stop. No dedicated safety sensors are involved.

{% include site/rig.html name="zones" caption="Drag the person toward the arm. Zone shapes and speeds are illustrative." note=true buttons="run" %}

{% include site/video.html id="67aNfh2fUpI" title="The assembly on the real cell" %}

{% include site/video.html id="SLWoPt5JoZ0" title="First version in RoboDK, before the conveyor and the second arm" %}
