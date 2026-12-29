---
title: Creative Generative Design with Mathematical Marbling
date: 2024-10-24T21:15
tags:
  - Art
  - Modelling
  - Programming
  - Wolfram Language
  - Work at Wolfram
thumbnail: media/posts/creative-generative-design-with-mathematical-marbling/Mathematical-Marbling-Banner.png
date_published: 2024-10-24T21:15:01+02:00
date_modified: 2026-01-17T21:10:42+01:00
---

**Note:** This post was originally a short technical article I shared on the Wolfram Community forum. For an interactive experience with live code, please visit the original post [here](https://community.wolfram.com/groups/-/m/t/3258063). 

See also: [Mathematical marbling animation](https://community.wolfram.com/groups/-/m/t/3271633), for even more marbling magic.

## Paper Marbling and Mathematical Marbling

### What is Paper Marbling?

Ink marbling is the practice of dipping or dripping colourful inks or dyes onto a liquid surface, and swirling, displacing, cutting, dragging, and otherwise forming the ink into a design, often akin to patterns in marble. The earliest verified accounts of ink marbling date back to 12th century Japan, but the practice has a rich history throughout Asia, the Islamic World, and in Europe where it was extensively used to decorate book bindings. In Turkey, the practice is called “ebru” after the Persian word “ebrū”, which means “cloud-like”.

![](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/Screenshot-2024-12-16-at-20.48.07.png =538x345)

I find ink marbling deeply enchanting. The imprecision of the medium results in organic-seeming, flowing shapes - never perfectly regular or completely random. By combining techniques, artists can create a wide variety of motifs and designs, from waves and spirals to scallop shells, flowers, and trees.

### Mathematical Marbling

Mathematical marbling refers to the mathematical reproduction of the marbling process. Aubrey Jaffer has an excellent series of blog posts on the subject [on his website](https://people.csail.mit.edu/jaffer/Marbling/). He has also co-authored [several papers](https://ieeexplore.ieee.org/author/38513250100) on mathematical and computational methods for marbling, [including on marbling in 3D](https://ieeexplore.ieee.org/document/7478444). In this technical article, I will describe, reproduce, and demonstrate some mathematical marbling methods from his work.

In his blog post [The mathematics of marbling](https://people.csail.mit.edu/jaffer/Marbling/Mathematics), Jaffer outlines several marbling methods that don’t require fluid mechanics theory to perform. This article will explore vector graphics implementations of three of these methods in Wolfram Language, respectively, for dripping ink drops on a marbling canvas such that new drops displace and distort previous ones, for tracing lines through the ink using a pointed object (or tine), and for tracing circles through the ink using a pointed object. The lines and curves produced by displacing ink using a sharp tool like a toothpick are known as tine lines.

For each of these methods, I’ll split my exploration into a short description of the process, an implementation section containing my code, and an exploratory examples section demonstrating how you can use and combine these techniques to produce computational marbling art.

## Ink Drop Marbling

### Dropping Ink in a Marbling Tank

As we drip ink drops into the marbling tank, new drops will displace old ones such that given a point <em>P</em>, and a new paint drop of radius <em>r</em> centred at <em>C</em>, <em>P</em> will be displaced radially to the position:

![](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/Screenshot-2024-12-16-at-20.53.05.png =234x84)

This transformation preserves the area of all neighbourhoods not containing <em>C</em> (though it is not guaranteed to preserve the area of individual polygons due to their finite detail). 

Please visit <a href="https://people.csail.mit.edu/jaffer/Marbling/Dropping-Paint">Aubrey Jaffer's website</a> for a more in-depth explanation.

## <em>Implementation:</em> inkDrop, marbleDisplace, and dripDrops

Generate drops of ink: {codetext}

:::cell init
```wolfram
ClearAll[inkDrop]
inkDrop[{x_, y_}, r_, n_ : 10] := Polygon[CirclePoints[{x, y}, r, n]]
```
:::

Displace existing geometry based on new drops: {codetext}

:::cell init
```wolfram
ClearAll[marbleDisplace]
(*Displace a single shape:*)
marbleDisplace[shape_Polygon, displacerCenter_List,
  displacerRadius_?NumericQ, displacementScale_ : 1] := Module[{
   	(*The center of the drop causing displacement*)
   center = displacerCenter,
   	(*The points of the drop being displaced*)points = First[shape],
   	(*The radius of the drop causing displacement*)
   r = displacerRadius},
  	Polygon[
   Map[center + (# - center)*
       Sqrt[1 + r^2/Norm[# - center]^2*displacementScale] &, points]]]

(*Displace a list of shapes:*)
marbleDisplace[shapes_List, displacerCenter_List, displacerRadius_,
  displacementScale_ : 1] := Map[
   	marbleDisplace[#, displacerCenter, displacerRadius,
     displacementScale] &,
   shapes] /; (And @@ (Head[#] == Polygon & /@ shapes))
```
:::

Drop ink drops in a scene, keeping track of new and existing drop geometry, and returning a list of resulting scene geometry in printing order: {codetext}

:::cell init
```wolfram
ClearAll[dripDrops]
Options[dripDrops] = {"InkDropFunction" -> inkDrop,
   "InkDropDetail" -> 250, "DisplacementEffect" -> 1};

(*Drip drops in a scene, with a list of positions, and a list of drop sizes:*)
dripDrops[shapes_List, dropPositions_List, dropSizes_ : 1,
  OptionsPattern[]] := Fold[
  	With[{nextDropCenter = First[#2], dropSize = Last[#2]}, Append[
     		marbleDisplace[#, nextDropCenter, dropSize,
      OptionValue["DisplacementEffect"]],
     		Apply[
      OptionValue["InkDropFunction"], {nextDropCenter, dropSize,
       OptionValue["InkDropDetail"]}]]] &,
  	shapes,
  	Thread[{N@dropPositions, N@dropSizes}]
  	]

(*Drip a single drop in a scene:*)
dripDrops[shapes_List,
  dropPosition_List?(MatchQ[#, {_?NumericQ, _?NumericQ}] &),
  dropSize_?NumericQ, OptionsPattern[]] := Apply[
  	dripDrops[
    shapes, {dropPosition}, {dropSize},(*Pass options in:*)##] &,(*iconize:List*)(Thread[
Apply[Rule, {#,
OptionValue[#]}]]& )[
Keys[
Options[dripDrops]]](*/iconize*)]
```
:::

### Examples

The <em>dripDrops</em> function takes as its arguments: 

1. A list of polygons, or an empty list defining the existing geometry on the canvas.
1. A list defining the sequence of new drop positions.
1. A list of drop sizes. 

It returns the transformed geometry after dripping. With this function defined, we can begin to make marbling designs. 

<h4>Basic examples</h4>

Drop 5 randomly coloured drops with radius 1 in the same place: {codetext}

:::cell hide=input
```wolfram
dripDrops[{}, Table[{0, 0}, 5], 1] //
 Graphics[Thread[{RandomColor[Length[#1]], #1}], ImageSize -> Tiny] &
```

![Output](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/output-34.png =95x95)
:::

Drop 12 randomly coloured drops with increasing radii in equally spaced intervals on a circle: {codetext}

:::cell hide=input
```wolfram
dripDrops[{}, CirclePoints[12], Range[12]/12] //(*iconize:Graphics*)
 Graphics[
Thread[{
RandomColor[
Length[#]], #}], ImageSize -> Tiny](*/iconize*)&
```

![Output](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/output-37.png =95x92)
:::

Drop 25 randomly coloured identically sized drops randomly dripped in a rectangular region of the marbling tank: {codetext}

:::cell hide=input
```wolfram
dripDrops[{}, RandomPoint[Rectangle[], 25], .1] //
 Graphics[{Thread[{RandomColor[Length[#1]], #1}],
    EdgeForm[{Dashed, Thick}], FaceForm[None], Rectangle[]},
   ImageSize -> Medium] &
```

![Output](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/output-40.png =345x290)
:::

Note that in the displacement process, ink is pushed outside the ink-dropping region.

Drop 50 randomly coloured drops with random radii in a defined interval, in random positions in a disk: {codetext}

:::cell hide=input
```wolfram
dripDrops[{}, RandomPoint[Disk[], 50],
  RandomReal[{.01, .25}, 50]] //(*iconize:Graphics*)Graphics[{
Thread[{
RandomColor[
Length[#]], #}], Dashed, Thick,
Circle[]}, ImageSize -> Medium](*/iconize*)&
```

![Output](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/output-44.png =345x356)
:::

<h4>Layered designs</h4>

We can create layered designs by partitioning an ordered list of drops such as one generated by <em>dripDrops</em> into groups, and plotting the groups in different colours:

Make a layered design by dropping ink, and interpreting a partition of the result as different colour layers: {codetext}

:::cell hide=input
```wolfram
With[{inkDrops = dripDrops[{},(*iconize:RandomPoint*)RandomPoint[
Rectangle[], 100](*/iconize*),(*iconize:Times*)Range[100, 1, -1]/1000(*/iconize*)]},
  Thread[{{RGBColor[0.655728, 0.8, 0.], RGBColor[
     0., 0.742291, 0.873126], RGBColor[1., 0.4, 0.]},
    TakeList[inkDrops, {40, 35, 25}]}]
  ] // Graphics
```

![Output](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/output-49.png =345x288)
:::

We can design a setup to generate a layered marbling automatically given a list of the numbers of drops in each layer: {codetext}

:::cell hide=input
```wolfram
Module[{layerDropCounts = {50, 25, 25, 10}, inkDrops},
  inkDrops = dripDrops[{},(*iconize:RandomPoint*)RandomPoint[
Rectangle[],
Total[layerDropCounts]](*/iconize*),(*iconize:Plus*)0.05 + Range[
Total[layerDropCounts], 1, -1]/Total[layerDropCounts]^2(*/iconize*)];
  Thread[{ColorData[42] /@ Range[Length[layerDropCounts]],
    TakeList[inkDrops, layerDropCounts]}]
  ] // Graphics
```

![Output](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/output-52.png =336x343)
:::

<h4>Other ink drop shapes</h4>

By specifying a different ink drop function to <em>dripDrops</em> with the "InkDropFunction" option, you can use arbitrary geometry as ink drops:

Define a function to generate n-gons: {codetext}

:::cell init
```wolfram
ClearAll[ngon]
ngon[{x_, y_}, {p_, q_}, size_ : 1] :=
 Polygon[TranslationTransform[{x, y}][
   	size*Table[{Cos[2 Pi k q/p], Sin[2 Pi k q/p]}, {k, p}]]]
```
:::

Use it as the ink drop function in a dripDrops call: {codetext}

:::cell hide=input
```wolfram
dripDrops[{}, RandomPoint[Disk[{0, 0}, 5], 50], 1,
  "InkDropFunction" -> (ngon[#1, {5, 2}, #2] &)] //(*iconize:Graphics*)
 Graphics[
Thread[{
RandomColor[
Length[#]], #}]](*/iconize*)&
```

![Output](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/output-59.png =344x277)
:::

Note that while changing ink drop shapes results in different designs, the method by which points are displaced stays constant.

<h4>Filling arbitrary shapes or text with ink drops</h4>

We might naively try to fill a shape by uniformly sampling points from the inside of the shape and dripping at these points. Unfortunately, this tends to be unsuccessful because ink drops push each other outside of the sampled region. One approach to mitigate this effect is to start with equally spaced points in the region, for example using the process described in <a class="GsEf0r4HiEK6fH_vutb_b EEKKPz0N2Ww3GdmB51Zgq" href="https://mathematica.stackexchange.com/a/141215/87521" target="_blank" data-testid="ButtonBoxView" rel="noopener">this StackExchange answer by user kirma</a> for Monte Carlo estimation of Voronoi cell centroids.

Make an ink drop text marbling from roughly evenly spaced points in a text region: {codetext}

:::cell hide=input
```wolfram
Module[{n = 200, points, sizes, colors, circleDetail = 100,
  canvasSize = 100},
 (*Generate roughly equally spaced points in a text region:*)
 points =
  With[{reg = DiscretizeGraphics[Text["Bubbles"], _Text],
    samples = 40000, iterations = 20},
   Nest[With[{randoms = Join[#, RandomPoint[reg, samples]]},
      RegionNearest[reg][
       Mean@randoms[[#]] & /@
        Values@PositionIndex@Nearest[#, randoms]]] &,
    RandomPoint[reg, n], iterations]];
 sizes = RandomReal[{.2, .4}, n];
 colors = ColorData[16] /@ Range[n];
 Graphics[Thread[{colors, dripDrops[{}, points, sizes]}],
  ImageSize -> Large]
 ]
```

![Output](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/output-65.png =520x106)
:::

Here's an ink drop marbling from roughly evenly spaced sampled points in France: {codetext}

:::cell hide=input
```wolfram
Module[{n = 500, points, sizes, colors, circleDetail = 100,
   canvasSize = 100, reg},
  (*Generate roughly equally spaced points in an arbitrary region:*)
  reg = BoundaryDiscretizeGraphics[
    CountryData["France", {"Polygon", "Mercator"}]];
  points =
   With[{samples = 40000, iterations = 20},
    Nest[With[{randoms = Join[#, RandomPoint[reg, samples]]},
       RegionNearest[reg][
        Mean@randoms[[#]] & /@
         Values@PositionIndex@Nearest[#, randoms]]] &,
     RandomPoint[reg, n], iterations]];
  sizes = RandomReal[{.1, .2}, n];
  colors = ColorData[16] /@ Range[n];
  Graphics[{
    FaceForm[None], EdgeForm[Black], reg,
    FaceForm[Opacity[1]], EdgeForm[None],
    Thread[{colors, dripDrops[{}, points, sizes]}]},
   ImageSize -> Large]
  ] // Rasterize
```

![Output](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/output-68.png =496x480)
:::

As you can see, there's still some bleeding outside of the regions of interest, but much less than there would be without sampling approximately equally spaced points from the target regions.

<h4>Other interesting examples</h4>

Displace arbitrary background geometry: {codetext}

:::cell hide=input
```wolfram
Module[{n = 25,(*Define a background:*)
  background =(*iconize:Map*)Map[Polygon[
Apply[{#2, #, #3, #4}& ,
PolygonCoordinates[#]]]& ,
Flatten[
Table[
If[
Or[
And[
EvenQ[x],
OddQ[y]],
And[
OddQ[x],
EvenQ[y]]],
Rectangle[{x, y}, {x + 1, y + 1}], Nothing], {x, 1, 10}, {y, 10}]]](*/iconize*), colors},
 (*Define the list of colors such that the background is separated from the foreground:*)
 colors =
  Join[Table[Black, Length[background]], ColorData[37] /@ Range[n]];
 (*Get dripping!*)
 dripDrops[
    background,
    RandomPoint[Disk[{5.5, 5.5}, 5], n],
    RandomReal[{.2, 1}, n]] // Thread[{colors, #}] & //(*iconize:Graphics*)Graphics[#, ImageSize -> Small](*/iconize*)&
 ]
```

![Output](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/output-74.png =172x179)
:::

Make multiple full rotations along a circle, dropping ink in regular intervals: {codetext}

:::cell hide=input
```wolfram
dripDrops[{}, Flatten[Table[CirclePoints[5, 50], 3], 1],
  1] //(*iconize:Graphics*)Graphics[{
Thread[{
Map[
ColorData[37],
Range[
Length[#]]], #}]}, ImageSize -> Small](*/iconize*)&
```

![Output](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/output-77.png =172x178)
:::

Try these methods yourself. Play around with different shapes and combine different techniques. 

## Pin, Comb, and Other Tine Lines

Marbling techniques often involve dragging pointed objects such as needles, pencils, or combs through ink. Displacements created this way are called tine lines.<br><br>In the following sections, I’ll implement methods to trace straight infinite tine lines, and tine circles.

### Tracing Infinite Lines Through the Ink

Given <em>L</em>, a tine line with arbitrary slope, the vector mapping for a point <em>P</em> is:

![](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/Screenshot-2024-12-16-at-21.15.41.png =168x50)

where <em>d</em> is the minimum distance from the point <em>P</em> to the tine line, |<em>(P-B)•N</em>|, <em>N</em> is a unit vector perpendicular to the tine line <em>L</em>, <em>B</em> is a point on the tine line, and <em>M</em> is a unit vector along the tine line. The parameter <em>z</em> controls the maximum displacement of the tine line, and <em>c</em> controls the maximum sharpness of the bends as ink is dragged along the tine line in a laminar flow.

![](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/Screenshot-2024-12-16-at-21.17.33.png =226x205)

<em>(Illustration courtesy of Aubrey Jaffer)</em>

Please refer to Aubrey Jaffer’s website for a <a class="GsEf0r4HiEK6fH_vutb_b EEKKPz0N2Ww3GdmB51Zgq" href="https://people.csail.mit.edu/jaffer/Marbling/Mathematics" target="_blank" data-testid="ButtonBoxView" rel="noopener">more in-depth explanation</a>.

### <em>Implementation: </em>tineLine and combLine

Compute displacements along an infinite tine line: {codetext}

:::cell init
```wolfram
ClearAll[tineLine]
tineLine[shape_Polygon,
  	(*An arbitrary point on the tine line*)b_List,
  	(*Unit vector in the direction of the tine line:*)m_List,
  	z_ : 20, c_ : 1] := Module[{points = First[shape],
   	u = (1/2)^(1/c), n = RotationTransform[-(π/2)][m]},
  	Polygon[# + z*u^Abs[(# - b) . n]*m & /@ points]
  ]

(*Pull a tine through a list of shapes:*)
tineLine[shapes_List, b_, m_, z_ : 20, c_ : 1] :=
 Map[tineLine[#, b, m, z, c] &, shapes] /;
  	(And @@ (Head[#] == Polygon & /@ shapes))
```
:::

Apply a list of tine line transformations in sequence, for example to comb through the ink: {codetext}

:::cell init
```wolfram
ClearAll[combLine]
combLine[shapes_List, bs_List, ms_List, zs_ : 20, cs_ : 1] := Fold[
   	tineLine[##] & @@ Join[{#1}, #2] &, shapes,
   Thread[{bs, ms, zs, cs}]] /;
  		(Equal @@ Map[Length, Cases[{bs, ms, zs, cs}, _List]] &&
    And @@ Map[
      			NumericQ, Cases[{bs, ms, zs, cs}, ! _List]] && cs =!= 0)

combLine[shapes_List, bs_List,
   ms_?(And @@ Map[NumericQ, #] && SameQ[Length[#], 2] &),
   	zs_ : 20, cs_ : 1] :=
  combLine[shapes, bs, Table[ms, Length[bs]], zs, cs];
```
:::

### Examples: tineLine and combLine

<h4>Distort polygons with a single tine line using tineLine</h4>

The <em>tineLine</em> function distorts a polygon along an infinite tine line defined by a point <em>b</em> and unit vector <em>m</em>, alongside the tine parameters <em>z</em> and <em>c</em>. The function takes the following arguments:

1. A polygon to distort.
1. An arbitrary point on the desired tine line.
1. A unit vector in the direction of the tine line.
1. The displacement magnitude parameter <em>z</em>.
1. The bend sharpness parameter <em>c</em>.

Drag a tine line through a single ink drop: {codetext}

:::cell hide=input
```wolfram
tineLine[Polygon[CompressedData["
1:eJxdlnFMlVUYxhlDXDVUoAzUTIyw3ZIwJTFEHkS4N4wpFAjOmd2iVmy20kFp
pGFUlGib2gxmw1kadUMUFMU/fEUNXLVG2cC2IiWSC6wNM0VvQrXzvGzf+YN9
49u53znnfZ/f87wx3pdzi4KDgoLa//v7//lWyZbdzTH+1Od3+bsTRz1yoLh4
RWNnMMbVf/9g77BHCv58ffqj3omoDIStyhj0SHXo39uLrtyFHypi9hZe8Mj4
mh21sfHTcPuN061x4hFfZGKVd04MLmw8Or2x1iOzwmo7VrpjkTB0/4HQjR45
/tyqyrkFs3A8rO431zKPbGjaVRz3rAvS2tXtuscjZd/4fWtfmI2J1VsyI3vd
8lTWh7tjH0nApeY3cGW/WwbeTV69wTcHaTnjN3d63ZK/PimicOZcPP1m94Lz
UW4JuCLg3TEPJS9enBFoz5SboTe/TBpNRMpfy55Zsy5T5tfmvbS5aD7eHzlR
Ex2VKUu7rl/79WwSDvuqulOaM+SnqNGlgXsfw5TBhM96l2fIJ//kDpetS0Zr
xx9trt4lcqzpRGK4LMTW7JRND6xfIl/vrBpZM24Rfu+OLwjcSpeI7J6ZU9NT
sSJscPap8nT5oqWhvnQh0OZdPvPj4HRpuvNko/tHoH8o5KN9ZYsl+tt973QW
paFvce6M4Ktpwif4XvxmHfg74XfA70qB2QeTzL7Cc4DnkipzTvDcwnug1txL
ppp74ry5t7AOYF2EdQLrJotMHXHD1FVYZ9wydRf2AXmmL8I+od/0TdhHPGn6
Kuwzyk3fhTrAJqMLoU7QbHQj1BHijK7kZ6Mz1BndCXWIEKNLoU7xqdGtUMfI
NboW6hy1RvdCDlBkuDip/58jJ9Z6WN+DtZ9ygXByQi7QQE70Pg+RE+u+sOoB
q17KBfLJidZ7kJxY/YDVL1j9hNVvHKIessmJpRecop72kpOtTr0pFzhDTvKp
10hyYukZfdT7EXKiPEwhJ/q8zPeNTp5g8YYJ3KeQ+1q8osXJM/bwHqd5L8sP
4HH6BSw/wVXWMZV1tfwIll/hstPPYPkdStnnSey75Zew/BQxTr+F5ccIVBsd
3kFdWn4Oy++xzZkHsPICEaVOTg6TI12fRc70ez5yqPtNIKfKSRM51vO6yLne
5wh9oIX3fZs+McYJfUQ5KaDPaD2ZH2O+tJI+tZr9GKWPab+G6XPKSTJ9UPv9
BH1SOemij0ZTL+RClBP1YdXbOfr0JeqRXAjzAz76/FnqmVyIcqI5oZxojkSR
E80ZzZ125tDn5IT5IcyPsRxTTj5gziknZ5iD1eRkGnOyg5xojj5OTjRnk8iJ
5nCAnLzGnL5GTjTHc8iJ5nwfOdE5II+c6JxQQU50jniFnFAnUk9OdA65j5zo
nPIVOdE55m76tc45FeRE56B4cqJz0k5yonPUHmuuimeehHD9L+REv1dCTnS/
OnKi57mNnDDvZD85eZj3SSQnOlcJOdF6lJMTrRfnLOlhPXPICVjvIXJCLqSQ
nOhcNUJOyIUoJ++x3yAnB6mHHHJCLkQ5IRei8wjnFTlKTi5Sj9+RE+aHTCYn
5EKUE79T78qFzlkymc8Bvj/EdQP8HbkQ5UTnKuWkjefo4bkaeM7tPDe5EOWE
XIhyksU6KCcLnH4iQ6wj80Ous86lrDu50DlL/E4/k3yn38la9jmcfX/V6ZfS
4PRTiXX6rRx0+rH0m/wQ5odUOv1c5jn9XmqceSDHnHOV/AvwvvHK
"]], {0, 0}, {1, 0}, 50, 16] //(*iconize:Graphics*)
 Graphics[#, ImageSize -> Tiny](*/iconize*)&
```

![Output](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/output-103.png =95x76)
:::

Drag a tine line through 10 stacked drops: {codetext}

:::cell hide=input
```wolfram
With[{n = 10},
  Thread[{ColorData[37] /@ Range[Length[#]], #}] &@tineLine[
    	dripDrops[{}, Table[{0, 0}, n], 1],
    	{0, 0}, {1, 0}, 3, 1]] //(*iconize:Graphics*)
 Graphics[#, ImageSize -> Tiny](*/iconize*)&
```

![Output](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/output-106.png =94x76)
:::

<h4>Distort polygons with an arbitrary number of tine lines using combLine</h4>

The <em>combLine</em> function extends <em>tineLine</em>'s functionality to allow dragging multiple tines across polygons with a single function call. It takes the following arguments: 

1. A list of polygons, or an empty list representing the canvas, or marbling tank. 
1. A list of arbitrary points on the desired tine lines.
1. A list of unit vectors defining the line directions, or a single unit vector.
1. A list of <em>z</em> parameters, or a single <em>z</em> parameter value. 
1. A list of <em>c</em> parameters, or a single <em>c</em> parameter value.

The function returns the transformed geometry after applying the specified tine transformations. 

Make computational latte art by pulling a tine in a line through a stack of ink drops: {codetext}

:::cell hide=input
```wolfram
combLine[(*iconize:dripDrops*)dripDrops[{},
Table[{0, 0}, 10], 1, "InkDropDetail" -> 500](*/iconize*), {{0, 0}}, {AngleVector[-π/2 - .1]},
  1, .5] //(*iconize:Graphics*)Graphics[
Thread[{
RandomSample[
Map[
ColorData["CoffeeTones"],
Subdivide[0, 9/10, Length[#] - 1]]], #}]](*/iconize*)&
```

![Output](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/output-117.png =344x379)
:::

Comb through a stack of ink drops: {codetext}

:::cell hide=input
```wolfram
combLine[(*iconize:dripDrops*)dripDrops[{},
Table[{5, 0}, 10], 1, "InkDropDetail" -> 1000](*/iconize*),
  Table[{x, 0}, {x, 1, 10, 1/2}], {0, -1},
  2, .1] //(*iconize:Graphics*)Graphics[
Thread[{
Map[
ColorData[56],
Range[
Length[#]]], #}]](*/iconize*)&
```

![Output](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/output-120.png =345x412)
:::

Trace a sequence of parallel tine lines in alternating directions across a stack of ink drops: {codetext}

:::cell hide=input
```wolfram
With[{n = 10}, combLine[(*iconize:dripDrops*)dripDrops[{},
Table[{0, 0}, 10], 1, "InkDropDetail" -> 1000](*/iconize*),(*iconize:Table*)Table[{x, 0}, {x,
Subdivide[-3, 3, n - 1]}](*/iconize*),(*iconize:Table*)Table[{0,
If[
EvenQ[x], -1, 1]}, {x, 1, n}](*/iconize*),
   2, .1]] //(*iconize:Graphics*)Graphics[
Thread[{
Map[
ColorData[37],
Range[
Length[#]]], #}], ImageSize -> Medium](*/iconize*)&
```

![Output](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/output-123.png =264x414)
:::

Draw tine lines counterclockwise around a point at the centre of a stack of ink drops: {codetext}

:::cell hide=input
```wolfram
With[{n = 5}, combLine[(*iconize:dripDrops*)dripDrops[{},
Table[{0, 0}, 10], 1, "InkDropDetail" -> 5000](*/iconize*),
   Table[{0, 0}, n], CirclePoints[n], 2, .1] //(*iconize:Graphics*)
  Graphics[{
Thread[{
Map[
ColorData[47],
Range[
Length[#]]], #}]}, ImageSize -> Medium](*/iconize*)&]
```

![Output](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/output-126.png =326x314)
:::

Draw tine lines along the edges of regular polygons, counterclockwise over a stack of drops: {codetext}

:::cell hide=input
```wolfram
GraphicsRow@(With[{tines = #},
     combLine[(*iconize:dripDrops*)dripDrops[{},
Table[{0, 0}, 10], 1, "InkDropDetail" -> 500](*/iconize*),
       CirclePoints[tines],
       RotateLeft[CirclePoints[tines]] - CirclePoints[tines],
       1, .1] //(*iconize:Graphics*)Graphics[
Thread[{
Map[
ColorData[24],
Range[
Length[#]]], #}]](*/iconize*)&] & /@ Range[3, 5])
```

![Output](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/output-129.png =520x158)
:::

We can also use combLine to draw curved tines. The easiest approach to do this is to cheat somewhat by first applying a nonlinear transformation to the canvas geometry, then applying tine lines, and finally reversing the initial nonlinear transformation. For example, we can use this technique to trace sinusoidal tine lines.

Sinusoidal tine lines: {codetext}

:::cell hide=input
```wolfram
Module[{canvas, period = 5, amplitude = .1, combTeeth = 10,
   nColors = 13, cfIndex = 55(*37*)(*49*), colors,
   verticalTeethPositions},
  (*Define a canvas background:*)
  canvas =
   inkDrop[#, 1/10, 200] & /@ Tuples[Subdivide[-1, 1, 10 - 1], {2}];
  (*Comb the ink:*)
  canvas =
   combLine[
    canvas, {#, 0} & /@
     Subdivide[-1, 1, combTeeth - 1], {0, -1}, .5, .1];
  (*Wiggle the points left and right along the strokes in a sinusoidal fashion:*)
  canvas =
   Map[{#1 - amplitude*Sin[period*#2], #2} & @@ # &, canvas, {3}];
  (*Define ink drop colors:*)
  colors = ColorData[cfIndex] /@ Range[nColors];
  colors =
   Take[Flatten[Table[colors, Ceiling[Length[canvas]/nColors]]],
    Length[canvas]];
  (*Thread colors and graphics:*)
  Join[Thread[{colors, canvas}](*,{Black,Circle[{0,0},#]&/@Subdivide[
   0,1,combTeeth-1]}*)]
  ] //(*Plot the result:*)Graphics[#, ImageSize -> Medium] &
```

![Output](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/output-133.png =344x370)
:::

### Tracing Circles Through the Ink

We can also marble by displacing ink along a circle of centre <em>C</em> and radius <em>r</em>. In this case, we can define the mapping from a point <em>P</em> as:

![](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/Screenshot-2024-12-16-at-21.33.18.png =294x57)

where <em>a</em> is the angle of the displacement arc,

![](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/Screenshot-2024-12-16-at-21.33.57.png =74x44)

<em>l</em> is the length of the displacement arc, <em>l=z•u^d</em>, and <em>d</em> is the distance from <em>P</em> to the closest point on the circle, <em>d=|(||P-C||-r)|</em>.

Just as is the case for tine lines, the parameters <em>z</em> and <em>c</em> control the maximum displacement of the tine, and the maximum sharpness of the bends along the tine circle, respectively.

![](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/Screenshot-2024-12-16-at-21.34.58.png =227x228)

<em>(Illustration courtesy of Aubrey Jaffer)</em>

Please read Aubrey Jaffer’s website for a <a class="GsEf0r4HiEK6fH_vutb_b EEKKPz0N2Ww3GdmB51Zgq" href="https://people.csail.mit.edu/jaffer/Marbling/Mathematics" target="_blank" data-testid="ButtonBoxView" rel="noopener">more in-depth explanation</a>.

### <em>Implementation:</em> tineCircle and combCircle

Compute displacements along a tine circle: {codetext}

:::cell init
```wolfram
ClearAll[tineCircle]
tineCircle[shape_Polygon,
  	(*The center of the displacement circle*)center_List,
  	(*The radius of the displacement circle*)r_,
  	z_ : 20, c_ : 1] := Polygon[Module[{u, d, l, a},
     	u = (1/2)^(1/c); d = Abs[Norm[# - center] - r];
     	l = z*u^d; a = l/Norm[# - center];
     	(*Apply the transformations:*)
     	center + (# - center) . {{Cos[a], Sin[a]}, {-Sin[a], Cos[a]}}
     	] & /@ First[shape]]

(*Pull a tine through a list of shapes:*)
tineCircle[shapes_List, center_, r_, z_ : 20, c_ : 1] :=
 Map[tineCircle[#, center, r, z, c] &, shapes] /;
  	(And @@ (Head[#] == Polygon & /@ shapes))
```
:::

Apply a list of tine circle transformations in sequence, for example to comb through the ink: {codetext}

:::cell init
```wolfram
ClearAll[combCircle]
combCircle[shapes_List, centers_List, radii_ : 1, zs_ : 20, cs_ : 1] :=
  Fold[
   	(tineCircle[##1] &) @@ Join[{#1}, #2] &, shapes,
   Thread[{centers, radii, zs, cs}]] /;
  		Equal @@ Length /@ Cases[{centers, radii, zs, cs}, _List] &&
   And @@ NumericQ /@ Cases[
      			{centers, radii, zs, cs}, ! _List] && cs =!= 0
```
:::

### Examples

<h4>Distort polygons with a single tine circle using tineCircle</h4>

The <em>tineCircle</em> function distorts a polygon along a tine circle defined by the central point <em>b</em> and radius <em>r</em>, alongside the tine parameters <em>z</em> and <em>c</em>. The function takes the following arguments:

1. A polygon to distort.
1. The centre of the desired tine circle.
1. The radius of the desired tine circle.
1. The displacement magnitude parameter <em>z</em>.
1. The bend sharpness parameter <em>c</em>.

Drag a tine circle through a single ink drop: {codetext}

:::cell hide=input
```wolfram
tineCircle[Polygon[CompressedData["
1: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
edLI9H1gHyhlTF+IraZPlJumb8RI00dKO9NXopXpMyXR9J1gHyp+pi/FfdOn
SqDpW8E+VnqZvhbsc+Wy6XvBPlh+M30xLpg+WQ6avhnso+WY6avBPlummL4b
7MNlm+nLwT5dDpu+HZ6mj5dNpq9HJdPnyxPT94MOkJrGBahhnCCjjBtAR0iI
cQXqGWfIIuMO0CFy3bgEdIqcMG4BHSNJxjUobpwjU4x7QAfJduMi0Emy3LgJ
F42jpLxxFegsuWLcBTpMNhmXgU6TScZtoOPkY+M60HnyqXEf6EBpblwIOlF8
jRtBR4qDcSXoTGlk3InlxqFSxLgUdKr4GbeCjpXZxrWgc2WxcS/oYNloXAw6
WRKMm0FHy3fG1aCzxdm4G3S4dLjyP5f//9/pdP36YDpdv58vna4/r+Zb43R9
PdF0ur7eIDpd389fdLq+37N0Ol0u7eh0/bx60un6eTag0/Xz9qfT9Xr0pdP1
ejnQ6Xo9K9Pper0X0ul6P+ym0/V+iaHT6XKpRafr/baZTl/A+3EXnU6Xized
rvdzFp2u9/t5On01n4c7dDpdLivpdH2eQul0ulx+ptP1eXSi0+lyKfyTcTpd
Ln50uj7vp+h0rQdBdPoT1ovFdLrWk7N0Ol0ux+h0rUfT6XStV7fodK1nP9Dp
dLkE0+laD3fQ6XS5pNLpdLm40el0uUTS6VqPy9Pp+1mvm9DpdLkk0Ola76vT
6Xoe7KLTX/G86EGn0+WSQKfreZNMp+t59JpO9+F5FUOnD+d5lk2n0+Wygk7X
8/AhnU6XiwedrudpCp1Ol0t3Ol3P4z50elue1y3o9A48z0fQ6Xrez6HT6XLJ
p9PpcjlOp29iP/Edna79xjA6nS4XDzq9PPuVqnT6R+xn9tDpB9nvFKLT6XIJ
o9OvsV/Ko9Pt+il1udyk0+lyUafT5VKdTg9kPxdIp99nvzeNTv+R/eBLOn00
+8WOdLpdPyl2/abksh9Vp7dgv9qDTl/LfvYjOl3Y726h0z9kP9ySTndivxxH
p9v109LI2m+L9uPqdLpcOtDpk9nPr6fT6XK5S6fT5TKcTr9AL/Sl08/RE4Pp
dPVGLTrdziOiXulAp9Plok5PpHfU6eXpoS10ei69FEKnJ9NTr+l0O2/JCXqs
Lp2uXlOnN6bnIul0ulzU6XS5qNOv0ouRdPpAevIwnX6B3nxMp6tHnel0f6tX
5Rd6Vp1Ol4s6/Qg9rE6vTS8fodOH09OBdPpKensSnW7n8fd/FuW//271vPjx
+6jT6XJx4s9txNdxnK9rCV+n8HXP4vv4je/Lbh7x/nPgvEJdrvMMdbmo0+ly
UafT5aJOr83r1InXLZzXsSmv60le53a87nof6H1hN88Rnfeo0+lyUadv5H2o
Tp/D+zSF963wPv5e72ve521439vNq6S2dZ6lLtd5l7pc1Ol0uSTzuaTLRZ2+
ls+xOr0tn/OefO77sg5UZF14xjqhdUPriNaVGNYZdTpdLsVZlzayTqnTP2Qd
U6d7sM61ZN3bzTqoTrebZ4oj66jW1dass+r0J6zDY1mXf2edfsC6vY11PIh1
vRLr/A7W/YE8B67wXLCb54rdvFdyec6o00/zHFKn5xuXizo9kOfYJzzXKljn
0eLGc7A1z8X+PCddeG7azbvlCM9ZdXqedV4us3lO67k9mOe4G8/1JtZ5vPRg
H5DJvsCdfcIJ9g12837pYs0DJJt9iPYly615gqRY8waJtOYR8px90Cz2RffZ
Jz1m33SHfZQ63S4PkR3sw7Qvq2rNUyTOmreIszWPkU/ZBzqwL7zGPlGd3oZ9
pDrdLg8Sf2teJEHWPEk8rXmTnGefe5197zj2wQvYF//DPlmdfoh9dAP21XZ5
mNjlZXLUmqfJVvbx6vSnzOPU6VXpgNd0wTA6QZ2+05r3yRw6Q51ulxfKSWue
KCnWvFGmW/NI2WzNK2WONc+Uj+kodfpJax4qdnmp2OWp8qk1b333OVnyWGlp
zWtliTXPlbLWvFcqWfNgyapvHKpOt8uTZbE1b5bV1jxa9ljzajlgzbOltjXv
lvCNljxcwi9Z8nIJvWp1+lI6Xr9+Hp2v36+0cfn7uUBxm5kT6Os5yTmCvt5D
nDPo+4nmHCKc77cy5xT6ebhzjqGfVz3OOfTz3MY5iH7evTkn0etRj3MUvV61
OGfR67mGcxi93qGc0+j9cIdzHL1fanLOo07fwDmQ3m87OCdSpy/kHEnv18ec
M+n9fIVzKL3fYzmnUqf7cI6lTv+Xcy59nsZxDqZOr8M5mTq9oHE51Ok7OWdT
p5/nHO4HPu/BnNNpPZjFOZ7Wi9Oc86nTj3AOqE6fyjmhOv0m54jq9CGcM2o9
O8A5pNa7XZxTTmE9zOAcU+tlR8451ekRnINqvS3HOak6vTHnqOr0ZM5ZtZ7X
5Bw2l/U+mHNa5ufSi3NcdXos57zq9CTOgdXp+ZwTq9OjOUdWp2dxzqxOX805
tJ53TzinZn4uPTjHjud5mc45dzTPUw/OwXUu7sk5uTr9a87R1elenLPr3H0+
5/DMz+Ut5/SD2Q+Ac/x89gt9OOdXpw9lDqBO78ScQHMDB+YI5divBDFn0Nyh
qHE51OlnmFO874eYY6jT/ZhzaD91hTlIe/ZbI5mTqNOrMEfRXGWn5izs5yYy
h9Fc5hVzGnV6G+Y42i/WZ87zlP2kF3Mg7Tf3MCfSfrQnc6Sv2a9qzqT97Fbm
UOr0FsyptB9+wBxLnT6BORfzc8ljDubMfnsAczLm5+9zNM3V/mDOpk7XHE77
fS/mdAn0QB/meGHqBeZ86nTm51BvHGBO+CbUeIT5OZifv88ZNXdcwBwygd7R
nFI9tJc55hN6KZ85J/NzcWYO6k1vMT8H83M5xRy1Lb3G/BzMz9/nsOq9h8xp
S9ODzM/B/FyOMOcdQE8yP3+fC7swJ06mRx8zR/ajVzVnVs/6MIf+ht7VnFpz
66PMsWvRy5pzj6CnJzMHX0FvMz8H83Mpzhz9DJ2+ljk78/P3Obzm8nQ5DtHp
muO70umtmfMvptOZn8ObTt/BPYFsOp3zCjA/lzDuGTyi04dyD+Egna57CjoP
Kcc9hiw6XfccdJ7iwj2IKDqd8xgwP5dj3KOoR6dzngOd53DeA533POeexm46
Xfc4dF5El8ObTud9jDZ0ekvuibjT6ZxXQedVq7lnUpdOZ36O/up07qno3koK
91gG0+kLueeiey+TuAezgU7nc472dHo57tEMpNOZn0PneSO4h/Mrnf4l93Tu
0em6x6Pzwrbc8/mTTtc9IN0LYp1DLzqd80r8Q6e7c89oBJ1Ol6M6na57Su3p
dObneEinc56KKXT6Tu5BbaHTWefhQKdf5B7Vj3Q683Ncp9PBPaxAOv0m97Qe
0em6x3WeTqfLkUen6x7Ybjqd5xxq0uk8B9GVTm/APbNRdLruofWg03VPjeeu
MD/Hczpd99zm0el0OQbQ6Tzn0ZxOT+MeXX86nX0C2DcI+wik0enMz+FOp+se
32M6nfk5ltDp7GOQSaev5J5gOJ2ue4Tsi97vGWbS6XQ5Yuh09llg36UuRwCd
rnuO7NuE+Tli6XT2eXCl0+lylKDT2SfiFp3uxT1MDzqd+Tni6XT2odhJpzM/
x3Y6XfdAB9HpdDlO0um6RzqZTj/HPdMwOl33UE/R6czDsJxOL8c91s10Ovt0
nKPT6XJsoNN1T/YtnU6XowKdrnu2P9HpCdzDPUun657uMjqdDkE0na57vkfp
dN0DfkinMz/HRDqdDkIgnd6Ye8YT6XTdQ3ag0wtxTzmXTtc9Zl86XfecV9Lp
ugddhE7XPek6dLruUbvQ6bpnvYVOv8Q9bHc6Xfe029Lpusf9HfNi3fP2pdN1
D3wfna574lPpdN0jf0On6575Ajpd99Cn0Om6p/77ZuN03WMfdNW61+502Thd
vz6NTtfv50Kn688TOl1fTyjzfH29d+h0fT8+dLq+31/odP08XOh0/bwc6HTd
a29Gp+vnvZxO1+sxmE7X61WeTt/L6/l4pHG6Xu9ZdPpO3g9z6XTda0+k0znn
QQk6Xffa/eh03WvfQqfrXvtyOl3v51Q6fSLv9310uj4Pt+h0zrEwj07Xvfaj
dDrnYBhOp+teuzOdzjkannPfRffaQ+h03Ws/RqdrPfCl03WvfT6dzjkfQul0
3Ws/SadzToif6XTda79Dp2s960Ona73bSKfrXnsAna71MpZO1732TnS61tvr
dLrutX9Op+teewM6PZT1PI1O13rPuSxG8jzYRqfrXjvnurqPhSg6Xc8b7rmD
c2JwbqwuRyydrnvtqXS68LzzpdM5p0YOnZ7E87I9na577Ul0Oufg6ESn6147
99x13w2cq4P5OUbR6ZzDg3N5dTkKjTNO5xwfR+n0LewnutDputfOPXcwJ4A7
nc78HNXodOYM2EGn0+UoQqfT5WBugXD2S9l0uu61M/dQl+Myna577SPodOYo
qKxOZz8XRKfrXjtzGXU58uh0uhzMdfCS/WQVOl332pkLqcuhTmd+DnU6XQ7m
TupyqNPpcqjT6XIwP9d9VKjTXdlvP6HTda+d+TmYo4G5mroczM/V5VCn0+Vg
fq77ttB924v0RD86XffamQuiED2yh07XvXZ1OnNGqNOZn0OdTpdDnc78HMzP
1eW6546F9FZtOp05qe65q8vBXFVdrnvu6nIwl1WXQ53OHBe6b838HOp03WvX
fe1MerQena577cyV1eVQp9PlWE6nM6eGOp0uhzqdOTfU6b709i90OnNy3XPH
Rf5ZmP+ue+3ccwdzeDCXV5dDnc4cH8z11eVgfq77+uBeAJ7wfW7n+9a9dnU6
XQ7uHUD32tXpdDm4t6AuhzqdLoc6nfk5mJ/r7zPonjvq8z5Qp+teuzqdLoc6
nS6HOp0uB/c61OVQp3MPBPr7GszPwfxcXa577upyqNN1r12dzj0VqNPpcjA/
V5dDfx9lDZ/jaXyuuScD/X2WQawD6nTda1en0+VQp+teuzqdLoc6nS6HOp17
QFCnd2WdY36uLoc6fSTrpDq9BuuoOr0D66w6/RHrsDp9Kuu0Ov0v1nHm5+Ce
FPT3mQbwHGB+jhs8J9TpO3iOqNMf85xhfo4LPIfU6XS57rmDe2DgXhjK8Zz7
nOce98igv+81muekOl332tXpJ63zcLzgvFydbjdPx0Ce4+p0u3k8urMPYH6O
btZ5Puzm/ejEPkOdbpcXYCn7FHW6Xd6ACPY56vTX1rwCMeyTmJ/DLu9Ab2se
At1rV6c7WvMU6F67Ot0uj0FJ9oHqdLs8B93YR6rTE9hnat9plxfBn32q9q1D
rXkTTrPPVadPs+ZV2MU+mfk5zljzLqxgn61O32rNy3DBmqdhI/t4dXohax6H
inSAOn28Nc9DIB2RRFessOaBsMsLcdyaJ8Iub8RkOkedHmTNKzHNmmfC0Zp3
4rA1D8UGa14KX2ueimLWvBX1rXksmlrzWmy35rkoYc170cWaB2MgHaou3UKn
qluPWPNmzLXm0Shlzaux/o0lz8YSa96NPzZa8nBkWfNy/BdmKM08
"]], {-1, 0}, 1, 5, .1] //(*iconize:Graphics*)
 Graphics[#, ImageSize -> Tiny](*/iconize*)&
```

![Output](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/output-156.png =95x71)
:::

Drag a tine circle through 10 stacked drops: {codetext}

:::cell hide=input
```wolfram
With[{n = 10},
  Thread[{ColorData[37] /@ Range[Length[#]], #}] &@tineCircle[
    	dripDrops[{}, Table[{0, 0}, n], 1, "InkDropDetail" -> 5000],
    	{-3, -3}, 4, 2, .1]] //(*iconize:Graphics*)
 Graphics[#, ImageSize -> Tiny](*/iconize*)&
```

![Output](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/output-159.png =94x75)
:::

<h4>Distort polygons with an arbitrary number of tine circles using combCircle</h4>

The <em>combCircle</em> function extends <em>tineCircle</em>'s functionality to allow dragging multiple tines in circles through polygons with a single function call. It takes the following arguments: 

1. A list of polygons, or an empty list representing the canvas, or marbling tank. 
1. A list of centre points of the desired tine circles.
1. A list of radii of the desired tine circles, or a single radius value for all specified tine circles.
1. A list of <em>z</em> parameters, or a single <em>z</em> parameter value. 
1. A list of <em>c</em> parameters, or a single <em>c</em> parameter value.

The function returns the transformed geometry after applying the specified tine circle transformations. 

Trace a tine circle through a stack of drops: {codetext}

:::cell hide=input
```wolfram
combCircle[(*iconize:dripDrops*)dripDrops[{},
Table[{0, 0}, 10], 1, "InkDropDetail" -> 1000](*/iconize*), {{-3, -3}},
   3, 2, .1] //(*iconize:Graphics*)Graphics[{
Thread[{
Map[
ColorData[22],
Range[
Length[#]]], #}], Dashed,
Circle[{-3, -3}, 3]}](*/iconize*)&
```

![Output](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/output-170.png =345x345)
:::

Comb tine circles through a stack of drops: {codetext}

:::cell hide=input
```wolfram
combCircle[(*iconize:dripDrops*)dripDrops[{},
Table[{5, 0}, 10], 1, "InkDropDetail" -> 2000](*/iconize*),(*iconize:Table*)Table[{0, 0}, 20](*/iconize*),(*iconize:Subdivide*)Subdivide[
  3, 10, 19](*/iconize*), 2, .1] //(*iconize:Graphics*)Graphics[
Thread[{
Map[
ColorData[17],
Range[
Length[#]]], #}]](*/iconize*)&
```

![Output](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/output-173.png =314x296)
:::

Trace tine circles in alternating directions through a stack of drops: {codetext}

:::cell hide=input
```wolfram
With[{n = 10}, combCircle[(*iconize:dripDrops*)dripDrops[{},
Table[{0, 0}, 10], 1, "InkDropDetail" -> 2000](*/iconize*),(*iconize:Table*)Table[{-5, -5}, 20](*/iconize*),(*iconize:Subdivide*)
   Subdivide[3, 10, 19](*/iconize*), 2*(*iconize:Map*)Map[If[
EvenQ[#], 1, -1]& ,
Range[1, 20]](*/iconize*), .1]] //(*iconize:Graphics*)Graphics[
Thread[{
Map[
ColorData[14],
Range[
Length[#]]], #}], ImageSize -> Medium](*/iconize*)&
```

![Output](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/output-176.png =334x334)
:::

Using Module, it's easy to build up scenes by layering ink dripping and tine transformations.

Concentric tine circles in alternating directions through a grid of ink drops: {codetext}

:::cell hide=input
```wolfram
Module[{canvas, combTeeth = 3, nColors = 4, cfIndex = 22, colors,
   verticalTeethPositions, horizontalTeethPositions},
  (*Define a canvas background:*)
  canvas =(*iconize:Map*)Map[inkDrop[#, 1/10, 100]& ,
Tuples[
Subdivide[-1, 1, 10 - 1], {2}]](*/iconize*);
  (*Comb the ink in concentric circles:*)
  canvas =
   combCircle[canvas,(*iconize:Table*)Table[{0, 0}, combTeeth](*/iconize*),
    Subdivide[0, 1, combTeeth - 1], .5*(*iconize:Map*)Map[If[
EvenQ[#], 1, -1]& ,
Range[combTeeth]](*/iconize*), .1];
  (*Define ink drop colors:*)
  colors =(*iconize:Take*)Take[
Flatten[
Table[
Map[
ColorData[cfIndex],
Range[nColors]],
Ceiling[Length[canvas]/nColors]]],
Length[canvas]](*/iconize*);
  (*Thread colors and graphics:*)
  Thread[{colors, canvas}]
  ] //(*Plot the result:*)Graphics
```

![Output](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/output-180.png =344x344)
:::

Trace tine circles centred on equally spaced points around a circle, alternating clockwise and counterclockwise directions through a stack of ink drops: {codetext}

:::cell hide=input
```wolfram
Module[{n = 10, centers, radii, baseCircleRadius = 3, cf = 21},
  radii = baseCircleRadius*4/5;
  centers = CirclePoints[baseCircleRadius, n];
  (*iconize:Legended*)Legended[#,
SwatchLegend[{
RGBColor[0.3137254901960784, 0.3686274509803922, 0.6470588235294118],

RGBColor[
       0.8627450980392157, 0.403921568627451,
        0.027450980392156862`]}, {"Counter-clockwise", "Clockwise"}]](*/iconize*)&@GraphicsRow[{
     (*iconize:Graphics*)Graphics[
Thread[{
Map[
ColorData[cf],
Range[
Length[#]]], #}]](*/iconize*)&@combCircle[(*iconize:Most*)Most[
dripDrops[{},
Table[{0, 0}, 10], 1, "InkDropDetail" -> 3000]](*/iconize*), centers,
       radii,(*iconize:Map*)Map[If[
EvenQ[#], 1, -1]& ,
Range[1, n]](*/iconize*), .1],
     Graphics[Thread[{(*iconize:Map*)Map[If[
EvenQ[#],
RGBColor[0.3137254901960784, 0.3686274509803922, 0.6470588235294118],

RGBColor[
          0.8627450980392157, 0.403921568627451,
           0.027450980392156862`]]& ,
Range[1, n]](*/iconize*), Thread[Circle[centers, radii]],
        Thread[Text[Range[Length[centers]], 2 centers]]}]]
     }, ImageSize -> 500]] // Rasterize
```

![Output](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/output-183.png =520x185)
:::

Trace tine circles through a stack of ink drops in alternating directions along the arms of a spiral: {codetext}

:::cell hide=input
```wolfram
Module[{n = 8, centers, radii = 1/4,
   baseCircleRadii = Range[1, 3, 1/2], cf = 19},
  centers =
   Flatten[Table[CirclePoints[{r, r*π/3}, n], {r, baseCircleRadii}],
     1];
  (*iconize:Legended*)Legended[#,
SwatchLegend[{
RGBColor[0.3137254901960784, 0.3686274509803922, 0.6470588235294118],

RGBColor[
       0.8627450980392157, 0.403921568627451,
        0.027450980392156862`]}, {"Counter-clockwise", "Clockwise"}]](*/iconize*)&@GraphicsRow[{
     (*iconize:Graphics*)Graphics[
Thread[{
Map[
ColorData[cf],
Range[
Length[#]]], #}]](*/iconize*)&@
      combCircle[(*iconize:dripDrops*)dripDrops[{},
Table[{0, 0}, 10], 1, "InkDropDetail" -> 1500](*/iconize*), centers,
       radii,(*iconize:Map*)Map[If[
EvenQ[#], 1, -1]& ,
Range[1, n Length[baseCircleRadii]]](*/iconize*), .1],
     Graphics[Thread[{(*iconize:Map*)Map[If[
EvenQ[#],
RGBColor[0.3137254901960784, 0.3686274509803922, 0.6470588235294118],

RGBColor[
          0.8627450980392157, 0.403921568627451,
           0.027450980392156862`]]& ,
Range[1, n Length[baseCircleRadii]]](*/iconize*),
        Thread[Circle[centers, radii]],
        Thread[Text[Range[Length[centers]], centers]]}]]
     }, ImageSize -> 500]] // Rasterize
```

![Output](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/output-186.png =520x187)
:::

## Sampling Evenly Distanced Points on Polygon Boundaries for Custom Canvas Design Geometry

To achieve good results with manually prepared canvas geometry, it's good to define polygons using roughly evenly separated points along their boundaries. High-detail polygons defined by a large number of evenly spaced points also deform more fluidly and naturally than low-detail or varying-detail polygons. To ensure polygons are optimally defined for marbling design, it helps to be able to sample evenly spaced points from the boundaries of polygons. We can define a helper function for this.

Sample *n* equally spaced points on the boundary of a polygon: {codetext}

- Based on Henrik Schumacher's answer on the Mathematica &amp; Wolfram Language StackExchange: <a href="https://mathematica.stackexchange.com/a/180931/87521">https://mathematica.stackexchange.com/a/180931/87521</a>

:::cell init
```wolfram
ClearAll[evenlySamplePolygonBoundary]
evenlySamplePolygonBoundary[polygon_Polygon, n_ : Automatic,
  Optional[offset_?NumericQ, 0]] := Module[
   	{points, t, γ, samples},
   	(*Ensure the first and last vertex are the same:*)
   	points =
    If[SameQ[First[#], Last[#]], #, Append[#, First[#]]] &@
     First[polygon];
   	(*Cumulative arc lengths along the boundary of the polygon,
   starting from 0 at the first vertex and increasing along the boundary:*)
   	t = Prepend[Accumulate[Norm /@ Differences[points]], 0.];
   	(*Linear interpolating function between polygon points:*)
   	γ =
    Interpolation[Transpose[{t, points}], InterpolationOrder -> 1,
     PeriodicInterpolation -> True];
   	(*Sampling uniformly:*)
   	samples =
    Most@γ[
      offset +
       Subdivide[γ[[1, 1, 1]], γ[[1, 1, 2]],
        If[n === Automatic, Length[points] - 1, n]]]] /;
  		IntegerQ[n] || SameQ[n, Automatic]
```
:::

Example: Take a high-detail evenly spaced point sample from a low-detail star polygon: {codetext}

:::cell hide=input
```wolfram
Graphics[#, ImageSize -> Small] &@
 Point@evenlySamplePolygonBoundary[ngon[{0, 0}, {5, 2}, 5], 100, 0]
```

![Output](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/output-194.png =175x184)
:::

Let's use this function to generate a striped background as the basis for the next marbling design:

:::cell
```wolfram
stripedBackground =
  NestList[Map[TranslationTransform[{0, .25}], #] &,
   Polygon[evenlySamplePolygonBoundary[
     Polygon[{{0, 0}, {10, 0}, {10, .25}, {0, .25}}], 5000, 0]], 40];
```
:::

Preview the striped background design: {codetext}

:::cell hide=input
```wolfram
(*iconize:Graphics*)Graphics[{
Thread[{
Map[
ColorData[37],
Range[
Length[#]]], #}]},
Sequence[AspectRatio -> True, PlotRange -> Full, ImageSize -> Small]](*/iconize*)&@stripedBackground // Rasterize
```

![Output](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/output-199.png =172x176)
:::

## Simulating Real Marbling Design Techniques

By combining the functions discussed in previous sections, we can generate an infinite variety of marbling patterns, and easily experiment with marbling ideas. We can also reproduce pattern-making techniques used in physical marbling designs.

### Peacock Feathers

The following pattern, sometimes called the <a class="GsEf0r4HiEK6fH_vutb_b EEKKPz0N2Ww3GdmB51Zgq" href="https://marbleart.us/Peacock-Bouquet.htm#:~:text=The%20real%20name%20for%20this,the%20comb%20and%20the%20rake." target="_blank" data-testid="ButtonBoxView" rel="noopener">peacock, bouquet</a>, or scallop shells, is often found in end-paper designs:

![](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/bouquet-2.png =354x442)

<em>Marbled endpaper from Die Nachfolge Christi ed. Ludwig Donin (Vienna ca. 1875) - Wikimedia Commons</em>

Following <a class="GsEf0r4HiEK6fH_vutb_b EEKKPz0N2Ww3GdmB51Zgq" href="https://people.csail.mit.edu/jaffer/Marbling/Scallops" target="_blank" data-testid="ButtonBoxView" rel="noopener">instructions from Aubrey Jaffer's website</a>, we can reproduce this design by combining geometric sine transformations and tine combing, starting with the striped canvas defined previously. The result is very regular, and might benefit from additional displacement from 2D noise for a more natural effect, or from the addition of noise to the tine.

Create a perfect scallop array marbling: {codetext}

:::cell hide=input
```wolfram
Module[{canvas, amplitude, period = 2, fineTeeth = 30,
    scallopTeeth =(*At minimum 4*)4, b = .6, c = .1},
   canvas = stripedBackground;
   amplitude = 11/(scallopTeeth + 2)/2;
   canvas = combLine[canvas,(*iconize:Thread*)Thread[{
Subdivide[0, 10, fineTeeth - 1], 0}](*/iconize*), {0, -1}, b, c];
   (*Wiggle the points left and right along the strokes in a sinusoidal fashion:*)
   canvas =
    Map[{#1 - amplitude*Sin[period*#2], #2} & @@ # &, canvas, {3}];
   (*Comb the ink with a comb whose teeth scallopTeeth span the range xCombRange:*)
   canvas = combLine[canvas,(*iconize:Apply*)Apply[Map[{#, 0}& ,
Subdivide[
SlotSequence[1], scallopTeeth - 1]]& , {0, 10}](*/iconize*), {0, 1},
     b, c];
   (*Un-wiggle the points left and right along the strokes:*)
   canvas =
    Map[{#1 + amplitude*Sin[period*#2], #2} & @@ # &, canvas, {3}];
   (*Wiggle the points left and right along the strokes in the opposite direction:*)
   canvas =
    Map[{#1 + amplitude*Sin[period*#2], #2} & @@ # &, canvas, {3}];
   (*Comb the ink with a comb whose teeth fall halfway between the teeth of the last comb:*)
   canvas = combLine[canvas,(*iconize:Map*)Map[{
Mean[#], 0}& ,
Partition[
Subdivide[0, 10, scallopTeeth - 1], 2, 1]](*/iconize*), {0, 1}, b, c];
   (*Un-wiggle the points left and right along the strokes:*)
   canvas =
    Map[{#1 + amplitude*Sin[-period*#2], #2} & @@ # &, canvas, {3}]
   ] // Graphics[{Thread[{ColorData[37] /@
        Range[Length[#]], #}]},(*iconize:Sequence*)Sequence[
    AspectRatio -> True, PlotRange -> Full, ImageSize -> Large](*/iconize*)] & // Rasterize
```

![Output](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/output-208.png =520x459)
:::

### Combinations of Dripping and Combing

By alternating dripping and combing sequences, we can produce designs resembling ebru marbling. For example, by dripping, combing up and down, then dripping again with different colours:

Create a computational ebru marbling: {codetext}

:::cell hide=input
```wolfram
SeedRandom[1];
Module[{canvas, dropPositions, nForegroundDrops = 50, nColors = 3,
    cfIndex = 42, colors, verticalTeethPositions,
    horizontalTeethPositions},
   (*Define positions at which to drip ink, and dripping order:*)
   dropPositions =(*iconize:Tuples*)Tuples[
Range[-4, 4, 1], {2}](*/iconize*);
   (*Drip drops on a canvas:*)
   canvas =(*iconize:dripDrops*)
    dripDrops[{}, dropPositions, 0.5, "InkDropDetail" -> 5000](*/iconize*);
   (*Comb the ink horizontally (vertical teeth):*)
   verticalTeethPositions =(*iconize:Thread*)Thread[{0,
Subdivide[-5, 5, 10 - 1]}](*/iconize*);
   canvas =
    combLine[canvas, verticalTeethPositions, {1, 0},
     2*(*iconize:Map*)Map[If[
EvenQ[#], 1, -1]& ,
Range[
Length[verticalTeethPositions]]](*/iconize*), .1];
   (*Comb the ink vertically (horizontal teeth):*)
   horizontalTeethPositions =(*iconize:Thread*)Thread[{
Subdivide[-8, 8, 10 - 1], 0}](*/iconize*);
   canvas =
    combLine[canvas, horizontalTeethPositions, {0, 1},
     2*(*iconize:Map*)Map[If[
EvenQ[#], 1, -1]& ,
Range[
Length[horizontalTeethPositions]]](*/iconize*), .1];
   (*Drip two final layers of drops:*)
   canvas =(*iconize:dripDrops*)dripDrops[canvas,
RandomPoint[
RegionUnion[
Map[Apply[Rectangle,
CoordinateBoundingBox[#]]& , canvas]], nForegroundDrops],
RandomReal[{0.1, 2}, nForegroundDrops]](*/iconize*);
   (*Define ink drop colors:*)
   colors =(*iconize:Join*)Join[
Take[
Flatten[
Table[
Map[
ColorData[cfIndex],
Range[nColors]],
Ceiling[Length[dropPositions]/nColors]]],
Length[dropPositions]],
With[{dropPalette = Map[
ColorData[37],
Range[4]]},
RandomChoice[dropPalette, Length[canvas] - Length[dropPositions]]]](*/iconize*);
   (*Thread colors and graphics:*)
   Thread[{colors, canvas}]
   ] //(*Plot the result:*)
  Graphics[#, ImageSize -> Large] & // Rasterize
```

![Output](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/output-213.png =510x480)
:::

## The Marble-Tron: An Interactive Marbling Canvas

Make your own marbling designs with the interactive canvas below.

<h4>Usage:</h4>

- To add a drop of ink to the canvas, click the "Ink" radio button, choose your drop settings using the <em>Drop scale</em> slider.

- By default, the colour selection is random for each ink drop. Click the "Manual" radio button to show manual colour selection tools.

- To trace a tine line through the ink, click the "Tine" radio button, choose your tine settings using the <em>Tine z</em> and <em>Tine c</em> sliders, then click and drag the mouse along the screen. An arrow will follow your mouse pointer, giving you a preview of the tine settings. Release the mouse to apply the tine line to the canvas.

Screen capture of the interactive marbling canvas interface:

![](https://phileasdg.github.io/media/posts/creative-generative-design-with-mathematical-marbling/Screenshot-2024-12-16-at-21.24.33.png =485x658)

The code for the canvas: {codetext}

:::cell
```wolfram
DynamicModule[{dropScale = 50, circleDetail = 2, canvasSize = 500,
  drops = {}, colors = {}, randomizeColors, currentColor,
  displacerCenter(*,centers={}*), tool = "Ink", tineStart, tineEnd,
  z = 70, c = 10, tineArrow = Nothing},
 Column[{
   Button["Clear canvas", drops = {}; colors = {}],
   Labeled[
    RadioButtonBar[Dynamic[tool],
     Thread[{"Ink", "Tine"} -> Text /@ {"Ink", "Tine"}]], Text["Tool:"],
     Left],
   Labeled[
    RadioButtonBar[Dynamic[randomizeColors],
     Thread[{True, False} -> Text /@ {"Random", "Manual"}]],
    Text["Color selection:"], Left],
   Dynamic[
    If[! TrueQ[randomizeColors],
     Labeled[Row[{ColorSlider[Dynamic[currentColor]],
        Button["Random color", currentColor = RandomColor[]]},
       Spacer[10]], Text["Next ink drop color:"], Left],
     Row[{Text["Next ink drop color:"], currentColor}]]],
   Labeled[
    Slider[Dynamic[dropScale], {5, 200, 5}, Appearance -> "Labeled"],
    Text["Drop scale:"], Left],
   Labeled[Slider[Dynamic[z], {0, 100}, Appearance -> "Labeled"],
    Text["Tine z:"], Left],
   Labeled[Slider[Dynamic[c], {0, 100}, Appearance -> "Labeled"],
    Text["Tine c:"], Left],
   EventHandler[
    Dynamic@Graphics[
      Dynamic[Append[Thread[{colors, drops}], tineArrow]],
      Frame -> True, FrameTicks -> False, ImageSize -> Large,
      PlotRange -> canvasSize {{-1, 1}, {-1, 1}}], {"MouseClicked" :>
      If[tool == "Ink", (
        displacerCenter = MousePosition["Graphics"];
        drops =
         Append[Map[marbleDisplace[#, displacerCenter, dropScale] &,
           drops], inkDrop[MousePosition["Graphics"],
           dropScale, (dropScale*circleDetail)^2]];
        colors = Append[colors, currentColor];
        If[TrueQ[randomizeColors], currentColor = RandomColor[]]
        )],
     "MouseDown" :> (tineStart = MousePosition["Graphics"]),
     "MouseDragged" :>
      If[tool == "Tine" && ValueQ[tineStart] &&
        MousePosition["Graphics"] =!=
         None, (tineArrow = {Black,
          Arrow[{tineStart, MousePosition["Graphics"]}]}),
       tineArrow = Nothing],
     "MouseUp" :> If[tool == "Tine" && ValueQ[tineStart], (
        tineEnd = MousePosition["Graphics"];
        drops =
         tineLine[#, MousePosition["Graphics"],
            Normalize[tineEnd - tineStart], z, c] & /@ drops;
        tineArrow = Nothing
        )]}]
   }]]
```
:::

## Conclusion

This exploration into mathematical marbling showcases the power and flexibility of Wolfram Language for generative art exploration, process design, and process implementation. By combining mathematical transformations, we can simulate traditional marbling techniques digitally, opening up endless possibilities for experimentation and creativity.

One advantage of the vector graphics marbling methods explored in this text is that a marbling process will always output a list of polygons, making it easy to pick and modify colour schemes without having to recompute the marbling from scratch. These polygons can also be magnified and exported without loss of detail for prints, or further manually or programmatically manipulated. 

I encourage you to try out these techniques and create your own marbling designs! Happy marbling! 

## Acknowledgements and Sources Cited

### Special Thank You to Aubrey Jaffer

This article would not exist without Aubrey Jaffer's mathematical marbling articles, his kind support, and advice at the 2024 Wolfram Summer School. Aubrey's work provided the foundation for this exploration, and his guidance has been invaluable. Thank you, Aubrey, for your dedication to the art and science of marbling, and for inspiring us to delve deeper into this fascinating subject, and thank you again for presenting your work at the 2024 Wolfram Summer School.

### Sources Cited

- <a href="https://commons.wikimedia.org/wiki/File:Battal_Ebru.jpg">Akcire.14. (2020). Battal Ebru.</a>
- <a href="https://commons.wikimedia.org/wiki/File:Marbled_endpaper_from_Die_Nachfolge_Christi_ed._Ludwig_Donin_(Vienna_ca._1875)_1000ppi_(cropped).png">Aristeas, C. (1875). Marbled endpaper from a copy of Die Nachfolge Christi in vier Büchern von Thomas von Kempis.</a>
- <a href="https://people.csail.mit.edu/jaffer/Marbling/Mathematics">Jaffer, A. (n.d.). The Mathematics of Marbling. Retrieved 26 August 2024</a>
- <a href="https://doi.org/10.1109/MCG.2011.51">Shufang Lu, Jaffer, A., Xiaogang Jin, Hanli Zhao, &amp; Xiaoyang Mao. (2012). Mathematical Marbling. IEEE Computer Graphics and Applications, 32(6), 26–35.</a>
- <a href="https://www.skillshare.com/es/blog/suminagashi-aprende-el-arte-del-marmoleado-de-papel-japones/">Turner, E. (2022, April 13). Suminagashi: Aprende el arte del marmoleado de papel japonés. Skillshare Blog.</a>
