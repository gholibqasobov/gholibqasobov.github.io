---
title: "A mobile robot platform for smart warehouse management"
short: "Warehouse platform"
line: "A TurtleBot3 rebuilt to lift loads, with a BFS planner over warehouse cells on top of Nav2."
ran: [hardware, simulation]
platform: "Modified TurtleBot3"
stack: "ROS 2, Nav2, Gazebo"
with: "T. I. Samigulin, K. A. Mlikova, R. R. Tolengutov, D. A. Butakova, A. Z. Nakhimov"
paper: "Herald of KBTU 21(2), 2024"
paper_url: "/publication/2024-07-01-development-mobile-robot-smart-warehouse"
group: "Wheels and water"
order: 12
img: "warehouse"
year: 2024
part: "Navigation and path planning"
collection: portfolio
---
We rebuilt a TurtleBot3 Burger into the Waffle configuration and gave it an elevating platform, so it can drive under a load, lift it, and set it down in a goal cell.

I worked on navigation: a breadth-first planner over the warehouse grid, integrated with Nav2, which handles obstacle avoidance and execution. Every move between cells costs the same, so the first path that reaches the goal is also a shortest one, and there is no heuristic to tune. It was tested in Gazebo and then on the robot.

{% include site/rig.html name="planner" caption="Pick an aisle cell. The layout here is an example, not our warehouse." note=true buttons="goal" %}

<figure class="fig"><img width="853" height="669" src="https://github.com/user-attachments/assets/195a101c-c4db-4e42-a7f1-5b9f121acbf4" loading="lazy" alt="Flow chart of the warehouse process"><figcaption>One transport cycle.</figcaption></figure>

{% include site/video.html id="-gAto5H01gM" title="The platform moving loads between cells" %}

{% include site/video.html id="toIyps5X9Nw" title="The mechanical design" %}
