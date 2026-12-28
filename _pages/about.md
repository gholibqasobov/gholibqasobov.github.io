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
<section data-mode="walk">
<div class="say">
<h2>Driving with a world model</h2>
<p>One camera, no LiDAR. The model learns how the street changes with each command, and the policy steers from that learned state. I collected the data, trained it in two stages and let it drive in closed loop.</p>
<figure><div class="loop"><video data-loop muted loop playsinline preload="none" width="1200" height="1004" poster="{{ '/assets/site/loops/xmob-main.webp' | relative_url }}" src="{{ '/assets/site/loops/xmob-main.mp4' | relative_url }}" aria-label="Three synchronized views of one simulated drive: the robot camera with the route drawn on the ground, the segmentation the model predicts, and a map with the route and the driven path."></video></div><figcaption>A 22 m drive in Isaac Sim, 3× speed. Blue ground is free, orange is an obstacle.</figcaption></figure>
<p>It reached the goal in 15 of 24 runs. <a href="{{ '/portfolio/x_mobility/' | relative_url }}">How the other nine failed</a></p>
</div>
</section>
<section data-mode="wave">
<div class="say">
<h2>Learning inside a dream</h2>
<p>This DreamerV3 agent chooses its actions by practicing in games that its world model makes up. The same model can carry on a real game with its eyes closed.</p>
<figure><div class="loop"><video data-loop muted loop playsinline preload="none" width="1224" height="740" poster="{{ '/assets/site/loops/dream.webp' | relative_url }}" src="{{ '/assets/site/loops/dream.mp4' | relative_url }}" aria-label="Two Pong screens side by side. Left, the real game. Right, the world model, which watches for two seconds and then imagines the next three."></video></div><figcaption>Two seconds of watching, then three of imagining. The ring marks where the ball really is.</figcaption></figure>
<figure><div class="loop"><video data-loop muted loop playsinline preload="none" width="1360" height="496" poster="{{ '/assets/site/loops/stages.webp' | relative_url }}" src="{{ '/assets/site/loops/stages.mp4' | relative_url }}" aria-label="Four Pong games side by side, played by the agent after 100 thousand, 500 thousand, 1 million and 2 million frames."></video></div><figcaption>The agent, in green, at four points in training.</figcaption></figure>
<p>For about two seconds the two games agree. <a href="{{ '/portfolio/dreamer_pong/' | relative_url }}">After three they drift apart.</a></p>
</div>
</section>
<section data-mode="think">
<div class="say">
<h2>Where prediction fails</h2>
<p>Geometry tells a robot where it can go. It does not say that a courier may be about to step out from behind the van. Such moments are too rare to wait for and too dangerous to stage, so we generate them from our own recordings.</p>
<figure><div class="loop"><video data-loop muted loop playsinline preload="none" width="1280" height="360" poster="{{ '/assets/site/loops/courier.webp' | relative_url }}" src="{{ '/videos/delivery/wfm_predict_courier.mp4' | relative_url }}" aria-label="Two clips side by side. Left, a real recording of an empty yard. Right, a generated version in which a courier steps out from behind a van."></video></div><figcaption>Left, what the robot recorded. Right, a generated future from the same first five frames.</figcaption></figure>
<p>The model that imagines them is a poor judge of the robot itself. Shown a drive along the roadway, it wrote that “the route seems to stay on the sidewalk” and scored it five out of five. <a href="{{ '/portfolio/0-0-autonomous_sidewalk_delivery/#45-limitations' | relative_url }}">Where the model fails</a></p>
<p>Dreamer rebuilds the image and X-Mobility rebuilds the segmentation. A JEPA predicts the representation itself and rebuilds nothing. That is what I am studying next.</p>
<p class="acts"><a class="more" href="{{ '/portfolio/' | relative_url }}">See the projects</a></p>
</div>
</section>
</div>
