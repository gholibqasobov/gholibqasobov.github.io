---
title: "Autonomous Navigation for the Unitree G1 Humanoid Robot"
line: "Indoor autonomous navigation and mapping for a bipedal robot."
with: "XBOT"
group: "Autonomous Navigation"
order: 6
loop: "/assets/site/loops/g1nav-x15"
year: 2026
collection: portfolio
---
## The idea

Most 2D navigation systems were designed for robots on wheels, where the sensor keeps the same height and angle while the robot moves. On a humanoid, the sensors are never fully stable, because the body sways with every step and the scan moves together with it. The map, the position of the robot and the obstacles around it all depend on this scan, so they have to stay stable despite the gait.

In this project, the Unitree G1 maps an indoor space, localizes itself in the map and walks to a given goal while avoiding obstacles on the way.

## How it works

<figure class="fig">{% include site/charts/g1-flow.svg %}<figcaption>Navigation pipeline</figcaption></figure>

### Mapping and localization

First, SLAM Toolbox builds an occupancy grid from the scans and the odometry, while the robot walks through the building. The map is then saved, and SLAM Toolbox switches to localization, where every new scan is matched to the map to correct the position of the robot.

### Planning and control

Nav2 keeps layered costmaps, which combine the saved map with the obstacles that the robot sees at the moment. The global planner searches for a path to the goal, and the local controller follows it and converts it to a velocity command.

The locomotion controller of the G1 is omnidirectional, so the command contains forward, sideways and turning velocity. This lets the robot step aside in a narrow corridor without turning its whole body first.

Most of the work was the integration and the tuning on the physical robot, until it walked smoothly along the path.

## Test in a corridor

In the first part, the robot leaves a room and walks along the corridor. The table on its way was already there during mapping, so the path goes around it from the beginning.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1280" height="720" aria-label="The G1 walks out of a room and passes a table, next to its map" poster="{{ '/assets/site/loops/g1-table-x15.webp' | relative_url }}" src="{{ '/assets/site/loops/g1-table-x15.mp4' | relative_url }}"></video><figcaption><b class="c-free">Path</b> around a table that is part of the map</figcaption></figure>

On the way back, chairs are moved in front of the robot while it is walking. They are not in the map and appear only in the costmap, so the path is updated while the robot walks.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1280" height="720" aria-label="The G1 walks between chairs that a person moves into its way, next to its map" poster="{{ '/assets/site/loops/g1-corridor-x15.webp' | relative_url }}" src="{{ '/assets/site/loops/g1-corridor-x15.mp4' | relative_url }}"></video><figcaption><b class="c-free">Path</b> around <b class="c-hit">obstacles</b> that are not in the map</figcaption></figure>

## Use in the robot guide

This navigation system became the base of the robot guide, where the goal comes from a conversation with a client: [Unitree G1 Robot Guide →]({{ '/portfolio/0-g1_robot_guide/' | relative_url }})
