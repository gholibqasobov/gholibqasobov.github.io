---
permalink: /
title: "Gholibjon Qasobov"
layout: home
home: true
kind: home
redirect_from:
  - /about/
  - /about.html
---
<section class="open" markdown="1">

# I work on what the simulator got wrong.

The recording that runs down this page is 203 seconds of a real robot. In red, the sideways velocity its safety network asked for. In blue, what we let through. The same network had been stable in simulation.

</section>
<section markdown="1">

## Noise it had never seen

Close to an obstacle, the network's corrections oscillated. The cause was sensor noise that the simulator did not reproduce.

Filtering the whole command would have put lag on the operator's input as well, so we filtered only the correction: second order, critically damped, 1.5 Hz forward and 1 Hz sideways and in yaw. The cutoffs came from replaying logs like this one.

<p class="ref"><a href="{{ '/portfolio/0-0-autonomous_sidewalk_delivery/#22-perception-and-the-learned-safety-shield' | relative_url }}">The safety layer</a></p>

</section>
<section markdown="1">

## Rays that were too clean

That network learned from ideal rays: 180 bearings, out to 3 m. No LiDAR returns those, so on the robot a second network turns the raw point cloud into the rays the first one expects.

In closed-loop simulation with static clutter, the safety network cuts collisions by 93%. That is the simulator's number too.

</section>
<section class="has-fig">
<div markdown="1">

## Five out of five, on the wrong side of the curb

We asked a video foundation model to review the robot's own footage. "The route seems to stay on the sidewalk, avoiding the roadway," it wrote, and scored the drive 5 out of 5. The robot was on the asphalt.

Judging generated video, the same model did better: every clip it rejected, we had rejected or flagged by hand. It noticed when a scene was wrong and missed it when the robot was.

<p class="ref"><a href="{{ '/portfolio/0-0-autonomous_sidewalk_delivery/#45-limitations' | relative_url }}">Where the model fails</a></p>

</div>
<figure><img class="print" src="{{ '/assets/site/img/roadway.webp' | relative_url }}" width="800" height="449" loading="lazy" alt="Front camera view of an asphalt road with a zebra crossing between apartment blocks"><figcaption>The footage it scored.</figcaption></figure>
</section>
<section class="has-fig">
<div markdown="1">

## A ball that should have settled

I had met this before, without a neural network in sight. Our gains for a ball on a beam came from a linearized model in which the ball comes to rest. On the bench it never did. Ultrasonic noise, servo overshoot and the dynamics we had linearized away kept it in a bounded oscillation.

<p class="ref"><a href="{{ '/portfolio/94-pid_control_system/' | relative_url }}">Ball and beam</a></p>

</div>
<figure><img class="print" src="{{ '/assets/site/img/beam.webp' | relative_url }}" width="800" height="385" loading="lazy" alt="A ball on a servo-driven beam, with a phone showing the setpoint"><figcaption>ESP32, one servo, ultrasonic ranging.</figcaption></figure>
</section>
<section class="has-fig">
<div markdown="1">

## A base that sways

Nav2 plans for a base that stays level. A walking humanoid does not, and its LiDAR sways with it. Mapping, localization and obstacle avoidance all had to survive that, and most of the work was integration and tuning on the physical robot.

<p class="ref"><a href="{{ '/portfolio/0-g1_autonomous_navigation/' | relative_url }}">Navigation on the Unitree G1</a></p>

</div>
<figure><img class="print" src="{{ '/assets/site/img/g1map.webp' | relative_url }}" width="800" height="560" loading="lazy" alt="Occupancy grid of a corridor with a planned path"><figcaption>Map and path from the walking robot.</figcaption></figure>
</section>
<section markdown="1">

## Where the model should win

In a cell shared by a person and an arm, I would rather trust the model. A digital twin computes everything the arm can reach, one overhead RGB camera finds the person, and stepping into the reachable zone stops the robot. No dedicated safety sensors.

<p class="ref"><a href="{{ '/publication/2026-08-01-vision-based-safety-hrc-digital-twin' | relative_url }}">J. Mech. Sci. Technol. 40, 5605–5612 (2026)</a></p>

</section>
<section markdown="1">

## What I am after

Geometry tells a robot where it can go. It does not tell it which pedestrian is about to step aside. I am working toward a policy that can make that call and say why, trained and tested in closed loop on reconstructions of streets the robot has recorded.

The safety layer stays underneath it. I expect the model to be wrong about something.

</section>
<section class="end">
<p class="next"><a href="{{ '/portfolio/' | relative_url }}">Eighteen projects</a>, <a href="{{ '/publications/' | relative_url }}">two papers and two under review</a>, <a href="{{ '/cv/' | relative_url }}">one CV</a>.</p>
{% include site/contact.html %}
<button class="rewind" type="button" data-rewind>Rewind the recording</button>
</section>
