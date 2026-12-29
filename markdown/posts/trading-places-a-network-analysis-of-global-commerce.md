---
title: "Trading Places: a Network Analysis of Global Commerce"
date: 2025-08-16T04:20
tags:
  - Complex Systems
  - Economics
  - Geography & GIS
  - Modelling
  - Network Science
  - Programming
  - Wolfram Language
  - Work at Wolfram
thumbnail: media/posts/trading-places-a-network-analysis-of-global-commerce/world_trade_banner.png
date_published: 2025-08-16T04:20:01+02:00
date_modified: 2026-01-17T21:09:42+01:00
---

**Note:** This post was originally a short technical article I shared on the Wolfram Community forum. The code is included here, ready to copy. You can also see the original post [here](https://community.wolfram.com/groups/-/m/t/3416904). 

## Introduction

The global trade network is the backbone of international commerce, linking countries through a complex web of import and export relationships. Not only does it characterise the flow of goods and services, but it also shapes economic strategies and geopolitical landscapes. 

While the true global trade network is incredibly complex, with millions of individual transactions occurring daily across countless products and services, we can still build meaningful representations that capture important aspects of global commerce ties. In this article, I’ll use Wolfram Knowledgebase country data from [The World Factbook](https://www.cia.gov/the-world-factbook/) to define graphs of major import and export relationships on the global stage. 

By constructing network representations of international trade, we can visualize and quantify the connections between nations, revealing patterns that might otherwise remain hidden in tables of statistics. Which countries serve as central hubs in global commerce? How do smaller economies interact with larger ones? Where do we see asymmetric dependencies? And how do natural trading communities form? In this short article, I’ll explore these questions through a series of visualizations and analyses.

## Setup: Building a Dataset of International Commercial Relationships

The first thing we need to do is gather data on import and export relationships between countries. We can get this information from the Wolfram Knowledgebase.

Let’s start by creating a list of all countries: 

:::cell
```wolfram
countries = EntityList[EntityClass["Country", "Countries"]];
```
:::

We’re going to extract values associated with country entities above. Manually, we might access one such value like this:

:::cell
```wolfram
Entity["Country", "France"]["ExportPartners"]
```

```wolfram-entities ../../media/posts/trading-places-a-network-analysis-of-global-commerce/data/france-export-partners.wl
Entity["Country", "Germany"]
Entity["Country", "Spain"]
Entity["Country", "Italy"]
Entity["Country", "UnitedKingdom"]
Entity["Country", "Belgium"]
Entity["Country", "UnitedStates"]
Entity["Country", "Netherlands"]
```
:::

We can also ask Wolfram Language to check the source of entity property data like so: 

:::cell
```wolfram
Entity["Country", "France"]["ExportCommodities", "Source"]
```

```wolfram-entities ../../media/posts/trading-places-a-network-analysis-of-global-commerce/data/france-export-commodities-source.wl
Entity["Source", "CIAFactbook"]
```
:::

Now, let’s create a dataset of import and export information for these countries. We’ll extract key trade properties and remove entries with missing data.

:::cell
```wolfram
internationalCommerceData = With[{props = {
        EntityProperty["Country", "ImportCommodities"],
      EntityProperty["Country", "ExportCommodities"],
        EntityProperty["Country", "ImportPartners"],
      EntityProperty["Country", "ExportPartners"],
        EntityProperty["Country", "ImportPartnersFractions"],
      EntityProperty["Country", "ExportPartnersFractions"]}},
    EntityValue[countries, props, "Tabular"]] // Discard[#,
  MemberQ[#, _Missing, {1, 3}] &] & // RenameColumns[#,
  ReplaceAll[ColumnKeys[#], prop_EntityProperty :> Last[prop]]] &
```

<table class="wl-data">
<thead>
<tr><th>Entity</th><th>ImportCommodities</th><th>ExportCommodities</th><th>ImportPartners</th><th>ExportPartners</th><th>ImportPartnersFractions</th><th>ExportPartnersFractions</th></tr>
</thead>
<tbody>
<tr><td><span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Afghanistan&quot;]"><span class="wl-entity-label">Afghanistan</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Afghanistan&quot;]</span></span></td><td>{CapitalEquipment, Food, …}</td><td>{Carpets, Cotton, …}</td><td>{<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Pakistan&quot;]"><span class="wl-entity-label">Pakistan</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Pakistan&quot;]</span></span>, <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;UnitedStates&quot;]"><span class="wl-entity-label">United States</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;UnitedStates&quot;]</span></span>, …}</td><td>{<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;India&quot;]"><span class="wl-entity-label">India</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;India&quot;]</span></span>, <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Pakistan&quot;]"><span class="wl-entity-label">Pakistan</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Pakistan&quot;]</span></span>, …}</td><td>{<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Pakistan&quot;]"><span class="wl-entity-label">Pakistan</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Pakistan&quot;]</span></span> → 0.369, <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;UnitedStates&quot;]"><span class="wl-entity-label">United States</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;UnitedStates&quot;]</span></span> → 0.095, …}</td><td>{<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;India&quot;]"><span class="wl-entity-label">India</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;India&quot;]</span></span> → 0.205, <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Pakistan&quot;]"><span class="wl-entity-label">Pakistan</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Pakistan&quot;]</span></span> → 0.185, …}</td></tr>
<tr><td><span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Albania&quot;]"><span class="wl-entity-label">Albania</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Albania&quot;]</span></span></td><td>{Chemicals, Food, …}</td><td>{Asphalt, Fruit, …}</td><td>{<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Italy&quot;]"><span class="wl-entity-label">Italy</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Italy&quot;]</span></span>, <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Greece&quot;]"><span class="wl-entity-label">Greece</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Greece&quot;]</span></span>, …}</td><td>{<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Italy&quot;]"><span class="wl-entity-label">Italy</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Italy&quot;]</span></span>, <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Greece&quot;]"><span class="wl-entity-label">Greece</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Greece&quot;]</span></span>, …}</td><td>{<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Italy&quot;]"><span class="wl-entity-label">Italy</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Italy&quot;]</span></span> → 0.322, <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Greece&quot;]"><span class="wl-entity-label">Greece</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Greece&quot;]</span></span> → 0.131, …}</td><td>{<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Italy&quot;]"><span class="wl-entity-label">Italy</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Italy&quot;]</span></span> → 0.559, <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Greece&quot;]"><span class="wl-entity-label">Greece</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Greece&quot;]</span></span> → 0.116, …}</td></tr>
<tr><td><span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Algeria&quot;]"><span class="wl-entity-label">Algeria</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Algeria&quot;]</span></span></td><td>{CapitalEquipment, ConsumerGoods, …}</td><td>{NaturalGas, Oil}</td><td>{<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;France&quot;]"><span class="wl-entity-label">France</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;France&quot;]</span></span>, <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;China&quot;]"><span class="wl-entity-label">China</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;China&quot;]</span></span>, …}</td><td>{<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;UnitedStates&quot;]"><span class="wl-entity-label">United States</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;UnitedStates&quot;]</span></span>, <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Italy&quot;]"><span class="wl-entity-label">Italy</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Italy&quot;]</span></span>, …}</td><td>{<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;France&quot;]"><span class="wl-entity-label">France</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;France&quot;]</span></span> → 0.165, <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Italy&quot;]"><span class="wl-entity-label">Italy</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Italy&quot;]</span></span> → 0.11, …}</td><td>{<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;UnitedStates&quot;]"><span class="wl-entity-label">United States</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;UnitedStates&quot;]</span></span> → 0.239, <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Italy&quot;]"><span class="wl-entity-label">Italy</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Italy&quot;]</span></span> → 0.155, …}</td></tr>
<tr><td><span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;AmericanSamoa&quot;]"><span class="wl-entity-label">American Samoa</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;AmericanSamoa&quot;]</span></span></td><td>{CannerySupplies, Food, …}</td><td>{Seafood}</td><td>{<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Australia&quot;]"><span class="wl-entity-label">Australia</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Australia&quot;]</span></span>, <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Samoa&quot;]"><span class="wl-entity-label">Samoa</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Samoa&quot;]</span></span>, …}</td><td>{<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Indonesia&quot;]"><span class="wl-entity-label">Indonesia</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Indonesia&quot;]</span></span>, <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;India&quot;]"><span class="wl-entity-label">India</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;India&quot;]</span></span>, …}</td><td>{<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Australia&quot;]"><span class="wl-entity-label">Australia</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Australia&quot;]</span></span> → 0.66, <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Samoa&quot;]"><span class="wl-entity-label">Samoa</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Samoa&quot;]</span></span> → 0.138, …}</td><td>{<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Indonesia&quot;]"><span class="wl-entity-label">Indonesia</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Indonesia&quot;]</span></span> → 0.282, <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;India&quot;]"><span class="wl-entity-label">India</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;India&quot;]</span></span> → 0.223, …}</td></tr>
<tr><td><span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Andorra&quot;]"><span class="wl-entity-label">Andorra</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Andorra&quot;]</span></span></td><td>{ConsumerGoods, ElectricPower, …}</td><td>{Furniture, Tobacco}</td><td>{<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Spain&quot;]"><span class="wl-entity-label">Spain</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Spain&quot;]</span></span>, <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;France&quot;]"><span class="wl-entity-label">France</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;France&quot;]</span></span>, …}</td><td>{<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Spain&quot;]"><span class="wl-entity-label">Spain</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Spain&quot;]</span></span>, <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;France&quot;]"><span class="wl-entity-label">France</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;France&quot;]</span></span>}</td><td>{<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Spain&quot;]"><span class="wl-entity-label">Spain</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Spain&quot;]</span></span> → 0.515, <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;France&quot;]"><span class="wl-entity-label">France</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;France&quot;]</span></span> → 0.223, …}</td><td>{<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Spain&quot;]"><span class="wl-entity-label">Spain</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Spain&quot;]</span></span> → 0.58, <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;France&quot;]"><span class="wl-entity-label">France</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;France&quot;]</span></span> → 0.34}</td></tr>
<tr><td><span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Angola&quot;]"><span class="wl-entity-label">Angola</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Angola&quot;]</span></span></td><td>{Armaments, Automobiles, …}</td><td>{Coffee, Cotton, …}</td><td>{<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Portugal&quot;]"><span class="wl-entity-label">Portugal</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Portugal&quot;]</span></span>, <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;UnitedStates&quot;]"><span class="wl-entity-label">United States</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;UnitedStates&quot;]</span></span>, …}</td><td>{<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;UnitedStates&quot;]"><span class="wl-entity-label">United States</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;UnitedStates&quot;]</span></span>, <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;China&quot;]"><span class="wl-entity-label">China</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;China&quot;]</span></span>, …}</td><td>{<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Portugal&quot;]"><span class="wl-entity-label">Portugal</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Portugal&quot;]</span></span> → 0.176, <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;China&quot;]"><span class="wl-entity-label">China</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;China&quot;]</span></span> → 0.157, …}</td><td>{<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;China&quot;]"><span class="wl-entity-label">China</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;China&quot;]</span></span> → 0.33, <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;UnitedStates&quot;]"><span class="wl-entity-label">United States</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;UnitedStates&quot;]</span></span> → 0.287, …}</td></tr>
<tr><td><span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;AntiguaBarbuda&quot;]"><span class="wl-entity-label">Antigua and Barbuda</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;AntiguaBarbuda&quot;]</span></span></td><td>{Chemicals, Food, …}</td><td>{CraftItems, ElectricalComponents, …}</td><td>{<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;UnitedStates&quot;]"><span class="wl-entity-label">United States</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;UnitedStates&quot;]</span></span>, <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;China&quot;]"><span class="wl-entity-label">China</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;China&quot;]</span></span>, …}</td><td>{<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Spain&quot;]"><span class="wl-entity-label">Spain</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Spain&quot;]</span></span>, <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Germany&quot;]"><span class="wl-entity-label">Germany</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Germany&quot;]</span></span>, …}</td><td>{<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;UnitedStates&quot;]"><span class="wl-entity-label">United States</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;UnitedStates&quot;]</span></span> → 0.21100000000000002, <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;China&quot;]"><span class="wl-entity-label">China</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;China&quot;]</span></span> → 0.16399999999999998, …}</td><td>{<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Spain&quot;]"><span class="wl-entity-label">Spain</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Spain&quot;]</span></span> → 0.34, <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Germany&quot;]"><span class="wl-entity-label">Germany</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Germany&quot;]</span></span> → 0.207, …}</td></tr>
<tr><td><span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Argentina&quot;]"><span class="wl-entity-label">Argentina</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Argentina&quot;]</span></span></td><td>{Automobiles, Chemicals, …}</td><td>{Automobiles, Cereals, …}</td><td>{<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Brazil&quot;]"><span class="wl-entity-label">Brazil</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Brazil&quot;]</span></span>, <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;UnitedStates&quot;]"><span class="wl-entity-label">United States</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;UnitedStates&quot;]</span></span>, …}</td><td>{<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Brazil&quot;]"><span class="wl-entity-label">Brazil</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Brazil&quot;]</span></span>, <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;China&quot;]"><span class="wl-entity-label">China</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;China&quot;]</span></span>, …}</td><td>{<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Brazil&quot;]"><span class="wl-entity-label">Brazil</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Brazil&quot;]</span></span> → 0.313, <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;China&quot;]"><span class="wl-entity-label">China</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;China&quot;]</span></span> → 0.124, …}</td><td>{<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Brazil&quot;]"><span class="wl-entity-label">Brazil</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Brazil&quot;]</span></span> → 0.189, <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;China&quot;]"><span class="wl-entity-label">China</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;China&quot;]</span></span> → 0.091, …}</td></tr>
<tr><td><i>… 196 more rows</i></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>
</tbody>
</table>
:::

Since these are tabular data, we can represent them in a [Tabular](https://reference.wolfram.com/language/ref/Tabular) object (introduced in Wolfram Language 14.2). The Tabular representation makes it possible to apply [standard data science pipeline](https://reference.wolfram.com/language/guide/TabularProcessing) techniques including filtering, aggregation, transformation, and visualisation to our data easily.

The dataset we’ve built contains international trade information for countries around the world, with data sourced from [The World Factbook](https://www.cia.gov/the-world-factbook/). Each column represents a key aspect of a country’s trade profile: 

- *ImportCommodities:* Major goods and product categories that each country primarily imports from international markets. These represent key dependencies on foreign products.

- *ExportCommodities:* Major goods and product categories that each country primarily sells to international markets. These represent the country’s key commercial outputs.

- *ImportPartners:* Major countries from which each nation sources its imports. These represent the primary international suppliers for each country.

- *ExportPartners:* Major countries to which each nation sells its exports. These represent the primary international customers for each country.

- *ImportPartnersFractions:* The approximate percentage of total imports that come from each major import partner. This quantifies the relative importance of each supplier country.

- *ExportPartnersFractions:* The approximate percentage of total exports that go to each major export partner. This quantifies the relative importance of each customer country.

Not only do these data provide a coarse sense of who trades with whom, but also what they trade and how significant those relationships are in percentage terms.

## Construction and Analysis of Network Representations of Global Commerce

Global commerce naturally lends itself to network analysis, where countries represent nodes (vertices) and trade relationships form the connections (edges) between them. Using our dataset, we can construct several different graph representations that reveal different aspects of international trade patterns. 

### Unweighted international trade network representations

The simplest representations we can construct from our dataset are unweighted directed graphs where an edge from country A to country B indicates that B is a major trading partner of A. We can create two complementary networks:

- **Import Network:** In these networks, an edge from country A to country B means that country A imports goods from country B. The direction of the edge follows the flow of money (A pays B for goods).

- **Export Network**: Here, an edge from country A to country B means that country A exports goods to country B. The direction follows the flow of goods.

Let’s construct and visualise these graphs.

Construct the global major import partner graph: {codetext}

:::cell hide=input
```wolfram
globalImportRelationships = Graph[
  Normal[Dataset[internationalCommerceData][All, Keys][Keys]],
    Flatten[FromTabular[ConstructColumns[internationalCommerceData,
          "Edges" -> (Thread[#Entity -> #ImportPartners] &)], "Matrix"]],
  ImageSize -> Small]
```

![Output](https://phileasdg.github.io/media/posts/trading-places-a-network-analysis-of-global-commerce/1m3tks5pkbkxu.png =360x305)
:::

Construct the global major export partner graph: {codetext}

:::cell hide=input
```wolfram
globalExportRelationships = Graph[
    Normal[Dataset[internationalCommerceData][All, Keys][Keys]],
    Flatten[FromTabular[ConstructColumns[internationalCommerceData,
          "Edges" -> (Thread[#Entity -> #ExportPartners] &)], "Matrix"]],
  ImageSize -> Small]
```

![Output](https://phileasdg.github.io/media/posts/trading-places-a-network-analysis-of-global-commerce/1g9a5cg22b41i.png =360x367)
:::

These networks are quite tangled, so it will help to represent them geographically.

Visualise these graphs on maps: {codetext}

:::cell hide=input
```wolfram
Row[Rasterize[#, ImageSize -> Large, RasterSize -> 1500] & /@ {
      GeoGraphPlot[globalImportRelationships,
        EdgeStyle -> Thin, VertexSize -> Small,
        GeoProjection -> "LambertAzimuthal", ImageSize -> 500,
      PlotRangePadding -> .1,
        PlotLabel -> Style["Global Major Import Partner Network", 15],
        GeoBackground -> {"Coastlines", {"Land" -> White}}],
      GeoGraphPlot[globalExportRelationships,
        EdgeStyle -> Thin, VertexSize -> Small,
        GeoProjection -> "LambertAzimuthal", ImageSize -> 500,
      PlotRangePadding -> .1,
        PlotLabel -> Style["Global Major Export Partner Network", 15],
        GeoBackground -> {"Coastlines", {"Land" -> White}}]
      }]
```

![Output](https://phileasdg.github.io/media/posts/trading-places-a-network-analysis-of-global-commerce/GlobalMajorImportPartnerNetwork.png =520x)

![Output](https://phileasdg.github.io/media/posts/trading-places-a-network-analysis-of-global-commerce/GlobalMajorExportPartnerNetwork.png =520x)
:::

### Analysis of discrepancies between import and export networks

While both networks are very visually similar, because they take different perspectives, the import and export graphs paint slightly different pictures of global trade. One source of discrepancies between the networks is asymmetries in trade relationships: The fact that country A features in the list of major partners to country B does not always entail that B features in the list of major partners of A. To better understand these asymmetries, we can study which relationships appear in one network but not the other.

- **Two-way major partnerships:** If an edge A → B is found in both graphs, it means that B is a major provider of goods to A (relative to A’s total imports) and A is a major exporter to B (relative to A’s total exports). This suggests A is economically dependent on its import and export relationships with B, as they make up significant portions of A’s total imports and exports.

- **Import dependencies:** If an edge A → B exists in the import network but not in the export network, it means B is a major source of imports to A, but is not a major export destination for A’s goods. This suggests A depends on B’s goods, but B is not a significant market for A.

- **Export dependencies:** Conversely, if an edge A → B exists in the export network but not in the import network, it means B is a major destination for A’s exports, but not one of A’s major import sources. This suggests A depends on B as a market for its goods, but not on imports from B.

Let’s examine which countries most frequently appear in these “one-way” relationships:

The charts below show the 20 countries which most frequently appear as the “source” country (country A) in these asymmetric import and export relationships. The left chart ranks countries by the number of major trade partners with whom they have major import dependencies. The right chart ranks countries by the number of major trade partners with whom they have major export dependencies.

:::cell hide=input
```wolfram
With[{n = 20},
  Row[{
        (*Import relationships not found in exports data:*)
        With[{
            importEdges = EdgeList[globalImportRelationships],
            exportsEdges = EdgeList[globalExportRelationships]},
          ReverseSort[CountsBy[Complement[importEdges, exportsEdges], First]]] //
        Dataset // (*iconize:BarChart*)BarChart[Reverse[Take[#, n]], BarOrigin -> Left, ImageSize -> 500,
  ChartLabels -> Automatic,
  PlotLabel -> Style["Top 20 Countries with One-Way Import Dependencies", 14],
  Frame -> Bottom, FrameLabel -> {{None, None}, {"Frequency", None}},
  GridLines -> {Range[8], None}, ChartStyle -> RGBColor[0.77, 0.94095941789058, 0.9997215242422327]](*/iconize*) &,
        (*Export relationships not found in import data:*)
        With[{
            importEdges = EdgeList[globalImportRelationships],
            exportsEdges = EdgeList[globalExportRelationships]},
          ReverseSort[CountsBy[Complement[exportsEdges, importEdges], First]]] //
        Dataset // (*iconize:BarChart*)BarChart[Reverse[Take[#, n]], BarOrigin -> Left, ImageSize -> 500,
  ChartLabels -> Automatic,
  PlotLabel -> Style["Top 20 Countries with One-Way Export Dependencies", 14],
  Frame -> Bottom, FrameLabel -> {{None, None}, {"Frequency", None}},
  GridLines -> {Range[8], None}, ChartStyle -> RGBColor[0.77, 0.94095941789058, 0.9997215242422327]](*/iconize*) &
        }, Spacer[10]]]
```

![Output](https://phileasdg.github.io/media/posts/trading-places-a-network-analysis-of-global-commerce/Top20CountryOneWayImportDependencies.png =520x)

![Output](https://phileasdg.github.io/media/posts/trading-places-a-network-analysis-of-global-commerce/Top20CountryOneWayExportDependencies.png =520x)
:::

Notably, smaller economies like Vanuatu, Samoa, and Guinea appear frequently in these one-way relationships, suggesting they may have significant dependencies on specific trading partners that don’t reciprocally depend on them.

These next charts reveal which countries most frequently appear as the “destination” country (country B) in asymmetric relationships. The left chart shows countries that are most frequently considered important import sources, but not major export destinations for their partners’ goods. The right chart shows countries that are most frequently considered important export destinations, but not major import sources:

:::cell hide=input
```wolfram
With[{n = 20},
  Row[{
        (*Import relationships not found in exports data:*)
        With[{
            importEdges = EdgeList[globalImportRelationships],
            exportsEdges = EdgeList[globalExportRelationships]},
          ReverseSort[CountsBy[Complement[importEdges, exportsEdges], Last]]] //
        Dataset // (*iconize:BarChart*)BarChart[Reverse[Take[#, n]], BarOrigin -> Left, ImageSize -> 500,
  ChartLabels -> Automatic,
  PlotLabel -> Style["Top 20 Countries Serving as Critical Import Sources",
    14], Frame -> Bottom, FrameLabel -> {{None, None}, {"Frequency", None}},
  GridLines -> {Range[0, 80, 10], None}, ChartStyle -> RGBColor[0.77, 0.94095941789058, 0.9997215242422327]](*/iconize*) &,
        (*Export relationships not found in import data:*)
        With[{
            importEdges = EdgeList[globalImportRelationships],
            exportsEdges = EdgeList[globalExportRelationships]},
          ReverseSort[CountsBy[Complement[exportsEdges, importEdges], Last]]] //
        Dataset // (*iconize:BarChart*)BarChart[Reverse[Take[#, n]], BarOrigin -> Left, ImageSize -> 500,
  ChartLabels -> Automatic,
  PlotLabel -> Style["Top 20 Countries Serving as Critical Export Markets",
    14], Frame -> Bottom, FrameLabel -> {{None, None}, {"Frequency", None}},
  GridLines -> {Range[0, 40, 5], None}, ChartStyle -> RGBColor[0.77, 0.94095941789058, 0.9997215242422327]](*/iconize*) &
        }, Spacer[10]]]
```

![Output](https://phileasdg.github.io/media/posts/trading-places-a-network-analysis-of-global-commerce/Top20CountryCriticalImportSources.png =520x)

![Output](https://phileasdg.github.io/media/posts/trading-places-a-network-analysis-of-global-commerce/Top20CountryCriticalExportMarkets.png =520x)
:::

China dominates as a critical import source for numerous countries that don’t reciprocally consider China a major export destination. Meanwhile, the United Kingdom and United States serve as vital export markets for many nations that don’t rely heavily on them for imports. These patterns highlight the uneven dependencies in global trade - smaller economies often have one-way trade relationships with economic powerhouses, while major economies maintain more balanced bilateral trade relationships with their key partners. This asymmetry creates potential vulnerabilities where countries depend economically on partners who don’t equally depend on them.

### Country Centrality in Global Commerce

Network centrality measures help us identify which countries play pivotal roles in the global trade network. Different centrality metrics capture different aspects of a country’s importance in international trade.

Betweenness centrality measures the extent to which a country acts as an intermediary in the trade network. It is calculated based on the number of times a country falls on the shortest path between other countries. High betweenness centrality indicates that a country is a major hub for trade, facilitating transactions between many other nations. This can highlight countries that play a vital role in the distribution of goods globally.

Visualization of vertex betweenness centrality on the global imports network: {codetext}

:::cell hide=input
```wolfram
Module[{g = globalImportRelationships},
    g = Graph[g,
    VertexCoordinates -> Map[First[GeoGridPosition[#, "WinkelTripel"]] &,
      VertexList[g]]];
    GeoBubbleChart[Thread[VertexList[g] -> BetweennessCentrality[g]],
      GeoProjection -> "WinkelTripel",
      PlotLabel -> Style["Global Trade Import Vertex Betweenness-Centrality", 14],
      GeoBackground -> {"Coastlines", {"Land" -> White}}]
    ]
```

![Output](https://phileasdg.github.io/media/posts/trading-places-a-network-analysis-of-global-commerce/1l8auoboznwi6.png =600x)
:::

Visualization of vertex betweenness centrality on the global exports network: {codetext}

:::cell hide=input
```wolfram
Module[{g = globalExportRelationships},
    g = Graph[g,
    VertexCoordinates -> Map[First[GeoGridPosition[#, "WinkelTripel"]] &,
      VertexList[g]]];
    GeoBubbleChart[Thread[VertexList[g] -> BetweennessCentrality[g]],
      GeoProjection -> "WinkelTripel",
      PlotLabel -> Style["Global Trade Export Vertex Betweenness-Centrality", 14],
      GeoBackground -> {"Coastlines", {"Land" -> White}}]
    ]
```

![Output](https://phileasdg.github.io/media/posts/trading-places-a-network-analysis-of-global-commerce/0j6jsiinemtns.png =600x)
:::

Nations like the United States, China, and Germany show substantial centrality, reflecting their critical positions in both importing and exporting goods. These countries are central players in the international market, not just due to their economic size but also because they serve as major conduits for international trade.

Countries with high betweenness centrality play a significant role in the stability of global trade networks. Disruptions in these countries, be it political instability, natural disasters, or economic sanctions, could have ripple effects, impacting trade flows globally.

### Weighted international trade network representations

While our previous unweighted network analysis provided insights into the structure of global trade relationships, it treated all connections equally. In reality, trade relationships vary significantly in their importance. Some countries depend heavily on specific trading partners, with a large percentage of their imports or exports flowing through them.

By incorporating the percentage data from our dataset (ImportPartnersFractions and ExportPartnersFractions), we can create weighted networks that better reflect the actual economic significance of each relationship. In these weighted networks, the thickness of each edge represents the percentage of a country’s total imports or exports that flows through that relationship. 

Construct the weighted global import partner graph: {codetext}

:::cell hide=input
```wolfram
ClearAll[globalWeightedImportRelationships]
globalWeightedImportRelationships = (Graph[#1, EdgeWeight -> #2,
    EdgeStyle -> Normal[(Thickness[#1/100] &) /@ Association[#2]],
    ImageSize -> Small] &) @@ Map[Flatten,
  Transpose[FromTabular[ConstructColumns[ConstructColumns[
          internationalCommerceData,
          "EdgeWeights" -> (Thread[Thread[
                #Entity \[DirectedEdge] First /@ #ImportPartnersFractions] -> Last
                /@ #ImportPartnersFractions] &)],
        {"Edges" -> (First /@ #EdgeWeights &), "EdgeWeights"}], "Matrix"]]]
```

![Output](https://phileasdg.github.io/media/posts/trading-places-a-network-analysis-of-global-commerce/1gp61mwnbbhvs.png =360x405)
:::

Construct the weighted global export partner graph: {codetext}

:::cell hide=input
```wolfram
ClearAll[globalWeightedExportRelationships]
globalWeightedExportRelationships = (Graph[#1, EdgeWeight -> #2,
    EdgeStyle -> Normal[(Thickness[#1/100] &) /@ Association[#2]],
    ImageSize -> Small] &) @@ Map[Flatten,
  Transpose[FromTabular[ConstructColumns[ConstructColumns[
          internationalCommerceData,
          "EdgeWeights" -> (Thread[Thread[
                #Entity \[DirectedEdge] First /@ #ExportPartnersFractions] -> Last
                /@ #ExportPartnersFractions] &)],
        {"Edges" -> (First /@ #EdgeWeights &), "EdgeWeights"}], "Matrix"]]]
```

![Output](https://phileasdg.github.io/media/posts/trading-places-a-network-analysis-of-global-commerce/17a0eaya4u61j.png =360x300)
:::

Once again, let’s plot these networks geographically:

Visualise the weighted global import and export partner networks on a map: {codetext}

:::cell hide=input
```wolfram
Row[Rasterize[#, ImageSize -> Large, RasterSize -> 1500] & /@ {
      GeoGraphValuePlot[globalWeightedImportRelationships,
        GeoProjection -> "LambertAzimuthal", ImageSize -> 500,
      ColorFunction -> "Aquamarine",
        EdgeValueRange -> {0, 1}, EdgeValueSizes -> 1/100, PlotRangePadding -> .1,
      VertexSize -> 5,
        PlotLegends -> Automatic, MinPointSeparation -> None,
      PlotLabel -> Style["Global Weighted Major Import Partner Network", 15],
        GeoBackground -> {"Coastlines", {"Land" -> White}}],
      GeoGraphValuePlot[globalWeightedExportRelationships,
        GeoProjection -> "LambertAzimuthal", ImageSize -> 500,
      ColorFunction -> "Aquamarine",
        EdgeValueRange -> {0, 1}, EdgeValueSizes -> 1/100, PlotRangePadding -> .1,
      VertexSize -> 5,
        PlotLegends -> Automatic, MinPointSeparation -> None,
      PlotLabel -> Style["Global Weighted Major Export Partner Network", 15],
        GeoBackground -> {"Coastlines", {"Land" -> White}}]
      }]
```

![Output](https://phileasdg.github.io/media/posts/trading-places-a-network-analysis-of-global-commerce/GlobalWeightedMajorImportPartnerNetwork.png =520x)

![Output](https://phileasdg.github.io/media/posts/trading-places-a-network-analysis-of-global-commerce/GlobalWeightedMajorExportPartnerNetwork.png =520x)
:::

These plots highlight strong regional trade patterns and commerce hubs centred at major economic powers. Thicker lines represent relationships where a higher percentage of a country’s imports or exports flow through that connection. 

### Comparison of import and export relationship weights

By comparing the weights of common edges in our import and export networks, we can identify key patterns of dependency and influence in international trade. 

Produce a scatter plot of import and export edge weights for edges common to both weighted networks: {codetext}

:::cell hide=input
```wolfram
Module[{
      importEdges = EdgeList[globalWeightedImportRelationships],
      importWeights = AnnotationValue[globalWeightedImportRelationships,
      EdgeWeight],
      exportEdges = EdgeList[globalWeightedExportRelationships],
      exportWeights = AnnotationValue[globalWeightedExportRelationships,
      EdgeWeight],
      threadEm = Function[{a, b}, Thread[a -> b]], commonEdges},

    commonEdges = Intersection[importEdges, exportEdges];

    Labeled[Labeled[Show[
          Plot[x, {x, 0, 1}, PlotStyle -> Directive[Dashed, LightGray]],
          ListPlot[KeyValueMap[Callout[#2, #1] &,
            Merge[{
                  (*x axis values*) KeySort[
                  FilterRules[threadEm[importEdges, importWeights], commonEdges]],
                  (*y axis values*) KeySort[
                  FilterRules[threadEm[exportEdges, exportWeights], commonEdges]]},
                First[List[#]] &]], PlotRange -> Full], ImageSize -> Large],
      Map[Text,
        {"Import network edge weight \n(fraction of total imports to country A coming from country B)",
          "Export network edge weight \n(fraction of total exports of country A going to country B)"}],
      {Bottom, Left}, RotateLabel -> True],
      Text[Style[
        "Scatterplot of Major Import and Export \nRelationship Weights in Global Commerce",
        15]], Top]
    ] // Rasterize[#, ImageSize -> Large, RasterSize -> 1500] &
```

![Output](https://phileasdg.github.io/media/posts/trading-places-a-network-analysis-of-global-commerce/1x8fe3jjsmh5a.png =520x)
:::

In this scatter plot:

1. Points above the diagonal line represent relationships where the export dependency (y-axis) is stronger than the import dependency (x-axis). For example, Puerto Rico depends on the United States as a market for about 90% of its exports, whereas it imports a little under 60% of its goods from the US.

2. Points below the diagonal line represent relationships where the import dependency is stronger than the export dependency. For instance, the Falklands import over 70% of their imported goods from the UK, but the UK is a market for under 10% of the Falklands’ exports.

3. Clustered points near the origin indicate that most trading relationships involve relatively small percentages of total trade (&lt;20%), showing diversification in most countries’ trading patterns.

The scatter plot highlights how smaller economies often have highly concentrated trade relationships with major economic powers, while most countries maintain diversified trading portfolios with their major partners. This pattern of asymmetric dependencies is particularly evident in relationships influenced by geographic proximity, historical colonial ties, and economic size disparities. It’s important to remember that these edges represent only the major commercial relationships as identified by the World Factbook, meaning they capture the most significant trade flows from each country’s perspective rather than all trade relationships globally.

By subtracting the import network weights from the export network weights, and plotting a histogram of the resulting data, we can estimate the distribution of commercial relationships from most import-dependent to most export-dependent:

:::cell hide=input
```wolfram
With[{
      importEdges = EdgeList[globalWeightedImportRelationships],
      importWeights = AnnotationValue[globalWeightedImportRelationships,
      EdgeWeight],
      exportEdges = EdgeList[globalWeightedExportRelationships],
      exportWeights = AnnotationValue[globalWeightedExportRelationships,
      EdgeWeight]},
    ReverseSort[Map[Subtract @@ Values[#] &,
      GroupBy[FilterRules[Join[Thread[exportEdges -> exportWeights],
            Thread[importEdges -> importWeights]],
          Intersection[importEdges, exportEdges]], First]]] // Labeled[Histogram[#,
      PlotRange -> Full,
      PlotLabel -> Style[
        "Distribution of Trade Dependency \nAsymmetries in Global Commerce", 14]],
    Text /@ {"Export dependency minus import dependency", "Frequency"},
    {Bottom, Left}, RotateLabel -> True] &
    ] // Rasterize[#, ImageSize -> Large, RasterSize -> 1500] &
```

![Output](https://phileasdg.github.io/media/posts/trading-places-a-network-analysis-of-global-commerce/1pi2xibkyrpkm.png =520x)
:::

The x-axis measures the difference between import and export dependencies for each trading relationship. A value of zero on this axis represents a balanced trade relationship, in the sense that a country’s reliance on imports from another is equal to its reliance on exports to that same country. Negative values indicate a stronger import dependency, meaning a country imports more goods from another than it exports to them. Positive values suggest a stronger export dependency, where a country exports more to another than it imports.

We can also produce rankings of countries by the magnitude of their dependencies. Here are the top 10 largest trade asymmetries according to our data:

:::cell hide=input
```wolfram
With[{
      importEdges = EdgeList[globalWeightedImportRelationships],
      importWeights = AnnotationValue[globalWeightedImportRelationships,
      EdgeWeight],
      exportEdges = EdgeList[globalWeightedExportRelationships],
      exportWeights = AnnotationValue[globalWeightedExportRelationships,
      EdgeWeight]},
    Labeled[#1, Text[Style[#2, 14]], Top] & @@@ Thread[{
        ReverseSort[Map[Subtract @@ Values[#] &,
          GroupBy[FilterRules[Join[Thread[exportEdges -> exportWeights],
                Thread[importEdges -> importWeights]]
                , Intersection[importEdges, exportEdges]], First]]] // Map[Dataset,
        {Take[#, 10], Take[#, -10]}] &,
        {
        "Top 10 Relationships Where Countries Are \nMost Dependent on Partners as Export Markets",
        "Top 10 Relationships Where Countries Are \nMost Dependent on Partners as Import Sources"}
        }]
    ] // Reverse // Row[#, Spacer[10]] &
```

<table class="wl-data">
<caption>Top 10 Relationships Where Countries Are Most Dependent on Partners as Import Sources</caption>
<tbody>
<tr><td><span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Nauru&quot;]"><span class="wl-entity-label">Nauru</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Nauru&quot;]</span></span> → <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;SouthKorea&quot;]"><span class="wl-entity-label">South Korea</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;SouthKorea&quot;]</span></span></td><td>−0.362</td></tr>
<tr><td><span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Guam&quot;]"><span class="wl-entity-label">Guam</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Guam&quot;]</span></span> → <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Singapore&quot;]"><span class="wl-entity-label">Singapore</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Singapore&quot;]</span></span></td><td>−0.384</td></tr>
<tr><td><span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Tuvalu&quot;]"><span class="wl-entity-label">Tuvalu</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Tuvalu&quot;]</span></span> → <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Fiji&quot;]"><span class="wl-entity-label">Fiji</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Fiji&quot;]</span></span></td><td>−0.392</td></tr>
<tr><td><span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Aruba&quot;]"><span class="wl-entity-label">Aruba</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Aruba&quot;]</span></span> → <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;UnitedStates&quot;]"><span class="wl-entity-label">United States</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;UnitedStates&quot;]</span></span></td><td>−0.395</td></tr>
<tr><td><span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;SaintPierreMiquelon&quot;]"><span class="wl-entity-label">Saint Pierre and Miquelon</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;SaintPierreMiquelon&quot;]</span></span> → <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;France&quot;]"><span class="wl-entity-label">France</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;France&quot;]</span></span></td><td>−0.419</td></tr>
<tr><td><span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Zambia&quot;]"><span class="wl-entity-label">Zambia</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Zambia&quot;]</span></span> → <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;SouthAfrica&quot;]"><span class="wl-entity-label">South Africa</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;SouthAfrica&quot;]</span></span></td><td>−0.432</td></tr>
<tr><td><span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;SaintHelena&quot;]"><span class="wl-entity-label">Saint Helena, Ascension and Tristan da Cunha</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;SaintHelena&quot;]</span></span> → <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;UnitedKingdom&quot;]"><span class="wl-entity-label">United Kingdom</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;UnitedKingdom&quot;]</span></span></td><td>−0.451</td></tr>
<tr><td><span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;AmericanSamoa&quot;]"><span class="wl-entity-label">American Samoa</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;AmericanSamoa&quot;]</span></span> → <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Australia&quot;]"><span class="wl-entity-label">Australia</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Australia&quot;]</span></span></td><td>−0.507</td></tr>
<tr><td><span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;FalklandIslands&quot;]"><span class="wl-entity-label">Falkland Islands</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;FalklandIslands&quot;]</span></span> → <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;UnitedKingdom&quot;]"><span class="wl-entity-label">United Kingdom</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;UnitedKingdom&quot;]</span></span></td><td>−0.68</td></tr>
<tr><td><span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Uruguay&quot;]"><span class="wl-entity-label">Uruguay</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Uruguay&quot;]</span></span> → <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Argentina&quot;]"><span class="wl-entity-label">Argentina</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Argentina&quot;]</span></span></td><td>−0.917</td></tr>
</tbody>
</table>

<table class="wl-data">
<caption>Top 10 Relationships Where Countries Are Most Dependent on Partners as Export Markets</caption>
<tbody>
<tr><td><span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Chad&quot;]"><span class="wl-entity-label">Chad</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Chad&quot;]</span></span> → <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;UnitedStates&quot;]"><span class="wl-entity-label">United States</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;UnitedStates&quot;]</span></span></td><td>0.851</td></tr>
<tr><td><span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;SaoTomePrincipe&quot;]"><span class="wl-entity-label">São Tomé and Príncipe</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;SaoTomePrincipe&quot;]</span></span> → <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Japan&quot;]"><span class="wl-entity-label">Japan</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Japan&quot;]</span></span></td><td>0.682</td></tr>
<tr><td><span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Guam&quot;]"><span class="wl-entity-label">Guam</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Guam&quot;]</span></span> → <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Japan&quot;]"><span class="wl-entity-label">Japan</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Japan&quot;]</span></span></td><td>0.532</td></tr>
<tr><td><span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Somalia&quot;]"><span class="wl-entity-label">Somalia</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Somalia&quot;]</span></span> → <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;UnitedArabEmirates&quot;]"><span class="wl-entity-label">United Arab Emirates</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;UnitedArabEmirates&quot;]</span></span></td><td>0.507</td></tr>
<tr><td><span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Mongolia&quot;]"><span class="wl-entity-label">Mongolia</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Mongolia&quot;]</span></span> → <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;China&quot;]"><span class="wl-entity-label">China</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;China&quot;]</span></span></td><td>0.449</td></tr>
<tr><td><span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Turkmenistan&quot;]"><span class="wl-entity-label">Turkmenistan</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Turkmenistan&quot;]</span></span> → <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Ukraine&quot;]"><span class="wl-entity-label">Ukraine</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Ukraine&quot;]</span></span></td><td>0.438</td></tr>
<tr><td><span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;DemocraticRepublicCongo&quot;]"><span class="wl-entity-label">Democratic Republic of the Congo</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;DemocraticRepublicCongo&quot;]</span></span> → <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;China&quot;]"><span class="wl-entity-label">China</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;China&quot;]</span></span></td><td>0.425</td></tr>
<tr><td><span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Mozambique&quot;]"><span class="wl-entity-label">Mozambique</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Mozambique&quot;]</span></span> → <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Netherlands&quot;]"><span class="wl-entity-label">Netherlands</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Netherlands&quot;]</span></span></td><td>0.398</td></tr>
<tr><td><span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;RepublicCongo&quot;]"><span class="wl-entity-label">Republic of the Congo</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;RepublicCongo&quot;]</span></span> → <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;UnitedStates&quot;]"><span class="wl-entity-label">United States</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;UnitedStates&quot;]</span></span></td><td>0.395</td></tr>
<tr><td><span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;Haiti&quot;]"><span class="wl-entity-label">Haiti</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;Haiti&quot;]</span></span> → <span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: Entity[&quot;Country&quot;, &quot;UnitedStates&quot;]"><span class="wl-entity-label">United States</span></span><span class="wl-entity-text" style="display: none !important;">Entity[&quot;Country&quot;, &quot;UnitedStates&quot;]</span></span></td><td>0.367</td></tr>
</tbody>
</table>
:::

Countries at the top of the import-dependent list (like Uruguay with Argentina) rely heavily on specific partners for their imports while exporting proportionally less to those same partners. Conversely, countries at the top of the export-dependent list (like Chad with the United States) are highly dependent on specific markets for their exports while importing proportionally less from those partners.

### Global export communities by modularity

The network visualizations we’ve examined so far don’t immediately show us how countries naturally cluster into trading groups or blocs. To identify these natural groupings, we can apply community detection algorithms to our weighted export network. Using modularity-based community detection on our weighted export network, we can identify clusters of countries that trade more with each other than with the rest of the world. 

Visualise groups of countries whose mutual exports represent larger shares of total national exports than exports from other countries (white represents missing data): {codetext}

:::cell hide=input
```wolfram
SeedRandom[1];
Module[{communities, colors, method = "Modularity"},
    communities = FindGraphCommunities[globalWeightedExportRelationships,
    Method -> method];
    colors =(*ColorBrewerData["Paired",10]*)RandomSample[
    ColorData[24] /@ Range[Length[communities]]];
    Labeled[
      Rasterize[#, ImageSize -> Large, RasterSize -> 1500] &@ GeoRegionValuePlot[
      Flatten[Map[Thread,
          Thread[Map[CountryData[#, "FullPolygon"] &, communities, {2}] -> colors]]],
      GeoBackground -> {"Coastlines", {"Land" -> White}}, ImageSize -> Full,
      GeoProjection -> "WinkelTripel",
      GeoCenter -> Entity["City", {"Berlin", "Berlin", "Germany"}],
      PlotLabel -> Style[
        "Global Weighted Commerce Export Communities by " <> method, 40]],
      Column[Row[#, Spacer[0]] & /@ Thread[
        {colors, Map[ReverseSortBy[#, #["Population"] &] &, communities]}],
      Dividers -> Center, Spacings -> 1],
    Bottom
      ]]
```

![Output](https://phileasdg.github.io/media/posts/trading-places-a-network-analysis-of-global-commerce/1a1ddw0auqv6f.png =2637x2009)
:::

*Compare the plot above to this map of free trade areas worldwide from Wikipedia:*

![](https://phileasdg.github.io/media/posts/trading-places-a-network-analysis-of-global-commerce/0pk71zdgnpvxx.png =1386x639)

*(**[Wikipedia: Trade bloc](https://en.wikipedia.org/wiki/Trade_bloc)**, Free trade areas worldwide, by user* *[Emilfaro](https://commons.wikimedia.org/wiki/User:Emilfaro)**)*

The modularity-based community detection results show striking regional patterns that largely overlap with established trade blocs and agreements. North America, South America, Europe, Russia and parts of Central Asia, China and parts of Southeast Asia, and Australia/New Zealand each form distinct communities. These natural groupings often mirror formal trade agreements like NAFTA, MERCOSUR, the EU, ASEAN, and others, demonstrating how geographic proximity and policy decisions reinforce natural trading patterns.

## Reflection and Concluding Notes

The analysis here reveals how smaller economies often develop asymmetric trade relationships with larger ones, sometimes relying heavily on a single partner for either imports or exports without reciprocity. These dependencies create potential vulnerabilities but also reflect practical economic realities shaped by geography, historical connections, and resource distribution.

Perhaps most interesting is how the detected trade communities largely align with formal trade agreements while occasionally revealing unexpected connections. These natural groupings demonstrate that while policy decisions certainly influence trade patterns, underlying economic complementarity and geographic proximity remain important forces in shaping global commerce.

This network perspective on international trade provides a different lens through which to understand global economic relationships; one that emphasizes connections and interdependencies rather than just individual country statistics. As global trade continues to evolve amid changing geopolitical landscapes, these network representations offer valuable insights into the resilience and vulnerability of international commercial relationships.
