---
title: "Unitree G1 Robot Guide"
line: "Intelligent humanoid guide for client assistance."
with: "XBOT"
group: "Teleoperation and Interaction"
order: 10
img: "guide"
year: 2026
collection: portfolio
---
## The idea

The goal of this project was to create an intelligent guide robot that assists the clients of [XBOT](https://catc.ai/en/) with their questions and requests. A client talks to the Unitree G1 in the same way as to a consultant. The robot answers questions about the products, and when the client asks for a place in the office or an item to purchase, it can take them there.

## How it works

<figure class="fig">{% include site/charts/guide-flow.svg %}<figcaption>Conversation and navigation pipeline</figcaption></figure>

### Answers from the company data

The answers come from a Qwen language model with 7 billion parameters, which runs locally on the robot. Such a model speaks fluently, but it does not know what the company sells or how much it costs.

For this reason, the model is combined with retrieval-augmented generation (RAG). The company data contains sales information, prices and tags of the products. For every question, the matching entries are retrieved from this data and given to the model together with the question. This adapts the model to the role of a guide without retraining it, and when a price changes, only the data has to be updated.

### Requests for a place

When a client asks for a place or an item, the behavior manager sends its saved position to Nav2 as a goal. The robot says where it is going, walks there together with the client and is ready for the next request on arrival. The navigation is described in a separate project: [Autonomous Navigation for the Unitree G1 →]({{ '/portfolio/0-g1_autonomous_navigation/' | relative_url }})

## Test in the office

The client greets the robot and asks for the way to the exit, and afterwards for the way back to XBOT.

<figure class="fig tall"><video controls playsinline preload="none" width="720" height="1280" aria-label="The G1 greets a client and walks with them to the exit and back" poster="{{ '/assets/site/loops/guide-talk.webp' | relative_url }}" src="{{ '/assets/site/loops/guide-talk.mp4' | relative_url }}"><track kind="subtitles" srclang="en" label="English" src="{{ '/assets/site/loops/guide-talk.vtt' | relative_url }}" default></video><figcaption>Conversation with the client</figcaption></figure>
