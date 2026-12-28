---
permalink: /
title: "Gholibjon Qasobov"
layout: home
home: true
kind: home
line: "Robotics and physical AI engineer. Learned locomotion, navigation and safety, from simulation to hardware."
redirect_from:
  - /about/
  - /about.html
---
<div class="stage" data-stage>
<canvas data-swarm="{{ '/assets/site/swarm/' | relative_url }}" data-shift="0.46" role="img" aria-label="A Unitree G1 humanoid built from thousands of small modules. It reaches for the pointer, walks, waves and thinks as the page moves on."></canvas>
<section class="hero" data-mode="follow">
<div class="say">
<p class="role">Robotics and physical AI engineer</p>
<h1>Learned control for robots that work around people.</h1>
<p>I train policies for locomotion, navigation and safety in simulation, then get them to hold on hardware. Now I am working on the layer above: a policy that reasons about what it sees before it moves.</p>
<p class="acts">{% include site/cvbutton.html %}<a class="more" href="{{ '/portfolio/' | relative_url }}">Projects</a></p>
</div>
<div class="slot" data-swarm-slot></div>
<p class="hint"><span>It reaches for your pointer. Click to break it apart.</span><button type="button" data-swarm-run>Pause</button></p>
</section>
<section data-mode="walk">
<div class="say">
<h2>Moving</h2>
<p>Walking, navigation and safety are three policies stacked on each other. Each was trained with PPO in simulation, with 4,096 to 8,192 robots in parallel, then frozen and used as the action space of the next. The stack runs onboard a wheeled quadruped, outdoors.</p>
<figure><img src="{{ '/assets/site/img/rays.webp' | relative_url }}" width="1400" height="816" loading="lazy" alt="Colored elevation map around a robot, with a ring of rays marking the nearest obstacles."><figcaption>Computed onboard: the elevation map, and the ring of 180 bearings the safety layer sees.</figcaption></figure>
<p>It did not transfer for free. The safety network was stable in simulation and shook on the robot. <a href="{{ '/portfolio/0-0-autonomous_sidewalk_delivery/#recording' | relative_url }}">These are 203 seconds of it shaking.</a></p>
<p>The humanoid here walks with the G1 policy from <a href="{{ '/portfolio/0-a-isaaclegs/' | relative_url }}">IsaacLegs</a>, an open-source controller that runs any policy exported from Isaac Lab. <a href="{{ '/portfolio/0-g1_autonomous_navigation/' | relative_url }}">Navigating on a real G1</a> is harder: the base sways with every step, so the sensor is never quite where the planner thinks it is.</p>
</div>
</section>
<section data-mode="wave">
<div class="say">
<h2>Talking</h2>
<p>A language model and a navigation stack each work well alone. The difficult part is the seam: hearing in what a visitor says whether to answer or to start walking. <a href="{{ '/portfolio/0-g1_robot_guide/' | relative_url }}">The G1 guide</a> does both, and the people who run it never touch ROS.</p>
<figure><img src="{{ '/assets/site/img/teleop.webp' | relative_url }}" width="1500" height="839" loading="lazy" alt="A person raising an arm in a lab while a humanoid robot beside them raises its own."><figcaption><a href="{{ '/portfolio/1-g1_arm_retargetting/' | relative_url }}">Arm teleoperation</a> from one camera, on the same robot.</figcaption></figure>
</div>
</section>
<section data-mode="think">
<div class="say">
<h2>Reasoning</h2>
<p>Geometry tells a robot where it can go. It does not say that a courier may be about to step out from behind the van. Such moments are too rare to wait for and too dangerous to stage, so we generate them from our own recordings.</p>
<figure><div class="loop"><video data-loop muted loop playsinline preload="none" width="1280" height="360" poster="{{ '/assets/site/loops/courier.webp' | relative_url }}" src="{{ '/videos/delivery/wfm_predict_courier.mp4' | relative_url }}" aria-label="Two clips side by side. Left, a real recording of an empty yard. Right, a generated version in which a courier steps out from behind a van."></video></div><figcaption>Left, what the robot recorded. Right, a generated future from the same first five frames.</figcaption></figure>
<p>The model that imagines them is a poor judge of the robot itself. Shown a drive along the roadway, it wrote that “the route seems to stay on the sidewalk” and scored it five out of five. <a href="{{ '/portfolio/0-0-autonomous_sidewalk_delivery/#45-limitations' | relative_url }}">Where the model fails</a></p>
<p>What I am after is a single policy that looks at a sidewalk, can say what matters in it, and moves accordingly. The safety layer stays underneath. I expect the model to be wrong about something.</p>
<p class="acts"><a class="more" href="{{ '/portfolio/' | relative_url }}">See the projects</a></p>
</div>
</section>
</div>
