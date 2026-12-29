---
title: A Forest Fire Model in 1, 2, and 3 Dimensions
date: 2024-05-03T23:38
tags:
  - Art
  - Cellular Automata
  - Complex Systems
  - Ecology
  - Environmental Science
  - Modelling
  - Programming
  - Wolfram Language
  - Work at Wolfram
thumbnail: media/posts/a-forest-fire-model-in-1-2-and-3-dimensions/Animation1.gif
date_published: 2024-05-03T23:38:15+02:00
date_modified: 2026-01-17T17:24:01+01:00
---

**Note:** This post was originally a short technical article I shared on the Wolfram Community forum. For an interactive experience with live demonstrations or to download this text and source code as a Wolfram Notebook, please visit the original post [here](https://community.wolfram.com/t/a-forest-fire-model-in-1-2-and-3-dimensions/23364). 

## Introduction

The forest fire model is one of the simplest computational models to display self-organised criticality. The model is a probabilistic cellular automaton with the following rules. At each computation/time step:

- Trees on fire burn down, leaving wasteland.

- Trees catch fire if they are adjacent to at least one tree already on fire.

- Tree cells catch fire independently with probability <em>P(f)</em>

- Trees grow in wasteland cells with probability <em>P(t)</em>

We'll use the following values for the possible cell states: {codetext}

:::cell hide=input
```wolfram
Transpose@
 Dataset@AssociationThread[{"Value", "State", 
    "Color"}, {Range[0, 3], {"Nonflammable Substrate", "Tree", 
     "Wasteland", "Fire"}, 
    Text /@ {RGBColor[
       0.37297627222095064`, 0.6679636835278858, 0.9989725591922891] |
        GrayLevel[0.85], RGBColor[0.2, 0.6, 0.2], RGBColor[
      0.2, 0.2, 0.2], RGBColor[
      0.9904478522926681, 0.5022507057297627, 0.03288319218738079]}}]
```

<table class="wl-data">
<thead>
<tr><th>Value</th><th>State</th><th>Color</th></tr>
</thead>
<tbody>
<tr><td>0</td><td>Nonflammable Substrate</td><td><span style="display:inline-block;width:.85em;height:.85em;background:#5faaff"></span> | <span style="display:inline-block;width:.85em;height:.85em;background:#d9d9d9"></span></td></tr>
<tr><td>1</td><td>Tree</td><td><span style="display:inline-block;width:.85em;height:.85em;background:#339933"></span></td></tr>
<tr><td>2</td><td>Wasteland</td><td><span style="display:inline-block;width:.85em;height:.85em;background:#333333"></span></td></tr>
<tr><td>3</td><td>Fire</td><td><span style="display:inline-block;width:.85em;height:.85em;background:#fd8008"></span></td></tr>
</tbody>
</table>
:::

Here is a visualisation of the fire-spreading process in two dimensions, with <em>P(t)</em> and <em>P(f)</em> set to 0: {codetext}

:::cell hide=input
```wolfram
SeedRandom["z"];
Rasterize@GraphicsRow[Riffle[#, "→"]] &@((*iconize:
  ArrayPlot*)
  ArrayPlot[#, Mesh -> True, 
     ColorRules -> {0 -> RGBColor[
        0.37297627222095064`, 0.6679636835278858, 0.9989725591922891],
        1 -> RGBColor[0.2, 0.6, 0.2], 2 -> RGBColor[0.2, 0.2, 0.2], 
       3 -> RGBColor[
        0.9904478522926681, 0.5022507057297627, 0.03288319218738079]},
      Epilog -> {White, 
MapIndexed[Text[
Style[#, Bold], 
Reverse[#2 - 1/2]]& , 
Reverse[#], {2}]}, ImageSize -> 125](*/iconize*)& /@ 
   NestList[
    forestFireStep[#, "NewFireProb" -> 0, "NewTreeProb" -> 0] &, 
    ReplacePart[RandomChoice[{.4, .6} -> {0, 1}, {7, 7}], {4, 4} -> 3],
     4])
```

![Output](https://phileasdg.github.io/media/posts/a-forest-fire-model-in-1-2-and-3-dimensions/output-04.png =582x100)
:::

In the implementation that follows, the <code>forestFireStep</code> function computes simulation steps. <em>P(f)</em> is specified using the option <code>"NewFireProb"</code>, and <em>P(t)</em> with <code>"NewTreeProb"</code>. I have introduced the two additional (optional) terms <code>"MaxNewFires"</code> and <code>"MaxNewTrees"</code>, allowing the user to specify the maximum numbers of new fires and trees per step in addition to the probabilities of spontaneous ignition and new tree growth. This allows for more intuitive and varied system setups.

## Implementation: Forest Fire Functions {closed}

Retrieve the positions of trees, actively burning fires, and wasteland: {codetext}

:::cell init
```wolfram
ClearAll[trees, fire, wasteland]
trees[forest_] := Position[forest, 1]
fire[forest_] := Position[forest, 3]
wasteland[forest_] := Position[forest, 2]
```
:::

Retrieve the positions of trees adjacent to actively burning fires in the landscape: {codetext}

:::cell init
```wolfram
ClearAll[dangerZone]
dangerZone[forest_] := 
 Module[{dims = Length[Dimensions[forest]], adjacent},
  	adjacent = (Join[#1, -#1] &)[
    Permutations[Join[Table[0, dims - 1], {1}], {dims}]];
  	trees[forest] \[Intersection] 
   Flatten[(adjacent + ConstantArray[#1, Length[adjacent]] &) /@ 
     fire[forest], 1]]
```
:::

Compute a forest fire simulation step: {codetext}

:::cell init
```wolfram
ClearAll[forestFireStep]
Options[forestFireStep] = {"MaxNewFires" -> ∞, 
   "NewFireProb" -> 0, "MaxNewTrees" -> ∞, 
   "NewTreeProb" -> 0};
forestFireStep[forest_, OptionsPattern[]] := 
 Module[{newForest = forest, f, pf, t, pt},
  	
  	(*Simulation parameters:*)
  	{f, pf, t, pt} = {
    		Min[Length[trees[newForest]], OptionValue["MaxNewFires"]],
    		OptionValue["NewFireProb"],
    		Min[Length[wasteland[newForest]], OptionValue["MaxNewTrees"]],
    		OptionValue["NewTreeProb"]};
  		
  	(*Every step:*)
  	(*1) up to f new fires ignite with probability pf*)
  	newForest = 
   ReplacePart[newForest, 
    Extract[RandomSample[trees[newForest], f], 
      Position[RandomChoice[{pf, 1 - pf} -> {True, False}, f], 
       True]] -> 3];
  	(*2) up to t new trees grow in the wasteland with probability pt*)
  	newForest = 
   ReplacePart[newForest, 
    Extract[RandomSample[wasteland[newForest], t], 
      Position[RandomChoice[{pt, 1 - pt} -> {True, False}, t], 
       True]] -> 1];
  	(*3) existing fire spreads to neighbouring trees, 
  and already burning trees turn to wasteland*)
  	newForest = 
   ReplacePart[
    newForest, {Position[newForest, 3] -> 2, 
     dangerZone[newForest] -> 3}];
  	
  	newForest]
```
:::

## Performing Forest Fire Simulations

Given an array defining the initial state of a landscape, the forestFireStep function returns the state of the landscape at the following time step. We'll see in a moment that it is flexible enough to be used to perform simulations in one, two, and three dimensions.

### Forest Fires on 2D Arrays

Generate some forests: {codetext}

:::cell
```wolfram
SeedRandom[0];
(*Forest with clearings and treeless zones:*)
lightForest = RandomChoice[{.6, .4} -> {1, 0}, {150, 200}];
(*Dense forest with closely packed trees and no clearings:*)
fullForest = ConstantArray[1, {150, 200}];
(*Clusters of forest with clearings and treeless zones, separated by continuous borders*)
clusterForest =(*iconize:List*)CompressedData["
1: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
9QReRJ25CodcHtyw0aUroeaRhOiqVv8HWwuUHQ==
"](*/iconize*);
```
:::

Compute a single step of a forest fire simulation on a 2D array: {codetext}

:::cell
```wolfram
With[{landscape =(*iconize:List*){{1, 1, 1, 1, 0}, {1, 0, 0, 1, 0}, {
   1, 1, 3, 1, 0}, {0, 1, 1, 1, 0}, {1, 1, 1, 0, 1}}(*/iconize*), 
  forestFirePlot =(*iconize:Rasterize*)Rasterize[
ArrayPlot[#, 
      ColorRules -> {0 -> LightGray, 1 -> RGBColor[0.2, 0.6, 0.2], 
        2 -> RGBColor[0.2, 0.2, 0.2], 
        3 -> RGBColor[
         0.9904478522926681, 0.5022507057297627, 
          0.03288319218738079]}]](*/iconize*)&},
 (*Plot the initial landscape and the landscape after 1 step:*)
 Rasterize[
  forestFirePlot[landscape] -> 
   forestFirePlot@forestFireStep[landscape]]]
```

![Output](https://phileasdg.github.io/media/posts/a-forest-fire-model-in-1-2-and-3-dimensions/output-10.png =376x179)
:::

You can specify the probabilities that a tree cell will spontaneously catch fire, or that a wasteland cell will grow a tree with the <code>"NewFireProb"</code> and <code>"NewTreeProb"</code> options. Likewise, you can specify the maximum number of new fires or trees per step by specifying the options <code>"MaxNewFires"</code> and <code>"MaxNewTrees"</code>.

Compute and animate 200 steps of a forest fire trajectory in a light forest with gaps and clearings: {codetext}

:::cell
```wolfram
ListAnimate[(*iconize:Rasterize*)Rasterize[
ArrayPlot[#, 
     ColorRules -> {0 -> LightGray, 1 -> RGBColor[0.2, 0.6, 0.2], 
       2 -> RGBColor[0.2, 0.2, 0.2], 
       3 -> RGBColor[
        0.9904478522926681, 0.5022507057297627, 
         0.03288319218738079]}]](*/iconize*)& /@ 
  NestList[forestFireStep[#,
     "MaxNewFires" -> 1, "NewFireProb" -> 1/10,
     "MaxNewTrees" -> 10, "NewTreeProb" -> 1] &,
   lightForest, 200],(*iconize:Sequence*)Sequence[
 AnimationTimeIndex -> 3, AnimationRunning -> False](*/iconize*)]
```

![Output](https://phileasdg.github.io/media/posts/a-forest-fire-model-in-1-2-and-3-dimensions/ForestFireAnim1.gif =530x404)
:::

By default, <code>"MaxNewFires"</code> and <code>"MaxNewTrees"</code> are set to <code>∞</code>. When this is the case, the occurrence of new fires or trees is determined entirely by the <code>"NewFireProb"</code> and <code>"NewTreeProb"</code> options.

Compute and animate 200 steps of a forest fire trajectory on a partitioned landscape: {codetext}

:::cell
```wolfram
ListAnimate[(*iconize:Rasterize*)Rasterize[
ArrayPlot[#, 
     ColorRules -> {0 -> RGBColor[
        0.37297627222095064`, 0.6679636835278858, 0.9989725591922891],
        1 -> RGBColor[0.2, 0.6, 0.2], 2 -> RGBColor[0.2, 0.2, 0.2], 
       3 -> RGBColor[
        0.9904478522926681, 0.5022507057297627, 
         0.03288319218738079]}]](*/iconize*)& /@ 
  NestList[forestFireStep[#,
     "MaxNewFires" -> ∞, "NewFireProb" -> 0,
     "MaxNewTrees" -> ∞, "NewTreeProb" -> 0] &,
   clusterForest, 200],(*iconize:Sequence*)Sequence[
 AnimationTimeIndex -> 3, AnimationRunning -> False](*/iconize*)]
```

![Output](https://phileasdg.github.io/media/posts/a-forest-fire-model-in-1-2-and-3-dimensions/ForestFireAnim2.gif =529x402)
:::

Compute and animate 200 steps of a forest fire trajectory exhibiting self-organised criticality: {codetext}

:::cell
```wolfram
SeedRandom[1];
ListAnimate[(*iconize:Rasterize*)Rasterize[
ArrayPlot[#, 
     ColorRules -> {0 -> LightGray, 1 -> RGBColor[0.2, 0.6, 0.2], 
       2 -> RGBColor[0.2, 0.2, 0.2], 
       3 -> RGBColor[
        0.9904478522926681, 0.5022507057297627, 
         0.03288319218738079]}]](*/iconize*)& /@ 
  NestList[forestFireStep[#,
     "MaxNewFires" -> ∞, "NewFireProb" -> 1/1000,
     "MaxNewTrees" -> ∞, "NewTreeProb" -> 1/10] &,
   fullForest, 200],(*iconize:Sequence*)Sequence[
 AnimationTimeIndex -> 3, AnimationRunning -> False](*/iconize*)]
```

![Output](https://phileasdg.github.io/media/posts/a-forest-fire-model-in-1-2-and-3-dimensions/ForestFireAnim3.gif =529x403)
:::

Produce time-series and phase space plots for the trajectory above: {codetext}

:::cell hide=input
```wolfram
SeedRandom[1];
Module[{data, states, counts},
 data =(*iconize:NestList*)NestList[
  forestFireStep[#, "NewFireProb" -> 1/1000, "NewTreeProb" -> 1/10]& ,
    fullForest, 200](*/iconize*);
 states = Sort[DeleteDuplicates[Flatten[data]]];
 counts = (Association[
      AssociationThread[states, Table[0, Length[states]]], 
      Counts[Flatten[#1]]] &) /@ data;
 counts = AssociationThread[states -> Transpose[Values[counts]]];
 Row[{
   ListLinePlot[Values[counts],(*iconize:Sequence*)Sequence[
    AxesLabel -> {"t", "quantity"}, PlotRange -> All, 
     ImageSize -> Medium, 
     PlotLegends -> Lookup[<|0 -> "nothing", 1 -> "trees", 
        2 -> "wasteland", 3 -> "active fire"|>, 
Keys[counts]], 
     PlotStyle -> Lookup[<|0 -> GrayLevel[0.85], 
        1 -> RGBColor[0.2, 0.6, 0.2], 2 -> RGBColor[0.2, 0.2, 0.2], 
        3 -> RGBColor[
         0.9904478522926681, 0.5022507057297627, 0.03288319218738079]|>, 
Keys[counts]]](*/iconize*)],
   ListLinePlot3D[Transpose[Values[KeyDrop[counts, 0]]],(*iconize:
    Sequence*)Sequence[
    AxesLabel -> {"trees", "wasteland", "active fire"}, 
     PlotRange -> All, ImageSize -> Small, BoxRatios -> {1, 1, 1}, 
     PlotStyle -> RGBColor[0, 2/3, 2/3], 
     ViewPoint -> {-1.5, -2.5, 1}](*/iconize*)]}]
 ]
```

![Output](https://phileasdg.github.io/media/posts/a-forest-fire-model-in-1-2-and-3-dimensions/output-18.png =639x222)
:::

#### Bonus: Dynamic Simulations {closed}

If you’re looking to visualise trajectories without having to fully precompute them, know that you can compute and visualise them simultaneously using <code>DynamicModule</code>. Note that this comes at a performance cost, and may not work very well for very large arrays.

Simultaneously simulate and visualise a forest fire model trajectory, discarding all data but the last computed visualisation: {codetext}

:::cell hide=input
```wolfram
SeedRandom[0];
DynamicModule[{dynamicForest = lightForest, 
  forestFirePlot =(*iconize:Function*)
   ArrayPlot[#, 
    ColorRules -> {0 -> LightGray, 1 -> RGBColor[0.2, 0.6, 0.2], 
      2 -> RGBColor[0.2, 0.2, 0.2], 
      3 -> RGBColor[
       0.9904478522926681, 0.5022507057297627, 0.03288319218738079]}]& (*/iconize*), step = 0, t = 200},
 Dynamic[If[step <= t,
   dynamicForest = forestFireStep[dynamicForest,
     "MaxNewFires" -> 3, "NewFireProb" -> .2,
     "MaxNewTrees" -> 90, "NewTreeProb" -> .8]; step++; 
   forestFirePlot[dynamicForest],
   forestFirePlot[dynamicForest]]]]
```

![Output](https://phileasdg.github.io/media/posts/a-forest-fire-model-in-1-2-and-3-dimensions/output-20.png =358x272)
:::

### One-Dimensional Forest Fires

We can apply the forest fire rules to one dimensional arrays as we would apply them in two dimensions. Rather than spreading to adjacent cells in two spatial dimensions, then, fires only spread along one.

Following the convention for 1-dimensional cellular automata, we stack the arrays for subsequent time steps vertically and in sequence. In the resulting graphic, space is represented horizontally and time flows vertically from top to bottom.

:::cell hide=input
```wolfram
SeedRandom[1];
With[{
   (*Generate a 1D forest:*)
   forest = 
    ArrayPad[{3}, 10, x] /. {x :> RandomChoice[{.2, .8} -> {0, 1}]},
   forestPlot =(*iconize:ArrayPlot*)
    ArrayPlot[#, 
      ColorRules -> {0 -> RGBColor[
         0.37297627222095064`, 0.6679636835278858, 
          0.9989725591922891], 1 -> RGBColor[0.2, 0.6, 0.2], 
        2 -> RGBColor[0.2, 0.2, 0.2], 
        3 -> RGBColor[
         0.9904478522926681, 0.5022507057297627, 0.03288319218738079]},
       ImageSize -> #2, Frame -> False](*/iconize*)&
   },
  (*Plot the initial forest and the forest after one step:*)
  (Column[
       Riffle[Map[forestPlot[{#}, Small] &, #], 
        "↓"],(*iconize:List*)Alignment -> Center(*/iconize*),
        Frame -> True]⟶Framed[forestPlot[#, Small]]) &@
   NestList[forestFireStep, forest, 5]] // Rasterize
```

![Output](https://phileasdg.github.io/media/posts/a-forest-fire-model-in-1-2-and-3-dimensions/output-22.png =401x214)
:::

See some one dimensional trajectories in the animation below, or head to [the original post](https://community.wolfram.com/t/a-forest-fire-model-in-1-2-and-3-dimensions/23364) to see an interactive example:

One-dimensional forest fire model trajectories explorer: {codetext}

:::cell hide=input
```wolfram
Manipulate[SeedRandom[0]; 
 Map[First, 
   NestList[
    forestFireStep[#, "MaxNewFires" -> MaxNewFires, 
      "NewFireProb" -> NewFireProb, "MaxNewTrees" -> MaxNewTrees, 
      "NewTreeProb" -> NewTreeProb] &, forest, Steps]] //(*iconize:
  ArrayPlot*)
  ArrayPlot[#, 
    ColorRules -> {0 -> RGBColor[
       0.37297627222095064`, 0.6679636835278858, 0.9989725591922891], 
      1 -> RGBColor[0.2, 0.6, 0.2], 2 -> RGBColor[0.2, 0.2, 0.2], 
      3 -> RGBColor[
       0.9904478522926681, 0.5022507057297627, 0.03288319218738079]}](*/iconize*)&,
 {forest, {{ReplacePart[Table[1, 101], 51 -> 3]} -> 
    "All trees", {ReplacePart[
      Table[1, 101], {51 -> 3, 20 -> 0, -20 -> 0}]} -> 
    "Partitioned landscape"}},
 {{MaxNewFires, ∞}, 0, 101, 1}, {{NewFireProb, 1/1000}, 0, 
  1},
 {{MaxNewTrees, ∞}, 0, 101, 1}, {{NewTreeProb, 1/10}, 0, 1},
 {{Steps, 100}, 0, 200, 1}, SaveDefinitions -> True]
```

![Output](https://phileasdg.github.io/media/posts/a-forest-fire-model-in-1-2-and-3-dimensions/ForestFireAnim4-2.gif =434x499)
:::

### Forest Fires in 3D

In three dimensions, we can also define forested landscapes with more complicated topographies, for example, by layering different cell types. 

The following example is of a forested layer on top of a layer of soil. Both layers vary in thickness (check out [the original post](https://community.wolfram.com/t/a-forest-fire-model-in-1-2-and-3-dimensions/23364) for the interactive version).

Three-dimensional forest fire model trajectories through a dense hilly forest. {codetext}

:::cell hide=input
```wolfram
Manipulate[SeedRandom[0]; 
 With[{forest = 
    Transpose[
     Transpose /@ 
      ReplacePart[
       PadLeft[Map[
         Join[Table[1, RandomInteger[{1, 3}]], Table[0, #1]] &, 
         Ceiling[With[{n = 6}, 
           3 + Table[Sin[x] + Sin[y], {x, 61}, {y, 61}]]], {2}], 
        Automatic, 4], {32, 32, 4} -> 3]], 
   forestPlot3D =(*iconize:ArrayPlot3D*)ArrayPlot3D[#, 
Sequence[ColorRules -> {0 -> If[Soil, 
RGBColor[0.6, 0.4, 0.2], Transparent], 1 -> If[Trees, 
RGBColor[0.2, 0.6, 0.2], Transparent], 2 -> If[Wasteland, 
RGBColor[0.2, 0.2, 0.2], Transparent], 3 -> If[Fire, 
RGBColor[0.9904478522926681, 0.5022507057297627, 0.03288319218738079],
            Transparent], 4 -> Transparent}, 
       ViewPoint -> {1.3, -2.4, 2.}, ImageSize -> Medium, 
       OpacityFunction -> None, Lighting -> "Neutral"]](*/iconize*)&},
   forestPlot3D@Nest[forestFireStep[#,
      "MaxNewFires" -> MaxNewFires, "NewFireProb" -> NewFireProb,
      "MaxNewTrees" -> MaxNewTrees, "NewTreeProb" -> NewTreeProb] &, 
    forest, Step]],
 Row[{
   Control[{Fire, {True, False}}], Spacer[5],
   Control[{Trees, {True, False}}], Spacer[5],
   Control[{Wasteland, {True, False}}], Spacer[5],
   Control[{Soil, {True, False}}]}],
 Delimiter,
 {{MaxNewFires, ∞}, 0, 29768, 1}, {{NewFireProb, 1/25000}, 
  0, 1},
 {{MaxNewTrees, ∞}, 0, 29768, 1}, {{NewTreeProb, 1/25}, 0, 
  1},
 Delimiter,
 {{Step, 30}, 0, 100, 1}, ControlPlacement -> Left, 
 ContinuousAction -> False, SaveDefinitions -> True]
```

![Output](https://phileasdg.github.io/media/posts/a-forest-fire-model-in-1-2-and-3-dimensions/output-26.png =687x303)
:::

Depending on the forest’s initial configuration, it can be difficult to visualise all cell states at once. This is the case for forest fire trajectories through dense volumes of trees, for example:

Three-dimensional forest fire model trajectories through a cubic forest: {codetext}

:::cell hide=input
```wolfram
Manipulate[SeedRandom[0]; 
 With[{forest = CenterArray[3, {21, 21, 21}, 1], 
   forestPlot3D =(*iconize:ArrayPlot3D*)
    ArrayPlot3D[#, ColorRules -> {1 -> If[Trees, 
RGBColor[0.2, 0.6, 0.2], Transparent], 2 -> If[Wasteland, 
RGBColor[0.2, 0.2, 0.2], Transparent], 3 -> If[Fire, 
RGBColor[0.9904478522926681, 0.5022507057297627, 0.03288319218738079],
           Transparent]}, Mesh -> False, 
      PerformanceGoal -> "Quality"](*/iconize*)&}, 
  forestPlot3D@Nest[forestFireStep[#,
      "MaxNewFires" -> MaxNewFires, "NewFireProb" -> NewFireProb, 
      "MaxNewTrees" -> MaxNewTrees, "NewTreeProb" -> NewTreeProb] &, 
    forest, Step]],
 
 Row[{Control[{Fire, {True, False}}], Spacer[5], 
   Control[{Trees, {True, False}}], Spacer[5], 
   Control[{{Wasteland, False}, {True, False}}]}],
 Delimiter,
 {{MaxNewFires, ∞}, 0, 21^3, 1}, {{NewFireProb, 1/25000}, 
  0, 1},
 {{MaxNewTrees, ∞}, 0, 21^3, 1}, {{NewTreeProb, 1/25}, 0, 1},
 Delimiter,
 {{Step, 100}, 0, 400, 1}, ControlPlacement -> Left, 
 ContinuousAction -> False, SaveDefinitions -> True]
```

![Output](https://phileasdg.github.io/media/posts/a-forest-fire-model-in-1-2-and-3-dimensions/output-28.png =687x451)
:::

### Closing Note

I hope you found these examples interesting and entertaining! The implementation discussed in this short text should in principle work for higher than 3-dimensional arrays but I have not tested it for such cases. If you do, please make sure to share your results in the comment section under this post. In fact, please feel free to share any interesting behaviours you find or modifications you make in the comments! I look forward to hearing your ideas and suggestions! 

### Sources

- ['Forest-Fire Model'. In Wikipedia, 18 August 2023.](https://en.wikipedia.org/w/index.php?title=Forest-fire_model&oldid=%201170972820)
- [E, C. 'Answer to "Can You Apply the Cellular Automata Function to a Grid Containing Numbers?"' Mathematica Stack Exchange, 5 January 2014.](https://mathematica.stackexchange.com/questions/39793/can-you-apply-the-cellular-automata-function-to-a-grid-containing-numbers/39863#39863)
- [Bak, Per, Kan Chen, and Chao Tang. 'A Forest-Fire Model and Some Thoughts on Turbulence'. Physics Letters A 147, no. 5 (16 July 1990): 297-300.](https://www.sciencedirect.com/science/article/abs/pii/037596019090451S?via%3Dihub)