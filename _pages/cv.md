---
layout: inner
title: "CV"
permalink: /cv/
kind: list
redirect_from:
  - /resume
---
<div class="cvhead">
<div class="ev"><img class="print" src="{{ '/assets/site/img/portrait.webp' | relative_url }}" width="560" height="640" alt="Gholibjon Qasobov"></div>
<div class="cl"><h1>CV</h1>
<p class="lead2"><a href="{{ site.data.cv.pdf | relative_url }}">Full CV as PDF</a></p>
{% include site/contact.html %}</div>
</div>
{% for s in site.data.cv.sections %}
<section>
<h2 class="group">{{ s.name }}</h2>
<ul class="rows cv">
{% for r in s.rows %}<li><div class="ev when">{{ r.when }}</div><div class="cl"><h3>{{ r.what }}</h3>{% if r.where and r.where != "" %}<p class="small">{{ r.where }}</p>{% endif %}{% if r.line %}<p>{{ r.line }}</p>{% endif %}</div></li>
{% endfor %}</ul>
</section>
{% endfor %}
