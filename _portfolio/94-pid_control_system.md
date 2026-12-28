---
title: "Ball and beam: PID control of an unstable plant"
short: "Ball and beam"
line: "The model settles. The bench keeps a bounded oscillation, and the reasons are the interesting part."
ran: [hardware, simulation]
platform: "ESP32, servo, ultrasonic sensors"
stack: "PID, MATLAB"
with: "Dilnaz Maximova, Makhambet Aldabergenov, Aigerim Kubeyeva, Dias Izimov"
paper: "Full report"
paper_url: "https://drive.google.com/file/d/1-vqgmfIDyg_o_9-PwENHKyO2aj35ytrh/view?usp=sharing"
group: "Arms and control"
order: 15
img: "beam"
year: 2025
collection: portfolio
---
We modeled the system from first principles, linearized it, derived the transfer function and took the initial PID gains from simulation. In MATLAB the ball comes to rest.

On the bench it does not. Position stays within bounds but keeps oscillating, for three reasons the model leaves out: unmodeled dynamics, noise from the ultrasonic sensor, and overshoot in the servo.

{% include site/rig.html name="beam" caption="A simulation of the problem, not our measurements. Both beams run the same gains; only the lower one has a coarse, noisy sensor and a servo that lags, overshoots and sticks. Click anywhere to move the setpoint." buttons="move run" %}

The report has the derivation, the MATLAB simulations and the comparison between the two.

{% include site/video.html id="zdxq_YxgzDI" title="The beam holding the ball" %}
