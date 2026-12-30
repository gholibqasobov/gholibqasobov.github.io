---
title: "DoBot Pick and Place Using AprilTag Technology in ROS"
line: "Vision-based pick and place with a small robot arm."
group: "Manipulation"
order: 19
img: "dobot"
year: 2024
collection: portfolio
---
## The idea

A robot arm is often programmed to repeat the same movement between fixed points, so every object has to lie in exactly the same place. The goal of this project was to remove this requirement with a camera. The objects can be placed anywhere within the working area, and the arm finds them, picks them up and puts them on a conveyor.

The project was done with a DOBOT Magician, a small desktop arm with a suction cup, and ROS 1.

## How it works

### Object detection

Each object has an AprilTag, a printed marker similar to a QR code. A camera above the table detects the tag, and since the size of the tag and the camera calibration are known, its 3D position relative to the camera can be calculated from a single image.

### Frame transformation

The arm needs this position in its own coordinates. The camera is fixed above the table, so its rotation and offset relative to the robot stay constant and are measured only once. With these two values, every detected position is converted from the camera frame to the robot frame.

### Pick and place

The arm moves to the object, picks it up with the suction cup and places it on the conveyor. The conveyor then moves forward by 10 cm, so there is free space for the next object. After that, the cycle starts again with a new detection.

## Test on the robot

The system was tested with a box and two round objects of different heights. The arm picked them up one after another and placed them in a row on the conveyor.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1080" height="720" aria-label="The arm picks up a box and two round objects with tags and places them on a conveyor" poster="{{ '/assets/site/loops/dobot-demo.webp' | relative_url }}" src="{{ '/assets/site/loops/dobot-demo.mp4' | relative_url }}"></video><figcaption>Pick and place of three objects</figcaption></figure>

At first, the height of the suction cup was not equally accurate over the whole table, and an error of a few millimetres is enough to miss the object. This was corrected with a height offset, which depends on the position of the object and was found by experiment.
