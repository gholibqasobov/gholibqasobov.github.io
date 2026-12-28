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
<h1>A robot should see it coming.</h1>
<p>We plan by trying an action in our heads before we take it. Robots should be able to do the same, with a <b>world model</b> of their own. To understand the world is to know what to expect, and I am working on that idea.</p>
<p class="acts">{% include site/cvbutton.html %}<a class="more" href="{{ '/portfolio/' | relative_url }}">Projects</a></p>
</div>
<div class="slot" data-swarm-slot></div>
</section>
<section data-mode="think">
<div class="say">
<h2>Knowing what comes next</h2>
<p>You get up at night and leave the light off. You still reach the door, because you remember the room and you know how far each step takes you. Your brain is using a world model: a model that predicts what comes next from what you have seen and what you do. I am learning to build such models for robots.</p>
</div>
</section>
<section data-mode="wave">
<div class="say">
<h2>Learning inside a dream</h2>
<p><a href="https://arxiv.org/abs/2301.04104">DreamerV3</a> learns how Pong works from the games it has already played. What it learns becomes a world model, and the agent trains by playing imagined games inside that model.</p>
<figure><div class="loop"><video data-loop muted loop playsinline preload="none" width="1360" height="496" poster="{{ '/assets/site/loops/stages.webp' | relative_url }}" src="{{ '/assets/site/loops/stages.mp4' | relative_url }}" aria-label="Four Pong games side by side, played by the agent after 100 thousand, 500 thousand, 1 million and 2 million frames."></video></div><figcaption>The <b class="c-agent">agent</b> at four points in training</figcaption></figure>
<p>To see how good the imagined game is, I turn off the light. The model sees two seconds of a real game, then the picture is gone. It knows how the agent moves the paddle and has to imagine the rest: the ball, the bounces, the opponent.</p>
<figure><div class="loop"><video data-loop muted loop playsinline preload="none" width="1224" height="740" poster="{{ '/assets/site/loops/dream.webp' | relative_url }}" src="{{ '/assets/site/loops/dream.mp4' | relative_url }}" aria-label="Two Pong screens side by side. Left, the real game. Right, the world model, which watches for two seconds and then imagines the next three."></video></div><figcaption>World model prediction of the ball state</figcaption></figure>
<p>At first it is hard to tell the two games apart. But after about three seconds the imagined ball usually goes its own way, like someone in the dark who has lost count of the steps. <a href="{{ '/portfolio/dreamer_pong/' | relative_url }}">See how long it stays correct <span aria-hidden="true">→</span></a></p>
</div>
</section>
<section data-mode="walk">
<div class="say">
<h2>Navigation with a world model</h2>
<p>In Pong the camera never moves. On a street, every move of the robot changes the whole picture. <a href="https://arxiv.org/abs/2410.17491">X-Mobility</a> learns how a command changes the view, and a policy uses that to follow a route. Originally, X-Mobility was trained indoors, in simulated warehouses. For this project it was retrained for outdoor navigation, on a new dataset collected in a simulated city street.</p>
<figure><div class="loop"><video data-loop muted loop playsinline preload="none" width="1200" height="1004" poster="{{ '/assets/site/loops/xmob-main.webp' | relative_url }}" src="{{ '/assets/site/loops/xmob-main.mp4' | relative_url }}" aria-label="Three synchronized views of one simulated drive: the robot camera with the route drawn on the ground, the segmentation the model predicts, and a map with the route and the driven path."></video></div><figcaption>Predicted <b class="c-free">free space</b> and <b class="c-obst">obstacles</b></figcaption></figure>
<p>It reached the goal in 15 of 24 runs, and seeing an obstacle was not always enough to avoid it. <a href="{{ '/portfolio/x_mobility/' | relative_url }}">Where it fails <span aria-hidden="true">→</span></a></p>
</div>
</section>
<section data-mode="think">
<div class="say">
<h2>The next step: JEPA</h2>
<p>Dreamer learns by redrawing every pixel of the next image. That is fine for Pong, but on a street many of those pixels are leaves and shadows, which are difficult to predict and not important for navigation. <span style="white-space:nowrap">X-Mobility</span> predicts a segmentation instead, so every training image needs labels. These labels are easy to obtain in simulation, while real recordings have to be processed and annotated first.</p>
<p><a href="https://arxiv.org/abs/2506.09985">JEPA</a> (Joint-Embedding Predictive Architecture) learns to predict in latent space: from the representation of what the camera sees now, it predicts the representation of what comes next. It can be trained on plain video, without labels. The promise is that it keeps what matters for the prediction, such as the path of a moving car, and leaves out unpredictable and unimportant details, such as leaves moving in the wind. Whether this holds for a robot on a busy street is still an open question.</p>
<p>The goal of the project is outdoor navigation at urban scale. For this purpose, data collection from real rides has already started.</p>
<figure><div class="loop"><video data-loop muted loop playsinline preload="none" width="1200" height="946" poster="{{ '/assets/site/loops/rides.webp' | relative_url }}" src="{{ '/assets/site/loops/rides.mp4' | relative_url }}" aria-label="Three rides recorded by the robot camera: a sidewalk along a fence, a narrow path past parked cars, and a yard with parked delivery vans."></video></div><figcaption>Samples of the recorded rides</figcaption></figure>
<p>Although the data is gathered in real scenarios, many rare events are dangerous or difficult to record. That is why world foundation models such as Cosmos are used to generate additional synthetic data.</p>
<figure><div class="loop"><video data-loop muted loop playsinline preload="none" width="1200" height="500" poster="{{ '/assets/site/loops/synthetic.webp' | relative_url }}" src="{{ '/assets/site/loops/synthetic.mp4' | relative_url }}" aria-label="Pairs of videos, recorded on the left and generated on the right: a street covered in fresh snow, a car door that opens in front of the robot, and a courier who steps out from behind a van."></video></div><figcaption>Examples of synthetically generated scenarios</figcaption></figure>
<p><a href="{{ '/portfolio/0-0-autonomous_sidewalk_delivery/' | relative_url }}">See the outdoor navigation project <span aria-hidden="true">→</span></a></p>
<p class="acts"><a class="more" href="{{ '/portfolio/' | relative_url }}">See the projects</a></p>
</div>
</section>
</div>
