---
title: "A Vision-Based Safety System for Human–Robot Collaboration Using a Real-Time Digital Twin in RoboDK"
collection: publications
category: manuscripts
permalink: /publication/2026-08-01-vision-based-safety-hrc-digital-twin
excerpt: 'A low-cost, vision-based safety monitoring system for human–robot collaboration, combining camera-based human detection with a digital twin in RoboDK.'
date: 2026-08-01
venue: 'Journal of Mechanical Science and Technology'
paperurl: 'https://doi.org/10.1007/s12206-026-2213-6'
citation: 'Birzhanuly Dosymzhan, Akniyazov Esimzhan, Azamatkyzy Ainur, Gholibjon Qasobov, Muhammad Ilyas (2026). "A vision-based safety system for human–robot collaboration using a real-time digital twin in RoboDK." <i>Journal of Mechanical Science and Technology</i>. 40(8): 5605-5612.'
---

## Abstract

This work presents a low-cost, vision-based safety monitoring system for human–robot collaboration (HRC) in industrial environments. A power-bank assembly case study involving two robots and a human operator is used for validation. One robot performs pick-and-place operations, while the second robot executes screwing tasks, and a human assistant performs soldering. Human presence is detected using a YOLOv8 instance-segmentation model with a single overhead RGB camera. Based on the detected human position, the workspace is divided into three adaptive safety zones: red, yellow, and green. The red zone is derived from the robot’s reachable workspace in RoboDK and triggers a functional stop when a human enters the hazardous region. The yellow zone reduces robot speed by 50 %, while the green zone allows full operation. A RoboDK digital twin is used for real-time monitoring of robot motion, enabling additional collision awareness during operation. Experimental results using real robotic systems demonstrate that integrating lightweight vision-based detection with digital-twin monitoring provides an effective and scalable approach for improving safety awareness in collaborative robotic work cells.
