---
title: "Vision-Based Teleoperation of Unitree G1 Humanoid Robot"
line: "Control of a humanoid robot with a simple RGB camera."
with: "XBOT"
group: "Teleoperation and Interaction"
order: 9
loop: "/assets/site/loops/tele-list"
year: 2026
collection: portfolio
---
## The idea

Humanoid robots are usually teleoperated with VR headsets, motion capture suits or other special devices. This equipment is expensive, and the operator has to put it on and calibrate it before every session.

We propose to control the robot with a simple RGB camera instead. The operator stands in front of the camera and moves their arms, while the Unitree G1 repeats the movement in real time. An ordinary webcam is enough for this, so teleoperation becomes available without any special equipment.

## How it works

<figure class="fig">{% include site/charts/tele-flow.svg %}<figcaption>Teleoperation pipeline</figcaption></figure>

### Pose estimation

MediaPipe finds the body of the operator in every camera image and returns the keypoints of the shoulders, elbows, wrists and hands. No markers or sensors on the body are needed.

### Retargeting

The arms of a person and of the G1 have different lengths and joint limits. If the joint angles of the operator are simply copied, the hand of the robot ends up in another place, and the arm may even hit the torso.

For this reason, the position of the hand is used as the target. An inverse kinematics (IK) solver for each arm then searches for joint angles that bring the hand of the robot there. The solution has to stay within the joint limits and avoid collisions with the torso and with the other arm.

## Test in simulation

A wrong joint angle can damage the robot, so the system was first tested on a digital twin of the G1 in Isaac Sim. There we checked that the IK solution is stable, the motion is smooth and the arms do not collide with the body.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1448" height="480" aria-label="An operator in front of a webcam with detected keypoints, next to the digital twin of the G1 that repeats the movement" poster="{{ '/assets/site/loops/tele-twin.webp' | relative_url }}" src="{{ '/assets/site/loops/tele-twin.mp4' | relative_url }}"></video><figcaption>Detected keypoints of the operator and the digital twin</figcaption></figure>

## Test on the robot

After the simulation, the same pipeline was connected to the physical robot. For safety, the G1 hangs on a stand during the test, and only its arms are controlled.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1280" height="600" aria-label="The physical G1 repeats the arm movements of the operator next to it" poster="{{ '/assets/site/loops/tele-robot.webp' | relative_url }}" src="{{ '/assets/site/loops/tele-robot.mp4' | relative_url }}"></video><figcaption>Teleoperation of the physical robot</figcaption></figure>
