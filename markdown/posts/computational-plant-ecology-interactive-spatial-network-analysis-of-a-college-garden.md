---
title: "Computational Plant Ecology: Interactive Spatial Network Analysis of a College Garden"
date: "2025-08-23T02:06"
tags: ["Complex Systems", "Ecology", "Environmental Science", "Geography & GIS", "Modelling", "Network Science", "Wolfram Language", "Art", "Programming", "Work at Wolfram"]
thumbnail: "media/posts/computational-plant-ecology-interactive-spatial-network-analysis-of-a-college-garden/banner.png"
thumbWidth: 2286
thumbHeight: 1076
date_modified: "2026-01-17T21:09:00+01:00"
date_published: "2025-08-23T02:06:57+02:00"
---

**Note:** This post was originally a short technical article I shared on the Wolfram Community forum. The code is included here, ready to copy. You can also see the original post [here](https://community.wolfram.com/groups/-/m/t/3535315). 

## Introduction

About a year ago, a student at College of the Atlantic reached out to me for advice on a capstone project. She was interested in using Wolfram Language to make an interactive map of the college’s Sunken Garden, and exhibiting it as a kind of art installation. To help her get started, I traced a [map of the garden](https://www.coa.edu/live/files/841-appendix-1-sunken-garden-brochure-pdf) using the image Coordinates tool in a Wolfram Notebook and made two data representations of the garden: a point cloud of plant locations by species and a network of the garden’s paths.

Although her project ended up taking a different direction, the idea stuck with me. After stumbling upon the files recently I was inspired to see if I could build the representations I had made into a fully interactive map. Over the weekend, I dusted off this old notebook and got to work figuring out:

1. What interesting things can be said about the garden data?

2. What kind of interactions and interfaces to the data would feel compelling to a general audience interested in the Sunken Garden.

3. How to package and deploy this experience as a website.

This post is a short reflection on that process, and how I used Wolfram to prototype and design the final website, which you can visit [here](https://phileasdg.github.io/coa-sunken-garden/), or read along to discover bit by bit.

## Sketching a digital garden

The first step was to import a copy of the [map from the brochure](https://www.coa.edu/live/files/841-appendix-1-sunken-garden-brochure-pdf):

:::cell
```wolfram
garden = Import["https://phileasdg.github.io/media/posts/computational-plant-ecology-interactive-spatial-network-analysis-of-a-college-garden/garden.png"];
```
:::


I traced the map image twice: once for plant label coordinates, and once for a rough sample of points along the garden path using the image Coordinates tool described in [this tutorial](https://reference.wolfram.com/language/workflow/GetCoordinatesFromAnImage.html) (and I later found [this one too](https://mathematica.stackexchange.com/questions/214497/making-a-graph-or-network-interactively-over-an-image)). It was a surprisingly meditative experience. I grouped points corresponding to the same species together, and constructed a network representation of the garden path based on my path point sample. I was left with a dataset of plant positions, and a path network.

Here’s a preview of the plant positions data:

:::cell hide=input
```wolfram
plantPositions = (*iconize:Dataset*)Dataset[<|"Amelanchier alnifolia" -> {{347, 1091}, {192, 1098}},
  "Aronia melanocarpa" -> {{142, 290}, {141, 374}}, "Cornus mas" -> {{597, 138}},
  "Forsythia sp." -> {{35, 165}, {33, 43}},
  "Lonicera caerulea" -> {{596, 653}, {600, 542}, {261, 551}, {258, 662}},
  "Malus sp." -> {{205, 781}}, "Philadelphus lewisii" -> {{447, 305}, {377, 308}},
  "Prunus maritima" -> {{582, 445}, {545, 398}, {506, 358}},
  "Rhododendron sp." -> {{351, 227}},
  "Ribes rubrum" -> {{77, 358}, {68, 506}, {85, 565}, {91, 626}, {15, 738},
    {12, 877}, {21, 939}, {52, 989}, {56, 1020}, {89, 1030}, {149, 1088}},
  "Rosa glauca" -> {{731, 888}, {269, 462}, {664, 396}},
  "Sambucus canadensis" -> {{67, 228}},
  "Sorbaria sorbifolia" -> {{773, 801}, {775, 709}, {772, 574}, {772, 447}},
  "Swida alternifolia" -> {{574, 1088}, {446, 1119}, {382, 1052}},
  "Syringa vulgaris" -> {{679, 279}},
  "Vaccinium corymbosum" -> {{130, 682}, {150, 621}, {130, 565}, {130, 506},
    {125, 439}},
  "Viburnum trilobum" -> {{8, 794}, {71, 1098}, {7, 992}, {41, 665}, {36, 556},
    {32, 440}}, "Actaea racemosa" -> {{71, 781}, {94, 950}},
  "Actinidia arguta" -> {{442, 227}, {81, 307}}, "Astilbe sp." -> {{126, 732}},
  "Brunnera sp." -> {{155, 761}},
  "Hydrastis canadensis" -> {{294, 947}, {237, 977}, {144, 993}},
  "Iris sibirica" -> {{456, 414}, {386, 417}, {381, 530}, {509, 592}, {414, 685}},
  "Leucanthemum sp." -> {{691, 636}, {175, 702}, {175, 469}},
  "Paeonia suffruticosa" -> {{528, 1005}, {382, 998}, {468, 902}, {404, 907},
    {560, 271}}, "Rodgersia aesculifolia" -> {{479, 235}},
  "Vaccinium angustifolium" -> {{524, 741}, {515, 465}},
  "Adiantum pedatum" -> {{108, 914}, {114, 787}},
  "Anemone canadensis" -> {{214, 373}, {270, 279}},
  "Anemone hupehensis" -> {{456, 999}}, "Arctostaphylos uva-ursi" -> {{340, 723}},
  "Dicentraspectabilis sp." -> {{212, 916}, {205, 815}},
  "Digitalis grandiflora" -> {{340, 334}},
  "Echinacea purpurea" -> {{460, 357}, {383, 354}},
  "Epimedium grandiflorum" -> {{396, 766}, {461, 768}, {465, 862}, {406, 861}},
  "Fragaria vesca" -> {{521, 504}, {523, 684}},
  "Gaultheria procumbens" -> {{138, 911}},
  "Geranium sp." -> {{326, 488}, {303, 387}}, "Heuchera americana" -> {{182, 733}},
  "Hemerocallis fulva" -> {{469, 528}, {486, 653}, {342, 605}},
  "Iris versicolor" -> {{470, 606}, {418, 550}, {385, 620}},
  "Ligularia stenocephala" -> {{199, 242}},
  "Physostegia virginiana" -> {{257, 247}},
  "Rheum palmatum" -> {{568, 794}, {333, 831}},
  "Tanacetum vulgare" -> {{469, 328}}, "Tiarella cordifolia" -> {{601, 917}},
  "Sanguinaria canadensis" -> {{172, 963}},
  "Vaccinium macrocarpon" -> {{458, 566}, {391, 569}, {439, 637}}|>,
  TypeSystem`Assoc[TypeSystem`Atom[String],
    TypeSystem`Vector[TypeSystem`Vector[TypeSystem`Atom[Integer], 2],
      TypeSystem`AnyLength], 48], <|MaxItems -> 6|>](*/iconize*)
```

![Output](https://phileasdg.github.io/media/posts/computational-plant-ecology-interactive-spatial-network-analysis-of-a-college-garden/Screenshot-2025-09-13-at-20.43.44.png =300x)
:::


Here’s the original map with digital labels:

:::cell
```wolfram
With[
    {cf = ColorData[91], plantLabels = Normal[plantPositions]},
    {colors = cf /@ Range[Length[#]] &@ Keys[plantLabels]},
    Labeled[HighlightImage[garden, Thread[{colors, Values[plantLabels]}]],
    SwatchLegend[##, LegendLayout -> {"Column", 2}] & @@ {colors,
      Keys[plantLabels]}, Right]
    ]
```

![Output](https://phileasdg.github.io/media/posts/computational-plant-ecology-interactive-spatial-network-analysis-of-a-college-garden/1vekqgrzks5j4.png =1492x1224)
:::


And here’s the network representation of the path:

:::cell hide=input
```wolfram
gardenPath = Graph[{1, 2, 3, 4, 5, 6, 7, 8, 36, 61, 9, 10, 30, 11, 33, 12, 19, 13, 14, 15, 20, 16, 17, 22, 18, 21, 40, 41, 42, 54, 55, 56, 23, 24, 27, 48, 25, 26, 43, 28, 29, 53, 31, 32, 57, 58, 34, 35, 39, 37, 38, 44, 45, 46, 47, 49, 50, 51, 62, 52, 65, 59, 60, 67, 63, 64, 66, 68, 69},
{1  2, 2  3, 3  4, 4  5, 5  6, 5  7, 6  7, 7  8, 8  36, 8  61, 8  9, 9  10, 10  30, 10  11, 10  33, 11  12, 12  19, 12  13, 13  14, 14  15, 14  20, 15  16, 16  17, 16  22, 17  18, 18  19, 18  21, 20  40, 20  41, 20  42, 21  54, 21  55, 21  56, 22  23, 23  24, 23  27, 23  48, 24  25, 25  26, 26  41, 26  43, 27  28, 28  29, 29  53, 29  54, 30  31, 31  32, 32  56, 32  57, 32  58, 33  34, 34  35, 35  39, 36  37, 37  38, 38  39, 39  40, 40  42, 41  43, 41  42, 43  44, 44  45, 45  46, 46  47, 47  48, 47  49, 49  50, 50  51, 50  62, 51  52, 51  65, 51  62, 52  53, 52  65, 53  54, 54  55, 55  56, 56  57, 57  58, 58  59, 59  60, 59  67, 60  61, 60  67, 62  63, 63  64, 65  66, 67  68, 68  69},
 VertexCoordinates -> {{22, 105}, {108, 90}, {190, 85}, {290, 106}, {369, 134}, {466, 168}, {412, 191}, {419, 260}, {498, 290}, {336, 295}, {418, 322}, {422, 376}, {341, 414}, {421, 427}, {491, 400}, {424, 486}, {352, 525}, {489, 517}, {536, 588}, {508, 667}, {598, 592}, {432, 712}, {354, 678}, {436, 769}, {314, 602}, {251, 602}, {653, 539}, {656, 647}, {653, 599}, {202, 648}, {196, 601}, {197, 546}, {436, 825}, {511, 797}, {350, 796}, {435, 872}, {555, 743}, {608, 688}, {639, 740}, {306, 749}, {251, 702}, {206, 700}, {296, 474}, {234, 504}, {204, 500}, {218, 432}, {535, 448}, {597, 492}, {649, 488}, {560, 342}, {610, 401}, {607, 819}, {554, 882}, {497, 928}, {436, 942}, {355, 924}, {306, 888}, {262, 843}, {262, 922}, {222, 773}, {202, 848}, {248, 382}, {289, 330}, {228, 335}, {265, 994}, {267, 1077}, {142, 853}, {175, 326}, {118, 325}}];
```

![Output](https://phileasdg.github.io/media/posts/computational-plant-ecology-interactive-spatial-network-analysis-of-a-college-garden/0s66s0ibad5d5.png =360x)
:::


## Investigating the structure of the digital garden

Now that I have these computational representations of the garden, I can use them to answer pretty cool conceptual questions about the data. For example:

- On a long random walk through the garden, where am I likely to spend most of my time?
- To what extent can I simplify the path network without losing the essence of the path’s design and overall pattern?
- What communities do the garden plants form with their neighbors at different scales?

### Wandering about the garden

<h4 id="taking-random-walks">Taking random walks</h4>

If I were to walk the garden path randomly or according to some method, I might like to know where I’m most likely to end up after some time. It turns out that this sort of thing is quite easy to simulate assuming that my heuristics for deciding where to go can be well approximated by deterministic or probabilistic rules (and they usually can).

For example, if I walked the path completely at random, I could describe my walk as an algorithm: “Before I take my next step, I’ll choose a random direction along the path.” It turns out that when we aimlessly wander along garden paths, this specific algorithm does not capture what we do well as it results in a high probability of backtracking. In practice, when wandering about a garden, we are much more likely to follow the direction we started with than we are to backtrack. A better algorithmic approximation would be to say that we walk randomly but only allow ourselves to backtrack when we’ve reached a dead end. 

Here’s a simulation of such a random walk on the garden path network:

:::cell
```wolfram
ListAnimate[
    With[{n = 100},
    Map[
        HighlightGraph[gardenPath, Style[Last[#], StandardGreen], VertexSize -> .5] &,
        NestList[
          Apply[{#2,
            RandomChoice[
                With[{possibleNextSteps = VertexOutComponent[gardenPath, #2, {1}]},
                  If[
                    VertexDegree[gardenPath, #2] > 1,
                    Complement[VertexOutComponent[gardenPath, #2, {1}], {#1}],
                    possibleNextSteps]]]} &, #] &,
          {Null, 1}, n]]],
    AnimationRunning -> True, AnimationTimeIndex -> 5, DefaultDuration -> 10]
```

![Output](https://phileasdg.github.io/media/posts/computational-plant-ecology-interactive-spatial-network-analysis-of-a-college-garden/randomwalk.gif =360x)
:::


Okay, so if I were to randomly wander around the garden for a long time, never backtracking, what locations along the path am I likely to spend most of my time in? 

To estimate an answer to this question, we can take a sample of simulated random non-backtracking walks through the garden, and tally the number of visits to each location. We should make the additional assumption that the walks start at one of the garden entrances, chosen at random. Here’s what that looks like with the tallies represented as the sizes of the nodes on the garden path network:

:::cell hide=input
```wolfram
(*Sampled trajectories:*)
walks = With[{
      (*Walk trajectory samples:*) walks = 2000,
      (*Steps per walk:*) steps = 200,
      (*Garden entrances:*) startNodes = {1, 6, 64, 69}},

    Table[Map[Last,
      NestList[
          Apply[{#2,
            RandomChoice[
                With[{possibleNextSteps = VertexOutComponent[gardenPath, #2, {1}]},
                  If[
                    VertexDegree[gardenPath, #2] > 1,
                    Complement[VertexOutComponent[gardenPath, #2, {1}], {#1}],
                    possibleNextSteps]]]} &, #] &,
          {Null, RandomChoice[startNodes]}, steps]], walks]
    ];

(*Network plot construction:*)
With[{
      (*Path node visit counts (in total over all trajectories):*)
      visitCounts = Counts[Flatten[walks]],
      (*Garden entrances:*) startNodes = {1, 6, 64, 69},
      (*How many top- visited locations to highlight:*) highlightN = 10},
    Legended[Labeled[
        Graph[
          gardenPath,
          VertexSize -> Normal[(*Normalization and rescaling for display:*)
            VertexCount[gardenPath]*N[#/Total[#]] &@visitCounts],
          VertexStyle -> Join[
            Thread[Keys[TakeLargest[visitCounts, highlightN]] -> StandardGreen],
            Thread[startNodes -> StandardPink]]
          ],
        Column[{
            Text[Style[StringTemplate[
                "The `1` most visited garden path locations:"][highlightN - 1],
              {14, Bold}]],
            Text[Style[StringTemplate[
                "(On a sample of `1` non-backtracking random walks, each `2`-steps long)"][
                Length[walks], Length[First[walks]]], 14]]}],
        Top],
    SwatchLegend[{StandardPink, StandardGreen},
      {"Garden entrances", "Most visited locations"}]]]
```

![Output](https://phileasdg.github.io/media/posts/computational-plant-ecology-interactive-spatial-network-analysis-of-a-college-garden/1ni29au7ly1tt.png =520x)
:::


Of course, this is an approximation and the results are biased by the specific choices involved in my translation of the continuous real-world path into a discrete network representation. That said, it’s a reasonable approximation, and one that matches my personal experience of leisurely strolling through the garden with no clear direction.

<h4 id="a-short-statistical-tangent">A short statistical tangent</h4>

Across trajectories, the distribution of path-location visit frequencies looks like this:

:::cell
```wolfram
Histogram[
    Flatten[Map[Values@*Normal@*Counts, walks]],
    ChartStyle -> Lighter[StandardBlue, .5]]
```

![Output](https://phileasdg.github.io/media/posts/computational-plant-ecology-interactive-spatial-network-analysis-of-a-college-garden/1ndgnsonoyh3f.png =440x)
:::


Here’s a model distribution that fits the observed histogram well:

:::cell
```wolfram
dist = FindDistribution[Flatten[Map[Values@*Normal@*Counts, walks]]]
```

```wolfram-output
MixtureDistribution[{0.798666, 0.201334}, {BenfordDistribution[6], BinomialDistribution[124, 0.0535239]}]
```
:::


It can be represented as a piecewise function:

:::cell
```wolfram
TraditionalForm[PDF[dist, x]]
```

![Output](https://phileasdg.github.io/media/posts/computational-plant-ecology-interactive-spatial-network-analysis-of-a-college-garden/output-pdf.png)
:::


Likewise, I can generate histograms of visit frequencies for specific locations in the garden:

:::cell
```wolfram
Dataset[Dataset[KeySort@DeleteMissing[
      Normal[Transpose[Dataset[Map[Counts, walks]]]], \[Infinity]]][All,
    Histogram[#, ChartStyle -> Lighter[StandardBlue, .5]] &], MaxItems -> 4]
```

![Output](https://phileasdg.github.io/media/posts/computational-plant-ecology-interactive-spatial-network-analysis-of-a-college-garden/08x6b11a9yb4b.png =300x)
:::


And I can fit distributions to the histograms for each location:

:::cell
```wolfram
Dataset[Dataset[KeySort@DeleteMissing[
      Normal[Transpose[Dataset[Map[Counts, walks]]]], \[Infinity]]][All,
    FindDistribution], MaxItems -> 4]
```

![Output](https://phileasdg.github.io/media/posts/computational-plant-ecology-interactive-spatial-network-analysis-of-a-college-garden/Screenshot-2025-09-13-at-20.49.05.png =2086x284)
:::


Since these distributions are not normal, we can use the median as our measure of central tendency:

:::cell
```wolfram
Dataset[Dataset[
    KeySort@Map[Values, GroupBy[Flatten[Map[Normal@*Counts, walks]], First]]][All,
    Median], MaxItems -> 4]
```

![Output](https://phileasdg.github.io/media/posts/computational-plant-ecology-interactive-spatial-network-analysis-of-a-college-garden/Screenshot-2025-09-13-at-20.49.35.png =250x)
:::


### The skeleton of the garden path

That statistical dive in the last section was helpful for getting a sense of the network’s structure, but it also made me curious about something else: what happens if we start stripping it down to its bones? We have this detailed representation of every path junction and connection, but how much of that complexity is actually doing any work? 

How much can I simplify the network without damaging the pattern? This is pretty subjective, as we don’t all agree on what might qualify as a destructive act, or what ought to be preserved in the first place. I’ve chosen to consider distances along the path to be unimportant, but the cycles on the path to be fundamental. 

There are 21 cycles in the network. Each cycle is made up of a set of edges on the network, and for every cycle, the edge cycle matrix provides the list of these edges.

:::cell hide=input
```wolfram
With[{m = EdgeCycleMatrix[gardenPath]},
    ArrayPlot[m, FrameTicks -> True, PlotLegends -> Automatic, ImageSize -> Medium,
    PlotLabel -> Text[Style["Edge cycle matrix of the garden path network:", 14]]]
    ]
```

![Output](https://phileasdg.github.io/media/posts/computational-plant-ecology-interactive-spatial-network-analysis-of-a-college-garden/122y8z9xg3lkd.png =793x266)
:::


Up to this point I’ve presented the garden path network with its vertices in positions that match their locations on the garden map, but I can use other layouts. Here it is laid out using a spring embedding method:

:::cell hide=input
```wolfram
Graph[EdgeList[gardenPath]]
```

![Output](https://phileasdg.github.io/media/posts/computational-plant-ecology-interactive-spatial-network-analysis-of-a-college-garden/0gbdnpkehdzsx.png =720x298)
:::


The network looks different, but as far as I’m concerned, it’s the same. The patterns that matter to me (the cycles) are preserved. So how might I simplify the network as much as possible while still preserving all the cycles? 

Notice that if distances along the path aren’t important, we can replace any node that has exactly two neighbors with a new edge that goes directly between its neighbors. Essentially, anywhere that we find a node connected to exactly two other nodes, we can remove it and directly connect its neighboring nodes. This operation is a form of path pruning that simplifies the network into a kind of skeleton representation. The resulting network retains all loop structures but loses path length information. 

To apply this simplification to the network, we must be able to perform two tasks: identifying nodes on the network that have exactly two neighbors, and replacing any such node with an edge between its two neighbors. I’ve implemented this functionality below:

:::cell
```wolfram
ClearAll[selectTwoNeighborNodes]
selectTwoNeighborNodes[g_Graph] := Keys[
  Select[AssociationThread[VertexList[g] -> VertexDegree[g]], # == 2 &]]
```
:::

:::cell
```wolfram
ClearAll[deletePassThroughNodes]
deletePassThroughNodes[g_Graph] := First[NestWhile[{#,
      First[selectTwoNeighborNodes[#]], Length[selectTwoNeighborNodes[#]]} &@
      EdgeAdd[VertexDelete[#[[1]], #[[2]]],
      (UndirectedEdge @@ VertexOutComponent[#[[1]], #[[2]], {1}])] &,
    {g, First[selectTwoNeighborNodes[g]], Length[selectTwoNeighborNodes[g]]},
    TrueQ[Last[#] > 1] &, 1]] /; MemberQ[VertexDegree[g], 2]
```
:::


Here’s the simplified path network with a geographic layout:

:::cell
```wolfram
deletePassThroughNodes[gardenPath]
```

![Output](https://phileasdg.github.io/media/posts/computational-plant-ecology-interactive-spatial-network-analysis-of-a-college-garden/1e5ofbtjscfec.png =360x)
:::


And here it is with a spring layout:

:::cell
```wolfram
Graph[EdgeList[deletePassThroughNodes[gardenPath]]]
```

![Output](https://phileasdg.github.io/media/posts/computational-plant-ecology-interactive-spatial-network-analysis-of-a-college-garden/0fjxv0l1wnb10.png =720x261)
:::


### Spatial network community analysis of the Sunken Garden plants

Let’s shift from the paths to the plants themselves. Here’s a breakdown of the Sunken Garden’s plant community make-up (the human-designed component):

:::cell hide=input
```wolfram
Rasterize[BarChart[With[{rules = MapApply[#1 -> Style[#1, #2] &,
          (Thread[{#1, ColorData[91] /@ Range[Length[#1]]}] &@ Keys[
              Normal[plantPositions]])]},
      Sort@KeyMap[# /. rules &, Counts[Map[Last, (*iconize:List*){Callout[{347, 1091}, "Amelanchier alnifolia"],
  Callout[{446, 1119}, "Swida alternifolia"],
  Callout[{382, 1052}, "Swida alternifolia"],
  Callout[{294, 947}, "Hydrastis canadensis"],
  Callout[{382, 998}, "Paeonia suffruticosa"],
  Callout[{456, 999}, "Anemone hupehensis"],
  Callout[{192, 1098}, "Amelanchier alnifolia"],
  Callout[{89, 1030}, "Ribes rubrum"],
  Callout[{149, 1088}, "Ribes rubrum"],
  Callout[{71, 1098}, "Viburnum trilobum"],
  Callout[{237, 977}, "Hydrastis canadensis"],
  Callout[{144, 993}, "Hydrastis canadensis"],
  Callout[{172, 963}, "Sanguinaria canadensis"],
  Callout[{142, 290}, "Aronia melanocarpa"],
  Callout[{141, 374}, "Aronia melanocarpa"],
  Callout[{77, 358}, "Ribes rubrum"],
  Callout[{67, 228}, "Sambucus canadensis"],
  Callout[{125, 439}, "Vaccinium corymbosum"],
  Callout[{81, 307}, "Actinidia arguta"],
  Callout[{214, 373}, "Anemone canadensis"],
  Callout[{270, 279}, "Anemone canadensis"],
  Callout[{199, 242}, "Ligularia stenocephala"],
  Callout[{257, 247}, "Physostegia virginiana"],
  Callout[{68, 506}, "Ribes rubrum"],
  Callout[{130, 506}, "Vaccinium corymbosum"],
  Callout[{32, 440}, "Viburnum trilobum"],
  Callout[{175, 469}, "Leucanthemum sp."],
  Callout[{597, 138}, "Cornus mas"],
  Callout[{560, 271}, "Paeonia suffruticosa"],
  Callout[{479, 235}, "Rodgersia aesculifolia"],
  Callout[{35, 165}, "Forsythia sp."],
  Callout[{33, 43}, "Forsythia sp."],
  Callout[{596, 653}, "Lonicera caerulea"],
  Callout[{600, 542}, "Lonicera caerulea"],
  Callout[{509, 592}, "Iris sibirica"],
  Callout[{691, 636}, "Leucanthemum sp."],
  Callout[{524, 741}, "Vaccinium angustifolium"],
  Callout[{523, 684}, "Fragaria vesca"],
  Callout[{486, 653}, "Hemerocallis fulva"],
  Callout[{470, 606}, "Iris versicolor"],
  Callout[{568, 794}, "Rheum palmatum"],
  Callout[{582, 445}, "Prunus maritima"],
  Callout[{545, 398}, "Prunus maritima"],
  Callout[{515, 465}, "Vaccinium angustifolium"],
  Callout[{521, 504}, "Fragaria vesca"],
  Callout[{469, 528}, "Hemerocallis fulva"],
  Callout[{458, 566}, "Vaccinium macrocarpon"],
  Callout[{261, 551}, "Lonicera caerulea"],
  Callout[{258, 662}, "Lonicera caerulea"],
  Callout[{269, 462}, "Rosa glauca"],
  Callout[{150, 621}, "Vaccinium corymbosum"],
  Callout[{130, 565}, "Vaccinium corymbosum"],
  Callout[{381, 530}, "Iris sibirica"],
  Callout[{326, 488}, "Geranium sp."],
  Callout[{342, 605}, "Hemerocallis fulva"],
  Callout[{385, 620}, "Iris versicolor"],
  Callout[{391, 569}, "Vaccinium macrocarpon"],
  Callout[{205, 781}, "Malus sp."],
  Callout[{130, 682}, "Vaccinium corymbosum"],
  Callout[{126, 732}, "Astilbe sp."],
  Callout[{155, 761}, "Brunnera sp."],
  Callout[{175, 702}, "Leucanthemum sp."],
  Callout[{340, 723}, "Arctostaphylos uva-ursi"],
  Callout[{182, 733}, "Heuchera americana"],
  Callout[{71, 781}, "Actaea racemosa"],
  Callout[{114, 787}, "Adiantum pedatum"],
  Callout[{212, 916}, "Dicentraspectabilis sp."],
  Callout[{205, 815}, "Dicentraspectabilis sp."],
  Callout[{138, 911}, "Gaultheria procumbens"],
  Callout[{333, 831}, "Rheum palmatum"],
  Callout[{447, 305}, "Philadelphus lewisii"],
  Callout[{377, 308}, "Philadelphus lewisii"],
  Callout[{506, 358}, "Prunus maritima"],
  Callout[{351, 227}, "Rhododendron sp."],
  Callout[{442, 227}, "Actinidia arguta"],
  Callout[{456, 414}, "Iris sibirica"],
  Callout[{386, 417}, "Iris sibirica"],
  Callout[{340, 334}, "Digitalis grandiflora"],
  Callout[{460, 357}, "Echinacea purpurea"],
  Callout[{383, 354}, "Echinacea purpurea"],
  Callout[{469, 328}, "Tanacetum vulgare"],
  Callout[{303, 387}, "Geranium sp."],
  Callout[{664, 396}, "Rosa glauca"],
  Callout[{85, 565}, "Ribes rubrum"],
  Callout[{91, 626}, "Ribes rubrum"],
  Callout[{36, 556}, "Viburnum trilobum"],
  Callout[{41, 665}, "Viburnum trilobum"],
  Callout[{15, 738}, "Ribes rubrum"],
  Callout[{12, 877}, "Ribes rubrum"],
  Callout[{8, 794}, "Viburnum trilobum"],
  Callout[{21, 939}, "Ribes rubrum"],
  Callout[{52, 989}, "Ribes rubrum"],
  Callout[{56, 1020}, "Ribes rubrum"],
  Callout[{7, 992}, "Viburnum trilobum"],
  Callout[{94, 950}, "Actaea racemosa"],
  Callout[{108, 914}, "Adiantum pedatum"],
  Callout[{731, 888}, "Rosa glauca"],
  Callout[{773, 801}, "Sorbaria sorbifolia"],
  Callout[{601, 917}, "Tiarella cordifolia"],
  Callout[{772, 447}, "Sorbaria sorbifolia"],
  Callout[{679, 279}, "Syringa vulgaris"],
  Callout[{775, 709}, "Sorbaria sorbifolia"],
  Callout[{772, 574}, "Sorbaria sorbifolia"],
  Callout[{574, 1088}, "Swida alternifolia"],
  Callout[{528, 1005}, "Paeonia suffruticosa"],
  Callout[{404, 907}, "Paeonia suffruticosa"],
  Callout[{406, 861}, "Epimedium grandiflorum"],
  Callout[{418, 550}, "Iris versicolor"],
  Callout[{439, 637}, "Vaccinium macrocarpon"],
  Callout[{414, 685}, "Iris sibirica"],
  Callout[{396, 766}, "Epimedium grandiflorum"],
  Callout[{461, 768}, "Epimedium grandiflorum"],
  Callout[{468, 902}, "Paeonia suffruticosa"],
  Callout[{465, 862}, "Epimedium grandiflorum"]}(*/iconize*)]]]],
    ChartLabels -> Automatic, BarOrigin -> Left, AspectRatio -> 2,
    ChartStyle -> Lighter[StandardBlue], ImageSize -> 400,
    PlotRangePadding -> None], RasterSize -> 1000]
```

![Output](https://phileasdg.github.io/media/posts/computational-plant-ecology-interactive-spatial-network-analysis-of-a-college-garden/0966puyqeqwz7.png =380x)
:::


We’ve been thinking about how people might move through the space, but the plants have spatial relationships of their own: clusters and neighborhoods that form based on proximity, growing conditions, etc. Can we detect these plant communities computationally? How do they change depending on the scale at which we search for them? 

To answer these questions, we need to know how strongly plants interact with each other as a function of their distances from one another. This will vary from plant to plant and between plant pairs as individual plants may prefer to interact with some species above others. Since we don’t have this information readily available but still have the intuition that the degree of interaction between plants is somewhat a function of the distance between them, I’m going to make an obviously wrong assumption that will still turn out to be instructive: That the amount of interaction between any two plants decreases linearly as a function of mutual distance, and that the slope and y intercept are the same across plants. 

Botanists, suspend your disbelief! But you’re right to ask: why should we decide to make this assumption, especially if we expect it to be inaccurate? The answer is that although it flattens the world and its complexity somewhat, it’s about to allow us to tease out some other interesting properties of the network of plants in the garden.

Let’s imagine that our assumption is true: That the amount of interaction that happens between any two plants is described by the same linear function of the distance between the plants. In that case, to model the network of interactions between plants at a spatial scale $r$, we can simply imagine disks of radius $r$ centered at every plant and take note of which nodes fall inside what disks. Wherever a plant finds itself in a disk, we assess that the plant is close enough to its neighbor at the center of the disk for them to interact in some way. When two plants interact at a designated scale, we draw a link between them, building a model spatial network of the Sunken Garden’s plant interactions.

Here’s an interactive demonstration of the process:

:::cell hide=input
```wolfram
Manipulate[
    Show[
      garden,
      With[
        {g = NearestNeighborGraph[#, {All, N[172/10]*radius}] &@ Flatten[
          Values[Normal[plantPositions]], 1]},
        With[
          {labelRules = Echo@((Thread[Keys[#1] -> Callout @@@ #1] &)[
              Flatten[Thread /@ Reverse /@ Normal[Normal[plantPositions]]]])},
          {edges = EdgeList[g] /. labelRules},
          Graph[Values[labelRules], edges,
          VertexCoordinates -> Thread[
            Values[Association[labelRules]] -> GraphEmbedding[g]],
          EdgeStyle -> Thick]
          ]
        ]], {{radius, 5}, 0, 10}, SaveDefinitions -> True]
```

![Output](https://phileasdg.github.io/media/posts/computational-plant-ecology-interactive-spatial-network-analysis-of-a-college-garden/1rs758hzqi6w9.gif =380x)
:::


Since we can now estimate spatial networks of plant interactions based on distance, we can also apply community detection methods to these networks to make estimates of where interactions concentrate in the network at different scales:

:::cell hide=input
```wolfram
Manipulate[
    Labeled[
      Show[
        ImageAdjust[garden, {0, 0.1, .6}],
        With[
          {g = NearestNeighborGraph[Flatten[Values[Normal[plantPositions]], 1],
            {All, N[172/10]*radius}], cf = ColorData[96]},
          {Graphics[{Dashed, (*iconize:Opacity*)Opacity[0.15 (1.2 - Rescale[radius, {0, 10}])](*/iconize*),
              (*iconize:Map*)Map[Circle[#, N[172/10] radius]&, Values[Normal[plantPositions]]](*/iconize*)}],
            Graphics[MapApply[iBlobs[Directive @@ ({(*iconize:Opacity*)Opacity[1](*/iconize*),
                    EdgeForm[{Dashed, Thick, #}], FaceForm[{(*iconize:Opacity*)Opacity[.5](*/iconize*), #}]} &)[
                  #1], #2, 10] &,
              (Thread[{(*iconize:Map*)Map[cf, Range[Length[#]]](*/iconize*), #}] &@ (*iconize:Map*)Map[First,
                  FindGraphCommunities[#, Method -> "Modularity"], {2}](*/iconize*))]] &@ With[
              {labelRules = ((Thread[Keys[#1] -> Callout @@@ #1] &)[
                  Flatten[Thread /@ Reverse /@ Normal[Normal[plantPositions]]]])},
              {edges = EdgeList[g] /. labelRules},
              Graph[VertexList[edges], edges,
              VertexCoordinates -> Thread[
                Values[Association[labelRules]] -> GraphEmbedding[g]]]]}
          ]],
      Column[{
          Text[Style[
            "Plant " <> ToString[radius] <> "-foot radius spatial communities:",
            {14, Bold}]],
          Text[Style["(Modularity maximization-based community detection)", 14]]}],
      Top], {{radius, 5}, 0, 10}, SaveDefinitions -> True]
```

![Output](https://phileasdg.github.io/media/posts/computational-plant-ecology-interactive-spatial-network-analysis-of-a-college-garden/1betucekiu8z2.gif =380x)
:::


This spatial network analysis reveals how the Sunken Garden’s plant communities might emerge at different interaction scales. For radii under approximately 1.75 feet, there are no detected communities, as no plants are within that distance of one another. At radii between two and three feet, we see tightly clustered micro-communities. For radii between four and five feet, we find medium-sized communities that overlap meaningfully with the intentional design and pattern of the garden. At this scale, the garden path seems to contribute to delineating the community structure. As we increase the interaction radius to six to ten feet, these smaller communities merge. For a radius of ten feet, there are four detected communities, two of which cover the majority of the garden:

![](https://phileasdg.github.io/media/posts/computational-plant-ecology-interactive-spatial-network-analysis-of-a-college-garden/0zb92jxye00nb.png =380x)

The modularity-based community detection shows that even under our simplified assumption of uniform distance-based interactions, the garden shows clear spatial clustering that changes meaningfully with scale. At intermediate scales, the communities appear to align with the garden’s major design elements—the central beds, perimeter plantings, and transitional zones.

Of course, our linear distance model is a deliberate oversimplification. In reality, plant interactions depend on species compatibility, root systems, light requirements, soil preferences, and many other factors that vary between species pairs. Some plants are natural companions that thrive in close proximity, while others compete aggressively or have allelopathic effects on their neighbors.

Despite these limitations, the spatial community analysis shows how computational methods can reveal organizational patterns in designed landscapes that might not be immediately apparent. The scale-dependent nature of the detected communities suggests that the Sunken Garden operates as a multi-layered spatial system. The alignment of intermediate-scale communities with major design elements reflects the fact that the garden’s layout creates natural zones of interaction.

### Plant data analysis

I reached out to some contacts at the college for information about the garden plants that I could add to the garden website. Yaniv Korman, the current Sunken Garden curator shared a species information booklet he wrote with me, the Edible Plant List of the Sunken Garden, which contained all sorts of helpful information about the plants. I used OCR alongside a mix of methods to extract the data from the booklet, and convert them to a JSON dataset, which I’ve reproduced here:

:::cell
```wolfram
plantData = Tabular[Dataset[Import[
      "https://phileasdg.github.io/coa-sunken-garden/data/plant-data.json",
      "RawJSON"]]]
```

![Output](https://phileasdg.github.io/media/posts/computational-plant-ecology-interactive-spatial-network-analysis-of-a-college-garden/Screenshot-2025-09-13-at-20.50.42.png =1882x636)
:::


The dataset contains detailed information about 56 plant species in the Sunken Garden, including their Latin names, families, growing requirements, physical characteristics, and seasonal information.

The data reveal clear patterns in plant selection. Most species are adaptable to varying light conditions:

:::cell hide=input
```wolfram
Dataset[ReverseSort@ KeyMap[First,
    Normal[Counts[Values[Dataset[ConstructColumns[plantData, "sun"]]]]]]]
```

<table>
<thead>
<tr>
<th>Full sun to partial shade</th>
<th>Partial shade to full shade</th>
<th>Full sun</th>
<th>Partial shade</th>
</tr>
</thead>
<tbody><tr>
<td>32</td>
<td>13</td>
<td>8</td>
<td>3</td>
</tr>
</tbody></table>
:::


The tally of plant water requirements shows a similar preference for adaptable species:

:::cell hide=input
```wolfram
Dataset[ReverseSort@ KeyMap[First,
    Normal[Counts[Values[Dataset[ConstructColumns[plantData, "water"]]]]]]]
```

<table>
<thead>
<tr>
<th>Medium</th>
<th>Medium to wet</th>
<th>Dry to medium</th>
<th>Low</th>
</tr>
</thead>
<tbody><tr>
<td>38</td>
<td>11</td>
<td>6</td>
<td>1</td>
</tr>
</tbody></table>
:::


Plant heights cluster around smaller values, with almost all species under 10 feet, and most 5 feet or under:

:::cell hide=input
```wolfram
Histogram[Flatten[Normal[Values[Dataset[ConstructColumns[plantData,
            {
                "height" -> Function[Around[Mean[#], Mean[#] - Last[#]] &@
                  ToExpression[
                    "{" <> StringReplace[#"height",
                    {" to " -> ",", " feet" | "foot" -> ""}] <> "}"]]}]]]]],
    PlotRange -> Full, ChartStyle -> Lighter[StandardBlue]]
```

![Output](https://phileasdg.github.io/media/posts/computational-plant-ecology-interactive-spatial-network-analysis-of-a-college-garden/02ft24cmj2pt4.png =440x)
:::


Spread values show a similar pattern, with most plants staying compact:

:::cell hide=input
```wolfram
Histogram[Flatten[Normal[Values[Dataset[ConstructColumns[plantData,
            {
                "spread" -> Function[Around[Mean[#], Mean[#] - Last[#]] &@
                  ToExpression[
                    "{" <> StringReplace[#"spread",
                    {" to " -> ",", " feet" | "foot" -> ""}] <> "}"]]}]]]]],
    PlotRange -> Full, ChartStyle -> Lighter[StandardBlue]]
```

![Output](https://phileasdg.github.io/media/posts/computational-plant-ecology-interactive-spatial-network-analysis-of-a-college-garden/1n0e1h3g3zydg.png =440x)
:::


Height and spread scatter plot with a LOESS fit:

:::cell hide=input
```wolfram
ListFitPlot[Normal[Values[Dataset[ConstructColumns[plantData,
          {
              "height" -> Function[Around[Mean[#], Mean[#] - Last[#]] &@
                ToExpression[
                  "{" <> StringReplace[#"height",
                  {" to " -> ",", " feet" | "foot" -> ""}] <> "}"]],
              "spread" -> Function[Around[Mean[#], Mean[#] - Last[#]] &@
                ToExpression[
                  "{" <> StringReplace[#"spread",
                  {" to " -> ",", " feet" | "foot" -> ""}] <> "}"]]}]]]],
    PlotRange -> Full, PlotFit -> "Local", PlotFitElements -> "BandCurves"]
```

![Output](https://phileasdg.github.io/media/posts/computational-plant-ecology-interactive-spatial-network-analysis-of-a-college-garden/0ifdxwc5akzzx.png =480x)
:::


The plant data analysis confirms that the Sunken Garden prioritizes adaptable, compact species that do well in variable conditions.

## Packaging and deploying a website

The primary goal was always to create an accessible digital companion for garden visitors. The website allows people to click on plant locations for detailed species information, click on path nodes to see what plants are within short and medium distance radii of that spot, and toggle between different organizational views (by species, growing requirements, bloom time, and other characteristics).

The computational analyses presented here emerged from my curiosity about the underlying spatial patterns in this designed landscape. While some insights, like meaningful plant interaction distances, influenced minor interface details, the mathematical investigations are primarily an addendum for visitors interested in exploring the garden through a computational lens. 

Here’s the sunken garden website directory tree:

:::cell hide=input
```wolfram
Graph[#,
  VertexLabels -> (# -> StringDelete[#, DirectoryName[#]] & /@ VertexList[#]),
  GraphLayout -> "RadialEmbedding"] &@(*iconize:GraphUnion*)GraphUnion[Graph[Thread["coa-sunken-garden"
        -> Complement[FileNames[All, "coa-sunken-garden"],
        {"coa-sunken-garden/.git", "coa-sunken-garden/.DS_Store"}]]],
  Graph[NestGraph[FileNames[All, #]&,
      Graph[Complement[FileNames[All, "coa-sunken-garden"],
          {"coa-sunken-garden/.git", "coa-sunken-garden/.DS_Store"}], {}], 1],
    VertexLabels -> Automatic]](*/iconize*)
```

![Output](https://phileasdg.github.io/media/posts/computational-plant-ecology-interactive-spatial-network-analysis-of-a-college-garden/1vhdd4pplaj9f.png =520x)
:::


The website uses a straightforward structure with JSON data files containing the computational representations developed through the Wolfram analysis. The network visualizations use the force-graph library, while most of the implementation work went into defining the logic for different information modals and user interactions. I deployed the site using GitHub Pages for free hosting.

## Parting thoughts

Gardens occupy a middle ground between artificial and natural systems. They blend human intention with processes that operate beyond conscious control. This hybrid status makes them revealing subjects for computational analysis because they illuminate how spatial patterns emerge independent of design intentions.

When the distance-based community detection occasionally aligns with garden design elements, it raises interesting questions about the relationship between our analytical frameworks and spatial reality. The patterns emerge from specific modeling choices - the distance thresholds we select, the assumption that all plants interact uniformly, the particular community detection algorithm we apply. Yet the occasional alignment with actual design elements suggests these simplified models can still capture meaningful aspects of spatial organization.

The computational approach offers a way to think systematically about spatial relationships, even when our assumptions are deliberately oversimplified. Gardens provide a useful testing ground for these methods precisely because we can compare analytical results against known design intentions and see where the models succeed or fall short.

You can explore the interactive map [here](https://phileasdg.github.io/coa-sunken-garden/).

## Appendix: Code Initializations

### Project variables {closed}

:::cell init
```wolfram
garden = Import["https://phileasdg.github.io/media/posts/computational-plant-ecology-interactive-spatial-network-analysis-of-a-college-garden/garden.png"];
```
:::

:::cell init
```wolfram
plantPositions = Dataset[<|"Amelanchier alnifolia" -> {{347, 1091}, {192, 1098}},
  "Aronia melanocarpa" -> {{142, 290}, {141, 374}}, "Cornus mas" -> {{597, 138}},
  "Forsythia sp." -> {{35, 165}, {33, 43}},
  "Lonicera caerulea" -> {{596, 653}, {600, 542}, {261, 551}, {258, 662}},
  "Malus sp." -> {{205, 781}}, "Philadelphus lewisii" -> {{447, 305}, {377, 308}},
  "Prunus maritima" -> {{582, 445}, {545, 398}, {506, 358}},
  "Rhododendron sp." -> {{351, 227}},
  "Ribes rubrum" -> {{77, 358}, {68, 506}, {85, 565}, {91, 626}, {15, 738},
    {12, 877}, {21, 939}, {52, 989}, {56, 1020}, {89, 1030}, {149, 1088}},
  "Rosa glauca" -> {{731, 888}, {269, 462}, {664, 396}},
  "Sambucus canadensis" -> {{67, 228}},
  "Sorbaria sorbifolia" -> {{773, 801}, {775, 709}, {772, 574}, {772, 447}},
  "Swida alternifolia" -> {{574, 1088}, {446, 1119}, {382, 1052}},
  "Syringa vulgaris" -> {{679, 279}},
  "Vaccinium corymbosum" -> {{130, 682}, {150, 621}, {130, 565}, {130, 506},
    {125, 439}},
  "Viburnum trilobum" -> {{8, 794}, {71, 1098}, {7, 992}, {41, 665}, {36, 556},
    {32, 440}}, "Actaea racemosa" -> {{71, 781}, {94, 950}},
  "Actinidia arguta" -> {{442, 227}, {81, 307}}, "Astilbe sp." -> {{126, 732}},
  "Brunnera sp." -> {{155, 761}},
  "Hydrastis canadensis" -> {{294, 947}, {237, 977}, {144, 993}},
  "Iris sibirica" -> {{456, 414}, {386, 417}, {381, 530}, {509, 592}, {414, 685}},
  "Leucanthemum sp." -> {{691, 636}, {175, 702}, {175, 469}},
  "Paeonia suffruticosa" -> {{528, 1005}, {382, 998}, {468, 902}, {404, 907},
    {560, 271}}, "Rodgersia aesculifolia" -> {{479, 235}},
  "Vaccinium angustifolium" -> {{524, 741}, {515, 465}},
  "Adiantum pedatum" -> {{108, 914}, {114, 787}},
  "Anemone canadensis" -> {{214, 373}, {270, 279}},
  "Anemone hupehensis" -> {{456, 999}}, "Arctostaphylos uva-ursi" -> {{340, 723}},
  "Dicentraspectabilis sp." -> {{212, 916}, {205, 815}},
  "Digitalis grandiflora" -> {{340, 334}},
  "Echinacea purpurea" -> {{460, 357}, {383, 354}},
  "Epimedium grandiflorum" -> {{396, 766}, {461, 768}, {465, 862}, {406, 861}},
  "Fragaria vesca" -> {{521, 504}, {523, 684}},
  "Gaultheria procumbens" -> {{138, 911}},
  "Geranium sp." -> {{326, 488}, {303, 387}}, "Heuchera americana" -> {{182, 733}},
  "Hemerocallis fulva" -> {{469, 528}, {486, 653}, {342, 605}},
  "Iris versicolor" -> {{470, 606}, {418, 550}, {385, 620}},
  "Ligularia stenocephala" -> {{199, 242}},
  "Physostegia virginiana" -> {{257, 247}},
  "Rheum palmatum" -> {{568, 794}, {333, 831}},
  "Tanacetum vulgare" -> {{469, 328}}, "Tiarella cordifolia" -> {{601, 917}},
  "Sanguinaria canadensis" -> {{172, 963}},
  "Vaccinium macrocarpon" -> {{458, 566}, {391, 569}, {439, 637}}|>,
  TypeSystem`Assoc[TypeSystem`Atom[String],
    TypeSystem`Vector[TypeSystem`Vector[TypeSystem`Atom[Integer], 2],
      TypeSystem`AnyLength], 48], <|MaxItems -> 6|>];
```
:::

:::cell init
```wolfram
gardenPath = Graph[{1, 2, 3, 4, 5, 6, 7, 8, 36, 61, 9, 10, 30, 11, 33, 12, 19, 13, 14, 15, 20, 16, 17, 22, 18, 21, 40, 41, 42, 54, 55, 56, 23, 24, 27, 48, 25, 26, 43, 28, 29, 53, 31, 32, 57, 58, 34, 35, 39, 37, 38, 44, 45, 46, 47, 49, 50, 51, 62, 52, 65, 59, 60, 67, 63, 64, 66, 68, 69},
{1  2, 2  3, 3  4, 4  5, 5  6, 5  7, 6  7, 7  8, 8  36, 8  61, 8  9, 9  10, 10  30, 10  11, 10  33, 11  12, 12  19, 12  13, 13  14, 14  15, 14  20, 15  16, 16  17, 16  22, 17  18, 18  19, 18  21, 20  40, 20  41, 20  42, 21  54, 21  55, 21  56, 22  23, 23  24, 23  27, 23  48, 24  25, 25  26, 26  41, 26  43, 27  28, 28  29, 29  53, 29  54, 30  31, 31  32, 32  56, 32  57, 32  58, 33  34, 34  35, 35  39, 36  37, 37  38, 38  39, 39  40, 40  42, 41  43, 41  42, 43  44, 44  45, 45  46, 46  47, 47  48, 47  49, 49  50, 50  51, 50  62, 51  52, 51  65, 51  62, 52  53, 52  65, 53  54, 54  55, 55  56, 56  57, 57  58, 58  59, 59  60, 59  67, 60  61, 60  67, 62  63, 63  64, 65  66, 67  68, 68  69},
 VertexCoordinates -> {{22, 105}, {108, 90}, {190, 85}, {290, 106}, {369, 134}, {466, 168}, {412, 191}, {419, 260}, {498, 290}, {336, 295}, {418, 322}, {422, 376}, {341, 414}, {421, 427}, {491, 400}, {424, 486}, {352, 525}, {489, 517}, {536, 588}, {508, 667}, {598, 592}, {432, 712}, {354, 678}, {436, 769}, {314, 602}, {251, 602}, {653, 539}, {656, 647}, {653, 599}, {202, 648}, {196, 601}, {197, 546}, {436, 825}, {511, 797}, {350, 796}, {435, 872}, {555, 743}, {608, 688}, {639, 740}, {306, 749}, {251, 702}, {206, 700}, {296, 474}, {234, 504}, {204, 500}, {218, 432}, {535, 448}, {597, 492}, {649, 488}, {560, 342}, {610, 401}, {607, 819}, {554, 882}, {497, 928}, {436, 942}, {355, 924}, {306, 888}, {262, 843}, {262, 922}, {222, 773}, {202, 848}, {248, 382}, {289, 330}, {228, 335}, {265, 994}, {267, 1077}, {142, 853}, {175, 326}, {118, 325}}];
```
:::

:::cell init
```wolfram
plantData = Tabular[Dataset[Import[
      "https://phileasdg.github.io/coa-sunken-garden/data/plant-data.json",
      "RawJSON"]]];
```
:::

:::cell init
```wolfram
walks = With[{
      (*Walk trajectory samples:*) walks = 2000,
      (*Steps per walk:*) steps = 200,
      (*Garden entrances:*) startNodes = {1, 6, 64, 69}},

    Table[Map[Last,
      NestList[
          Apply[{#2,
            RandomChoice[
                With[{possibleNextSteps = VertexOutComponent[gardenPath, #2, {1}]},
                  If[
                    VertexDegree[gardenPath, #2] > 1,
                    Complement[VertexOutComponent[gardenPath, #2, {1}], {#1}],
                    possibleNextSteps]]]} &, #] &,
          {Null, RandomChoice[startNodes]}, steps]], walks]
    ];
```
:::

:::cell init
```wolfram
dist = FindDistribution[Flatten[Map[Values@*Normal@*Counts, walks]]];
```
:::

:::cell init
```wolfram
ClearAll[selectTwoNeighborNodes]
selectTwoNeighborNodes[g_Graph] := Keys[
  Select[AssociationThread[VertexList[g] -> VertexDegree[g]], # == 2 &]]
```
:::

:::cell init
```wolfram
ClearAll[deletePassThroughNodes]
deletePassThroughNodes[g_Graph] := First[NestWhile[
      {#, First[selectTwoNeighborNodes[#]], Length[selectTwoNeighborNodes[#]]} &@
      EdgeAdd[VertexDelete[#[[1]], #[[2]]],
      (UndirectedEdge @@ VertexOutComponent[#[[1]], #[[2]], {1}])] &,
      {g, First[selectTwoNeighborNodes[g]], Length[selectTwoNeighborNodes[g]]},
    TrueQ[Last[#] > 1] &, 1]] /; MemberQ[VertexDegree[g], 2]
```
:::


### Misc tools

#### Drawing blobs {closed}

Define a function to draw blobs: {codetext}

:::cell init
```wolfram
ClearAll[iBlobs]
iBlobs[style_, pts_, size_] := Block[{epts},
    epts = Flatten[Tuples[CoordinateBounds[#, size]] & /@ pts, 1];
    {style,
    FilledCurve@ BSplineCurve[
        MeshPrimitives[ConvexHullMesh[epts], 1][[All, 1, 1]],
        SplineClosed -> True, SplineDegree -> 2]}]
```
:::

:::cell
```wolfram
Graphics[iBlobs[Directive @@ (
      {Opacity[1], EdgeForm[{Dashed, Thick, #}], FaceForm[{Opacity[.5], #}]} &)[
      Red], RandomPoint[Disk[], 3], .1]]
```

![Output](https://phileasdg.github.io/media/posts/computational-plant-ecology-interactive-spatial-network-analysis-of-a-college-garden/output-blob.png =420x)
:::
