---
title: "Tic-Tac-Toe Playing Robot Against Human"
line: "Interactive entertainment robot for playing tic-tac-toe."
authors: "Gholibjon Qasobov, Tair Ospanov"
group: "Manipulation"
order: 18
loop: "/assets/site/loops/ttt-list"
year: 2024
collection: portfolio
---
## The idea

The goal of this project was to show robotics in entertainment, and to show that robots are able to be around people. Most people know robot arms from factories, where they work behind a fence. Here, a person sits next to the arm and shares the same board with it.

Tic-tac-toe was chosen for this purpose, because everyone knows the rules and a game takes only a few minutes. For the robot, it still contains the main parts of robotics: it has to see the board, decide on a move and place the piece precisely.

## How it works

<figure class="fig">{% include site/charts/ttt-flow.svg %}<figcaption>One move of the robot in a recorded game</figcaption></figure>

### Reading the board

A camera on a stand looks at the board from above. YOLOv8, trained on images of our own pieces, and OpenCV are used to detect the crosses and circles and the position of the board. Every piece is then assigned to its cell, which gives the state of the game.

### Choosing the move

The move is chosen by the minimax algorithm, which plays every possible continuation to the end. On its own turn, the robot takes the move with the highest value, while the person is expected to take the one with the lowest. Tic-tac-toe is small enough for a complete search, so the robot never loses, and the best result for a person is a draw.

The same algorithm can be tried here:

{% include site/rig.html name="board" caption="Tic-tac-toe against minimax" note=true buttons="reset" %}

### Moving the pieces

The chosen cell is sent over ROS 2 to a DOBOT Magician arm, which picks up a circle with a suction cup and places it on the board. The board, the pieces and the stand were designed in Fusion 360 and 3D-printed.

## Games against a person

The person plays with <b class="c-hit">crosses</b> and makes the first move. In the first game, every line is blocked and the result is a draw. In the second game, the person leaves a line open, and the robot completes it. After the game, the robot clears the board, so the next one can start.

<figure class="fig"><div class="fig-row three"><video data-view muted loop playsinline controls preload="none" width="616" height="700" aria-label="The robot arm and a person play until the board is full" poster="{{ '/assets/site/loops/ttt-draw.webp' | relative_url }}" src="{{ '/assets/site/loops/ttt-draw.mp4' | relative_url }}"></video><video data-view muted loop playsinline controls preload="none" width="616" height="700" aria-label="The robot arm completes a line of three circles" poster="{{ '/assets/site/loops/ttt-win.webp' | relative_url }}" src="{{ '/assets/site/loops/ttt-win.mp4' | relative_url }}"></video><video data-view muted loop playsinline controls preload="none" width="616" height="700" aria-label="The robot arm removes all pieces from the board" poster="{{ '/assets/site/loops/ttt-collect.webp' | relative_url }}" src="{{ '/assets/site/loops/ttt-collect.mp4' | relative_url }}"></video></div><figcaption>Demo of the robot playing against a person</figcaption></figure>

## ITFest 2024

ITFest is an annual international festival in Kazakhstan for school students, university students and IT specialists. It has been held since 2011, and in 2024 it had more than 3,000 participants. Besides competitions in robotics, startups, design and cybersecurity, the festival is a place where young people show their projects to the public.

We presented the robot at our stand, where visitors could play against it.

{% include site/video.html id="a_9AHTZ-aNk" start="28" title="News report from ITFest 2024" %}
