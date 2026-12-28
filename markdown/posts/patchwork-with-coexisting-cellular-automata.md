---
title: Patchwork with Coexisting Cellular Automata
date: 2026-01-17T16:53
tags:
  - Art
  - Cellular Automata
  - Complex Systems
  - Modelling
  - Programming
  - Wolfram Language
  - Work at Wolfram
thumbnail: media/posts/patchwork-with-coexisting-cellular-automata/banner-2.png
date_published: 2026-01-17T16:53:32+01:00
date_modified: 2026-01-17T21:12:55+01:00
---

**Note: **This post was originally a short technical article I shared on the Wolfram Community forum. The code is included here, ready to copy. You can also see the [original post](https://community.wolfram.com/t/patchwork-with-coexisting-cellular-automata/26355). 

## Introduction

At the 2025 Wolfram Summer School, while advising on a project about collaborative decision-making using cellular automata (CAs), I spent some time thinking up different possible setups to get CA rules to interact with each other and perform "negotiations". We considered several setups, including using CA state cells to represent a distribution of opinions in a society, and tried various schemes in an attempt to evolve rules that would reliably yield "consensus" states.

One approach that I did not have time to dive into but that showed promise was to represent agents as rules confined to specific, strictly different regions in space, but able to interact with each other where their boundaries touch or are close to one another. Setups like this will be the subject of this short essay.

Here's a teaser of what we're working toward: Programs that operate on cellular automaton state arrays by applying a list of cellular automata rules to a list of non-overlapping regions of the state, such that each defined region is subject to its own dynamics, determined both by the region's assigned rule and the dynamics near the region boundary.

:::cell hide=input
```wolfram
With[
 (*Define params:*)
 {simDuration = 100,
  rules = ({#1, {2, 1}, {1, 1}} &) /@ {806, 552, 857},
  init = SparseArray[ConstantArray[0, {101, 101}]],
  domainMasks =
   ArrayPad[DiskMatrix[20], 30] + ArrayPad[DiskMatrix[30], 20] +
    ArrayPad[DiskMatrix[40], 10],
  cf = ColorData[10]},

 (*Prepare the background and legend:*)
 {background =
   Colorize[domainMasks,
    ColorRules ->
     Prepend[Thread[# -> cf /@ #] &@Range[Length[rules]],
      0 -> LightGray](*ColorFunction->(cf[1+Length[rules]*#]&)*)],
  legend = SwatchLegend[cf /@ Range[Length[rules]], rules]},

 (*Compute trajectory:*)
 {traj = CoexistingCellularAutomata[
    	(*List of rules:*)rules,
    	(*Domain masks:*)domainMasks,
    	(*Initial state:*)init,
    	(*Number of steps:*)simDuration,
    	"GlobalMaskFunction" -> (ArrayPad[DiskMatrix[40], 10] &),
    	"GlobalMaskValueFunction" -> (0 &)
    ]},

 (*Animate trajectory frames:*)
 ListAnimate[Map[
   Labeled[Image[
      ImageCompose[
       background,
       {RemoveBackground[Image[1 - #], White], .5}],
      ImageSize -> Medium],
     legend, Right] &, traj]]
 ]
```

![](https://phileasdg.github.io/media/posts/patchwork-with-coexisting-cellular-automata/cellsetup.gif =559x406)
:::

## Cellular automata with custom boundary conditions

We'll work our way up to CAs operating in parallel on non-overlapping regions of space. But first, it'll be helpful to review some of the basics. 

### One-dimensional CAs

#### Natively supported CA boundary conditions

In Wolfram Language, cellular automata default to having periodic boundary conditions.

Elementary cellular automaton trajectory with periodic boundary conditions: {codetext}

:::cell hide=input
```wolfram
ArrayPlot[CellularAutomaton[28, ArrayPad[{1}, 50], 100],
 ImageSize -> Small]
```

![](https://phileasdg.github.io/media/posts/patchwork-with-coexisting-cellular-automata/Screenshot-2026-01-17-at-11.31.52.png =280x281)
:::

Notice the ripple cascade that wraps around horizontal space as it leaves to the right and simultaneously enters to the left.

The natively supported alternative to periodic boundary conditions in the CellularAutomaton function is to have CAs running on an infinite canvas.

Elementary cellular automaton trajectory on an infinite canvas: {codetext}

:::cell hide=input
```wolfram
ArrayPlot[CellularAutomaton[28, {{1}, 0}, 100], ImageSize -> Small]
```

![](https://phileasdg.github.io/media/posts/patchwork-with-coexisting-cellular-automata/Screenshot-2026-01-17-at-11.33.15.png =280x281)
:::

Here, the width of the state array is not fixed. In this case, the ripple cascade simply propagates outwards forever, uninterrupted.

The system we are envisioning requires that we implement custom boundary conditions, which there is no built-in support for at the moment as far as I can tell. So how can we get there?

#### Confining CAs to regions in space

To confine a rule to a spatial region within a CA state, the simplest general approach I can think of is to apply the rule to the full state, but discard all changes to the state outside the rule's assigned region using a region mask. For example:

Trajectory of a rule 30 CA confined to a small region of the simulation space: {codetext}

:::cell hide=input
```wolfram
With[{steps = 100, rule = 30,
  ruleRegionMask = ArrayPad[ConstantArray[1, 21], 40],
  init = ArrayPad[{1}, 50]},
 (*Make a spacetime plot of the trajectory:*)
 ArrayPlot[NestList[
    (*Compute the next CA state:*)
    (*
    1. Multiply the new state by the rule region mask,
    2. multiply the negative of the rule region mask by the initial state,
    3. Sum the resulting arrays:*)
    (CellularAutomaton[rule, #]*
        ruleRegionMask) + (#*(1 - ruleRegionMask)) &, init, steps] +
   Table[ruleRegionMask, steps + 1],
  ColorRules -> {0 -> White, 1 -> StandardGreen, 2 -> Black},
  ImageSize -> Small]]
```

![](https://phileasdg.github.io/media/posts/patchwork-with-coexisting-cellular-automata/Screenshot-2026-01-17-at-11.34.19.png =280x282)
:::

In the plot above, the green region represents the spatial domain of the automaton rule. Changes made to the state by the rule will only take effect inside the green region. 

Proceeding this way means that although the green automaton is unable to make changes to cells outside the green region, green region cells near the border still "sense", and are affected by the state of cells on the other side of the border. If a green-region cell's neighbourhood contains cells from different regions, those cell states are used to determine the new cell state just as they would usually be. What this achieves is making the automaton region boundaries porous by default. The dynamics in the green region are affected by the local dynamics outside of the green region.

In the present example, the background is held constant and uniform. But there's no reason it has to be. If the background were heterogeneous and dynamic, our setup would work just as well, though the dynamics in the green region would  be different as the state evolution would be subject to different kinds of interference from local background activity. We'll return to this point later.

Another important clarification is that while in the simulations above, the chosen rule is confined to a region with a constant spatial boundary, the simulation itself is still operating in a periodic space. This distinction is essential because it means that cells on the periphery of the state array are still considered adjacent to cells on their opposite sides. In the example above, the left and right sides of the state array are still glued together. If a rule's assigned region were to span from one end of the state to the other, it would be possible for event cascades to wrap around.

Trajectory of a rule 30 CA confined to a region that wraps around the periodic boundaries of the simulation space: {codetext}

:::cell hide=input
```wolfram
With[
 {steps = 100, rule = 30,
  ruleRegionMask = 1 - ArrayPad[ConstantArray[1, 20], 40]},
 {init = ConstantArray[1, 100]*ruleRegionMask},
 (*Make a spacetime plot of the trajectory:*)
 ArrayPlot[NestList[
    (*Compute the next CA state:*)
    (CellularAutomaton[rule, #]*
        ruleRegionMask) + (#*(1 - ruleRegionMask)) &, init, steps] +
   Table[ruleRegionMask, steps + 1],
  ColorRules -> {0 -> White, 1 -> StandardGreen, 2 -> Black},
  ImageSize -> Small]]
```

![](https://phileasdg.github.io/media/posts/patchwork-with-coexisting-cellular-automata/Screenshot-2026-01-17-at-11.35.45.png =280x282)
:::

#### Removing spatial periodicity

To also get rid of the periodic boundary conditions of the space itself, my suggestion is a bit hacky but functional: Pad any starting CA state with enough zeros in all directions to prevent periodic interaction at the edges of the state array, compute the next step, and trim the resulting array so as to recover the original dimensions. Repeat as needed. Padding by the automaton neighbourhood range is easy and guaranteed to be enough (the minimum required padding depends on the neighbourhood used by automata in the simulation, so I won't discuss it here). 

Cellular automaton trajectory with a rule 30 CA confined to a visually identical region as in the previous example, but that does not wrap around the periodic boundaries of the simulation space: {codetext}

:::cell hide=input
```wolfram
Module[
 {steps = 100, rule = 30, neighbourhoodSize = 3, init, ruleRegionMask},

 (*Define the rule region mask and initial state:*)
 ruleRegionMask = 1 - ArrayPad[ConstantArray[1, 20], 40];
 init = ConstantArray[1, 100]*ruleRegionMask;

 (*Pad the region mask:*)
 ruleRegionMask = ArrayPad[ruleRegionMask, neighbourhoodSize];

 (*Make a spacetime plot of the trajectory:*)
 ArrayPlot[NestList[
    (*Compute the next CA state, padding, then trimming,
    to simulate constant 0 boundary conditions:*)
    ArrayPad[
      (CellularAutomaton[rule, #]*
           ruleRegionMask) + (#*(1 - ruleRegionMask)) &@
       ArrayPad[#, neighbourhoodSize], -neighbourhoodSize] &, init,
    steps] +
   Table[ArrayPad[ruleRegionMask, -neighbourhoodSize], steps + 1],
  ColorRules -> {0 -> White, 1 -> StandardGreen, 2 -> Black},
  ImageSize -> Small]]
```

![](https://phileasdg.github.io/media/posts/patchwork-with-coexisting-cellular-automata/Screenshot-2026-01-17-at-11.36.30.png =280x281)
:::

Now, on the left and right sides of the state array, the background is effectively taken to be all zeros, so the rightmost cascade can never wrap around to the left, and the simulation space is fixed. In this specific case, the change also causes both green regions to start with the same initial conditions. As the neighbours to the left of the leftmost cell of each green region at t=0 are now considered to be zero, the initial conditions cause two cascades instead of one.

We chose to have uniform and constant zero boundary conditions for the entire simulation space, but as before, we could have done otherwise. Here is an example in which these boundary conditions are made random and dynamic.

Rule 30 CA trajectory confined to a region subject to random and dynamic boundary conditions: {codetext}

:::cell hide=input
```wolfram
Module[
 {steps = 100, rule = 30, neighbourhoodSize = 3,
  init, ruleRegionMask, spaceBoundaryMask, spaceBoundaryConditions},

 (*Define the rule region mask and initial state:*)
 ruleRegionMask = 1 - ArrayPad[ConstantArray[1, 20], 40];
 init = ConstantArray[1, 100]*ruleRegionMask;

 (*Pad the region mask:*)
 ruleRegionMask = ArrayPad[ruleRegionMask, neighbourhoodSize];

 (*Define a space boundary mask and random simulation space boundary conditions:*)
 spaceBoundaryMask =
  ArrayPad[ConstantArray[0, Dimensions[init]], neighbourhoodSize, 1];
 spaceBoundaryConditions :=
  spaceBoundaryMask*RandomInteger[1, Dimensions[spaceBoundaryMask]];

 (*Make a spacetime plot of the trajectory:*)
 ArrayPlot[NestList[
    (*Compute the next CA state,
    applying the specified boundary conditions:*)
    ArrayPad[
      (CellularAutomaton[rule, # + spaceBoundaryConditions]*
           ruleRegionMask) + (#*(1 - ruleRegionMask)) &@
       ArrayPad[#, neighbourhoodSize], -neighbourhoodSize] &, init,
    steps] +
   Table[ArrayPad[ruleRegionMask, -neighbourhoodSize], steps + 1],
  ColorRules -> {0 -> White, 1 -> StandardGreen, 2 -> Black},
  ImageSize -> Small]]
```

![](https://phileasdg.github.io/media/posts/patchwork-with-coexisting-cellular-automata/Screenshot-2026-01-17-at-11.37.05.png =280x281)
:::

Here, the states of the cells that make up the boundary change at random, affecting the dynamics of the green automaton, although the boundary itself does not move around. The boundary is fixed in space, but not fixed in state.

### Two-dimensional CAs

Now that we've established some techniques for confining 1D cellular automata to specific regions, the natural next step is to apply these ideas to 2D CAs. Good news! The techniques we just discussed for 1D CAs work just as well in 2D, and even in higher dimensions.

Here's a setup in two dimensions that confines a totalistic 9-neighbour CA to a square region of the simulation space.

Dynamics of a totalistic 9-neighbor CA confined to a square region of the simulation space: {codetext}

:::cell hide=input
```wolfram
With[{
  rule = {10, {2, 1}, {1, 1}},
  init = ArrayPad[ConstantArray[1, {10, 10}], 45],
  ruleRegionMask = ArrayPad[ConstantArray[1, {50, 50}], 25]},
 ListAnimate[
  Map[ArrayPlot[# + ruleRegionMask,
     ColorRules -> {0 -> White, 1 -> StandardGreen, 2 -> Black},
     ImageSize -> Small] &, NestList[
    (*Compute the next CA state:*)
    (*
    1. Multiply the new state by the rule region mask,
    2. multiply the negative of the rule region mask by the initial state,
    3. Sum the resulting arrays:*)
    (CellularAutomaton[rule, #]*
        ruleRegionMask) + (#*(1 - ruleRegionMask)) &, init, 30]]]]
```

![](https://phileasdg.github.io/media/posts/patchwork-with-coexisting-cellular-automata/squaresetup.gif =280x280)
:::

Just as before:

- The green region represents the spatial domain of the automaton rule. 

- The boundary is porous, so nearby activity outside the green region can affect green region dynamics.

- The boundary conditions for the whole simulation space are still periodic by default, but can be fixed or controlled using the masking techniques I described for 1D CAs.

Since the green region is determined by a binary mask array, we can easily try almost any setup you can think of painting out on a canvas. In the next few examples, I use a region with an inner isolated part with constant zero boundary conditions, and an outer part that connects every edge of the simulation window. The inner part will be undisturbed by any changes to the global, simulation space boundary conditions, so its dynamics can be thought of as a control in our experiments.

Here's a setup where the green region allows the dynamics to wrap around along each axis.

Totalistic 9-neighbor CA dynamics constrained to a region with an isolated central component subject to fixed zero boundary conditions, and a surrounding component subject to the periodic boundary conditions of the simulation space: {codetext}

:::cell hide=input
```wolfram
With[{
  rule = {10, {2, 1}, {1, 1}},
  init =
   ReplacePart[
    ArrayPad[
     ConstantArray[1, {11, 11}], {{45, 45}, {15, 75}}], {51, 51} -> 1],
  ruleRegionMask =
   Clip[Dilation[CrossMatrix[50], 10] +
      ArrayPad[ConstantArray[1, {41, 41}], 30]] -
    ArrayPad[ConstantArray[1, {31, 31}], 35] +
    ArrayPad[ConstantArray[1, {21, 21}], 40]},
 ListAnimate[
  Map[ArrayPlot[# + ruleRegionMask,
     ColorRules -> {0 -> White, 1 -> StandardGreen, 2 -> Black},
     ImageSize -> Small] &, NestList[
    (*Compute the next CA state:*)
    (*
    1. Multiply the new state by the rule region mask,
    2. multiply the negative of the rule region mask by the initial state,
    3. Sum the resulting arrays:*)
    (CellularAutomaton[rule, #]*
        ruleRegionMask) + (#*(1 - ruleRegionMask)) &, init, 100]]]]
```

![](https://phileasdg.github.io/media/posts/patchwork-with-coexisting-cellular-automata/crosssetupperiodic.gif =300x300)
:::

You can think of the space as wrapping around a torus like this:

:::cell hide=input
```wolfram
ParametricPlot3D[{(2 + Cos[v]) Cos[u], (2 + Cos[v]) Sin[u],
  Sin[v]}, {u, 0, 2 Pi}, {v, 0, 2 Pi}, Mesh -> None,
 PlotStyle -> Texture[Import["https://phileasdg.github.io/media/posts/patchwork-with-coexisting-cellular-automata/code-torus-texture.png"]],
 PerformanceGoal -> "Quality", Axes -> False, Boxed -> False,
 PlotRangePadding -> None, PlotRange -> All]
```

![](https://phileasdg.github.io/media/posts/patchwork-with-coexisting-cellular-automata/Screenshot-2026-01-17-at-11.45.55.png =225x205)
:::

Here's a setup with the same green region specification, but with constant zero boundary conditions applied to the simulation space.

Totalistic 9-neighbor CA dynamics constrained to a region with an isolated central component subject to fixed zero boundary conditions, and a surrounding component also subject to fixed boundary conditions: {codetext}

:::cell hide=input
```wolfram
Module[
 {steps = 100, rule = {10, {2, 1}, {1, 1}}, paddingRange = 1,
  init, ruleRegionMask, spaceBoundaryMask, spaceBoundaryConditions},

 (*Define the rule region mask and initial state:*)
 ruleRegionMask =
  Clip[Dilation[CrossMatrix[50], 10] +
     ArrayPad[ConstantArray[1, {41, 41}], 30]] -
   ArrayPad[ConstantArray[1, {31, 31}], 35] +
   ArrayPad[ConstantArray[1, {21, 21}], 40];
 init = ReplacePart[
   ArrayPad[
    ConstantArray[1, {11, 11}], {{45, 45}, {15, 75}}], {51, 51} -> 1];

 (*Pad the region mask:*)
 ruleRegionMask = ArrayPad[ruleRegionMask, paddingRange];

 (*Define a space boundary mask and random simulation space boundary conditions:*)
 spaceBoundaryMask =
  ArrayPad[ConstantArray[0, Dimensions[init]], paddingRange, 1];
 spaceBoundaryConditions =
  spaceBoundaryMask*ConstantArray[0, Dimensions[spaceBoundaryMask]];

 (*Make a spacetime plot of the trajectory:*)
 ListAnimate[Map[
   ArrayPlot[# + ArrayPad[ruleRegionMask, -paddingRange],
     ColorRules -> {0 -> White, 1 -> StandardGreen, 2 -> Black},
     ImageSize -> Small] &,
   NestList[
    (*Compute the next CA state,
    applying the specified boundary conditions:*)
    ArrayPad[
      (CellularAutomaton[rule, # + spaceBoundaryConditions]*
           ruleRegionMask) + (#*(1 - ruleRegionMask)) &@
       ArrayPad[#, paddingRange], -paddingRange] &, init, steps]]]]
```

![](https://phileasdg.github.io/media/posts/patchwork-with-coexisting-cellular-automata/crosssetupconstantzero-2.gif =280x280)
:::

Setting constant zero boundary conditions turns the boundaries of the simulation window into smooth, solid, impenetrable walls, preventing the dynamics of the green CA from wrapping around.

Finally, here's an example in which these boundary conditions are made random and dynamic.

Totalistic 9-neighbor CA dynamics constrained to a region with an isolated central component subject to fixed zero boundary conditions, and a surrounding component subject to random dynamic boundary conditions: {codetext}

:::cell hide=input
```wolfram
Module[
 {steps = 100, rule = {10, {2, 1}, {1, 1}}, paddingRange = 1,
  init, ruleRegionMask, spaceBoundaryMask, spaceBoundaryConditions},

 (*Define the rule region mask and initial state:*)
 ruleRegionMask =
  Clip[Dilation[CrossMatrix[50], 10] +
     ArrayPad[ConstantArray[1, {41, 41}], 30]] -
   ArrayPad[ConstantArray[1, {31, 31}], 35] +
   ArrayPad[ConstantArray[1, {21, 21}], 40];
 init = ReplacePart[
   ArrayPad[
    ConstantArray[1, {11, 11}], {{45, 45}, {15, 75}}], {51, 51} -> 1];

 (*Pad the region mask:*)
 ruleRegionMask = ArrayPad[ruleRegionMask, paddingRange];

 (*Define a space boundary mask and random simulation space boundary conditions:*)
 spaceBoundaryMask =
  ArrayPad[ConstantArray[0, Dimensions[init]], paddingRange, 1];
 spaceBoundaryConditions :=
  spaceBoundaryMask*RandomInteger[1, Dimensions[spaceBoundaryMask]];

 (*Make a spacetime plot of the trajectory:*)
 ListAnimate[Map[
   ArrayPlot[# + ArrayPad[ruleRegionMask, -paddingRange],
     ColorRules -> {0 -> White, 1 -> StandardGreen, 2 -> Black},
     ImageSize -> Small] &,
   NestList[
    (*Compute the next CA state,
    applying the specified boundary conditions:*)
    ArrayPad[
      (CellularAutomaton[rule, # + spaceBoundaryConditions]*
           ruleRegionMask) + (#*(1 - ruleRegionMask)) &@
       ArrayPad[#, paddingRange], -paddingRange] &, init, steps]]]]
```

![](https://phileasdg.github.io/media/posts/patchwork-with-coexisting-cellular-automata/crosssetupdynamicrandom.gif =301x301)
:::

In this last case, the dynamics in the outer part appear quite random.

### Three dimensions and above

Just to show that it's possible, here's a complicated 3D example using a state generated by another 3D CA as the automaton region mask.

Dynamics of a 3D CA confined to a complex 3D region: {codetext}

:::cell hide=input
```wolfram
Module[
 {steps = 20, rule = {14, {2, 1}, {1, 1, 1}}, paddingRange = 1,
  init, ruleRegionMask, spaceBoundaryMask, spaceBoundaryConditions},

 (*Define the rule region mask and initial state:*)
 ruleRegionMask = CellularAutomaton[rule, {{{{1}}}, 0}, {{{10}}}];
 init = ReplacePart[
   ConstantArray[0,
    Dimensions[ruleRegionMask]], {{1, -1, 1} -> 1, {1, -6, 6} -> 1}];

 (*Pad the region mask:*)
 ruleRegionMask = ArrayPad[ruleRegionMask, paddingRange];

 (*Define a space boundary mask and random simulation space boundary conditions:*)
 spaceBoundaryMask =
  ArrayPad[ConstantArray[0, Dimensions[init]], paddingRange, 1];
 spaceBoundaryConditions =
  spaceBoundaryMask*ConstantArray[0, Dimensions[spaceBoundaryMask]];

 (*Make a spacetime plot of the trajectory:*)
 ListAnimate[Map[
   ArrayPlot3D[# + ArrayPad[ruleRegionMask, -paddingRange],
     ColorRules -> {0 | 0. -> White, 1 | 1. -> StandardGreen,
       2 | 2. -> Black}, ImageSize -> Small] &,
   NestList[
    (*Compute the next CA state,
    applying the specified boundary conditions:*)
    ArrayPad[
      (CellularAutomaton[rule, # + spaceBoundaryConditions]*
           ruleRegionMask) + (#*(1 - ruleRegionMask)) &@
       ArrayPad[#, paddingRange], -paddingRange] &, init, steps]],
  AnimationRunning -> False]]
```

![](https://phileasdg.github.io/media/posts/patchwork-with-coexisting-cellular-automata/3Dsetup.gif =300x326)
:::

And here's a simulation of the process in six dimensions, just for fun, although there's no longer a simple way to visualize its output, so all I'll show you is this preview of the final state array: 

:::cell hide=input
```wolfram
Module[
  {steps = 1, rule = {14, {2, 1}, Table[1, 6]}, paddingRange = 1,
   init, ruleRegionMask, spaceBoundaryMask, spaceBoundaryConditions},

  (*Define the rule region mask and initial state:*)
  ruleRegionMask =
   CellularAutomaton[rule, RandomInteger[1, Table[3, 6]], {{{20}}}];
  init =
   ReplacePart[ConstantArray[0, Dimensions[ruleRegionMask]],
    RandomInteger[3, 6] -> 1];

  (*Pad the region mask:*)
  ruleRegionMask = ArrayPad[ruleRegionMask, paddingRange];

  (*Define a space boundary mask and random simulation space boundary conditions:*)
  spaceBoundaryMask =
   ArrayPad[ConstantArray[0, Dimensions[init]], paddingRange, 1];
  spaceBoundaryConditions =
   spaceBoundaryMask*ConstantArray[0, Dimensions[spaceBoundaryMask]];

  (*Make a spacetime plot of the trajectory:*)
  NestList[
   (*Compute the next CA state,
   applying the specified boundary conditions:*)
   ArrayPad[
     (CellularAutomaton[rule, # + spaceBoundaryConditions]*
          ruleRegionMask) + (#*(1 - ruleRegionMask)) &@
      ArrayPad[#, paddingRange], -paddingRange] &, init, steps]
  ] // Short
```

```wolfram-output media/posts/patchwork-with-coexisting-cellular-automata/data/output-14.wl
{{{<<1>>},{<<1>>},{{<<1>>},{{<<1>>},<<1>>,{{{0,0,0},{0,0,0},{0,0,0}},<<1>>,<<1>>}},{<<1>>}}},{<<1>>}}
```
:::

### Bonus: miscellaneous interesting examples

#### Mazes

Generate a maze to use as a mask: {codetext}

:::cell hide=input
```wolfram
SeedRandom[0];
maze = With[{dims = {10, 10}, s = 40},
   1 - ImageData[
     Binarize[
      ImageCrop[
       ColorConvert[
        Rasterize[
         Graph[FindSpanningTree[
           GridGraph[dims,
            EdgeWeight ->
             RandomReal[10, (2 Times @@ dims) - Total[dims]]]],
          {BaseStyle -> {Directive[Black, EdgeForm[], Opacity[1]]},
           VertexShapeFunction -> (Rectangle[#1 + First[dims]/s, #1 -
                Last[dims]/s] &),
           EdgeShapeFunction -> (Rectangle[#1[[1]] +
                First[dims]/s, #1[[2]] - Last[dims]/s] &)},
          ImageSize -> Medium, PlotRangePadding -> None],
         RasterSize -> {101, 101}], "Grayscale"]]]]];

ArrayPlot[maze, ImageSize -> Small]
```

![](https://phileasdg.github.io/media/posts/patchwork-with-coexisting-cellular-automata/Screenshot-2026-01-17-at-11.53.16.png =280x285)
:::

Compute the trajectory of a 9-neighbour 2D totalistic CA confined by the mask: {codetext}

:::cell hide=input
```wolfram
Module[
 {steps = 200, rule = {10(*RandomInteger[511]*2*), {2, 1}, {1, 1}},
  paddingRange = 1,
  init, ruleRegionMask, spaceBoundaryMask, spaceBoundaryConditions},

 (*Define the rule region mask and initial state:*)
 ruleRegionMask = maze;
 init = ReplacePart[
   ConstantArray[0, Dimensions[ruleRegionMask]], {3, 2} -> 1];

 (*Pad the region mask:*)
 ruleRegionMask = ArrayPad[ruleRegionMask, paddingRange];

 (*Define a space boundary mask and random simulation space boundary conditions:*)
 spaceBoundaryMask =
  ArrayPad[ConstantArray[0, Dimensions[init]], paddingRange, 1];
 spaceBoundaryConditions =
  spaceBoundaryMask*ConstantArray[0, Dimensions[spaceBoundaryMask]];

 (*Make a spacetime plot of the trajectory:*)
 ListAnimate[Map[
   ArrayPlot[# + ArrayPad[ruleRegionMask, -paddingRange],
     ColorRules -> {0 | 0. -> White, 1 | 1. -> StandardGreen,
       2 | 2. -> Black}, ImageSize -> Small] &,
   NestList[
    (*Compute the next CA state,
    applying the specified boundary conditions:*)
    ArrayPad[
      (CellularAutomaton[rule, # + spaceBoundaryConditions]*
           ruleRegionMask) + (#*(1 - ruleRegionMask)) &@
       ArrayPad[#, paddingRange], -paddingRange] &, init, steps]]]]
```

![](https://phileasdg.github.io/media/posts/patchwork-with-coexisting-cellular-automata/mazesetup.gif =300x300)
:::

#### Other complex shapes

Define an organic shape to use as a mask: {codetext}

:::cell hide=input
```wolfram
inkFlower = 1 - ImageData[ImageResize[Binarize[Import["https://phileasdg.github.io/media/posts/patchwork-with-coexisting-cellular-automata/code-flower-mask-source.png"]], 100]];
ArrayPlot[inkFlower, ImageSize -> Small]
```

![](https://phileasdg.github.io/media/posts/patchwork-with-coexisting-cellular-automata/Screenshot-2026-01-17-at-11.55.53.png =280x291)
:::

Compute the trajectory of a 9-neighbour 2D totalistic CA confined by the mask: {codetext}

:::cell hide=input
```wolfram
Module[
 {steps = 200, rule = {10(*RandomInteger[511]*2*), {2, 1}, {1, 1}},
  paddingRange = 1,
  init, ruleRegionMask, spaceBoundaryMask, spaceBoundaryConditions},

 (*Define the rule region mask and initial state:*)
 ruleRegionMask = maze;
 init = ReplacePart[
   ConstantArray[0, Dimensions[ruleRegionMask]], {3, 2} -> 1];

 (*Pad the region mask:*)
 ruleRegionMask = ArrayPad[ruleRegionMask, paddingRange];

 (*Define a space boundary mask and random simulation space boundary conditions:*)
 spaceBoundaryMask =
  ArrayPad[ConstantArray[0, Dimensions[init]], paddingRange, 1];
 spaceBoundaryConditions =
  spaceBoundaryMask*ConstantArray[0, Dimensions[spaceBoundaryMask]];

 (*Make a spacetime plot of the trajectory:*)
 ListAnimate[Map[
   ArrayPlot[# + ArrayPad[ruleRegionMask, -paddingRange],
     ColorRules -> {0 | 0. -> White, 1 | 1. -> StandardGreen,
       2 | 2. -> Black}, ImageSize -> Small] &,
   NestList[
    (*Compute the next CA state,
    applying the specified boundary conditions:*)
    ArrayPad[
      (CellularAutomaton[rule, # + spaceBoundaryConditions]*
           ruleRegionMask) + (#*(1 - ruleRegionMask)) &@
       ArrayPad[#, paddingRange], -paddingRange] &, init, steps]]]]
```

![](https://phileasdg.github.io/media/posts/patchwork-with-coexisting-cellular-automata/flowersetup.gif =300x308)
:::

### Review

In this section, we explored techniques for confining cellular automata to specific spatial regions within a larger CA system. In summary:

- The CellularAutomaton function supports two default boundary conditions, periodic and infinite.

- To confine a CA rule to a specific spatial region, we can apply the rule to the full state, but discard all changes outside the rule's assigned region using a region mask. 

- To remove the periodic boundary conditions of the space itself, we can pad the initial state with enough zeros in all directions to prevent periodic interaction at the edges, compute the next step, and trim the resulting array back to the original dimensions. This effectively simulates constant zero boundary conditions. 

- By controlling the padding values we can set different kinds of global boundary conditions. Padding with ones will simulate uniform and constant one boundary conditions. Padding with zeros and ones in different places will result in non-uniform boundary conditions. In general, boundary conditions must be defined with valid cell states: zero or one for two-state CAs, and zero through *k-1* for *k*-state CAs.

- We can also make the boundary conditions of the simulation space dynamic and heterogeneous, for example, by defining a global boundary mask that frames the simulation window, and setting cells within the boundary it defines to random states at every step of the simulation. Any CA whose spatial domain is close enough to the global boundary mask will see its dynamics affected by the random global boundary conditions.

- These techniques can be applied to 1D and 2D CAs, but also to CAs in higher dimensional spaces.

## Coexisting Cellular Automata: <br>Running CAs in parallel in separate regions of space

### How does it work?

We can use the tools developed above to perform simulations in which several CA rules operate in parallel on non-overlapping regions of the simulation space. I'll refer to simulations like these as Coexisting CAs, and since I'm going to want to experiment with Coexisting CAs a lot, I'll define a *CoexistingCellularAutomata* function to automate the process of setting up and running these simulations. The full function definition can be found in the *Code initialization* section at the end of this essay.

The core steps of the process are: 

1. Define a list of CA rules and an initial state for the entire simulation space.

2. Create an array that specifies the spatial domain for each CA rule, where each cell in the array corresponds to the index of the rule that should be applied in that region.

3. Generate binary masks from the spatial domains array to isolate the regions where each rule should be applied.

4. Define boundary conditions for the overall simulation space, which can be constant or dynamic.

5. Apply the CA rules to their respective domains, clip the results to the domain masks, sum the resulting state arrays, and apply the global boundary conditions.

### Computing a single step of a Coexisting CA simulation

This next code snippet demonstrates the process I settled on in my final implementation to compute a single Coexisting CA simulation step. I've included comments to describe the process alongside the code, and calls to Echo and EchoFunction to show key variables generated or used throughout its execution.

:::cell
```wolfram
With[
  {dims = {10, 10}},
  (*Define a list of rules and an initial state:*)
  {rules = ({#1, {2, 1}, {1, 1}} &) /@ {806, 552},
   init = (*iconize:EchoFunction*)EchoFunction["Initial state:", ArrayPlot[#, ImageSize -> Tiny]& ](*/iconize*)@ReplacePart[
      ConstantArray[1, dims],
      Map[If[EvenQ[#], Floor[#/2], Floor[#/2 + 1]] &, dims] -> 0]},
  (*Define the spatial domains of each rule*)
  {(*spatialDomains is an array where each cell is a positive integer corresponding to the index of the rule in the supplied rule list,
   or zero to define regions that are not the domain of any rule:*)
   spatialDomains =
    (*iconize:EchoFunction*)EchoFunction["Spatial domains array:", ArrayPlot[#, ImageSize -> Tiny]
 & ](*/iconize*)@Array[If[#2 > Last[dims]/2, 2, 1] &, dims]},
  {(*Define domain binary masks using the spatialDomains array:*)
   domainMasks = (*iconize:Echo*)Echo[#, "Binary rule domain masks:"](*/iconize*) &@Map[

      SparseArray[Thread[Position[spatialDomains, #] -> 1],
        Dimensions[init]] &,
      			Range[Length[rules]]],
   (*Define boundary conditions as functions of the state array:*)
   (*Mask along the perimeter of the state array:*)
   globalMask = (1 - ResourceFunction["PerimeterMaskArray"][
         Dimensions[init]] &)[init],
   (*With zeros in the mask region:*)globalMaskValues = (0 &)[init]},
  (*Apply the rules to the state array,
  clip the results to their domain masks,
  take the sum of the resulting state array parts,
  and apply the global boundary conditions:*)
  Total[MapThread[
      CellularAutomaton[#1, init, {{{1}}}] #2 &, {rules,
       domainMasks}]] globalMask + (1 - globalMask) globalMaskValues
  ] // ArrayPlot[#, PlotLegends -> Automatic, ImageSize -> Small] &
```

![](https://phileasdg.github.io/media/posts/patchwork-with-coexisting-cellular-automata/Screenshot-2026-01-17-at-12.03.30.png =600x496)
:::

### Performing a full Coexisting CA simulation

The CoexistingCellularAutomata function makes simulations of interacting CAs quite easy to set up and perform. Let me show you.

I'll start by defining my simulation parameters. For this example, I'll pick 10 rules at random. Each rule domain will be assigned its own colour.

```wolfram
ClearAll[n, cf];
(*The number of rules:*)n = 10;
(*An indexed colour scheme:*)cf = ColorData[98];
```

Pick some 2 colour range 9-neighbour totalistic CA rules at random: {codetext}

:::cell
```wolfram
ClearAll[rules]; SeedRandom[3];
rules = ({#1, {2, 1}, {1, 1}} &) /@ RandomInteger[1023, n]
```

```wolfram-output
{{490, {2, 1}, {1, 1}}, {40, {2, 1}, {1, 1}}, {39, {2, 1}, {1, 1}}, {686, {2, 1}, {1, 1}}, {583, {2, 1}, {1, 1}}, {514, {2, 1}, {1, 1}}, {231, {2, 1}, {1, 1}}, {864, {2, 1}, {1, 1}}, {851, {2, 1}, {1, 1}}, {731, {2, 1}, {1, 1}}}
```
:::

I'll set constant zero initial conditions across the initial state.

Define an initial array representing the state at t=0: {codetext}

:::cell
```wolfram
ClearAll[init];
init = SparseArray[{}, {100, 100}]
```

```wolfram-objects media/posts/patchwork-with-coexisting-cellular-automata/data/output-21.wl
SparseArray | Specified elements: 0 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-21-1.png
```
:::

The spatial domains of each CA rule in the simulation must be specified using a single array of integer values corresponding to indices of the supplied rules in the rule list, or zero, meaning "no rules apply here". 

We can arbitrarily partition the simulation space and assign whichever parts we choose to whichever rules we like. Here, I've used a helper function called *generateVoronoiCASpatialDomains* (defined in the *Code initialization* section at the end of this essay) to generate the rule domain definitions array.

Define the spatial domains of each rule in the simulation space: {codetext}

```wolfram
ClearAll[domainMasks]; SeedRandom[0];
domainMasks = generateVoronoiCASpatialDomains[n, {100, 100}];
```

Preview the domain masks: {codetext}

:::cell
```wolfram
ClearAll[background]
background = Colorize[domainMasks, ColorFunction -> (cf[1 + n*#] &)]
```

![](media/posts/patchwork-with-coexisting-cellular-automata/code-output-25.png =100x100)
:::

To perform a simulation, simply supply the list of rules, domain mask, initial state, and number of steps to the CoexistingCellularAutomata function.

Perform a simulation using CoexistingCellularAutomata: {codetext}

:::cell
```wolfram
ClearAll[traj]
traj = CoexistingCellularAutomata[
   	(*List of rules:*)rules,
   	(*Domain masks:*)domainMasks,
   	(*Initial state:*)init,
   	(*Number of steps:*)100];

Shallow[traj]
```

```wolfram-objects media/posts/patchwork-with-coexisting-cellular-automata/data/output-23.wl list
SparseArray | Specified elements: 0 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-23-1.png
SparseArray | Specified elements: 4201 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-23-2.png
SparseArray | Specified elements: 2937 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-23-3.png
SparseArray | Specified elements: 4316 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-23-4.png
SparseArray | Specified elements: 3166 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-23-5.png
96 more
```
:::

The result is a list of arrays representing the sequence of Coexisting CA states, each of which we can plot to make the frames of an animation of the full simulation trajectory.

Animate the resulting simulation of interacting CAs, using the masks to colour the frames: {codetext}

:::cell
```wolfram
With[{legend = SwatchLegend[cf /@ Range[n], rules]}, ListAnimate[Map[
   Labeled[Image[
      ImageCompose[
       background,
       {RemoveBackground[Image[#], White], .5}],
      ImageSize -> Medium],
     legend, Right] &, traj]]]
```

![](https://phileasdg.github.io/media/posts/patchwork-with-coexisting-cellular-automata/voronoisetup-2.gif =650x473)
:::

### Using images as Coexisting CA domain masks

The CoexistingCellularAutomata function works with arbitrary valid rule domain definitions. Any array of positive or zero integer values is a valid rule domain mask. This means we can use posterized images as rule domain specifications.

For this next example, I posterized a webcam selfie so as to only have pixel values of 0, 1, or 2 and used the resulting image as the domain mask specification in CoexistingCellularAutomata. In the simulation, these values respectively correspond to neutral territory, the domain of the first rule, and the domain of the second rule. I picked two totalistic 9-neighbour 2D CA rules to use at random:

Define a mask to use in the simulation: {codetext}

:::cell
```wolfram
ClearAll[pictureMask]
pictureMask = With[{img = ImageResize[Import["https://phileasdg.github.io/media/posts/patchwork-with-coexisting-cellular-automata/code-selfie-source.png"], 100, Resampling -> "Nearest"]},
   Image[Binarize[img, .5] + Binarize[img, .6], ImageSize -> Medium]];
ImageAdjust[pictureMask]
```

![](https://phileasdg.github.io/media/posts/patchwork-with-coexisting-cellular-automata/Screenshot-2026-01-17-at-12.15.31.png =302x192)
:::

Set up and run a 20 step simulation with the chosen rules, rule domains defined by the image mask, and an initial condition array made of all zeros: {codetext}

:::cell hide=input
```wolfram
With[
 (*Define parameters of the simulation:*)
 {simDuration = 20,
  rules = ({#1, {2, 1}, {1, 1}} &) /@ {945, 92},
  init = ConstantArray[0, Reverse[ImageDimensions[pictureMask]]],
  domainMasks = Rationalize[(2 - ImageData[pictureMask])],
  cf = ColorData[10]},

 (*Prepare the background and legend:*)
 {background =
   Colorize[domainMasks,
    ColorRules ->
     Prepend[Thread[# -> cf /@ #] &@Range[Length[rules]],
      0 -> LightGray]],
  legend = SwatchLegend[cf /@ Range[Length[rules]], rules]},

 (*Compute trajectory:*)
 {traj = CoexistingCellularAutomata[
    	(*List of rules:*)rules,
    	(*Domain masks:*)domainMasks,
    	(*Initial state:*)init,
    	(*Number of steps:*)simDuration,
    	"GlobalMaskFunction" -> (1 &),
    	"GlobalMaskValueFunction" -> (0 &)
    ]},

 (*Animate trajectory frames:*)
 ListAnimate[Map[
   Labeled[Image[
      ImageCompose[
       background,
       {RemoveBackground[Image[1 - #], White], .5}],
      ImageSize -> Medium],
     legend, Right] &, traj]]
 ]
```

![](https://phileasdg.github.io/media/posts/patchwork-with-coexisting-cellular-automata/picturesetup.gif =671x366)
:::

## Global boundary conditions of Coexisting CA simulations

By default, CoexistingCellularAutomata assumes periodic boundary conditions on the simulation space, as in this trajectory of rule 10 and rule 90, where the leftmost cells of the array interact with the rightmost cells:

:::cell hide=input
```wolfram
SeedRandom[0];
With[
 (*Define params:*)
 {simDuration = 100,
  rules = {10, 90},
  init = RandomInteger[1, 100],
  domainMasks = Join[Table[1, 50], Table[2, 50]],
  cf = ColorData[97]},

 (*Prepare the background and legend:*)
 {background =
   Colorize[{domainMasks},
    ColorRules ->
     Prepend[Thread[# -> cf /@ #] &@Range[Length[rules]],
      0 -> LightGray](*ColorFunction->(cf[1+Length[rules]*#]&)*)],
  legend = SwatchLegend[cf /@ Range[Length[rules]], rules]},

 (*Compute trajectory:*)
 {traj = CoexistingCellularAutomata[
    	(*List of rules:*)rules,
    	(*Domain masks:*)domainMasks,
    	(*Initial state:*)init,
    	(*Number of steps:*)simDuration
    ]},

 (*Make a spacetime plot of the trajectory:*)
 Labeled[Image[ImageCompose[
    ImageAssemble[List /@ Table[background, simDuration + 1]],
    {Image[1 - traj], .5}], ImageSize -> Small], legend, Right]
 ]
```

![](https://phileasdg.github.io/media/posts/patchwork-with-coexisting-cellular-automata/Screenshot-2026-01-17-at-12.29.51.png =251x212)
:::

As a convenience to the end user, CoexistingCellularAutomata also supports specifying global boundary conditions using the *"GlobalMaskFunction"* and *"GlobalMaskValueFunction"* options. As their names suggest, these options are designed to receive function arguments. These should be functions of the state array at any given time, though they can also be made to ignore the state array input. 

The *"GlobalMaskFunction"* option defines the boundary of the simulation by returning a binary mask where 1s represent cells that can be affected by the chosen CA rules, and 0s represent cells that cannot. The specified function may also return a 0, signalling that no special global boundary conditions should be added. The *"GlobalMaskValueFunction"* defines the values inside the boundary region, and can return a constant cell state value, or an array of valid cell states. When these functions return arrays, the arrays must have the same dimensions as the state array. 

To add constant zero boundary conditions on the left and right ends of the state arrays in the previous simulation, only minimal changes to the code are needed. By adding 

```wolfram
"GlobalMaskFunction" -> (ArrayPad[ConstantArray[1, 90], 5] &)
```

and 

```wolfram
"GlobalMaskValueFunction" -> (0 &)
```

to the CoexistingCellularAutomata function call, we restrict the rule domains to all cells other than those near the border, and set the excluded border cells to be equal to 0 throughout the simulation:

:::cell hide=input
```wolfram
SeedRandom[0];
With[
 (*Define params:*)
 {simDuration = 100,
  rules = {10, 90},
  init = RandomInteger[1, 100],
  domainMasks = Join[Table[1, 50], Table[2, 50]],
  cf = ColorData[97]},

 (*Prepare the background and legend:*)
 {background =
   Colorize[{domainMasks},
    ColorRules ->
     Prepend[Thread[# -> cf /@ #] &@Range[Length[rules]],
      0 -> LightGray](*ColorFunction->(cf[1+Length[rules]*#]&)*)],
  legend = SwatchLegend[cf /@ Range[Length[rules]], rules]},

 (*Compute trajectory:*)
 {traj = CoexistingCellularAutomata[
    	(*List of rules:*)rules,
    	(*Domain masks:*)domainMasks,
    	(*Initial state:*)init,
    	(*Number of steps:*)simDuration,
    "GlobalMaskFunction" -> (ArrayPad[ConstantArray[1, 90], 5] &),
    "GlobalMaskValueFunction" -> (0 &)
    ]},

 (*Make a spacetime plot of the trajectory:*)
 Labeled[Image[ImageCompose[
    ImageAssemble[List /@ Table[background, simDuration + 1]],
    {Image[1 - traj], .5}], ImageSize -> Small], legend, Right]
 ]
```

![](https://phileasdg.github.io/media/posts/patchwork-with-coexisting-cellular-automata/Screenshot-2026-01-17-at-12.31.40.png =250x214)
:::

Because *"GlobalMaskFunction"* and *"GlobalMaskValueFunction"* expect functions, and these functions are computed for every step of a Coexisting CA simulation, it's also quite easy to set dynamic boundary conditions. If instead, we had specified the options

```wolfram
"GlobalMaskFunction" -> (ArrayPad[ConstantArray[1, 90], 5] &)
```

and 

```wolfram
"GlobalMaskValueFunction" -> (RandomInteger[1, 100] &)
```

we would get random dynamic boundary conditions on the boundaries of the simulation space:

:::cell hide=input
```wolfram
SeedRandom[0];
With[
 (*Define params:*)
 {simDuration = 100,
  rules = {110, 25},
  init = RandomInteger[1, 100],
  domainMasks = Join[Table[1, 50], Table[2, 50]],
  cf = ColorData[97]},

 (*Prepare the background and legend:*)
 {background =
   Colorize[{domainMasks},
    ColorRules ->
     Prepend[Thread[# -> cf /@ #] &@Range[Length[rules]],
      0 -> LightGray](*ColorFunction->(cf[1+Length[rules]*#]&)*)],
  legend = SwatchLegend[cf /@ Range[Length[rules]], rules]},

 (*Compute trajectory:*)
 {traj = CoexistingCellularAutomata[
    	(*List of rules:*)rules,
    	(*Domain masks:*)domainMasks,
    	(*Initial state:*)init,
    	(*Number of steps:*)simDuration,
    "GlobalMaskFunction" -> (ArrayPad[ConstantArray[1, 90], 5] &),
    "GlobalMaskValueFunction" -> (RandomInteger[1, 100] &)
    ]},

 (*Make a spacetime plot of the trajectory:*)
 Labeled[Image[ImageCompose[
    ImageAssemble[List /@ Table[background, simDuration + 1]],
    {Image[1 - traj], .5}], ImageSize -> Small], legend, Right]
 ]
```

![](https://phileasdg.github.io/media/posts/patchwork-with-coexisting-cellular-automata/Screenshot-2026-01-17-at-12.33.11.png =250x207)
:::

## Closing thoughts

There are many directions this work could go. It's easy to imagine how the setups we've explored here could become the basis for a kind of toy model of artificial life in which the organisms are wandering cellular automata whose spatial domain boundary conditions themselves are subject to environmental and competitive pressures. 

Another direction might be to modify the setups explored in this essay to allow multiple CAs to occupy the same spatial domains, and compete for dominance over these overlapping regions. This would require careful planning, as there are many possibilities for how such overlapping claims could be handled, and all will inevitably come with their own advantages and tradeoffs.

What would you do next? If you find this work interesting, and you'd like to discuss it, please feel free to reach out. I'm excited to continue exploring this topic and to see what can come of it.

## Code initialization

### Implementation: CoexistingCellularAutomata {closed}

Compute trajectories of multiple Coexisting CAs occupying non-overlapping regions of space: {codetext}

:::cell init
```wolfram
ClearAll[CoexistingCellularAutomataStep, CoexistingCellularAutomata]

Options[CoexistingCellularAutomataStep] =
  Options[CoexistingCellularAutomata] = {"GlobalMaskFunction" -> (1 &),
     "GlobalMaskValueFunction" -> (0 &)};

(*1. Given a list of rules and a list of sparse array domain masks:*)
CoexistingCellularAutomataStep[rules_List, domainMasks_List,
  init_?ArrayQ, OptionsPattern[]] :=
 	With[{
    		globalMask = OptionValue["GlobalMaskFunction"][init],
    		globalMaskValues = OptionValue["GlobalMaskValueFunction"][init]},
   		(Total[
       			MapThread[
        				CellularAutomaton[#1, init, {{{1}}}]*#2 &,
        				{rules, domainMasks}
        				]]*globalMask) + ((1 - globalMask)*globalMaskValues)
   		] /; AllTrue[domainMasks, SparseArrayQ[#] &]

(*2. Given a list of rules and a spatial domains raster array:*)
CoexistingCellularAutomata[rules_List, spatialDomains_?ArrayQ,
  init_?ArrayQ, OptionsPattern[]] :=
 	With[
  		{domainMasks = Map[
     			SparseArray[
       Thread[Position[
          If[SparseArrayQ[spatialDomains], Normal[spatialDomains],
           spatialDomains], # | N[#]] -> 1], Dimensions[init]] &,
     			Range[Length[rules]]],
   		globalMask = OptionValue["GlobalMaskFunction"][init],
   		globalMaskValues = OptionValue["GlobalMaskValueFunction"][init]},
  		(*{state,domainMasks,globalMask,globalMaskValues}*)
  		CoexistingCellularAutomataStep[
   			rules, domainMasks,
   			(*Apply global BCs to the initial state:*)
   			(init*globalMask) + ((1 - globalMask)*globalMaskValues),
   			(*Option inheritance::*)
   			Thread[Rule @@ {#, OptionValue[#]}] &@
    Keys[Options[CoexistingCellularAutomataStep]]]
  ]

(*3. Multiple steps: all steps 0 through nSteps*)
CoexistingCellularAutomata[rules_List, spatialDomains_?ArrayQ,
  init_?ArrayQ, nSteps_Integer, OptionsPattern[]] :=
 	With[{
   		globalMask = OptionValue["GlobalMaskFunction"][init],
   		globalMaskValues = OptionValue["GlobalMaskValueFunction"][init]},
  		NestList[
   		CoexistingCellularAutomata[
     			rules, spatialDomains, #,
     			Thread[Rule @@ {#, OptionValue[#]}] &@
      Keys[Options[CoexistingCellularAutomata]]] &,
   		(*Apply global BCs to the initial state:*)
   		(init*globalMask) + ((1 - globalMask)*globalMaskValues),
   		nSteps]
  	]

(*4. Multiple steps: a list containing only step n*)
CoexistingCellularAutomata[rules_List, spatialDomains_?ArrayQ,
  init_?ArrayQ, {nSteps_Integer}, OptionsPattern[]] :=
 	With[{
   		globalMask = OptionValue["GlobalMaskFunction"][init],
   		globalMaskValues = OptionValue["GlobalMaskValueFunction"][init]},
  		{Nest[
    		CoexistingCellularAutomata[
      			rules, spatialDomains, #,

      Thread[Rule @@ {#, OptionValue[#]}] &@
       Keys[Options[CoexistingCellularAutomata]]] &,
    		(*Apply global BCs to the initial state:*)
    		(init*globalMask) + ((1 - globalMask)*globalMaskValues),
    		nSteps]}
  	]

(*5. Multiple steps: step n alone*)
CoexistingCellularAutomata[rules_List, spatialDomains_?ArrayQ,
  init_?ArrayQ, {{nSteps_Integer}}, OptionsPattern[]] :=
 	With[{
   		globalMask = OptionValue["GlobalMaskFunction"][init],
   		globalMaskValues = OptionValue["GlobalMaskValueFunction"][init]},
  		Nest[
   		CoexistingCellularAutomata[
     			rules, spatialDomains, #,
     			Thread[Rule @@ {#, OptionValue[#]}] &@
      Keys[Options[CoexistingCellularAutomata]]] &,
   		(*Apply global BCs to the initial state:*)
   		(init*globalMask) + ((1 - globalMask)*globalMaskValues),
   		nSteps]
  	]

(*6. Multiple steps: steps t1 through t2*)
CoexistingCellularAutomata[rules_List, spatialDomains_?ArrayQ,
  init_?ArrayQ, {t1_Integer, t2_Integer}, OptionsPattern[]] :=
 	With[{
   		globalMask = OptionValue["GlobalMaskFunction"][init],
   		globalMaskValues = OptionValue["GlobalMaskValueFunction"][init]},
  		NestList[
    		CoexistingCellularAutomata[
      			rules, spatialDomains, #,

      Thread[Rule @@ {#, OptionValue[#]}] &@
       Keys[Options[CoexistingCellularAutomata]]] &,
    		(*Apply global BCs to the initial state:*)
    		(init*globalMask) + ((1 - globalMask)*globalMaskValues), t2][[
   t1 ;; t2]]
  	]

(*7. Multiple steps: steps t1 through t2 with jump dt*)
CoexistingCellularAutomata[rules_List, spatialDomains_?ArrayQ,
  init_?ArrayQ, {t1_Integer, t2_Integer, dt_Integer},
  OptionsPattern[]] :=
 	With[{
   		globalMask = OptionValue["GlobalMaskFunction"][init],
   		globalMaskValues = OptionValue["GlobalMaskValueFunction"][init]},
  		NestList[
    		CoexistingCellularAutomata[
      			rules, spatialDomains, #,

      Thread[Rule @@ {#, OptionValue[#]}] &@
       Keys[Options[CoexistingCellularAutomata]]] &,
    		(*Apply global BCs to the initial state:*)
    		(init*globalMask) + ((1 - globalMask)*globalMaskValues), t2][[
   t1 ;; t2 ;; dt]]
  	]
```
:::

#### Examples with default global BCs (toroidal space) {closed}

:::cell
```wolfram
(*1.*)
CoexistingCellularAutomataStep[(*iconize:Map*)Map[{#, {2, 1}, {1, 1}}& ,
RandomInteger[1023, 3]](*/iconize*),
 With[{spatialDomains = generateVoronoiCASpatialDomains[3, {100, 100}]},
   SparseArray[
     Thread[Position[spatialDomains, #] -> 1], {100, 100}] & /@
   Range[3]], ConstantArray[0, {100, 100}]]
```

```wolfram-objects media/posts/patchwork-with-coexisting-cellular-automata/data/output-31.wl
SparseArray | Specified elements: 3978 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-31-1.png
```
:::

:::cell
```wolfram
(*2*)
CoexistingCellularAutomata[(*iconize:Map*)Map[{#, {2, 1}, {1, 1}}& ,
RandomInteger[1023, 3]](*/iconize*),
 generateVoronoiCASpatialDomains[3, {100, 100}],
 ConstantArray[0, {100, 100}]]
```

```wolfram-objects media/posts/patchwork-with-coexisting-cellular-automata/data/output-32.wl
SparseArray | Specified elements: 2480 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-32-1.png
```
:::

:::cell
```wolfram
(*3*)
CoexistingCellularAutomata[(*iconize:Map*)Map[{#, {2, 1}, {1, 1}}& ,
RandomInteger[1023, 3]](*/iconize*),
 generateVoronoiCASpatialDomains[3, {100, 100}],
 SparseArray@ConstantArray[0, {100, 100}], 10]
```

```wolfram-objects media/posts/patchwork-with-coexisting-cellular-automata/data/output-33.wl list
SparseArray | Specified elements: 0 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-33-1.png
SparseArray | Specified elements: 6061 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-33-2.png
SparseArray | Specified elements: 5872 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-33-3.png
SparseArray | Specified elements: 5830 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-33-4.png
SparseArray | Specified elements: 5663 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-33-5.png
SparseArray | Specified elements: 5776 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-33-6.png
SparseArray | Specified elements: 5401 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-33-7.png
SparseArray | Specified elements: 5583 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-33-8.png
SparseArray | Specified elements: 5277 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-33-9.png
SparseArray | Specified elements: 5308 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-33-10.png
SparseArray | Specified elements: 5001 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-33-11.png
```
:::

:::cell
```wolfram
(*4*)
CoexistingCellularAutomata[(*iconize:Map*)Map[{#, {2, 1}, {1, 1}}& ,
RandomInteger[1023, 3]](*/iconize*),
 generateVoronoiCASpatialDomains[3, {100, 100}],
 SparseArray@ConstantArray[0, {100, 100}], {10}]
```

```wolfram-objects media/posts/patchwork-with-coexisting-cellular-automata/data/output-34.wl list
SparseArray | Specified elements: 2916 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-34-1.png
```
:::

:::cell
```wolfram
(*5*)
CoexistingCellularAutomata[(*iconize:Map*)Map[{#, {2, 1}, {1, 1}}& ,
RandomInteger[1023, 3]](*/iconize*),
 generateVoronoiCASpatialDomains[3, {100, 100}],
 SparseArray@ConstantArray[0, {100, 100}], {{10}}]
```

```wolfram-objects media/posts/patchwork-with-coexisting-cellular-automata/data/output-35.wl
SparseArray | Specified elements: 7238 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-35-1.png
```
:::

:::cell
```wolfram
(*6*)
CoexistingCellularAutomata[(*iconize:Map*)Map[{#, {2, 1}, {1, 1}}& ,
RandomInteger[1023, 3]](*/iconize*),
 generateVoronoiCASpatialDomains[3, {100, 100}],
 SparseArray@ConstantArray[0, {100, 100}], {5, 10}]
```

```wolfram-objects media/posts/patchwork-with-coexisting-cellular-automata/data/output-36.wl list
SparseArray | Specified elements: 2738 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-36-1.png
SparseArray | Specified elements: 5975 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-36-2.png
SparseArray | Specified elements: 3325 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-36-3.png
SparseArray | Specified elements: 5990 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-36-4.png
SparseArray | Specified elements: 3980 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-36-5.png
SparseArray | Specified elements: 6037 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-36-6.png
```
:::

:::cell
```wolfram
(*7*)
CoexistingCellularAutomata[(*iconize:Map*)Map[{#, {2, 1}, {1, 1}}& ,
RandomInteger[1023, 3]](*/iconize*),
 generateVoronoiCASpatialDomains[3, {100, 100}],
 SparseArray@ConstantArray[0, {100, 100}], {10, 20, 2}]
```

```wolfram-objects media/posts/patchwork-with-coexisting-cellular-automata/data/output-37.wl list
SparseArray | Specified elements: 2730 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-37-1.png
SparseArray | Specified elements: 3127 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-37-2.png
SparseArray | Specified elements: 3108 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-37-3.png
SparseArray | Specified elements: 3751 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-37-4.png
SparseArray | Specified elements: 3820 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-37-5.png
SparseArray | Specified elements: 4075 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-37-6.png
```
:::

#### Examples with custom global static BCs {closed}

:::cell
```wolfram
(*1.*)
CoexistingCellularAutomataStep[(*iconize:Map*)Map[{#, {2, 1}, {1, 1}}& ,
RandomInteger[1023, 3]](*/iconize*),
 With[{spatialDomains = generateVoronoiCASpatialDomains[3, {100, 100}]},
   SparseArray[
     Thread[Position[spatialDomains, #] -> 1], {100, 100}] & /@
   Range[3]], ConstantArray[0, {100, 100}],
 "GlobalMaskFunction" -> (1 - ResourceFunction["PerimeterMaskArray"][Dimensions[#],
      10] &), "GlobalMaskValueFunction" -> (0 &)]
```

```wolfram-objects media/posts/patchwork-with-coexisting-cellular-automata/data/output-38.wl
SparseArray | Specified elements: 10000 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-38-1.png
```
:::

:::cell
```wolfram
(*2*)
CoexistingCellularAutomata[(*iconize:Map*)Map[{#, {2, 1}, {1, 1}}& ,
RandomInteger[1023, 3]](*/iconize*),
  generateVoronoiCASpatialDomains[3, {100, 100}],
  ConstantArray[1, {100, 100}],
  "GlobalMaskFunction" -> (1 - ResourceFunction["PerimeterMaskArray"][Dimensions[#],
       10] &), "GlobalMaskValueFunction" -> (0 &)] // ArrayPlot
```

![](media/posts/patchwork-with-coexisting-cellular-automata/code-output-46.png =360x360)
:::

:::cell
```wolfram
(*3*)
CoexistingCellularAutomata[(*iconize:Map*)Map[{#, {2, 1}, {1, 1}}& ,
RandomInteger[1023, 3]](*/iconize*),
   generateVoronoiCASpatialDomains[3, {100, 100}],
   SparseArray@ConstantArray[0, {100, 100}], 10,
   "GlobalMaskFunction" -> (1 - ResourceFunction["PerimeterMaskArray"][Dimensions[#],
        10] &), "GlobalMaskValueFunction" -> (0 &)] // Mean //
 ArrayPlot[#, ColorFunction -> "SunsetColors", FrameTicks -> True] &
```

![](media/posts/patchwork-with-coexisting-cellular-automata/code-output-47.png =360x348)
:::

:::cell
```wolfram
(*4*)
CoexistingCellularAutomata[(*iconize:Map*)Map[{#, {2, 1}, {1, 1}}& ,
RandomInteger[1023, 3]](*/iconize*),
   generateVoronoiCASpatialDomains[3, {100, 100}],
   SparseArray@ConstantArray[0, {100, 100}], {100},
   "GlobalMaskFunction" -> (1 - ResourceFunction["PerimeterMaskArray"][Dimensions[#],
        10] &), "GlobalMaskValueFunction" -> (0 &)] //
  First // ArrayPlot
```

![](media/posts/patchwork-with-coexisting-cellular-automata/code-output-48.png =360x360)
:::

:::cell
```wolfram
(*5*)
CoexistingCellularAutomata[(*iconize:Map*)Map[{#, {2, 1}, {1, 1}}& ,
RandomInteger[1023, 3]](*/iconize*),
  generateVoronoiCASpatialDomains[3, {100, 100}],
  SparseArray@ConstantArray[0, {100, 100}], {{10}},
  "GlobalMaskFunction" -> (1 - ResourceFunction["PerimeterMaskArray"][Dimensions[#],
       10] &), "GlobalMaskValueFunction" -> (0 &)] // ArrayPlot
```

![](media/posts/patchwork-with-coexisting-cellular-automata/code-output-49.png =360x360)
:::

:::cell
```wolfram
(*6*)
CoexistingCellularAutomata[(*iconize:Map*)Map[{#, {2, 1}, {1, 1}}& ,
RandomInteger[1023, 3]](*/iconize*),
   generateVoronoiCASpatialDomains[3, {100, 100}],
   SparseArray@ConstantArray[0, {100, 100}], {5, 10},
   "GlobalMaskFunction" -> (1 - ResourceFunction["PerimeterMaskArray"][Dimensions[#],
        10] &), "GlobalMaskValueFunction" -> (0 &)] // Mean //
 ArrayPlot[#, ColorFunction -> "SunsetColors"] &
```

![](media/posts/patchwork-with-coexisting-cellular-automata/code-output-50.png =360x360)
:::

#### Examples with custom global dynamic value BCs {closed}

:::cell
```wolfram
(*1.*)
CoexistingCellularAutomataStep[(*iconize:Map*)Map[{#, {2, 1}, {1, 1}}& ,
RandomInteger[1023, 3]](*/iconize*),
 With[{spatialDomains = generateVoronoiCASpatialDomains[3, {100, 100}]},
   SparseArray[
     Thread[Position[spatialDomains, #] -> 1], {100, 100}] & /@
   Range[3]], ConstantArray[0, {100, 100}],
 "GlobalMaskFunction" -> (1 - ResourceFunction["PerimeterMaskArray"][Dimensions[#],
      10] &), "GlobalMaskValueFunction" -> (RandomInteger[1,
     Dimensions[#]] &)]
```

```wolfram-objects media/posts/patchwork-with-coexisting-cellular-automata/data/output-44.wl
SparseArray | Specified elements: 7610 | Dimensions: {100, 100} | media/posts/patchwork-with-coexisting-cellular-automata/data/thumb-44-1.png
```
:::

:::cell
```wolfram
(*2*)
CoexistingCellularAutomata[(*iconize:Map*)Map[{#, {2, 1}, {1, 1}}& ,
RandomInteger[1023, 3]](*/iconize*),
  generateVoronoiCASpatialDomains[3, {100, 100}],
  ConstantArray[1, {100, 100}],
  "GlobalMaskFunction" -> (1 - ResourceFunction["PerimeterMaskArray"][Dimensions[#],
       10] &), "GlobalMaskValueFunction" -> (RandomInteger[1,
      Dimensions[#]] &)] // ArrayPlot
```

![](media/posts/patchwork-with-coexisting-cellular-automata/code-output-52.png =100x100)
:::

:::cell
```wolfram
(*3*)
CoexistingCellularAutomata[(*iconize:Map*)Map[{#, {2, 1}, {1, 1}}& ,
RandomInteger[1023, 3]](*/iconize*),
   generateVoronoiCASpatialDomains[3, {100, 100}],
   SparseArray@ConstantArray[0, {100, 100}], 10,
   "GlobalMaskFunction" -> (1 - ResourceFunction["PerimeterMaskArray"][Dimensions[#],
        10] &), "GlobalMaskValueFunction" -> (RandomInteger[1,
       Dimensions[#]] &)] // Mean //
 ArrayPlot[#, ColorFunction -> "SunsetColors", FrameTicks -> True] &
```

![](media/posts/patchwork-with-coexisting-cellular-automata/code-output-53.png =100x89)
:::

:::cell
```wolfram
(*4*)
CoexistingCellularAutomata[(*iconize:Map*)Map[{#, {2, 1}, {1, 1}}& ,
RandomInteger[1023, 3]](*/iconize*),
   generateVoronoiCASpatialDomains[3, {100, 100}],
   SparseArray@ConstantArray[0, {100, 100}], {100},
   "GlobalMaskFunction" -> (1 - ResourceFunction["PerimeterMaskArray"][Dimensions[#],
        10] &), "GlobalMaskValueFunction" -> (RandomInteger[1,
       Dimensions[#]] &)] // First // ArrayPlot
```

![](media/posts/patchwork-with-coexisting-cellular-automata/code-output-54.png =100x100)
:::

:::cell
```wolfram
(*5*)
CoexistingCellularAutomata[(*iconize:Map*)Map[{#, {2, 1}, {1, 1}}& ,
RandomInteger[1023, 3]](*/iconize*),
  generateVoronoiCASpatialDomains[3, {100, 100}],
  SparseArray@ConstantArray[0, {100, 100}], {{10}},
  "GlobalMaskFunction" -> (1 - ResourceFunction["PerimeterMaskArray"][Dimensions[#],
       10] &), "GlobalMaskValueFunction" -> (RandomInteger[1,
      Dimensions[#]] &)] // ArrayPlot
```

![](media/posts/patchwork-with-coexisting-cellular-automata/code-output-55.png =100x100)
:::

:::cell
```wolfram
(*6*)
CoexistingCellularAutomata[(*iconize:Map*)Map[{#, {2, 1}, {1, 1}}& ,
RandomInteger[1023, 3]](*/iconize*),
   generateVoronoiCASpatialDomains[3, {100, 100}],
   SparseArray@ConstantArray[0, {100, 100}], {5, 10},
   "GlobalMaskFunction" -> (1 - ResourceFunction["PerimeterMaskArray"][Dimensions[#],
        10] &), "GlobalMaskValueFunction" -> (RandomInteger[1,
       Dimensions[#]] &)] // Mean //
 ArrayPlot[#, ColorFunction -> "SunsetColors"] &
```

![](media/posts/patchwork-with-coexisting-cellular-automata/code-output-56.png =100x100)
:::

### Implementation: ruleSpaceSize {closed}

Get the size of a CA rule space given the number of states a cell can be in, and neighbourhood size: {codetext}

:::cell init
```wolfram
ClearAll[ruleSpaceSize]
ruleSpaceSize[
  kStates_Integer : 2,(*The number of cells in a neighbourhood*)
  neighborhoodSize_Integer : 3] :=
 kStates^kStates^neighborhoodSize /; TrueQ[kStates > 1]
```
:::

### Implementation: generateVoronoiCASpatialDomains {closed}

Generate a raster spatial partition consisting of n contiguous domains using a rasterized Voronoi mesh: {codetext}

:::cell init
```wolfram
ClearAll[generateVoronoiCASpatialDomains]
generateVoronoiCASpatialDomains[n_Integer : 20,
  dims_List : {100, 100}] := With[
  {cf = ColorData[10],
   pts = Transpose[Map[RandomInteger[{1, #}, n] &, dims]]},
  {regions =
    MeshPrimitives[VoronoiMesh[pts, Transpose[{{1, 1}, dims}]], 2]},

  (ImageData[ColorConvert[#, "Grayscale"]] /.
      (Thread[ReverseSort[#] -> Range[Length[#]]] &@
        DeleteDuplicates[Flatten[ImageData[#]]])) &@
   Rasterize[
    Style[Graphics[
      Thread[{Map[GrayLevel, Range[Length[regions]]/n], regions}],
      PlotRangePadding -> None, ImagePadding -> None],
     Antialiasing -> False],
    RasterSize -> dims]
  ]

generateVoronoiCASpatialDomains[points_List, dims_List : {100, 100}] :=
  With[
  {cf = ColorData[10]},
  {regions =
    MeshPrimitives[VoronoiMesh[points, Transpose[{{1, 1}, dims}]], 2]},

  (ImageData[ColorConvert[#, "Grayscale"]] /.
      (Thread[ReverseSort[#] -> Range[Length[#]]] &@
        DeleteDuplicates[Flatten[ImageData[#]]])) &@
   Rasterize[
    Style[Graphics[
      Thread[{Map[GrayLevel, Range[Length[regions]]/Length[points]],
        regions}],
      PlotRangePadding -> None, ImagePadding -> None],
     Antialiasing -> False],
    RasterSize -> dims]
  ]
```
:::

#### Examples {closed}

A random Voronoi Coexisting CA spatial domain specification array: {codetext}

:::cell
```wolfram
ArrayPlot[
 generateVoronoiCASpatialDomains[20],
 ColorFunction -> "Rainbow", ImageSize -> Small]
```

![](media/posts/patchwork-with-coexisting-cellular-automata/code-output-59.png =180x180)
:::

A Voronoi Coexisting CA spatial domain specification array seeded with equally spaced points on a circle: {codetext}

:::cell
```wolfram
With[
 {dims = {200, 200}},
 {pts = Map[# + dims/2 &, Round[
     CirclePoints[10]*50
     ]]},
 HighlightImage[
  Colorize[generateVoronoiCASpatialDomains[pts, dims]], {White, pts},
  ImageSize -> Small]]
```

![](media/posts/patchwork-with-coexisting-cellular-automata/code-output-60.png =180x180)
:::

A Voronoi Coexisting CA spatial domain specification array seeded with equally spaced points along a hexagonal spiral path: {codetext}

:::cell
```wolfram
With[
 {dims = {200, 200}},
 {pts = Map[# + dims/2 &, Round[
     ResourceFunction["HexagonalSpiralPoints"][55]*10
     ]]},
 HighlightImage[
  Colorize[generateVoronoiCASpatialDomains[pts, dims]], {White, pts},
  ImageSize -> Small]]
```

![](media/posts/patchwork-with-coexisting-cellular-automata/code-output-61.png =180x180)
:::

A Voronoi Coexisting CA spatial domain specification array seeded with equally spaced points along a triangular spiral path: {codetext}

:::cell
```wolfram
With[
 {dims = {200, 200}},
 {pts = Map[# + dims/2 &, Round[
     Map[# + {0, -30} &, ResourceFunction["TriangularSpiralPoints"][20]*10]
     ]]},
 HighlightImage[
  Colorize[generateVoronoiCASpatialDomains[pts, dims]], {White, pts},
  ImageSize -> Small]]
```

![](media/posts/patchwork-with-coexisting-cellular-automata/code-output-62.png =180x180)
:::

A Voronoi Coexisting CA spatial domain specification array seeded with equally spaced points along a square spiral path: {codetext}

:::cell
```wolfram
With[
 {dims = {200, 200}},
 {pts = Map[# + dims/2 &, Round[
     ResourceFunction["SquareSpiralPoints"][24]*14
     ]]},
 HighlightImage[
  Colorize[generateVoronoiCASpatialDomains[pts, dims]], {White, pts},
  ImageSize -> Small]]
```

![](media/posts/patchwork-with-coexisting-cellular-automata/code-output-63.png =180x180)
:::
