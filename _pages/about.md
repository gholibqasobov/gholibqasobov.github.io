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
<div class="book">
<figure class="plate"><img src="{{ '/assets/site/plates/thought-1400.webp' | relative_url }}" srcset="{{ '/assets/site/plates/thought-800.webp' | relative_url }} 800w, {{ '/assets/site/plates/thought-1400.webp' | relative_url }} 1400w" sizes="(max-width: 860px) 100vw, 45vw" width="1400" height="2016" fetchpriority="high" alt="A 1907 color plate. Dorothy winds a key under the arm of Tik-Tok, a round copper man with a moustache, while a yellow hen stands on his hat."></figure>
<div class="leaf">
{% include site/header.html %}
<div class="open">
<h1>Robots still run on three separate springs.</h1>
<p>Tik-Tok, the copper man of <i>Ozma of Oz</i> (1907), had one spring for thought, one for speech and one for action. Each had its own key, and each ran down on its own.</p>
<p>A robot today is assembled in much the same way. I build the part that acts: policies for walking, navigating and staying out of collisions. Now I am working on connecting it to the other two.</p>
{% include site/cvbutton.html %}
</div>
</div>
</div>

<section class="spring">
<header class="band sun">
<svg class="coil" data-coil="0.96" viewBox="0 0 200 200" aria-hidden="true"></svg>
<div><h2>Action</h2><p>Wound tight. Runs on hardware, outdoors.</p></div>
<img src="{{ '/assets/site/plates/action.webp' | relative_url }}" width="1400" height="944" loading="lazy" alt="Tik-Tok striding over rocky ground, holding Dorothy by the hand.">
</header>
<div class="spread">
<div class="plates">
<figure><img src="{{ '/assets/site/img/teleop.webp' | relative_url }}" width="1500" height="839" loading="lazy" alt="A person raising an arm in a lab while a humanoid robot beside them raises its own."><figcaption>A Unitree G1 following a person’s arms through one camera.</figcaption></figure>
<figure><img src="{{ '/assets/site/img/rays.webp' | relative_url }}" width="1400" height="816" loading="lazy" alt="Colored elevation map around a robot, with a ring of rays marking the nearest obstacles."><figcaption>Computed onboard: elevation map, and the ring of 180 bearings the safety layer sees.</figcaption></figure>
</div>
<div class="text">
<p>Walking, navigation and safety are three policies stacked on each other. Each was trained with PPO in simulation, with 4,096 to 8,192 robots in parallel, then frozen and used as the action space of the next. The stack runs onboard a wheeled quadruped.</p>
<p>It did not transfer for free. The safety network was stable in simulation and shook on the robot. <a href="{{ '/portfolio/0-0-autonomous_sidewalk_delivery/#recording' | relative_url }}">These are 203 seconds of it shaking.</a></p>
<p>On a humanoid the trouble is different. The base sways with every step, so the sensor is never quite where the planner thinks it is. <a href="{{ '/portfolio/0-g1_autonomous_navigation/' | relative_url }}">Navigation on the G1</a> was mostly a matter of living with that.</p>
<p>The step from training to a realistic twin kept being rewritten for every robot. <a href="{{ '/portfolio/0-a-isaaclegs/' | relative_url }}">IsaacLegs</a> does it once, and it is open source.</p>
</div>
</div>
</section>

<section class="spring">
<header class="band rose">
<svg class="coil" data-coil="0.5" viewBox="0 0 200 200" aria-hidden="true"></svg>
<div><h2>Speech</h2><p>Half wound. Works indoors, one job at a time.</p></div>
<img src="{{ '/assets/site/plates/speech.webp' | relative_url }}" width="1400" height="1047" loading="lazy" alt="Tik-Tok sitting under a tree, explaining something to Dorothy with his hands.">
</header>
<div class="spread">
<div class="plates">
<figure class="tall"><img src="{{ '/assets/site/img/guide.webp' | relative_url }}" loading="lazy" width="522" height="600" alt="A Unitree G1 humanoid raising its hand in greeting."><figcaption>The Unitree G1 behind the guide.</figcaption></figure>
</div>
<div class="text">
<p>A language model and a navigation stack each work well alone. The difficult part is the seam: hearing in what a visitor says whether to answer or to start walking. <a href="{{ '/portfolio/0-g1_robot_guide/' | relative_url }}">The G1 guide</a> does both.</p>
<p>Questions go to a retrieval pipeline over the organization’s own documents. A request for a place becomes a navigation goal, and the robot picks the conversation up again on arrival. The people who run it add maps and documents in a browser and never touch ROS.</p>
<p>A smaller experiment takes <a href="{{ '/portfolio/9-go2_voice_control/' | relative_url }}">spoken commands in Kazakh</a>, with the language model running offline.</p>
</div>
</div>
</section>

<section class="spring">
<header class="band sky">
<svg class="coil" data-coil="0.12" viewBox="0 0 200 200" aria-hidden="true"></svg>
<div><h2>Thought</h2><p>Barely wound. This is what I work on now.</p></div>
<img src="{{ '/assets/site/plates/bow.webp' | relative_url }}" width="1400" height="702" loading="lazy" alt="Dorothy, a finger to her chin, looks down at Tik-Tok, who kneels with his hat in his hand.">
</header>
<div class="spread">
<div class="plates">
<figure><div class="loop"><video data-loop muted loop playsinline preload="none" width="1280" height="360" poster="{{ '/assets/site/loops/courier.webp' | relative_url }}" src="{{ '/videos/delivery/wfm_predict_courier.mp4' | relative_url }}" aria-label="Two clips side by side. Left, a real recording of an empty yard. Right, a generated version in which a courier steps out from behind a van."></video></div><figcaption>Left, what the robot recorded. Right, a generated future from the same first five frames.</figcaption></figure>
<figure class="half"><img src="{{ '/assets/site/img/roadway.webp' | relative_url }}" width="796" height="446" loading="lazy" alt="The robot’s view down an asphalt road between apartment blocks, with a scooter lying on the left."><figcaption>The drive it scored five out of five for staying on the sidewalk.</figcaption></figure>
</div>
<div class="text">
<p>Geometry tells a robot where it can go. It does not say that a courier may be about to step out from behind the van. Such moments are too rare to wait for and too dangerous to stage, so we generate them from our own recordings.</p>
<p>The model that imagines them is a poor judge of the robot itself. Shown a drive along the roadway, it wrote that “the route seems to stay on the sidewalk” and scored it five out of five. <a href="{{ '/portfolio/0-0-autonomous_sidewalk_delivery/#45-limitations' | relative_url }}">Where the model fails</a></p>
<h3>One key</h3>
<p>What I am after is a single policy that looks at a sidewalk, can say what matters in it, and moves accordingly, trained and tested in closed loop on reconstructions of streets the robot has recorded.</p>
<p>The safety layer stays underneath. I expect the model to be wrong about something.</p>
<p class="go"><a href="{{ '/portfolio/' | relative_url }}">See the projects</a></p>
</div>
</div>
</section>
