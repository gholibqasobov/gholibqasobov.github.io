---
title: "X-Mobility: Camera-Only Navigation with a World Model"
line: "NVIDIA's X-Mobility, trained on data I collected in Isaac Sim, then benchmarked in closed loop."
platform: "Unitree B2W"
stack: "Isaac Sim, X-Mobility, PyTorch, ROS 2, Nav2"
paper: "Liu et al., 2024"
paper_url: "https://arxiv.org/abs/2410.17491"
group: "World Models"
order: 2
loop: "/assets/site/loops/xmob-chase"
year: 2026
collection: portfolio
---
X-Mobility drives from one camera, its own speed and a route. Under the policy sits a world model: a recurrent state that is trained to predict how the scene changes with each command, and to decode that state into a segmentation of ground and obstacles. The policy never sees the image, only that state and the route.

The [original work](https://arxiv.org/abs/2410.17491) trained it on 260,000 frames from four simulated warehouses, driven by a differential-drive robot. I wanted to know what it does outdoors, on a wheeled quadruped. I kept the architecture from the [open code](https://github.com/NVlabs/X-MOBILITY) and replaced what surrounds it: a street in place of the warehouses, my own data collection, my own training runs and my own benchmark.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1280" height="720" poster="{{ '/assets/site/loops/xmob-follow.webp' | relative_url }}" src="{{ '/assets/site/loops/xmob-follow.mp4' | relative_url }}"></video><figcaption>A closed-loop run to the goal in Isaac Sim, 2× speed. Blue is the route the model is given.</figcaption></figure>

## Data: 40,000 frames, two kinds of driving

Both sets come from one [UrbanVerse](https://arxiv.org/abs/2510.15018) street in Isaac Sim, at five frames per second. Each frame stores the camera image, the segmentation, the speed and the command.

- **Random driving:** 500 episodes, 25,045 frames. A new random command every second. This set teaches the world model what commands do.
- **A teacher driving to goals:** 64 episodes, 15,167 frames. Nav2 with an MPPI controller and a LiDAR costmap drives, and its route, commands and path become the labels.

The segmentation has three classes: background, ground, and obstacle. Anything that is not ground counts as an obstacle, so an unknown object is one by default.

The recording needed one correction. The locomotion policy ignored small commands, so the robot did not do what the data said it did. I measured its response and inverted it before recording.

## Training: the driving improves while the world model gets worse

Stage one trains the world model alone for 60 epochs on the random set. Stage two adds the policy and trains everything together for 100 epochs on the teacher set. It ran on two H200 GPUs.

<figure class="fig">{% include site/charts/xmob-training.svg %}<figcaption>Validation loss in stage two. The world model is at its best at epoch 13, long before the policy is.</figcaption></figure>

In stage two the two halves pull apart. The driving loss keeps falling, while the world model starts to overfit 15,000 frames. The total loss is therefore a poor way to pick a checkpoint.

<div class="tab" tabindex="0" role="region" aria-label="Test results of the final checkpoint"><table>
<thead><tr><th>Final checkpoint, held-out episodes</th><th>Result</th></tr></thead>
<tbody>
<tr><th>Path error</th><td>0.065 m</td></tr>
<tr><th>Speed error</th><td>0.056 m/s</td></tr>
<tr><th>Turn rate error</th><td>0.070 rad/s</td></tr>
<tr><th>Segmentation IoU: ground, background, obstacle</th><td>0.94, 0.94, 0.82</td></tr>
</tbody></table></div>

The held-out episodes come from the same street, so these numbers say nothing about a new one.

## Benchmark: 15 of 24 runs reach the goal

Small errors on recorded data do not make a good driver. In closed loop the model drove eight fixed routes, three times each, on that same street.

<figure class="fig">{% include site/charts/xmob-bench.svg %}<figcaption>Filled: reached the goal. Empty: did not. Orange ring: the robot's center came within 30 cm of a mapped obstacle, 7 of 24 runs.</figcaption></figure>

The outcome depends on the route more than on the run. Four routes succeeded in all three runs. The failures come in three kinds: it cuts a corner and stops behind a car, it faces away from the route and barely turns, or it drives past the goal.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1200" height="1004" poster="{{ '/assets/site/loops/xmob-stall.webp' | relative_url }}" src="{{ '/assets/site/loops/xmob-stall.mp4' | relative_url }}"></video><figcaption>The first kind of failure, 2.5× speed. The model leaves the route early, closes in on the car and stops there. The segmentation marks the car as an obstacle, and the policy still drives up to it.</figcaption></figure>

I also ran the teacher and the model on the same six routes:

<div class="tab" tabindex="0" role="region" aria-label="X-Mobility against its teacher"><table>
<thead><tr><th>Six routes, one run each</th><th>X-Mobility</th><th>Nav2 with MPPI</th></tr></thead>
<tbody>
<tr><th>Sensor for obstacles</th><td>Camera</td><td>LiDAR costmap</td></tr>
<tr><th>Reached the goal</th><td>2 of 6</td><td>5 of 6</td></tr>
<tr><th>Within 30 cm of an obstacle</th><td>1 of 6</td><td>1 of 6</td></tr>
<tr><th>Changes of turning direction</th><td>0.40 per second</td><td>0.70 per second</td></tr>
</tbody></table></div>

The student steers more smoothly than its teacher and arrives less often.

## What I would change

- **More streets.** One scene and 15,000 teacher frames are too few to learn avoidance.
- **Harder routes.** More starts that need a large turn, and obstacles placed on the route itself.
- **Checkpoints chosen by driving,** in closed loop, and not by the total loss.

<p class="cite">W. Liu, H. Zhao, C. Li, J. Biswas, B. Okal, P. Goyal, Y. Chang, S. Pouya. <a href="https://arxiv.org/abs/2410.17491">X-Mobility: End-to-End Generalizable Navigation via World Modeling</a>. arXiv:2410.17491, 2024.</p>
