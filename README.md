---
title: One order, many numbers
permalink: /
wide: true
bodyclass: is-home no-terms
scripts: [/assets/js/home.js]
---
<section class="ho wide">
<div class="ho-t">
<h1>One voice, sixteen oars</h1>
<p>A computer spends more on giving an order than on carrying it out. So let one order move many numbers. How much faster is that? We measured it, and it depends on where the numbers are waiting.</p>
</div>
<div id="race"><noscript><p style="padding:2rem">The race needs JavaScript. The rest of the guide reads fine without it.</p></noscript></div>
</section>
<div class="go2 wide"><a href="big_picture.html">See the whole idea in eighteen pictures</a><a class="q" href="boathouse.html">44 tricks on 44 oars</a></div>

<div class="idx wide">
{%- for g in site.data.nav %}{% if g.line > 0 or g.part contains 'Appendi' %}
<section class="l-{{ g.line }}"><h2>{{ g.part }}</h2><ul>
{%- for p in g.pages %}<li><a href="{{ p.url | remove_first: '/' }}.html"><b>{{ p.n }}</b><span>{{ p.title }}</span>{% if p.tease %}<em>{{ p.tease }}</em>{% endif %}</a></li>{% endfor -%}
</ul></section>
{%- endif %}{% endfor %}
</div>

## What you can rely on

Every speed in this guide was measured on one core of one machine, a Xeon of the Emerald Rapids family, with GCC 13.3 and NumPy 2.5. [The scripts and the raw numbers](https://github.com/divine-benevolence/vectorization/tree/main/tools/measurements) are in the repository, and the charts are drawn straight from them. Your machine will give other numbers. The order of the boats should stay the same.

What the guide says about Arm, RISC-V and graphics cards comes from manuals and papers, named at the end of each chapter. The code for those machines was compiled and not timed.

## Where to begin

You need to be able to read a loop in Python or C, and nothing more. Start with [the Big Picture](./big_picture.md). If you are in a hurry, read chapters [0](./00_why_vectorization.md), [3](./03_lanes_and_registers.md), [6](./06_dependences.md), [7](./07_memory_layout.md) and [9](./09_profitability.md): what it is, whether you may, and whether it pays. If a loop of yours refuses to get faster, go straight to [chapter 21](./21_debugging_playbook.md). All [the labs](./labs.md) are also on one bench, and [the companion code](https://github.com/divine-benevolence/vectorization/tree/main/code) comes with its own tests.

This guide has neighbours. For the chips themselves see [Chips](https://divine-benevolence.github.io/chips/), for numbers with fewer bits [Quantization](https://divine-benevolence.github.io/quantization/), and for graphics cards [NVIDIA](https://divine-benevolence.github.io/nvidia/).
