---
title: "Development of an Industrial Autonomous Sorting Mobile Robot for Solving Logistics Problems"
line: "Autonomous mobile robot for container logistics."
authors: "Gholibjon Qasobov, Abzhal Aybergen, Polina Ryaguzova, Nurtay Kaziyev"
award: "Second place, National Competition of Students' Research Works"
thesis_url: "https://drive.google.com/file/d/1niJGzXHEDtQ0lqZKlRtl2ll3SH9r7fmn/view?usp=sharing"
group: "Robot Design"
order: 14
loop: "/assets/site/loops/sorting-list"
year: 2026
collection: portfolio
---
## The idea

This project was my bachelor's thesis at Kazakh-British Technical University, prepared in a team of four under the supervision of Prof. Zarina Samigulina. It received a second-degree diploma of the Ministry of Science and Higher Education of Kazakhstan at the National Competition of Students' Research Works, where the section of automation and control had 35 works from 20 universities.

<figure class="fig"><img src="{{ '/assets/site/loops/sorting-diploma.webp' | relative_url }}" width="1600" height="1132" loading="lazy" alt="Diploma of the Ministry of Science and Higher Education of the Republic of Kazakhstan" style="max-width:36rem;margin-inline:auto"><figcaption>Second-degree diploma of the National Competition of Students' Research Works</figcaption></figure>

A 3D printer can work for hours without a person, but someone still has to take out the finished part, carry it to storage and prepare the printer for the next one. In a printer farm with many machines, this manual work slows down the whole production. The goal of our project was to automate it with a mobile robot, which collects the printed parts, brings the full containers to storage and returns with empty ones.

<figure class="fig"><img src="{{ '/assets/site/loops/sorting-process.webp' | relative_url }}" width="1261" height="839" loading="lazy" alt="Printer farm with the sections for full and empty containers and the route of the robot between them"><figcaption>Structure scheme of the production process</figcaption></figure>

## Production process

Several printers work at the same time. When one of them finishes, the robot drives to it and an actuator pushes the part into the container on the robot. This continues until the container is full. The robot then takes it to the warehouse, picks up an empty container and returns to the printers.

<figure class="fig"><img src="{{ '/assets/site/loops/sorting-blocks.webp' | relative_url }}" width="584" height="651" loading="lazy" alt="Block diagram with the steps of the robot from the finished print to the exchange of containers" style="max-width:36rem;margin-inline:auto"><figcaption>Block diagram of the production process</figcaption></figure>

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1300" height="650" aria-label="The robot takes an empty container from a conveyor, collects a part from a printer and returns the container to the conveyor" poster="{{ '/assets/site/loops/sorting-farm.webp' | relative_url }}" src="{{ '/assets/site/loops/sorting-farm.mp4' | relative_url }}"></video><figcaption>Production cycle in the 3D model of the warehouse</figcaption></figure>

## Architecture

The robot has an NVIDIA Jetson computer, which is connected to all sensors and actuators. A 32-channel 3D LiDAR is used for mapping and localization, a depth camera for docking, and an inertial measurement unit (IMU) for the orientation of the robot. Four wheel motors are controlled through a separate driver board, and a linear actuator moves the load.

<figure class="fig"><img src="{{ '/assets/site/loops/sorting-scheme1.webp' | relative_url }}" width="1451" height="892" loading="lazy" alt="Battery, Jetson computer, LiDAR, IMU, depth camera, motor driver, wheel motors, linear actuator and router with their connections"><figcaption>Architectural scheme of the robot</figcaption></figure>

The production itself is managed by a Siemens S7-1500 controller (PLC), which is common in factories. It is connected to an operator panel and communicates with the robot over the local network.

<figure class="fig"><img src="{{ '/assets/site/loops/sorting-scheme2.webp' | relative_url }}" width="728" height="440" loading="lazy" alt="Siemens S7-1500 controller connected to the operator panel, the engineering station and the router" style="max-width:40rem;margin-inline:auto"><figcaption>Architectural scheme of the control system</figcaption></figure>

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1080" height="606" aria-label="3D models of the wheel motor, battery, depth camera, linear actuator, LiDAR, controller and its modules" poster="{{ '/assets/site/loops/sorting-parts.webp' | relative_url }}" src="{{ '/assets/site/loops/sorting-parts.mp4' | relative_url }}"></video><figcaption>Components of the robot and the control system</figcaption></figure>

### Communication between the PLC and the robot

A finished printer sends its number to the PLC, and the PLC gives the robot a task through OPC UA, a standard protocol for industrial equipment. On the robot, every task is a separate ROS 2 action: drive to a goal, dock, unload the printer or move the container. Each action returns its result, so the PLC starts the next step only after the previous one is completed.

<figure class="fig"><img src="{{ '/assets/site/loops/sorting-ladder.webp' | relative_url }}" width="1280" height="616" loading="lazy" alt="Ladder diagram from TIA Portal"><figcaption>PLC program for unloading the full container and loading an empty one</figcaption></figure>

The operator sees the printers, the position of the robot and the battery level on one screen. In automatic mode the screen is used for monitoring, and in manual mode the robot can also be controlled directly.

<figure class="fig"><img src="{{ '/assets/site/loops/sorting-scada.webp' | relative_url }}" width="1027" height="630" loading="lazy" alt="Operator screen with the map of the warehouse, the status of the printers and the robot"><figcaption>SCADA interface for automatic operation and system monitoring</figcaption></figure>

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1080" height="602" aria-label="Desk with the SCADA, database and motor control screens" poster="{{ '/assets/site/loops/sorting-desk.webp' | relative_url }}" src="{{ '/assets/site/loops/sorting-desk.mp4' | relative_url }}"></video><figcaption>Workplace of the operator in the 3D model</figcaption></figure>

## Digital twin

The robot was designed in Fusion 360 and then transferred to NVIDIA Isaac Sim together with a warehouse, printer racks and conveyors. The simulated LiDAR, camera and wheels publish the same ROS 2 messages as the physical ones. We could therefore test the sensors, mapping and navigation before the robot was assembled.

<figure class="fig"><div class="fig-row two"><img src="{{ '/assets/site/loops/sorting-fusion.webp' | relative_url }}" width="798" height="623" loading="lazy" alt="3D model of the robot between printer racks" style="aspect-ratio:4/3;object-fit:cover"><img src="{{ '/assets/site/loops/sorting-sensors.webp' | relative_url }}" width="722" height="441" loading="lazy" alt="The robot in RViz with LiDAR, depth and camera data" style="aspect-ratio:4/3;object-fit:cover"></div><figcaption>Model of the robot in Fusion 360 and its simulated sensors</figcaption></figure>

<figure class="fig"><img src="{{ '/assets/site/loops/sorting-isaac.webp' | relative_url }}" width="1560" height="852" loading="lazy" alt="Simulated warehouse with printer racks, conveyors and the robot"><figcaption>Digital twin of the warehouse in Isaac Sim</figcaption></figure>

### Mapping and navigation

The robot first needs a map of the warehouse. We drove it through the simulated building while SLAM (simultaneous localization and mapping) combined the LiDAR scans into a 2D map and estimated the position of the robot in it.

For navigation, the Nav2 framework turns this map into a costmap. It adds a safety margin around the racks, walls and conveyors, so the planned path keeps enough distance from them. A global planner finds the path to the goal on the map, and a local planner follows it and reacts to obstacles which the LiDAR detects on the way.

<figure class="fig"><div class="fig-row two"><img src="{{ '/assets/site/loops/sorting-slam.webp' | relative_url }}" width="857" height="857" loading="lazy" alt="2D map of the simulated warehouse with walls, racks and conveyors"><img src="{{ '/assets/site/loops/sorting-nav.webp' | relative_url }}" width="857" height="857" loading="lazy" alt="The same warehouse with safety margins around the obstacles"></div><figcaption>Map built with SLAM and the costmap for navigation</figcaption></figure>

With the map ready, the whole cycle was tested in the digital twin. The robot drives to the printers with a container, collects the parts and brings the full container to the conveyor. The costmap next to it shows the planned path as a blue line.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1280" height="714" aria-label="The robot drives to the printers, collects parts and unloads the full container onto the conveyor, next to its costmap" poster="{{ '/assets/site/loops/sorting-autonomy.webp' | relative_url }}" src="{{ '/assets/site/loops/sorting-autonomy.mp4' | relative_url }}"></video><figcaption>Full autonomous cycle in the digital twin</figcaption></figure>

## The physical robot

The frame was built from aluminium profiles and measures 0.64 by 0.40 m. The wheels are mounted on spring dampers, which protect the electronics from vibration.

<figure class="fig"><img src="{{ '/assets/site/loops/sorting-drawing.webp' | relative_url }}" width="1200" height="866" loading="lazy" alt="Drawing of the robot with numbered parts: LiDAR, camera, wheels, aluminium profiles and linear actuator"><figcaption>Assembly of the robot platform</figcaption></figure>

<figure class="fig"><div class="fig-row two"><video data-view muted loop playsinline controls preload="none" width="1000" height="680" aria-label="Animation of the assembly" poster="{{ '/assets/site/loops/sorting-assembly.webp' | relative_url }}" src="{{ '/assets/site/loops/sorting-assembly.mp4' | relative_url }}" style="aspect-ratio:1250/1060;object-fit:cover"></video><img src="{{ '/assets/site/loops/sorting-assembled.webp' | relative_url }}" width="1167" height="1129" loading="lazy" alt="The assembled robot from above" style="aspect-ratio:1250/1060;object-fit:cover"></div><figcaption>Assembly process and the assembled robot</figcaption></figure>

Every sensor was checked separately after the assembly. The mapping was then repeated on the physical robot, which we drove with a keyboard through the robotics laboratory and the hallway of the university. SLAM used the data of the 3D LiDAR and the IMU.

<figure class="fig"><div class="fig-row two"><img src="{{ '/assets/site/loops/sorting-cloud.webp' | relative_url }}" width="460" height="244" loading="lazy" alt="Point cloud of a room" style="aspect-ratio:472/245;object-fit:cover"><img src="{{ '/assets/site/loops/sorting-hallmap.webp' | relative_url }}" width="472" height="245" loading="lazy" alt="Map of the hallway and the laboratory"></div><figcaption>3D LiDAR data and the map of the hallway and the robotics laboratory</figcaption></figure>

### Test of the whole cycle

The same cycle was then tested in the laboratory with one 3D printer. When the print was finished, the robot planned a path on its map and drove to the printer autonomously. Navigation with a map is not accurate enough for the last step, so the camera looks for an AprilTag, a printed marker next to the station, and the robot aligns itself with it.

<figure class="fig"><div class="fig-row two"><img src="{{ '/assets/site/loops/sorting-tag-aligning.webp' | relative_url }}" width="714" height="404" loading="lazy" alt="Camera image while the robot aligns itself with the AprilTag" style="border-radius:4px"><img src="{{ '/assets/site/loops/sorting-tag-docked.webp' | relative_url }}" width="714" height="404" loading="lazy" alt="Camera image after docking, with the AprilTag in the centre" style="border-radius:4px"></div><figcaption>AprilTag detection with the RealSense camera</figcaption></figure>

After docking, the plate with the printed part was moved from the printer onto the robot. The robot then drove to the second station, docked with another AprilTag and unloaded the part.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1280" height="720" aria-label="The robot docks at a 3D printer, receives the part and delivers it to the second station" poster="{{ '/assets/site/loops/sorting-lab.webp' | relative_url }}" src="{{ '/assets/site/loops/sorting-lab.mp4' | relative_url }}"></video><figcaption>The whole process in the physical setup</figcaption></figure>

## Control of the conveyor

The conveyor has to move at a constant speed, because a sudden change can shift the parts inside the container. We derived a mathematical model of its motor, a permanent magnet synchronous motor (PMSM), and first studied the motor without a controller. It was stable, with a gain margin of 15 dB and a phase margin of 92.5°, but settled at 1.24 rad/s instead of the required 1.9 rad/s.

<figure class="fig"><img src="{{ '/assets/site/loops/sorting-step.webp' | relative_url }}" width="1280" height="712" loading="lazy" alt="Step response"><figcaption>Step response of the motor model</figcaption></figure>

<figure class="fig"><img src="{{ '/assets/site/loops/sorting-bode.webp' | relative_url }}" width="1059" height="492" loading="lazy" alt="Bode plot"><figcaption>Bode plot of the motor model</figcaption></figure>

A controller was therefore needed. In field-oriented control (FOC), one loop regulates the speed and two inner loops regulate the currents of the motor.

<figure class="fig"><img src="{{ '/assets/site/loops/sorting-foc.webp' | relative_url }}" width="1312" height="424" loading="lazy" alt="Block diagram with three PI controllers"><figcaption>Structure of the field-oriented control</figcaption></figure>

<figure class="fig"><img src="{{ '/assets/site/loops/sorting-simulink.webp' | relative_url }}" width="1052" height="542" loading="lazy" alt="Simulink model with the outer speed loop, the inner current loop and the motor"><figcaption>Simulink model</figcaption></figure>

We compared FOC with PID and LQR controllers. Both reacted faster, but exceeded the required speed by 27.5% and 4.4%. With FOC the overshoot was only 0.67%, so it was selected for the conveyor.

<figure class="fig"><img src="{{ '/assets/site/loops/sorting-responses.webp' | relative_url }}" width="1280" height="702" loading="lazy" alt="Speed of the motor over time in open loop and with PID, LQR and FOC"><figcaption>System responses with different controllers</figcaption></figure>

The parameters of the controller can be changed on the operator panel, where the speed of the motor is shown as well.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1080" height="648" aria-label="A new speed is entered on the Siemens panel and the graph follows it" poster="{{ '/assets/site/loops/sorting-panel.webp' | relative_url }}" src="{{ '/assets/site/loops/sorting-panel.mp4' | relative_url }}"></video><figcaption>Control of the motor from the operator panel</figcaption></figure>

## Results

The thesis presents an autonomous logistics system for additive manufacturing, in which a mobile robot, an industrial controller and a digital twin work as one system. The main results are summarized below with references to the chapters of the [thesis]({{ page.thesis_url }}).

**System integration.** The Siemens S7-1500 controller coordinates the production cycle and exchanges commands and status signals with the robot through OPC UA. Navigation, docking, unloading of the printer and control of the conveyor were implemented as four ROS 2 action servers, and the operator interface supports automatic and manual operation (Chapter 6).

**Motor control.** The model of the conveyor motor is stable, controllable and observable, with a gain margin of 15.01 dB and a phase margin of 92.54° (Chapter 3). In simulation with a reference speed of 1.9 rad/s, FOC reached zero steady-state error with an overshoot of 0.67%, compared with 4.38% for LQR and 27.54% for PID. FOC had the slowest response of the three, but it was selected because smooth motion of the conveyor was more important than speed (Chapter 4).

**Experimental validation.** Mapping, navigation and the delivery of a full container to the conveyor were first verified in the digital twin. In the laboratory, the physical robot then completed the sequence of autonomous navigation, docking with AprilTags, loading of a printed part and unloading at the second station. This test was carried out with one 3D printer, so operation with several printers and the exchange of containers on the physical robot remain for future work.
