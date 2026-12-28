---
title: "A robot that plays tic-tac-toe"
short: "A tic-tac-toe opponent"
line: "YOLOv8 reads the board, minimax picks the move, the arm plays it."
ran: [hardware]
platform: "Robot arm, printed pieces"
stack: "ROS 2 Humble, YOLOv8, minimax"
with: "Tair Ospanov"
group: "Arms and control"
order: 16
img: "ttt"
year: 2024
collection: portfolio
---
YOLOv8, trained on our own pieces, classifies the board and both marks. Minimax chooses the move, so the best a visitor can do is draw. The board, pieces and stand were designed in Fusion 360 and printed.

{% include site/rig.html name="board" caption="The same search the robot runs, in your browser." note=true buttons="reset" %}

We showed it at ITFest 2024.

{% include site/video.html id="mDoMvSOFivs" title="A game against a person" %}

{% include site/video.html id="a_9AHTZ-aNk" title="At ITFest 2024" %}
