---
title: "DreamerV3: Learning Pong Inside a World Model"
line: "An agent learns Atari Pong by playing inside its own world model, and a separate test measures how far ahead that model can predict."
paper: "Hafner et al., 2023"
paper_url: "https://arxiv.org/abs/2301.04104"
group: "World Models"
order: 3
loop: "/assets/site/loops/dream-list"
year: 2026
when: "December 2026"
collection: portfolio
---
## The paper

[DreamerV3](https://arxiv.org/abs/2301.04104) is a reinforcement learning algorithm that learns a model of its environment and improves its behavior on futures imagined by that model. Its main result is generality, because the same hyperparameters are used on more than 150 tasks, among them Atari games, robot control and 3D worlds. With these settings it was also the first algorithm to collect diamonds in Minecraft from scratch, without human data or a curriculum.

The algorithm consists of three networks, which are trained at the same time. The world model compresses each image into a latent state and learns to predict the next state and the reward from the chosen action. The critic estimates how much reward can still be expected from a state, while the actor chooses the actions.

The actor learns only from imagined sequences. Each sequence starts from a moment the agent has really experienced, and the world model continues it for 15 steps. Because the critic also accounts for the reward beyond those steps, short sequences are enough to learn a long game.

A large part of the paper is about keeping this training stable, since the size of rewards and observations differs greatly between tasks. For this purpose, large values are compressed with a symmetric logarithm and returns are scaled to a common range, while the loss of the world model is balanced so that the latent state stays predictable but still describes the image. The ablations also show that the performance depends mostly on learning to reconstruct the images, and much less on the reward signal.

## The experiment

The experiment looks at both parts of the algorithm on a simple problem: how the agent learns to play, and how far ahead its world model can predict. Pong suits this well, because a prediction can be checked by comparing the position of the ball with the real game.

The training uses the PyTorch reproduction of DreamerV3 from the [R2-Dreamer repository](https://github.com/NM512/r2dreamer). The network has 10.5 million parameters, which is close to the smallest size in the paper.

### Learning to play

The first run was limited to 400,000 frames, the budget of the Atari 100k benchmark, and ended with a score of −14. In the paper, Dreamer reaches −4 on Pong with the same budget, although with a much larger model of 200 million parameters. The second run was therefore extended to two million frames, which took two and a half hours on a laptop RTX 5090.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1360" height="496" poster="{{ '/assets/site/loops/stages.webp' | relative_url }}" src="{{ '/assets/site/loops/stages.mp4' | relative_url }}"></video><figcaption>The <b class="c-agent">agent</b> at four points in training</figcaption></figure>

For the first 250,000 frames the agent loses every point, and no progress is visible in the score. After that the score begins to rise, and at around 1.15 million frames the agent starts to win. In three full games, the final agent won 21–5, 21–7 and 21–10.

<figure class="fig">{% include site/charts/dreamer-score.svg %}<figcaption>Mean score of three evaluation games, from −21 (every point lost) to +21 (every point won)</figcaption></figure>

### Predicting without seeing

In this test, the world model first watches two seconds of a real game. The images are then withheld, and the model continues with only the actions of the agent, so it has to predict where the ball goes, how it bounces and what the opponent does. The paper shows similar predictions for a maze and a quadruped robot, while here the error is also measured.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1224" height="740" poster="{{ '/assets/site/loops/dream.webp' | relative_url }}" src="{{ '/assets/site/loops/dream.mp4' | relative_url }}"></video><figcaption>The real game and the prediction of the model, with the real ball marked by a ring</figcaption></figure>

The video shows three examples with three seconds of prediction each. The first two stay close to the real game, but in the last one the prediction drifts away.

The test was repeated 164 times from random moments of the game. The median error of the ball stays near one pixel for two seconds, reaches 2.6 pixels after three seconds and grows quickly after that. A single missed bounce is enough for this, because from that point the model continues a different but equally plausible game.

<figure class="fig">{% include site/charts/dreamer-drift.svg %}<figcaption>Median error of the predicted ball, with the middle half of the tests shaded</figcaption></figure>

The imagined sequences used in training last only one second, so they stay within the range where the predictions are accurate.

## Limitations

Each training run used a single seed, so the scores can differ from run to run. Pong is also an easy case for a world model, with one ball, a fixed camera and no noise.

In addition, Dreamer learns by reconstructing the image, which works here because the image is simple.

<p class="cite">D. Hafner, J. Pasukonis, J. Ba, T. Lillicrap. <a href="https://arxiv.org/abs/2301.04104">Mastering Diverse Domains through World Models</a>. arXiv:2301.04104, 2023.<br>N. Morihira et al. <a href="https://openreview.net/forum?id=Je2QqXrcQq">R2-Dreamer: Redundancy-Reduced World Models without Decoders or Augmentation</a>. ICLR 2026.</p>
