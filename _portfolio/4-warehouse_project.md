---
title: "Development of a Mobile Robot Platform for Smart Warehouse Management System"
line: "Mobile robot with a lifting platform for transporting pallets."
authors: "T. I. Samigulin, K. A. Mlikova, R. R. Tolengutov, D. A. Butakova, A. Z. Nakhimov, G. L. Qasobov"
paper: "Herald of KBTU 21(2), 2024"
paper_url: "/publication/2024-07-01-development-mobile-robot-smart-warehouse"
group: "Robot Design"
order: 15
img: "warehouse"
year: 2024
collection: portfolio
---
## The idea

The goal of this project was to integrate a TurtleBot3 Waffle Pi mobile robot into warehouse logistics, where it moves pallets between storage cells without a driver. The standard robot can navigate, but it cannot lift a load, so we designed a lifting mechanism and produced it by 3D printing.

For navigation, we developed an algorithm in Python that uses LiDAR and divides the warehouse floor into an imaginary grid. The robot is also connected to a Wiren Board 7 controller and to the Honeywell Experion PKS system through OPC UA, so it can be used together with existing industrial control systems.

The work was published in the [Herald of the Kazakh-British Technical University →](https://doi.org/10.55452/1998-6688-2024-21-2-28-41)

## Design of the robot

The robot is built in layers. The first layer holds the DYNAMIXEL motors of the wheels and the battery. The second one contains the electronics, with an OpenCR board for motor control and a Raspberry Pi as the main computer. The LiDAR is placed on the third layer, and the lifting platform is mounted on top.

<figure class="fig"><img src="{{ '/assets/site/loops/wh-parts.webp' | relative_url }}" width="1419" height="345" loading="lazy" alt="Four photos of the robot parts with numbers from 1 to 8"><figcaption>Components of the robot: 1 – DYNAMIXEL XL430-W250, 2 – OpenCR 1.0, 3 – battery, 4 – LiDAR, 5 – Raspberry Pi 4, 6 – tabletop, 7 – baseplate, 8 – crank-handle mechanism</figcaption></figure>

The lifting platform has a baseplate, a tabletop and a mechanism between them, which is driven by one more DYNAMIXEL motor. The robot drives under a pallet with the platform lowered, and then the motor raises the tabletop together with the pallet. In the kinematic model, this vertical motion is added to the usual motion of a wheeled robot, which drives forward and turns around its center.

<figure class="fig"><div class="fig-row two"><video data-view muted loop playsinline controls preload="none" width="860" height="728" aria-label="3D model of the lifting platform rotating" poster="{{ '/assets/site/loops/wh-lift.webp' | relative_url }}" src="{{ '/assets/site/loops/wh-lift.mp4' | relative_url }}"></video><img src="{{ '/assets/site/loops/wh-kinematics.webp' | relative_url }}" width="637" height="539" loading="lazy" alt="Kinematic model with the axes of the robot, its velocity and the vertical motion of the lifting platform"></div><figcaption>Lifting platform and the kinematic model of the robot</figcaption></figure>

### Motor model

To study the behaviour of the motor, we recorded its velocity and its PWM signal, filtered the data and identified a transfer function in MATLAB. Sixteen candidate models were identified, and those with more than three poles were left out to keep the analysis simple. The selected model has three poles and two zeros, and its output matches the measured data by 96.47%.

<figure class="fig"><img src="{{ '/assets/site/loops/wh-model.webp' | relative_url }}" width="780" height="496" loading="lazy" alt="Plot of the measured motor velocity and the output of the model over time, the two curves nearly overlap"><figcaption>Measured data and simulated model output</figcaption></figure>

## Navigation

The floor is divided into cells, and every task is given as an initial and a final cell. The robot first finds its position on the map with the LiDAR and the wheel motors. A breadth-first search (BFS) planner then finds the shortest route, and the Nav2 framework in ROS 2 drives the robot along it and avoids obstacles.

<figure class="fig"><img src="{{ '/assets/site/loops/wh-route.webp' | relative_url }}" width="1300" height="570" loading="lazy" alt="Two views of the navigation map, first with the robot scanning the area and then with a planned route"><figcaption>Stages of robot movement: 1 – scanning the area with LiDAR, 2 – building the shortest route</figcaption></figure>

The whole task is controlled by one program. If the route is blocked, the robot searches for another one, and if the localization is not correct, it returns to the previous step before it continues. The platform is raised for transport and lowered at the final position.

<figure class="fig"><img src="{{ '/assets/site/loops/wh-process.webp' | relative_url }}" width="1106" height="948" loading="lazy" alt="Flow chart of the program, from power on to the lowered lift at the final position"><figcaption>Process block diagram</figcaption></figure>

## Connection to the warehouse system

An operator follows the robot on a display made in Honeywell HMIWebDisplay. It shows the same grid of cells as the navigation program, together with the battery level, the position of the lift and warnings. The robot can also be started, stopped and moved manually from this display.

<figure class="fig"><img src="{{ '/assets/site/loops/wh-hmi.webp' | relative_url }}" width="648" height="398" loading="lazy" alt="Operator display with a grid of cells, robot information and control buttons"><figcaption>HMI display</figcaption></figure>

The data exchange between the robot and the Wiren Board 7 controller is built in Node-RED and uses OPC UA, a common communication standard in industrial automation.

<figure class="fig"><img src="{{ '/assets/site/loops/wh-nodered.webp' | relative_url }}" width="713" height="402" loading="lazy" alt="Node-RED flow with connected function blocks and an OPC UA server block"><figcaption>Output values from Wiren Board to the OPC UA server</figcaption></figure>

## Test on the robot

The navigation was first tested in Gazebo and then on the physical robot. In the test below, a robot arm places a board on the platform as a load. The robot carries it to another cell, lowers it onto four stands and drives out from under it. The map of the robot and the operator display are shown at the top.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1280" height="720" aria-label="The robot receives a board from a robot arm, carries it across a floor marked with cells and leaves it on four stands" poster="{{ '/assets/site/loops/wh-cycle-x4.webp' | relative_url }}" src="{{ '/assets/site/loops/wh-cycle-x4.mp4' | relative_url }}"></video><figcaption>Project setup demo</figcaption></figure>
