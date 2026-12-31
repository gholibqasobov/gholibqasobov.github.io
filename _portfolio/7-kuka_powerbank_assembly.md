---
title: "A Vision-Based Safety System for Human–Robot Collaboration Using a Real-Time Digital Twin in RoboDK"
line: "Low-cost monitoring with a single RGB camera, tested on power bank assembly."
authors: "Dosymzhan Birzhanuly, Esimzhan Akniyazov, Ainur Azamatkyzy, Gholibjon Qasobov, Muhammad Ilyas"
group: "Manipulation"
order: 17
loop: "/assets/site/loops/kuka-list"
year: 2025
paper: "JMST 40, 5605–5612 (2026)"
paper_url: "/publication/2026-08-01-vision-based-safety-hrc-digital-twin"
collection: portfolio
---
## The idea

The goal of this project was a low-cost safety system for people who work next to industrial robots. Such robots are usually separated from people by fences, light curtains or laser scanners. We proposed to use a single RGB camera above the workspace together with a digital twin of the robot.

The camera image is processed by a YOLOv8 segmentation model, which detects the person. The workspace is divided into three zones, and the robot works at full speed in the <b class="c-agent">green zone</b>, at half speed in the <b class="c-warn">yellow zone</b> and stops when the person enters the <b class="c-hit">red zone</b>. The digital twin in RoboDK follows the motion of the robot and adds a check for possible collisions.

We tested the system on the assembly of a power bank, where two robots handle the parts and the screws, and a person does the soldering. The work was published in the [Journal of Mechanical Science and Technology →](https://doi.org/10.1007/s12206-026-2213-6)

## The assembly

The work cell was first built as a digital twin in RoboDK, where the program was written and tested. The physical cell was then arranged in the same way, with 3D-printed fixtures at the same positions.

<figure class="fig"><div class="fig-row two"><img src="{{ '/assets/site/loops/kuka-twin.webp' | relative_url }}" width="601" height="545" loading="lazy" alt="Digital twin of the cell with the KUKA arm, a small Dobot arm, a conveyor and a model of a person"><img src="{{ '/assets/site/loops/kuka-cell.webp' | relative_url }}" width="601" height="545" style="aspect-ratio:601/545;object-fit:cover" loading="lazy" alt="Physical cell with the same robots and fixtures"></div><figcaption>Digital twin and the physical cell</figcaption></figure>

A small Dobot Magician arm places the bottom case on a conveyor, and a V-shaped guide aligns it at the end of the belt. The KUKA KR 10 then picks up the case and puts it into the fixture, followed by the battery. After the person has finished soldering, the robot adds the top case and fastens the screws.

### Dual end-effector

The KUKA needs two tools for this work, a gripper for the parts and a screwdriver for the screws. Changing tools during the assembly would take time and require an additional tool changer, so we designed one end-effector with both functions. The screwdriver is placed along the axis of the wrist, and two suction cups are mounted on its side.

<figure class="fig"><img src="{{ '/assets/site/loops/kuka-tool.webp' | relative_url }}" width="934" height="431" loading="lazy" alt="CAD model of the end-effector with a screwdriver and two suction cups, next to the two halves of the power bank case"><figcaption>Design of the end-effector and the power bank case</figcaption></figure>

The body of the end-effector was 3D-printed. Each tool has its own tool center point (TCP) in RoboDK, and the robot switches between them by turning its wrist.

<figure class="fig"><div class="fig-row two"><video data-view muted loop playsinline controls preload="none" width="720" height="720" aria-label="The KUKA assembles the power bank in RoboDK" poster="{{ '/assets/site/loops/kuka-sim.webp' | relative_url }}" src="{{ '/assets/site/loops/kuka-sim.mp4' | relative_url }}"></video><video data-view muted loop playsinline controls preload="none" width="720" height="720" aria-label="The physical KUKA assembles the power bank and fastens the screws" poster="{{ '/assets/site/loops/kuka-real.webp' | relative_url }}" src="{{ '/assets/site/loops/kuka-real.mp4' | relative_url }}"></video></div><figcaption>First simulation and the assembly on the physical robot</figcaption></figure>

## The safety system

<figure class="fig">{% include site/charts/kuka-safety.svg %}<figcaption>Safety system of the cell</figcaption></figure>

### Detecting the person

One RGB camera is fixed above the cell. YOLOv8 segmentation finds every person in the image, and the position of the person is projected to the floor, so the distance to the robot is known in millimetres. The outline of the body is also checked, because a person can lean towards the robot while the feet are still outside the zone.

### Zones from the reach of the robot

The zones are calculated from the robot itself. In RoboDK, inverse kinematics is solved in 72 directions and at several heights to find how far the arm can reach. The largest distance, 1190 mm, is the radius of the <b class="c-hit">red zone</b>. The <b class="c-warn">yellow zone</b> adds another 600 mm.

A linear search would need about 2000 checks for each direction, while a binary search needs only 11. The analysis therefore takes one to two minutes instead of hours, and can be repeated when the tool or the robot is changed.

### Slowing down and stopping

In the <b class="c-agent">green zone</b>, the robot works at its full collaborative speed of 100 mm/s. The speed is halved in the <b class="c-warn">yellow zone</b>, and in the <b class="c-hit">red zone</b> the robot makes a soft stop. The motors stay powered, so the robot continues by itself as soon as the camera confirms that the zone is empty. Nobody has to press a reset button, which could also be pressed by mistake while someone is still inside.

At the same time, the digital twin follows both the robot and the person, and checks for possible collisions.

## Test with a person

In the experiment, a person walks towards the working robot. The robot slows down at the border of the <b class="c-warn">yellow zone</b> and stops at the border of the <b class="c-hit">red one</b>.

<figure class="fig"><img src="{{ '/assets/site/loops/kuka-yellow.webp' | relative_url }}" width="1000" height="298" loading="lazy" alt="View from above, a person stands in the yellow zone and the robot works at half speed"><span style="display:block;height:10px"></span><img src="{{ '/assets/site/loops/kuka-red.webp' | relative_url }}" width="1000" height="300" loading="lazy" alt="View from above, a person reaches into the red zone and the robot stands still"><figcaption>Robot speed control by work zone layering and human segmentation</figcaption></figure>

<figure class="fig">{% include site/charts/kuka-response.svg %}<figcaption>Human–robot separation and robot speed response</figcaption></figure>

The whole reaction, from the camera image to the command for the robot, takes about 75 ms. At full speed, the robot needs roughly 15 mm to stop, which is far less than the 600 mm of the <b class="c-warn">yellow zone</b>.

## Limitations

The system was tested in a laboratory with constant light and with no more than a few people. A camera can fail in poor light or when a person is hidden, so the system complements certified safety sensors and does not replace them. Tests under different lighting, a measured detection accuracy and automatic recalibration of the camera are left for future research.
