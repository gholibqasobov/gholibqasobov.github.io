---
title: "IsaacLegs: RL Policy Deployment Framework for Legged Robots"
line: "A framework for deploying trained locomotion policies on legged robots and their digital twins."
code: "https://github.com/gholibqasobov/IsaacLegs"
group: "Learned Locomotion"
order: 5
year: 2026
loop: "/assets/site/loops/isaaclegs"
collection: portfolio
redirect_from:
  - /portfolio/3-go2_rl_locomotion/
---
## The idea

A locomotion policy is a neural network that maps one list of numbers to another. To run it on a robot, the controller has to repeat the training setup exactly: the order of the observations and the joints, the scale of the actions, the default pose and the motor gains. If only two joints are swapped, the policy still returns reasonable numbers, but the robot collapses or crashes.

For this reason, the controller is usually written again for every robot. IsaacLegs is a pipeline that removes this step. The controller stays the same, while the robot is described only by configuration files, which Isaac Lab exports together with the policy.

<figure class="fig"><div class="named"><video data-view muted loop playsinline controls preload="none" width="1312" height="540" aria-label="Go2, G1 and G1 with 29 joints walking in the warehouse" poster="{{ '/assets/site/loops/legs-robots.webp' | relative_url }}" src="{{ '/assets/site/loops/legs-robots.mp4' | relative_url }}"></video><div class="names" aria-hidden="true"><span>Go2</span><span>G1</span><span>G1 29-DoF</span></div></div><figcaption>Different robots driven by the same controller and the same commands</figcaption></figure>

## How it works

<figure class="fig">{% include site/charts/legs-flow.svg %}<figcaption>Pipeline from training to deployment</figcaption></figure>

### Configuration

A robot is added through three files, which are exported after training: the trained policy, the descriptors and the training settings. The descriptors list all observations and actions in the order used in training, with the joint names, scales and motor gains. The training settings contain the effort limits, which are applied to the motors of the robot.

At startup, the controller reads the descriptors and builds the input of the network from it, term by term.

<figure class="fig">{% include site/charts/legs-obs.svg %}<figcaption>Observation of each policy: <b class="c-agent">body motion</b>, <b class="c-obst">command</b>, <b class="c-free">joint positions and velocities</b>, and previous action</figcaption></figure>

The structure is the same for the three robots in the repository, while the size depends on the number of joints. Joints are matched by name, since their order can differ between the observations and the actions. The output of the network is converted to joint targets, where each target is the default position plus the scaled action.

### Controller

The controller is a ROS 2 node. Each step starts with new joint states and IMU data, while the odometry and the velocity command are read as they arrive.

Every observation term has a small function that computes it from the topics, so a new sensor needs one more function and the rest stays unchanged. If the descriptors contain an unknown term, the controller stops at startup, before any command is sent to the robot.

### Command tracking

To compare the three robots, each one received the same commands in the warehouse: walk forward at 0.6 m/s, then turn at 0.5 rad/s while walking, and stop.

<figure class="fig">{% include site/charts/legs-tracking.svg %}<figcaption>Response of <b class="c-agent">Go2</b>, <b class="c-free">G1</b> and <b class="c-obst">G1 with 29 joints</b> to the same command (dashed), averaged over half a second</figcaption></figure>

<div class="tab" tabindex="0" role="region" aria-label="Command tracking of the three robots"><table>
<thead><tr><th>Average speed, one run each</th><th>Command</th><th>Go2</th><th>G1</th><th>G1, 29 joints</th></tr></thead>
<tbody>
<tr><th>Forward, m/s</th><td>0.60</td><td>0.62</td><td>0.61</td><td>0.57</td></tr>
<tr><th>Turn, rad/s</th><td>0.50</td><td>0.49</td><td>0.50</td><td>0.41</td></tr>
</tbody></table></div>

All three follow the forward speed closely, while the G1 with 29 joints turns about 18% slower than commanded.

## Digital twin of your own robot

A policy should be tested before it reaches the hardware, and for this purpose the robot needs a digital twin that behaves like it and uses the same topics. For a new robot, its URDF is converted to USD, the motor parameters are taken from the exported configuration, and the sensors are connected to ROS 2 topics. The utilities for these steps and ready simulations of Go2 and G1 are included in the repository.

<figure class="fig">{% include site/charts/legs-steps.svg %}<figcaption>Creation of a digital twin, shown on H1</figcaption></figure>

The H1 is not included in the repository by default and was added in this way. With commands of 0.6 m/s and 0.5 rad/s, it walked at 0.61 m/s and turned at 0.48 rad/s in one run, while the controller stayed unchanged.

Policies for other purposes, such as navigation or perceptive locomotion, need more than the state of the robot. For their training and testing, the utilities of the repository also support additional sensors, such as LiDAR and camera.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1280" height="720" aria-label="Go2 walking between boxes, cones, barrels and a forklift, next to its camera image and its point cloud in RViz" poster="{{ '/assets/site/loops/legs-lidar.webp' | relative_url }}" src="{{ '/assets/site/loops/legs-lidar.mp4' | relative_url }}"></video><figcaption>Digital twin of Go2 in the warehouse</figcaption></figure>

## Framework <em>showcase</em> on Unitree Go2

The Unitree Go2 was used to showcase the framework from training to sim-to-real deployment. One policy was trained, exported, tested in the digital twin and then deployed on the real robot.

### Training

The task is to follow a commanded velocity in any direction. The policy was trained with PPO in Isaac Lab on 4,096 robots in parallel, for 1,500 iterations.

The policy observes the angular velocity of the body, the direction of gravity, the command, the joint positions and velocities, and its previous action. The linear velocity is left out, because the real Go2 does not measure it in low-level control. Only the critic, which is not needed after training, receives it.

<div class="tab" tabindex="0" role="region" aria-label="Rewards of the Go2 policy"><table>
<thead><tr><th>Reward</th><th>Terms</th></tr></thead>
<tbody>
<tr><th>Tracking</th><td>Linear and angular velocity close to the command</td></tr>
<tr><th>Stability</th><td>Level body at a constant height, little vertical motion, roll and pitch</td></tr>
<tr><th>Gait</th><td>Longer steps, no sliding feet, no contacts of other parts, still legs without a command</td></tr>
<tr><th>Smoothness</th><td>Low torque, joint acceleration and change of action</td></tr>
</tbody></table></div>

To prepare the policy for the real robot, the friction, the mass of the links, the payload and the motor gains were randomized. Noise was added to the observations, and the robots were pushed from time to time.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1312" height="500" poster="{{ '/assets/site/loops/legs-learning.webp' | relative_url }}" src="{{ '/assets/site/loops/legs-learning.mp4' | relative_url }}"></video><figcaption>Go2 after 50, 400 and 1,500 iterations, with <b class="c-agent">commanded</b> and <b class="c-free">actual</b> velocity</figcaption></figure>

The robot first learns not to fall, and only then to walk:

<figure class="fig">{% include site/charts/legs-training.svg %}<figcaption>Training of the deployed policy, as a share of the maximum: <b class="c-free">episode length</b> and <b class="c-obst">velocity tracking</b></figcaption></figure>

To measure this, the three checkpoints were tested on 900 robots with random commands for nine seconds.

<div class="tab" tabindex="0" role="region" aria-label="Test of three checkpoints"><table>
<thead><tr><th>Iterations</th><th>50</th><th>400</th><th>1,500</th></tr></thead>
<tbody>
<tr><th>Velocity error</th><td>0.77 m/s</td><td>0.43 m/s</td><td>0.10 m/s</td></tr>
<tr><th>Falls</th><td>14</td><td>24</td><td>0</td></tr>
</tbody></table></div>

After 50 iterations the error is as large as the command itself, which means that the robot stands still. After 1,500 iterations it follows the command and no longer falls.

### Export

Isaac Lab writes the descriptors during training, and the network is exported when the policy is played. The three files are then copied to the policy folder of the controller.

<pre tabindex="0"><code>python scripts/rsl_rl/train.py --task=&lt;task&gt; --export_io_descriptors --headless
python scripts/rsl_rl/play.py  --task=&lt;task&gt;</code></pre>

### Digital twin

The same controller then runs the policy in Isaac Sim. This policy has 45 observations instead of 48 and a smaller action scale, but only the files had to be replaced.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1280" height="720" poster="{{ '/assets/site/loops/legs-go2-twin.webp' | relative_url }}" src="{{ '/assets/site/loops/legs-go2-twin.mp4' | relative_url }}"></video><figcaption>Trained policy on the digital twin of Go2</figcaption></figure>

With a command of 0.6 m/s the robot walked at 0.66 m/s, and with a turn of 0.5 rad/s it reached 0.45 rad/s.

### Real robot

On the real Go2, the policy runs at 50 Hz, and its joint targets are sent to the motors through the low-level interface of the robot at 500 Hz, with the same gains as in training.

The hardware also needs a safe start and stop. The robot first stands up slowly, and only then the policy takes over. If the sensor data is late, the body tilts too far or the actions become too large, the motors are switched to damping.

<figure class="fig"><div class="fig-row two"><video data-view muted loop playsinline controls preload="none" width="720" height="900" poster="{{ '/assets/site/loops/legs-real-a.webp' | relative_url }}" src="{{ '/assets/site/loops/legs-real-a.mp4' | relative_url }}"></video><video data-view muted loop playsinline controls preload="none" width="720" height="900" poster="{{ '/assets/site/loops/legs-real-b.webp' | relative_url }}" src="{{ '/assets/site/loops/legs-real-b.mp4' | relative_url }}"></video></div><figcaption>Trained policy deployed on the physical Go2</figcaption></figure>
