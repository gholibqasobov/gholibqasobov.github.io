---
title: "Feedback Control Systems: Ball and Beam PID Control"
line: "Position control of a ball on a tilting beam."
authors: "Gholibjon Qasobov, Makhambet Aldabergenov, Dilnaz Maximova, Aigerim Kubeyeva, Dias Izimov"
report_url: "https://drive.google.com/file/d/1-vqgmfIDyg_o_9-PwENHKyO2aj35ytrh/view?usp=sharing"
group: "Control Systems"
order: 20
img: "beam"
year: 2024
collection: portfolio
---
## The idea

The ball and beam is a classic experiment in control engineering. A ball rolls freely along a beam, and the only way to move it is to change the angle of the beam. If the angle stays constant, the ball does not stop, so the system is unstable and needs feedback all the time.

The goal of this project was to hold the ball at a chosen position with a PID controller. We derived a model of the system, compared several controllers in MATLAB, and then built the system and tested it.

## Mathematical model

The model has two parts. The first one is the servo motor, which turns the voltage into an angle of the beam. The second one is the ball. For small angles and without friction, its acceleration is proportional to the angle of the beam, which gives a double integrator:

<p class="eq"><i>X</i>(<i>s</i>) / <i>Θ</i>(<i>s</i>) = <i>g</i> <i>d</i> / <i>s</i>²</p>

Here <i>X</i> is the position of the ball, <i>Θ</i> is the angle of the motor, <i>g</i> is the gravitational acceleration, and <i>d</i> is the ratio between the angle of the motor and the angle of the beam.

## Comparison of controllers

The controllers were compared in simulation by their step response. With proportional (P) and proportional-integral (PI) control, the oscillations grow without limit. The derivative term is what makes the system stable, because it reacts to the speed of the ball and slows it down before it reaches the target.

<figure class="fig"><div class="fig-row"><img src="{{ '/assets/site/loops/beam-p.webp' | relative_url }}" width="660" height="540" loading="lazy" alt="Step response of the P controller, oscillations that grow without limit"><img src="{{ '/assets/site/loops/beam-pi.webp' | relative_url }}" width="660" height="540" loading="lazy" alt="Step response of the PI controller, oscillations that grow without limit"></div><div class="fig-row" style="margin-top:14px"><img src="{{ '/assets/site/loops/beam-pd.webp' | relative_url }}" width="660" height="540" loading="lazy" alt="Step response of the PD controller, it settles at the target after an overshoot"><img src="{{ '/assets/site/loops/beam-pid.webp' | relative_url }}" width="660" height="540" loading="lazy" alt="Step response of the PID controller, it settles at the target faster than the PD controller"></div><figcaption>Step responses in MATLAB</figcaption></figure>

Both PD and PID control bring the ball to the target. The PID controller is faster, with a slightly higher overshoot:

<div class="tab" tabindex="0" role="region" aria-label="Step response of the PD and PID controllers"><table>
<thead><tr><th>Step response</th><th>PD</th><th>PID</th></tr></thead>
<tbody>
<tr><th>Rise time</th><td>0.32 s</td><td>0.13 s</td></tr>
<tr><th>Settling time</th><td>2.63 s</td><td>1.92 s</td></tr>
<tr><th>Overshoot</th><td>17.7%</td><td>19.0%</td></tr>
</tbody></table></div>

## Test on the physical system

The physical system has two rails as a beam, a servo motor that tilts them, and an ESP32 microcontroller. Ultrasonic sensors measure the position of the rolling object and of a small box on the table. The box sets the target, so when it is moved, the object on the rails follows it. In the video, a metal can is used in place of the ball.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="960" height="720" aria-label="A can rolls on two rails and follows a box that is moved by hand" poster="{{ '/assets/site/loops/beam-demo.webp' | relative_url }}" src="{{ '/assets/site/loops/beam-demo.mp4' | relative_url }}"></video><figcaption>Project demo</figcaption></figure>

In simulation the ball comes to rest at the target. On the physical system it stays near the target, but it continues to oscillate within a small range.

There are three main reasons for this difference. The servo motor overshoots and reacts with a delay, the ultrasonic sensors are noisy, and the model does not include friction. The simulation below shows the effect. Both beams use the same controller, but the second one has a noisy sensor and a slower motor. The slider at the bottom moves the target.

{% include site/rig.html name="beam" caption="Ideal system and a system with sensor noise and motor delay (slide left/right)" buttons="run" %}

A filter for the sensor data and a more precise motor would reduce the oscillation. The model could also include friction and the delay of the motor, so that the controller is tuned under more realistic conditions.
