---
title: "Alpamayo Robotics: Outdoor Navigation with a Vision-Language-Action Model"
line: "Fine-tuning of an open model from NVIDIA for sidewalk navigation, tested in closed loop in simulation."
group: "Vision-Language-Action Models"
order: 4
loop: "/assets/site/loops/alp-list"
year: 2026
collection: portfolio
---
## The model

At the end of November 2026, NVIDIA released [Alpamayo 2 Edge for Robotics](https://huggingface.co/nvidia/Alpamayo2-Edge-Robotics), an open vision-language-action (VLA) model for robot navigation. Earlier Alpamayo models were made for cars, while this one was also trained on navigation data for robots, both indoors and outdoors.

A VLA model connects three things that are usually separate. It sees the scene through a camera, receives the task in words, and answers with an action. In this case, the input is a short history of camera images together with a goal, for example a point a few metres ahead. The output is a path of eight positions, which the controller of the robot then follows.

With 2.6 billion parameters, the model is small enough to run on a laptop GPU. NVIDIA describes it as a starting point, which should be fine-tuned for a specific robot and task.

## Our <em>experiment</em>

We wanted to find out how this model performs in outdoor navigation, where a robot has to stay on the sidewalk, cross the road at crosswalks and pass pedestrians. For this purpose, we collected data in simulation, fine-tuned the model, and compared it with the released version on the same routes.

### Data collection

The data was recorded in eight generated city districts in Isaac Sim, with moving cars and pedestrians. The robot was driven by an expert, which is a planner with full knowledge of the simulation. It knows the map, the traffic lights and the future motion of every pedestrian, so it can follow the traffic rules reliably.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1036" height="480" aria-label="Top view of a crossing with the path of the expert, next to the camera image of the robot" poster="{{ '/assets/site/loops/alp-expert.webp' | relative_url }}" src="{{ '/assets/site/loops/alp-expert.mp4' | relative_url }}"></video><figcaption>Expert drive with the map known to the planner and the camera image of the robot</figcaption></figure>

The model does not receive any of this knowledge. It only sees the camera images and learns to predict the path that the expert took in the next four seconds. In total, 300 drives gave about 24,000 images and 10,300 training samples. Situations such as crossings, close pedestrians and turns near obstacles were given more weight, because most of a normal drive is just a straight sidewalk.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1440" height="676" aria-label="Twelve camera views from the training data with the path of the expert drawn on the ground" poster="{{ '/assets/site/loops/alp-data.webp' | relative_url }}" src="{{ '/assets/site/loops/alp-data.mp4' | relative_url }}"></video><figcaption>Training data with the path of the expert</figcaption></figure>

### Fine-tuning

The model was trained with the [open recipe](https://github.com/NVlabs/alpamayo-recipes) from NVIDIA, which we extended for outdoor driving with a goal point. The training took 400 updates with 256 samples each, and it was finished in 2 hours and 47 minutes on two NVIDIA H200 GPUs.

<figure class="fig"><img src="{{ '/assets/site/loops/alp-loss.webp' | relative_url }}" width="1650" height="645" loading="lazy" alt="Two plots: the training loss falls from 2.5 to 0.1, the validation loss falls from 3.18 to 0.21 and then rises to 0.26"><figcaption>Training and validation loss</figcaption></figure>

Most of the improvement came in the first 100 updates. After that, the validation loss increased slightly, which can be a sign of overfitting, but the error of the predicted path continued to decrease. For this reason, the last checkpoint was used in the tests.

## Results

Both versions were tested in three districts that were not part of the training. Each version made 18 drives with the same routes and the same traffic settings. The tests were done in closed loop, so every action changed what the robot saw next.

<figure class="fig"><img src="{{ '/assets/site/loops/alp-results.webp' | relative_url }}" width="1950" height="750" loading="lazy" alt="Three plots: the path error falls from 3.22 to 0.56 metres, drives on the road fall from 9 to 2, drives that reached the goal change from 12 to 11 of 18"><figcaption>Results on the test districts before and after fine-tuning</figcaption></figure>

After fine-tuning, the error of the predicted path after four seconds decreased from 3.22&nbsp;m to 0.56&nbsp;m. The number of drives in which the robot went on the road outside a crosswalk decreased from nine to two.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1440" height="798" aria-label="Before fine-tuning the robot leaves the crosswalk along the road, after fine-tuning it turns onto the sidewalk" poster="{{ '/assets/site/loops/alp-drive-a.webp' | relative_url }}" src="{{ '/assets/site/loops/alp-drive-a.mp4' | relative_url }}"></video><figcaption>Leaving a crosswalk, with the given <b class="c-free">route</b> and the <b class="c-obst">driven path</b> on the map</figcaption></figure>

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1440" height="798" aria-label="Before fine-tuning the robot drives on the road next to the sidewalk, after fine-tuning it stays on the sidewalk" poster="{{ '/assets/site/loops/alp-drive-c.webp' | relative_url }}" src="{{ '/assets/site/loops/alp-drive-c.mp4' | relative_url }}"></video><figcaption>Turning onto the sidewalk after a crosswalk</figcaption></figure>

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1440" height="798" aria-label="The robot approaches two pedestrians at a crosswalk before and after fine-tuning" poster="{{ '/assets/site/loops/alp-drive-b.webp' | relative_url }}" src="{{ '/assets/site/loops/alp-drive-b.mp4' | relative_url }}"></video><figcaption>Pedestrians in front of a crosswalk</figcaption></figure>

However, the robot did not reach the goal more often, with 11 of 18 drives compared to 12 before. With so few drives, this difference is too small to draw a conclusion. All failed drives, before and after, ended at a static obstacle such as a tree or a sign.

### Discussion

A large part of the lower path error comes from speed. The released model planned paths 1.7 times as long as those of the expert, and after fine-tuning the length was almost the same. In the driving test, however, the controller sets the speed itself and uses only the shape of the path, so this improvement has no effect there.

The robot also followed the given route less closely, with a mean distance of 0.85&nbsp;m instead of 0.30&nbsp;m. One drive was clearly worse than before. After a crosswalk, the robot continued along the road and stayed there for 22 seconds, which is most of the 26 seconds that all 18 drives spent on the road.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1440" height="798" aria-label="After fine-tuning the robot leaves the crosswalk and drives along the road" poster="{{ '/assets/site/loops/alp-drive-d.webp' | relative_url }}" src="{{ '/assets/site/loops/alp-drive-d.mp4' | relative_url }}"></video><figcaption>Failure case, the fine-tuned model <b class="c-hit">stays on the road</b></figcaption></figure>

The probable reason is the data. The expert avoids obstacles early and almost never makes a mistake, so the model has seen few close encounters with trees and poles, and few examples of how to return to the sidewalk.

## Limitations

So far the model has been tested only in simulation, and 18 drives per version are enough to see a tendency, but not to measure a success rate. Only the driving was trained, not the reasoning, so the model does not explain its decisions. Traffic lights were also not part of the test.

<p class="cite">This experiment is part of the project <a href="{{ '/portfolio/0-0-autonomous_sidewalk_delivery/' | relative_url }}">Urban-Scale Outdoor Navigation →</a></p>
