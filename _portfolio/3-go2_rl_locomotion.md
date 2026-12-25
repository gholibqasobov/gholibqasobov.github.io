---
title: "Go2 locomotion by reinforcement learning"
short: "A gait for the Go2"
line: "PPO velocity tracking in Isaac Lab. I designed the observations, rewards and terminations."
ran: [simulation]
platform: "Unitree Go2"
stack: "Isaac Lab, RSL-RL, PPO, Isaac Sim"
group: "Legs"
order: 7
img: "gait"
collection: portfolio
---
The task is velocity tracking: follow commanded linear and angular velocity with a gait that stays stable and wastes little energy. Training used PPO through RSL-RL in vectorized Isaac Lab environments, and the result was validated in Isaac Sim.

My part was the MDP: observation and action spaces, termination conditions, and above all the reward, where tracking accuracy, energy and stability pull against each other.

<figure class="fig"><img src="{{ '/images/pipline_go2_locomotion.png' | relative_url }}" loading="lazy" alt="Training pipeline diagram"><figcaption>The training pipeline.</figcaption></figure>

<figure class="fig"><img src="{{ '/images/training_isaaclab.png' | relative_url }}" loading="lazy" alt="Thousands of Go2 robots training in parallel"><figcaption>Training in parallel environments.</figcaption></figure>

<figure class="fig"><img src="{{ '/images/training_isaaclab_2.png' | relative_url }}" loading="lazy" alt="Closer view of parallel training"><figcaption>The same run, closer.</figcaption></figure>

<figure class="fig"><img src="{{ '/images/deployed_policy_isaacsim.png' | relative_url }}" loading="lazy" alt="The trained policy running in Isaac Sim"><figcaption>The exported policy in Isaac Sim, driven from the keyboard.</figcaption></figure>

{% include site/video.html id="YcYta5fGbXY" title="From Isaac Lab to Isaac Sim" %}
