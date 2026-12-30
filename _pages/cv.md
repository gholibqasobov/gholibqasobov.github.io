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
{% comment %}<div><dt>ResearchGate</dt><dd><a href="{{ site.author.researchgate }}">{{ site.author.researchgate | split: '/' | last | replace: '-', ' ' }}</a></dd></div>{% endcomment %}
{% comment %}<div><dt>Telegram</dt><dd><a href="{{ site.author.telegram }}">@{{ site.author.telegram | split: '/' | last }}</a></dd></div>{% endcomment %}
</dl>
{% include site/cvbutton.html %}
</div>
</div>
{% for s in site.data.cv.sections %}
<section class="cv">
<h2>{{ s.name }}</h2>
{% if s.certificates %}<div class="awards"><ul class="rows">
{% for r in s.rows %}{% assign f = r.papers | first %}<li{% if forloop.first %} class="on"{% endif %}><p class="when">{{ r.when }}</p><div><h3><a href="{{ '/assets/site/certs/' | append: f | append: '.webp' | relative_url }}" data-cert="{{ r.what | escape }}">{{ r.what }}</a></h3><p class="who">{{ r.where }}</p><img class="mini" src="{{ '/assets/site/certs/' | append: f | append: '-s.webp' | relative_url }}" loading="lazy" alt="">{% for c in r.papers offset: 1 %}<a hidden href="{{ '/assets/site/certs/' | append: c | append: '.webp' | relative_url }}" data-cert="{{ r.what | escape }}, {{ r.names[forloop.index] | escape }}"></a>{% endfor %}</div></li>
{% endfor %}</ul>
<div class="pile" aria-hidden="true"><div>{% for r in s.rows %}<img{% if forloop.first %} class="on"{% endif %} src="{{ '/assets/site/certs/' | append: r.papers[0] | append: '-s.webp' | relative_url }}" loading="lazy" alt="">{% endfor %}</div></div></div>
{% else %}<ul class="rows">
{% for r in s.rows %}<li><p class="when">{{ r.when }}</p><div><h3>{{ r.what }}</h3>{% if r.where and r.where != "" %}<p class="who">{{ r.where }}</p>{% endif %}{% if r.line %}<p>{{ r.line }}</p>{% endif %}{% if r.points %}<ul class="points">{% for x in r.points %}<li>{{ x }}</li>{% endfor %}</ul>{% endif %}{% if r.paper %}<p class="refs"><a href="{{ '/assets/site/certs/' | append: r.paper | append: '.webp' | relative_url }}" data-cert="{{ r.what | escape }}, {{ r.where | escape }}">Certificate</a></p>{% endif %}</div></li>
{% endfor %}</ul>{% endif %}
</section>
{% endfor %}
