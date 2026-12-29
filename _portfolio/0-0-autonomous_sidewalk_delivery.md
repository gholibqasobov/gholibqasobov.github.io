---
title: "Urban-Scale Outdoor Navigation"
line: "Sidewalk delivery with a wheeled quadruped, from training in simulation to the first orders on the street."
part: "Learned locomotion, navigation and safety, simulation"
with: "Freedom X, Freedom Lifestyle"
group: "Ongoing Projects"
order: 1
loop: "/assets/site/loops/nav-delivery"
kind: "long"
year: 2026
collection: portfolio
---
At Freedom X, the research and development team of Freedom Lifestyle, we are building a robot that brings orders to the door. In November 2026 it went out with its first deliveries.

The last part of a delivery is short, but it is also the least organized. A sidewalk has no lanes, and the robot shares it with pedestrians, cyclists and parked cars. On the way there are curbs, ramps and stairs, which is why we chose a robot that has both legs and wheels. It rolls on flat pavement and steps where the pavement ends.

<figure class="fig"><img src="{{ '/assets/site/loops/robot-both.webp' | relative_url }}" width="1280" height="800" loading="lazy" alt="One picture split by a diagonal line: on the left the real delivery robot with a green box and a smiling face, on the right the same robot in simulation"><figcaption>The delivery robot on a real floor and in simulation</figcaption></figure>

## Learning to move

Everything the robot does on the street was first practiced in simulation, where thousands of copies of it train at the same time and a fall costs nothing. The training goes step by step, and each step builds on the previous one. The robot first learns to keep its balance and follow a speed command, then to do the same on rough ground and stairs. After that it learns to reach a goal, at first in an empty world and later among obstacles.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1280" height="836" poster="{{ '/assets/site/loops/nav-training.webp' | relative_url }}" src="{{ '/assets/site/loops/nav-training.mp4' | relative_url }}"></video><figcaption>Six stages of training, from the first steps to a city street</figcaption></figure>

## Staying safe

On the street, the robot builds a map of the ground around it from LiDAR. The map shows where a curb or a step begins, while a ring of distances around the body shows how close the nearest obstacle is.

<figure class="fig"><img src="{{ '/images/delivery/perception_elevation_rays.jpg' | relative_url }}" width="1600" height="932" loading="lazy" alt="Colored height map of the surroundings with the robot in the middle and a ring of distance measurements around it"><figcaption>Height map of the surroundings and the ring of distances around the robot</figcaption></figure>

A separate safety layer watches these distances. As long as the way is free, it does not change anything, but when an obstacle comes too close, it corrects the command before it reaches the legs. In simulation with static obstacles, this layer reduced collisions by 93%.

The first tests on the real robot showed a problem that was not visible in simulation:

{% include site/recording.html %}

The policies were tested outdoors, on paving, grass and curbs, and indoors, among people and furniture.

<figure class="fig"><div class="fig-row three"><video data-view muted loop playsinline controls preload="none" width="480" height="720" poster="{{ '/assets/site/posters/real_outdoor_safety_shield.webp' | relative_url }}" src="{{ '/videos/delivery/real_outdoor_safety_shield.mp4' | relative_url }}"></video><video data-view muted loop playsinline controls preload="none" width="480" height="720" poster="{{ '/assets/site/posters/real_indoor_navigation.webp' | relative_url }}" src="{{ '/videos/delivery/real_indoor_navigation.mp4' | relative_url }}"></video><video data-view muted loop playsinline controls preload="none" width="480" height="720" poster="{{ '/assets/site/loops/nav-rviz.webp' | relative_url }}" src="{{ '/assets/site/loops/nav-rviz.mp4' | relative_url }}"></video></div><figcaption>Tests of the trained policies on the real robot</figcaption></figure>

These components now support the robots in deliveries.

## Building the city

A street changes every day, and a policy has to be tested on many of them before it meets a real one. We started with the ready-made worlds of [UrbanVerse](https://arxiv.org/abs/2510.15018), which cover different countries, buildings and street furniture.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1024" height="576" poster="{{ '/assets/site/posters/urban_sim_navigation.webp' | relative_url }}" src="{{ '/videos/delivery/urban_sim_navigation.mp4' | relative_url }}"></video><figcaption>Navigation in UrbanVerse worlds along the <b class="c-agent">planned path</b></figcaption></figure>

Ready-made worlds are limited to the places somebody has already built. That is why we also develop our own city generator. It takes a real district from OpenStreetMap, or only a short description, and builds roads, sidewalks, crossings, houses and parked cars, together with moving traffic and pedestrians.

<figure class="fig"><div class="fig-row"><img src="{{ '/images/delivery/scene_japan_overview.jpg' | relative_url }}" width="1600" height="866" loading="lazy" alt="Simulated Japanese city block from above"><img src="{{ '/images/delivery/scene_korea_overview.jpg' | relative_url }}" width="1600" height="866" loading="lazy" alt="Simulated Korean city block from above"></div><div class="fig-row"><img src="{{ '/assets/site/loops/nav-district-above.webp' | relative_url }}" width="960" height="540" loading="lazy" alt="Generated district with parks and apartment houses from above"><img src="{{ '/assets/site/loops/nav-district-street.webp' | relative_url }}" width="960" height="540" loading="lazy" alt="Sidewalk in the generated district with a pedestrian and parked cars"></div><figcaption>Simulated cities for training and testing</figcaption></figure>

Since the generator knows what every object is, each camera image comes with its depth, segmentation and surface directions. For real recordings, the same labels would have to be made by hand or estimated.

<figure class="fig"><img src="{{ '/assets/site/loops/nav-modalities.webp' | relative_url }}" width="1606" height="906" loading="lazy" alt="Four views of one generated street: camera image, depth, colored object classes and surface normals"><figcaption>Camera image, depth, segmentation and surface normals in a generated district</figcaption></figure>

The next step was to bring the streets where the robot really drives into simulation. The robot passes through a block once, and its LiDAR measurements correct the outlines from the map. The result is a digital twin, in which cars and trees stand where the robot saw them.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1280" height="720" poster="{{ '/assets/site/loops/nav-twin.webp' | relative_url }}" src="{{ '/assets/site/loops/nav-twin.mp4' | relative_url }}"></video><figcaption>A city block as LiDAR points, corrected buildings and a finished digital twin</figcaption></figure>

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="960" height="540" poster="{{ '/assets/site/loops/nav-people.webp' | relative_url }}" src="{{ '/assets/site/loops/nav-people.mp4' | relative_url }}"></video><figcaption>Pedestrians on a sidewalk of the digital twin. Map data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>, 3D models by <a href="{{ '/assets/site/nav-credits.txt' | relative_url }}">these authors</a></figcaption></figure>

## What comes <em>next</em>

The robot can now follow a route and avoid what is in front of it, but it does not understand what it sees. For the current system, a person who waits to cross and a lamp post are both obstacles. To choose the right behavior, the robot has to recognize the situation and reason about what may happen next. The next steps are therefore data from real streets, realistic scenes for testing, and a model that can reason.

### Collecting and augmenting data

This kind of understanding has to be learned from real streets, so we started collecting data from the rides of the robot. All recordings are anonymized before they are used.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1200" height="946" poster="{{ '/assets/site/loops/rides.webp' | relative_url }}" src="{{ '/assets/site/loops/rides.mp4' | relative_url }}"></video><figcaption>Samples of the recorded rides</figcaption></figure>

These rides were recorded in dry weather and daylight. To cover other conditions, the recordings are augmented with a world foundation model, which changes the weather and the light but keeps the street and the motion of the robot.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1280" height="600" poster="{{ '/assets/site/posters/wfm_transfer_conditions.webp' | relative_url }}" src="{{ '/videos/delivery/wfm_transfer_conditions.mp4' | relative_url }}"></video><figcaption>One recorded ride at the top left, and the same ride in snow, rain and darkness</figcaption></figure>

The most important moments are also the rarest, and they cannot be staged safely. For this purpose, the model receives the first frames of a real ride and generates a different continuation.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1280" height="360" poster="{{ '/assets/site/posters/wfm_predict_courier.webp' | relative_url }}" src="{{ '/videos/delivery/wfm_predict_courier.mp4' | relative_url }}"></video><video data-view muted loop playsinline controls preload="none" width="1280" height="360" poster="{{ '/assets/site/posters/wfm_predict_cardoor.webp' | relative_url }}" src="{{ '/videos/delivery/wfm_predict_cardoor.mp4' | relative_url }}"></video><video data-view muted loop playsinline controls preload="none" width="1280" height="360" poster="{{ '/assets/site/posters/wfm_predict_cyclist.webp' | relative_url }}" src="{{ '/videos/delivery/wfm_predict_cyclist.mp4' | relative_url }}"></video><figcaption>Recorded rides on the left, generated events on the right: a courier, a car door and a cyclist</figcaption></figure>

Not every generated video is usable, because objects sometimes move without a reason or change their shape. A reasoning model is therefore used to sort them, and in our test we also rejected or flagged every video that it rejected.

<figure class="fig"><div class="fig-row"><video data-view muted loop playsinline controls preload="none" width="800" height="570" poster="{{ '/assets/site/loops/nav-qc-accepted-courier.webp' | relative_url }}" src="{{ '/assets/site/loops/nav-qc-accepted-courier.mp4' | relative_url }}"></video><video data-view muted loop playsinline controls preload="none" width="800" height="570" poster="{{ '/assets/site/loops/nav-qc-rejected.webp' | relative_url }}" src="{{ '/assets/site/loops/nav-qc-rejected.mp4' | relative_url }}"></video></div><figcaption>An accepted video of a courier, and a rejected one where a scooter moves by itself</figcaption></figure>

### Testing on reconstructed streets

Our simulated cities have realistic geometry and physics, but their images still look different from what the robot sees outside. A model that learns from camera images can therefore work well in simulation and fail on a delivery.

Neural reconstruction provides the missing part. It turns a recorded ride into a photorealistic 3D scene, in which the camera can move freely. These views can be laid over our current simulations, so that the simulator still computes the motion and the contacts, while the camera of the robot sees a real street.

The same simulation can then be repeated with different views, such as winter, autumn or rain. In this way, a policy can be tested in many conditions and environments that are close to reality, without waiting for the weather to change.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1280" height="720" poster="{{ '/assets/site/loops/nav-nurec.webp' | relative_url }}" src="{{ '/assets/site/loops/nav-nurec.mp4' | relative_url }}"></video><figcaption>Free camera motion through a street reconstructed from one video</figcaption></figure>

The first streets are already reconstructed, and the robot can be driven through one of them manually. Before a policy is tested there, the quality has to improve, since the parts that the camera hardly saw are still blurred, like the buildings in the background.

### Reasoning-based navigation

The remaining part is the model itself. To find out how much a general reasoning model already understands about sidewalks, we asked it to act as the navigator of the robot on our recordings. The text above each video is quoted from its answer.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1280" height="912" poster="{{ '/assets/site/loops/nav-next-action.webp' | relative_url }}" src="{{ '/assets/site/loops/nav-next-action.mp4' | relative_url }}"></video><figcaption>Choice of the next action when two pedestrians come closer</figcaption></figure>

<figure class="fig"><div class="fig-row"><video data-view muted loop playsinline controls preload="none" width="800" height="570" poster="{{ '/assets/site/loops/nav-narrow-sidewalk.webp' | relative_url }}" src="{{ '/assets/site/loops/nav-narrow-sidewalk.mp4' | relative_url }}"></video><video data-view muted loop playsinline controls preload="none" width="800" height="570" poster="{{ '/assets/site/loops/nav-hazard.webp' | relative_url }}" src="{{ '/assets/site/loops/nav-hazard.mp4' | relative_url }}"></video></div><figcaption>Passing a parked car on a narrow sidewalk, and a search for hazards near an entrance</figcaption></figure>

It can also point to the objects it is talking about, including the door where the robot should wait.

<figure class="fig"><img src="{{ '/assets/site/loops/nav-grounding.webp' | relative_url }}" width="1200" height="1016" loading="lazy" alt="Three robot camera images with boxes drawn by the model: two entrance doors with the left one selected, pedestrians on a path, and parked vans"><figcaption>The <b class="c-agent">door</b> chosen by the model, <b class="c-obst">pedestrians</b> and <b class="c-free">vehicles</b></figcaption></figure>

## Our <em>experiment</em> with <em>Alpamayo</em> Robotics

As a first step toward reasoning-based navigation, we fine-tuned [Alpamayo](https://huggingface.co/nvidia/Alpamayo2-Edge-Robotics), an open vision-language-action model from NVIDIA, to drive on sidewalks. The model in the previous examples only describes the street, while Alpamayo also predicts the path of the robot from its camera images. The training data consists of 300 drives in our generated cities, and the model was then tested in districts it had not seen.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1286" height="860" poster="{{ '/assets/site/loops/nav-alpamayo.webp' | relative_url }}" src="{{ '/assets/site/loops/nav-alpamayo.mp4' | relative_url }}"></video><figcaption>The same <b class="c-free">route</b> and the <b class="c-obst">driven path</b> before and after fine-tuning</figcaption></figure>

After fine-tuning, the predicted path was much closer to the correct one, with an error of 0.56 m after four seconds instead of 3.2 m. In 18 closed-loop drives, the time spent on the road decreased from 48 to 26 seconds in total. However, the model did not reach the goal more often, with 11 of 18 drives compared to 12 before, and all seven failed drives ended at a static obstacle. So far it has been tested only in simulation, and only its driving was trained, not its reasoning.

## Limitations

The general reasoning model is weakest when it has to judge the robot itself. In one ride it reported that the robot stayed on the sidewalk, although it was driving on the road. In another one it gave a good mark to a pass that was too close to a pedestrian.

<figure class="fig"><div class="fig-row"><video data-view muted loop playsinline controls preload="none" width="800" height="570" poster="{{ '/assets/site/loops/nav-limit-route.webp' | relative_url }}" src="{{ '/assets/site/loops/nav-limit-route.mp4' | relative_url }}"></video><video data-view muted loop playsinline controls preload="none" width="800" height="570" poster="{{ '/assets/site/loops/nav-limit-close-pass.webp' | relative_url }}" src="{{ '/assets/site/loops/nav-limit-close-pass.mp4' | relative_url }}"></video></div><figcaption>Wrong judgment of the surface, and of the distance to a pedestrian</figcaption></figure>

The simulation has its own limits. The delivery robot does not drive in the digital twin yet, and reconstructed streets are still without moving people.

Future research will continue in two directions. The first one is to collect more rides and train a reasoning policy on them, with the safety layer always between its decisions and the legs. The second one is to learn a world model of the JEPA family from the same recordings, so that the robot can also predict how a situation will develop.
