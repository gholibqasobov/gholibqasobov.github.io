---
title: "A guide robot on the Unitree G1"
short: "A humanoid that shows you the way"
line: "It answers from its own documents, and recognizes when the right answer is to walk you there."
ran: [hardware]
platform: "Unitree G1"
stack: "RAG with local or hosted LLMs, ROS 2 Humble, Nav2, SLAM Toolbox"
group: "Legged and humanoid"
order: 4
img: "guide"
year: 2026
lead: 1
shape: "sq"
collection: portfolio
---
Conversation and navigation each work well alone. The difficulty is the seam between them: deciding from what a visitor says whether to answer or to start walking.

A behavior manager sits on that seam. Questions go to a retrieval pipeline over the organization's own documents, with either a local or a hosted language model behind it. Requests for a place become Nav2 goals; the robot escorts the visitor there and picks the conversation up again on arrival.

The people who run it do not use ROS. A browser interface lets them create maps, name destinations and upload documents for the knowledge base.

{% include site/video.html id="Ka-Kt-AqR6Y" title="The guide in use" tall=true %}
