---
title: Lotka-Volterra Models in the Wolfram Language
date: 2023-10-10T20:21
tags:
  - Complex Systems
  - Ecology
  - Modelling
  - Network Science
  - Programming
  - Wolfram Language
  - Work at Wolfram
thumbnail: media/posts/lotka-volterra-models-in-the-wolfram-language/Screenshot-2023-10-11-at-00.12.50.png
---

**Note:** This post was originally a short technical article I shared on the Wolfram Community forum. For an interactive experience with live demonstrations or to download this text and source code as a Wolfram Notebook, please visit the original post [here](https://community.wolfram.com/groups/-/m/t/3028599).

## Introduction: A review of the Lotka-Volterra Model

### Overview

The Lotka-Volterra model, proposed in the early 20th century by mathematicians Alfred J. Lotka (1880-1949) and Vito Volterra (1860-1940), is an influential framework widely used to explore population dynamics of closed ecological systems.

In general, the Lotka-Volterra model refers to the classic two-species construction by Lotka and Volterra, in which the respective instantaneous rates of population change of a predator and prey species are tied to the other species’ population size. In the two species case, the Lotka-Volterra model usually results in periodic population “boom and bust” cycles in which the predator population closely follows but lags behind the prey’s (Bacaër 2011).

Lotka proposed the classic formulation of the model in 1910 as a model of autocatalytic chemical reactions (Lotka 1910). In 1920, he applied the model to a two species food chain involving an idealised plant species and grazing predator (Lotka 1920). In 1925, Volterra independently began studying predator-prey interactions and published a short discussion of the subject in 1926 (Bacaër 2011). While Volterra’s work on the subject focused strictly on modelling predator-prey interactions in fisheries (Volterra 1927), Lotka took a broader interest in exploring competitive interactions and studying the “energetics of evolution” (Lotka 1922). He argued that natural selection could be understood as a physical principle as general as the laws of thermodynamics (Kingsland 2015).

Lotka’s work is noteworthy beyond its contributions to the fields of theoretical population ecology, physical chemistry, and dynamical systems (non-exhaustive) for its interdisciplinarity. He envisioned and worked to create a new biological discipline, “physical biology”, which would apply physical principles and techniques to the study of biological systems composed of processes involving the exchange of matter or energy between system components (Kingsland, 2015). Lotka collected and published these ideas in Elements of Physical Biology (1925).

Lotka-Volterra models serve as critical conceptual tools for ecologists, lending remarkable insights into real-world ecological system dynamics. Its simplicity makes it an excellent choice to demonstrate key ideas about predator-prey interactions, including the influential concept of the prey-predator cycle, whereby prey abundance increases followed by a delayed increase in predators. Its principles have been refined and extended by many subsequent researchers and continue to hold relevance. The primary contribution of the Lotka-Volterra model to the field of ecology is the theoretical underpinning it provides for understanding interspecies interactions, (mainly predation and competition). This fundamental understanding has guided the development of more complex models for describing the dynamics of entire ecosystems.

### How does it work?

Consider two species, one which preys on the other (for example, the Canada lynx and snowshoe hare). Let <em>x(t)</em> be the population density of the prey, and <em>y(t)</em> be the population density of the predators at time <em>t</em>. To capture how the populations of each species will vary over time, we need two kinds of information:

1. The growth rates of the species population in the absence of the other species.
2. The effect of the presence of the other species on each species’ growth.

In the classic formulation by Alfred J. Lotka, (1920), these parameters are <em>a</em>, <em>b</em>, <em>c</em>, and <em>d</em>, where:

- <em>a</em> is the intrinsic growth rate of the prey species
- <em>b</em> is the effect of the predators on the prey species growth rate; the rate at which predators kill prey
- <em>c</em> is the death rate of the predator species when there are no prey
- <em>d</em> is the effect of the prey on the predator species growth rate; the rate at which the predator population grows from consuming prey

Using these parameters, we can write the coupled system of ordinary differential equations:

![](../../media/posts/lotka-volterra-models-in-the-wolfram-language/Screenshot-2024-05-01-at-13.03.23.png =198x127)

We assume that each of these parameters is positive. The terms <em>-b x y</em> and <em>d x y</em> indicate that the larger prey and predator species are, the higher the mass/population/energy transfer from prey to predators will be.

### *Implementation:* In the Wolfram Language

Setting up a Lotka-Volterra model in the Wolfram Language is very straightforward using [`NDSolve`](https://reference.wolfram.com/language/ref/NDSolve.html), WL’s numerical differential equations solver.

1. Since we know the model takes two initial conditions (species population sizes) and four parameters (*a*, *b*, *c*, *d*), we can write a helper function that takes in this information and returns the appropriate coupled equations:

*Set up the ODEs and initial conditions describing a two-species Lotka-Volterra model:*

:::cell
```wolfram
ClearAll[lotkaVolterra]

lotkaVolterra[{xInit_, yInit_}, {a_, b_, c_, d_}] := {
  (*prey population*)x'[t] == a*x[t] - b*x[t]*y[t],
  (*predator population*)y'[t] == -c*y[t] + d*x[t]*y[t],
  (*Initial conditions*)x[0] == xInit, y[0] == yInit}

lotkaVolterra[] := lotkaVolterra[{xInit, yInit}, {a, b, c, d}]
```
:::

*Example:*

:::cell
```wolfram
Column[lotkaVolterra [{10, 5}, {1.5, 1, 3, 1}]]
```

```wolfram-output media/posts/lotka-volterra-models-in-the-wolfram-language/data/output-03.wl
x′[t] == 1.5 x[t] − x[t] y[t]
y′[t] == −3 y[t] + x[t] y[t]
x[0] == 10
y[0] == 5
```
:::

2. Now, we can simply call our helper function inside `NDSolve`, specifying our initial conditions and parameters. Additionally, we supply a list of variables to solve for, and another containing the name and range of the independent variable, *t*.

:::cell
```wolfram
sol = NDSolve[
  lotkaVolterra[{10, 5}, {1.5, 1, 3, 1}], {x, y}, {t, 0, 20}]
```

![Output](https://phileasdg.github.io/media/posts/lotka-volterra-models-in-the-wolfram-language/output-05.png =754x42)
:::

3. Finally, we can plot these results in the time domain and state space:

*Time domain plot:*

:::cell hide=input
```wolfram
Plot[Evaluate[{x[t], y[t]} /. sol], {t, 0, 20},
 (*iconize:Sequence*)Sequence[PlotRange -> All, PlotLegends -> {"x", "y"},
  PlotStyle -> {Lighter[Blue, 1/2], Lighter[Red, 1/2]},
  PlotTheme -> "Scientific"](*/iconize*)]
```

![Output](https://phileasdg.github.io/media/posts/lotka-volterra-models-in-the-wolfram-language/output-07.png =401x224)
:::

*State space portrait:*

:::cell hide=input
```wolfram
Module[
 {params = {a -> 1.5, b -> 1, c -> 3, d -> 1},
  xRange = (First /@ {NMinimize[{#1[t], 0 < t <= 20}, t],
        NMaximize[{#1[t], 0 < t <= 20}, t]} &)[Values[sol][[1, 1]]],
  yRange = (First /@ {NMinimize[{#1[t], 0 < t <= 20}, t],
        NMaximize[{#1[t], 0 < t <= 20}, t]} &)[Values[sol][[1, 2]]],
  padding = 1/2, streamPlot, parametricPlot},

 streamPlot = StreamPlot[
   Evaluate[{a x - b x y, -c y + d x y} /. params],
   {x, 0, Last@xRange}, {y, 0, Last@yRange}, StreamScale -> 1/10,
   StreamColorFunction -> "GrayTones", PlotLegends -> Automatic];

 parametricPlot =
  ParametricPlot[Evaluate[{x[t], y[t]} /. sol], {t, 0, 20},
   AspectRatio -> True, PlotStyle -> Lighter[Blue, 1/2]];

 Show[{streamPlot, parametricPlot}, FrameLabel -> {"x", "y"},
  PlotTheme -> "Scientific", PlotRange -> {xRange, yRange},
  PlotRangePadding -> padding]
 ]
```

![Output](https://phileasdg.github.io/media/posts/lotka-volterra-models-in-the-wolfram-language/output-09.png =407x362)
:::

#### *Bonus:* Explore it yourself using `Manipulate` {closed}

Take a minute to familiarise yourself with the two-species model and its behaviour by playing with its parameters in the interactive examples below!

*Explore the model in the time domain:*

:::cell hide=input
```wolfram
Manipulate[
 With[{sol = NDSolve[
     lotkaVolterra[{xInit, yInit}, {a, b, c, d}],
     {x, y}, {t, 0, dur}]},
  Quiet@Plot[Evaluate[{x[t], y[t]} /. sol], {t, 0, 20},
    PlotRange -> All, PlotLegends -> {"x", "y"},
    PlotStyle -> {Lighter[Blue, 1/2], Lighter[Red, 1/2]},
    PlotTheme -> "Scientific"]
  ],
 {{xInit, 10}, 0, 20},
 {{yInit, 5}, 0, 20}, Delimiter,
 {{a, 1.5}, 0, 10},
 {{b, 1}, 0, 10},
 {{c, 3}, 0, 10},
 {{d, 1}, 0, 10}, Delimiter,
 {{dur, 20}, 0, 100},(*iconize:Sequence*)Sequence[
 SaveDefinitions -> True, ControlPlacement -> Left](*/iconize*)]
```

![Output](https://phileasdg.github.io/media/posts/lotka-volterra-models-in-the-wolfram-language/output-11.png =692x288)
:::

*Explore it in state space:*

:::cell hide=input
```wolfram
Manipulate[
 Quiet@Module[
   {sol = NDSolve[
      lotkaVolterra[{xInit, yInit}, {a, b, c, d}],
      {x, y}, {t, 0, dur}],
    xRange, yRange, padding = 1/2, streamPlot, parametricPlot},

    xRange = (*iconize:List*)(Map[First, {NMinimize[{#[t], 0 < t <= 20}, t],
        NMaximize[{#[t], 0 < t <= 20}, t]}] &)[Values[sol][[1, 1]]](*/iconize*);
   yRange = (*iconize:List*)(Map[First, {NMinimize[{#[t], 0 < t <= 20}, t],
        NMaximize[{#[t], 0 < t <= 20}, t]}] &)[Values[sol][[1, 2]]](*/iconize*);
   
   streamPlot = StreamPlot[
     Evaluate[{a x - b x y, -c y + d x y}],
     {x, 0, Last@xRange}, {y, 0, Last@yRange},(*iconize:Sequence*)Sequence[StreamScale -> 1/10,
       StreamColorFunction -> "GrayTones", PlotLegends -> Automatic](*/iconize*)];

   parametricPlot =
    ParametricPlot[
     Evaluate[{x[t], y[t]} /. sol], {t, 0, 20},(*iconize:Sequence*)Sequence[AspectRatio -> True,
       PlotStyle -> Lighter[Blue, 1/2]](*/iconize*)];

   Show[{streamPlot, parametricPlot}, FrameLabel -> {"x", "y"},
    PlotTheme -> "Scientific", PlotRange -> {xRange, yRange},
    PlotRangePadding -> padding]
   ],
 {{xInit, 10}, 0, 20},
 {{yInit, 5}, 0, 20},
 {{a, 1.5}, 0, 10},
 {{b, 1}, 0, 10},
 {{c, 3}, 0, 10},
 {{d, 1}, 0, 10},
 {{dur, 20}, 0, 100},(*iconize:Sequence*)Sequence[
 SaveDefinitions -> True, ControlPlacement -> Left](*/iconize*)]
```

![Output](https://phileasdg.github.io/media/posts/lotka-volterra-models-in-the-wolfram-language/output-13.png =701x426)
:::

## Relationships and Food Webs

### Predation Relationships and Food Webs

Suppose we would like to extend our model to three or more species. For a given *n*-species system, we will need to keep track of the **relationships** between species, and their **effects** on one another. We will discuss two ways of storing this information: one to facilitate our conceptual understanding of model configurations, and the other to facilitate the process of building the model system of ODEs. We will discuss the first of these ways here.

Notice that as the number of species *n* in our model grows, so does the number of possible relationships between species (at a rate of 2<sup><em>n</em></sup>, or 2<sup><em>n</em>−1</sup> if we assume the absence of cannibalism in the community). The number of possible combinations of relationships also grows without bounds (at a rate of 2<sup><em>n</em>²</sup>, or 2<sup>(<em>n</em>−1)²</sup> without cannibalism). A set of predation relationships between species is known as a food web.

In a food web, predation relationships are usually represented as arrows from prey to predator species, representing transfer of energy up the web’s component food chains.

*A simple 3-species food web:*

:::cell hide=input
```wolfram
GraphPlot[Graph[{1 -> 2, 1 -> 3, 2 -> 3},
  VertexLabels -> Thread[Range[3] -> {"Fish", "Bigger fish", "Shark"}],
  ImageSize -> Small, PlotTheme -> "Monochrome"],
 PlotRangePadding -> 1/4]
```

![Output](https://phileasdg.github.io/media/posts/lotka-volterra-models-in-the-wolfram-language/output-16.png =116x184)
:::

Since food webs are graphs, we can express them directly in the Wolfram Language using Graph objects (see documentation: [`Graph`](https://reference.wolfram.com/language/ref/Graph.html)). Not all food web configurations will be ecologically meaningful, and some will be analogous to one-another, but expressing them like this helps to get a strong qualitative impression of the relationships they depict (Are we modelling a really simple web, or is it very complicated? How tangled is it? How loopy? How close together are the species? Do they form clusters? And so on). We can also answer questions about the food web parameter spaces. For instance: what structurally distinct categories of 3-species food web are there?

*Categories of three species food webs (Hsu, Ruan, and Yang 2015):*

![Output](https://phileasdg.github.io/media/posts/lotka-volterra-models-in-the-wolfram-language/output-categories.png =367x463)

### *Aside:* What species relationships are possible in an *n*-species system?

We can write a function to generate the possible predation configurations for a species in an *n*-species food web:

*Predation configurations for a species in an n-species food web:*

:::cell
```wolfram
ClearAll[predationConfigs]
Options[predationConfigs] = {"ID" -> 1, "Cannibalism" -> True};

predationConfigs[n_Integer?Positive, OptionsPattern[]] :=
 DeleteDuplicates@Map[
     Rule @@@ If[TrueQ[OptionValue["Cannibalism"]],
            #, DeleteCases[#, {#, #} &@OptionValue["ID"]]] &@
     Thread[{#, OptionValue["ID"]}] &,
     DeleteDuplicates[Sort /@ Permutations[Range[n], n]]]
```
:::

In a 3-species food web, the predation relationship configurations for a species *N*<sub>1</sub> are:

:::cell hide=input
```wolfram
Transpose@
 Dataset[AssociationThread[{"Non-cannibalistic", "Cannibalistic"},
   GatherBy[
    With[{n = 3},
     Map[Graph[{1}, #, ImageSize -> Tiny, PlotRangePadding -> 1/10^3,
        VertexLabels ->
         Thread[(#1 -> Subscript[N, #1] &) /@ VertexList[#1]],
        PlotTheme -> "Monochrome", VertexStyle -> LightGray] &,
      predationConfigs[n, "Cannibalism" -> True]]],
    Length[Cases[EdgeList[#], a_ \[DirectedEdge] a_]] > 0 &]]]
```

![Output](https://phileasdg.github.io/media/posts/lotka-volterra-models-in-the-wolfram-language/output-20.png =228x323)
:::

We can sample possible food web configurations randomly, but this will rarely yield realistic food webs for most contexts. Instead, we might restrict configurations to a subset of forms that fit our criteria, or we might simply look to real world systems for examples.

*Random valid 3-species food webs (with cannibalism):*

:::cell hide=input
```wolfram
SeedRandom["a"];
Row@Table[
  With[{n = 3}, GraphPlot[#, ImageSize -> Tiny] &@Flatten[Table[
      RandomChoice[predationConfigs[3, "ID" -> i]], {i, n}]]],
  5]
```

![Output](https://phileasdg.github.io/media/posts/lotka-volterra-models-in-the-wolfram-language/output-22.png =496x82)
:::

*Random valid 3-species food webs (without cannibalism):*

:::cell hide=input
```wolfram
SeedRandom["a"];
Row@Table[
  With[{n = 3}, GraphPlot[#, ImageSize -> Tiny] &@Flatten[Table[
      RandomChoice[
       predationConfigs[3, "ID" -> i, "Cannibalism" -> False]], {i, n}]]],
  5]
```

![Output](https://phileasdg.github.io/media/posts/lotka-volterra-models-in-the-wolfram-language/output-24.png =496x84)
:::

### Species to Species Effects Representation: The Community Matrix

Whereas graphs are great at helping us intuit the nature of interactions in a community, we typically express interactions in n-species Lotka-Volterra models using a matrix of interaction coefficients called an *interaction matrix*. A perk of this strategy is that it allows us to write the generalised Lotka-Volterra model in a condensed form using linear algebra. We will discuss this condensed form shortly. When the matrix stores the effects of species on other species growth rates, we call this matrix a *community matrix*.

Community matrices are a key concept in quantitative ecology and are used in many competition and predation models. A community matrix A is a square matrix where each element represents the interaction strength between pairs of species in an ecological community. Each cell *A*<sub><em>i,j</em></sub> represents the effect of the average species *j* individual on species *i*’s population growth rate (Novak et al. 2016). The principal diagonal of the matrix captures the species self-interactions, which we usually assume to be negative, to capture the effect of interspecific competition. This constrains species growth in the absence of prey, imposing implicit instantaneous carrying capacities of the system for different species.

*An example Community/Interaction matrix:*

![Community matrix](https://phileasdg.github.io/media/posts/lotka-volterra-models-in-the-wolfram-language/output-matrix.png =146x56)

Note that values in an interaction matrix don’t necessarily correspond to predation relationships. If both *A*<sub><em>i,j</em></sub> and *A*<sub><em>j,i</em></sub> are negative, then the two species are considered to be in direct competition with one another as they negatively affect each other’s population. If *A*<sub><em>i,j</em></sub> is positive but *A*<sub><em>j,i</em></sub> is negative then species *i* is a predator or parasite of species *j*, since *i*’s population grows at *j*’s expense (Positive values for *A*<sub><em>i,j</em></sub> and *A*<sub><em>j,i</em></sub> would be considered mutualism, but we won’t go into that).

In the following sections, I have implemented some simple tools to translate between community matrices and food webs.

#### *Implementation:* Constructing Community Matrices {closed}

First, here are a few ways to construct a community matrix:

*Construct a community matrix from a list of (relationship ⇒ effect) rules:*

:::cell
```wolfram
ClearAll[CommunityMatrix]
CommunityMatrix[effects_List] := With[{n = VertexCount[effects]},
    Normal[SparseArray[Map[List @@ #1 -> #2 & @@ # &, effects]]]
    ]

(*CommunityMatrix[{1\[UndirectedEdge]2->0,1\[DirectedEdge]3->0,2\[DirectedEdge]3->0,2\[DirectedEdge]1->0,3\[DirectedEdge]1->0,3\[DirectedEdge]2->0}]*)
```
:::

*Construct a community matrix from a list of relationship effects on predators `onPredators`, a list of relationship effects on prey `onPrey`, and an optional list of intraspecific competition effects `onSelf`:*

:::cell
```wolfram
CommunityMatrix[onPredators_List, onPrey_List,
  onSelf_List : Nothing] :=
 CommunityMatrix[Flatten[{onPredators, onPrey, \[Gamma]}]]

(*CommunityMatrix[
{1\[DirectedEdge]2->0,1\[DirectedEdge]3->0,2\[DirectedEdge]3->0},
{2\[DirectedEdge]1->0,3\[DirectedEdge]1->0,3\[DirectedEdge]2->0}]*)
```
:::

*Construct a community matrix from webs of interaction effects on predators, prey, and self-effects:*

:::cell
```wolfram
CommunityMatrix[onPredators_Graph, onPrey_Graph,
  onSelf_Graph : Nothing] := With[{effects = Flatten[
     Thread[EdgeList[#] -> PropertyValue[#, EdgeWeight]] & /@
      {onPredators, onPrey, onSelf}]},
  CommunityMatrix[effects]]

CommunityMatrix[{onPredators_Graph, onPrey_Graph}] :=
 CommunityMatrix[onPredators, onPrey]
CommunityMatrix[{onPredators_Graph, onPrey_Graph,
   onSelf_Graph : Nothing}] :=
 CommunityMatrix[onPredators, onPrey, onSelf]

(*CommunityMatrix[onPredators,onPrey]*)
```
:::

*Construct a community matrix from an association containing relationship effect-weighted food webs or the equivalent weighted adjacency matrices:*

:::cell
```wolfram
CommunityMatrix[effects_Association] :=
 With[{head = Head[First[effects]]}, Which[
      head === Graph, CommunityMatrix[Values[effects]],
      head === List, Total[Values[effects]]]] /;
  TrueQ[Equal @@ (Head /@ Values[effects])]

(*CommunityMatrix[model4Webs[[1]]]*)
```
:::

#### *Implementation:* Extracting information from the Community Matrix {closed}

We might also like to recover information from community matrices. Here are a few functions to help with that too:

*Construct a weighted graph representing the interactions specified in a community matrix:*

:::cell
```wolfram
ClearAll[CommunityMatrixGraph]
CommunityMatrixGraph[mat_List] := 
 WeightedAdjacencyGraph[ReplaceAll[mat, 0 -> \[Infinity]],
  (*iconize:Sequence*)Sequence[EdgeLabels -> "EdgeWeight",
   VertexLabels -> With[{l = Length[mat]},
     If[l > 26, Range[l], Thread[Range[l] -> Take[Alphabet[], -l]]]],
   PlotTheme -> "Monochrome"](*/iconize*)]

(*CommunityMatrixGraph[{{-2,-1,0},{0,-1,-2},{-2.6,-1.6,-3}}]*)
```
:::

## Three+ species Lotka-Volterra

### Generalised Lotka-Volterra: How Does it Work?

We can model competition and predation systems with more than two species using the generalised form of the Lotka-Volterra model, which we write:

![](../../media/posts/lotka-volterra-models-in-the-wolfram-language/Screenshot-2024-05-01-at-13.24.26.png =181x94)

where

- *X* is a vector of population sizes or densities.
- The vector *f* is given by *f* = *r* + *A X*, where *r* is a vector of intrinsic growth rates, and *A* is the community matrix or interaction matrix of the system.

We will define the intrinsic growth rates slightly differently from our approach for the two-species model, as we assume that each species has a positive intrinsic growth rate. We account for the negative effect of a species' intraspecific competition in the absence of food (on its intrinsic growth rates) in the diagonal of the community matrix.

### Three Species Lotka-Volterra in the Wolfram Language

#### *Implementation:* Constructing Generalised Lotka Volterra Systems of ODEs and Vector Fields {closed}

To build the model, we need to express the differential equations that describe it. We can write a short function to generate these equations for us:

*Set up the ODEs and initial conditions describing a n-species Lotka-Volterra model:*

:::cell
```wolfram
ClearAll[GeneralizedLotkaVolterraODEs]
Options[GeneralizedLotkaVolterraODEs] = {"Variables" -> Automatic};

GeneralizedLotkaVolterraODEs[init_List, r_List,
  interactionMatrix_List, OptionsPattern[]] :=
 Module[{unks, eqs, initEqs},
     If[OptionValue["Variables"] === Automatic,
    unks = Array[x[#][t] &, Length[init]],
    unks = Table[
      var[t], {var, OptionValue["Variables"]}]];(*define the unkowns*)
     eqs =
    Thread[D[unks, t] ==
      unks (r + interactionMatrix . unks)];(*write the system of ODEs*)
     initEqs =
    Thread[(unks /. t -> 0) ==
      init];(*write the equations for initial conditions*)
     {eqs, initEqs}(*return the resulting model setup*)
     ] /; SameQ @@ (Length /@ {init, r, interactionMatrix})

GeneralizedLotkaVolterraODEs[vars_List, init_List, r_List,
  interactionMatrix_List] := GeneralizedLotkaVolterraODEs[
    init, r, interactionMatrix, "Variables" -> vars]

(*GeneralizedLotkaVolterraODEs[{x,y,z},{.1,.8,.3},{3,4,7.2},{{-.5,-1.,0.},{0.,-1.,-2.},{-2.6,-1.6,-3.}}]*)
```
:::

*Example:*

:::cell
```wolfram
Column /@
 GeneralizedLotkaVolterraODEs[{x, y, z}, {.1, .8, .3}, {3, 4,
   7.2}, {{-.5, -1., 0.}, {0., -1., -2.}, {-2.6, -1.6, -3.}}]
```

```wolfram-output media/posts/lotka-volterra-models-in-the-wolfram-language/data/output-32.wl
x′[t] == x[t] (3. − 0.5 x[t] − 1. y[t])                x[0] == 0.1
y′[t] == y[t] (4. − 1. y[t] − 2. z[t])                 y[0] == 0.8
z′[t] == (7.2 − 2.6 x[t] − 1.6 y[t] − 3. z[t]) z[t]    z[0] == 0.3
```
:::

We may also need to study the vector field corresponding to a given model setup.

*Construct the vector field describing a configuration of the generalised Lotka-Volterra model:*

:::cell
```wolfram
ClearAll[LotkaVolterraVectorField]
Options[LotkaVolterraVectorField] = {"Variables" -> Automatic};

LotkaVolterraVectorField[init_List, r_List, interactionMatrix_List,
  OptionsPattern[]] :=
   (GeneralizedLotkaVolterraODEs[##] & @@ {init, r, interactionMatrix,
      (*iconize:If*)If[OptionValue["Variables"] === Automatic, Nothing,
        "Variables" -> OptionValue["Variables"]](*/iconize*)})[[1, All, -1]] /. a_[t] -> a

LotkaVolterraVectorField[vars_List, init_List, r_List,
  interactionMatrix_List] :=
   LotkaVolterraVectorField[init, r, interactionMatrix,
  "Variables" -> vars]

(*StreamPlot3D[LotkaVolterraVectorField[{x,y,z},{.1,.8,.3},{3,4,7.2},{{-.5,-1.,0.},{0.,-1.,-2.},{-2.6,-1.6,-3.}}],{x,0,2},{y,0,2},{z,0,2}]*)
```
:::

*Example:*

:::cell
```wolfram
Column@LotkaVolterraVectorField[{x, y, z}, {.1, .8, .3}, {3, 4,
   7.2}, {{-.5, -1., 0.}, {0., -1., -2.}, {-2.6, -1.6, -3.}}]
```

```wolfram-output media/posts/lotka-volterra-models-in-the-wolfram-language/data/output-35.wl
x (3. − 0.5 x − 1. y)
y (4. − 1. y − 2. z)
(7.2 − 2.6 x − 1.6 y − 3. z) z
```
:::

And finally, it will be helpful to have a function to preview 3-species model trajectories in phase space.

*Make a phase space plot of the trajectory of a Lotka-Volterra 3-species model:*

:::cell
```wolfram
ClearAll[LotkaVolterraPhasePortrait3D]
Options[LotkaVolterraPhasePortrait3D] = {"Variables" -> Automatic,
   PlotRangePadding -> 1/4, AxesLabel -> Automatic};
LotkaVolterraPhasePortrait3D[init_List, r_List,
  interactionMatrix_List, duration_, OptionsPattern[]] := Module[{
     vars, sol, field, crdBounds},

    vars =
   If[OptionValue["Variables"] === Automatic,
    Array[x[#1] &, Length[init]], OptionValue["Variables"]];
    sol =
   NDSolve[GeneralizedLotkaVolterraODEs[##] & @@ {vars, init, r,
      interactionMatrix}, vars, {t, 0, duration}];
    field =
   LotkaVolterraVectorField[##] & @@ {vars, init, r,
     interactionMatrix};

    crdBounds = With[{fs = Values[First[sol]]},
        Table[{-OptionValue[PlotRangePadding],
       OptionValue[PlotRangePadding]}, 3] +
     Array[First /@ With[{f = fs[[#]]}, {
                NMinimize[f[t], #1 < t <= #2, t],
                NMaximize[f[t], #1 < t <= #2, t]} & @@
          f["Domain"][[1]]] &, 3]];

    Show[VectorPlot3D[field, ##,
      (*iconize:Sequence*)Sequence[PlotTheme -> "Detailed",
        VectorStyle -> Directive[Thickness[1/10^3], Opacity[1/10]],
        VectorColorFunction -> "GrayTones", VectorPoints -> 6,
        Lighting -> {{"Ambient", White}}](*/iconize*)] & @@
    Map[Flatten, Thread[{vars, crdBounds}]],
   ParametricPlot3D[
    Evaluate[Table[var[t], {var, vars}] /. sol], {t, 0, duration},
    (*iconize:List*)PlotStyle -> Directive[Thickness[1/(100 2)], Lighter[Blue, 1/2]](*/iconize*)],
   (*iconize:Sequence*)Sequence[Axes -> True,
    AxesLabel -> If[OptionValue[AxesLabel] === Automatic, vars, OptionValue[AxesLabel]],
    BoxRatios -> True](*/iconize*)]]

LotkaVolterraPhasePortrait3D[vars_List, init_List, r_List,
  interactionMatrix_List, duration_?NumericQ, OptionsPattern[]] :=
   LotkaVolterraPhasePortrait3D @@ {init, r, interactionMatrix,
   duration,
   (*iconize:Sequence*)Sequence["Variables" -> vars, Sequence[
     AxesLabel -> OptionValue[AxesLabel],
     PlotRangePadding -> OptionValue[PlotRangePadding]]](*/iconize*)}
```
:::

*Example:*

:::cell
```wolfram
LotkaVolterraPhasePortrait3D[
 (*(*List of of state variables*){x,y,z},*)
 (*Initial conditions*){.1, .8, .3},
 (*Intrinsic growth rates*){3, 4, 7.2},
 (*Interaction matrix*)
 {{-.5, -1., 0.}, {0., -1., -2.}, {-2.6, -1.6, -3.}},
 100,
 AxesLabel -> {"Species 1 (x)", "Species 2 (y)", "Species 3 (z)"}]
```

![Output](https://phileasdg.github.io/media/posts/lotka-volterra-models-in-the-wolfram-language/output-38.png =358x304)
:::

#### Numerical Approximation of Generalised Lotka-Volterra Dynamics

We can compose the `GeneralizedLotkaVolterraODEs` function defined in the previous subsection with `NDSolve` to numerically approximate the trajectories of arbitrary three-species Lotka-Volterra models. The process is the same as for the two-species model.

We can use `GeneralizedLotkaVolterraODEs` to generate the system of ODEs for the given initial parameters:

- *vars* - a list of variable names (optional),
- *init* - a list of initial population sizes
- *r* - a list of species intrinsic growth rates
- *interactionMatrix* - a matrix describing community interactions (in our examples, a community matrix)

*Generate a system of ODEs for a Generalised Lotka-Volterra model from provided parameters:*

:::cell hide=input
```wolfram
sys = GeneralizedLotkaVolterraODEs[
   (*List of of state variables*){x, y, z},
   (*Initial conditions*){.1, .8, .3},
   (*Intrinsic growth rates*){3, 4, 7.2},
   (*Interaction matrix*){{-0.5, -1.,
     0.}, {0., -1., -2.}, {-2.6, -1.6, -3.}}];

Column /@ sys
```

```wolfram-output media/posts/lotka-volterra-models-in-the-wolfram-language/data/output-40.wl
x′[t] == x[t] (3. − 0.5 x[t] − 1. y[t])                x[0] == 0.1
y′[t] == y[t] (4. − 1. y[t] − 2. z[t])                 y[0] == 0.8
z′[t] == (7.2 − 2.6 x[t] − 1.6 y[t] − 3. z[t]) z[t]    z[0] == 0.3
```
:::

Using `CommunityMatrixGraph`, we can construct a weighted graph from the community matrix to get an idea of the relationships that define the system at a glance.

*Visualise the community interactions described by the community matrix:*

:::cell hide=input
```wolfram
CommunityMatrixGraph[{{-0.5, -1., 0.}, {0., -1., -2.}, {-2.6, -1.6, -3.}}] // 
 GraphPlot[#, ImageSize -> Small] &
```

![Output](https://phileasdg.github.io/media/posts/lotka-volterra-models-in-the-wolfram-language/output-42.png =178x155)
:::

And `NDSolve` to numerically approximate the population trajectories of the model.

*Numerical solutions to the model ODEs:*

:::cell
```wolfram
sol3D = NDSolve[(*Equations*)sys, {x, y, z}, {t, 0, 100}]
```

![Output](https://phileasdg.github.io/media/posts/lotka-volterra-models-in-the-wolfram-language/output-44.png =765x93)
:::

We can then plot the solutions in the time domain and state space:

*Time domain plot:*

:::cell
```wolfram
Plot[Evaluate[{x[t], y[t], z[t]} /. sol3D], {t, 0, 100},
 PlotLegends -> Table["Species " <> ToString[n], {n, 3}]]
```

![Output](https://phileasdg.github.io/media/posts/lotka-volterra-models-in-the-wolfram-language/output-46.png =453x218)
:::

*State space portrait (now in 3D!):*

:::cell
```wolfram
ParametricPlot3D[Evaluate[{x[t], y[t], z[t]} /. sol3D],
 {t, 0, 100}, AxesLabel -> Table["Species " <> ToString[n], {n, 3}]]
```

![Output](https://phileasdg.github.io/media/posts/lotka-volterra-models-in-the-wolfram-language/output-48.png =358x331)
:::

#### *Bonus:* Explore it yourself using `Manipulate`

Take a minute to familiarise yourself with the three-species model by playing with its parameters in the interactive examples below. Note, however, that the behaviour is to a large extent determined by the community matrix, and that you do not control this directly in the following demonstrations (although if you unfold the code cells, you can). Note also that these demonstrations will run slower in the browser. Keep these limitations in mind while you explore.

*Explore the model in the time domain:*

:::cell hide=input
```wolfram
Manipulate[
 Module[{
   x0 = {x01, x02, x03},
   r = {r1, r2, r3},
   A = {{-.5, -1., 0.}, {0., -1., -2.}, {-2.6, -1.6, -3.}},
   unks, sys, sol},

  unks = {x[t], y[t], z[t]};
  sol = Quiet@
    NDSolve[GeneralizedLotkaVolterraODEs[{x, y, z}, x0, r, A],
     unks, {t, 0, dur}];

  Plot[Evaluate[unks /. sol], {t, 0, dur}, PlotRange -> All]
  ],
 {{x01, .1}, 0, 1}, {{x02, .8}, 0, 1}, {{x03, .3}, 0, 1}, Delimiter,
 {{r1, 3}, 0, 10}, {{r2, 4}, 0, 10}, {{r3, 7.2}, 0, 10}, Delimiter,
 {{dur, 100}, 1, 400},(*iconize:Sequence*)Sequence[
 ControlPlacement -> Left, SaveDefinitions -> True](*/iconize*)]
```

![Output](https://phileasdg.github.io/media/posts/lotka-volterra-models-in-the-wolfram-language/output-50.png =641x285)
:::

*Explore it in state space:*

:::cell hide=input
```wolfram
Manipulate[
 Module[{
   init = {x01, x02, x03},
   r = {r1, r2, r3},
   A = {{-.5, -1., 0.}, {0., -1., -2.}, {-2.6, -1.6, -3.}},
   unks, sys, sol, dur = dur},

  (*sys=*)Quiet@LotkaVolterraPhasePortrait3D[
    (*Initial conditions*)init,
    (*Intrinsic growth rates*)r,
    (*Interaction matrix*)A,
    (*Simulation duration*)100,
    AxesLabel -> {"Species 1 (x)", "Species 2 (y)", "Species 3 (z)"}]
  (*unks={x[t],y[t],z[t]};
  sol=NDSolve[sys,unks,{t,0,dur}];

  ParametricPlot3D[Evaluate[unks/.sol],{t,0,dur},PlotRange->All]
  *)],
 {{x01, .1}, 0, 1}, {{x02, .1}, 0, 1}, {{x03, .1}, 0, 1}, Delimiter,
 {{r1, 3}, 0, 10}, {{r2, 4}, 0, 10}, {{r3, 7.2}, 0, 10}, Delimiter,
 {{dur, 40}, 1, 400},(*iconize:Sequence*)Sequence[
 ControlPlacement -> Left, SaveDefinitions -> True](*/iconize*)]
```

![Output](https://phileasdg.github.io/media/posts/lotka-volterra-models-in-the-wolfram-language/output-52.png =641x350)
:::

## Closing Notes: Four species and more

The generalised model we have discussed in this short text extends beyond three species systems. In fact, the tools we have developed will allow us to model any finite n-species closed-food web, that is, any system that we can express using a finite number of species initial population sizes, intrinsic growth rates, and interactions. It should be noted that just because we can specify a model does not always mean we can accurately solve for its behaviour: we are restricted by the limits of numerical approximation and our available computational power)

Still, we can easily model four species webs. Let’s prepare two four species models. We’ll define some weighted webs describing the various interaction effects of our system:

:::cell hide=input
```wolfram
fourSpeciesWebs = {
 <|"onPredators" -> (*iconize:Graph*)Graph[{1, 2, 3, 4}, {1 -> 2, 1 -> 3, 2 -> 3, 2 -> 4, 3 -> 4}, EdgeWeight -> {-1.09, -1.52, -0.3168, -0.9792, -0.7191}, EdgeLabels -> "EdgeWeight", VertexLabels -> {1 -> "w", 2 -> "x", 3 -> "y", 4 -> "z"}, ImageSize -> Tiny, PlotTheme -> "Monochrome"](*/iconize*),
   "onPrey" -> (*iconize:Graph*)Graph[{1, 2, 3, 4}, {3 -> 1, 4 -> 1, 4 -> 2, 4 -> 3}, EdgeWeight -> {-3.5649, -1.5367, -0.6477, -0.4445}, EdgeLabels -> "EdgeWeight", VertexLabels -> {1 -> "w", 2 -> "x", 3 -> "y", 4 -> "z"}, ImageSize -> Tiny, PlotTheme -> "Monochrome"](*/iconize*),
   "onSelf" -> (*iconize:Graph*)Graph[{1, 2, 3, 4}, {1 <-> 1, 2 <-> 2, 3 <-> 3, 4 <-> 4}, EdgeWeight -> {-1., -0.72, -1.53, -1.27}, EdgeLabels -> "EdgeWeight", VertexLabels -> {1 -> "w", 2 -> "x", 3 -> "y", 4 -> "z"}, ImageSize -> Tiny, PlotTheme -> "Monochrome"](*/iconize*)|>,
 <|"onPredators" -> (*iconize:Graph*)Graph[{1, 2, 3, 4}, {1 -> 2, 1 -> 3, 1 -> 4, 2 -> 3, 2 -> 4, 3 -> 4}, EdgeWeight -> {-1.09, -1, -0.4, -0.3168, -0.9792, -0.7191}, EdgeLabels -> "EdgeWeight", VertexLabels -> {1 -> "w", 2 -> "x", 3 -> "y", 4 -> "z"}, ImageSize -> Tiny, PlotTheme -> "Monochrome"](*/iconize*),
   "onPrey" -> (*iconize:Graph*)Graph[{1, 2, 3, 4}, {3 -> 1, 4 -> 1, 4 -> 2, 4 -> 3}, EdgeWeight -> {-3.5649, -1.5367, -0.6477, -0.4445}, EdgeLabels -> "EdgeWeight", VertexLabels -> {1 -> "w", 2 -> "x", 3 -> "y", 4 -> "z"}, ImageSize -> Tiny, PlotTheme -> "Monochrome"](*/iconize*),
   "onSelf" -> (*iconize:Graph*)Graph[{1, 2, 3, 4}, {1 <-> 1, 2 <-> 2, 3 <-> 3, 4 <-> 4}, EdgeWeight -> {-1., -0.72, -1.53, -1.27}, EdgeLabels -> "EdgeWeight", VertexLabels -> {1 -> "w", 2 -> "x", 3 -> "y", 4 -> "z"}, ImageSize -> Tiny, PlotTheme -> "Monochrome"](*/iconize*)|>};

Dataset[fourSpeciesWebs]
```

![Output](https://phileasdg.github.io/media/posts/lotka-volterra-models-in-the-wolfram-language/output-54.png =300x250)
:::

We can construct the community matrix describing either of these using the `CommunityMatrix` function. For example, take the first row of interaction webs from the above dataset:

:::cell
```wolfram
MatrixForm@CommunityMatrix[First[fourSpeciesWebs]]
```

```wolfram-output media/posts/lotka-volterra-models-in-the-wolfram-language/data/output-56.wl
(  −1.      −1.09    −1.52     0      )
(   0       −0.72    −0.3168  −0.9792 )
(  −3.5649   0       −1.53    −0.7191 )
(  −1.5367  −0.6477  −0.4445  −1.27   )
```
:::

We model following the model construction steps discussed in the previous section.

*Explore the models in the time domain:*

:::cell hide=input
```wolfram
Manipulate[
 Module[{
   x0 = {x01, x02, x03, x04},
   r = {r1, r2, r3, r4},
   A = CommunityMatrix[fourSpeciesWebs[[web]]],
   unks, sys, sol, dur = dur},

  sys = GeneralizedLotkaVolterraODEs[{w, x, y, z}, x0, r, A];
  unks = {w[t], x[t], y[t], z[t]};
  sol = Quiet@NDSolve[sys, unks, {t, 0, dur}];

  Plot[Evaluate[unks /. sol], {t, 0, dur}, PlotRange -> All]],

 {{web, 1, "Web"},
  Thread[Range[2] -> {"Four species web 1", "Four species web 2"}],
  ControlType -> PopupMenu}, Delimiter,
 {{x01, .1}, 0, 1}, {{x02, .8}, 0, 1}, {{x03, .3}, 0, 1}, {{x04, .5},
  0, 1}, Delimiter,
 {{r1, 1}, 0, 10}, {{r2, 0.72}, 0, 10}, {{r3, 1.53}, 0,
  10}, {{r4, 1.27}, 0, 10}, Delimiter,
 {{dur, 300}, 1, 500},(*iconize:Sequence*)Sequence[
 ControlPlacement -> Left, SaveDefinitions -> True](*/iconize*)]
```

![Output](https://phileasdg.github.io/media/posts/lotka-volterra-models-in-the-wolfram-language/output-58.png =645x376)
:::

<strong>Note:</strong> What happened to the state-space plot? Well, we’ve run out of spatial dimensions to express the behaviour of the system, and in the interest of keeping this post short, we’ll leave things there for now.

Consider what we have achieved in this short text. If you have read this far, I hope to have inspired you to think of how you might answer your own ecological questions in the Wolfram Language. If your questions expand on the subject of this post, I hope the tools I have developed within will help jumpstart your exploration! And please, don’t hesitate to reach out to me with any questions you may have about this work.

## Sources Cited

Allesina, Stefano. 2 Generalized Lotka-Volterra | A Tour of the Generalized Lotka-Volterra Model. Accessed 5 October 2023. <a href="https://stefanoallesina.github.io/Sao_Paulo_School/intro.html">https://stefanoallesina.github.io/Sao_Paulo_School/intro.html</a>.

Bacaër, Nicolas. ‘Lotka, Volterra and the Predator–Prey System (1920–1926)’. In A Short History of Mathematical Population Dynamics, edited by Nicolas Bacaër, 71–76. London: Springer, 2011. <a href="https://doi.org/10.1007/978-0-85729-115-8_13">https://doi.org/10.1007/978-0-85729-115-8_13</a>.

Baigent, Steve. ‘Lotka-Volterra Dynamics - An Introduction.’, 2010.

Hsu, Sze-Bi, Shigui Ruan, and Ting-Hui Yang. ‘Analysis of Three Species Lotka–Volterra Food Web Models with Omnivory’. Journal of Mathematical Analysis and Applications 426, no. 2 (15 June 2015): 659–87. <a href="https://doi.org/10.1016/j.jmaa.2015.01.035">https://doi.org/10.1016/j.jmaa.2015.01.035</a>.

Kingsland, Sharon. ‘Alfred J. Lotka and the Origins of Theoretical Population Ecology’. Proceedings of the National Academy of Sciences of the United States of America 112, no. 31 (4 August 2015): 9493–95. <a href="https://doi.org/10.1073/pnas.1512317112">https://doi.org/10.1073/pnas.1512317112</a>.

Lee, Benjamin. ‘Determination of the Parameters in Lotka-Volterra Equations from Population Measurements---Algorithms and Numerical Experiments’. SIAM Undergraduate Research Online 14 (1 January 2021). <a href="https://doi.org/10.1137/20S1383161">https://doi.org/10.1137/20S1383161</a>.

Lotka, Alfred J. ‘Analytical Note on Certain Rhythmic Relations in Organic Systems’. Proceedings of the National Academy of Sciences of the United States of America 6, no. 7 (July 1920): 410–15.

———. ‘Contribution to the Theory of Periodic Reactions’. The Journal of Physical Chemistry 14, no. 3 (1 March 1910): 271–74. <a href="https://doi.org/10.1021/j150111a004">https://doi.org/10.1021/j150111a004</a>.

———. ‘Natural Selection as a Physical Principle*’. Proceedings of the National Academy of Sciences 8, no. 6 (June 1922): 151–54. <a href="https://doi.org/10.1073/pnas.8.6.151">https://doi.org/10.1073/pnas.8.6.151</a>.

Novak, Mark, Justin D. Yeakel, Andrew E. Noble, Daniel F. Doak, Mark Emmerson, James A. Estes, Ute Jacob, M. Timothy Tinker, and J. Timothy Wootton. ‘Characterizing Species Interactions to Understand Press Perturbations: What Is the Community Matrix?’ Annual Review of Ecology, Evolution, and Systematics 47, no. 1 (2016): 409–32. <a href="https://doi.org/10.1146/annurev-ecolsys-032416-010215">https://doi.org/10.1146/annurev-ecolsys-032416-010215</a>.

Volterra, Vito. Variazioni e fluttuazioni del numero d’individui in specie animali conviventi, &amp;c. Memoria / R. comitato talassografico italiano, 1927.
## Further Readings

‘Lotka-Volterra Equations -- from Wolfram MathWorld’. Accessed 5 October 2023. <a href="https://mathworld.wolfram.com/Lotka-VolterraEquations.html">https://mathworld.wolfram.com/Lotka-VolterraEquations.html</a>.

‘Lotka-Volterra Model - an Overview | ScienceDirect Topics’. Accessed 5 October 2023. <a href="https://www.sciencedirect.com/topics/earth-and-planetary-sciences/lotka-volterra-model">https://www.sciencedirect.com/topics/earth-and-planetary-sciences/lotka-volterra-model</a>.

A Short History of Mathematical Population Dynamics by Nicolas Bacaër, n.d.

Essington, Timothy E. Introduction to Quantitative Ecology: Mathematical and Statistical Modelling for Beginners. Oxford, United Kingdom: Oxford University Press, 2021.

Kot, Mark. Elements of Mathematical Ecology. 1st edition. Cambridge: Cambridge University Press, 2001.
