---
title: "Autonomous Elevator Interaction and Multi-Floor Navigation for Quadruped Robots Using Vision and Fiducial-Guided Manipulation"
line: "Autonomous elevator use for movement between floors."
authors: "Rassul Tolengutov, Gholibjon Qasobov, Muhammad Ilyas, Gulam Dastagir Khan, Muhammed Bilal Waris"
paper: "Under review"
group: "Autonomous Navigation"
order: 7
img: "elevator"
year: 2025
collection: portfolio
---
## The idea

Most mobile robots work on a single floor. A legged robot can climb stairs, but in a tall building this takes a lot of time and energy, so an elevator is the more practical way to reach another floor.

Elevators, however, are designed for people. In many buildings they have no interface for robots, and adding one means changing the elevator itself. The goal of this project was to let the Unitree Go2 use an ordinary elevator in the same way as a person. The robot finds the panel, presses the button, enters the cabin, selects the floor and walks out, without any connection to the elevator control system.

## The robot

The buttons are placed at the height of a person's hand, while the Go2 is only about knee-high. For this reason, a lightweight manipulator with a long rod was mounted on its back. The rod ends with a soft tip for pressing the buttons, and a depth camera at the front looks for the panel.

<figure class="fig"><img src="{{ '/assets/site/loops/elev-model.webp' | relative_url }}" width="1180" height="740" loading="lazy" alt="Unitree Go2 with an arm that holds a long rod, a camera and an onboard computer on its back"><figcaption>3D model of the robot with the manipulator and camera</figcaption></figure>

## How it works

### Docking

An AprilTag, a printed marker, is attached next to the buttons. The camera detects the tag and estimates its position and orientation relative to the robot. The docking controller uses this pose to bring the robot in front of the panel at the right distance and angle. If the tag is lost, the robot stops and waits until the tag is visible again.

### Pressing the button

The position of every button relative to the tag was measured in advance, so the robot does not have to recognize the buttons themselves. The target position is calculated from the tag pose, and the manipulator moves the tip to the button, presses it and returns.

## Test in a building

The whole sequence was tested with a passenger elevator. First, the robot docks at the panel in the hallway and calls the elevator. When the door is open, the robot walks into the cabin.

<figure class="fig"><div class="fig-row two"><video data-view muted loop playsinline controls preload="none" width="720" height="960" aria-label="The robot reaches the panel in the hallway and presses the call button with the rod" poster="{{ '/assets/site/loops/elev-call.webp' | relative_url }}" src="{{ '/assets/site/loops/elev-call.mp4' | relative_url }}"></video><video data-view muted loop playsinline controls preload="none" width="720" height="960" aria-label="The robot walks through the open door into the cabin" poster="{{ '/assets/site/loops/elev-enter.webp' | relative_url }}" src="{{ '/assets/site/loops/elev-enter.mp4' | relative_url }}"></video></div><figcaption>Calling the elevator and entering the cabin</figcaption></figure>

Inside, the robot turns towards the panel and uses another tag to select the floor. After the elevator arrives, the robot turns to the door and leaves the cabin.

<figure class="fig"><div class="fig-row two"><video data-view muted loop playsinline controls preload="none" width="720" height="960" aria-label="The tip of the rod presses a floor button, which lights up" poster="{{ '/assets/site/loops/elev-floor.webp' | relative_url }}" src="{{ '/assets/site/loops/elev-floor.mp4' | relative_url }}"></video><video data-view muted loop playsinline controls preload="none" width="720" height="960" aria-label="The robot turns away from the panel and walks out into the hallway" poster="{{ '/assets/site/loops/elev-exit.webp' | relative_url }}" src="{{ '/assets/site/loops/elev-exit.mp4' | relative_url }}"></video></div><figcaption>Selecting the floor and leaving the elevator</figcaption></figure>

## Limitations

The method depends on the markers and on the measured button positions, so both have to be prepared for every new elevator. Recognizing the panel and the buttons directly from the camera image would remove this step.

The paper about this work is under review. The detailed results will be added here after it is published.
