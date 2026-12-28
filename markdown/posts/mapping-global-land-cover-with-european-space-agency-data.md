---
title: Mapping Global Land Cover with European Space Agency Data
date: 2026-01-10T17:01
tags:
  - Ecology
  - Environmental Science
  - Geography & GIS
  - Programming
  - Wolfram Language
  - Work at Wolfram
thumbnail: media/posts/mapping-global-land-cover-with-european-space-agency-data/banner.png
date_published: 2026-01-10T17:01:14+01:00
date_modified: 2026-01-17T21:08:42+01:00
---

**Note:** This post was originally a short technical article I shared on the Wolfram Community forum. The code is included here, ready to copy. You can also see the [original post](https://community.wolfram.com/groups/-/m/t/3582661).

## Introduction: The ESA WorldCover dataset

The [European Space Agency's WorldCover](https://esa-worldcover.org/en) is a freely accessible dataset providing global land cover classification at 10-meter resolution derived from Sentinel-1 and Sentinel-2 satellite imagery. Released in 2020 and updated in 2021, the ESA reports that the updated dataset achieves an overall accuracy of 76.7% in identifying land cover types, including forests, grasslands, croplands, urban areas, and water bodies across the entire Earth's surface.

The high-resolution imagery WorldCover offers is especially valuable for environmental monitoring, urban planning, and understanding how human activity impacts and encroaches upon wild landscapes. WorldCover's 10-meter resolution can capture fine-grained details such as the difference between a small forest patch and an adjacent agricultural field, or between building clusters within a neighborhood. The ESA distributes WorldCover imagery through several access points, including two WMTS services (one for the 2020 product, and another for the 2021 version). You can find a list of these access points at [this link](https://esa-worldcover.org/en/data-access).

ESA WorldCover classifies land cover using the following eleven land cover classes:

:::cell hide=input
```wolfram
SwatchLegend[##, LegendLayout -> {"Column", 4}] & @@ (Reverse@ Transpose@(
    List @@@ Normal@AssociationThread[(*iconize:Part*)Part[Part[Cases[ImportString[
        "<table class=\"tableLegend discrete\"><tr><td style=\"background: rgb(0, 100, 0);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Tree cover</span></td></tr><tr><td style=\"background: rgb(255, 187, 34);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Shrubland</span></td></tr><tr><td style=\"background: rgb(255, 255, 76);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Grassland</span></td></tr><tr><td style=\"background: rgb(240, 150, 255);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Cropland</span></td></tr><tr><td style=\"background: rgb(250, 0, 0);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Built-up</span></td></tr><tr><td style=\"background: rgb(180, 180, 180);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Bare / sparse vegetation</span></td></tr><tr><td style=\"background: rgb(240, 240, 240);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Snow and ice</span></td></tr><tr><td style=\"background: rgb(0, 100, 200);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Permanent water bodies</span></td></tr><tr><td style=\"background: rgb(0, 150, 160);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Herbaceous wetland</span></td></tr><tr><td style=\"background: rgb(0, 207, 117);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Mangroves</span></td></tr><tr><td style=\"background: rgb(250, 230, 160);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Moss and lichen</span></td></tr></table>",
        "XML"], XMLElement["tr", {}, Blank[]], Infinity], All, 3, All, 3, All,
    3], All, 2, 1, 1](*/iconize*), (*iconize:MapApply*)MapApply[RGBColor,
  N[(1/255) ToExpression[StringReplace[Part[Part[Cases[ImportString[
                "<table class=\"tableLegend discrete\"><tr><td style=\"background: rgb(0, 100, 0);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Tree cover</span></td></tr><tr><td style=\"background: rgb(255, 187, 34);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Shrubland</span></td></tr><tr><td style=\"background: rgb(255, 255, 76);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Grassland</span></td></tr><tr><td style=\"background: rgb(240, 150, 255);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Cropland</span></td></tr><tr><td style=\"background: rgb(250, 0, 0);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Built-up</span></td></tr><tr><td style=\"background: rgb(180, 180, 180);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Bare / sparse vegetation</span></td></tr><tr><td style=\"background: rgb(240, 240, 240);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Snow and ice</span></td></tr><tr><td style=\"background: rgb(0, 100, 200);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Permanent water bodies</span></td></tr><tr><td style=\"background: rgb(0, 150, 160);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Herbaceous wetland</span></td></tr><tr><td style=\"background: rgb(0, 207, 117);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Mangroves</span></td></tr><tr><td style=\"background: rgb(250, 230, 160);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Moss and lichen</span></td></tr></table>",
                "XML"], XMLElement["tr", {}, Blank[]], Infinity], All, 3, All,
            2], All, 1, 1, 2], {"background: rgb(" -> "{", ");" -> "}"}]]]](*/iconize*)]))
```

![Output](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/Screenshot-2026-01-10-at-11.02.55.png =546x70)
:::

In Wolfram Language (WL), it's fairly straightforward to access ESA WorldCover data through [GeoGraphics](https://reference.wolfram.com/language/ref/GeoGraphics.html) using the [GeoServer](https://reference.wolfram.com/language/ref/GeoServer.html) option. This way, we can visualize land cover for any region on Earth, from small scale features like countryside human settlements to entire continents, and compare it to other geographic data to uncover patterns in land use and other anthropogenic environmental impacts.

This short piece will demonstrate how to connect to ESA WorldCover to make custom geographic visualisations in WL, and illustrate the flexibility of the Wolfram environment for this kind of data exploration by visualizing the land cover around the twenty largest US cities by population size, and around the 63 US national parks. The code to generate the former set of maps will be about five lines long, and about twenty lines long for the latter.

## Connecting to ESA WorldCover with GeoGraphics

First, let's define the GeoServer options to access the WorldCover datasets.

GeoServer specification for ESA WorldCover 2020: {codetext}

:::cell
```wolfram
worldCover2020 = StringTemplate[
  "https://mapproxy.terrascope.be/mapproxy/wmts/esa-worldcover-map-10m-2020-v1_map/webmercator/`1`/`2`/`3`.png"];
```
:::

GeoServer specification for ESA WorldCover 2021: {codetext}

:::cell
```wolfram
worldCover2021 = StringTemplate[
  "https://mapproxy.terrascope.be/mapproxy/wmts/esa-worldcover-map-10m-2021-v2_map/webmercator/`1`/`2`/`3`.png"];
```
:::

While we're at it, let's define a legend with which to label our maps.

Define a WorldCover legend: {codetext}

:::cell
```wolfram
worldCoverLegend = SwatchLegend[
    {RGBColor[0., 0.39215686274509803`, 0.], RGBColor[1., 0.7333333333333333, 0.13333333333333333`], RGBColor[1., 1., 0.2980392156862745], RGBColor[0.9411764705882353, 0.5882352941176471, 1.], RGBColor[0.9803921568627451, 0., 0.], RGBColor[0.7058823529411765, 0.7058823529411765, 0.7058823529411765], RGBColor[0.9411764705882353, 0.9411764705882353, 0.9411764705882353], RGBColor[0., 0.39215686274509803`, 0.7843137254901961], RGBColor[0., 0.5882352941176471, 0.6274509803921569], RGBColor[0., 0.8117647058823529, 0.4588235294117647], RGBColor[0.9803921568627451, 0.9019607843137255, 0.6274509803921569]},
    {"Tree cover", "Shrubland", "Grassland", "Cropland", "Built-up",
    "Bare / sparse vegetation", "Snow and ice", "Permanent water bodies",
    "Herbaceous wetland", "Mangroves", "Moss and lichen"},
    LegendLayout -> {"Column", 1}]
```

![Output](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/worldcover-legend.png =200x)
:::

We now have all the pieces needed to make WorldCover visualizations. To make a land cover map, simply specify the region you'd like to plot and the GeoServer specification to use inside GeoGraphics. 

Map global land cover: {codetext}

:::cell
```wolfram
GeoGraphics["World", GeoServer -> worldCover2021, GeoZoomLevel -> 1]
```

![Output](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/output-world.png)
:::

I've specified the [GeoZoomLevel](https://reference.wolfram.com/language/ref/GeoZoomLevel.html) option manually in this example because the default setting results in imagery just below the resolution I want. This is a side-effect of the way the ESA WorldCover data services are set up. Let's come back to that later. For now, we'll keep specifying the zoom level manually.

To add the legend we defined above to the plot, you can use [Labeled](https://reference.wolfram.com/language/ref/Labeled.html). The main advantage of using Labeled over [Legended](https://reference.wolfram.com/language/ref/Legended.html) is that you can control where the legend goes with the third argument. If the example below had resulted in a wide map, for instance, we might have chosen to add the legend below the map using [Below](https://reference.wolfram.com/language/ref/Below.html) as the third argument to [Labeled](https://reference.wolfram.com/language/ref/Labeled.html) instead of [Right](https://reference.wolfram.com/language/ref/Right.html).

Map the land cover in Illinois: {codetext}

:::cell
```wolfram
Labeled[
    GeoGraphics[Entity["AdministrativeDivision", {"Illinois", "UnitedStates"}],
    GeoServer -> worldCover2021, GeoZoomLevel -> 8],
    worldCoverLegend, Right]
```

![Output](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/output-illinois.png =420x)
:::

We can easily compare both dataset versions by plotting the same map twice, once with each GeoServer specification.

Compare imagery from WorldCover 2020 and WorldCover 2021 over the same region: {codetext}

:::cell
```wolfram
With[{region = Entity["AdministrativeDivision", {"Alaska", "UnitedStates"}]},
    Row[{GeoGraphics[region, GeoServer -> worldCover2020,
        PlotLabel -> Row[{region, "(WorldCover 2020)"}, Spacer[1]],
        ImageSize -> Medium],
        GeoGraphics[region, GeoServer -> worldCover2021,
        PlotLabel -> Row[{region, "(WorldCover 2021)"}, Spacer[1]],
        ImageSize -> Medium]}]]
```

![Output](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/output-alaska.png)
:::

By lightly modifying the previous example, we can make a side-by-side comparison of ESA WorldCover land cover classification with another map of the same region: 

Map the land cover around London: {codetext}

:::cell
```wolfram
With[{region = {GeoStyling[FaceForm[None]],
      GeoDisk[Entity["City", {"London", "GreaterLondon", "UnitedKingdom"}], Quantity[100, "Kilometers"]]}},
    Labeled[Row[{
          GeoGraphics[region, GeoBackground -> "Plain", ImageSize -> Medium,
          PlotLabel -> Style["Road Map", 14]],
          GeoGraphics[region, GeoServer -> worldCover2021, GeoZoomLevel -> 8,
          ImageSize -> Medium,
          PlotLabel -> Style["Land Cover (ESA WorldCover)", 14]]
          }, Spacer[5]],
      worldCoverLegend,
      Right]]
```

![Output](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/output-london.png)
:::

Since the WorldCover dataset has global coverage, it can be used to visualise land cover for remote areas.

Map the land cover on Kerguelen: {codetext}

:::cell
```wolfram
Labeled[
    GeoGraphics[Entity["Island", "Kerguelen"], GeoServer -> worldCover2021,
    GeoZoomLevel -> 9],
    worldCoverLegend, Right]
```

![Output](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/output-kerguelen.png =600x)
:::

To adjust the automatic GeoZoomLevel setting I've opted to generate the map once with automatic settings, retrieving the chosen GeoZoomLevel from the result and adding a constant (I chose 2) to the result to get the adjusted setting to use in the final map. Then I recompute the final map with the adjusted GeoZoomLevel.

Automatically set the zoom level to be a little higher than by default: {codetext}

:::cell
```wolfram
With[{primitives = "World"},
  Labeled[
      GeoGraphics[primitives, GeoServer -> worldCover2021,
      GeoZoomLevel ->
        (*Determine the default selected zoom level and add two to it:*)
        (*iconize:Values*)Values[First[Options[GeoGraphics[primitives, GeoServer -> worldCover2021,
        GeoZoomLevel -> Automatic], GeoZoomLevel]]](*/iconize*) + 2, ImageSize -> Large, GeoProjection -> "WinkelTripel"],
      SwatchLegend[#2, #1, LegendLayout -> {"Column", 1}] & @@ Transpose@(
      List @@@ Normal[AssociationThread[(*iconize:Part*)Part[Part[Cases[ImportString[
        "<table class=\"tableLegend discrete\"><tr><td style=\"background: rgb(0, 100, 0);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Tree cover</span></td></tr><tr><td style=\"background: rgb(255, 187, 34);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Shrubland</span></td></tr><tr><td style=\"background: rgb(255, 255, 76);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Grassland</span></td></tr><tr><td style=\"background: rgb(240, 150, 255);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Cropland</span></td></tr><tr><td style=\"background: rgb(250, 0, 0);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Built-up</span></td></tr><tr><td style=\"background: rgb(180, 180, 180);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Bare / sparse vegetation</span></td></tr><tr><td style=\"background: rgb(240, 240, 240);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Snow and ice</span></td></tr><tr><td style=\"background: rgb(0, 100, 200);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Permanent water bodies</span></td></tr><tr><td style=\"background: rgb(0, 150, 160);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Herbaceous wetland</span></td></tr><tr><td style=\"background: rgb(0, 207, 117);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Mangroves</span></td></tr><tr><td style=\"background: rgb(250, 230, 160);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Moss and lichen</span></td></tr></table>",
        "XML"], XMLElement["tr", {}, Blank[]], Infinity], All, 3, All, 3, All,
    3], All, 2, 1, 1](*/iconize*), (*iconize:MapApply*)MapApply[RGBColor,
  N[(1/255) ToExpression[StringReplace[Part[Part[Cases[ImportString[
                "<table class=\"tableLegend discrete\"><tr><td style=\"background: rgb(0, 100, 0);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Tree cover</span></td></tr><tr><td style=\"background: rgb(255, 187, 34);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Shrubland</span></td></tr><tr><td style=\"background: rgb(255, 255, 76);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Grassland</span></td></tr><tr><td style=\"background: rgb(240, 150, 255);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Cropland</span></td></tr><tr><td style=\"background: rgb(250, 0, 0);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Built-up</span></td></tr><tr><td style=\"background: rgb(180, 180, 180);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Bare / sparse vegetation</span></td></tr><tr><td style=\"background: rgb(240, 240, 240);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Snow and ice</span></td></tr><tr><td style=\"background: rgb(0, 100, 200);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Permanent water bodies</span></td></tr><tr><td style=\"background: rgb(0, 150, 160);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Herbaceous wetland</span></td></tr><tr><td style=\"background: rgb(0, 207, 117);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Mangroves</span></td></tr><tr><td style=\"background: rgb(250, 230, 160);\"></td><td class=\"legendLabel\"><span class=\"legendText\">Moss and lichen</span></td></tr></table>",
                "XML"], XMLElement["tr", {}, Blank[]], Infinity], All, 3, All,
            2], All, 1, 1, 2], {"background: rgb(" -> "{", ");" -> "}"}]]]](*/iconize*)]]),
      Right]]
```

![Output](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/output-world-zoom.png)
:::

In the following sections, I'll apply the connection to this dataset to automatically survey the land cover around the largest US cities by population, and all 63 US national parks.

## Land cover around major US cities

We can apply this workflow to quickly visualize any set of locations. Let's start with the largest cities in the US. 

List the largest US cities by population: {codetext}

:::cell
```wolfram
largestUSCities = EntityList[EntityClass["City",
    {EntityProperty["City", "Country"] -> Entity["Country", "UnitedStates"],
      EntityProperty["City", "Population"] -> TakeLargest[20]}]]
```

```wolfram-entities ../../media/posts/mapping-global-land-cover-with-european-space-agency-data/data/largest-us-cities.wl list
Entity["City", {"NewYork", "NewYork", "UnitedStates"}]
Entity["City", {"LosAngeles", "California", "UnitedStates"}]
Entity["City", {"Chicago", "Illinois", "UnitedStates"}]
Entity["City", {"Houston", "Texas", "UnitedStates"}]
Entity["City", {"Phoenix", "Arizona", "UnitedStates"}]
Entity["City", {"Philadelphia", "Pennsylvania", "UnitedStates"}]
Entity["City", {"SanAntonio", "Texas", "UnitedStates"}]
Entity["City", {"SanDiego", "California", "UnitedStates"}]
Entity["City", {"Dallas", "Texas", "UnitedStates"}]
Entity["City", {"SanJose", "California", "UnitedStates"}]
Entity["City", {"Austin", "Texas", "UnitedStates"}]
Entity["City", {"Jacksonville", "Florida", "UnitedStates"}]
Entity["City", {"FortWorth", "Texas", "UnitedStates"}]
Entity["City", {"Columbus", "Ohio", "UnitedStates"}]
Entity["City", {"Indianapolis", "Indiana", "UnitedStates"}]
Entity["City", {"Charlotte", "NorthCarolina", "UnitedStates"}]
Entity["City", {"SanFrancisco", "California", "UnitedStates"}]
Entity["City", {"Seattle", "Washington", "UnitedStates"}]
Entity["City", {"Denver", "Colorado", "UnitedStates"}]
Entity["City", {"Washington", "DistrictOfColumbia", "UnitedStates"}]
```
:::

Plotting the ESA land cover for these cities yields important morphological visual contrasts. For example, Phoenix and Denver exemplify contiguous expansion into open terrain and are surrounded by arid shrubland and high plains grassland, respectively. In contrast, New York, San Jose and Seattle have sharp boundaries where development is strictly confined by valley topography or water bodies, and in Charlotte the built environment is heavily interspersed with dense tree canopy.

:::cell
```wolfram
Rasterize[Grid[Partition[Map[With[{primitives = {GeoStyling[Opacity[0]], #}},
          GeoGraphics[primitives, GeoServer -> worldCover2021,
            GeoZoomLevel -> (*iconize:Values*)Values[First[Options[GeoGraphics[primitives, GeoServer -> worldCover2021,
        GeoZoomLevel -> Automatic], GeoZoomLevel]]](*/iconize*) + 1, PlotLabel -> Style[#, 18],
            GeoRangePadding -> Quantity[.001, "AngularDegrees"],
            ImageSize -> Medium]] &,
        {Entity["City", {"Phoenix", "Arizona", "UnitedStates"}], Entity["City", {"Denver", "Colorado", "UnitedStates"}], Entity["City", {"NewYork", "NewYork", "UnitedStates"}], Entity["City", {"SanJose", "California", "UnitedStates"}], Entity["City", {"Seattle", "Washington", "UnitedStates"}], Entity["City", {"Charlotte", "NorthCarolina", "UnitedStates"}]}],
      UpTo[3]]], RasterSize -> 2000]
```

![Output](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/Screenshot-2026-01-10-at-11.23.04.png)
:::

Map the land cover around any of the twenty largest US cities by population: {codetext}

:::cell
```wolfram
With[{primitives = {GeoStyling[Opacity[0]], #}},
  Export[FileNameJoin[{NotebookDirectory[], "us cities", CommonName[#] <> ".png"}],
    GeoGraphics[primitives, GeoServer -> worldCover2021,
      GeoZoomLevel -> (*iconize:Values*)Values[First[Options[GeoGraphics[primitives, GeoServer -> worldCover2021,
        GeoZoomLevel -> Automatic], GeoZoomLevel]]](*/iconize*) + 1,
      GeoRangePadding -> Quantity[.001, "AngularDegrees"], ImageSize -> Medium,
      PlotLabel -> CommonName[#]]]] & /@ largestUSCities
```
:::

<div class="gallery-wrapper"><div class="gallery"  data-is-empty="false" data-translation="Add images" data-columns="3">
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Austin.png" data-size="668x864">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Austin.png =668x864)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Charlotte.png" data-size="652x864">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Charlotte.png =652x864)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Chicago.png" data-size="680x864">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Chicago.png =680x864)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Columbus.png" data-size="720x783">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Columbus.png =720x783)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Dallas.png" data-size="720x691">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Dallas.png =720x691)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Denver.png" data-size="720x588">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Denver.png =720x588)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Fort-Worth.png" data-size="720x790">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Fort-Worth.png =720x790)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Houston.png" data-size="720x628">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Houston.png =720x628)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Indianapolis.png" data-size="720x744">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Indianapolis.png =720x744)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Jacksonville.png" data-size="720x586">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Jacksonville.png =720x586)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Los-Angeles.png" data-size="558x864">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Los-Angeles.png =558x864)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/New-York-City.png" data-size="720x786">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/New-York-City.png =720x786)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Philadelphia.png" data-size="720x821">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Philadelphia.png =720x821)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Phoenix.png" data-size="440x864">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Phoenix.png =440x864)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/San-Antonio.png" data-size="720x736">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/San-Antonio.png =720x736)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/San-Diego.png" data-size="488x864">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/San-Diego.png =488x864)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/San-Francisco.png" data-size="720x416">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/San-Francisco.png =720x416)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/San-Jose.png" data-size="720x718">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/San-Jose.png =720x718)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Seattle.png" data-size="531x864">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Seattle.png =531x864)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Washington.png" data-size="666x864">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Washington.png =666x864)</a></figure>
</div></div>

## Land cover around US National Parks

Let's also try this for US national parks. In the last example, we used entities from the Wolfram Knowledgebase to define the geographic footprints of US cities to be plotted. We'll need to do something similar for national parks, but since the knowledgebase does not have built-in entities for every park yet, we'll have to supplement the list with some custom-defined regions as well.

Define an Association representing US national parks: {codetext}

:::cell
```wolfram
usNationalParks = AssociationThread[
    (*National park names:*)(*iconize:List*){"Acadia National Park", "American Samoa", "Arches National Park",
  "Badlands National Park", "Big Bend National Park",
  "Biscayne National Park", "Black Canyon of the Gunnison National Park",
  "Bryce Canyon National Park", "Canyonlands National Park",
  "Capitol Reef National Park", "Carlsbad Caverns National Park",
  "Channel Islands National Park", "Congaree National Park",
  "Crater Lake National Park", "Cuyahoga Valley National Park",
  "Death Valley National Park", "Denali National Park and Preserve",
  "Dry Tortugas National Park", "Everglades National Park",
  "Gates of the Arctic National Park and Preserve",
  "Gateway Arch National Park", "Glacier Bay National Park and Preserve",
  "Glacier National Park", "Grand Canyon National Park",
  "Grand Teton National Park", "Great Basin National Park",
  "Great Sand Dunes National Park and Preserve",
  "Great Smoky Mountains National Park", "Guadalupe Mountains National Park",
  "Haleakalā National Park", "Hawaiʻi Volcanoes National Park",
  "Hot Springs National Park", "Indiana Dunes National Lakeshore",
  "Isle Royale National Park", "Joshua Tree National Park",
  "Katmai National Park and Preserve", "Kenai Fjords National Park",
  "Kings Canyon National Park", "Kobuk Valley National Park",
  "Lake Clark National Park and Preserve", "Lassen Volcanic National Park",
  "Mammoth Cave National Park", "Mesa Verde National Park",
  "Mount Rainier National Park", "New River Gorge National Park & Preserve",
  "North Cascades National Park", "Olympic National Park",
  "Petrified Forest National Park", "Pinnacles National Park",
  "Redwood National and State Parks", "Rocky Mountain National Park",
  "Saguaro National Park", "Sequoia National Park",
  "Shenandoah National Park", "Theodore Roosevelt National Park",
  "United States Virgin Islands", "Voyageurs National Park",
  "White Sands National Park", "Wind Cave National Park",
  "Wrangell\[Dash]St. Elias National Park and Preserve",
  "Yellowstone National Park", "Yosemite National Park", "Zion National Park"}(*/iconize*),
    (*Entities or geo bounds regions:*)
    {Entity["Park", "AcadiaNationalPark::2424d"], Entity["Country", "AmericanSamoa"], Entity["Park", "ArchesNationalPark::rtm5w"], Entity["Park", "BadlandsNationalPark::x6662"], Entity["Park", "BigBendNationalPark::c87v6"], Entity["Park", "BiscayneNationalPark::6pj5q"], Entity["Park", "BlackCanyonOfTheGunnisonNationalPark::b6672"], Entity["Park", "BryceCanyonNationalPark::qxks8"], Entity["Park", "CanyonlandsNationalPark::x3jth"], Entity["Park", "CapitolReefNationalPark::r4ycj"], Entity["Park", "CarlsbadCavernsNationalPark::458b8"], Entity["Park", "ChannelIslandsNationalPark::sp32n"], Entity["Park", "CongareeNationalPark::tyz6z"], Entity["Park", "CraterLakeNationalPark::byzr7"], Entity["Park", "CuyahogaValleyNationalPark::4hkyb"], Entity["Park", "DeathValleyNationalPark::njn53"], Entity["Park", "DenaliNationalParkAndPreserve::b2jww"], Entity["Park", "DryTortugasNationalPark::8mrr7"], Entity["Park", "EvergladesNationalPark::2brbp"], Entity["Park", "GatesOfTheArcticNationalParkAndPreserve::tk4k6"], Entity["Park", "JeffersonNationalExpansionMemorial::xqbk7"], Entity["Park", "GlacierBayNationalParkAndPreserve::h4nck"], Entity["Park", "GlacierNationalPark::h8yxp"], Entity["Park", "GrandCanyonNationalPark::hh6j8"], Entity["Park", "GrandTetonNationalPark::p97mv"], Entity["Park", "GreatBasinNationalPark::bpv3x"], Entity["Park", "GreatSandDunesNationalParkAndPreserve::84b7k"], Entity["Park", "GreatSmokyMountainsNationalPark::t97b2"], Entity["Park", "GuadalupeMountainsNationalPark::t62s2"], Entity["Park", "HaleakalaNationalPark::348m3"], Entity["Park", "HawaiiVolcanoesNationalPark::7pydw"], Entity["Park", "HotSpringsNationalPark::n7b52"], Entity["Park", "IndianaDunesNationalLakeshore::p25h8"], Entity["Park", "IsleRoyaleNationalPark::mp5k9"], Entity["Park", "JoshuaTreeNationalPark::2kbfb"], Entity["Park", "KatmaiNationalParkAndPreserve::rfx44"], Entity["Park", "KenaiFjordsNationalPark::z76w7"], Entity["Park", "KingsCanyonNationalPark::63m9h"], Entity["Park", "KobukValleyNationalPark::422h3"], Entity["Park", "LakeClarkNationalParkAndPreserve::f6296"], Entity["Park", "LassenVolcanicNationalPark::8728d"], Entity["Park", "MammothCaveNationalPark::nw7q5"], Entity["Park", "MesaVerdeNationalPark::29j5j"], Entity["Park", "MountRainierNationalPark::94k92"], (*iconize:GeoBoundsRegion*)GeoBoundsRegion[
  {Entity["City", {"Ansted", "WestVirginia", "UnitedStates"}], Entity["City", {"Hinton", "WestVirginia", "UnitedStates"}], Entity["City", {"MeadowBridge", "WestVirginia", "UnitedStates"}], Entity["City", {"Beckley", "WestVirginia", "UnitedStates"}]}](*/iconize*), Entity["Park", "NorthCascadesNationalPark::x9537"], Entity["Park", "OlympicNationalPark::5g5kj"], Entity["Park", "PetrifiedForestNationalPark::4h255"], Entity["Park", "PinnaclesNationalMonument::7h35c"], Entity["Park", "RedwoodNationalAndStateParks::3y5jh"], Entity["Park", "RockyMountainNationalPark::n7ykq"], Entity["Park", "SaguaroNationalPark::mknp5"], Entity["Park", "SequoiaNationalPark::s8pv5"], Entity["Park", "ShenandoahNationalPark::mk65h"], Entity["Park", "TheodoreRooseveltNationalPark::t7n8b"], Entity["Country", "UnitedStatesVirginIslands"], Entity["Park", "VoyageursNationalPark::zkbv2"], (*iconize:GeoBoundsRegion*)GeoBoundsRegion[{GeoPosition[{32.88, -106.5}], GeoPosition[{32.88, -106.14}],
    GeoPosition[{32.65, -106.48}], GeoPosition[{32.65, -106.14}]}](*/iconize*), Entity["Park", "WindCaveNationalPark::6rc42"], (*iconize:GeoBoundsRegion*)GeoBoundsRegion[{GeoPosition[{59.69, -140.3}], Entity["Mountain", "MountJette::dsk3s"],
    Entity["City", {"Slana", "Alaska", "UnitedStates"}], Entity["City", {"Glennallen", "Alaska", "UnitedStates"}]}](*/iconize*), Entity["Park", "YellowstoneNationalPark::zc6x9"], Entity["Park", "YosemiteNationalPark::6ccw9"], Entity["Park", "ZionNationalPark::9566x"]}];
```
:::

Applying this workflow again to US National Parks, there are important contrasts in the landscape compositions. For instance, Denali and the Everglades have unique dominant cover types: permanent snow and grassland, and herbaceous wetland and mangroves, respectively, that stand apart from the arid shrubland and bare rock of Arches. Other contrasts are defined by topography and hydrography, such as the fragmented coastal forests of Acadia or the steep gradients of the Black Canyon. An outlier, Indiana Dunes is sharply bounded by adjacent urban and agricultural land.

:::cell
```wolfram
Rasterize[Grid[Partition[Map[With[
          {primitives = {GeoStyling[Opacity[0]], usNationalParks[#]}},
          GeoGraphics[primitives, GeoServer -> worldCover2021,
            GeoZoomLevel -> (*iconize:Values*)Values[First[Options[GeoGraphics[primitives, GeoServer -> worldCover2021,
        GeoZoomLevel -> Automatic], GeoZoomLevel]]](*/iconize*) + 1, PlotLabel -> Style[#, 18],
            GeoRangePadding -> Quantity[.001, "AngularDegrees"],
            ImageSize -> Medium]] &,
        {"Denali National Park and Preserve", "Everglades National Park",
          "Arches National Park", "Acadia National Park",
          "Black Canyon of the Gunnison National Park",
          "Indiana Dunes National Lakeshore"}], 3]], RasterSize -> 2000]
```

![Output](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/Screenshot-2026-01-10-at-11.31.19.png)
:::

Map the land cover of any US national park: {codetext}

:::cell
```wolfram
KeyValueMap[With[{primitives = {GeoStyling[Opacity[0]], #2}},
    Export[FileNameJoin[{NotebookDirectory[], "nat parks", #1 <> ".png"}],
      GeoGraphics[primitives, GeoServer -> worldCover2021,
        GeoZoomLevel -> (*iconize:Values*)Values[First[Options[GeoGraphics[primitives, GeoServer -> worldCover2021,
        GeoZoomLevel -> Automatic], GeoZoomLevel]]](*/iconize*) + 1,
        GeoRangePadding -> Quantity[.001, "AngularDegrees"], ImageSize -> Medium,
        PlotLabel -> #1, ImageSize -> Large]]] &, usNationalParks]
```
:::

<div class="gallery-wrapper"><div class="gallery"  data-is-empty="false" data-translation="Add images" data-columns="3">
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Acadia-National-Park.png" data-size="720x715">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Acadia-National-Park.png =720x715)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/American-Samoa.png" data-size="720x385">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/American-Samoa.png =720x385)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Arches-National-Park.png" data-size="632x864">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Arches-National-Park.png =632x864)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Badlands-National-Park.png" data-size="720x753">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Badlands-National-Park.png =720x753)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Big-Bend-National-Park.png" data-size="720x662">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Big-Bend-National-Park.png =720x662)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Biscayne-National-Park.png" data-size="516x864">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Biscayne-National-Park.png =516x864)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Black-Canyon-of-the-Gunnison-National-Park.png" data-size="720x752">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Black-Canyon-of-the-Gunnison-National-Park.png =720x752)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Bryce-Canyon-National-Park.png" data-size="495x864">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Bryce-Canyon-National-Park.png =495x864)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Canyonlands-National-Park.png" data-size="720x752">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Canyonlands-National-Park.png =720x752)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Capitol-Reef-National-Park.png" data-size="397x864">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Capitol-Reef-National-Park.png =397x864)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Carlsbad-Caverns-National-Park.png" data-size="720x752">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Carlsbad-Caverns-National-Park.png =720x752)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Channel-Islands-National-Park.png" data-size="720x752">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Channel-Islands-National-Park.png =720x752)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Congaree-National-Park.png" data-size="720x389">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Congaree-National-Park.png =720x389)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Crater-Lake-National-Park.png" data-size="720x753">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Crater-Lake-National-Park.png =720x753)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Cuyahoga-Valley-National-Park.png" data-size="351x864">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Cuyahoga-Valley-National-Park.png =351x864)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Death-Valley-National-Park.png" data-size="720x752">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Death-Valley-National-Park.png =720x752)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Denali-National-Park-and-Preserve.png" data-size="720x720">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Denali-National-Park-and-Preserve.png =720x720)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Dry-Tortugas-National-Park.png" data-size="720x358">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Dry-Tortugas-National-Park.png =720x358)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Everglades-National-Park.png" data-size="720x761">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Everglades-National-Park.png =720x761)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Gates-of-the-Arctic-National-Park-and-Preserve.png" data-size="720x821">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Gates-of-the-Arctic-National-Park-and-Preserve.png =720x821)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Gateway-Arch-National-Park.png" data-size="720x752">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Gateway-Arch-National-Park.png =720x752)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Glacier-Bay-National-Park-and-Preserve.png" data-size="720x752">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Glacier-Bay-National-Park-and-Preserve.png =720x752)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Glacier-National-Park.png" data-size="720x706">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Glacier-National-Park.png =720x706)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Grand-Canyon-National-Park.png" data-size="720x445">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Grand-Canyon-National-Park.png =720x445)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Grand-Teton-National-Park.png" data-size="583x864">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Grand-Teton-National-Park.png =583x864)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Great-Basin-National-Park.png" data-size="593x864">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Great-Basin-National-Park.png =593x864)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Great-Sand-Dunes-National-Park-and-Preserve.png" data-size="720x752">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Great-Sand-Dunes-National-Park-and-Preserve.png =720x752)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Great-Smoky-Mountains-National-Park.png" data-size="720x409">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Great-Smoky-Mountains-National-Park.png =720x409)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Guadalupe-Mountains-National-Park.png" data-size="720x752">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Guadalupe-Mountains-National-Park.png =720x752)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Haleakala-National-Park.png" data-size="720x752">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Haleakala-National-Park.png =720x752)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Hawaii-Volcanoes-National-Park.png" data-size="720x752">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Hawaii-Volcanoes-National-Park.png =720x752)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Hot-Springs-National-Park.png" data-size="720x752">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Hot-Springs-National-Park.png =720x752)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Indiana-Dunes-National-Lakeshore.png" data-size="720x429">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Indiana-Dunes-National-Lakeshore.png =720x429)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Isle-Royale-National-Park.png" data-size="720x501">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Isle-Royale-National-Park.png =720x501)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Joshua-Tree-National-Park.png" data-size="720x752">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Joshua-Tree-National-Park.png =720x752)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Katmai-National-Park-and-Preserve.png" data-size="720x752">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Katmai-National-Park-and-Preserve.png =720x752)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Kenai-Fjords-National-Park.png" data-size="720x753">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Kenai-Fjords-National-Park.png =720x753)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Kings-Canyon-National-Park.png" data-size="720x752">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Kings-Canyon-National-Park.png =720x752)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Kobuk-Valley-National-Park.png" data-size="720x808">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Kobuk-Valley-National-Park.png =720x808)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Lake-Clark-National-Park-and-Preserve.png" data-size="720x753">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Lake-Clark-National-Park-and-Preserve.png =720x753)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Lassen-Volcanic-National-Park.png" data-size="720x753">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Lassen-Volcanic-National-Park.png =720x753)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Mammoth-Cave-National-Park.png" data-size="720x672">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Mammoth-Cave-National-Park.png =720x672)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Mesa-Verde-National-Park.png" data-size="720x844">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Mesa-Verde-National-Park.png =720x844)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Mount-Rainier-National-Park.png" data-size="720x753">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Mount-Rainier-National-Park.png =720x753)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/New-River-Gorge-National-Park-and-Preserve.png" data-size="477x864">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/New-River-Gorge-National-Park-and-Preserve.png =477x864)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/North-Cascades-National-Park.png" data-size="720x754">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/North-Cascades-National-Park.png =720x754)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Olympic-National-Park.png" data-size="720x623">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Olympic-National-Park.png =720x623)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Petrified-Forest-National-Park.png" data-size="687x864">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Petrified-Forest-National-Park.png =687x864)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Pinnacles-National-Park.png" data-size="720x752">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Pinnacles-National-Park.png =720x752)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Redwood-National-and-State-Parks.png" data-size="376x864">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Redwood-National-and-State-Parks.png =376x864)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Rocky-Mountain-National-Park.png" data-size="720x753">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Rocky-Mountain-National-Park.png =720x753)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Saguaro-National-Park.png" data-size="720x752">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Saguaro-National-Park.png =720x752)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Sequoia-National-Park.png" data-size="720x564">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Sequoia-National-Park.png =720x564)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Shenandoah-National-Park.png" data-size="530x864">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Shenandoah-National-Park.png =530x864)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Theodore-Roosevelt-National-Park.png" data-size="720x753">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Theodore-Roosevelt-National-Park.png =720x753)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/United-States-Virgin-Islands.png" data-size="520x864">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/United-States-Virgin-Islands.png =520x864)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Voyageurs-National-Park.png" data-size="720x754">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Voyageurs-National-Park.png =720x754)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/White-Sands-National-Park.png" data-size="720x577">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/White-Sands-National-Park.png =720x577)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Wind-Cave-National-Park.png" data-size="720x753">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Wind-Cave-National-Park.png =720x753)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Wrangell-St.-Elias-National-Park-and-Preserve.png" data-size="720x688">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Wrangell-St.-Elias-National-Park-and-Preserve.png =720x688)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Yellowstone-National-Park.png" data-size="720x769">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Yellowstone-National-Park.png =720x769)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Yosemite-National-Park.png" data-size="720x752">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Yosemite-National-Park.png =720x752)</a></figure>
<figure class="gallery__item"><a href="https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Zion-National-Park.png" data-size="671x864">![](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/gallery/Zion-National-Park.png =671x864)</a></figure>
</div></div>

## Connecting to NASA remote sensing services

The ESA WorldCover dataset is a great resource for understanding land cover patterns, and luckily for us, we live in a world in which there are many more. Many remote sensing services are available as map tile servers (WMTS), and two of my favourite providers of high quality free remote sensing imagery datasets of this kind, often with global and sometimes even near real time coverage, are Copernicus Marine and NASA GIBS (Global Imagery Browse Services). You can access NASA GIBS remote sensing imagery using the RemoteSensing paclet, which I've previously written about [here](https://community.wolfram.com/groups/-/m/t/2959942). 

Suppose our reason for consulting ESA WorldCover is that we'd like to better understand human environmental impacts globally. In that case, another dataset I'd recommend consulting is the Anthropogenic Biomes (or "Anthromes") map by Ellis &amp; Ramankutty (2008), which classifies Earth's terrestrial surface by the degree and type of human settlements.

The anthropogenic biomes dataset puts human activity at the center of ecological classification, and that makes it an especially compelling tool to study the Anthropocene. It's also conveniently available through NASA GIBS via the RemoteSensing paclet, among over a thousand other remote sensing datasets. Here's how you can install and use this tool yourself:

Run this code to install the paclet: {codetext}

:::cell
```wolfram
PacletInstall["PhileasDazeleyGaist`RemoteSensing`"]
```
:::

Once the paclet is installed, it can be loaded like this: {codetext}

:::cell
```wolfram
Needs["PhileasDazeleyGaist`RemoteSensing`"]
```
:::

Use the RemoteSensing paclet to fetch a map of anthropogenic biomes of the world (Ellis &amp; Ramankutty, 2008): {codetext}

:::cell
```wolfram
Labeled[GeoGraphics[
    GeoServer -> GIBSGeoServer["Anthropogenic_Biomes_of_the_World_2001-2006"],
    GeoRange -> {{-60, 90}, {-180, 180}}, ImageSize -> 800, GeoZoomLevel -> 2],
  SwatchLegend[(*iconize:Apply*)Apply[SlotSequence[1]&,
  Transpose[Cases[XMLObject["Document"][
        {XMLObject["Declaration"]["Version" -> "1.0", "Encoding" -> "UTF-8"]},
        XMLElement["ColorMap",
          {{"http://www.w3.org/2000/xmlns/", "xsi"} ->
              "http://www.w3.org/2001/XMLSchema-instance",
            {"http://www.w3.org/2001/XMLSchema-instance",
              "noNamespaceSchemaLocation"} ->
              "http://gibs.earthdata.nasa.gov/schemas/ColorMap_v1.0.xsd",
            "units" -> ""},
          {XMLElement["ColorMapEntry",
              {"rgb" -> "0,0,0", "transparent" -> "true", "value" -> "[0,11)",
                "label" -> "No Data"}, {}],
            XMLElement["ColorMapEntry",
              {"rgb" -> "168,0,0", "transparent" -> "false",
                "value" -> "[11]", "label" -> "Urban"}, {}],
            XMLElement["ColorMapEntry",
              {"rgb" -> "255,0,0", "transparent" -> "false",
                "value" -> "[12]", "label" -> "Dense settlements"}, {}],
            XMLElement["ColorMapEntry",
              {"rgb" -> "0,112,255", "transparent" -> "false",
                "value" -> "[21]", "label" -> "Rice villages"}, {}],
            XMLElement["ColorMapEntry",
              {"rgb" -> "0,197,255", "transparent" -> "false",
                "value" -> "[22]", "label" -> "Irrigated villages"}, {}],
            XMLElement["ColorMapEntry",
              {"rgb" -> "0,255,197", "transparent" -> "false",
                "value" -> "[23]", "label" -> "Cropped pastoral villages"},
              {}],
            XMLElement["ColorMapEntry",
              {"rgb" -> "255,115,223", "transparent" -> "false",
                "value" -> "[24]", "label" -> "Pastoral villages"}, {}],
            XMLElement["ColorMapEntry",
              {"rgb" -> "169,0,230", "transparent" -> "false",
                "value" -> "[25]", "label" -> "Rainfed villages"}, {}],
            XMLElement["ColorMapEntry",
              {"rgb" -> "255,0,197", "transparent" -> "false",
                "value" -> "[26]", "label" -> "Rainfed mosaic villages"}, {}],
            XMLElement["ColorMapEntry",
              {"rgb" -> "112,168,0", "transparent" -> "false",
                "value" -> "[31]",
                "label" -> "Residential irrigated cropland"}, {}],
            XMLElement["ColorMapEntry",
              {"rgb" -> "152,230,0", "transparent" -> "false",
                "value" -> "[32]", "label" -> "Residential rainfed mosaic"},
              {}],
            XMLElement["ColorMapEntry",
              {"rgb" -> "230,230,0", "transparent" -> "false",
                "value" -> "[33]", "label" -> "Populated irrigated cropland"},
              {}],
            XMLElement["ColorMapEntry",
              {"rgb" -> "209,255,115", "transparent" -> "false",
                "value" -> "[34]", "label" -> "Populated rainfed cropland"},
              {}],
            XMLElement["ColorMapEntry",
              {"rgb" -> "255,255,115", "transparent" -> "false",
                "value" -> "[35]", "label" -> "Remote cropland"}, {}],
            XMLElement["ColorMapEntry",
              {"rgb" -> "230,152,0", "transparent" -> "false",
                "value" -> "[41]", "label" -> "Residential rangeland"}, {}],
            XMLElement["ColorMapEntry",
              {"rgb" -> "255,211,127", "transparent" -> "false",
                "value" -> "[42]", "label" -> "Populated rangeland"}, {}],
            XMLElement["ColorMapEntry",
              {"rgb" -> "255,235,175", "transparent" -> "false",
                "value" -> "[43]", "label" -> "Remote rangeland"}, {}],
            XMLElement["ColorMapEntry",
              {"rgb" -> "46,209,111", "transparent" -> "false",
                "value" -> "[51]", "label" -> "Populated forest"}, {}],
            XMLElement["ColorMapEntry",
              {"rgb" -> "158,215,194", "transparent" -> "false",
                "value" -> "[52]", "label" -> "Remote forest"}, {}],
            XMLElement["ColorMapEntry",
              {"rgb" -> "205,255,205", "transparent" -> "false",
                "value" -> "[61]", "label" -> "Wild forest"}, {}],
            XMLElement["ColorMapEntry",
              {"rgb" -> "235,255,235", "transparent" -> "false",
                "value" -> "[62]", "label" -> "Sparse trees"}, {}],
            XMLElement["ColorMapEntry",
              {"rgb" -> "225,225,225", "transparent" -> "false",
                "value" -> "[63]", "label" -> "Barren"}, {}]}], {}],
      XMLElement["ColorMapEntry",
        {"rgb" -> Pattern[vals, Blank[]],
          "transparent" -> Pattern[transparentQ, Blank[]], "value" -> Blank[],
          "label" -> Pattern[label, Blank[]]}, {}] :> {Apply[RGBColor,
          (If[ToExpression[Capitalize[transparentQ]], Append[#, 0], #]&)[
            (1/255) ToExpression[("{" <> vals) <> "}"]]], label}, Infinity]]](*/iconize*)], Bottom]
```

![Output](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/output-anthromes.png =700x)
:::

## Sources Cited

- **WorldCover 2020 v100.** Zanaga, D., Van De Kerchove, R., De Keersmaecker, W., Souverijns, N., Brockmann, C., Quast, R., Wevers, J., Grosu, A., Paccini, A., Vergnaud, S., Cartus, O., Santoro, M., Fritz, S., Georgieva, I., Lesiv, M., Carter, S., Herold, M., Li, Linlin, Tsendbazar, N.E., Ramoino, F., Arino, O., 2021. *ESA WorldCover 10 m 2020 v100*. [https://doi.org/10.5281/zenodo.5571936](https://doi.org/10.5281/zenodo.5571936)
- Ellis, Erle C., and Navin Ramankutty. 2008. *Putting People in the Map: Anthropogenic Biomes of the World*. [https://doi.org/10.1890/070062](https://doi.org/10.1890/070062).

## Code initializations {closed}

GeoServer specification for ESA WorldCover 2020: {codetext}

:::cell init
```wolfram
worldCover2020 = StringTemplate[
  "https://mapproxy.terrascope.be/mapproxy/wmts/esa-worldcover-map-10m-2020-v1_map/webmercator/`1`/`2`/`3`.png"];
```
:::

GeoServer specification for ESA WorldCover 2021: {codetext}

:::cell init
```wolfram
worldCover2021 = StringTemplate[
  "https://mapproxy.terrascope.be/mapproxy/wmts/esa-worldcover-map-10m-2021-v2_map/webmercator/`1`/`2`/`3`.png"];
```
:::

While we’re at it, let’s define a legend with which to label our maps.

Define a WorldCover legend: {codetext}

:::cell init
```wolfram
worldCoverLegend = SwatchLegend[
    {RGBColor[0., 0.39215686274509803`, 0.], RGBColor[1., 0.7333333333333333, 0.13333333333333333`], RGBColor[1., 1., 0.2980392156862745], RGBColor[0.9411764705882353, 0.5882352941176471, 1.], RGBColor[0.9803921568627451, 0., 0.], RGBColor[0.7058823529411765, 0.7058823529411765, 0.7058823529411765], RGBColor[0.9411764705882353, 0.9411764705882353, 0.9411764705882353], RGBColor[0., 0.39215686274509803`, 0.7843137254901961], RGBColor[0., 0.5882352941176471, 0.6274509803921569], RGBColor[0., 0.8117647058823529, 0.4588235294117647], RGBColor[0.9803921568627451, 0.9019607843137255, 0.6274509803921569]},
    {"Tree cover", "Shrubland", "Grassland", "Cropland", "Built-up",
    "Bare / sparse vegetation", "Snow and ice", "Permanent water bodies",
    "Herbaceous wetland", "Mangroves", "Moss and lichen"},
    LegendLayout -> {"Column", 1}]
```

![Output](https://phileasdg.github.io/media/posts/mapping-global-land-cover-with-european-space-agency-data/worldcover-legend.png =200x)
:::
