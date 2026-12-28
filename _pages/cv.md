---
layout: inner
title: "CV"
permalink: /cv/
kind: list
redirect_from:
  - /resume
---
<h1 class="sr">CV</h1>
<div class="cvtop">
<img src="{{ '/assets/site/img/portrait.webp' | relative_url }}" width="900" height="940" alt="Gholibjon Qasobov outdoors, arms crossed, headphones around the neck.">
<div>
<dl>
<div><dt>Email</dt><dd><a href="mailto:{{ site.author.email }}">{{ site.author.email }}</a></dd></div>
<div><dt>GitHub</dt><dd><a href="https://github.com/{{ site.author.github }}">{{ site.author.github }}</a></dd></div>
<div><dt>LinkedIn</dt><dd><a href="https://www.linkedin.com/in/{{ site.author.linkedin }}">{{ site.author.linkedin }}</a></dd></div>
<div><dt>ORCID</dt><dd><a href="{{ site.author.orcid }}">{{ site.author.orcid | split: '/' | last }}</a></dd></div>
<div><dt>ResearchGate</dt><dd><a href="{{ site.author.researchgate }}">{{ site.author.researchgate | split: '/' | last | replace: '-', ' ' }}</a></dd></div>
<div><dt>Telegram</dt><dd><a href="{{ site.author.telegram }}">@{{ site.author.telegram | split: '/' | last }}</a></dd></div>
</dl>
{% include site/cvbutton.html %}
</div>
</div>
{% for s in site.data.cv.sections %}
<section class="cv">
<h2>{{ s.name }}</h2>
<ul class="rows">
{% for r in s.rows %}<li><p class="when">{{ r.when }}</p><div><h3>{{ r.what }}</h3>{% if r.where and r.where != "" %}<p class="who">{{ r.where }}</p>{% endif %}{% if r.line %}<p>{{ r.line }}</p>{% endif %}</div></li>
{% endfor %}</ul>
</section>
{% endfor %}
