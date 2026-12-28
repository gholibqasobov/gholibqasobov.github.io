---
title: "DreamerV3: Learning Pong Inside a World Model"
line: "The agent trains on games its world model imagines. Then I closed the model's eyes and measured how long it stays right."
stack: "DreamerV3, PyTorch, Atari"
paper: "Hafner et al., 2023"
paper_url: "https://arxiv.org/abs/2301.04104"
group: "World Models"
order: 3
loop: "/assets/site/loops/dream-list"
year: 2026
collection: portfolio
---
DreamerV3 learns two things. A world model compresses each frame into a latent state and predicts the next state from the action. An actor then improves by playing inside that model, 15 steps at a time, without touching the real game.

I trained it on Atari Pong to see both parts work before using world models on robots. The code is the DreamerV3 reproduction in the [R2-Dreamer repository](https://github.com/NM512/r2dreamer). The training runs, the viewer and the measurement of the dreams are mine.

## Training: nothing for 250,000 frames

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1360" height="496" poster="{{ '/assets/site/loops/stages.webp' | relative_url }}" src="{{ '/assets/site/loops/stages.mp4' | relative_url }}"></video><figcaption>The agent plays the green paddle at four points in training, 2× speed.</figcaption></figure>

The network has 10.5 million parameters. Two million game frames took two and a half hours on a laptop RTX 5090.

<figure class="fig">{% include site/charts/dreamer-score.svg %}<figcaption>Mean score of three evaluation games. −21 loses every point, +21 wins every point.</figcaption></figure>

For the first quarter of a million frames the agent loses every point. It starts to win games at around 1.15 million. The final agent won three full games 21–5, 21–7 and 21–10.

My first run stopped at 400,000 frames, the usual Atari 100k budget, with a score of −14. The agent needed almost three times that before it began to win.

## Dreaming: right for two seconds

After each real frame, the model can stop looking. From then on it receives only the agent's actions, and has to work out the rest: where the ball goes, how it bounces, what the opponent does.

<figure class="fig"><video data-view muted loop playsinline controls preload="none" width="1224" height="740" poster="{{ '/assets/site/loops/dream.webp' | relative_url }}" src="{{ '/assets/site/loops/dream.mp4' | relative_url }}"></video><figcaption>Left, the real game. Right, the model: two seconds watching, three seconds imagining. The ring marks the real ball. In the last of the three clips the dream drifts away.</figcaption></figure>

I repeated this 164 times from random moments and compared the ball in both images.

<figure class="fig">{% include site/charts/dreamer-drift.svg %}<figcaption>Median error of the imagined ball, with the middle half of the dreams shaded. Moments when either image shows no ball are left out.</figcaption></figure>

The median error stays near one pixel for two seconds, reaches 2.6 pixels after three, and grows quickly after that. One missed bounce is enough: from there the model plays a different, equally plausible game.

The agent only ever trains on dreams of one second, inside the range where the model can be trusted.

## What it does not show

Pong has one ball, a fixed camera and no noise. The model also learns by rebuilding the image, and here every pixel that matters is easy to rebuild. A street has neither advantage. That is the argument for predicting in a learned representation instead, as a JEPA does.

<p class="cite">D. Hafner, J. Pasukonis, J. Ba, T. Lillicrap. <a href="https://arxiv.org/abs/2301.04104">Mastering Diverse Domains through World Models</a>. arXiv:2301.04104, 2023.<br>N. Morihira et al. <a href="https://openreview.net/forum?id=Je2QqXrcQq">R2-Dreamer: Redundancy-Reduced World Models without Decoders or Augmentation</a>. ICLR 2026.</p>
