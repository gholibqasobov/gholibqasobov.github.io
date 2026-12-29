---
title: "X-Mobility: Camera-Only Navigation with a World Model"
line: "A navigation model from NVIDIA, retrained on a simulated street and tested in closed loop on a wheeled quadruped."
platform: "Unitree B2W"
paper: "Liu et al., 2024"
paper_url: "https://arxiv.org/abs/2410.17491"
group: "World Models"
order: 2
loop: "/assets/site/loops/xmob-chase"
year: 2026
collection: portfolio
---
## The paper

[X-Mobility](https://arxiv.org/abs/2410.17491) is an end-to-end navigation model that drives a robot from one front camera, its own speed and a route. The main idea is to separate the world model from the policy. The world model learns how the scene changes with each action, while the policy only learns how to act on top of this knowledge.

<figure class="fig"><a class="wide" href="{{ '/assets/site/loops/xmob-architecture.webp' | relative_url }}"><img src="{{ '/assets/site/loops/xmob-architecture.webp' | relative_url }}" width="2348" height="820" loading="lazy" alt="Architecture of X-Mobility in five parts: observation encoding, state transition network, state estimation network, state prediction network, and multi-task decoding with the action policy"></a><figcaption>Architecture of X-Mobility, figure from <a href="https://arxiv.org/abs/2410.17491">Liu et al., 2024</a></figcaption></figure>

The camera image is encoded by a pretrained DINOv2 network and combined with the speed of the robot (a). A recurrent network then keeps a latent state, which is updated in two ways. The state estimation network uses the current image (c), while the state prediction network has to work without it and is trained to arrive at the same state (d). This is how the model learns to predict what comes next.

To keep the latent state meaningful, two decoders reconstruct the image and its semantic segmentation from it (e). The policy receives this state together with the encoded route, and predicts the velocity command and a short path.

Because of this separation, the training can be done in two stages. In the first stage, the world model learns from random driving, which is easy to collect because no expert is needed. In the second stage, the policy is added and learns to imitate a teacher, the classical navigation stack Nav2.

The authors trained the model on 260,000 frames from four simulated warehouses, recorded with a differential-drive robot. The benchmark was also indoors:

<figure class="fig"><img src="{{ '/assets/site/loops/xmob-warehouses.webp' | relative_url }}" width="1052" height="560" loading="lazy" alt="Nine simulated warehouse scenes with shelves, boxes and cones, each with the wheeled robot in front"><figcaption>Warehouse scenarios of the original benchmark, figure from <a href="https://arxiv.org/abs/2410.17491">Liu et al., 2024</a></figcaption></figure>

In these scenarios the model reached the goal in 96% of the runs, compared to 58% for its teacher. With randomly placed obstacles in narrow corridors, the results were 68% and 34%. The model was also transferred to a real robot without fine-tuning.

## My <em>experiment</em>

The original data comes only from indoor warehouses. The question of this experiment is how the same architecture performs outdoors, on a street and with a wheeled quadruped. For this purpose, the [open code](https://github.com/NVlabs/X-MOBILITY) was trained from the beginning on a new dataset, and the result was tested in closed loop in simulation.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1280" height="720" poster="{{ '/assets/site/loops/xmob-follow.webp' | relative_url }}" src="{{ '/assets/site/loops/xmob-follow.mp4' | relative_url }}"></video><figcaption>Outdoor navigation with X-Mobility along the given <b class="c-free">route</b></figcaption></figure>

### Data collection

The dataset was recorded in Isaac Sim on one street from [UrbanVerse](https://arxiv.org/abs/2510.15018), at five frames per second. Each frame contains the camera image, the segmentation, the speed and the command. As in the paper, the dataset has two parts.

The first part is random driving, with 25,045 frames from 500 episodes. The robot receives a new random command every second, so the world model can learn what each command does.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1218" height="770" poster="{{ '/assets/site/loops/xmob-random.webp' | relative_url }}" src="{{ '/assets/site/loops/xmob-random.mp4' | relative_url }}"></video><figcaption>Samples of random driving</figcaption></figure>

The second part is teacher driving, with 15,167 frames from 64 episodes. Here, Nav2 drives the robot to a goal with an MPPI controller and a LiDAR costmap, and the policy learns to imitate it.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1218" height="770" poster="{{ '/assets/site/loops/xmob-teacher.webp' | relative_url }}" src="{{ '/assets/site/loops/xmob-teacher.mp4' | relative_url }}"></video><figcaption>Samples of Nav2 driving along the <b class="c-free">route</b></figcaption></figure>

The segmentation was reduced from seven classes to three: ground, obstacle and background. Unknown objects are labeled as obstacles by default, since a street contains many more kinds of objects than a warehouse.

One problem had to be solved before recording. The locomotion policy of the robot did not respond to small commands, so the recorded commands would not have matched the real motion. Its response was therefore measured, and the commands were corrected accordingly.

### Training

The world model was first trained for 60 epochs on random driving, and then together with the policy for 100 epochs on teacher driving, using two H200 GPUs.

<figure class="fig">{% include site/charts/xmob-training.svg %}<figcaption>Validation loss in the second stage of training</figcaption></figure>

In the second stage, the driving loss keeps falling, but the world model reaches its best result at epoch 13 and then begins to overfit, because 15,000 frames are not enough for it. The total loss is therefore not a good criterion for choosing a checkpoint.

<div class="tab" tabindex="0" role="region" aria-label="Test results of the final checkpoint"><table>
<thead><tr><th>Final checkpoint, held-out episodes</th><th>Result</th></tr></thead>
<tbody>
<tr><th>Path error</th><td>0.065 m</td></tr>
<tr><th>Speed error</th><td>0.056 m/s</td></tr>
<tr><th>Turn rate error</th><td>0.070 rad/s</td></tr>
<tr><th>Segmentation IoU: ground, background, obstacle</th><td>0.94, 0.94, 0.82</td></tr>
</tbody></table></div>

These errors are small, but the held-out episodes come from the same street, so they do not show how the model would perform on a new one.

### Closed-loop benchmark

In closed loop, the model drove eight fixed routes on the same street, three times each, and reached the goal in 15 of 24 runs. In 7 of the runs, the robot came within 30 cm of an obstacle.

<figure class="fig">{% include site/charts/xmob-bench.svg %}<figcaption>Three runs on each route: <b class="c-free">filled</b> if the goal was reached, <b class="c-obst">ringed</b> if the robot came within 30 cm of an obstacle</figcaption></figure>

The result depends more on the route than on the run, as four of the routes succeeded every time. In the successful runs, the robot stays close to the route and passes the objects next to it.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1200" height="1004" poster="{{ '/assets/site/loops/xmob-success.webp' | relative_url }}" src="{{ '/assets/site/loops/xmob-success.mp4' | relative_url }}"></video><figcaption>Successful run, with predicted <b class="c-free">free space</b> and <b class="c-obst">obstacles</b></figcaption></figure>

In the failed runs, the robot either cut a corner towards a parked car, barely turned when it started facing away from the route, or drove past the goal.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1200" height="1004" poster="{{ '/assets/site/loops/xmob-stall.webp' | relative_url }}" src="{{ '/assets/site/loops/xmob-stall.mp4' | relative_url }}"></video><figcaption>Failed run, the robot <b class="c-hit">collides</b> with the obstacle</figcaption></figure>

This example shows that a correct prediction is not enough. The segmentation marks the car as an obstacle, but the policy still drives into it and gets stuck.

The model was also compared with its teacher on six routes:

<div class="tab" tabindex="0" role="region" aria-label="X-Mobility against its teacher"><table>
<thead><tr><th>Six routes, one run each</th><th>X-Mobility</th><th>Nav2 with MPPI</th></tr></thead>
<tbody>
<tr><th>Sensor for obstacles</th><td>Camera</td><td>LiDAR costmap</td></tr>
<tr><th>Reached the goal</th><td>2 of 6</td><td>5 of 6</td></tr>
<tr><th>Within 30 cm of an obstacle</th><td>1 of 6</td><td>1 of 6</td></tr>
<tr><th>Changes of turning direction</th><td>0.40 per second</td><td>0.70 per second</td></tr>
</tbody></table></div>

The model steers more smoothly than Nav2, but it reaches the goal less often. In the paper the model was better than its teacher in both, although with six times more data and different scenes.

## Limitations

The model has seen only one street, and 15,000 frames of teacher driving are too few to learn reliable obstacle avoidance. The comparison with Nav2 is also small, with one run per route.

Future research would need more streets, more starts that require a large turn, and obstacles placed directly on the route. The checkpoint should also be chosen by its driving in closed loop.

<p class="cite">W. Liu, H. Zhao, C. Li, J. Biswas, B. Okal, P. Goyal, Y. Chang, S. Pouya. <a href="https://arxiv.org/abs/2410.17491">X-Mobility: End-to-End Generalizable Navigation via World Modeling</a>. arXiv:2410.17491, 2024.</p>
