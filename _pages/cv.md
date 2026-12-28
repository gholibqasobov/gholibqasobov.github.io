---
layout: inner
title: "CV"
permalink: /cv/
kind: list
redirect_from:
  - /resume
---
<header class="band rose cvtop">
<div><h1>CV</h1>
<p>Learned locomotion, navigation and safety for legged robots and humanoids. BEng in Automation and Control.</p>
{% include site/cvbutton.html %}</div>
<img src="{{ '/assets/site/img/portrait.webp' | relative_url }}" width="900" height="940" alt="Gholibjon Qasobov outdoors, arms crossed, headphones around the neck.">
</header>
{% for s in site.data.cv.sections %}
<section class="cv">
<h2>{{ s.name }}</h2>
<ul>
{% for r in s.rows %}<li><p class="when">{{ r.when }}</p><div><h3>{{ r.what }}</h3>{% if r.where and r.where != "" %}<p class="who">{{ r.where }}</p>{% endif %}{% if r.line %}<p>{{ r.line }}</p>{% endif %}</div></li>
{% endfor %}</ul>
</section>
{% endfor %}
