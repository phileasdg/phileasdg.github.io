---
title: "Terrestrial Ecoregions of the World: Computational Insights Into Global Biodiversity"
date: 2025-08-16T04:21
tags:
  - Complex Systems
  - Ecology
  - Environmental Science
  - Geography & GIS
  - Programming
  - Wolfram Language
  - Work at Wolfram
thumbnail: media/posts/terrestrial-ecoregions-of-the-world-computational-insights-into-global-biodiversity/Ecoregions_BannerImage-2.png
date_published: 2025-08-16T04:21:47+02:00
date_modified: 2026-01-17T21:09:25+01:00
---

**Note:** This post was originally a short technical article I shared on the Wolfram Community forum. The code is included here, ready to copy. You can also see the original post [here](https://community.wolfram.com/groups/-/m/t/3445374). 

## Introduction

Ecoregions are distinct ecological zones with specific environmental conditions (climate, topography, soil composition…), habitats, and species. Each ecoregion contains characteristic species and ecological communities that are adapted to the region’s environment.

The Ecoregions2017©Resolve map is a revised version of the widely used 2001 map of terrestrial ecoregions of the world, originally developed by [Olson et al.](https://doi.org/10.1641/0006-3568%282001%29051%5B0933:TEOTWA%5D2.0.CO;2). The new map breaks up the Earth’s land into 846 distinct terrestrial ecoregions nested within 14 terrestrial [biomes](https://en.wikipedia.org/wiki/Biome). An interactive version of the map is available online [here](https://ecoregions.appspot.com/), and the work is discussed in the following article in BioScience: [An Ecoregion-Based Approach to Protecting Half the Terrestrial Realm](https://academic.oup.com/bioscience/article/67/6/534/3102935?login=false) [(Dinerstein et al. 2017)](https://academic.oup.com/bioscience/article/67/6/534/3102935?login=false).

Terrestrial biomes of the world according to Dinerstein and Olson (also used in the [WWF Global 200 classification](https://www.worldwildlife.org/publications/global-200)) already have computational representations in Wolfram Language. Here’s how one might represent them on a map:

Define a list of biomes: {codetext}

:::cell
```wolfram
biomes =
  {Entity["Biome", "ChaparralBiome"], Entity["Biome", "DesertOrDuneBiome"], Entity["Biome", "ForestBiome"], Entity["Biome", "MountainBiome"], Entity["Biome", "RainforestBiome"], Entity["Biome", "SavannaOrGrasslandBiome"], Entity["Biome", "TaigaBiome"], Entity["Biome", "TundraBiome"], Entity["Biome", "ScrubForestBiome"]};
```
:::

Produce a map of major world biomes: {codetext}

:::cell
```wolfram
GeoGraphics[{Thread[{
          Map[GeoStyling[Opacity[1], #] &, {RGBColor[0.996078431372549, 0., 0.], RGBColor[0.8, 0.403921568627451, 0.403921568627451], RGBColor[0., 0.45098039215686275`, 0.2980392156862745], RGBColor[0.8392156862745098, 0.7647058823529411, 0.615686274509804], RGBColor[0.2196078431372549, 0.6549019607843137, 0.], RGBColor[0.996078431372549, 1., 0.45098039215686275`], RGBColor[0.47843137254901963`, 0.7137254901960784, 0.9607843137254902], RGBColor[0.6196078431372549, 0.8431372549019608, 0.7607843137254902], RGBColor[0.996078431372549, 0.6666666666666666, 0.00392156862745098]}],
          Map[#["Polygon"] &, biomes]}]},
    GeoBackground -> {{"Coastlines", "Land" -> White}, "VectorLabels"},
  ImageSize -> Large] // Rasterize
```

![Output](https://phileasdg.github.io/media/posts/terrestrial-ecoregions-of-the-world-computational-insights-into-global-biodiversity/biomes.png =600x)
:::

The Ecoregions2017©Resolve data provide a more detailed ecological classification compared to the broader biome categories. While biomes represent large ecological zones based on similar climate conditions and dominant vegetation types, ecoregions offer finer granularity by incorporating specific environmental conditions, habitats, and species unique to each region.

Applications for the Ecoregions2017©Resolve include:

- Depicting the global distributions of species and ecological communities
- Modeling ecological impacts of climate change
- Assisting in the development of conservation strategies
- Reporting progress toward international conservation targets such as the [Aichi targets established by the Convention on Biological Diversity](https://www.cbd.int/sp/targets).

In this short article, I’ll construct a dataset of Ecoregions2017©Resolve data, demonstrate how to create ecoregion maps, apply data science techniques to filter and summarize the data, and make use of the [INaturalistSearch](https://resources.wolframcloud.com/FunctionRepository/resources/INaturalistSearch/) function to search for species observations within ecoregions.

## Setup

The Ecoregions2017©Resolve data are available [here](https://storage.googleapis.com/teow2016/Ecoregions2017.zip), licensed under [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/). Let’s load them in.

With the zip file downloaded from this page unzipped and copied to my chosen project directory, the data are ready to import.

Import the ecoregion shapefile data: {codetext}

:::cell
```wolfram
ecoregionsShapefileData = Association[Import[(*Path to the shapefile:*)
      FileNameJoin[{NotebookDirectory[], "2017 Ecoregions", "Ecoregions2017",
        "Ecoregions2017.shp"}], "Data"]];
```
:::

In addition to the data found in the shapefile, the online interactive map also includes links to informative ecoregion descriptions hosted on [www.oneearth.org](http://www.oneearth.org). Let’s incorporate these links into our dataset.

Define an association of ecoregion OneEarth pages: {codetext}

:::cell
```wolfram
ecoregionPages = (*iconize:Association*)<|"Adelie Land tundra" ->
  "https://www.oneearth.org/ecoregions/adelie-land-tundra/",
  "Admiralty Islands lowland rain forests" ->
  "https://www.oneearth.org/ecoregions/admiralty-islands-lowland-rainforests/"
  , "Aegean and Western Turkey sclerophyllous and mixed forests" ->
  "https://www.oneearth.org/ecoregions/aegean-and-western-turkey-sclerophyllous-and-mixed-forests/"
  , "Afghan Mountains semi-desert" ->
  "https://www.oneearth.org/ecoregions/afghan-mountains-semi-desert/",
  "Ahklun and Kilbuck Upland Tundra" ->
  "https://www.oneearth.org/ecoregions/ahklun-and-kilbuck-upland-tundra/",
  "Al-Hajar foothill xeric woodlands and shrublands" ->
  "https://www.oneearth.org/ecoregions/al-hajar-foothill-xeric-woodlands-and-shrublands/"
  , "Al-Hajar montane woodlands and shrublands" ->
  "https://www.oneearth.org/ecoregions/al-hajar-montane-woodlands-and-shrublands/"
  , "Alai-Western Tian Shan steppe" ->
  "https://www.oneearth.org/ecoregions/alai-western-tian-shan-steppe/",
  "Alashan Plateau semi-desert" ->
  "https://www.oneearth.org/ecoregions/alashan-plateau-semi-desert/",
  "Alaska-St. Elias Range tundra" ->
  "https://www.oneearth.org/ecoregions/alaska-st-elias-range-tundra/",
  "Alaska Peninsula montane taiga" ->
  "https://www.oneearth.org/ecoregions/alaska-peninsula-montane-taiga/",
  "Albany thickets" -> "https://www.oneearth.org/ecoregions/albany-thickets/",
  "Alberta-British Columbia foothills forests" ->
  "https://www.oneearth.org/ecoregions/alberta-british-columbia-foothills-forests/"
  , "Albertine Rift montane forests" ->
  "https://www.oneearth.org/ecoregions/albertine-rift-montane-forests/",
  "Aldabra Island xeric scrub" ->
  "https://www.oneearth.org/ecoregions/aldabra-island-xeric-scrub/",
  "Aleutian Islands tundra" ->
  "https://www.oneearth.org/ecoregions/aleutian-islands-tundra/",
  "Allegheny Highlands forests" ->
  "https://www.oneearth.org/ecoregions/allegheny-highlands-forests/",
  "Alps conifer and mixed forests" ->
  "https://www.oneearth.org/ecoregions/alps-conifer-and-mixed-forests/",
  "Altai alpine meadow and tundra" ->
  "https://www.oneearth.org/ecoregions/altai-alpine-meadow-and-tundra/",
  "Altai montane forest and forest steppe" ->
  "https://www.oneearth.org/ecoregions/altai-montane-forest-and-forest-steppe/"
  , "Altai steppe and semi-desert" ->
  "https://www.oneearth.org/ecoregions/altai-steppe-and-semi-desert/",
  "Alto Paraná Atlantic forests" ->
  "https://www.oneearth.org/ecoregions/alto-parana-atlantic-forests/",
  "Amazon-Orinoco-Southern Caribbean mangroves" ->
  "https://www.oneearth.org/ecoregions/amazon-orinoco-southern-caribbean-mangroves/"
  , "Amsterdam-Saint Paul Islands temperate grasslands" ->
  "https://www.oneearth.org/ecoregions/amsterdam-saint-paul-islands-temperate-grasslands/"
  , "Amur meadow steppe" ->
  "https://www.oneearth.org/ecoregions/amur-meadow-steppe/",
  "Anatolian conifer and deciduous mixed forests" ->
  "https://www.oneearth.org/ecoregions/anatolian-conifer-and-deciduous-mixed-forests/"
  , "Andaman Islands rain forests" ->
  "https://www.oneearth.org/ecoregions/andaman-islands-rainforests/",
  "Angolan montane forest-grassland" ->
  "https://www.oneearth.org/ecoregions/angolan-montane-forest-grassland/",
  "Angolan mopane woodlands" ->
  "https://www.oneearth.org/ecoregions/angolan-mopane-woodlands/",
  "Angolan scarp savanna and woodlands" ->
  "https://www.oneearth.org/ecoregions/angolan-scarp-savanna-and-woodlands/",
  "Angolan wet miombo woodlands" ->
  "https://www.oneearth.org/ecoregions/angolan-wet-miombo-woodlands/",
  "Antipodes Subantarctic Islands tundra" ->
  "https://www.oneearth.org/ecoregions/antipodes-subantarctic-islands-tundra/"
  , "Appalachian-Blue Ridge forests" ->
  "https://www.oneearth.org/ecoregions/appalachian-blue-ridge-forests/",
  "Appalachian mixed mesophytic forests" ->
  "https://www.oneearth.org/ecoregions/appalachian-mixed-mesophytic-forests/",
  "Appalachian Piedmont forests" ->
  "https://www.oneearth.org/ecoregions/appalachian-piedmont-forests/",
  "Appenine deciduous montane forests" ->
  "https://www.oneearth.org/ecoregions/appenine-deciduous-montane-forests/",
  "Apure-Villavicencio dry forests" ->
  "https://www.oneearth.org/ecoregions/apure-villavicencio-dry-forests/",
  "Arabian sand desert" ->
  "https://www.oneearth.org/ecoregions/arabian-sand-desert/",
  "Araucaria moist forests" ->
  "https://www.oneearth.org/ecoregions/araucaria-moist-forests/",
  "Araya and Paria xeric scrub" ->
  "https://www.oneearth.org/ecoregions/araya-and-paria-xeric-scrub/",
  "Arctic coastal tundra" ->
  "https://www.oneearth.org/ecoregions/arctic-coastal-tundra/",
  "Russian Arctic desert" ->
  "https://www.oneearth.org/ecoregions/russian-arctic-desert/",
  "Arctic foothills tundra" ->
  "https://www.oneearth.org/ecoregions/arctic-foothills-tundra/",
  "Arizona Mountains forests" ->
  "https://www.oneearth.org/ecoregions/arizona-mountains-forests/",
  "Arnhem Land tropical savanna" ->
  "https://www.oneearth.org/ecoregions/arnhem-land-tropical-savanna/",
  "Ascension scrub and grasslands" ->
  "https://www.oneearth.org/ecoregions/ascension-scrub-and-grasslands/",
  "Atacama desert" -> "https://www.oneearth.org/ecoregions/atacama-desert/",
  "Atlantic Coast restingas" ->
  "https://www.oneearth.org/ecoregions/atlantic-coast-restingas/",
  "Saharan Atlantic coastal desert" ->
  "https://www.oneearth.org/ecoregions/saharan-atlantic-coastal-desert/",
  "Atlantic coastal pine barrens" ->
  "https://www.oneearth.org/ecoregions/atlantic-coastal-pine-barrens/",
  "Congolian coastal forests" ->
  "https://www.oneearth.org/ecoregions/congolian-coastal-forests/",
  "European Atlantic mixed forests" ->
  "https://www.oneearth.org/ecoregions/european-atlantic-mixed-forests/",
  "Australian Alps montane grasslands" ->
  "https://www.oneearth.org/ecoregions/australian-alps-montane-grasslands/",
  "Azerbaijan shrub desert and steppe" ->
  "https://www.oneearth.org/ecoregions/azerbaijan-shrub-desert-and-steppe/",
  "Azores temperate mixed forests" ->
  "https://www.oneearth.org/ecoregions/azores-temperate-mixed-forests/",
  "Badghyz and Karabil semi-desert" ->
  "https://www.oneearth.org/ecoregions/badghyz-and-karabil-semi-desert/",
  "Bahamian-Antillean mangroves" ->
  "https://www.oneearth.org/ecoregions/bahamian-antillean-mangroves/",
  "Bahia coastal forests" ->
  "https://www.oneearth.org/ecoregions/bahia-coastal-forests/",
  "Bahia interior forests" ->
  "https://www.oneearth.org/ecoregions/bahia-interior-forests/",
  "Baja California desert" ->
  "https://www.oneearth.org/ecoregions/baja-california-desert/",
  "Bajío dry forests" ->
  "https://www.oneearth.org/ecoregions/bajio-dry-forests/",
  "Balkan mixed forests" ->
  "https://www.oneearth.org/ecoregions/balkan-mixed-forests/",
  "Balsas dry forests" ->
  "https://www.oneearth.org/ecoregions/balsas-dry-forests/",
  "Baltic mixed forests" ->
  "https://www.oneearth.org/ecoregions/baltic-mixed-forests/",
  "Baluchistan xeric woodlands" ->
  "https://www.oneearth.org/ecoregions/baluchistan-xeric-woodlands/",
  "Banda Sea Islands moist deciduous forests" ->
  "https://www.oneearth.org/ecoregions/banda-sea-islands-moist-deciduous-forests/"
  , "Belizian pine savannas" ->
  "https://www.oneearth.org/ecoregions/belizian-pine-savannas/",
  "Beni savanna" -> "https://www.oneearth.org/ecoregions/beni-savanna/",
  "Russian Bering tundra" ->
  "https://www.oneearth.org/ecoregions/russian-bering-tundra/",
  "Beringia lowland tundra" ->
  "https://www.oneearth.org/ecoregions/beringia-lowland-tundra/",
  "Beringia upland tundra" ->
  "https://www.oneearth.org/ecoregions/beringia-upland-tundra/",
  "Bermuda subtropical conifer forests" ->
  "https://www.oneearth.org/ecoregions/bermuda-subtropical-conifer-forests/",
  "Biak-Numfoor rain forests" ->
  "https://www.oneearth.org/ecoregions/biak-numfoor-rainforests/",
  "Blue Mountains forests" ->
  "https://www.oneearth.org/ecoregions/blue-mountains-forests/",
  "Bohai Sea saline meadow" ->
  "https://www.oneearth.org/ecoregions/bohai-sea-saline-meadow/",
  "Bolivian montane dry forests" ->
  "https://www.oneearth.org/ecoregions/bolivian-montane-dry-forests/",
  "Bolivian Yungas" -> "https://www.oneearth.org/ecoregions/bolivian-yungas/",
  "Borneo lowland rain forests" ->
  "https://www.oneearth.org/ecoregions/borneo-lowland-rainforests/",
  "Borneo peat swamp forests" ->
  "https://www.oneearth.org/ecoregions/borneo-peat-swamp-forests/",
  "Brahmaputra Valley semi-evergreen forests" ->
  "https://www.oneearth.org/ecoregions/brahmaputra-valley-semi-evergreen-forests/"
  , "Brigalow tropical savanna" ->
  "https://www.oneearth.org/ecoregions/brigalow-tropical-savanna/",
  "British Columbia coastal conifer forests" ->
  "https://www.oneearth.org/ecoregions/british-columbia-coastal-conifer-forests/"
  , "Brooks-British Range tundra" ->
  "https://www.oneearth.org/ecoregions/brooks-british-range-tundra/",
  "Buru rain forests" ->
  "https://www.oneearth.org/ecoregions/buru-rainforests/", "Caatinga" ->
  "https://www.oneearth.org/ecoregions/caatinga/",
  "Caatinga Enclaves moist forests" ->
  "https://www.oneearth.org/ecoregions/caatinga-enclaves-moist-forests/",
  "Caledon conifer forests" ->
  "https://www.oneearth.org/ecoregions/caledon-conifer-forests/",
  "California Central Valley grasslands" ->
  "https://www.oneearth.org/ecoregions/california-central-valley-grasslands/",
  "California coastal sage and chaparral" ->
  "https://www.oneearth.org/ecoregions/california-coastal-sage-and-chaparral/"
  , "California interior chaparral and woodlands" ->
  "https://www.oneearth.org/ecoregions/california-interior-chaparral-and-woodlands/"
  , "California montane chaparral and woodlands" ->
  "https://www.oneearth.org/ecoregions/california-montane-chaparral-and-woodlands/"
  , "Cameroon Highlands forests" ->
  "https://www.oneearth.org/ecoregions/cameroon-highlands-forests/",
  "Campos Rupestres montane savanna" ->
  "https://www.oneearth.org/ecoregions/campos-rupestres-montane-savanna/",
  "Canadian Aspen forests and parklands" ->
  "https://www.oneearth.org/ecoregions/canadian-aspen-forests-and-parklands/",
  "Canadian Low Arctic tundra" ->
  "https://www.oneearth.org/ecoregions/canadian-low-arctic-tundra/",
  "Canary Islands dry woodlands and forests" ->
  "https://www.oneearth.org/ecoregions/canary-islands-dry-woodlands-and-forests/"
  , "Cantabrian mixed forests" ->
  "https://www.oneearth.org/ecoregions/cantabrian-mixed-forests/",
  "Canterbury-Otago tussock grasslands" ->
  "https://www.oneearth.org/ecoregions/canterbury-otago-tussock-grasslands/",
  "Cape Verde Islands dry forests" ->
  "https://www.oneearth.org/ecoregions/cape-verde-islands-dry-forests/",
  "Cape York Peninsula tropical savanna" ->
  "https://www.oneearth.org/ecoregions/cape-york-peninsula-tropical-savanna/",
  "Caqueta moist forests" ->
  "https://www.oneearth.org/ecoregions/caqueta-moist-forests/",
  "Cardamom Mountains rain forests" ->
  "https://www.oneearth.org/ecoregions/cardamom-mountains-rainforests/",
  "Caribbean shrublands" ->
  "https://www.oneearth.org/ecoregions/caribbean-shrublands/",
  "Carnarvon xeric shrublands" ->
  "https://www.oneearth.org/ecoregions/carnarvon-xeric-shrublands/",
  "Carolines tropical moist forests" ->
  "https://www.oneearth.org/ecoregions/carolines-tropical-moist-forests/",
  "Carpathian montane forests" ->
  "https://www.oneearth.org/ecoregions/carpathian-montane-forests/",
  "Carpentaria tropical savanna" ->
  "https://www.oneearth.org/ecoregions/carpentaria-tropical-savanna/",
  "Caspian Hyrcanian mixed forests" ->
  "https://www.oneearth.org/ecoregions/caspian-hyrcanian-mixed-forests/",
  "Caspian lowland desert" ->
  "https://www.oneearth.org/ecoregions/caspian-lowland-desert/",
  "Catatumbo moist forests" ->
  "https://www.oneearth.org/ecoregions/catatumbo-moist-forests/",
  "Cauca Valley dry forests" ->
  "https://www.oneearth.org/ecoregions/cauca-valley-dry-forests/",
  "Cauca Valley montane forests" ->
  "https://www.oneearth.org/ecoregions/cauca-valley-montane-forests/",
  "Caucasus mixed forests" ->
  "https://www.oneearth.org/ecoregions/caucasus-mixed-forests/",
  "Cayos Miskitos-San Andrés and Providencia moist forests" ->
  "https://www.oneearth.org/ecoregions/cayos-miskitos-san-andres-and-providencia-moist-forests/"
  , "Celtic broadleaf forests" ->
  "https://www.oneearth.org/ecoregions/celtic-broadleaf-forests/",
  "Central Afghan Mountains xeric woodlands" ->
  "https://www.oneearth.org/ecoregions/central-afghan-mountains-xeric-woodlands/"
  , "Central African mangroves" ->
  "https://www.oneearth.org/ecoregions/central-african-mangroves/",
  "Central American Atlantic moist forests" ->
  "https://www.oneearth.org/ecoregions/central-american-atlantic-moist-forests/"
  , "Central American dry forests" ->
  "https://www.oneearth.org/ecoregions/central-american-dry-forests/",
  "Central American montane forests" ->
  "https://www.oneearth.org/ecoregions/central-american-montane-forests/",
  "Central American pine-oak forests" ->
  "https://www.oneearth.org/ecoregions/central-american-pine-oak-forests/",
  "Central Anatolian steppe" ->
  "https://www.oneearth.org/ecoregions/central-anatolian-steppe/",
  "Central Anatolian steppe and woodlands" ->
  "https://www.oneearth.org/ecoregions/central-anatolian-steppe-and-woodlands/"
  , "Central-Southern Cascades Forests" ->
  "https://www.oneearth.org/ecoregions/central-southern-cascades-forests/",
  "Central-Southern US mixed grasslands" ->
  "https://www.oneearth.org/ecoregions/central-southern-us-mixed-grasslands/",
  "Central Andean dry puna" ->
  "https://www.oneearth.org/ecoregions/central-andean-dry-puna/",
  "Central Andean puna" ->
  "https://www.oneearth.org/ecoregions/central-andean-puna/",
  "Central Andean wet puna" ->
  "https://www.oneearth.org/ecoregions/central-andean-wet-puna/",
  "Central Asian northern desert" ->
  "https://www.oneearth.org/ecoregions/central-asian-northern-desert/",
  "Central Asian riparian woodlands" ->
  "https://www.oneearth.org/ecoregions/central-asian-riparian-woodlands/",
  "Central Asian southern desert" ->
  "https://www.oneearth.org/ecoregions/central-asian-southern-desert/",
  "Central British Columbia Mountain forests" ->
  "https://www.oneearth.org/ecoregions/central-british-columbia-mountain-forests/"
  , "Central bushveld" ->
  "https://www.oneearth.org/ecoregions/central-bushveld/",
  "Central Canadian Shield forests" ->
  "https://www.oneearth.org/ecoregions/central-canadian-shield-forests/",
  "Central China Loess Plateau mixed forests" ->
  "https://www.oneearth.org/ecoregions/central-china-loess-plateau-mixed-forests/"
  , "Central Congolian lowland forests" ->
  "https://www.oneearth.org/ecoregions/central-congolian-lowland-forests/",
  "Central Deccan Plateau dry deciduous forests" ->
  "https://www.oneearth.org/ecoregions/central-deccan-plateau-dry-deciduous-forests/"
  , "Central European mixed forests" ->
  "https://www.oneearth.org/ecoregions/central-european-mixed-forests/",
  "Central US forest-grasslands transition" ->
  "https://www.oneearth.org/ecoregions/central-us-forest-grasslands-transition/"
  , "Central Indochina dry forests" ->
  "https://www.oneearth.org/ecoregions/central-indochina-dry-forests/",
  "Central Korean deciduous forests" ->
  "https://www.oneearth.org/ecoregions/central-korean-deciduous-forests/",
  "Central Mexican matorral" ->
  "https://www.oneearth.org/ecoregions/central-mexican-matorral/",
  "Central Pacific Northwest coastal forests" ->
  "https://www.oneearth.org/ecoregions/central-pacific-northwest-coastal-forests/"
  , "Central Persian desert basins" ->
  "https://www.oneearth.org/ecoregions/central-persian-desert-basins/",
  "Central Polynesian tropical moist forests" ->
  "https://www.oneearth.org/ecoregions/central-polynesian-tropical-moist-forests/"
  , "Central Range Papuan montane rain forests" ->
  "https://www.oneearth.org/ecoregions/central-range-papuan-montane-rainforests/"
  , "Papuan Central Range sub-alpine grasslands" ->
  "https://www.oneearth.org/ecoregions/papuan-central-range-sub-alpine-grasslands/"
  , "Central Ranges xeric scrub" ->
  "https://www.oneearth.org/ecoregions/central-ranges-xeric-scrub/",
  "Central South Antarctic Peninsula tundra" ->
  "https://www.oneearth.org/ecoregions/central-south-antarctic-peninsula-tundra/"
  , "Central Tallgrass prairie" ->
  "https://www.oneearth.org/ecoregions/central-tallgrass-prairie/",
  "Central Tibetan Plateau alpine steppe" ->
  "https://www.oneearth.org/ecoregions/central-tibetan-plateau-alpine-steppe/"
  , "Central Zambezian wet miombo woodlands" ->
  "https://www.oneearth.org/ecoregions/central-zambezian-wet-miombo-woodlands/"
  , "Cerrado" -> "https://www.oneearth.org/ecoregions/cerrado/",
  "Changbai Mountains mixed forests" ->
  "https://www.oneearth.org/ecoregions/changbai-mountains-mixed-forests/",
  "Changjiang Plain evergreen forests" ->
  "https://www.oneearth.org/ecoregions/changjiang-plain-evergreen-forests/",
  "Chao Phraya freshwater swamp forests" ->
  "https://www.oneearth.org/ecoregions/chao-phraya-freshwater-swamp-forests/",
  "Chao Phraya lowland moist deciduous forests" ->
  "https://www.oneearth.org/ecoregions/chao-phraya-lowland-moist-deciduous-forests/"
  , "Chatham Island temperate forests" ->
  "https://www.oneearth.org/ecoregions/chatham-island-temperate-forests/",
  "Cherskii-Kolyma mountain tundra" ->
  "https://www.oneearth.org/ecoregions/cherskii-kolyma-mountain-tundra/",
  "Chhota-Nagpur dry deciduous forests" ->
  "https://www.oneearth.org/ecoregions/chhota-nagpur-dry-deciduous-forests/",
  "Chiapas Depression dry forests" ->
  "https://www.oneearth.org/ecoregions/chiapas-depression-dry-forests/",
  "Chiapas montane forests" ->
  "https://www.oneearth.org/ecoregions/chiapas-montane-forests/",
  "Chihuahuan desert" ->
  "https://www.oneearth.org/ecoregions/chihuahuan-desert/", "Chilean Matorral"
  -> "https://www.oneearth.org/ecoregions/chilean-matorral/",
  "Chimalapas montane forests" ->
  "https://www.oneearth.org/ecoregions/chimalapas-montane-forests/",
  "Chin Hills-Arakan Yoma montane forests" ->
  "https://www.oneearth.org/ecoregions/chin-hills-arakan-yoma-montane-forests/"
  , "Chiquitano dry forests" ->
  "https://www.oneearth.org/ecoregions/chiquitano-dry-forests/",
  "Chocó-Darién moist forests" ->
  "https://www.oneearth.org/ecoregions/choco-darien-moist-forests/",
  "Christmas and Cocos Islands tropical forests" ->
  "https://www.oneearth.org/ecoregions/christmas-and-cocos-islands-tropical-forests/"
  , "Chukchi Peninsula tundra" ->
  "https://www.oneearth.org/ecoregions/chukchi-peninsula-tundra/",
  "Clipperton Island shrub and grasslands" ->
  "https://www.oneearth.org/ecoregions/clipperton-island-shrub-and-grasslands/"
  , "Cocos Island moist forests" ->
  "https://www.oneearth.org/ecoregions/cocos-island-moist-forests/",
  "Colorado Plateau shrublands" ->
  "https://www.oneearth.org/ecoregions/colorado-plateau-shrublands/",
  "Colorado Rockies forests" ->
  "https://www.oneearth.org/ecoregions/colorado-rockies-forests/",
  "Comoros forests" -> "https://www.oneearth.org/ecoregions/comoros-forests/",
  "Cook Inlet taiga" ->
  "https://www.oneearth.org/ecoregions/cook-inlet-taiga/",
  "Cook Islands tropical moist forests" ->
  "https://www.oneearth.org/ecoregions/cook-islands-tropical-moist-forests/",
  "Coolgardie woodlands" ->
  "https://www.oneearth.org/ecoregions/coolgardie-woodlands/",
  "Copper Plateau taiga" ->
  "https://www.oneearth.org/ecoregions/copper-plateau-taiga/",
  "Cordillera Central páramo" ->
  "https://www.oneearth.org/ecoregions/cordillera-central-paramo/",
  "Cordillera de Merida páramo" ->
  "https://www.oneearth.org/ecoregions/cordillera-de-merida-paramo/",
  "Cordillera La Costa montane forests" ->
  "https://www.oneearth.org/ecoregions/cordillera-de-la-costa-montane-forests/"
  , "Cordillera Oriental montane forests" ->
  "https://www.oneearth.org/ecoregions/cordillera-oriental-montane-forests/",
  "Corsican montane broadleaf and mixed forests" ->
  "https://www.oneearth.org/ecoregions/corsican-montane-broadleaf-and-mixed-forests/"
  , "Costa Rican seasonal moist forests" ->
  "https://www.oneearth.org/ecoregions/costa-rican-seasonal-moist-forests/",
  "Crete Mediterranean forests" ->
  "https://www.oneearth.org/ecoregions/crete-mediterranean-forests/",
  "Crimean Submediterranean forest complex" ->
  "https://www.oneearth.org/ecoregions/crimean-submediterranean-forest-complex/"
  , "Cross-Niger transition forests" ->
  "https://www.oneearth.org/ecoregions/cross-niger-transition-forests/",
  "Cross-Sanaga-Bioko coastal forests" ->
  "https://www.oneearth.org/ecoregions/cross-sanaga-bioko-coastal-forests/",
  "Cross-Timbers savanna-woodland" ->
  "https://www.oneearth.org/ecoregions/cross-timbers-savanna-woodland/",
  "Cuban cactus scrub" ->
  "https://www.oneearth.org/ecoregions/cuban-cactus-scrub/",
  "Cuban dry forests" ->
  "https://www.oneearth.org/ecoregions/cuban-dry-forests/",
  "Cuban moist forests" ->
  "https://www.oneearth.org/ecoregions/cuban-moist-forests/",
  "Cuban pine forests" ->
  "https://www.oneearth.org/ecoregions/cuban-pine-forests/", "Cuban wetlands"
  -> "https://www.oneearth.org/ecoregions/cuban-wetlands/",
  "Cyprus Mediterranean forests" ->
  "https://www.oneearth.org/ecoregions/cyprus-mediterranean-forests/",
  "Da Hinggan-Dzhagdy Mountains conifer forests" ->
  "https://www.oneearth.org/ecoregions/da-hinggan-dzhagdy-mountains-conifer-forests/"
  , "Daba Mountains evergreen forests" ->
  "https://www.oneearth.org/ecoregions/daba-mountains-evergreen-forests/",
  "Daurian forest steppe" ->
  "https://www.oneearth.org/ecoregions/daurian-forest-steppe/",
  "Davis Highlands tundra" ->
  "https://www.oneearth.org/ecoregions/davis-highlands-tundra/",
  "Deccan thorn scrub forests" ->
  "https://www.oneearth.org/ecoregions/deccan-thorn-scrub-forests/",
  "Dinaric Mountains mixed forests" ->
  "https://www.oneearth.org/ecoregions/dinaric-mountains-mixed-forests/",
  "Djibouti xeric shrublands" ->
  "https://www.oneearth.org/ecoregions/djibouti-xeric-shrublands/",
  "Drakensberg Escarpment savanna and thicket" ->
  "https://www.oneearth.org/ecoregions/drakensberg-escarpment-savanna-and-thicket/"
  , "Drakensberg grasslands" ->
  "https://www.oneearth.org/ecoregions/drakensberg-grasslands/", "Dry Chaco"
  -> "https://www.oneearth.org/ecoregions/dry-chaco/",
  "East Afghan montane conifer forests" ->
  "https://www.oneearth.org/ecoregions/east-afghan-montane-conifer-forests/",
  "East African halophytics" ->
  "https://www.oneearth.org/ecoregions/east-african-halophytics/",
  "East African mangroves" ->
  "https://www.oneearth.org/ecoregions/east-african-mangroves/",
  "East Antarctic tundra" ->
  "https://www.oneearth.org/ecoregions/east-antarctic-tundra/",
  "East Arabian fog shrublands and sand desert" ->
  "https://www.oneearth.org/ecoregions/east-arabian-fog-shrublands-and-sand-desert/"
  , "East Central Texas forests" ->
  "https://www.oneearth.org/ecoregions/east-central-texas-savanna-woodland/",
  "East Deccan dry-evergreen forests" ->
  "https://www.oneearth.org/ecoregions/east-deccan-dry-evergreen-forests/",
  "East European forest steppe" ->
  "https://www.oneearth.org/ecoregions/east-european-forest-steppe/",
  "East Sahara Desert" ->
  "https://www.oneearth.org/ecoregions/east-sahara-desert/",
  "East Saharan montane xeric woodlands" ->
  "https://www.oneearth.org/ecoregions/east-saharan-montane-xeric-woodlands/",
  "East Siberian taiga" ->
  "https://www.oneearth.org/ecoregions/east-siberian-taiga/",
  "East Sudanian savanna" ->
  "https://www.oneearth.org/ecoregions/east-sudanian-savanna/",
  "Eastern Anatolian deciduous forests" ->
  "https://www.oneearth.org/ecoregions/eastern-anatolian-deciduous-forests/",
  "Eastern Anatolian montane steppe" ->
  "https://www.oneearth.org/ecoregions/eastern-anatolian-montane-steppe/",
  "Eastern Australia mulga shrublands" ->
  "https://www.oneearth.org/ecoregions/eastern-australia-mulga-shrublands/",
  "Eastern Australian temperate forests" ->
  "https://www.oneearth.org/ecoregions/eastern-australian-temperate-forests/",
  "Eastern Canadian forests" ->
  "https://www.oneearth.org/ecoregions/eastern-canadian-boreal-forests/",
  "Eastern Canadian Shield taiga" ->
  "https://www.oneearth.org/ecoregions/eastern-canadian-shield-taiga/",
  "Eastern Cascades forests" ->
  "https://www.oneearth.org/ecoregions/eastern-cascades-forests/",
  "Eastern Congolian swamp forests" ->
  "https://www.oneearth.org/ecoregions/eastern-congolian-swamp-forests/",
  "Eastern Cordillera Real montane forests" ->
  "https://www.oneearth.org/ecoregions/eastern-cordillera-real-montane-forests/"
  , "Eastern Canadian Forest-Boreal transition" ->
  "https://www.oneearth.org/ecoregions/eastern-canadian-temperate-boreal-forest-transition/"
  , "Eastern Gobi desert steppe" ->
  "https://www.oneearth.org/ecoregions/eastern-gobi-desert-steppe/",
  "Eastern Great Lakes lowland forests" ->
  "https://www.oneearth.org/ecoregions/eastern-great-lakes-lowland-forests/",
  "Eastern Guinean forests" ->
  "https://www.oneearth.org/ecoregions/eastern-guinean-forests/",
  "East Deccan moist deciduous forests" ->
  "https://www.oneearth.org/ecoregions/east-deccan-moist-deciduous-forests/",
  "Eastern Himalayan alpine shrub and meadows" ->
  "https://www.oneearth.org/ecoregions/eastern-himalayan-alpine-shrub-and-meadows/"
  , "Eastern Himalayan broadleaf forests" ->
  "https://www.oneearth.org/ecoregions/eastern-himalayan-broadleaf-forests/",
  "Eastern Himalayan subalpine conifer forests" ->
  "https://www.oneearth.org/ecoregions/eastern-himalayan-subalpine-conifer-forests/"
  , "Eastern Java-Bali montane rain forests" ->
  "https://www.oneearth.org/ecoregions/eastern-java-bali-montane-rainforests/"
  , "Eastern Java-Bali rain forests" ->
  "https://www.oneearth.org/ecoregions/eastern-java-bali-rainforests/",
  "Eastern Mediterranean conifer-broadleaf forests" ->
  "https://www.oneearth.org/ecoregions/eastern-mediterranean-conifer-broadleaf-forests/"
  , "Eastern Micronesia tropical moist forests" ->
  "https://www.oneearth.org/ecoregions/eastern-micronesia-tropical-moist-forests/"
  , "Eastern Panamanian montane forests" ->
  "https://www.oneearth.org/ecoregions/eastern-panamanian-montane-forests/",
  "Ecuadorian dry forests" ->
  "https://www.oneearth.org/ecoregions/ecuadorian-dry-forests/",
  "Edwards Plateau savanna" ->
  "https://www.oneearth.org/ecoregions/edwards-plateau-savanna/",
  "Einasleigh upland savanna" ->
  "https://www.oneearth.org/ecoregions/einasleigh-upland-savanna/",
  "Elburz Range forest steppe" ->
  "https://www.oneearth.org/ecoregions/elburz-range-forest-steppe/",
  "Ellsworth Land tundra" ->
  "https://www.oneearth.org/ecoregions/ellsworth-land-tundra/",
  "Ellsworth Mountains tundra" ->
  "https://www.oneearth.org/ecoregions/ellsworth-mountains-tundra/",
  "Emin Valley steppe" ->
  "https://www.oneearth.org/ecoregions/emin-valley-steppe/",
  "Enderby Land tundra" ->
  "https://www.oneearth.org/ecoregions/enderby-land-tundra/",
  "English Lowlands beech forests" ->
  "https://www.oneearth.org/ecoregions/english-lowlands-beech-forests/",
  "Enriquillo wetlands" ->
  "https://www.oneearth.org/ecoregions/enriquillo-wetlands/",
  "Eritrean coastal desert" ->
  "https://www.oneearth.org/ecoregions/eritrean-coastal-desert/",
  "Esperance mallee" ->
  "https://www.oneearth.org/ecoregions/esperance-mallee/", "Espinal" ->
  "https://www.oneearth.org/ecoregions/espinal/", "Ethiopian montane forests"
  -> "https://www.oneearth.org/ecoregions/ethiopian-montane-forests/",
  "Ethiopian montane grasslands and woodlands" ->
  "https://www.oneearth.org/ecoregions/ethiopian-montane-grasslands-and-woodlands/"
  , "Ethiopian montane moorlands" ->
  "https://www.oneearth.org/ecoregions/ethiopian-montane-moorlands/",
  "Etosha Pan halophytics" ->
  "https://www.oneearth.org/ecoregions/etosha-pan-halophytics/",
  "Euxine-Colchic broadleaf forests" ->
  "https://www.oneearth.org/ecoregions/euxine-colchic-broadleaf-forests/",
  "Everglades flooded grasslands" ->
  "https://www.oneearth.org/ecoregions/everglades-flooded-grasslands/",
  "Eyre and York mallee" ->
  "https://www.oneearth.org/ecoregions/eyre-and-yorke-mallee/",
  "Faroe Islands boreal grasslands" ->
  "https://www.oneearth.org/ecoregions/faroe-islands-boreal-grasslands/",
  "Fernando de Noronha-Atol das Rocas moist forests" ->
  "https://www.oneearth.org/ecoregions/fernando-de-noronha-atol-das-rocas-moist-forests/"
  , "Fiji tropical dry forests" ->
  "https://www.oneearth.org/ecoregions/fiji-tropical-dry-forests/",
  "Fiji tropical moist forests" ->
  "https://www.oneearth.org/ecoregions/fiji-tropical-moist-forests/",
  "Fiordland temperate forests" ->
  "https://www.oneearth.org/ecoregions/fiordland-temperate-forests/",
  "Flinders-Lofty montane woodlands" ->
  "https://www.oneearth.org/ecoregions/flinders-lofty-montane-woodlands/",
  "Flint Hills tallgrass prairie" ->
  "https://www.oneearth.org/ecoregions/flint-hills-tallgrass-prairie/",
  "Fraser Plateau and Basin conifer forests" ->
  "https://www.oneearth.org/ecoregions/fraser-plateau-and-basin-conifer-forests/"
  , "Fynbos shrubland" ->
  "https://www.oneearth.org/ecoregions/fynbos-shrubland/",
  "Galápagos Islands xeric scrub" ->
  "https://www.oneearth.org/ecoregions/galapagos-islands-xeric-scrub/",
  "Gariep Karoo" -> "https://www.oneearth.org/ecoregions/gariep-karoo/",
  "Ghorat-Hazarajat alpine meadow" ->
  "https://www.oneearth.org/ecoregions/ghorat-hazarajat-alpine-meadow/",
  "Gibson desert" -> "https://www.oneearth.org/ecoregions/gibson-desert/",
  "Gissaro-Alai open woodlands" ->
  "https://www.oneearth.org/ecoregions/gissaro-alai-open-woodlands/",
  "Godavari-Krishna mangroves" ->
  "https://www.oneearth.org/ecoregions/godavari-krishna-mangroves/",
  "Gobi Lakes Valley desert steppe" ->
  "https://www.oneearth.org/ecoregions/gobi-lakes-valley-desert-steppe/",
  "Granitic Seychelles forests" ->
  "https://www.oneearth.org/ecoregions/granitic-seychelles-forests/",
  "Great Basin montane forests" ->
  "https://www.oneearth.org/ecoregions/great-basin-montane-forests/",
  "Great Basin shrub steppe" ->
  "https://www.oneearth.org/ecoregions/great-basin-shrub-steppe/",
  "Great Lakes Basin desert steppe" ->
  "https://www.oneearth.org/ecoregions/great-lakes-basin-desert-steppe/",
  "Great Sandy-Tanami desert" ->
  "https://www.oneearth.org/ecoregions/great-sandy-tanami-desert/",
  "Great Victoria desert" ->
  "https://www.oneearth.org/ecoregions/great-victoria-desert/",
  "Greater Negros-Panay rain forests" ->
  "https://www.oneearth.org/ecoregions/greater-negros-panay-rainforests/",
  "Guajira-Barranquilla xeric scrub" ->
  "https://www.oneearth.org/ecoregions/guajira-barranquilla-xeric-scrub/",
  "Guayaquil flooded grasslands" ->
  "https://www.oneearth.org/ecoregions/guayaquil-flooded-grasslands/",
  "Guianan freshwater swamp forests" ->
  "https://www.oneearth.org/ecoregions/guianan-freshwater-swamp-forests/",
  "Guianan Highlands moist forests" ->
  "https://www.oneearth.org/ecoregions/guianan-highlands-moist-forests/",
  "Guianan lowland moist forests" ->
  "https://www.oneearth.org/ecoregions/guianan-lowland-moist-forests/",
  "Guianan piedmont moist forests" ->
  "https://www.oneearth.org/ecoregions/guianan-piedmont-moist-forests/",
  "Guianan savanna" -> "https://www.oneearth.org/ecoregions/guianan-savanna/",
  "Guinean forest-savanna" ->
  "https://www.oneearth.org/ecoregions/guinean-forest-savanna/",
  "Guinean mangroves" ->
  "https://www.oneearth.org/ecoregions/guinean-mangroves/",
  "Guinean montane forests" ->
  "https://www.oneearth.org/ecoregions/guinean-montane-forests/",
  "Guizhou Plateau broadleaf and mixed forests" ->
  "https://www.oneearth.org/ecoregions/guizhou-plateau-broadleaf-and-mixed-forests/"
  , "Gulf of California xeric scrub" ->
  "https://www.oneearth.org/ecoregions/gulf-of-california-xeric-scrub/",
  "Gulf of St. Lawrence lowland forests" ->
  "https://www.oneearth.org/ecoregions/gulf-of-st-lawrence-lowland-forests/",
  "Gurupa várzea" -> "https://www.oneearth.org/ecoregions/gurupa-varzea/",
  "Hainan Island monsoon rain forests" ->
  "https://www.oneearth.org/ecoregions/hainan-island-monsoon-rainforests/",
  "Halmahera rain forests" ->
  "https://www.oneearth.org/ecoregions/halmahera-rainforests/",
  "Hampton mallee and woodlands" ->
  "https://www.oneearth.org/ecoregions/hampton-mallee-and-woodlands/",
  "Hawai'i tropical dry forests" ->
  "https://www.oneearth.org/ecoregions/hawaii-tropical-dry-forests/",
  "Hawai'i tropical high shrublands" ->
  "https://www.oneearth.org/ecoregions/hawaii-tropical-high-shrublands/",
  "Hawai'i tropical low shrublands" ->
  "https://www.oneearth.org/ecoregions/hawaii-tropical-low-shrublands/",
  "Hawai'i tropical moist forests" ->
  "https://www.oneearth.org/ecoregions/hawaii-tropical-moist-forests/",
  "Helanshan montane conifer forests" ->
  "https://www.oneearth.org/ecoregions/helanshan-montane-conifer-forests/",
  "Hengduan Mountains subalpine conifer forests" ->
  "https://www.oneearth.org/ecoregions/hengduan-mountains-subalpine-conifer-forests/"
  , "Canadian High Arctic tundra" ->
  "https://www.oneearth.org/ecoregions/canadian-high-arctic-tundra/",
  "High Monte" -> "https://www.oneearth.org/ecoregions/high-monte/",
  "Highveld grasslands" ->
  "https://www.oneearth.org/ecoregions/highveld-grasslands/",
  "Himalayan subtropical broadleaf forests" ->
  "https://www.oneearth.org/ecoregions/himalayan-subtropical-broadleaf-forests/"
  , "Himalayan subtropical pine forests" ->
  "https://www.oneearth.org/ecoregions/himalayan-subtropical-pine-forests/",
  "Hindu Kush alpine meadow" ->
  "https://www.oneearth.org/ecoregions/hindu-kush-alpine-meadow/",
  "Hispaniolan dry forests" ->
  "https://www.oneearth.org/ecoregions/hispaniolan-dry-forests/",
  "Hispaniolan moist forests" ->
  "https://www.oneearth.org/ecoregions/hispaniolan-moist-forests/",
  "Hispaniolan pine forests" ->
  "https://www.oneearth.org/ecoregions/hispaniolan-pine-forests/",
  "Hobyo grasslands and shrublands" ->
  "https://www.oneearth.org/ecoregions/hobyo-grasslands-and-shrublands/",
  "Hokkaido deciduous forests" ->
  "https://www.oneearth.org/ecoregions/hokkaido-deciduous-forests/",
  "Hokkaido montane conifer forests" ->
  "https://www.oneearth.org/ecoregions/hokkaido-montane-conifer-forests/",
  "Honshu alpine conifer forests" ->
  "https://www.oneearth.org/ecoregions/honshu-alpine-conifer-forests/",
  "Horn of Africa xeric bushlands" ->
  "https://www.oneearth.org/ecoregions/horn-of-africa-xeric-bushlands/",
  "Huang He Plain mixed forests" ->
  "https://www.oneearth.org/ecoregions/huang-he-plain-mixed-forests/",
  "Humid Chaco" -> "https://www.oneearth.org/ecoregions/humid-chaco/",
  "Humid Pampas" -> "https://www.oneearth.org/ecoregions/humid-pampas/",
  "Huon Peninsula montane rain forests" ->
  "https://www.oneearth.org/ecoregions/huon-peninsula-montane-rainforests/",
  "Iberian conifer forests" ->
  "https://www.oneearth.org/ecoregions/iberian-conifer-forests/",
  "Iberian sclerophyllous and semi-deciduous forests" ->
  "https://www.oneearth.org/ecoregions/iberian-sclerophyllous-and-semi-deciduous-forests/"
  , "Iceland boreal birch forests and alpine tundra" ->
  "https://www.oneearth.org/ecoregions/iceland-boreal-birch-forests-and-alpine-tundra/"
  , "Illyrian deciduous forests" ->
  "https://www.oneearth.org/ecoregions/illyrian-deciduous-forests/",
  "Indochina mangroves" ->
  "https://www.oneearth.org/ecoregions/indochina-mangroves/",
  "Indus River Delta-Arabian Sea mangroves" ->
  "https://www.oneearth.org/ecoregions/indus-river-delta-arabian-sea-mangroves/"
  , "Indus Valley desert" ->
  "https://www.oneearth.org/ecoregions/indus-valley-desert/",
  "Inner Niger Delta flooded savanna" ->
  "https://www.oneearth.org/ecoregions/inner-niger-delta-flooded-savanna/",
  "Interior Alaska-Yukon lowland taiga" ->
  "https://www.oneearth.org/ecoregions/interior-alaska-yukon-lowland-taiga/",
  "Interior Plateau US Hardwood Forests" ->
  "https://www.oneearth.org/ecoregions/interior-plateau-us-hardwood-forests/",
  "Interior Yukon-Alaska alpine tundra" ->
  "https://www.oneearth.org/ecoregions/interior-alaska-yukon-alpine-tundra/",
  "Iquitos várzea" -> "https://www.oneearth.org/ecoregions/iquitos-varzea/",
  "Irrawaddy dry forests" ->
  "https://www.oneearth.org/ecoregions/irrawaddy-dry-forests/",
  "Irrawaddy freshwater swamp forests" ->
  "https://www.oneearth.org/ecoregions/irrawaddy-freshwater-swamp-forests/",
  "Irrawaddy moist deciduous forests" ->
  "https://www.oneearth.org/ecoregions/irrawaddy-moist-deciduous-forests/",
  "Islas Revillagigedo dry forests" ->
  "https://www.oneearth.org/ecoregions/islas-revillagigedo-dry-forests/",
  "Isthmian-Atlantic moist forests" ->
  "https://www.oneearth.org/ecoregions/isthmian-atlantic-moist-forests/",
  "Isthmian-Pacific moist forests" ->
  "https://www.oneearth.org/ecoregions/isthmian-pacific-moist-forests/",
  "Italian sclerophyllous and semi-deciduous forests" ->
  "https://www.oneearth.org/ecoregions/italian-sclerophyllous-and-semi-deciduous-forests/"
  , "Itigi-Sumbu thicket" ->
  "https://www.oneearth.org/ecoregions/itigi-sumbu-thicket/",
  "Jalisco dry forests" ->
  "https://www.oneearth.org/ecoregions/jalisco-dry-forests/",
  "Jamaican dry forests" ->
  "https://www.oneearth.org/ecoregions/jamaican-dry-forests/",
  "Jamaican moist forests" ->
  "https://www.oneearth.org/ecoregions/jamaican-moist-forests/",
  "Japurá-Solimões-Negro moist forests" ->
  "https://www.oneearth.org/ecoregions/japura-solimoes-negro-moist-forests/",
  "Jarrah-Karri forest and shrublands" ->
  "https://www.oneearth.org/ecoregions/jarrah-karri-forest-and-shrublands/",
  "Jian Nan subtropical evergreen forests" ->
  "https://www.oneearth.org/ecoregions/jian-nan-subtropical-evergreen-forests/"
  , "Jos Plateau forest-grassland" ->
  "https://www.oneearth.org/ecoregions/jos-plateau-forest-grassland/",
  "Juan Fernández Islands temperate forests" ->
  "https://www.oneearth.org/ecoregions/juan-fernandez-islands-temperate-forests/"
  , "Junggar Basin semi-desert" ->
  "https://www.oneearth.org/ecoregions/junggar-basin-semi-desert/",
  "Juruá-Purus moist forests" ->
  "https://www.oneearth.org/ecoregions/jurua-purus-moist-forests/",
  "Kalaallit Nunaat High Arctic tundra" ->
  "https://www.oneearth.org/ecoregions/kalaallit-nunaat-high-arctic-tundra/",
  "Kalahari Acacia woodlands" ->
  "https://www.oneearth.org/ecoregions/kalahari-acacia-woodlands/",
  "Kalahari xeric savanna" ->
  "https://www.oneearth.org/ecoregions/kalahari-xeric-savanna/",
  "Kamchatka-Kurile meadows and sparse forests" ->
  "https://www.oneearth.org/ecoregions/kamchatka-kurile-meadows-and-sparse-forests/"
  , "Kamchatka taiga" ->
  "https://www.oneearth.org/ecoregions/kamchatka-taiga/", "Kaokoveld desert"
  -> "https://www.oneearth.org/ecoregions/kaokoveld-desert/",
  "Karakoram-West Tibetan Plateau alpine steppe" ->
  "https://www.oneearth.org/ecoregions/karakoram-west-tibetan-plateau-alpine-steppe/"
  , "Kayah-Karen montane rain forests" ->
  "https://www.oneearth.org/ecoregions/kayah-karen-montane-rainforests/",
  "Kazakh forest steppe" ->
  "https://www.oneearth.org/ecoregions/kazakh-forest-steppe/",
  "Kazakh semi-desert" ->
  "https://www.oneearth.org/ecoregions/kazakh-semi-desert/", "Kazakh steppe"
  -> "https://www.oneearth.org/ecoregions/kazakh-steppe/",
  "Kazakh upland steppe" ->
  "https://www.oneearth.org/ecoregions/kazakh-upland-steppe/",
  "Kermadec Islands subtropical moist forests" ->
  "https://www.oneearth.org/ecoregions/kermadec-islands-subtropical-moist-forests/"
  , "Khangai Mountains alpine meadow" ->
  "https://www.oneearth.org/ecoregions/khangai-mountains-alpine-meadow/",
  "Khangai Mountains conifer forests" ->
  "https://www.oneearth.org/ecoregions/khangai-mountains-conifer-forests/",
  "Khathiar-Gir dry deciduous forests" ->
  "https://www.oneearth.org/ecoregions/khathiar-gir-dry-deciduous-forests/",
  "Kimberly tropical savanna" ->
  "https://www.oneearth.org/ecoregions/kimberly-tropical-savanna/",
  "Klamath-Siskiyou forests" ->
  "https://www.oneearth.org/ecoregions/klamath-siskiyou-forests/",
  "Knysna-Amatole montane forests" ->
  "https://www.oneearth.org/ecoregions/knysna-amatole-montane-forests/",
  "Kola Peninsula tundra" ->
  "https://www.oneearth.org/ecoregions/kola-peninsula-tundra/",
  "Kopet Dag semi-desert" ->
  "https://www.oneearth.org/ecoregions/kopet-dag-semi-desert/",
  "Kopet Dag woodlands and forest steppe" ->
  "https://www.oneearth.org/ecoregions/kopet-dag-woodlands-and-forest-steppe/"
  , "Kuh Rud and Eastern Iran montane woodlands" ->
  "https://www.oneearth.org/ecoregions/kuh-rud-and-eastern-iran-montane-woodlands/"
  , "Kwazulu Natal-Cape coastal forests" ->
  "https://www.oneearth.org/ecoregions/kwazulu-natal-cape-coastal-forests/",
  "La Costa xeric shrublands" ->
  "https://www.oneearth.org/ecoregions/la-costa-xeric-shrublands/",
  "Lake Chad flooded savanna" ->
  "https://www.oneearth.org/ecoregions/lake-chad-flooded-savanna/",
  "Lara-Falcón dry forests" ->
  "https://www.oneearth.org/ecoregions/lara-falcon-dry-forests/",
  "Leeward Islands moist forests" ->
  "https://www.oneearth.org/ecoregions/leeward-islands-moist-forests/",
  "Lesser Sundas deciduous forests" ->
  "https://www.oneearth.org/ecoregions/lesser-sundas-deciduous-forests/",
  "Limpopo lowveld" -> "https://www.oneearth.org/ecoregions/limpopo-lowveld/",
  "Llanos" -> "https://www.oneearth.org/ecoregions/llanos/",
  "Lord Howe Island subtropical forests" ->
  "https://www.oneearth.org/ecoregions/lord-howe-island-subtropical-forests/",
  "Louisiade Archipelago rain forests" ->
  "https://www.oneearth.org/ecoregions/louisiade-archipelago-rainforests/",
  "Low Monte" -> "https://www.oneearth.org/ecoregions/low-monte/",
  "Lower Gangetic Plains moist deciduous forests" ->
  "https://www.oneearth.org/ecoregions/lower-gangetic-plains-moist-deciduous-forests/"
  , "Luang Prabang montane rain forests" ->
  "https://www.oneearth.org/ecoregions/luang-prabang-montane-rainforests/",
  "Luzon montane rain forests" ->
  "https://www.oneearth.org/ecoregions/luzon-montane-rainforests/",
  "Luzon rain forests" ->
  "https://www.oneearth.org/ecoregions/luzon-rainforests/",
  "Luzon tropical pine forests" ->
  "https://www.oneearth.org/ecoregions/luzon-tropical-pine-forests/",
  "Madagascar dry deciduous forests" ->
  "https://www.oneearth.org/ecoregions/madagascar-dry-deciduous-forests/",
  "Madagascar ericoid thickets" ->
  "https://www.oneearth.org/ecoregions/madagascar-ericoid-thickets/",
  "Madagascar humid forests" ->
  "https://www.oneearth.org/ecoregions/madagascar-humid-forests/",
  "Madagascar mangroves" ->
  "https://www.oneearth.org/ecoregions/madagascar-mangroves/",
  "Madagascar spiny thickets" ->
  "https://www.oneearth.org/ecoregions/madagascar-spiny-thickets/",
  "Madagascar subhumid forests" ->
  "https://www.oneearth.org/ecoregions/madagascar-subhumid-forests/",
  "Madagascar succulent woodlands" ->
  "https://www.oneearth.org/ecoregions/madagascar-succulent-woodlands/",
  "Madeira-Tapajós moist forests" ->
  "https://www.oneearth.org/ecoregions/madeira-tapajos-moist-forests/",
  "Madeira evergreen forests" ->
  "https://www.oneearth.org/ecoregions/madeira-evergreen-forests/",
  "Magdalena-Urabá moist forests" ->
  "https://www.oneearth.org/ecoregions/magdalena-uraba-moist-forests/",
  "Magdalena Valley dry forests" ->
  "https://www.oneearth.org/ecoregions/magdalena-valley-dry-forests/",
  "Magdalena Valley montane forests" ->
  "https://www.oneearth.org/ecoregions/magdalena-valley-montane-forests/",
  "Magellanic subpolar forests" ->
  "https://www.oneearth.org/ecoregions/magellanic-subpolar-forests/",
  "Makgadikgadi halophytics" ->
  "https://www.oneearth.org/ecoregions/makgadikgadi-halophytics/",
  "Malabar Coast moist forests" ->
  "https://www.oneearth.org/ecoregions/malabar-coast-moist-forests/",
  "Maldives-Lakshadweep-Chagos Archipelago tropical moist forests" ->
  "https://www.oneearth.org/ecoregions/maldives-lakshadweep-chagos-archipelago-tropical-moist-forests/"
  , "Malpelo Island xeric scrub" ->
  "https://www.oneearth.org/ecoregions/malpelo-island-xeric-scrub/",
  "Manchurian mixed forests" ->
  "https://www.oneearth.org/ecoregions/manchurian-mixed-forests/",
  "Mandara Plateau woodlands" ->
  "https://www.oneearth.org/ecoregions/mandara-plateau-woodlands/",
  "Maputaland coastal forests and woodlands" ->
  "https://www.oneearth.org/ecoregions/maputaland-coastal-forests-and-woodlands/"
  , "Maracaibo dry forests" ->
  "https://www.oneearth.org/ecoregions/maracaibo-dry-forests/",
  "Marajó várzea" -> "https://www.oneearth.org/ecoregions/marajo-varzea/",
  "Maranhão Babaçu forests" ->
  "https://www.oneearth.org/ecoregions/maranhao-babacu-forests/",
  "Marañón dry forests" ->
  "https://www.oneearth.org/ecoregions/maranon-dry-forests/",
  "Marianas tropical dry forests" ->
  "https://www.oneearth.org/ecoregions/marianas-tropical-dry-forests/",
  "Marquesas tropical moist forests" ->
  "https://www.oneearth.org/ecoregions/marquesas-tropical-moist-forests/",
  "Masai xeric grasslands and shrublands" ->
  "https://www.oneearth.org/ecoregions/masai-xeric-grasslands-and-shrublands/"
  , "Mascarene forests" ->
  "https://www.oneearth.org/ecoregions/mascarene-forests/",
  "Mato Grosso tropical dry forests" ->
  "https://www.oneearth.org/ecoregions/mato-grosso-tropical-dry-forests/",
  "Mediterranean Acacia-Argania dry woodlands and succulent thickets" ->
  "https://www.oneearth.org/ecoregions/mediterranean-acacia-argania-dry-woodlands-and-succulent-thickets/"
  , "Mediterranean conifer and mixed forests" ->
  "https://www.oneearth.org/ecoregions/mediterranean-conifer-and-mixed-forests/"
  , "Mediterranean dry woodlands and steppe" ->
  "https://www.oneearth.org/ecoregions/mediterranean-dry-woodlands-and-steppe/"
  , "Mediterranean High Atlas juniper steppe" ->
  "https://www.oneearth.org/ecoregions/mediterranean-high-atlas-juniper-steppe/"
  , "Mediterranean woodlands and forests" ->
  "https://www.oneearth.org/ecoregions/mediterranean-woodlands-and-forests/",
  "Meghalaya subtropical forests" ->
  "https://www.oneearth.org/ecoregions/meghalaya-subtropical-forests/",
  "Mentawai Islands rain forests" ->
  "https://www.oneearth.org/ecoregions/mentawai-islands-rainforests/",
  "Meseta Central matorral" ->
  "https://www.oneearth.org/ecoregions/meseta-central-matorral/",
  "Mesoamerican Gulf-Caribbean mangroves" ->
  "https://www.oneearth.org/ecoregions/mesoamerican-gulf-caribbean-mangroves/"
  , "Mesopotamian shrub desert" ->
  "https://www.oneearth.org/ecoregions/mesopotamian-shrub-desert/",
  "Mid-Canada Boreal Plains forests" ->
  "https://www.oneearth.org/ecoregions/mid-canada-boreal-plains-forests/",
  "Canadian Middle Arctic Tundra" ->
  "https://www.oneearth.org/ecoregions/canadian-middle-arctic-tundra/",
  "Mid-Atlantic US coastal savannas" ->
  "https://www.oneearth.org/ecoregions/mid-atlantic-us-coastal-savannas/",
  "Midwest Canadian Shield forests" ->
  "https://www.oneearth.org/ecoregions/midwest-canadian-shield-forests/",
  "Mindanao-Eastern Visayas rain forests" ->
  "https://www.oneearth.org/ecoregions/mindanao-eastern-visayas-rainforests/",
  "Mindanao montane rain forests" ->
  "https://www.oneearth.org/ecoregions/mindanao-montane-rainforests/",
  "Mindoro rain forests" ->
  "https://www.oneearth.org/ecoregions/mindoro-rainforests/",
  "Miskito pine forests" ->
  "https://www.oneearth.org/ecoregions/miskito-pine-forests/",
  "Mississippi lowland forests" ->
  "https://www.oneearth.org/ecoregions/mississippi-lowland-forests/",
  "Mitchell Grass Downs" ->
  "https://www.oneearth.org/ecoregions/mitchell-grass-downs/",
  "Mizoram-Manipur-Kachin rain forests" ->
  "https://www.oneearth.org/ecoregions/mizoram-manipur-kachin-rainforests/",
  "Mojave desert" -> "https://www.oneearth.org/ecoregions/mojave-desert/",
  "Mongolian-Manchurian grassland" ->
  "https://www.oneearth.org/ecoregions/mongolian-manchurian-grassland/",
  "Montana Valley and Foothill grasslands" ->
  "https://www.oneearth.org/ecoregions/montana-valley-and-foothill-grasslands/"
  , "Monte Alegre várzea" ->
  "https://www.oneearth.org/ecoregions/monte-alegre-varzea/",
  "Motagua Valley thornscrub" ->
  "https://www.oneearth.org/ecoregions/motagua-valley-thornscrub/",
  "Mount Cameroon and Bioko montane forests" ->
  "https://www.oneearth.org/ecoregions/mount-cameroon-and-bioko-montane-forests/"
  , "Mulanje Montane forest-grassland" ->
  "https://www.oneearth.org/ecoregions/mulanje-montane-forest-grassland/",
  "Murray-Darling woodlands and mallee" ->
  "https://www.oneearth.org/ecoregions/murray-darling-woodlands-and-mallee/",
  "Muskwa-Slave Lake taiga" ->
  "https://www.oneearth.org/ecoregions/muskwa-slave-lake-taiga/",
  "Myanmar Coast mangroves" ->
  "https://www.oneearth.org/ecoregions/myanmar-coast-mangroves/",
  "Myanmar coastal rain forests" ->
  "https://www.oneearth.org/ecoregions/myanmar-coastal-rainforests/",
  "Nama Karoo shrublands" ->
  "https://www.oneearth.org/ecoregions/nama-karoo-shrublands/",
  "Namaqualand-Richtersveld steppe" ->
  "https://www.oneearth.org/ecoregions/namaqualand-richtersveld-steppe/",
  "Namib Desert" -> "https://www.oneearth.org/ecoregions/namib-desert/",
  "Namibian savanna woodlands" ->
  "https://www.oneearth.org/ecoregions/namibian-savanna-woodlands/",
  "Nansei Islands subtropical evergreen forests" ->
  "https://www.oneearth.org/ecoregions/nansei-islands-subtropical-evergreen-forests/"
  , "Napo moist forests" ->
  "https://www.oneearth.org/ecoregions/napo-moist-forests/",
  "Naracoorte woodlands" ->
  "https://www.oneearth.org/ecoregions/naracoorte-woodlands/",
  "Narmada Valley dry deciduous forests" ->
  "https://www.oneearth.org/ecoregions/narmada-valley-dry-deciduous-forests/",
  "Nebraska Sand Hills mixed grasslands" ->
  "https://www.oneearth.org/ecoregions/nebraska-sand-hills-mixed-grasslands/",
  "Negro-Branco moist forests" ->
  "https://www.oneearth.org/ecoregions/negro-branco-moist-forests/",
  "Nelson Coast temperate forests" ->
  "https://www.oneearth.org/ecoregions/nelson-coast-temperate-forests/",
  "Nenjiang River grassland" ->
  "https://www.oneearth.org/ecoregions/nenjiang-river-grassland/",
  "New Britain-New Ireland lowland rain forests" ->
  "https://www.oneearth.org/ecoregions/new-britain-new-ireland-lowland-rainforests/"
  , "New Britain-New Ireland montane rain forests" ->
  "https://www.oneearth.org/ecoregions/new-britain-new-ireland-montane-rainforests/"
  , "New Caledonia dry forests" ->
  "https://www.oneearth.org/ecoregions/new-caledonia-dry-forests/",
  "New Caledonia rain forests" ->
  "https://www.oneearth.org/ecoregions/new-caledonia-rainforests/",
  "New England-Acadian forests" ->
  "https://www.oneearth.org/ecoregions/new-england-acadian-forests/",
  "New Guinea mangroves" ->
  "https://www.oneearth.org/ecoregions/new-guinea-mangroves/",
  "Nicobar Islands rain forests" ->
  "https://www.oneearth.org/ecoregions/nicobar-islands-rainforests/",
  "Niger Delta swamp forests" ->
  "https://www.oneearth.org/ecoregions/niger-delta-swamp-forests/",
  "Nigerian lowland forests" ->
  "https://www.oneearth.org/ecoregions/nigerian-lowland-forests/",
  "Nihonkai evergreen forests" ->
  "https://www.oneearth.org/ecoregions/nihonkai-evergreen-forests/",
  "Nihonkai montane deciduous forests" ->
  "https://www.oneearth.org/ecoregions/nihonkai-montane-deciduous-forests/",
  "Nile Delta flooded savanna" ->
  "https://www.oneearth.org/ecoregions/nile-delta-flooded-savanna/",
  "Norfolk Island subtropical forests" ->
  "https://www.oneearth.org/ecoregions/norfolk-island-subtropical-forests/",
  "Northeast Antarctic Peninsula tundra" ->
  "https://www.oneearth.org/ecoregions/northeast-antarctic-peninsula-tundra/",
  "Northwest Antarctic Peninsula tundra" ->
  "https://www.oneearth.org/ecoregions/northwest-antarctic-peninsula-tundra/",
  "North Arabian desert" ->
  "https://www.oneearth.org/ecoregions/north-arabian-desert/",
  "North Arabian highland shrublands" ->
  "https://www.oneearth.org/ecoregions/north-arabian-highland-shrublands/",
  "New Zealand North Island temperate forests" ->
  "https://www.oneearth.org/ecoregions/new-zealand-north-island-temperate-forests/"
  , "North Saharan Xeric Steppe and Woodland" ->
  "https://www.oneearth.org/ecoregions/north-saharan-xeric-steppe-and-woodlands/"
  , "Somali montane xeric woodlands" ->
  "https://www.oneearth.org/ecoregions/somali-montane-xeric-woodlands/",
  "North Tibetan Plateau-Kunlun Mountains alpine desert" ->
  "https://www.oneearth.org/ecoregions/north-tibetan-plateau-kunlun-mountains-alpine-desert/"
  , "North Victoria Land tundra" ->
  "https://www.oneearth.org/ecoregions/north-victoria-land-tundra/",
  "North Western Ghats moist deciduous forests" ->
  "https://www.oneearth.org/ecoregions/north-western-ghats-moist-deciduous-forests/"
  , "North Western Ghats montane rain forests" ->
  "https://www.oneearth.org/ecoregions/north-western-ghats-montane-rainforests/"
  , "Northeast China Plain deciduous forests" ->
  "https://www.oneearth.org/ecoregions/northeast-china-plain-deciduous-forests/"
  , "Northeast India-Myanmar pine forests" ->
  "https://www.oneearth.org/ecoregions/northeast-india-myanmar-pine-forests/",
  "Northeast Siberian coastal tundra" ->
  "https://www.oneearth.org/ecoregions/northeast-siberian-coastal-tundra/",
  "Northeast Siberian taiga" ->
  "https://www.oneearth.org/ecoregions/northeast-siberian-taiga/",
  "Northeast Brazil restingas" ->
  "https://www.oneearth.org/ecoregions/northeast-brazil-restingas/",
  "Northeast Congolian lowland forests" ->
  "https://www.oneearth.org/ecoregions/northeast-congolian-lowland-forests/",
  "Northeast Himalayan subalpine conifer forests" ->
  "https://www.oneearth.org/ecoregions/northeastern-himalayan-subalpine-conifer-forests/"
  , "Northeast Spain and Southern France Mediterranean forests" ->
  "https://www.oneearth.org/ecoregions/northeastern-spain-and-southern-france-mediterranean-forests/"
  , "Northeast US Coastal forests" ->
  "https://www.oneearth.org/ecoregions/northeast-us-coastal-forests/",
  "Northern Acacia-Commiphora bushlands and thickets" ->
  "https://www.oneearth.org/ecoregions/northern-acacia-commiphora-bushlands-and-thickets/"
  , "Northern Anatolian conifer and deciduous forests" ->
  "https://www.oneearth.org/ecoregions/northern-anatolian-conifer-and-deciduous-forests/"
  , "Northern Andean páramo" ->
  "https://www.oneearth.org/ecoregions/northern-andean-paramo/",
  "Northern Annamites rain forests" ->
  "https://www.oneearth.org/ecoregions/northern-annamites-rainforests/",
  "Northern California coastal forests" ->
  "https://www.oneearth.org/ecoregions/northern-california-coastal-forests/",
  "Northern Canadian Shield taiga" ->
  "https://www.oneearth.org/ecoregions/northern-canadian-shield-taiga/",
  "Northern Congolian Forest-Savanna" ->
  "https://www.oneearth.org/ecoregions/northern-congolian-forest-savanna/",
  "North Deccan dry deciduous forests" ->
  "https://www.oneearth.org/ecoregions/north-deccan-dry-deciduous-forests/",
  "Northern Indochina subtropical forests" ->
  "https://www.oneearth.org/ecoregions/northern-indochina-subtropical-forests/"
  , "Northern Khorat Plateau moist deciduous forests" ->
  "https://www.oneearth.org/ecoregions/northern-khorat-plateau-moist-deciduous-forests/"
  , "Northern Mesoamerican Pacific mangroves" ->
  "https://www.oneearth.org/ecoregions/northern-mesoamerican-pacific-mangroves/"
  , "Northern New Guinea lowland rain and freshwater swamp forests" ->
  "https://www.oneearth.org/ecoregions/northern-new-guinea-lowland-rain-and-freshwater-swamp-forests/"
  , "Northern New Guinea montane rain forests" ->
  "https://www.oneearth.org/ecoregions/northern-new-guinea-montane-rainforests/"
  , "Northern Shortgrass prairie" ->
  "https://www.oneearth.org/ecoregions/northern-shortgrass-prairie/",
  "Northern Swahili coastal forests" ->
  "https://www.oneearth.org/ecoregions/northern-swahili-coastal-forests/",
  "Northern Tallgrass prairie" ->
  "https://www.oneearth.org/ecoregions/northern-tallgrass-prairie/",
  "Northern Thailand-Laos moist deciduous forests" ->
  "https://www.oneearth.org/ecoregions/northern-thailand-laos-moist-deciduous-forests/"
  , "Northern Triangle subtropical forests" ->
  "https://www.oneearth.org/ecoregions/northern-triangle-subtropical-forests/"
  , "Northern Triangle temperate forests" ->
  "https://www.oneearth.org/ecoregions/northern-triangle-temperate-forests/",
  "Northern Vietnam lowland rain forests" ->
  "https://www.oneearth.org/ecoregions/northern-vietnam-lowland-rainforests/",
  "Northland temperate kauri forests" ->
  "https://www.oneearth.org/ecoregions/northland-temperate-kauri-forests/",
  "Northwest Iberian montane forests" ->
  "https://www.oneearth.org/ecoregions/northwest-iberian-montane-forests/",
  "Northwest Russian-Novaya Zemlya tundra" ->
  "https://www.oneearth.org/ecoregions/northwest-russian-novaya-zemlya-tundra/"
  , "Northwest Andean montane forests" ->
  "https://www.oneearth.org/ecoregions/northwest-andean-montane-forests/",
  "Northwest Congolian lowland forests" ->
  "https://www.oneearth.org/ecoregions/northwest-congolian-lowland-forests/",
  "Northwest Hawai'i scrub" ->
  "https://www.oneearth.org/ecoregions/northwest-hawaii-scrub/",
  "Northwestern Himalayan alpine shrub and meadows" ->
  "https://www.oneearth.org/ecoregions/northwestern-himalayan-alpine-shrub-and-meadows/"
  , "Aravalli west thorn scrub forests" ->
  "https://www.oneearth.org/ecoregions/aravalli-west-thorn-scrub-forests/",
  "Novosibirsk Islands Arctic desert" ->
  "https://www.oneearth.org/ecoregions/novosibirsk-islands-arctic-desert/",
  "Nujiang Langcang Gorge alpine conifer and mixed forests" ->
  "https://www.oneearth.org/ecoregions/nujiang-lancang-gorge-subalpine-conifer-and-mixed-forests/"
  , "Nullarbor Plains xeric shrublands" ->
  "https://www.oneearth.org/ecoregions/nullarbor-plains-xeric-shrublands/",
  "Nyanga-Chimanimani Montane forest-grassland" ->
  "https://www.oneearth.org/ecoregions/nyanga-chimanimani-montane-forest-grassland/"
  , "Oaxacan montane forests" ->
  "https://www.oneearth.org/ecoregions/oaxacan-montane-forests/",
  "Ogasawara subtropical moist forests" ->
  "https://www.oneearth.org/ecoregions/ogasawara-subtropical-moist-forests/",
  "Ogilvie-MacKenzie alpine tundra" ->
  "https://www.oneearth.org/ecoregions/ogilvie-mackenzie-alpine-tundra/",
  "Okanogan dry forests" ->
  "https://www.oneearth.org/ecoregions/okanogan-dry-forests/",
  "Okhotsk-Manchurian taiga" ->
  "https://www.oneearth.org/ecoregions/okhotsk-manchurian-taiga/",
  "Ordos Plateau steppe" ->
  "https://www.oneearth.org/ecoregions/ordos-plateau-steppe/",
  "Orinoco Delta swamp forests" ->
  "https://www.oneearth.org/ecoregions/orinoco-delta-swamp-forests/",
  "Orinoco wetlands" ->
  "https://www.oneearth.org/ecoregions/orinoco-wetlands/",
  "Orissa semi-evergreen forests" ->
  "https://www.oneearth.org/ecoregions/orissa-semi-evergreen-forests/",
  "Ozark Highlands mixed forests" ->
  "https://www.oneearth.org/ecoregions/ozark-highlands-mixed-forests/",
  "Ozark Mountain forests" ->
  "https://www.oneearth.org/ecoregions/ozark-mountain-forests/",
  "Pacific Coastal Mountain icefields and tundra" ->
  "https://www.oneearth.org/ecoregions/pacific-coastal-mountain-icefields-and-tundra/"
  , "Palau tropical moist forests" ->
  "https://www.oneearth.org/ecoregions/palau-tropical-moist-forests/",
  "Palawan rain forests" ->
  "https://www.oneearth.org/ecoregions/palawan-rainforests/",
  "Palouse prairie" -> "https://www.oneearth.org/ecoregions/palouse-prairie/",
  "Pamir alpine desert and tundra" ->
  "https://www.oneearth.org/ecoregions/pamir-alpine-desert-and-tundra/",
  "Panamanian dry forests" ->
  "https://www.oneearth.org/ecoregions/panamanian-dry-forests/",
  "Pannonian mixed forests" ->
  "https://www.oneearth.org/ecoregions/pannonian-mixed-forests/", "Pantanal"
  -> "https://www.oneearth.org/ecoregions/pantanal/", "Pantanos de Centla" ->
  "https://www.oneearth.org/ecoregions/pantanos-de-centla/",
  "Pantepui forests & shrublands" ->
  "https://www.oneearth.org/ecoregions/pantepui-forests-and-shrublands/",
  "Paraguaná xeric scrub" ->
  "https://www.oneearth.org/ecoregions/paraguana-xeric-scrub/",
  "Paraná flooded savanna" ->
  "https://www.oneearth.org/ecoregions/parana-flooded-savanna/",
  "Paropamisus xeric woodlands" ->
  "https://www.oneearth.org/ecoregions/paropamisus-xeric-woodlands/",
  "Patagonian steppe" ->
  "https://www.oneearth.org/ecoregions/patagonian-steppe/",
  "Patía valley dry forests" ->
  "https://www.oneearth.org/ecoregions/patia-valley-dry-forests/",
  "Peninsular Malaysian montane rain forests" ->
  "https://www.oneearth.org/ecoregions/peninsular-malaysian-montane-rainforests/"
  , "Peninsular Malaysian peat swamp forests" ->
  "https://www.oneearth.org/ecoregions/peninsular-malaysian-peat-swamp-forests/"
  , "Peninsular Malaysian rain forests" ->
  "https://www.oneearth.org/ecoregions/peninsular-malaysian-rainforests/",
  "Pernambuco coastal forests" ->
  "https://www.oneearth.org/ecoregions/pernambuco-coastal-forests/",
  "Pernambuco interior forests" ->
  "https://www.oneearth.org/ecoregions/pernambuco-interior-forests/",
  "Peruvian Yungas" -> "https://www.oneearth.org/ecoregions/peruvian-yungas/",
  "Petén-Veracruz moist forests" ->
  "https://www.oneearth.org/ecoregions/peten-veracruz-moist-forests/",
  "Pilbara shrublands" ->
  "https://www.oneearth.org/ecoregions/pilbara-shrublands/",
  "Pindus Mountains mixed forests" ->
  "https://www.oneearth.org/ecoregions/pindus-mountains-mixed-forests/",
  "Piney Woods" -> "https://www.oneearth.org/ecoregions/piney-woods-forests/",
  "Po Basin mixed forests" ->
  "https://www.oneearth.org/ecoregions/po-basin-mixed-forests/",
  "Pontic steppe" -> "https://www.oneearth.org/ecoregions/pontic-steppe/",
  "Prince Charles Mountains tundra" ->
  "https://www.oneearth.org/ecoregions/prince-charles-mountains-tundra/",
  "Puerto Rican dry forests" ->
  "https://www.oneearth.org/ecoregions/puerto-rican-dry-forests/",
  "Puerto Rican moist forests" ->
  "https://www.oneearth.org/ecoregions/puerto-rican-moist-forests/",
  "Puget lowland forests" ->
  "https://www.oneearth.org/ecoregions/puget-lowland-forests/",
  "Purus-Madeira moist forests" ->
  "https://www.oneearth.org/ecoregions/purus-madeira-moist-forests/",
  "Purus várzea" -> "https://www.oneearth.org/ecoregions/purus-varzea/",
  "Pyrenees conifer and mixed forests" ->
  "https://www.oneearth.org/ecoregions/pyrenees-conifer-and-mixed-forests/",
  "Qaidam Basin semi-desert" ->
  "https://www.oneearth.org/ecoregions/qaidam-basin-semi-desert/",
  "Qilian Mountains conifer forests" ->
  "https://www.oneearth.org/ecoregions/qilian-mountains-conifer-forests/",
  "Qilian Mountains subalpine meadows" ->
  "https://www.oneearth.org/ecoregions/qilian-mountains-subalpine-meadows/",
  "Qin Ling Mountains deciduous forests" ->
  "https://www.oneearth.org/ecoregions/qin-ling-mountains-deciduous-forests/",
  "Qionglai-Minshan conifer forests" ->
  "https://www.oneearth.org/ecoregions/qionglai-minshan-conifer-forests/",
  "Queensland tropical rain forests" ->
  "https://www.oneearth.org/ecoregions/queensland-tropical-rainforests/",
  "Rakiura Island temperate forests" ->
  "https://www.oneearth.org/ecoregions/rakiura-island-temperate-forests/",
  "Rann of Kutch seasonal salt marsh" ->
  "https://www.oneearth.org/ecoregions/rann-of-kutch-seasonal-salt-marsh/",
  "Rapa Nui and Sala y Gómez subtropical forests" ->
  "https://www.oneearth.org/ecoregions/rapa-nui-and-sala-y-gomez-subtropical-broadleaf-forests/"
  , "Red River freshwater swamp forests" ->
  "https://www.oneearth.org/ecoregions/red-river-freshwater-swamp-forests/",
  "Red Sea-Arabian Desert shrublands" ->
  "https://www.oneearth.org/ecoregions/red-sea-arabian-desert-shrublands/",
  "Red Sea coastal desert" ->
  "https://www.oneearth.org/ecoregions/red-sea-coastal-desert/",
  "Red Sea mangroves" ->
  "https://www.oneearth.org/ecoregions/red-sea-mangroves/",
  "Registan-North Pakistan sandy desert" ->
  "https://www.oneearth.org/ecoregions/registan-north-pakistan-sandy-desert/",
  "Renosterveld shrubland" ->
  "https://www.oneearth.org/ecoregions/renosterveld-shrubland/",
  "Richmond temperate forests" ->
  "https://www.oneearth.org/ecoregions/richmond-temperate-forests/",
  "Rio Negro campinarana" ->
  "https://www.oneearth.org/ecoregions/rio-negro-campinarana/",
  "Rodope montane mixed forests" ->
  "https://www.oneearth.org/ecoregions/rodope-montane-mixed-forests/",
  "Rwenzori-Virunga montane moorlands" ->
  "https://www.oneearth.org/ecoregions/rwenzori-virunga-montane-moorlands/",
  "Saharan halophytics" ->
  "https://www.oneearth.org/ecoregions/saharan-halophytic/",
  "Sahelian Acacia savanna" ->
  "https://www.oneearth.org/ecoregions/sahelian-acacia-savanna/",
  "Sakhalin Island taiga" ->
  "https://www.oneearth.org/ecoregions/sakhalin-island-taiga/",
  "Samoan tropical moist forests" ->
  "https://www.oneearth.org/ecoregions/samoan-tropical-moist-forests/",
  "San Félix-San Ambrosio Islands temperate forests" ->
  "https://www.oneearth.org/ecoregions/san-felix-san-ambrosio-islands-temperate-forests/"
  , "San Lucan xeric scrub" ->
  "https://www.oneearth.org/ecoregions/san-lucan-xeric-scrub/",
  "Santa Lucia Montane Chaparral & Woodlands" ->
  "https://www.oneearth.org/ecoregions/santa-lucia-montane-chaparral-and-woodlands/"
  , "Santa Marta montane forests" ->
  "https://www.oneearth.org/ecoregions/santa-marta-montane-forests/",
  "Santa Marta páramo" ->
  "https://www.oneearth.org/ecoregions/santa-marta-paramo/",
  "São Tomé, Príncipe, and Annobón forests" ->
  "https://www.oneearth.org/ecoregions/sao-tome-principe-and-annobon-forests/"
  , "Sarmatic mixed forests" ->
  "https://www.oneearth.org/ecoregions/sarmatic-mixed-forests/",
  "Sayan alpine meadows and tundra" ->
  "https://www.oneearth.org/ecoregions/sayan-alpine-meadows-and-tundra/",
  "Sayan Intermontane steppe" ->
  "https://www.oneearth.org/ecoregions/sayan-intermontane-steppe/",
  "Sayan montane conifer forests" ->
  "https://www.oneearth.org/ecoregions/sayan-montane-conifer-forests/",
  "Scandinavian and Russian taiga" ->
  "https://www.oneearth.org/ecoregions/scandinavian-and-russian-taiga/",
  "Scandinavian coastal conifer forests" ->
  "https://www.oneearth.org/ecoregions/scandinavian-coastal-conifer-forests/",
  "Scandinavian Montane Birch forest and grasslands" ->
  "https://www.oneearth.org/ecoregions/scandinavian-montane-birch-forest-and-grasslands/"
  , "Scotia Sea Islands tundra" ->
  "https://www.oneearth.org/ecoregions/scotia-sea-islands-tundra/",
  "Sechura desert" -> "https://www.oneearth.org/ecoregions/sechura-desert/",
  "Selenge-Orkhon forest steppe" ->
  "https://www.oneearth.org/ecoregions/selenge-orkhon-forest-steppe/",
  "Seram rain forests" ->
  "https://www.oneearth.org/ecoregions/seram-rainforests/",
  "Serra do Mar coastal forests" ->
  "https://www.oneearth.org/ecoregions/serra-do-mar-coastal-forests/",
  "Sichuan Basin evergreen broadleaf forests" ->
  "https://www.oneearth.org/ecoregions/sichuan-basin-evergreen-broadleaf-forests/"
  , "Sierra de la Laguna dry forests" ->
  "https://www.oneearth.org/ecoregions/sierra-de-la-laguna-dry-forests/",
  "Sierra de la Laguna pine-oak forests" ->
  "https://www.oneearth.org/ecoregions/sierra-de-la-laguna-pine-oak-forests/",
  "Sierra de los Tuxtlas" ->
  "https://www.oneearth.org/ecoregions/sierra-de-los-tuxtlas/",
  "Sierra Madre de Chiapas moist forests" ->
  "https://www.oneearth.org/ecoregions/sierra-madre-de-chiapas-moist-forests/"
  , "Sierra Madre de Oaxaca pine-oak forests" ->
  "https://www.oneearth.org/ecoregions/sierra-madre-de-oaxaca-pine-oak-forests/"
  , "Sierra Madre del Sur pine-oak forests" ->
  "https://www.oneearth.org/ecoregions/sierra-madre-del-sur-pine-oak-forests/"
  , "Sierra Madre Occidental pine-oak forests" ->
  "https://www.oneearth.org/ecoregions/sierra-madre-occidental-pine-oak-forests/"
  , "Sierra Madre Oriental pine-oak forests" ->
  "https://www.oneearth.org/ecoregions/sierra-madre-oriental-pine-oak-forests/"
  , "Sierra Nevada forests" ->
  "https://www.oneearth.org/ecoregions/sierra-nevada-forests/",
  "Simpson desert" -> "https://www.oneearth.org/ecoregions/simpson-desert/",
  "Sinaloan dry forests" ->
  "https://www.oneearth.org/ecoregions/sinaloan-dry-forests/",
  "Sinú Valley dry forests" ->
  "https://www.oneearth.org/ecoregions/sinu-valley-dry-forests/",
  "Snake-Columbia shrub steppe" ->
  "https://www.oneearth.org/ecoregions/snake-columbia-shrub-steppe/",
  "Society Islands tropical moist forests" ->
  "https://www.oneearth.org/ecoregions/society-islands-tropical-moist-forests/"
  , "Socotra Island xeric shrublands" ->
  "https://www.oneearth.org/ecoregions/socotra-island-xeric-shrublands/",
  "Solimões-Japurá moist forests" ->
  "https://www.oneearth.org/ecoregions/solimoes-japura-moist-forests/",
  "Solomon Islands rain forests" ->
  "https://www.oneearth.org/ecoregions/solomon-islands-rainforests/",
  "Somali Acacia-Commiphora bushlands and thickets" ->
  "https://www.oneearth.org/ecoregions/somali-acacia-commiphora-bushlands-and-thickets/"
  , "Sonoran-Sinaloan subtropical dry forest" ->
  "https://www.oneearth.org/ecoregions/sonoran-sinaloan-subtropical-dry-forest/"
  , "Sonoran desert" -> "https://www.oneearth.org/ecoregions/sonoran-desert/",
  "South American Pacific mangroves" ->
  "https://www.oneearth.org/ecoregions/south-american-pacific-mangroves/",
  "South Antarctic Peninsula tundra" ->
  "https://www.oneearth.org/ecoregions/south-antarctic-peninsula-tundra/",
  "South Apennine mixed montane forests" ->
  "https://www.oneearth.org/ecoregions/south-apennine-mixed-montane-forests/",
  "South Central Rockies forests" ->
  "https://www.oneearth.org/ecoregions/south-central-rockies-forests/",
  "South China-Vietnam subtropical evergreen forests" ->
  "https://www.oneearth.org/ecoregions/south-china-vietnam-subtropical-evergreen-forests/"
  , "South China Sea Islands" ->
  "https://www.oneearth.org/ecoregions/south-china-sea-islands/",
  "South Deccan Plateau dry deciduous forests" ->
  "https://www.oneearth.org/ecoregions/south-deccan-plateau-dry-deciduous-forests/"
  , "South Iran Nubo-Sindian desert and semi-desert" ->
  "https://www.oneearth.org/ecoregions/south-iran-nubo-sindian-desert-and-semi-desert/"
  , "New Zealand South Island montane grasslands" ->
  "https://www.oneearth.org/ecoregions/new-zealand-south-island-montane-grasslands/"
  , "New Zealand South Island temperate forests" ->
  "https://www.oneearth.org/ecoregions/new-zealand-south-island-temperate-forests/"
  , "South Orkney Islands tundra" ->
  "https://www.oneearth.org/ecoregions/south-orkney-islands-tundra/",
  "South Sahara desert" ->
  "https://www.oneearth.org/ecoregions/south-sahara-desert/",
  "South Siberian forest steppe" ->
  "https://www.oneearth.org/ecoregions/south-siberian-forest-steppe/",
  "South Taiwan monsoon rain forests" ->
  "https://www.oneearth.org/ecoregions/south-taiwan-monsoon-rainforests/",
  "South Victoria Land tundra" ->
  "https://www.oneearth.org/ecoregions/south-victoria-land-tundra/",
  "South Western Ghats moist deciduous forests" ->
  "https://www.oneearth.org/ecoregions/south-western-ghats-moist-deciduous-forests/"
  , "South Western Ghats montane rain forests" ->
  "https://www.oneearth.org/ecoregions/south-western-ghats-montane-rainforests/"
  , "Southeast Australia temperate forests" ->
  "https://www.oneearth.org/ecoregions/southeast-australia-temperate-forests/"
  , "Southeast Australia temperate savanna" ->
  "https://www.oneearth.org/ecoregions/southeast-australia-temperate-savanna/"
  , "Southeast Tibet shrublands and meadows" ->
  "https://www.oneearth.org/ecoregions/southeast-tibet-shrublands-and-meadows/"
  , "Southeast US conifer savannas" ->
  "https://www.oneearth.org/ecoregions/southeast-us-conifer-savannas/",
  "Southeast Iberian shrubs and woodlands" ->
  "https://www.oneearth.org/ecoregions/southeastern-iberian-shrubs-and-woodlands/"
  , "Southeast Indochina dry evergreen forests" ->
  "https://www.oneearth.org/ecoregions/southeastern-indochina-dry-evergreen-forests/"
  , "Southeast Papuan rain forests" ->
  "https://www.oneearth.org/ecoregions/southeastern-papuan-rainforests/",
  "Southern Acacia-Commiphora bushlands and thickets" ->
  "https://www.oneearth.org/ecoregions/southern-acacia-commiphora-bushlands-and-thickets/"
  , "Southern Africa mangroves" ->
  "https://www.oneearth.org/ecoregions/southern-africa-mangroves/",
  "Southern Anatolian montane conifer and deciduous forests" ->
  "https://www.oneearth.org/ecoregions/southern-anatolian-montane-conifer-and-deciduous-forests/"
  , "Southern Andean steppe" ->
  "https://www.oneearth.org/ecoregions/southern-andean-steppe/",
  "Southern Andean Yungas" ->
  "https://www.oneearth.org/ecoregions/southern-andean-yungas/",
  "Southern Annamites montane rain forests" ->
  "https://www.oneearth.org/ecoregions/southern-annamites-montane-rainforests/"
  , "Southern Atlantic Brazilian mangroves" ->
  "https://www.oneearth.org/ecoregions/southern-atlantic-brazilian-mangroves/"
  , "Southern Cone Mesopotamian savanna" ->
  "https://www.oneearth.org/ecoregions/southern-cone-mesopotamian-savanna/",
  "Southern Congolian forest-savanna" ->
  "https://www.oneearth.org/ecoregions/southern-congolian-forest-savanna/",
  "Southern Great Lakes forests" ->
  "https://www.oneearth.org/ecoregions/southern-great-lakes-forests/",
  "Southern Hudson Bay taiga" ->
  "https://www.oneearth.org/ecoregions/southern-hudson-bay-taiga/",
  "Southern Indian Ocean Islands tundra" ->
  "https://www.oneearth.org/ecoregions/southern-indian-ocean-islands-tundra/",
  "Southern Korea evergreen forests" ->
  "https://www.oneearth.org/ecoregions/southern-korea-evergreen-forests/",
  "Southern Mesoamerican Pacific mangroves" ->
  "https://www.oneearth.org/ecoregions/southern-mesoamerican-pacific-mangroves/"
  , "Southern New Guinea freshwater swamp forests" ->
  "https://www.oneearth.org/ecoregions/southern-new-guinea-freshwater-swamp-forests/"
  , "Southern New Guinea lowland rain forests" ->
  "https://www.oneearth.org/ecoregions/southern-new-guinea-lowland-rainforests/"
  , "Southern Pacific dry forests" ->
  "https://www.oneearth.org/ecoregions/southern-pacific-dry-forests/",
  "Southern Rift Montane forest-grassland" ->
  "https://www.oneearth.org/ecoregions/southern-rift-montane-forest-grassland/"
  , "Southern Swahili coastal forests and woodlands" ->
  "https://www.oneearth.org/ecoregions/southern-swahili-coastal-forests-and-woodlands/"
  , "Southern Vietnam lowland dry forests" ->
  "https://www.oneearth.org/ecoregions/southern-vietnam-lowland-dry-forests/",
  "Southwest Amazon moist forests" ->
  "https://www.oneearth.org/ecoregions/southwest-amazon-moist-forests/",
  "Southwest Arabian Escarpment shrublands and woodlands" ->
  "https://www.oneearth.org/ecoregions/southwest-arabian-escarpment-shrublands-and-woodlands/"
  , "Southwest Arabian highland xeric scrub" ->
  "https://www.oneearth.org/ecoregions/southwest-arabian-highland-xeric-scrub/"
  , "Southwest Australia savanna" ->
  "https://www.oneearth.org/ecoregions/southwest-australia-savanna/",
  "Southwest Australia woodlands" ->
  "https://www.oneearth.org/ecoregions/southwest-australia-woodlands/",
  "Southwest Borneo freshwater swamp forests" ->
  "https://www.oneearth.org/ecoregions/southwest-borneo-freshwater-swamp-forests/"
  , "Southwest Iberian Mediterranean sclerophyllous and mixed forests" ->
  "https://www.oneearth.org/ecoregions/southwest-iberian-mediterranean-sclerophyllous-and-mixed-forests/"
  , "Sri Lanka dry-zone dry evergreen forests" ->
  "https://www.oneearth.org/ecoregions/sri-lanka-dry-zone-dry-evergreen-forests/"
  , "Sri Lanka lowland rain forests" ->
  "https://www.oneearth.org/ecoregions/sri-lanka-lowland-rainforests/",
  "Sri Lanka montane rain forests" ->
  "https://www.oneearth.org/ecoregions/sri-lanka-montane-rainforests/",
  "St. Peter and St. Paul Rocks" ->
  "https://www.oneearth.org/ecoregions/st-peter-and-st-paul-rocks/",
  "Succulent Karoo xeric shrublands" ->
  "https://www.oneearth.org/ecoregions/succulent-karoo-xeric-shrublands/",
  "Sudd flooded grasslands" ->
  "https://www.oneearth.org/ecoregions/sudd-flooded-grasslands/",
  "Suiphun-Khanka meadows and forest meadows" ->
  "https://www.oneearth.org/ecoregions/suiphun-khanka-meadows-and-forest-meadows/"
  , "Sulaiman Range alpine meadows" ->
  "https://www.oneearth.org/ecoregions/sulaiman-range-alpine-meadows/",
  "Sulawesi montane rain forests" ->
  "https://www.oneearth.org/ecoregions/sulawesi-montane-rainforests/",
  "Sulu Archipelago rain forests" ->
  "https://www.oneearth.org/ecoregions/sulu-archipelago-rainforests/",
  "Sumatran freshwater swamp forests" ->
  "https://www.oneearth.org/ecoregions/sumatran-freshwater-swamp-forests/",
  "Sumatran lowland rain forests" ->
  "https://www.oneearth.org/ecoregions/sumatran-lowland-rainforests/",
  "Sumatran montane rain forests" ->
  "https://www.oneearth.org/ecoregions/sumatran-montane-rainforests/",
  "Sumatran peat swamp forests" ->
  "https://www.oneearth.org/ecoregions/sumatran-peat-swamp-forests/",
  "Sumatran tropical pine forests" ->
  "https://www.oneearth.org/ecoregions/sumatran-tropical-pine-forests/",
  "Sumba deciduous forests" ->
  "https://www.oneearth.org/ecoregions/sumba-deciduous-forests/",
  "Sunda Shelf mangroves" ->
  "https://www.oneearth.org/ecoregions/sunda-shelf-mangroves/",
  "Sundaland heath forests" ->
  "https://www.oneearth.org/ecoregions/sundaland-heath-forests/",
  "Sundarbans freshwater swamp forests" ->
  "https://www.oneearth.org/ecoregions/sundarbans-freshwater-swamp-forests/",
  "Sundarbans mangroves" ->
  "https://www.oneearth.org/ecoregions/sundarbans-mangroves/",
  "Syrian xeric grasslands and shrublands" ->
  "https://www.oneearth.org/ecoregions/syrian-xeric-grasslands-and-shrublands/"
  , "Taiheiyo evergreen forests" ->
  "https://www.oneearth.org/ecoregions/taiheiyo-evergreen-forests/",
  "Taiheiyo montane deciduous forests" ->
  "https://www.oneearth.org/ecoregions/taiheiyo-montane-deciduous-forests/",
  "Taimyr-Central Siberian tundra" ->
  "https://www.oneearth.org/ecoregions/taimyr-central-siberian-tundra/",
  "Taiwan subtropical evergreen forests" ->
  "https://www.oneearth.org/ecoregions/taiwan-subtropical-evergreen-forests/",
  "Taklimakan desert" ->
  "https://www.oneearth.org/ecoregions/taklimakan-desert/",
  "Talamancan montane forests" ->
  "https://www.oneearth.org/ecoregions/talamancan-montane-forests/",
  "Tamaulipan matorral" ->
  "https://www.oneearth.org/ecoregions/tamaulipan-matorral/",
  "Tamaulipan mezquital" ->
  "https://www.oneearth.org/ecoregions/tamaulipan-mezquital/",
  "Tapajós-Xingu moist forests" ->
  "https://www.oneearth.org/ecoregions/tapajos-xingu-moist-forests/",
  "Tarim Basin deciduous forests and steppe" ->
  "https://www.oneearth.org/ecoregions/tarim-basin-deciduous-forests-and-steppe/"
  , "Tasmanian Central Highland forests" ->
  "https://www.oneearth.org/ecoregions/tasmanian-central-highland-forests/",
  "Tasmanian temperate forests" ->
  "https://www.oneearth.org/ecoregions/tasmanian-temperate-forests/",
  "Tasmanian temperate rain forests" ->
  "https://www.oneearth.org/ecoregions/tasmanian-temperate-rainforests/",
  "Tehuacán Valley matorral" ->
  "https://www.oneearth.org/ecoregions/tehuacan-valley-matorral/",
  "Tenasserim-South Thailand semi-evergreen rain forests" ->
  "https://www.oneearth.org/ecoregions/tenasserim-south-thailand-semi-evergreen-rainforests/"
  , "Terai-Duar savanna and grasslands" ->
  "https://www.oneearth.org/ecoregions/terai-duar-savanna-and-grasslands/",
  "Texas blackland prairies" ->
  "https://www.oneearth.org/ecoregions/texas-blackland-prairies/",
  "Thar desert" -> "https://www.oneearth.org/ecoregions/thar-desert/",
  "Tian Shan foothill arid steppe" ->
  "https://www.oneearth.org/ecoregions/tian-shan-foothill-arid-steppe/",
  "Tian Shan montane conifer forests" ->
  "https://www.oneearth.org/ecoregions/tian-shan-montane-conifer-forests/",
  "Tian Shan montane steppe and meadows" ->
  "https://www.oneearth.org/ecoregions/tian-shan-montane-steppe-and-meadows/",
  "Tibesti-Jebel Uweinat montane xeric woodlands" ->
  "https://www.oneearth.org/ecoregions/tibesti-jebel-uweinat-montane-xeric-woodlands/"
  , "Tibetan Plateau alpine shrublands and meadows" ->
  "https://www.oneearth.org/ecoregions/tibetan-plateau-alpine-shrublands-and-meadows/"
  , "Tigris-Euphrates alluvial salt marsh" ->
  "https://www.oneearth.org/ecoregions/tigris-euphrates-alluvial-salt-marsh/",
  "Timor and Wetar deciduous forests" ->
  "https://www.oneearth.org/ecoregions/timor-and-wetar-deciduous-forests/",
  "Tirari-Sturt stony desert" ->
  "https://www.oneearth.org/ecoregions/tirari-stuart-stony-desert/",
  "Tongan tropical moist forests" ->
  "https://www.oneearth.org/ecoregions/tongan-tropical-moist-forests/",
  "Tonle Sap-Mekong peat swamp forests" ->
  "https://www.oneearth.org/ecoregions/tonle-sap-mekong-peat-swamp-forests/",
  "Tonle Sap freshwater swamp forests" ->
  "https://www.oneearth.org/ecoregions/tonle-sap-freshwater-swamp-forests/",
  "Torngat Mountain tundra" ->
  "https://www.oneearth.org/ecoregions/torngat-mountain-tundra/",
  "Trans-Baikal Bald Mountain tundra" ->
  "https://www.oneearth.org/ecoregions/trans-baikal-bald-mountain-tundra/",
  "Trans-Baikal conifer forests" ->
  "https://www.oneearth.org/ecoregions/trans-baikal-conifer-forests/",
  "Trans-Mexican Volcanic Belt pine-oak forests" ->
  "https://www.oneearth.org/ecoregions/trans-mexican-volcanic-belt-pine-oak-forests/"
  , "Trans Fly savanna and grasslands" ->
  "https://www.oneearth.org/ecoregions/trans-fly-savanna-and-grasslands/",
  "Transantarctic Mountains tundra" ->
  "https://www.oneearth.org/ecoregions/transantarctic-mountains-tundra/",
  "Trinidad and Tobago moist forest" ->
  "https://www.oneearth.org/ecoregions/trinidad-and-tobago-moist-forest/",
  "Tristan Da Cunha-Gough Islands shrub and grasslands" ->
  "https://www.oneearth.org/ecoregions/tristan-da-cunha-gough-islands-shrub-and-grasslands/"
  , "Trobriand Islands rain forests" ->
  "https://www.oneearth.org/ecoregions/trobriand-islands-rainforests/",
  "Tuamotu tropical moist forests" ->
  "https://www.oneearth.org/ecoregions/tuamotu-tropical-moist-forests/",
  "Tubuai tropical moist forests" ->
  "https://www.oneearth.org/ecoregions/tubuai-tropical-moist-forests/",
  "Tumbes-Piura dry forests" ->
  "https://www.oneearth.org/ecoregions/tumbes-piura-dry-forests/",
  "Tyrrhenian-Adriatic sclerophyllous and mixed forests" ->
  "https://www.oneearth.org/ecoregions/tyrrhenian-adriatic-sclerophyllous-and-mixed-forests/"
  , "Uatumã-Trombetas moist forests" ->
  "https://www.oneearth.org/ecoregions/uatuma-trombetas-moist-forests/",
  "Ucayali moist forests" ->
  "https://www.oneearth.org/ecoregions/ucayali-moist-forests/",
  "Upper Gangetic Plains moist deciduous forests" ->
  "https://www.oneearth.org/ecoregions/upper-gangetic-plains-moist-deciduous-forests/"
  , "Upper Midwest US forest-savanna transition" ->
  "https://www.oneearth.org/ecoregions/upper-midwest-us-forest-savanna-transition/"
  , "Urals montane forest and taiga" ->
  "https://www.oneearth.org/ecoregions/urals-montane-forest-and-taiga/",
  "Uruguayan savanna" ->
  "https://www.oneearth.org/ecoregions/uruguayan-savanna/",
  "Ussuri broadleaf and mixed forests" ->
  "https://www.oneearth.org/ecoregions/ussuri-broadleaf-and-mixed-forests/",
  "Valdivian temperate forests" ->
  "https://www.oneearth.org/ecoregions/valdivian-temperate-forests/",
  "Vanuatu rain forests" ->
  "https://www.oneearth.org/ecoregions/vanuatu-rainforests/",
  "Venezuelan Andes montane forests" ->
  "https://www.oneearth.org/ecoregions/venezuelan-andes-montane-forests/",
  "Veracruz dry forests" ->
  "https://www.oneearth.org/ecoregions/veracruz-dry-forests/",
  "Veracruz moist forests" ->
  "https://www.oneearth.org/ecoregions/veracruz-moist-forests/",
  "Veracruz montane forests" ->
  "https://www.oneearth.org/ecoregions/veracruz-montane-forests/",
  "Victoria Plains tropical savanna" ->
  "https://www.oneearth.org/ecoregions/victoria-plains-tropical-savanna/",
  "Vogelkop-Aru lowland rain forests" ->
  "https://www.oneearth.org/ecoregions/vogelkop-aru-lowland-rainforests/",
  "Vogelkop montane rain forests" ->
  "https://www.oneearth.org/ecoregions/vogelkop-montane-rainforests/",
  "Wasatch and Uinta montane forests" ->
  "https://www.oneearth.org/ecoregions/wasatch-and-uinta-montane-forests/",
  "Watson Highlands taiga" ->
  "https://www.oneearth.org/ecoregions/watson-highlands-taiga/",
  "West Sahara desert" ->
  "https://www.oneearth.org/ecoregions/west-sahara-desert/",
  "West Saharan montane xeric woodlands" ->
  "https://www.oneearth.org/ecoregions/west-saharan-montane-xeric-woodlands/",
  "West Siberian taiga" ->
  "https://www.oneearth.org/ecoregions/west-siberian-taiga/",
  "West Sudanian savanna" ->
  "https://www.oneearth.org/ecoregions/west-sudanian-savanna/",
  "Western Australian Mulga shrublands" ->
  "https://www.oneearth.org/ecoregions/western-australian-mulga-shrublands/",
  "Western Congolian swamp forests" ->
  "https://www.oneearth.org/ecoregions/western-congolian-swamp-forests/",
  "Western Ecuador moist forests" ->
  "https://www.oneearth.org/ecoregions/western-ecuador-moist-forests/",
  "Western European broadleaf forests" ->
  "https://www.oneearth.org/ecoregions/western-european-broadleaf-forests/",
  "Western Great Lakes forests" ->
  "https://www.oneearth.org/ecoregions/western-great-lakes-forests/",
  "Western Guinean lowland forests" ->
  "https://www.oneearth.org/ecoregions/western-guinean-lowland-forests/",
  "Western Gulf coastal grasslands" ->
  "https://www.oneearth.org/ecoregions/western-gulf-coastal-grasslands/",
  "Western Himalayan alpine shrub and meadows" ->
  "https://www.oneearth.org/ecoregions/western-himalayan-alpine-shrub-and-meadows/"
  , "Western Himalayan broadleaf forests" ->
  "https://www.oneearth.org/ecoregions/western-himalayan-broadleaf-forests/",
  "Western Himalayan subalpine conifer forests" ->
  "https://www.oneearth.org/ecoregions/western-himalayan-subalpine-conifer-forests/"
  , "Western Java montane rain forests" ->
  "https://www.oneearth.org/ecoregions/western-java-montane-rainforests/",
  "Western Java rain forests" ->
  "https://www.oneearth.org/ecoregions/western-java-rainforests/",
  "Western Polynesian tropical moist forests" ->
  "https://www.oneearth.org/ecoregions/western-polynesian-tropical-moist-forests/"
  , "Western shortgrass prairie" ->
  "https://www.oneearth.org/ecoregions/western-shortgrass-prairie/",
  "Western Siberian hemiboreal forests" ->
  "https://www.oneearth.org/ecoregions/western-siberian-hemiboreal-forests/",
  "Westland temperate forests" ->
  "https://www.oneearth.org/ecoregions/westland-temperate-forests/",
  "Willamette Valley oak savanna" ->
  "https://www.oneearth.org/ecoregions/willamette-valley-oak-savanna/",
  "Windward Islands moist forests" ->
  "https://www.oneearth.org/ecoregions/windward-islands-moist-forests/",
  "Wrangel Island Arctic desert" ->
  "https://www.oneearth.org/ecoregions/wrangel-island-arctic-desert/",
  "Wyoming Basin shrub steppe" ->
  "https://www.oneearth.org/ecoregions/wyoming-basin-shrub-steppe/",
  "Xingu-Tocantins-Araguaia moist forests" ->
  "https://www.oneearth.org/ecoregions/xingu-tocantins-araguaia-moist-forests/"
  , "Yamal-Gydan tundra" ->
  "https://www.oneearth.org/ecoregions/yamal-gydan-tundra/",
  "Yap tropical dry forests" ->
  "https://www.oneearth.org/ecoregions/yap-tropical-dry-forests/",
  "Yapen rain forests" ->
  "https://www.oneearth.org/ecoregions/yapen-rainforests/",
  "Yarlung Zanbo arid steppe" ->
  "https://www.oneearth.org/ecoregions/yarlung-zanbo-arid-steppe/",
  "Yellow Sea saline meadow" ->
  "https://www.oneearth.org/ecoregions/yellow-sea-saline-meadow/",
  "Yucatán dry forests" ->
  "https://www.oneearth.org/ecoregions/yucatan-dry-forests/",
  "Yucatán moist forests" ->
  "https://www.oneearth.org/ecoregions/yucatan-moist-forests/",
  "Yunnan Plateau subtropical evergreen forests" ->
  "https://www.oneearth.org/ecoregions/yunnan-plateau-subtropical-evergreen-forests/"
  , "Zagros Mountains forest steppe" ->
  "https://www.oneearth.org/ecoregions/zagros-mountains-forest-steppe/",
  "Zambezian-Limpopo mixed woodlands" ->
  "https://www.oneearth.org/ecoregions/zambezian-limpopo-mixed-woodlands/",
  "Zambezian Baikiaea woodlands" ->
  "https://www.oneearth.org/ecoregions/zambezian-baikiaea-woodlands/",
  "Zambezian coastal flooded savanna" ->
  "https://www.oneearth.org/ecoregions/zambezian-coastal-flooded-savanna/",
  "Dry miombo woodlands" ->
  "https://www.oneearth.org/ecoregions/dry-miombo-woodlands/",
  "Zambezian evergreen dry forests" ->
  "https://www.oneearth.org/ecoregions/zambezian-evergreen-dry-forests/",
  "Zambezian flooded grasslands" ->
  "https://www.oneearth.org/ecoregions/zambezian-flooded-grasslands/",
  "Zambezian mopane woodlands" ->
  "https://www.oneearth.org/ecoregions/zambezian-mopane-woodlands/",
  "Brazilian Atlantic dry forests" ->
  "https://www.oneearth.org/ecoregions/brazilian-atlantic-dry-forests/",
  "Northern Cordillera forests" ->
  "https://www.oneearth.org/ecoregions/northern-cordillera-forests/",
  "St. Helena scrub and woodlands" ->
  "https://www.oneearth.org/ecoregions/st-helena-scrub-and-woodlands/",
  "Victoria Basin forest-savanna" ->
  "https://www.oneearth.org/ecoregions/victoria-basin-forest-savanna/",
  "Western Congolian forest-savanna" ->
  "https://www.oneearth.org/ecoregions/western-congolian-forest-savanna/",
  "East African montane moorlands" ->
  "https://www.oneearth.org/ecoregions/east-african-montane-moorlands/",
  "Queen Charlotte Islands conifer forests" ->
  "https://www.oneearth.org/ecoregions/haida-gwaii-conifer-forests/",
  "Northern Pacific Alaskan coastal forests" ->
  "https://www.oneearth.org/ecoregions/northern-pacific-alaskan-coastal-forests/"
  , "Northwest Territories taiga" ->
  "https://www.oneearth.org/ecoregions/northwest-territories-taiga/",
  "Southwest Arabian coastal xeric shrublands" ->
  "https://www.oneearth.org/ecoregions/southwest-arabian-coastal-xeric-shrublands/"
  , "Arabian-Persian Gulf coastal plain desert" ->
  "https://www.oneearth.org/ecoregions/arabian-persian-gulf-coastal-plain-desert/"
  , "South Arabian plains and plateau desert" ->
  "https://www.oneearth.org/ecoregions/south-arabian-plains-and-plateau-desert/"
  , "Arabian desert" -> "https://www.oneearth.org/ecoregions/arabian-desert/",
  "Bahamian pineyards" ->
  "https://www.oneearth.org/ecoregions/bahamian-pineyards/",
  "Ile Europa and Bassas da India xeric scrub" ->
  "https://www.oneearth.org/ecoregions/ile-europa-and-bassas-da-india-xeric-scrub/"
  , "Kamchatka tundra" ->
  "https://www.oneearth.org/ecoregions/kamchatka-tundra/",
  "Tocantins/Pindare moist forests" ->
  "https://www.oneearth.org/ecoregions/tocantins-pindare-moist-forests/",
  "Kalaallit Nunaat Arctic steppe" ->
  "https://www.oneearth.org/ecoregions/kalaallit-nunaat-arctic-steppe/",
  "North Cascades conifer forests" ->
  "https://www.oneearth.org/ecoregions/north-cascades-conifer-forests/",
  "Northern Rockies conifer forests" ->
  "https://www.oneearth.org/ecoregions/northern-rockies-conifer-forests/",
  "Trindade-Martin Vaz Islands tropical forests" ->
  "https://www.oneearth.org/ecoregions/trindade-martin-vaz-islands-tropical-forests/"
  , "Southwest Arabian montane woodlands and grasslands" ->
  "https://www.oneearth.org/ecoregions/southwest-arabian-montane-woodlands-and-grasslands/"
  , "South Arabian fog woodlands, shrublands, and dune" ->
  "https://www.oneearth.org/ecoregions/south-arabian-fog-woodlands-shrublands-and-dune/"
  , "Trinidad and Tobago dry forest" ->
  "https://www.oneearth.org/ecoregions/trinidad-and-tobago-dry-forests/",
  "Lesser Antillean dry forests" ->
  "https://www.oneearth.org/ecoregions/lesser-antillean-dry-forests/",
  "North Atlantic moist mixed forests" ->
  "https://www.oneearth.org/ecoregions/north-atlantic-moist-mixed-forests/",
  "Dronning Maud Land tundra" ->
  "https://www.oneearth.org/ecoregions/dronning-maud-land-tundra/",
  "Marie Byrd Land tundra" ->
  "https://www.oneearth.org/ecoregions/marie-byrd-land-tundra/",
  "Sulawesi lowland rain forests" ->
  "https://www.oneearth.org/ecoregions/sulawesi-lowland-rainforests/",
  "East African montane forests" ->
  "https://www.oneearth.org/ecoregions/east-african-montane-forests/",
  "Eastern Arc forests" ->
  "https://www.oneearth.org/ecoregions/eastern-arc-forests/",
  "Borneo montane rain forests" ->
  "https://www.oneearth.org/ecoregions/borneo-montane-rainforests/",
  "Kinabalu montane alpine meadows" ->
  "https://www.oneearth.org/ecoregions/kinabalu-montane-alpine-meadows/"|>(*/iconize*);
```
:::

Wrangle the data to produce a nice tabular dataset: {codetext}

:::cell
```wolfram
ecoregionsTab = Tabular[Join[
      (*LabeledData columns:*)
      ## & @@ KeyValueMap[Dataset[Map[Association, Thread[#1 -> #2]]] &,
        Association[ecoregionsShapefileData["LabeledData"]]],
      (*Geometry column:*)
      Dataset[Map[<|"Geometry" -> #|> &, ecoregionsShapefileData["Geometry"]]],
      2]] //
    (*Clean up the data and create new columns:*)
    TransformColumns[#, {
        (*Interpret color data:*)
        "COLOR" -> (RGBColor[#"COLOR"] &),
        "COLOR_BIO" -> (RGBColor[#"COLOR_BIO"] &),
        "COLOR_NNH" -> (RGBColor[#"COLOR_NNH"] &),
        (*Ecoregion OneEarth page column:*)
        "OneEarthPage" -> Function[If[KeyMemberQ[ecoregionPages, #"ECO_NAME"],
            ecoregionPages[#"ECO_NAME"], Missing["Not available"]]],
        (*GeoBounds regions column:*)
        "GeoBoundsRegion" -> Function[GeoBoundsRegion[GeoBounds[#Geometry]]]}] & //
    (*Update column names:*)
    RenameColumns[#, {"ObjectID", "EcoregionName", "BiomeNumber", "BiomeName",
        "Realm", "EcoBiome", "ProtectionStatusID", "EcoregionID", "ShapeLength",
        "ShapeArea", "ProtectionStatus", "EcoregionColor", "BiomeColor",
        "ProtectionStatusColor", "License"}] &;
```
:::

To avoid having to recompute this, I’ll save it to a parquet file and reload the data:

Define the save path: {codetext}

:::cell init
```wolfram
ecoregionsTabPath = FileNameJoin[
  {NotebookDirectory[], "2017 Ecoregions", "ecoregions2017.parquet"}];
```
:::

Save the dataset: {codetext}

:::cell
```wolfram
Export[ecoregionsTabPath, ecoregionsTab];
```
:::

Load the data from the file, casting ID columns as machine integers: {codetext}

:::cell init
```wolfram
ecoregionsTab = CastColumns[Import[ecoregionsTabPath],
  {"ObjectID" -> "MachineInteger", "BiomeNumber" -> "MachineInteger",
    "ProtectionStatusID" -> "MachineInteger", "EcoregionID" -> "MachineInteger"}]
```

![Output](https://phileasdg.github.io/media/posts/terrestrial-ecoregions-of-the-world-computational-insights-into-global-biodiversity/ecoregionsTab.png =1788x595)
:::

Inspect the structure of the dataset: {codetext}

:::cell
```wolfram
Rasterize[TabularStructure[ecoregionsTab]]
```

<table>
<thead>
<tr>
<th>ColumnKey</th>
<th>ColumnType</th>
<th>NonMissingCount</th>
<th>MissingCount</th>
<th>ByteCount</th>
</tr>
</thead>
<tbody><tr>
<td>ObjectID</td>
<td>Integer64</td>
<td>847</td>
<td>0</td>
<td>7016</td>
</tr>
<tr>
<td>EcoregionName</td>
<td>String</td>
<td>847</td>
<td>0</td>
<td>32271</td>
</tr>
<tr>
<td>BiomeNumber</td>
<td>Integer64</td>
<td>847</td>
<td>0</td>
<td>7016</td>
</tr>
<tr>
<td>BiomeName</td>
<td>String</td>
<td>847</td>
<td>0</td>
<td>37478</td>
</tr>
<tr>
<td>Realm</td>
<td>String</td>
<td>847</td>
<td>0</td>
<td>15195</td>
</tr>
<tr>
<td>EcoBiome</td>
<td>String</td>
<td>847</td>
<td>0</td>
<td>10411</td>
</tr>
<tr>
<td>ProtectionStatusID</td>
<td>Integer64</td>
<td>847</td>
<td>0</td>
<td>7016</td>
</tr>
<tr>
<td>EcoregionID</td>
<td>Integer64</td>
<td>847</td>
<td>0</td>
<td>7016</td>
</tr>
<tr>
<td>ShapeLength</td>
<td>Real64</td>
<td>847</td>
<td>0</td>
<td>7008</td>
</tr>
<tr>
<td>ShapeArea</td>
<td>Real64</td>
<td>847</td>
<td>0</td>
<td>7008</td>
</tr>
<tr>
<td>ProtectionStatus</td>
<td>String</td>
<td>847</td>
<td>0</td>
<td>26600</td>
</tr>
<tr>
<td>EcoregionColor</td>
<td>InertExpression</td>
<td>847</td>
<td>0</td>
<td>102016</td>
</tr>
<tr>
<td>BiomeColor</td>
<td>InertExpression</td>
<td>847</td>
<td>0</td>
<td>102016</td>
</tr>
<tr>
<td>ProtectionStatusColor</td>
<td>InertExpression</td>
<td>847</td>
<td>0</td>
<td>102016</td>
</tr>
<tr>
<td>License</td>
<td>String</td>
<td>847</td>
<td>0</td>
<td>14647</td>
</tr>
<tr>
<td>Geometry</td>
<td>InertExpression</td>
<td>847</td>
<td>0</td>
<td>1471945560</td>
</tr>
<tr>
<td>OneEarthPage</td>
<td>String</td>
<td>844</td>
<td>3</td>
<td>63549</td>
</tr>
<tr>
<td>GeoBoundsRegion</td>
<td>InertExpression</td>
<td>847</td>
<td>0</td>
<td>244312</td>
</tr>
</tbody></table>
:::
## Exploration

### Visualizing Terrestrial Ecoregions

<h4 id="producing-ecoregion-maps">Producing ecoregion maps</h4>

For a start, let’s suppose we’d like to plot the footprint of a specific ecoregion. Here’s one approach:

Extract and plot ecoregion geometry selected from a row in which the “EcoregionName” column matches a provided name: {codetext}

:::cell
```wolfram
ecoregionsTab // Select[#,
  Function[#"EcoregionName" == "Irrawaddy moist deciduous forests"]] & // First[
  Normal[Dataset[#][All, "Geometry"]]] & // GeoGraphics // Rasterize
```

![Output](https://phileasdg.github.io/media/posts/terrestrial-ecoregions-of-the-world-computational-insights-into-global-biodiversity/0cg3z0mxchqmk.png =300x)
:::

In case you’re unfamiliar with the notation, “//” (called [PostFix](https://reference.wolfram.com/language/ref/Postfix)) can be read as “and then”, and is one of the ways one can chain together function calls in Wolfram Language. For new WL users coming from scientific backgrounds, this is quite similar to pipes in Python and R.

We may also like to plot several ecoregion footprints. This time, let’s assume we’re matching to a list of ecoregion IDs.

Extract and plot ecoregion geometry from rows where the “EcoregionID” column matches one of the IDs in the provided list: {codetext}

:::cell
```wolfram
ecoregionsTab // Select[#, Function[MemberQ[{649, 695, 812, 815}, #"EcoregionID"]]] & //
  Normal[Dataset[#][All,
      (*Extract geometry and ecoregion colors, and add tooltips to the footprints:*) {
      #EcoregionColor, Tooltip[#Geometry, #EcoregionName]} &]] & // Legended[
    (*Plot the map:*) GeoGraphics[{GeoStyling[Opacity[.6]], #}],
    (*Construct the legend:*) SwatchLegend[
    ## & @@ {#1, #2[[All, 2]]} & @@ Transpose[#]]] & // Rasterize
```

![Output](https://phileasdg.github.io/media/posts/terrestrial-ecoregions-of-the-world-computational-insights-into-global-biodiversity/08u4lj1xmvw3p.png =520x)
:::

Note that in order to share this article online, I’ve had to rasterize these plots, which disables the tooltips. To enable the tooltips in this notebook, download the notebook from the original post and delete calls to [Rasterize](https://reference.wolfram.com/language/ref/Rasterize).

To make a world map of terrestrial ecoregions, we simply include all ecoregions in the plot.

Make a world Ecoregions map: {codetext}

:::cell
```wolfram
Rasterize[GeoGraphics[{GeoStyling[Opacity[1]],
      Values[Normal[
          Dataset[ConstructColumns[ecoregionsTab, {"EcoregionColor", "Geometry"}]]]]},
    GeoProjection -> "Mercator", GeoBackground -> White], ImageSize -> Full]
```

![Output](https://phileasdg.github.io/media/posts/terrestrial-ecoregions-of-the-world-computational-insights-into-global-biodiversity/0h58k9z8lkdxs.png =520x)
:::

<h4 id="grouping-and-plotting-ecoregions-programmatically">Grouping and plotting ecoregions programmatically</h4>

You’re likely to want to select many ecoregions at a time according to logical or mathematical criteria. Here are a few examples to get you started:

Find and plot the 3 largest ecoregions: {codetext}

:::cell
```wolfram
Take[ReverseSortBy[ecoregionsTab, #"ShapeArea" &], {2, 4}] // ConstructColumns[#,
  {"EcoregionName", "Geometry"}] & // MapApply[
  GeoGraphics[#2, PlotLabel -> #1, GeoBackground -> "Plain"] &,
  FromTabular[#, "Matrix"]] &
```

![Output](https://phileasdg.github.io/media/posts/terrestrial-ecoregions-of-the-world-computational-insights-into-global-biodiversity/0jqvkdooppmyi.png =1137x288)
:::

Find and plot all ecoregions within a particular biome: {codetext}

:::cell
```wolfram
Select[ecoregionsTab, Function[#BiomeName == "Deserts & Xeric Shrublands"]] //
  Normal[Dataset[#][All,
      (*Extract geometry and ecoregion colors, and add tooltips to the footprints:*) {
      #EcoregionColor, Tooltip[#Geometry, #EcoregionName]} &]] & // GeoGraphics[
  {GeoStyling[Opacity[.6]], #}, ImageSize -> Large, GeoBackground -> "Plain"] & //
  Rasterize
```

![Output](https://phileasdg.github.io/media/posts/terrestrial-ecoregions-of-the-world-computational-insights-into-global-biodiversity/0jw1vmd4pjcrj.png =560x)
:::

Find and plot all ecoregions within a particular realm: {codetext}

:::cell
```wolfram
Select[ecoregionsTab, Function[#Realm == "Indomalayan"]] // Normal[Dataset[#][All,
      (*Extract geometry and ecoregion colors, and add tooltips to the footprints:*) {
      #EcoregionColor, Tooltip[#Geometry, #EcoregionName]} &]] & // GeoGraphics[
  {GeoStyling[Opacity[.6]], #}, ImageSize -> Large, GeoBackground -> "Plain"] & //
  Rasterize
```

![Output](https://phileasdg.github.io/media/posts/terrestrial-ecoregions-of-the-world-computational-insights-into-global-biodiversity/19q26rrj2pve0.png =560x)
:::

Find and plot all ecoregions whose names contain the word “forest”: {codetext}

:::cell
```wolfram
Select[ecoregionsTab,
  Function[StringContainsQ[ToLowerCase[#EcoregionName], "forest"]]] // Normal[
  Dataset[#][All,
      (*Extract geometry and ecoregion colors, and add tooltips to the footprints:*) {
      #EcoregionColor, Tooltip[#Geometry, #EcoregionName]} &]] & // GeoGraphics[
  {GeoStyling[Opacity[.6]], #}, ImageSize -> Large, GeoCenter -> {0, 0},
  GeoBackground -> "Plain"] & // Rasterize
```

![Output](https://phileasdg.github.io/media/posts/terrestrial-ecoregions-of-the-world-computational-insights-into-global-biodiversity/1jt8yiqx0ov1y.png =560x)
:::

Plot protection status of neotropic tropical and subtropical moist broadleaf forests: {codetext}

:::cell
```wolfram
Legended[GeoGraphics[{GeoStyling[Opacity[.6]],
      Normal[Values[Dataset[ConstructColumns[Select[ecoregionsTab,
                Function[#"Realm" === "Neotropic" && #"BiomeName" ===
                    "Tropical & Subtropical Moist Broadleaf Forests"]],
              {"ProtectionStatusColor", "Geometry"}]]]]}, GeoBackground -> "Plain"],
  SwatchLegend[{RGBColor[0.1450980392156863, 0.45098039215686275, 0.2235294117647059], RGBColor[0.4823529411764706, 0.7568627450980392, 0.2549019607843137], RGBColor[0.9333333333333333, 0.11764705882352941, 0.13725490196078433], RGBColor[0.9764705882352941, 0.6627450980392157, 0.10588235294117647], RGBColor[0.8862745098039215, 0.8862745098039215, 0.8784313725490196]},
    {"Half Protected", "Nature Could Reach Half Protected", "Nature Imperiled",
      "Nature Could Recover", "N/A"}]] // Rasterize
```

![Output](https://phileasdg.github.io/media/posts/terrestrial-ecoregions-of-the-world-computational-insights-into-global-biodiversity/0jl3eszfxz97s.png =600x)
:::

<h4 id="bonus-ecoregion2017-geoservers">*Bonus: Ecoregion2017 GeoServers*</h4>

For larger maps, assuming you’d like to include every ecoregion in your map’s geographic range, you may elect to connect to one of the Ecoregions2017 GeoServer services for your plotting. This is generally faster.

Construct a dataset of Ecoregions2017 GeoServers: {codetext}

:::cell
```wolfram
ecoGeoServers = AssociationThread[
  {"Ecoregions2017", "MajorBiomes", "EcoregionProtectionStatus"}, (*iconize:List*){{"https://storage.googleapis.com/teow2016/Ecoregions2017ee/`1`/`2`/`3`.png",
    "Projection" -> "Mercator"},
  {"https://storage.googleapis.com/teow2016/Ecoregions2017ee_Biome/`1`/`2`/`3`.png",
    "Projection" -> "Mercator"},
  {"https://storage.googleapis.com/teow2016/Ecoregions2017ee_NNH/`1`/`2`/`3`.png",
    "Projection" -> "Mercator"}}(*/iconize*)];
Dataset[ecoGeoServers]
```
:::

Create world maps for each GeoServer: {codetext}

:::cell
```wolfram
Dataset[GeoGraphics["World", GeoServer -> #, GeoZoomLevel -> 1] & /@ ecoGeoServers]
```

![Output](https://phileasdg.github.io/media/posts/terrestrial-ecoregions-of-the-world-computational-insights-into-global-biodiversity/geoserver-maps.png =480x)
:::

Define the Legends for each map type: {codetext}

:::cell
```wolfram
ecoGeoServerLegends = Dataset[(*iconize:Association*)<|"Ecoregions2017" -> SwatchLegend[{RGBColor[0.38823529411764707`, 0.8117647058823529, 0.6705882352941176], RGBColor[0.4392156862745098, 0.6588235294117647, 0.], RGBColor[1., 0.4980392156862745, 0.48627450980392156`], RGBColor[0.9803921568627451, 0.4666666666666667, 0.30196078431372547`], RGBColor[0.2980392156862745, 0.5098039215686274, 0.7137254901960784], RGBColor[0.792156862745098, 0.4, 0.20392156862745098`], RGBColor[0.9882352941176471, 0.6509803921568628, 0.45098039215686275`], RGBColor[0.9882352941176471, 0.9254901960784314, 0.20784313725490197`],
    RGBColor[0.9764705882352941, 0.6705882352941176, 0.34509803921568627`], RGBColor[0.3803921568627451, 0.8235294117647058, 0.9490196078431372], RGBColor[0.8862745098039215, 0.7803921568627451, 0.9803921568627451], RGBColor[1., 0.4980392156862745, 0.49411764705882355`], RGBColor[0.36470588235294116`, 0.6784313725490196, 0.2980392156862745], RGBColor[0.18823529411764706`, 0.2901960784313726, 0.], RGBColor[0.9803921568627451, 0.39215686274509803`, 0.4980392156862745], RGBColor[0.30196078431372547`, 0.6509803921568628, 0.6352941176470588], RGBColor[0.7843137254901961, 0.9215686274509803, 0.6941176470588235], RGBColor[0., 0.48627450980392156`, 0.2], RGBColor[0.7215686274509804, 0.5098039215686274, 0.23529411764705882`], RGBColor[0.7215686274509804, 0.8588235294117647, 0.2627450980392157], RGBColor[0.8509803921568627, 0.9882352941176471, 0.49411764705882355`], RGBColor[0.14901960784313725`, 0.4549019607843137, 0.], RGBColor[0.9019607843137255, 0., 0.6666666666666666], RGBColor[0.7019607843137254, 0.984313725490196, 0.20784313725490197`], RGBColor[0.40784313725490196`, 0.7450980392156863, 0.8509803921568627], RGBColor[0.6588235294117647, 0., 0.],
    RGBColor[0.14901960784313725`, 0.4549019607843137, 0.], RGBColor[0.7098039215686275, 0.4549019607843137, 0.32941176470588235`], RGBColor[0.6901960784313725, 0.5725490196078431, 0.], RGBColor[0.9882352941176471, 0.5372549019607843, 0.2235294117647059], RGBColor[0.7803921568627451, 0.6705882352941176, 0.00392156862745098], RGBColor[0.4196078431372549, 0.7019607843137254, 0.9529411764705882], RGBColor[0., 0.45098039215686275`, 0.2980392156862745], RGBColor[0.32941176470588235`, 0.9803921568627451, 0.25882352941176473`], RGBColor[0.3058823529411765, 0.6784313725490196, 0.21568627450980393`], RGBColor[0.611764705882353, 0.9372549019607843, 0.4745098039215686], RGBColor[0.6705882352941176, 0.8784313725490196, 0.2196078431372549], RGBColor[1., 0.6666666666666666, 0.00392156862745098], RGBColor[0.4392156862745098, 0.6588235294117647, 0.], RGBColor[0.6980392156862745, 0.596078431372549, 0.2549019607843137], RGBColor[0.47058823529411764`, 0.9529411764705882, 0.9450980392156862], RGBColor[0.3333333333333333, 0.5490196078431373, 0.7215686274509804], RGBColor[0.30196078431372547`, 0.6, 0.7019607843137254], RGBColor[0.30196078431372547`, 0.8784313725490196, 0.2901960784313726],
    RGBColor[0.9882352941176471, 0.8274509803921568, 0.3411764705882353], RGBColor[0.984313725490196, 0.6588235294117647, 0.49411764705882355`], RGBColor[0.9450980392156862, 0.5254901960784314, 0.3137254901960784], RGBColor[0.4235294117647059, 0.5803921568627451, 0.], RGBColor[0.7058823529411765, 0.23921568627450981`, 0.2549019607843137], RGBColor[0.011764705882352941`, 0.3411764705882353, 0.00392156862745098], RGBColor[0.4235294117647059, 0.5803921568627451, 0.], RGBColor[0.403921568627451, 0.7294117647058823, 0.2823529411764706], RGBColor[0.9725490196078431, 0.48627450980392156`, 0.24313725490196078`], RGBColor[0.7176470588235294, 0.2235294117647059, 0.23921568627450981`], RGBColor[0.5450980392156862, 0.6509803921568628, 0.5215686274509804], RGBColor[0.7215686274509804, 0.40784313725490196`, 0.2784313725490196], RGBColor[0.9019607843137255, 0., 0.6666666666666666], RGBColor[0.1803921568627451, 0.36470588235294116`, 0.], RGBColor[0.2784313725490196, 0.7176470588235294, 0.], RGBColor[0.8784313725490196, 0.7058823529411765, 0.3568627450980392], RGBColor[0.4980392156862745, 0.9176470588235294, 0.01568627450980392], RGBColor[0.4823529411764706, 0.8784313725490196, 0.2196078431372549],
    RGBColor[0.5882352941176471, 0.7098039215686275, 0.], RGBColor[0.5843137254901961, 0.8313725490196079, 0.5529411764705883], RGBColor[0.8509803921568627, 0.30980392156862746`, 0.3607843137254902], RGBColor[0.4235294117647059, 0.5803921568627451, 0.], RGBColor[1., 0.6666666666666666, 0.00392156862745098], RGBColor[0.9882352941176471, 0.9490196078431372, 0.2196078431372549], RGBColor[0.30980392156862746`, 0.6745098039215687, 0.7019607843137254], RGBColor[0.4117647058823529, 0.9647058823529412, 0.8392156862745098], RGBColor[0.35294117647058826`, 0.8117647058823529, 0.7803921568627451], RGBColor[0.3843137254901961, 0.6509803921568628, 0.49019607843137253`], RGBColor[0.2784313725490196, 0.7176470588235294, 0.], RGBColor[0.20784313725490197`, 0.6588235294117647, 0.35294117647058826`], RGBColor[0.2, 0.4392156862745098, 0.6509803921568628], RGBColor[0.3803921568627451, 0.7215686274509804, 0.027450980392156862`], RGBColor[0.03137254901960784, 0.32941176470588235`, 0.00392156862745098], RGBColor[0.596078431372549, 0.8980392156862745, 0.], RGBColor[0.2784313725490196, 0.7176470588235294, 0.], RGBColor[0.35294117647058826`, 0.6470588235294118, 0.],
    RGBColor[0.5450980392156862, 0.9882352941176471, 0.22745098039215686`], RGBColor[0., 0.6588235294117647, 0.5176470588235295], RGBColor[0.4, 0.7450980392156863, 0.792156862745098], RGBColor[0.35294117647058826`, 0.6470588235294118, 0.], RGBColor[0.5058823529411764, 0.7098039215686275, 0.0392156862745098], RGBColor[0.30196078431372547`, 0.9019607843137255, 0.], RGBColor[0.4627450980392157, 0.8196078431372549, 0.27058823529411763`], RGBColor[0.8705882352941177, 0.9882352941176471, 0.3058823529411765], RGBColor[1., 0.4980392156862745, 0.49411764705882355`], RGBColor[1., 0.6549019607843137, 0.4980392156862745], RGBColor[0.6627450980392157, 0.2196078431372549, 0.], RGBColor[0.4392156862745098, 0.6588235294117647, 0.], RGBColor[0.9882352941176471, 0.6980392156862745, 0.36470588235294116`], RGBColor[0.8588235294117647, 0.5764705882352941, 0.10196078431372549`], RGBColor[0.30196078431372547`, 0.6941176470588235, 0.5607843137254902], RGBColor[1., 0.6549019607843137, 0.4980392156862745], RGBColor[0.30196078431372547`, 0.5725490196078431, 0.1568627450980392], RGBColor[0.9882352941176471, 0.8627450980392157, 0.4745098039215686],
    RGBColor[0.4627450980392157, 0.7098039215686275, 0.19607843137254902`], RGBColor[0.9725490196078431, 0.9921568627450981, 0.43529411764705883`], RGBColor[0.12941176470588237`, 0.5686274509803921, 0.], RGBColor[0., 0.27450980392156865`, 0.], RGBColor[0.8509803921568627, 0.5372549019607843, 0.26666666666666666`], RGBColor[0.9490196078431372, 0.48627450980392156`, 0.3843137254901961], RGBColor[0.21176470588235294`, 0.788235294117647, 0.], RGBColor[0.6313725490196078, 0.7098039215686275, 0.27450980392156865`], RGBColor[0.7725490196078432, 0.9882352941176471, 0.49019607843137253`], RGBColor[0.44313725490196076`, 0.9215686274509803, 0.39215686274509803`], RGBColor[0.7215686274509804, 0.3254901960784314, 0.28627450980392155`], RGBColor[0.07450980392156863, 0.9294117647058824, 0.], RGBColor[0.596078431372549, 0.8705882352941177, 0.00784313725490196], RGBColor[0.4235294117647059, 0.5803921568627451, 0.], RGBColor[0.2196078431372549, 0.7098039215686275, 0.1607843137254902], RGBColor[0.14901960784313725`, 0.4549019607843137, 0.], RGBColor[0.5529411764705883, 0.7019607843137254, 0.4627450980392157], RGBColor[0.6627450980392157, 0.2196078431372549, 0.],
    RGBColor[0.9019607843137255, 0., 0.6666666666666666], RGBColor[0.35294117647058826`, 0.6470588235294118, 0.], RGBColor[0.8627450980392157, 0.9647058823529412, 0.23921568627450981`], RGBColor[0.596078431372549, 0.8980392156862745, 0.], RGBColor[0.14901960784313725`, 0.45098039215686275`, 0.], RGBColor[0.45098039215686275`, 0.4549019607843137, 0.], RGBColor[0.4666666666666667, 0.8196078431372549, 0.30196078431372547`], RGBColor[0.2627450980392157, 0.6, 0.3215686274509804], RGBColor[0.9921568627450981, 0.6, 0.2627450980392157], RGBColor[0.9568627450980393, 0.6549019607843137, 0.2], RGBColor[0.6666666666666666, 0.4, 0.803921568627451], RGBColor[0.9607843137254902, 0.7686274509803922, 0.4980392156862745], RGBColor[0.8705882352941177, 0.5568627450980392, 0.34901960784313724`], RGBColor[0.8156862745098039, 0.43529411764705883`, 0.25882352941176473`], RGBColor[0.9686274509803922, 0.7294117647058823, 0.30980392156862746`], RGBColor[0.2980392156862745, 0.8509803921568627, 0.4392156862745098], RGBColor[0.9921568627450981, 0.6823529411764706, 0.2196078431372549], RGBColor[0.47843137254901963`, 0.23529411764705882`, 0.9764705882352941],
    RGBColor[0.6980392156862745, 0.9647058823529412, 0.5764705882352941], RGBColor[0.36470588235294116`, 0.5882352941176471, 0.], RGBColor[0.6901960784313725, 0.7803921568627451, 0.0196078431372549], RGBColor[0.30196078431372547`, 0.9019607843137255, 0.], RGBColor[0.6392156862745098, 0.9882352941176471, 0.3843137254901961], RGBColor[0.45098039215686275`, 0.7411764705882353, 0.11764705882352941`], RGBColor[0.5333333333333333, 0.8509803921568627, 0.49019607843137253`], RGBColor[0.8, 0.5686274509803921, 0.2549019607843137], RGBColor[0.5215686274509804, 0.8705882352941177, 0.4549019607843137], RGBColor[0.9921568627450981, 0.6588235294117647, 0.4980392156862745], RGBColor[0.06666666666666667, 0.9333333333333333, 0.], RGBColor[0.2980392156862745, 0.45098039215686275`, 0.], RGBColor[0.8274509803921568, 0.6823529411764706, 0.4745098039215686], RGBColor[0.8, 0.3215686274509804, 0.2784313725490196], RGBColor[0.4549019607843137, 0.8941176470588236, 0.9686274509803922], RGBColor[0.8705882352941177, 0.9882352941176471, 0.3058823529411765], RGBColor[0.9019607843137255, 0.4745098039215686, 0.2196078431372549], RGBColor[1., 0.6666666666666666, 0.00392156862745098],
    RGBColor[0.9019607843137255, 0.596078431372549, 0.], RGBColor[0.7019607843137254, 0.9686274509803922, 0.6745098039215687], RGBColor[0.3333333333333333, 0.6509803921568628, 0.28627450980392155`], RGBColor[0.596078431372549, 0.8980392156862745, 0.], RGBColor[0.35294117647058826`, 0.6470588235294118, 0.00784313725490196], RGBColor[0.3411764705882353, 0.8549019607843137, 0.21176470588235294`], RGBColor[0.3137254901960784, 0.5215686274509804, 0.6470588235294118], RGBColor[0.5254901960784314, 0.8156862745098039, 0.10588235294117647`], RGBColor[0.4627450980392157, 0.8313725490196079, 0.0392156862745098], RGBColor[0.054901960784313725`, 0.3568627450980392, 0.], RGBColor[0.8823529411764706, 0.5490196078431373, 0.47058823529411764`], RGBColor[0.803921568627451, 0.4, 0.403921568627451], RGBColor[0.35294117647058826`, 0.6470588235294118, 0.], RGBColor[0.30196078431372547`, 0.9019607843137255, 0.], RGBColor[0.6352941176470588, 0.9686274509803922, 0.09411764705882353], RGBColor[0.07450980392156863, 0.9294117647058824, 0.], RGBColor[0.2784313725490196, 0.7176470588235294, 0.], RGBColor[0.3686274509803922, 0.7529411764705882, 0.6705882352941176],
    RGBColor[0.984313725490196, 0.9137254901960784, 0.4823529411764706], RGBColor[0.30196078431372547`, 0.9019607843137255, 0.], RGBColor[1., 0.4980392156862745, 0.49411764705882355`], RGBColor[0.4235294117647059, 0.6078431372549019, 0.3254901960784314], RGBColor[0.2980392156862745, 0.45098039215686275`, 0.], RGBColor[0.615686274509804, 0.5137254901960784, 0.7686274509803922], RGBColor[0.596078431372549, 0.8980392156862745, 0.], RGBColor[1., 0.4980392156862745, 0.49411764705882355`], RGBColor[0.6039215686274509, 0.27058823529411763`, 0.8705882352941177], RGBColor[0.7411764705882353, 0.6039215686274509, 0.39215686274509803`], RGBColor[0.9568627450980393, 0.6941176470588235, 0.34509803921568627`], RGBColor[0.21176470588235294`, 0.788235294117647, 0.], RGBColor[0.21176470588235294`, 0.788235294117647, 0.], RGBColor[1., 0.4980392156862745, 0.49411764705882355`], RGBColor[0.596078431372549, 0.8980392156862745, 0.], RGBColor[0.9607843137254902, 0.6352941176470588, 0.47843137254901963`], RGBColor[0.30196078431372547`, 0.9019607843137255, 0.], RGBColor[0.4235294117647059, 0.5803921568627451, 0.],
    RGBColor[0.596078431372549, 0.8980392156862745, 0.], RGBColor[0.984313725490196, 0.8549019607843137, 0.30196078431372547`], RGBColor[0.9686274509803922, 0.41568627450980394`, 0.38823529411764707`], RGBColor[0.6470588235294118, 0.8196078431372549, 0.24313725490196078`], RGBColor[0.4392156862745098, 0.6588235294117647, 0.], RGBColor[0.403921568627451, 0.8784313725490196, 0.5764705882352941], RGBColor[0.4980392156862745, 0.6, 0.6509803921568628], RGBColor[0.6588235294117647, 0., 0.], RGBColor[0.20392156862745098`, 0.6705882352941176, 0.21568627450980393`], RGBColor[0.5098039215686274, 0.9450980392156862, 0.47058823529411764`], RGBColor[0.4980392156862745, 0.9882352941176471, 0.2901960784313726], RGBColor[0.2980392156862745, 0.7254901960784313, 0.7333333333333333], RGBColor[0.788235294117647, 0.6509803921568628, 0.24313725490196078`], RGBColor[0.611764705882353, 0.8117647058823529, 0.592156862745098], RGBColor[0.9607843137254902, 0.6352941176470588, 0.47843137254901963`], RGBColor[0.9882352941176471, 0.8196078431372549, 0.20784313725490197`], RGBColor[0.9921568627450981, 0.7411764705882353, 0.4980392156862745], RGBColor[0.8862745098039215, 0.8862745098039215, 0.8784313725490196],
    RGBColor[0.8313725490196079, 0.8235294117647058, 0.054901960784313725`], RGBColor[0.5490196078431373, 0.7411764705882353, 0.23921568627450981`], RGBColor[0.7647058823529411, 0.9098039215686274, 0.9803921568627451], RGBColor[0.9019607843137255, 0., 0.6666666666666666], RGBColor[0.4588235294117647, 0.8, 0.9803921568627451], RGBColor[0.45098039215686275`, 0.2980392156862745, 0.], RGBColor[0.2196078431372549, 0.6549019607843137, 0.], RGBColor[0.6823529411764706, 0.9803921568627451, 0.25098039215686274`], RGBColor[0.34509803921568627`, 0.7411764705882353, 0.2], RGBColor[0.8313725490196079, 0.47843137254901963`, 0.3333333333333333], RGBColor[0.9803921568627451, 0.4666666666666667, 0.30196078431372547`], RGBColor[0.792156862745098, 0.6078431372549019, 0.984313725490196], RGBColor[0.8784313725490196, 0.7098039215686275, 0.10588235294117647`], RGBColor[0.14901960784313725`, 0.47843137254901963`, 0.0392156862745098], RGBColor[0.9921568627450981, 0.9647058823529412, 0.4549019607843137], RGBColor[0.9921568627450981, 0.7137254901960784, 0.4], RGBColor[0.4627450980392157, 0.9294117647058824, 0.2], RGBColor[0.5568627450980392, 0.3764705882352941, 0.9686274509803922],
    RGBColor[0.5843137254901961, 0.4196078431372549, 0.7568627450980392], RGBColor[0.6509803921568628, 0.8784313725490196, 0.403921568627451], RGBColor[0.14901960784313725`, 0.4549019607843137, 0.], RGBColor[0.054901960784313725`, 0.3568627450980392, 0.], RGBColor[0.45098039215686275`, 0.9803921568627451, 0.3764705882352941], RGBColor[0.6980392156862745, 0.5254901960784314, 0.23137254901960785`], RGBColor[0.5490196078431373, 0.9294117647058824, 0.5176470588235295], RGBColor[0.30196078431372547`, 0.9019607843137255, 0.], RGBColor[0.21176470588235294`, 0.788235294117647, 0.], RGBColor[0.9098039215686274, 0.6392156862745098, 0.5098039215686274], RGBColor[0.14901960784313725`, 0.45098039215686275`, 0.], RGBColor[0.5725490196078431, 0.7294117647058823, 0.44313725490196076`], RGBColor[0.18823529411764706`, 0.2901960784313726, 0.], RGBColor[0.13725490196078433`, 0.8588235294117647, 0.00392156862745098], RGBColor[0.9607843137254902, 0.6352941176470588, 0.47843137254901963`], RGBColor[0.21176470588235294`, 0.788235294117647, 0.], RGBColor[0.054901960784313725`, 0.3568627450980392, 0.], RGBColor[0.7411764705882353, 0.9607843137254902, 0.19607843137254902`],
    RGBColor[0.5764705882352941, 0.9882352941176471, 0.48627450980392156`], RGBColor[0.807843137254902, 0.9882352941176471, 0.2235294117647059], RGBColor[0.2, 0.6078431372549019, 0.25882352941176473`], RGBColor[0.4470588235294118, 0.9215686274509803, 0.8470588235294118], RGBColor[0.35294117647058826`, 0.6941176470588235, 0.8235294117647058], RGBColor[0.9921568627450981, 0.5647058823529412, 0.3411764705882353], RGBColor[0.2980392156862745, 0.6784313725490196, 0.6196078431372549], RGBColor[0.5529411764705883, 0.8313725490196079, 0.3607843137254902], RGBColor[0.27450980392156865`, 0.6509803921568628, 0.9803921568627451], RGBColor[0.9058823529411765, 0.3058823529411765, 0.41568627450980394`], RGBColor[0.8980392156862745, 0.2980392156862745, 0.], RGBColor[0.5098039215686274, 0.6039215686274509, 0.17254901960784313`], RGBColor[0.30196078431372547`, 0.9019607843137255, 0.], RGBColor[0.7098039215686275, 0.4549019607843137, 0.32941176470588235`], RGBColor[0.6627450980392157, 0.2196078431372549, 0.], RGBColor[0.34901960784313724`, 0.5764705882352941, 0.7254901960784313], RGBColor[0.49411764705882355`, 0.9490196078431372, 0.28627450980392155`], RGBColor[0.16470588235294117`, 0.6509803921568628, 0.7450980392156863],
    RGBColor[0.8980392156862745, 0.2980392156862745, 0.], RGBColor[0.9882352941176471, 0.788235294117647, 0.3764705882352941], RGBColor[0.30196078431372547`, 0.9019607843137255, 0.], RGBColor[0.807843137254902, 0.8745098039215686, 0.2549019607843137], RGBColor[0.14901960784313725`, 0.45098039215686275`, 0.00392156862745098], RGBColor[0.23137254901960785`, 0.6509803921568628, 0.1450980392156863], RGBColor[0.6588235294117647, 0., 0.], RGBColor[0.6588235294117647, 0.4392156862745098, 0.00392156862745098], RGBColor[0.35294117647058826`, 0.7411764705882353, 0.47843137254901963`], RGBColor[0.803921568627451, 0.5372549019607843, 0.4], RGBColor[0.9607843137254902, 0.596078431372549, 0.29411764705882354`], RGBColor[0.7568627450980392, 0.49019607843137253`, 0.2980392156862745], RGBColor[0.7294117647058823, 0.23921568627450981`, 0.30196078431372547`], RGBColor[0.8117647058823529, 0.3176470588235294, 0.403921568627451], RGBColor[0.9882352941176471, 0.9803921568627451, 0.34509803921568627`], RGBColor[0.9019607843137255, 0., 0.6666666666666666], RGBColor[0.8196078431372549, 0.4196078431372549, 0.32941176470588235`], RGBColor[0.4392156862745098, 0.6588235294117647, 0.],
    RGBColor[0., 0.45098039215686275`, 0.2980392156862745], RGBColor[1., 0.6549019607843137, 0.4980392156862745], RGBColor[0.9764705882352941, 0.803921568627451, 0.39215686274509803`], RGBColor[1., 0.4980392156862745, 0.49411764705882355`], RGBColor[0.7019607843137254, 0.28627450980392155`, 0.23137254901960785`], RGBColor[0.14901960784313725`, 0.4549019607843137, 0.], RGBColor[0.9686274509803922, 0.592156862745098, 0.3568627450980392], RGBColor[0.27450980392156865`, 0.7176470588235294, 0.9450980392156862], RGBColor[0.14901960784313725`, 0.45098039215686275`, 0.00392156862745098], RGBColor[0.6705882352941176, 0.8784313725490196, 0.2196078431372549], RGBColor[0.4392156862745098, 0.6588235294117647, 0.], RGBColor[0.30196078431372547`, 0.4470588235294118, 0.], RGBColor[0.9882352941176471, 0.8274509803921568, 0.4745098039215686], RGBColor[0.9882352941176471, 0.9333333333333333, 0.3137254901960784], RGBColor[0.9019607843137255, 0., 0.6666666666666666], RGBColor[0.18823529411764706`, 0.2901960784313726, 0.], RGBColor[0.14901960784313725`, 0.4549019607843137, 0.], RGBColor[0.8823529411764706, 0.5490196078431373, 0.47058823529411764`],
    RGBColor[0.5764705882352941, 0.8117647058823529, 0.42745098039215684`], RGBColor[0.30196078431372547`, 0.9019607843137255, 0.], RGBColor[0.18823529411764706`, 0.2901960784313726, 0.], RGBColor[0.4392156862745098, 0.6588235294117647, 0.], RGBColor[0.803921568627451, 0.5372549019607843, 0.4], RGBColor[0.596078431372549, 0.8980392156862745, 0.], RGBColor[0.9019607843137255, 0.596078431372549, 0.], RGBColor[1., 0.6666666666666666, 0.00392156862745098], RGBColor[0.14901960784313725`, 0.4549019607843137, 0.], RGBColor[0.4745098039215686, 0.6235294117647059, 0.23529411764705882`], RGBColor[0.8, 0.8784313725490196, 0.396078431372549], RGBColor[0.3411764705882353, 0.6039215686274509, 0.807843137254902], RGBColor[0.8588235294117647, 0.6274509803921569, 0.3686274509803922], RGBColor[0.9725490196078431, 0.7607843137254902, 0.611764705882353], RGBColor[0.18823529411764706`, 0.2901960784313726, 0.], RGBColor[0.06666666666666667, 0.6509803921568628, 0.3333333333333333], RGBColor[0.9803921568627451, 0.6039215686274509, 0.3137254901960784], RGBColor[0.6745098039215687, 0.8392156862745098, 0.10980392156862745`],
    RGBColor[0.30196078431372547`, 0.9019607843137255, 0.], RGBColor[0.0196078431372549, 0.6509803921568628, 0.10196078431372549`], RGBColor[0.8784313725490196, 0.35294117647058826`, 0.3411764705882353], RGBColor[0.4745098039215686, 0.7411764705882353, 0.4], RGBColor[0.2196078431372549, 0.6549019607843137, 0.], RGBColor[0., 0.45098039215686275`, 0.2980392156862745], RGBColor[0.9882352941176471, 0.7450980392156863, 0.3176470588235294], RGBColor[0.5176470588235295, 0.6705882352941176, 0.49411764705882355`], RGBColor[1., 0.8235294117647058, 0.12941176470588237`], RGBColor[0.8509803921568627, 0.7411764705882353, 0.25098039215686274`], RGBColor[0.14901960784313725`, 0.4549019607843137, 0.], RGBColor[0.803921568627451, 0.5372549019607843, 0.4], RGBColor[0.8980392156862745, 0.2980392156862745, 0.], RGBColor[0.7411764705882353, 0.40784313725490196`, 0.9686274509803922], RGBColor[0.9450980392156862, 0.5294117647058824, 0.23921568627450981`], RGBColor[0.9019607843137255, 0., 0.6666666666666666], RGBColor[0.9019607843137255, 0., 0.6666666666666666], RGBColor[0.9921568627450981, 0.6588235294117647, 0.4980392156862745],
    RGBColor[0.5882352941176471, 0.7450980392156863, 0.8823529411764706], RGBColor[0.42745098039215684`, 0.24313725490196078`, 0.7607843137254902], RGBColor[0.5568627450980392, 0.7411764705882353, 0.42745098039215684`], RGBColor[0.43137254901960786`, 0.8901960784313725, 0.7764705882352941], RGBColor[0.050980392156862744`, 0.3803921568627451, 0.00392156862745098], RGBColor[0.596078431372549, 0.7058823529411765, 0.0784313725490196], RGBColor[0., 0.27450980392156865`, 0.], RGBColor[0.2980392156862745, 0.45098039215686275`, 0.], RGBColor[0.796078431372549, 0.9803921568627451, 0.2901960784313726], RGBColor[0.13725490196078433`, 0.8588235294117647, 0.00392156862745098], RGBColor[0.2784313725490196, 0.7176470588235294, 0.], RGBColor[0.8980392156862745, 0.2980392156862745, 0.], RGBColor[0.8705882352941177, 0.3215686274509804, 0.27058823529411763`], RGBColor[0.2784313725490196, 0.5215686274509804, 0.], RGBColor[0.6823529411764706, 0.8, 0.17254901960784313`], RGBColor[0.2784313725490196, 0.7176470588235294, 0.], RGBColor[0.14901960784313725`, 0.4549019607843137, 0.], RGBColor[0.9607843137254902, 0.6352941176470588, 0.47843137254901963`],
    RGBColor[0.13725490196078433`, 0.8588235294117647, 0.00392156862745098], RGBColor[0.8705882352941177, 0.7411764705882353, 0.6745098039215687], RGBColor[0.41568627450980394`, 0.6588235294117647, 0.2627450980392157], RGBColor[0.7019607843137254, 0.3686274509803922, 0.21568627450980393`], RGBColor[0.4392156862745098, 0.6588235294117647, 0.], RGBColor[0.41568627450980394`, 0.984313725490196, 0.9333333333333333], RGBColor[0.984313725490196, 0.6313725490196078, 0.2549019607843137], RGBColor[0.8901960784313725, 0.5176470588235295, 0.32941176470588235`], RGBColor[0.6784313725490196, 0.6196078431372549, 0.788235294117647], RGBColor[0.3686274509803922, 0.17254901960784313`, 0.788235294117647], RGBColor[0.8705882352941177, 0.3215686274509804, 0.27058823529411763`], RGBColor[0.9333333333333333, 0.796078431372549, 0.5764705882352941], RGBColor[0.13725490196078433`, 0.8588235294117647, 0.00392156862745098], RGBColor[0.8470588235294118, 0.9882352941176471, 0.21176470588235294`], RGBColor[0.807843137254902, 0.5647058823529412, 0.3254901960784314], RGBColor[0.7411764705882353, 0.9882352941176471, 0.3254901960784314], RGBColor[0.32941176470588235`, 0.9882352941176471, 0.3176470588235294], RGBColor[0.596078431372549, 0.8980392156862745, 0.],
    RGBColor[0.7607843137254902, 0.4980392156862745, 0.29411764705882354`], RGBColor[0.7568627450980392, 0.8117647058823529, 0.47058823529411764`], RGBColor[0.5215686274509804, 0.8392156862745098, 0.043137254901960784`], RGBColor[0.9098039215686274, 0.9882352941176471, 0.2235294117647059], RGBColor[0.4980392156862745, 0.7490196078431373, 0.30980392156862746`], RGBColor[0.13725490196078433`, 0.8588235294117647, 0.00392156862745098], RGBColor[0.36470588235294116`, 0.8901960784313725, 0.8862745098039215], RGBColor[0.9803921568627451, 0.8274509803921568, 0.32941176470588235`], RGBColor[0.8352941176470589, 0.4666666666666667, 0.2235294117647059], RGBColor[0.9215686274509803, 0.6078431372549019, 0.23529411764705882`], RGBColor[0.18823529411764706`, 0.2901960784313726, 0.], RGBColor[0.9803921568627451, 0.34901960784313724`, 0.3686274509803922], RGBColor[0.2627450980392157, 0.8470588235294118, 0.9764705882352941], RGBColor[0.43137254901960786`, 0.7215686274509804, 0.10588235294117647`], RGBColor[0.30196078431372547`, 0.9019607843137255, 0.], RGBColor[0.6, 0.7803921568627451, 0.14901960784313725`], RGBColor[0.9882352941176471, 0.7529411764705882, 0.23529411764705882`], RGBColor[1., 0.6666666666666666, 0.00392156862745098],
    RGBColor[0.30196078431372547`, 0.9019607843137255, 0.], RGBColor[0.2980392156862745, 0.45098039215686275`, 0.], RGBColor[0.8392156862745098, 0.6470588235294118, 0.23529411764705882`], RGBColor[0.14901960784313725`, 0.4549019607843137, 0.], RGBColor[0.4392156862745098, 0.6588235294117647, 0.], RGBColor[0.2784313725490196, 0.7176470588235294, 0.], RGBColor[0.596078431372549, 0.8980392156862745, 0.], RGBColor[0., 0.45098039215686275`, 0.2980392156862745], RGBColor[0.6, 0.9215686274509803, 0.15294117647058825`], RGBColor[0.9019607843137255, 0., 0.6666666666666666], RGBColor[0.4235294117647059, 0.5803921568627451, 0.], RGBColor[0.9019607843137255, 0., 0.6666666666666666], RGBColor[0.8784313725490196, 0.35294117647058826`, 0.3411764705882353], RGBColor[0.07450980392156863, 0.9294117647058824, 0.], RGBColor[0.9686274509803922, 0.5333333333333333, 0.3568627450980392], RGBColor[0.14901960784313725`, 0.4549019607843137, 0.], RGBColor[0.49411764705882355`, 0.9058823529411765, 0.30980392156862746`], RGBColor[0.054901960784313725`, 0.3568627450980392, 0.],
    RGBColor[0.7843137254901961, 0.8745098039215686, 0.07058823529411765], RGBColor[0.35294117647058826`, 0.6470588235294118, 0.], RGBColor[0.2196078431372549, 0.6549019607843137, 0.], RGBColor[0.17254901960784313`, 0.592156862745098, 0.7647058823529411], RGBColor[0.14901960784313725`, 0.4549019607843137, 0.], RGBColor[0.4235294117647059, 0.5803921568627451, 0.], RGBColor[0.7019607843137254, 0.27058823529411763`, 0.26666666666666666`], RGBColor[0.5294117647058824, 0.7411764705882353, 0.4980392156862745], RGBColor[0.9882352941176471, 0.8980392156862745, 0.3568627450980392], RGBColor[0.21176470588235294`, 0.788235294117647, 0.], RGBColor[0.5843137254901961, 0.788235294117647, 0.047058823529411764`], RGBColor[0.14901960784313725`, 0.4549019607843137, 0.], RGBColor[0.7098039215686275, 0.7686274509803922, 0.20784313725490197`], RGBColor[0.30196078431372547`, 0.9019607843137255, 0.], RGBColor[0.8549019607843137, 0.9803921568627451, 0.20784313725490197`], RGBColor[0.4392156862745098, 0.6588235294117647, 0.], RGBColor[1., 0.6666666666666666, 0.00392156862745098], RGBColor[0.2980392156862745, 0.45098039215686275`, 0.],
    RGBColor[0.1803921568627451, 0.36470588235294116`, 0.], RGBColor[0.9450980392156862, 0.5294117647058824, 0.23921568627450981`], RGBColor[0., 0.45098039215686275`, 0.2980392156862745], RGBColor[0.9607843137254902, 0.6352941176470588, 0.47843137254901963`], RGBColor[0.8392156862745098, 0.6588235294117647, 0.5647058823529412], RGBColor[0.803921568627451, 0.4, 0.403921568627451], RGBColor[0.2980392156862745, 0.34509803921568627`, 0.00392156862745098], RGBColor[0.14901960784313725`, 0.4549019607843137, 0.], RGBColor[0.6470588235294118, 0.4392156862745098, 0.1411764705882353], RGBColor[0.9019607843137255, 0., 0.6666666666666666], RGBColor[0.9019607843137255, 0.4745098039215686, 0.2196078431372549], RGBColor[0.8627450980392157, 0.6941176470588235, 0.9764705882352941], RGBColor[0.42745098039215684`, 0.7098039215686275, 0.8705882352941177], RGBColor[0.984313725490196, 0.6901960784313725, 0.29411764705882354`], RGBColor[0.6509803921568628, 0.23921568627450981`, 0.9372549019607843], RGBColor[0.13725490196078433`, 0.8588235294117647, 0.00392156862745098], RGBColor[0.2980392156862745, 0.45098039215686275`, 0.], RGBColor[0.4392156862745098, 0.6588235294117647, 0.],
    RGBColor[0.984313725490196, 0.6549019607843137, 0.4117647058823529], RGBColor[0.5333333333333333, 0.9607843137254902, 0.2980392156862745], RGBColor[0.8431372549019608, 0.9882352941176471, 0.3803921568627451], RGBColor[0.21176470588235294`, 0.788235294117647, 0.], RGBColor[0.9803921568627451, 0.36470588235294116`, 0.3058823529411765], RGBColor[0.9647058823529412, 0.9882352941176471, 0.2196078431372549], RGBColor[0.7764705882352941, 0.43137254901960786`, 0.00784313725490196], RGBColor[0.14901960784313725`, 0.32941176470588235`, 0.00392156862745098], RGBColor[0.7137254901960784, 0.5725490196078431, 0.2823529411764706], RGBColor[0.18823529411764706`, 0.2901960784313726, 0.], RGBColor[0.788235294117647, 0.5529411764705883, 0.40784313725490196`], RGBColor[0.803921568627451, 0.5372549019607843, 0.4], RGBColor[0.6039215686274509, 0.4470588235294118, 0.9686274509803922], RGBColor[0.9019607843137255, 0., 0.6666666666666666], RGBColor[0.2784313725490196, 0.7176470588235294, 0.], RGBColor[0.7294117647058823, 0.5529411764705883, 0.2901960784313726], RGBColor[0.8745098039215686, 0.7058823529411765, 0.2980392156862745], RGBColor[0.9098039215686274, 0.6078431372549019, 0.28627450980392155`],
    RGBColor[0.9882352941176471, 0.8196078431372549, 0.20784313725490197`], RGBColor[0.4392156862745098, 0.6588235294117647, 0.], RGBColor[0.2784313725490196, 0.5019607843137255, 0.], RGBColor[0.7019607843137254, 0.28627450980392155`, 0.23137254901960785`], RGBColor[0.6196078431372549, 0.9294117647058824, 0.25882352941176473`], RGBColor[0.9882352941176471, 0.8745098039215686, 0.41568627450980394`], RGBColor[0.054901960784313725`, 0.3568627450980392, 0.], RGBColor[0.35294117647058826`, 0.6509803921568628, 0.16470588235294117`], RGBColor[0.34901960784313724`, 0.596078431372549, 0.6627450980392157], RGBColor[0.13725490196078433`, 0.8588235294117647, 0.00392156862745098], RGBColor[0.4392156862745098, 0.6588235294117647, 0.], RGBColor[0.7450980392156863, 0.9098039215686274, 0.1803921568627451], RGBColor[0.4392156862745098, 0.6549019607843137, 0.00392156862745098], RGBColor[0.36470588235294116`, 0.6509803921568628, 0.3333333333333333], RGBColor[0.9019607843137255, 0., 0.6666666666666666], RGBColor[0.4392156862745098, 0.6588235294117647, 0.], RGBColor[0.48627450980392156`, 0.6784313725490196, 0.4588235294117647], RGBColor[0.4392156862745098, 0.6588235294117647, 0.],
    RGBColor[0.35294117647058826`, 0.792156862745098, 0.16470588235294117`], RGBColor[0., 0.7098039215686275, 0.10588235294117647`], RGBColor[0.592156862745098, 0.8588235294117647, 0.9098039215686274], RGBColor[0.07450980392156863, 0.9294117647058824, 0.], RGBColor[0.2980392156862745, 0.6509803921568628, 0.5529411764705883], RGBColor[0.43529411764705883`, 0.7568627450980392, 0.8588235294117647], RGBColor[0.8901960784313725, 0.7647058823529411, 0.3607843137254902], RGBColor[0.7843137254901961, 0.5215686274509804, 0.24313725490196078`], RGBColor[0.2784313725490196, 0.8784313725490196, 0.1803921568627451], RGBColor[0.788235294117647, 0.37254901960784315`, 0.3176470588235294], RGBColor[0.9098039215686274, 0.5686274509803921, 0.3058823529411765], RGBColor[0.9254901960784314, 0.5294117647058824, 0.3176470588235294], RGBColor[0.396078431372549, 0.8392156862745098, 0.7686274509803922], RGBColor[0.41568627450980394`, 0.7215686274509804, 0.], RGBColor[0.12156862745098039`, 0.5568627450980392, 0.], RGBColor[0.48627450980392156`, 0.6470588235294118, 0.37254901960784315`], RGBColor[0.3137254901960784, 0.6666666666666666, 0.3764705882352941], RGBColor[0.4823529411764706, 0.9607843137254902, 0.8],
    RGBColor[0.6784313725490196, 0.5176470588235295, 0.9803921568627451], RGBColor[0.2980392156862745, 0.45098039215686275`, 0.], RGBColor[0.5019607843137255, 0.8, 0.], RGBColor[0.5058823529411764, 0.6980392156862745, 0.33725490196078434`], RGBColor[0.8313725490196079, 0.6196078431372549, 0.32941176470588235`], RGBColor[0.2196078431372549, 0.6549019607843137, 0.], RGBColor[0.8588235294117647, 0.8588235294117647, 0.], RGBColor[0.3411764705882353, 0.7686274509803922, 0.3411764705882353], RGBColor[0.7490196078431373, 0.6078431372549019, 0.4666666666666667], RGBColor[0.30980392156862746`, 0.5294117647058824, 0.], RGBColor[0., 0.45098039215686275`, 0.2980392156862745], RGBColor[0.6470588235294118, 0.5294117647058824, 0.9137254901960784], RGBColor[0.6784313725490196, 0.9882352941176471, 0.3843137254901961], RGBColor[0.611764705882353, 0.8509803921568627, 0.25098039215686274`], RGBColor[0.596078431372549, 0.8980392156862745, 0.], RGBColor[0.5098039215686274, 0.9450980392156862, 0.47058823529411764`], RGBColor[0.9019607843137255, 0., 0.6666666666666666], RGBColor[0.13725490196078433`, 0.8588235294117647, 0.00392156862745098],
    RGBColor[0.14901960784313725`, 0.4549019607843137, 0.], RGBColor[0.9882352941176471, 0.7294117647058823, 0.14901960784313725`], RGBColor[0.4392156862745098, 0.6588235294117647, 0.], RGBColor[0.9882352941176471, 0.792156862745098, 0.30196078431372547`], RGBColor[0.2980392156862745, 0.45098039215686275`, 0.], RGBColor[0., 0.27450980392156865`, 0.], RGBColor[0.44313725490196076`, 0.7764705882352941, 0.40784313725490196`], RGBColor[0.011764705882352941`, 0.3411764705882353, 0.00392156862745098], RGBColor[0.7019607843137254, 0.8313725490196079, 0.615686274509804], RGBColor[0.8313725490196079, 0.6196078431372549, 0.32941176470588235`], RGBColor[0.36470588235294116`, 0.7019607843137254, 0.7843137254901961], RGBColor[0.2784313725490196, 0.7176470588235294, 0.], RGBColor[0.2784313725490196, 0.7176470588235294, 0.], RGBColor[0.2901960784313726, 0.984313725490196, 0.2823529411764706], RGBColor[0.9764705882352941, 0.8392156862745098, 0.6823529411764706], RGBColor[0.9019607843137255, 0.4745098039215686, 0.2196078431372549], RGBColor[0.4666666666666667, 0.7607843137254902, 0.984313725490196], RGBColor[0.26666666666666666`, 0.7686274509803922, 0.23529411764705882`],
    RGBColor[0.9411764705882353, 0.36470588235294116`, 0.43529411764705883`], RGBColor[0.7098039215686275, 0.29411764705882354`, 0.00392156862745098], RGBColor[0.596078431372549, 0.8980392156862745, 0.], RGBColor[0.4392156862745098, 0.6588235294117647, 0.], RGBColor[0.4549019607843137, 0.8156862745098039, 0.9058823529411765], RGBColor[0.4196078431372549, 0.8901960784313725, 0.5058823529411764], RGBColor[0.7843137254901961, 0.49411764705882355`, 0.9686274509803922], RGBColor[0.9686274509803922, 0.6588235294117647, 0.42745098039215684`], RGBColor[0., 0.2627450980392157, 0.], RGBColor[0.40784313725490196`, 0.6784313725490196, 0.9098039215686274], RGBColor[0.14901960784313725`, 0.5803921568627451, 0.], RGBColor[0.6745098039215687, 0.9411764705882353, 0.5058823529411764], RGBColor[0.43529411764705883`, 0.9098039215686274, 0.2627450980392157], RGBColor[0.2980392156862745, 0.5098039215686274, 0.7137254901960784], RGBColor[0.4235294117647059, 0.5803921568627451, 0.], RGBColor[0.21176470588235294`, 0.788235294117647, 0.], RGBColor[0.9921568627450981, 0.6509803921568628, 0.37254901960784315`], RGBColor[0.8392156862745098, 0.6235294117647059, 0.27058823529411763`],
    RGBColor[0.611764705882353, 0.8784313725490196, 0.15294117647058825`], RGBColor[0.2196078431372549, 0.6549019607843137, 0.], RGBColor[0.1607843137254902, 0.6352941176470588, 0.4235294117647059], RGBColor[0.596078431372549, 0.8980392156862745, 0.], RGBColor[0.054901960784313725`, 0.3568627450980392, 0.], RGBColor[0.8, 0.592156862745098, 0.3254901960784314], RGBColor[0.21176470588235294`, 0.5333333333333333, 0.8196078431372549], RGBColor[0.9019607843137255, 0.39215686274509803`, 0.2980392156862745], RGBColor[0.9019607843137255, 0.596078431372549, 0.], RGBColor[0.5529411764705883, 0.9019607843137255, 0.06274509803921569], RGBColor[0.14901960784313725`, 0.4549019607843137, 0.], RGBColor[0.4235294117647059, 0.5803921568627451, 0.], RGBColor[0.4392156862745098, 0.6588235294117647, 0.], RGBColor[0.2980392156862745, 0.45098039215686275`, 0.], RGBColor[0.07450980392156863, 0.9294117647058824, 0.], RGBColor[0.596078431372549, 0.8980392156862745, 0.], RGBColor[0.30196078431372547`, 0.9019607843137255, 0.], RGBColor[0.8901960784313725, 0.27450980392156865`, 0.3803921568627451],
    RGBColor[0.8313725490196079, 0.6196078431372549, 0.32941176470588235`], RGBColor[0.30196078431372547`, 0.8705882352941177, 0.36470588235294116`], RGBColor[0.3843137254901961, 0.7647058823529411, 0.25882352941176473`], RGBColor[1., 0.6666666666666666, 0.00392156862745098], RGBColor[0.3333333333333333, 0.7803921568627451, 0.6823529411764706], RGBColor[0.5764705882352941, 0.9725490196078431, 0.12549019607843137`], RGBColor[0.2784313725490196, 0.7176470588235294, 0.], RGBColor[0., 0.45098039215686275`, 0.2980392156862745], RGBColor[0.34901960784313724`, 0.5686274509803921, 0.], RGBColor[0., 0.2627450980392157, 0.], RGBColor[0.12156862745098039`, 0.4823529411764706, 0.06274509803921569], RGBColor[0.807843137254902, 0.4235294117647059, 0.2784313725490196], RGBColor[0., 0.48627450980392156`, 0.2], RGBColor[0.6627450980392157, 0.2196078431372549, 0.], RGBColor[0.5333333333333333, 0.8745098039215686, 0.3137254901960784], RGBColor[0.1607843137254902, 0.6352941176470588, 0.4235294117647059], RGBColor[0.21176470588235294`, 0.788235294117647, 0.], RGBColor[0.396078431372549, 0.8313725490196079, 0.2784313725490196],
    RGBColor[0.4470588235294118, 0.7725490196078432, 0.9686274509803922], RGBColor[0.2784313725490196, 0.7176470588235294, 0.], RGBColor[0.21176470588235294`, 0.788235294117647, 0.], RGBColor[0.8, 0.5098039215686274, 0.27058823529411763`], RGBColor[0.8705882352941177, 0.4235294117647059, 0.3176470588235294], RGBColor[0.9019607843137255, 0., 0.6666666666666666], RGBColor[0.9647058823529412, 0.807843137254902, 0.3607843137254902], RGBColor[0.7098039215686275, 0.29411764705882354`, 0.00392156862745098], RGBColor[0.2901960784313726, 0.8352941176470589, 0.24313725490196078`], RGBColor[0.07450980392156863, 0.9294117647058824, 0.], RGBColor[0.4392156862745098, 0.6588235294117647, 0.], RGBColor[0.9019607843137255, 0., 0.6666666666666666], RGBColor[0.2196078431372549, 0.5058823529411764, 0.6745098039215687], RGBColor[0.9882352941176471, 0.7647058823529411, 0.4117647058823529], RGBColor[0.49411764705882355`, 0.3411764705882353, 0.8313725490196079], RGBColor[0.2980392156862745, 0.45098039215686275`, 0.], RGBColor[0.7294117647058823, 0.8705882352941177, 0.6901960784313725], RGBColor[0.6588235294117647, 0.3686274509803922, 0.12156862745098039`],
    RGBColor[0.7098039215686275, 0.29411764705882354`, 0.00392156862745098], RGBColor[0.2980392156862745, 0.45098039215686275`, 0.], RGBColor[0.9450980392156862, 0.5294117647058824, 0.23921568627450981`], RGBColor[0.2784313725490196, 0.7176470588235294, 0.], RGBColor[0.5568627450980392, 0.8862745098039215, 0.4], RGBColor[0.7019607843137254, 0.4117647058823529, 0.25882352941176473`], RGBColor[0.9882352941176471, 0.9803921568627451, 0.34509803921568627`], RGBColor[0.3607843137254902, 0.6705882352941176, 0.25098039215686274`], RGBColor[0.6235294117647059, 0.33725490196078434`, 0.8901960784313725], RGBColor[0., 0.45098039215686275`, 0.2980392156862745], RGBColor[0.3843137254901961, 0.7843137254901961, 0.792156862745098], RGBColor[0.44313725490196076`, 0.8784313725490196, 0.8509803921568627], RGBColor[0.9450980392156862, 0.3607843137254902, 0.33725490196078434`], RGBColor[0.7686274509803922, 0.9882352941176471, 0.2549019607843137], RGBColor[0.4235294117647059, 0.5803921568627451, 0.], RGBColor[0.8509803921568627, 0.984313725490196, 0.2980392156862745], RGBColor[0.596078431372549, 0.8980392156862745, 0.], RGBColor[0.4392156862745098, 0.6588235294117647, 0.],
    RGBColor[0.4392156862745098, 0.6705882352941176, 0.00392156862745098], RGBColor[0.14901960784313725`, 0.45098039215686275`, 0.], RGBColor[0.2980392156862745, 0.45098039215686275`, 0.], RGBColor[0.21176470588235294`, 0.788235294117647, 0.], RGBColor[0., 0.25882352941176473`, 0.10980392156862745`], RGBColor[0.1411764705882353, 0.9803921568627451, 0.5450980392156862], RGBColor[0.11764705882352941`, 0.6705882352941176, 0.23137254901960785`], RGBColor[0., 0.45098039215686275`, 0.2980392156862745], RGBColor[0.28627450980392155`, 0.6, 0.39215686274509803`], RGBColor[0.9098039215686274, 0.5019607843137255, 0.36470588235294116`], RGBColor[0.6392156862745098, 0.7019607843137254, 0.21176470588235294`], RGBColor[0.5137254901960784, 0.8588235294117647, 0.15294117647058825`], RGBColor[0.7686274509803922, 0.4117647058823529, 0.3058823529411765], RGBColor[0.21176470588235294`, 0.788235294117647, 0.], RGBColor[0.6588235294117647, 0., 0.], RGBColor[0.3764705882352941, 0.6, 0.], RGBColor[0.14901960784313725`, 0.4549019607843137, 0.], RGBColor[0.9882352941176471, 0.8196078431372549, 0.20784313725490197`],
    RGBColor[0.6901960784313725, 0.9490196078431372, 0.12156862745098039`], RGBColor[0.9803921568627451, 0.34509803921568627`, 0.4392156862745098], RGBColor[0.9019607843137255, 0., 0.6666666666666666], RGBColor[0.38823529411764707`, 0.9215686274509803, 0.8745098039215686], RGBColor[0.4470588235294118, 0., 0.], RGBColor[0.0196078431372549, 0.5019607843137255, 0.2784313725490196], RGBColor[0.4392156862745098, 0.6588235294117647, 0.], RGBColor[0.21176470588235294`, 0.788235294117647, 0.], RGBColor[0.596078431372549, 0.9803921568627451, 0.0196078431372549], RGBColor[0.7176470588235294, 0.5058823529411764, 0.2235294117647059], RGBColor[0.7058823529411765, 0.4470588235294118, 0.1568627450980392], RGBColor[0.6470588235294118, 0.9019607843137255, 0.5725490196078431], RGBColor[0.3764705882352941, 0.7686274509803922, 0.9098039215686274], RGBColor[0.8745098039215686, 0.5098039215686274, 0.27058823529411763`], RGBColor[0.9882352941176471, 0.8352941176470589, 0.2196078431372549], RGBColor[0.14901960784313725`, 0.4549019607843137, 0.], RGBColor[0.36470588235294116`, 0.6627450980392157, 0.8588235294117647], RGBColor[0.2784313725490196, 0.7176470588235294, 0.],
    RGBColor[0., 0.27450980392156865`, 0.], RGBColor[0.48627450980392156`, 0.6784313725490196, 0.4588235294117647], RGBColor[0.9921568627450981, 0.788235294117647, 0.4588235294117647], RGBColor[0.8352941176470589, 0.39215686274509803`, 0.17254901960784313`], RGBColor[0.9098039215686274, 0.9882352941176471, 0.37254901960784315`], RGBColor[1., 0.6666666666666666, 0.00392156862745098], RGBColor[0.7764705882352941, 0.2235294117647059, 0.00392156862745098], RGBColor[0.7372549019607844, 0.8431372549019608, 0.16470588235294117`], RGBColor[0.14901960784313725`, 0.4549019607843137, 0.], RGBColor[0.8392156862745098, 0.5411764705882353, 0.], RGBColor[0.9019607843137255, 0., 0.6666666666666666], RGBColor[0.7764705882352941, 0.2235294117647059, 0.00392156862745098], RGBColor[0.984313725490196, 0.7215686274509804, 0.30196078431372547`], RGBColor[0.4392156862745098, 0.6588235294117647, 0.], RGBColor[0.596078431372549, 0.8980392156862745, 0.], RGBColor[0.9019607843137255, 0., 0.6666666666666666], RGBColor[0.6470588235294118, 0.803921568627451, 0.8509803921568627], RGBColor[0.6705882352941176, 0.9019607843137255, 0.],
    RGBColor[0.5294117647058824, 0.7686274509803922, 0.4666666666666667], RGBColor[0.7333333333333333, 0.5607843137254902, 0.8549019607843137], RGBColor[0.4117647058823529, 0.9058823529411765, 0.9607843137254902], RGBColor[0.7843137254901961, 0.9803921568627451, 0.7490196078431373], RGBColor[0.9019607843137255, 0., 0.6666666666666666], RGBColor[0.011764705882352941`, 0.3411764705882353, 0.00392156862745098], RGBColor[0.596078431372549, 0.8980392156862745, 0.], RGBColor[0.25882352941176473`, 0.403921568627451, 0.], RGBColor[0.6588235294117647, 0., 0.], RGBColor[0.18823529411764706`, 0.2901960784313726, 0.], RGBColor[0.5529411764705883, 0.7568627450980392, 0.2196078431372549], RGBColor[0.16862745098039217`, 0.5294117647058824, 0.13333333333333333`], RGBColor[0.7215686274509804, 0.3686274509803922, 0.27450980392156865`], RGBColor[0.8352941176470589, 0.3137254901960784, 0.38823529411764707`], RGBColor[0.7764705882352941, 0.2235294117647059, 0.00392156862745098], RGBColor[0.6588235294117647, 0., 0.], RGBColor[0.07450980392156863, 0.9294117647058824, 0.], RGBColor[0.6588235294117647, 0., 0.],
    RGBColor[0.7098039215686275, 0.8784313725490196, 0.0392156862745098], RGBColor[0.30196078431372547`, 0.9019607843137255, 0.], RGBColor[0.14901960784313725`, 0.4549019607843137, 0.], RGBColor[0.7490196078431373, 0.6352941176470588, 0.26666666666666666`], RGBColor[0.7803921568627451, 0.24705882352941178`, 0.28627450980392155`], RGBColor[0.6549019607843137, 0.8627450980392157, 0.984313725490196], RGBColor[0.4196078431372549, 0.8274509803921568, 0.9803921568627451], RGBColor[0.4470588235294118, 0., 0.], RGBColor[0.14901960784313725`, 0.4549019607843137, 0.], RGBColor[0.2980392156862745, 0.45098039215686275`, 0.], RGBColor[0.2784313725490196, 0.7176470588235294, 0.], RGBColor[0.35294117647058826`, 0.6470588235294118, 0.], RGBColor[0.2980392156862745, 0.32941176470588235`, 0.], RGBColor[0.14901960784313725`, 0.4549019607843137, 0.], RGBColor[0.29411764705882354`, 0.8392156862745098, 0.44313725490196076`], RGBColor[0.7294117647058823, 0.8901960784313725, 0.24705882352941178`], RGBColor[0.9019607843137255, 0., 0.6666666666666666], RGBColor[0.14901960784313725`, 0.4549019607843137, 0.],
    RGBColor[0.35294117647058826`, 0.6470588235294118, 0.], RGBColor[0.9019607843137255, 0., 0.6666666666666666], RGBColor[0.788235294117647, 0.6705882352941176, 0.09019607843137255], RGBColor[0.14901960784313725`, 0.45098039215686275`, 0.], RGBColor[0.30196078431372547`, 0.9019607843137255, 0.], RGBColor[0.3176470588235294, 0.6039215686274509, 0.6705882352941176], RGBColor[0.07450980392156863, 0.9294117647058824, 0.], RGBColor[1., 0.6666666666666666, 0.00392156862745098], RGBColor[0.2980392156862745, 0.45098039215686275`, 0.], RGBColor[0.7294117647058823, 0.2901960784313726, 0.34509803921568627`], RGBColor[0.9764705882352941, 0.6431372549019608, 0.3803921568627451], RGBColor[0.4392156862745098, 0.6588235294117647, 0.], RGBColor[0.6039215686274509, 0.7019607843137254, 0.5450980392156862], RGBColor[0.14901960784313725`, 0.4549019607843137, 0.], RGBColor[0.615686274509804, 0.9803921568627451, 0.3803921568627451], RGBColor[0.3843137254901961, 0.9019607843137255, 0.3333333333333333], RGBColor[0.9607843137254902, 0.4588235294117647, 0.34509803921568627`], RGBColor[0.14901960784313725`, 0.47843137254901963`, 0.0392156862745098],
    RGBColor[0.9882352941176471, 0.8470588235294118, 0.26666666666666666`], RGBColor[0.9529411764705882, 0.9882352941176471, 0.28627450980392155`], RGBColor[0.8117647058823529, 0.6313725490196078, 0.28627450980392155`], RGBColor[0.9882352941176471, 0.7803921568627451, 0.23921568627450981`], RGBColor[0.3764705882352941, 0.6509803921568628, 0.36470588235294116`], RGBColor[0.8588235294117647, 0.6588235294117647, 0.34901960784313724`], RGBColor[0.7333333333333333, 0.4823529411764706, 0.23921568627450981`], RGBColor[0.7019607843137254, 0.5058823529411764, 0.3764705882352941], RGBColor[0.4235294117647059, 0.6588235294117647, 0.7686274509803922], RGBColor[0.4588235294117647, 0.7607843137254902, 0.00784313725490196], RGBColor[0.8470588235294118, 0.4196078431372549, 0.25882352941176473`], RGBColor[0.4392156862745098, 0.6588235294117647, 0.], RGBColor[0.5098039215686274, 0.9450980392156862, 0.47058823529411764`], RGBColor[0.14901960784313725`, 0.4549019607843137, 0.], RGBColor[0.35294117647058826`, 0.7490196078431373, 0.615686274509804], RGBColor[0.35294117647058826`, 0.8352941176470589, 0.7137254901960784], RGBColor[0.6823529411764706, 0.596078431372549, 0.8784313725490196], RGBColor[0.054901960784313725`, 0.8392156862745098, 0.17647058823529413`],
    RGBColor[0.5607843137254902, 0.9882352941176471, 0.49019607843137253`], RGBColor[0.47843137254901963`, 0.8313725490196079, 0.9686274509803922], RGBColor[0.4235294117647059, 0.5803921568627451, 0.], RGBColor[0.9098039215686274, 0.9882352941176471, 0.4666666666666667], RGBColor[0.2784313725490196, 0.7176470588235294, 0.], RGBColor[0.14901960784313725`, 0.4549019607843137, 0.], RGBColor[0.14901960784313725`, 0.4549019607843137, 0.], RGBColor[0.7725490196078432, 0.9490196078431372, 0.13725490196078433`], RGBColor[0.6901960784313725, 0.15294117647058825`, 0.27058823529411763`], RGBColor[0.1450980392156863, 0.5843137254901961, 0.], RGBColor[0.35294117647058826`, 0.6470588235294118, 0.], RGBColor[0.4392156862745098, 0.6588235294117647, 0.], RGBColor[0.4117647058823529, 0.7411764705882353, 0.20392156862745098`], RGBColor[0.5725490196078431, 0.45098039215686275`, 0.8588235294117647], RGBColor[0.9019607843137255, 0.596078431372549, 0.], RGBColor[0.47058823529411764`, 0.9411764705882353, 0.3254901960784314], RGBColor[0.32941176470588235`, 0.8, 0.07450980392156863], RGBColor[0.13725490196078433`, 0.8588235294117647, 0.00392156862745098],
    RGBColor[0.596078431372549, 0.8980392156862745, 0.], RGBColor[0.5176470588235295, 0.7019607843137254, 0.09803921568627451], RGBColor[0.30196078431372547`, 0.4549019607843137, 0.00392156862745098], RGBColor[0., 0.2627450980392157, 0.], RGBColor[0.984313725490196, 0.792156862745098, 0.28627450980392155`], RGBColor[0.35294117647058826`, 0.6470588235294118, 0.], RGBColor[0.011764705882352941`, 0.3411764705882353, 0.00392156862745098], RGBColor[0.2196078431372549, 0.6549019607843137, 0.], RGBColor[0.803921568627451, 0.6901960784313725, 0.8784313725490196], RGBColor[0.9686274509803922, 0.6941176470588235, 0.3215686274509804], RGBColor[0.7058823529411765, 0.23921568627450981`, 0.2549019607843137], RGBColor[0.6745098039215687, 0.4196078431372549, 0.9294117647058824], RGBColor[0.9019607843137255, 0.596078431372549, 0.], RGBColor[0.9490196078431372, 0.6862745098039216, 0.3686274509803922], RGBColor[0.4392156862745098, 0.6588235294117647, 0.], RGBColor[0.16862745098039217`, 0.5294117647058824, 0.13333333333333333`], RGBColor[0.5372549019607843, 0.9490196078431372, 0.3803921568627451], RGBColor[0.45098039215686275`, 0.8549019607843137, 0.39215686274509803`],
    RGBColor[0.35294117647058826`, 0.6470588235294118, 0.], RGBColor[0.984313725490196, 0.9882352941176471, 0.34509803921568627`], RGBColor[0.8745098039215686, 0.4470588235294118, 1.], RGBColor[0.3411764705882353, 0.9098039215686274, 0.2627450980392157], RGBColor[0., 0.45098039215686275`, 0.2980392156862745], RGBColor[0.4235294117647059, 0.5803921568627451, 0.], RGBColor[0.21176470588235294`, 0.788235294117647, 0.], RGBColor[0.2980392156862745, 0.45098039215686275`, 0.], RGBColor[0.9058823529411765, 0.7411764705882353, 0.2], RGBColor[0.5450980392156862, 0.788235294117647, 0.4], RGBColor[0.14901960784313725`, 0.4549019607843137, 0.], RGBColor[0.6588235294117647, 0.4392156862745098, 0.00392156862745098], RGBColor[0.596078431372549, 0.8980392156862745, 0.], RGBColor[0.34901960784313724`, 0.7058823529411765, 0.6862745098039216], RGBColor[0.7098039215686275, 0.48627450980392156`, 0.2784313725490196], RGBColor[0.4235294117647059, 0.5803921568627451, 0.], RGBColor[0.35294117647058826`, 0.8705882352941177, 0.788235294117647], RGBColor[0.5137254901960784, 0.8156862745098039, 0.01568627450980392],
    RGBColor[0.35294117647058826`, 0.6470588235294118, 0.], RGBColor[0.8784313725490196, 0.6901960784313725, 0.4392156862745098], RGBColor[0.30196078431372547`, 0.6509803921568628, 0.7215686274509804], RGBColor[0.4627450980392157, 0.7098039215686275, 0.054901960784313725`], RGBColor[0.4235294117647059, 0.5803921568627451, 0.], RGBColor[0.35294117647058826`, 0.6470588235294118, 0.], RGBColor[0.3254901960784314, 0.6784313725490196, 0.15294117647058825`], RGBColor[0.7019607843137254, 0.9882352941176471, 0.3254901960784314], RGBColor[0.8117647058823529, 0.4823529411764706, 0.00392156862745098], RGBColor[0.2627450980392157, 0.611764705882353, 0.8313725490196079], RGBColor[0.9921568627450981, 0.5882352941176471, 0.3568627450980392], RGBColor[0.41568627450980394`, 0.7803921568627451, 0.0196078431372549], RGBColor[0.41568627450980394`, 0.5372549019607843, 0.6509803921568628], RGBColor[0.9294117647058824, 0.9921568627450981, 0.4745098039215686], RGBColor[0.45098039215686275`, 0.4549019607843137, 0.], RGBColor[0.5333333333333333, 0.16470588235294117`, 0.7843137254901961], RGBColor[0.9882352941176471, 0.9176470588235294, 0.24313725490196078`], RGBColor[0.4, 0.9882352941176471, 0.2627450980392157],
    RGBColor[0.8588235294117647, 0.8588235294117647, 0.], RGBColor[0.5333333333333333, 0.16470588235294117`, 0.7843137254901961], RGBColor[0.39215686274509803`, 0.8588235294117647, 0.36470588235294116`], RGBColor[0.6823529411764706, 0.8117647058823529, 0.39215686274509803`], RGBColor[0.49411764705882355`, 0.27450980392156865`, 0.9137254901960784], RGBColor[0.9490196078431372, 0.7137254901960784, 0.32941176470588235`], RGBColor[0.9647058823529412, 0.807843137254902, 0.3607843137254902], RGBColor[1., 0.8274509803921568, 0.5019607843137255], RGBColor[1., 0.9215686274509803, 0.7450980392156863], RGBColor[0.24313725490196078`, 0.8705882352941177, 0.3843137254901961], RGBColor[0.8901960784313725, 0.6509803921568628, 0.3254901960784314], RGBColor[0.3686274509803922, 0.611764705882353, 0.7529411764705882], RGBColor[0.30196078431372547`, 0.9019607843137255, 0.], RGBColor[0.39215686274509803`, 0.8705882352941177, 0.8901960784313725], RGBColor[0.5647058823529412, 0.6392156862745098, 0.2901960784313726], RGBColor[0.6745098039215687, 0.7568627450980392, 0.24313725490196078`], RGBColor[0.4392156862745098, 0.6588235294117647, 0.], RGBColor[0.6627450980392157, 0.2196078431372549, 0.],
    RGBColor[0.6588235294117647, 0.4392156862745098, 0.00392156862745098], RGBColor[0.6941176470588235, 0.7686274509803922, 0.11372549019607843`], RGBColor[0.6, 0.7411764705882353, 0.0196078431372549], RGBColor[0.21568627450980393`, 0.5607843137254902, 0.3215686274509804], RGBColor[0.3411764705882353, 0.6549019607843137, 0.7058823529411765], RGBColor[0.3686274509803922, 0.9019607843137255, 0.7529411764705882], RGBColor[0.4392156862745098, 0.6588235294117647, 0.], RGBColor[0.07450980392156863, 0.9294117647058824, 0.], RGBColor[0.14901960784313725`, 0.4549019607843137, 0.], RGBColor[0.13725490196078433`, 0.8588235294117647, 0.00392156862745098], RGBColor[0.7686274509803922, 0.5333333333333333, 0.19607843137254902`]},
  {"Adelie Land tundra", "Admiralty Islands lowland rain forests",
    "Aegean and Western Turkey sclerophyllous and mixed forests",
    "Afghan Mountains semi-desert", "Ahklun and Kilbuck Upland Tundra",
    "Al-Hajar foothill xeric woodlands and shrublands",
    "Al-Hajar montane woodlands and shrublands",
    "Alai-Western Tian Shan steppe", "Alashan Plateau semi-desert",
    "Alaska-St. Elias Range tundra", "Alaska Peninsula montane taiga",
    "Albany thickets", "Alberta-British Columbia foothills forests",
    "Albertine Rift montane forests", "Aldabra Island xeric scrub",
    "Aleutian Islands tundra", "Allegheny Highlands forests",
    "Alps conifer and mixed forests", "Altai alpine meadow and tundra",
    "Altai montane forest and forest steppe", "Altai steppe and semi-desert",
    "Alto Paraná Atlantic forests",
    "Amazon-Orinoco-Southern Caribbean mangroves",
    "Amsterdam-Saint Paul Islands temperate grasslands", "Amur meadow steppe",
    "Anatolian conifer and deciduous mixed forests",
    "Andaman Islands rain forests", "Angolan montane forest-grassland",
    "Angolan mopane woodlands", "Angolan scarp savanna and woodlands",
    "Angolan wet miombo woodlands", "Antipodes Subantarctic Islands tundra",
    "Appalachian-Blue Ridge forests", "Appalachian mixed mesophytic forests",
    "Appalachian Piedmont forests", "Appenine deciduous montane forests",
    "Apure-Villavicencio dry forests", "Arabian sand desert",
    "Araucaria moist forests", "Araya and Paria xeric scrub",
    "Arctic coastal tundra", "Russian Arctic desert",
    "Arctic foothills tundra", "Arizona Mountains forests",
    "Arnhem Land tropical savanna", "Ascension scrub and grasslands",
    "Atacama desert", "Atlantic Coast restingas",
    "Saharan Atlantic coastal desert", "Atlantic coastal pine barrens",
    "Congolian coastal forests", "European Atlantic mixed forests",
    "Australian Alps montane grasslands",
    "Azerbaijan shrub desert and steppe", "Azores temperate mixed forests",
    "Badghyz and Karabil semi-desert", "Bahamian-Antillean mangroves",
    "Bahia coastal forests", "Bahia interior forests",
    "Baja California desert", "Bajío dry forests", "Balkan mixed forests",
    "Balsas dry forests", "Baltic mixed forests",
    "Baluchistan xeric woodlands",
    "Banda Sea Islands moist deciduous forests", "Belizian pine savannas",
    "Beni savanna", "Russian Bering tundra", "Beringia lowland tundra",
    "Beringia upland tundra", "Bermuda subtropical conifer forests",
    "Biak-Numfoor rain forests", "Blue Mountains forests",
    "Bohai Sea saline meadow", "Bolivian montane dry forests",
    "Bolivian Yungas", "Borneo lowland rain forests",
    "Borneo peat swamp forests", "Brahmaputra Valley semi-evergreen forests",
    "Brigalow tropical savanna", "British Columbia coastal conifer forests",
    "Brooks-British Range tundra", "Buru rain forests", "Caatinga",
    "Caatinga Enclaves moist forests", "Caledon conifer forests",
    "California Central Valley grasslands",
    "California coastal sage and chaparral",
    "California interior chaparral and woodlands",
    "California montane chaparral and woodlands",
    "Cameroon Highlands forests", "Campos Rupestres montane savanna",
    "Canadian Aspen forests and parklands", "Canadian Low Arctic tundra",
    "Canary Islands dry woodlands and forests", "Cantabrian mixed forests",
    "Canterbury-Otago tussock grasslands", "Cape Verde Islands dry forests",
    "Cape York Peninsula tropical savanna", "Caqueta moist forests",
    "Cardamom Mountains rain forests", "Caribbean shrublands",
    "Carnarvon xeric shrublands", "Carolines tropical moist forests",
    "Carpathian montane forests", "Carpentaria tropical savanna",
    "Caspian Hyrcanian mixed forests", "Caspian lowland desert",
    "Catatumbo moist forests", "Cauca Valley dry forests",
    "Cauca Valley montane forests", "Caucasus mixed forests",
    "Cayos Miskitos-San Andrés and Providencia moist forests",
    "Celtic broadleaf forests", "Central Afghan Mountains xeric woodlands",
    "Central African mangroves", "Central American Atlantic moist forests",
    "Central American dry forests", "Central American montane forests",
    "Central American pine-oak forests", "Central Anatolian steppe",
    "Central Anatolian steppe and woodlands",
    "Central-Southern Cascades Forests",
    "Central-Southern US mixed grasslands", "Central Andean dry puna",
    "Central Andean puna", "Central Andean wet puna",
    "Central Asian northern desert", "Central Asian riparian woodlands",
    "Central Asian southern desert",
    "Central British Columbia Mountain forests", "Central bushveld",
    "Central Canadian Shield forests",
    "Central China Loess Plateau mixed forests",
    "Central Congolian lowland forests",
    "Central Deccan Plateau dry deciduous forests",
    "Central European mixed forests",
    "Central US forest-grasslands transition",
    "Central Indochina dry forests", "Central Korean deciduous forests",
    "Central Mexican matorral", "Central Pacific Northwest coastal forests",
    "Central Persian desert basins",
    "Central Polynesian tropical moist forests",
    "Central Range Papuan montane rain forests",
    "Papuan Central Range sub-alpine grasslands",
    "Central Ranges xeric scrub", "Central South Antarctic Peninsula tundra",
    "Central Tallgrass prairie", "Central Tibetan Plateau alpine steppe",
    "Central Zambezian wet miombo woodlands", "Cerrado",
    "Changbai Mountains mixed forests", "Changjiang Plain evergreen forests",
    "Chao Phraya freshwater swamp forests",
    "Chao Phraya lowland moist deciduous forests",
    "Chatham Island temperate forests", "Cherskii-Kolyma mountain tundra",
    "Chhota-Nagpur dry deciduous forests", "Chiapas Depression dry forests",
    "Chiapas montane forests", "Chihuahuan desert", "Chilean Matorral",
    "Chimalapas montane forests", "Chin Hills-Arakan Yoma montane forests",
    "Chiquitano dry forests", "Chocó-Darién moist forests",
    "Christmas and Cocos Islands tropical forests",
    "Chukchi Peninsula tundra", "Clipperton Island shrub and grasslands",
    "Cocos Island moist forests", "Colorado Plateau shrublands",
    "Colorado Rockies forests", "Comoros forests", "Cook Inlet taiga",
    "Cook Islands tropical moist forests", "Coolgardie woodlands",
    "Copper Plateau taiga", "Cordillera Central páramo",
    "Cordillera de Merida páramo", "Cordillera La Costa montane forests",
    "Cordillera Oriental montane forests",
    "Corsican montane broadleaf and mixed forests",
    "Costa Rican seasonal moist forests", "Crete Mediterranean forests",
    "Crimean Submediterranean forest complex",
    "Cross-Niger transition forests", "Cross-Sanaga-Bioko coastal forests",
    "Cross-Timbers savanna-woodland", "Cuban cactus scrub",
    "Cuban dry forests", "Cuban moist forests", "Cuban pine forests",
    "Cuban wetlands", "Cyprus Mediterranean forests",
    "Da Hinggan-Dzhagdy Mountains conifer forests",
    "Daba Mountains evergreen forests", "Daurian forest steppe",
    "Davis Highlands tundra", "Deccan thorn scrub forests",
    "Dinaric Mountains mixed forests", "Djibouti xeric shrublands",
    "Drakensberg Escarpment savanna and thicket", "Drakensberg grasslands",
    "Rock and Ice", "Dry Chaco", "East Afghan montane conifer forests",
    "East African halophytics", "East African mangroves",
    "East Antarctic tundra", "East Arabian fog shrublands and sand desert",
    "East Central Texas forests", "East Deccan dry-evergreen forests",
    "East European forest steppe", "East Sahara Desert",
    "East Saharan montane xeric woodlands", "East Siberian taiga",
    "East Sudanian savanna", "Eastern Anatolian deciduous forests",
    "Eastern Anatolian montane steppe", "Eastern Australia mulga shrublands",
    "Eastern Australian temperate forests", "Eastern Canadian forests",
    "Eastern Canadian Shield taiga", "Eastern Cascades forests",
    "Eastern Congolian swamp forests",
    "Eastern Cordillera Real montane forests",
    "Eastern Canadian Forest-Boreal transition", "Eastern Gobi desert steppe",
    "Eastern Great Lakes lowland forests", "Eastern Guinean forests",
    "East Deccan moist deciduous forests",
    "Eastern Himalayan alpine shrub and meadows",
    "Eastern Himalayan broadleaf forests",
    "Eastern Himalayan subalpine conifer forests",
    "Eastern Java-Bali montane rain forests",
    "Eastern Java-Bali rain forests",
    "Eastern Mediterranean conifer-broadleaf forests",
    "Eastern Micronesia tropical moist forests",
    "Eastern Panamanian montane forests", "Ecuadorian dry forests",
    "Edwards Plateau savanna", "Einasleigh upland savanna",
    "Elburz Range forest steppe", "Ellsworth Land tundra",
    "Ellsworth Mountains tundra", "Emin Valley steppe", "Enderby Land tundra",
    "English Lowlands beech forests", "Enriquillo wetlands",
    "Eritrean coastal desert", "Esperance mallee", "Espinal",
    "Ethiopian montane forests", "Ethiopian montane grasslands and woodlands",
    "Ethiopian montane moorlands", "Etosha Pan halophytics",
    "Euxine-Colchic broadleaf forests", "Everglades flooded grasslands",
    "Eyre and York mallee", "Faroe Islands boreal grasslands",
    "Fernando de Noronha-Atol das Rocas moist forests",
    "Fiji tropical dry forests", "Fiji tropical moist forests",
    "Fiordland temperate forests", "Flinders-Lofty montane woodlands",
    "Flint Hills tallgrass prairie",
    "Fraser Plateau and Basin conifer forests", "Fynbos shrubland",
    "Galápagos Islands xeric scrub", "Gariep Karoo",
    "Ghorat-Hazarajat alpine meadow", "Gibson desert",
    "Gissaro-Alai open woodlands", "Godavari-Krishna mangroves",
    "Gobi Lakes Valley desert steppe", "Granitic Seychelles forests",
    "Great Basin montane forests", "Great Basin shrub steppe",
    "Great Lakes Basin desert steppe", "Great Sandy-Tanami desert",
    "Great Victoria desert", "Greater Negros-Panay rain forests",
    "Guajira-Barranquilla xeric scrub", "Guayaquil flooded grasslands",
    "Guianan freshwater swamp forests", "Guianan Highlands moist forests",
    "Guianan lowland moist forests", "Guianan piedmont moist forests",
    "Guianan savanna", "Guinean forest-savanna", "Guinean mangroves",
    "Guinean montane forests", "Guizhou Plateau broadleaf and mixed forests",
    "Gulf of California xeric scrub", "Gulf of St. Lawrence lowland forests",
    "Gurupa várzea", "Hainan Island monsoon rain forests",
    "Halmahera rain forests", "Hampton mallee and woodlands",
    "Hawai'i tropical dry forests", "Hawai'i tropical high shrublands",
    "Hawai'i tropical low shrublands", "Hawai'i tropical moist forests",
    "Helanshan montane conifer forests",
    "Hengduan Mountains subalpine conifer forests",
    "Canadian High Arctic tundra", "High Monte", "Highveld grasslands",
    "Himalayan subtropical broadleaf forests",
    "Himalayan subtropical pine forests", "Hindu Kush alpine meadow",
    "Hispaniolan dry forests", "Hispaniolan moist forests",
    "Hispaniolan pine forests", "Hobyo grasslands and shrublands",
    "Hokkaido deciduous forests", "Hokkaido montane conifer forests",
    "Honshu alpine conifer forests", "Horn of Africa xeric bushlands",
    "Huang He Plain mixed forests", "Humid Chaco", "Humid Pampas",
    "Huon Peninsula montane rain forests", "Iberian conifer forests",
    "Iberian sclerophyllous and semi-deciduous forests",
    "Iceland boreal birch forests and alpine tundra",
    "Illyrian deciduous forests", "Indochina mangroves",
    "Indus River Delta-Arabian Sea mangroves", "Indus Valley desert",
    "Inner Niger Delta flooded savanna",
    "Interior Alaska-Yukon lowland taiga",
    "Interior Plateau US Hardwood Forests",
    "Interior Yukon-Alaska alpine tundra", "Iquitos várzea",
    "Irrawaddy dry forests", "Irrawaddy freshwater swamp forests",
    "Irrawaddy moist deciduous forests", "Islas Revillagigedo dry forests",
    "Isthmian-Atlantic moist forests", "Isthmian-Pacific moist forests",
    "Italian sclerophyllous and semi-deciduous forests",
    "Itigi-Sumbu thicket", "Jalisco dry forests", "Jamaican dry forests",
    "Jamaican moist forests", "Japurá-Solimões-Negro moist forests",
    "Jarrah-Karri forest and shrublands",
    "Jian Nan subtropical evergreen forests", "Jos Plateau forest-grassland",
    "Juan Fernández Islands temperate forests", "Junggar Basin semi-desert",
    "Juruá-Purus moist forests", "Kalaallit Nunaat High Arctic tundra",
    "Kalahari Acacia woodlands", "Kalahari xeric savanna",
    "Kamchatka-Kurile meadows and sparse forests", "Kamchatka taiga",
    "Kaokoveld desert", "Karakoram-West Tibetan Plateau alpine steppe",
    "Kayah-Karen montane rain forests", "Kazakh forest steppe",
    "Kazakh semi-desert", "Kazakh steppe", "Kazakh upland steppe",
    "Kermadec Islands subtropical moist forests",
    "Khangai Mountains alpine meadow", "Khangai Mountains conifer forests",
    "Khathiar-Gir dry deciduous forests", "Kimberly tropical savanna",
    "Klamath-Siskiyou forests", "Knysna-Amatole montane forests",
    "Kola Peninsula tundra", "Kopet Dag semi-desert",
    "Kopet Dag woodlands and forest steppe",
    "Kuh Rud and Eastern Iran montane woodlands",
    "Kwazulu Natal-Cape coastal forests", "La Costa xeric shrublands",
    "Lake Chad flooded savanna", "Lara-Falcón dry forests",
    "Leeward Islands moist forests", "Lesser Sundas deciduous forests",
    "Limpopo lowveld", "Llanos", "Lord Howe Island subtropical forests",
    "Louisiade Archipelago rain forests", "Low Monte",
    "Lower Gangetic Plains moist deciduous forests",
    "Luang Prabang montane rain forests", "Luzon montane rain forests",
    "Luzon rain forests", "Luzon tropical pine forests",
    "Madagascar dry deciduous forests", "Madagascar ericoid thickets",
    "Madagascar humid forests", "Madagascar mangroves",
    "Madagascar spiny thickets", "Madagascar subhumid forests",
    "Madagascar succulent woodlands", "Madeira-Tapajós moist forests",
    "Madeira evergreen forests", "Magdalena-Urabá moist forests",
    "Magdalena Valley dry forests", "Magdalena Valley montane forests",
    "Magellanic subpolar forests", "Makgadikgadi halophytics",
    "Malabar Coast moist forests",
    "Maldives-Lakshadweep-Chagos Archipelago tropical moist forests",
    "Malpelo Island xeric scrub", "Manchurian mixed forests",
    "Mandara Plateau woodlands", "Maputaland coastal forests and woodlands",
    "Maracaibo dry forests", "Marajó várzea", "Maranhão Babaçu forests",
    "Marañón dry forests", "Marianas tropical dry forests",
    "Marquesas tropical moist forests",
    "Masai xeric grasslands and shrublands", "Mascarene forests",
    "Mato Grosso tropical dry forests",
    "Mediterranean Acacia-Argania dry woodlands and succulent thickets",
    "Mediterranean conifer and mixed forests",
    "Mediterranean dry woodlands and steppe",
    "Mediterranean High Atlas juniper steppe",
    "Mediterranean woodlands and forests", "Meghalaya subtropical forests",
    "Mentawai Islands rain forests", "Meseta Central matorral",
    "Mesoamerican Gulf-Caribbean mangroves", "Mesopotamian shrub desert",
    "Mid-Canada Boreal Plains forests", "Canadian Middle Arctic Tundra",
    "Mid-Atlantic US coastal savannas", "Midwest Canadian Shield forests",
    "Mindanao-Eastern Visayas rain forests", "Mindanao montane rain forests",
    "Mindoro rain forests", "Miskito pine forests",
    "Mississippi lowland forests", "Mitchell Grass Downs",
    "Mizoram-Manipur-Kachin rain forests", "Mojave desert",
    "Mongolian-Manchurian grassland",
    "Montana Valley and Foothill grasslands", "Monte Alegre várzea",
    "Motagua Valley thornscrub", "Mount Cameroon and Bioko montane forests",
    "Mulanje Montane forest-grassland", "Murray-Darling woodlands and mallee",
    "Muskwa-Slave Lake taiga", "Myanmar Coast mangroves",
    "Myanmar coastal rain forests", "Nama Karoo shrublands",
    "Namaqualand-Richtersveld steppe", "Namib Desert",
    "Namibian savanna woodlands",
    "Nansei Islands subtropical evergreen forests", "Napo moist forests",
    "Naracoorte woodlands", "Narmada Valley dry deciduous forests",
    "Nebraska Sand Hills mixed grasslands", "Negro-Branco moist forests",
    "Nelson Coast temperate forests", "Nenjiang River grassland",
    "New Britain-New Ireland lowland rain forests",
    "New Britain-New Ireland montane rain forests",
    "New Caledonia dry forests", "New Caledonia rain forests",
    "New England-Acadian forests", "New Guinea mangroves",
    "Nicobar Islands rain forests", "Niger Delta swamp forests",
    "Nigerian lowland forests", "Nihonkai evergreen forests",
    "Nihonkai montane deciduous forests", "Nile Delta flooded savanna",
    "Norfolk Island subtropical forests",
    "Northeast Antarctic Peninsula tundra",
    "Northwest Antarctic Peninsula tundra", "North Arabian desert",
    "North Arabian highland shrublands",
    "New Zealand North Island temperate forests",
    "North Saharan Xeric Steppe and Woodland",
    "Somali montane xeric woodlands",
    "North Tibetan Plateau-Kunlun Mountains alpine desert",
    "North Victoria Land tundra",
    "North Western Ghats moist deciduous forests",
    "North Western Ghats montane rain forests",
    "Northeast China Plain deciduous forests",
    "Northeast India-Myanmar pine forests",
    "Northeast Siberian coastal tundra", "Northeast Siberian taiga",
    "Northeast Brazil restingas", "Northeast Congolian lowland forests",
    "Northeast Himalayan subalpine conifer forests",
    "Northeast Spain and Southern France Mediterranean forests",
    "Northeast US Coastal forests",
    "Northern Acacia-Commiphora bushlands and thickets",
    "Northern Anatolian conifer and deciduous forests",
    "Northern Andean páramo", "Northern Annamites rain forests",
    "Northern California coastal forests", "Northern Canadian Shield taiga",
    "Northern Congolian Forest-Savanna", "North Deccan dry deciduous forests",
    "Northern Indochina subtropical forests",
    "Northern Khorat Plateau moist deciduous forests",
    "Northern Mesoamerican Pacific mangroves",
    "Northern New Guinea lowland rain and freshwater swamp forests",
    "Northern New Guinea montane rain forests", "Northern Shortgrass prairie",
    "Northern Swahili coastal forests", "Northern Tallgrass prairie",
    "Northern Thailand-Laos moist deciduous forests",
    "Northern Triangle subtropical forests",
    "Northern Triangle temperate forests",
    "Northern Vietnam lowland rain forests",
    "Northland temperate kauri forests", "Northwest Iberian montane forests",
    "Northwest Russian-Novaya Zemlya tundra",
    "Northwest Andean montane forests", "Northwest Congolian lowland forests",
    "Northwest Hawai'i scrub",
    "Northwestern Himalayan alpine shrub and meadows",
    "Aravalli west thorn scrub forests", "Novosibirsk Islands Arctic desert",
    "Nujiang Langcang Gorge alpine conifer and mixed forests",
    "Nullarbor Plains xeric shrublands",
    "Nyanga-Chimanimani Montane forest-grassland", "Oaxacan montane forests",
    "Ogasawara subtropical moist forests", "Ogilvie-MacKenzie alpine tundra",
    "Okanogan dry forests", "Okhotsk-Manchurian taiga",
    "Ordos Plateau steppe", "Orinoco Delta swamp forests", "Orinoco wetlands",
    "Orissa semi-evergreen forests", "Ozark Highlands mixed forests",
    "Ozark Mountain forests", "Pacific Coastal Mountain icefields and tundra",
    "Palau tropical moist forests", "Palawan rain forests", "Palouse prairie",
    "Pamir alpine desert and tundra", "Panamanian dry forests",
    "Pannonian mixed forests", "Pantanal", "Pantanos de Centla",
    "Pantepui forests & shrublands", "Paraguaná xeric scrub",
    "Paraná flooded savanna", "Paropamisus xeric woodlands",
    "Patagonian steppe", "Patía valley dry forests",
    "Peninsular Malaysian montane rain forests",
    "Peninsular Malaysian peat swamp forests",
    "Peninsular Malaysian rain forests", "Pernambuco coastal forests",
    "Pernambuco interior forests", "Peruvian Yungas",
    "Petén-Veracruz moist forests", "Pilbara shrublands",
    "Pindus Mountains mixed forests", "Piney Woods", "Po Basin mixed forests",
    "Pontic steppe", "Prince Charles Mountains tundra",
    "Puerto Rican dry forests", "Puerto Rican moist forests",
    "Puget lowland forests", "Purus-Madeira moist forests", "Purus várzea",
    "Pyrenees conifer and mixed forests", "Qaidam Basin semi-desert",
    "Qilian Mountains conifer forests", "Qilian Mountains subalpine meadows",
    "Qin Ling Mountains deciduous forests",
    "Qionglai-Minshan conifer forests", "Queensland tropical rain forests",
    "Rakiura Island temperate forests", "Rann of Kutch seasonal salt marsh",
    "Rapa Nui and Sala y Gómez subtropical forests",
    "Red River freshwater swamp forests", "Red Sea-Arabian Desert shrublands",
    "Red Sea coastal desert", "Red Sea mangroves",
    "Registan-North Pakistan sandy desert", "Renosterveld shrubland",
    "Richmond temperate forests", "Rio Negro campinarana",
    "Rodope montane mixed forests", "Rwenzori-Virunga montane moorlands",
    "Saharan halophytics", "Sahelian Acacia savanna", "Sakhalin Island taiga",
    "Samoan tropical moist forests",
    "San Félix-San Ambrosio Islands temperate forests",
    "San Lucan xeric scrub", "Santa Lucia Montane Chaparral & Woodlands",
    "Santa Marta montane forests", "Santa Marta páramo",
    "São Tomé, Príncipe, and Annobón forests", "Sarmatic mixed forests",
    "Sayan alpine meadows and tundra", "Sayan Intermontane steppe",
    "Sayan montane conifer forests", "Scandinavian and Russian taiga",
    "Scandinavian coastal conifer forests",
    "Scandinavian Montane Birch forest and grasslands",
    "Scotia Sea Islands tundra", "Sechura desert",
    "Selenge-Orkhon forest steppe", "Seram rain forests",
    "Serengeti volcanic grasslands", "Serra do Mar coastal forests",
    "Sichuan Basin evergreen broadleaf forests",
    "Sierra de la Laguna dry forests", "Sierra de la Laguna pine-oak forests",
    "Sierra de los Tuxtlas", "Sierra Madre de Chiapas moist forests",
    "Sierra Madre de Oaxaca pine-oak forests",
    "Sierra Madre del Sur pine-oak forests",
    "Sierra Madre Occidental pine-oak forests",
    "Sierra Madre Oriental pine-oak forests", "Sierra Nevada forests",
    "Simpson desert", "Sinaloan dry forests", "Sinú Valley dry forests",
    "Snake-Columbia shrub steppe", "Society Islands tropical moist forests",
    "Socotra Island xeric shrublands", "Solimões-Japurá moist forests",
    "Solomon Islands rain forests",
    "Somali Acacia-Commiphora bushlands and thickets",
    "Sonoran-Sinaloan subtropical dry forest", "Sonoran desert",
    "South American Pacific mangroves", "South Antarctic Peninsula tundra",
    "South Apennine mixed montane forests", "South Central Rockies forests",
    "South China-Vietnam subtropical evergreen forests",
    "South China Sea Islands", "South Deccan Plateau dry deciduous forests",
    "South Iran Nubo-Sindian desert and semi-desert",
    "New Zealand South Island montane grasslands",
    "New Zealand South Island temperate forests",
    "South Orkney Islands tundra", "South Sahara desert",
    "South Siberian forest steppe", "South Taiwan monsoon rain forests",
    "South Victoria Land tundra",
    "South Western Ghats moist deciduous forests",
    "South Western Ghats montane rain forests",
    "Southeast Australia temperate forests",
    "Southeast Australia temperate savanna",
    "Southeast Tibet shrublands and meadows",
    "Southeast US mixed woodlands and savannas",
    "Southeast US conifer savannas", "Southeast Iberian shrubs and woodlands",
    "Southeast Indochina dry evergreen forests",
    "Southeast Papuan rain forests",
    "Southern Acacia-Commiphora bushlands and thickets",
    "Southern Africa mangroves",
    "Southern Anatolian montane conifer and deciduous forests",
    "Southern Andean steppe", "Southern Andean Yungas",
    "Southern Annamites montane rain forests",
    "Southern Atlantic Brazilian mangroves",
    "Southern Cone Mesopotamian savanna", "Southern Congolian forest-savanna",
    "Southern Great Lakes forests", "Southern Hudson Bay taiga",
    "Southern Indian Ocean Islands tundra",
    "Southern Korea evergreen forests",
    "Southern Mesoamerican Pacific mangroves",
    "Southern New Guinea freshwater swamp forests",
    "Southern New Guinea lowland rain forests",
    "Southern Pacific dry forests", "Southern Rift Montane forest-grassland",
    "Southern Swahili coastal forests and woodlands",
    "Southern Vietnam lowland dry forests", "Southwest Amazon moist forests",
    "Southwest Arabian Escarpment shrublands and woodlands",
    "Southwest Arabian highland xeric scrub", "Southwest Australia savanna",
    "Southwest Australia woodlands",
    "Southwest Borneo freshwater swamp forests",
    "Southwest Iberian Mediterranean sclerophyllous and mixed forests",
    "Sri Lanka dry-zone dry evergreen forests",
    "Sri Lanka lowland rain forests", "Sri Lanka montane rain forests",
    "St. Peter and St. Paul Rocks", "Succulent Karoo xeric shrublands",
    "Sudd flooded grasslands", "Suiphun-Khanka meadows and forest meadows",
    "Sulaiman Range alpine meadows", "Sulawesi montane rain forests",
    "Sulu Archipelago rain forests", "Sumatran freshwater swamp forests",
    "Sumatran lowland rain forests", "Sumatran montane rain forests",
    "Sumatran peat swamp forests", "Sumatran tropical pine forests",
    "Sumba deciduous forests", "Sunda Shelf mangroves",
    "Sundaland heath forests", "Sundarbans freshwater swamp forests",
    "Sundarbans mangroves", "Syrian xeric grasslands and shrublands",
    "Taiheiyo evergreen forests", "Taiheiyo montane deciduous forests",
    "Taimyr-Central Siberian tundra", "Taiwan subtropical evergreen forests",
    "Taklimakan desert", "Talamancan montane forests", "Tamaulipan matorral",
    "Tamaulipan mezquital", "Tapajós-Xingu moist forests",
    "Tarim Basin deciduous forests and steppe",
    "Tasmanian Central Highland forests", "Tasmanian temperate forests",
    "Tasmanian temperate rain forests", "Tehuacán Valley matorral",
    "Tenasserim-South Thailand semi-evergreen rain forests",
    "Terai-Duar savanna and grasslands", "Texas blackland prairies",
    "Thar desert", "Tian Shan foothill arid steppe",
    "Tian Shan montane conifer forests",
    "Tian Shan montane steppe and meadows",
    "Tibesti-Jebel Uweinat montane xeric woodlands",
    "Tibetan Plateau alpine shrublands and meadows",
    "Tigris-Euphrates alluvial salt marsh",
    "Timor and Wetar deciduous forests", "Tirari-Sturt stony desert",
    "Tongan tropical moist forests", "Tonle Sap-Mekong peat swamp forests",
    "Tonle Sap freshwater swamp forests", "Torngat Mountain tundra",
    "Trans-Baikal Bald Mountain tundra", "Trans-Baikal conifer forests",
    "Trans-Mexican Volcanic Belt pine-oak forests",
    "Trans Fly savanna and grasslands", "Transantarctic Mountains tundra",
    "Trinidad and Tobago moist forest",
    "Tristan Da Cunha-Gough Islands shrub and grasslands",
    "Trobriand Islands rain forests", "Tuamotu tropical moist forests",
    "Tubuai tropical moist forests", "Tumbes-Piura dry forests",
    "Tyrrhenian-Adriatic sclerophyllous and mixed forests",
    "Uatumã-Trombetas moist forests", "Ucayali moist forests",
    "Upper Gangetic Plains moist deciduous forests",
    "Upper Midwest US forest-savanna transition",
    "Urals montane forest and taiga", "Uruguayan savanna",
    "Ussuri broadleaf and mixed forests", "Valdivian temperate forests",
    "Vanuatu rain forests", "Venezuelan Andes montane forests",
    "Veracruz dry forests", "Veracruz moist forests",
    "Veracruz montane forests", "Victoria Plains tropical savanna",
    "Vogelkop-Aru lowland rain forests", "Vogelkop montane rain forests",
    "Wasatch and Uinta montane forests", "Watson Highlands taiga",
    "West Sahara desert", "West Saharan montane xeric woodlands",
    "West Siberian taiga", "West Sudanian savanna",
    "Western Australian Mulga shrublands", "Western Congolian swamp forests",
    "Western Ecuador moist forests", "Western European broadleaf forests",
    "Western Great Lakes forests", "Western Guinean lowland forests",
    "Western Gulf coastal grasslands",
    "Western Himalayan alpine shrub and meadows",
    "Western Himalayan broadleaf forests",
    "Western Himalayan subalpine conifer forests",
    "Western Java montane rain forests", "Western Java rain forests",
    "Western Polynesian tropical moist forests", "Western shortgrass prairie",
    "Western Siberian hemiboreal forests", "Westland temperate forests",
    "Willamette Valley oak savanna", "Windward Islands moist forests",
    "Wrangel Island Arctic desert", "Wyoming Basin shrub steppe",
    "Xingu-Tocantins-Araguaia moist forests", "Yamal-Gydan tundra",
    "Yap tropical dry forests", "Yapen rain forests",
    "Yarlung Zanbo arid steppe", "Yellow Sea saline meadow",
    "Yucatán dry forests", "Yucatán moist forests",
    "Yunnan Plateau subtropical evergreen forests",
    "Zagros Mountains forest steppe", "Zambezian-Limpopo mixed woodlands",
    "Zambezian Baikiaea woodlands", "Zambezian coastal flooded savanna",
    "Dry miombo woodlands", "Zambezian evergreen dry forests",
    "Zambezian flooded grasslands", "Zambezian mopane woodlands",
    "Brazilian Atlantic dry forests", "Northern Cordillera forests",
    "St. Helena scrub and woodlands", "Victoria Basin forest-savanna",
    "Western Congolian forest-savanna", "East African montane moorlands",
    "Queen Charlotte Islands conifer forests",
    "Northern Pacific Alaskan coastal forests", "Northwest Territories taiga",
    "Southwest Arabian coastal xeric shrublands",
    "Arabian-Persian Gulf coastal plain desert",
    "South Arabian plains and plateau desert", "Arabian desert",
    "Bahamian pineyards", "Ile Europa and Bassas da India xeric scrub",
    "Kamchatka tundra", "Tocantins/Pindare moist forests",
    "Kalaallit Nunaat Arctic steppe", "North Cascades conifer forests",
    "Northern Rockies conifer forests",
    "Trindade-Martin Vaz Islands tropical forests",
    "Southwest Arabian montane woodlands and grasslands",
    "South Arabian fog woodlands, shrublands, and dune",
    "Trinidad and Tobago dry forest", "Lesser Antillean dry forests",
    "North Atlantic moist mixed forests", "Dronning Maud Land tundra",
    "Marie Byrd Land tundra", "Sulawesi lowland rain forests",
    "East African montane forests", "Eastern Arc forests",
    "Borneo montane rain forests", "Kinabalu montane alpine meadows"}],
  "MajorBiomes" -> SwatchLegend[
  {RGBColor[0.6196078431372549, 0.8431372549019608, 0.7607843137254902], RGBColor[0.2196078431372549, 0.6549019607843137, 0.], RGBColor[0.996078431372549, 0., 0.], RGBColor[0.8, 0.403921568627451, 0.403921568627451], RGBColor[0.996078431372549, 1., 0.45098039215686275`], RGBColor[0.47843137254901963`, 0.7137254901960784, 0.9607843137254902], RGBColor[0.27058823529411763`, 0.5372549019607843, 0.4392156862745098], RGBColor[0., 0.45098039215686275`, 0.2980392156862745], RGBColor[0.8392156862745098, 0.7647058823529411, 0.615686274509804], RGBColor[0.996078431372549, 0.00392156862745098, 0.7686274509803922], RGBColor[0.7450980392156863, 0.9058823529411765, 1.], RGBColor[0.996078431372549, 0.6666666666666666, 0.00392156862745098], RGBColor[0.8, 0.803921568627451, 0.396078431372549], RGBColor[0.5333333333333333, 0.807843137254902, 0.4], RGBColor[1., 0.9176470588235294, 0.6862745098039216]},
  {"Tundra", "Tropical & Subtropical Moist Broadleaf Forests",
    "Mediterranean Forests, Woodlands & Scrub", "Deserts & Xeric Shrublands",
    "Temperate Grasslands, Savannas & Shrublands", "Boreal Forests/Taiga",
    "Temperate Conifer Forests", "Temperate Broadleaf & Mixed Forests",
    "Montane Grasslands & Shrublands", "Mangroves",
    "Flooded Grasslands & Savannas",
    "Tropical & Subtropical Grasslands, Savannas & Shrublands",
    "Tropical & Subtropical Dry Broadleaf Forests",
    "Tropical & Subtropical Coniferous Forests", "N/A"}],
  "EcoregionProtectionStatus" -> SwatchLegend[{RGBColor[0.1450980392156863, 0.45098039215686275`, 0.2235294117647059], RGBColor[0.4823529411764706, 0.7568627450980392, 0.2549019607843137], RGBColor[0.9333333333333333, 0.11764705882352941`, 0.13725490196078433`], RGBColor[0.9764705882352941, 0.6627450980392157, 0.10588235294117647`], RGBColor[0.8862745098039215, 0.8862745098039215, 0.8784313725490196]},
  {"Half Protected", "Nature Could Reach Half Protected", "Nature Imperiled",
    "Nature Could Recover", "N/A"}]|>(*/iconize*)]
```
:::

<h4 id="fetching-ecoregion-images">Fetching ecoregion images</h4>

The ecoregion descriptions hosted on [www.oneearth.org](http://www.oneearth.org) contain illustrative images of ecoregion landscapes and emblematic wildlife. Let’s define a function to fetch these images programmatically:

Define a function to collect ecoregion images: {codetext}

:::cell
```wolfram
ClearAll[ecoregionImages, captionText]
(*Collect the text of a caption, including italics and links:*)
captionText[parts_List] := StringJoin[captionText /@ parts]
captionText[text_String] := text
captionText[XMLElement[_, _, parts_]] := captionText[parts]

(*OneEarth page URL input:*)
ecoregionImages[ecoregionOneEarthPage_URL] := 
  With[{xml = Import[ecoregionOneEarthPage, "XMLObject"]},
    Dataset[Join[
      (*Import ecoregion page header images (typically landscapes):*)
      Cases[xml,
        XMLElement["img", {___, "src" -> url_, ___, "alt" -> description_,
            ___, "data-image" -> _, ___}, _] /; 
          StringContainsQ[url, "w=1600"] :>
            <|"Image" -> Import[url], "ImageDescription" -> description|>,
        Infinity],
      (*Import ecoregion page body images (typically animals or landscapes):*)
      Cases[xml,
        XMLElement["figure", _, {___,
            XMLElement["img", {___, "src" -> url_, ___}, _], ___,
            XMLElement["figcaption", _, caption_], ___}] :>
          <|"Image" -> Import[url], 
            "ImageDescription" -> StringTrim[captionText[caption]]|>,
        Infinity]
    ]]
  ]

(*Ecoregion name input:*)
ecoregionImages[ecoregionName_String] := ecoregionImages[URL[First[Values[Normal[
          First[
              ConstructColumns[
              Select[ecoregionsTab, Function[#EcoregionName == ecoregionName]],
              "OneEarthPage"]]]]]]]

(*ID input:*)
ecoregionImages[ecoregionID_Integer] := ecoregionImages[URL[First[Values[Normal[
          First[
              ConstructColumns[
              Select[ecoregionsTab, Function[#EcoregionID == ecoregionID]],
              "OneEarthPage"]]]]]]]
```
:::

Fetch images for a specified ecoregion, along with their descriptions: {codetext}

:::cell
```wolfram
ecoregionImages["Myanmar coastal rain forests"]
```

![Output](https://phileasdg.github.io/media/posts/terrestrial-ecoregions-of-the-world-computational-insights-into-global-biodiversity/ecoregion-images.png =891x329)
:::

### Searching for iNaturalist Species Observations Within Ecoregions

Finally, here’s an example showing one way you might use the ecoregions data explored in this text in combination with other Wolfram Language ecology functionality. 

iNaturalist is a citizen science project and online community of naturalists, biologists, and ordinary people who record and share observations of plants, animals, and other life forms. Users can upload photos and sounds, identify species, and contribute to a global biodiversity database.

Observations shared to the iNaturalist platform can be retrieved using the [INaturalistSearch](https://resources.wolframcloud.com/FunctionRepository/resources/INaturalistSearch/) function from the Wolfram Function Repository. Let’s use this function to fetch species observations from a specified ecoregion.

Define the region in which to search for observations: {codetext}

:::cell
```wolfram
region = GeoGroup[Normal[First[Select[ecoregionsTab,
        Function[#"EcoregionName" == "Puerto Rican moist forests"]]]]["Geometry"]];
```
:::

Plot this region on a map: {codetext}

:::cell
```wolfram
GeoGraphics[region] // Rasterize
```

![Output](https://phileasdg.github.io/media/posts/terrestrial-ecoregions-of-the-world-computational-insights-into-global-biodiversity/090jv8xpyxzy7.png =560x)
:::

Fetch observations made within this region and within a specified date range (here, set to the last 10 days at time of computation): {codetext}

:::cell
```wolfram
observations = Select[Tabular[ResourceFunction["INaturalistSearch"][All,
      "Threatened" -> True, "ObservationGeoRange" -> GeoBounds[region],
      "ObservationDateRange" -> {DatePlus[Today, -Quantity[10, "Days"]], Today}]],
  Function[GeoWithinQ[region, #GeoPosition]]]
```
:::

Extract the positions and species names from the resulting dataset, and plot them on a map: {codetext}

:::cell
```wolfram
GeoListPlot[Flatten[FromTabular[ConstructColumns[observations,
        "LabeledPosition" -> Function[Labeled[#"GeoPosition", #"TaxonName"]]],
      "Matrix"]], ImageSize -> 850] // Rasterize
```

![Output](https://phileasdg.github.io/media/posts/terrestrial-ecoregions-of-the-world-computational-insights-into-global-biodiversity/0tp97ku72duyh.png =600x)
:::

## Conclusion

The Ecoregions2017©Resolve dataset lets us explore the incredible variety of ecosystems around the globe. By breaking down Earth’s landscapes into distinct ecological zones, it gives us a fresh perspective on Earth’s diverse habitats and the species that inhabit them. Whether you’re interested in research, conservation, or simply appreciating the beauty and complexity of life on Earth, this dataset offers a clear and engaging way to use computation to explore questions about ecology, biodiversity, and environmental science.
