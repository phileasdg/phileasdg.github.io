---
title: Earth's Hottest Day Ever Recorded - July 22, 2024 - Analysed and Visualised Through Climate Data
date: 2024-07-28T09:17
tags:
  - Environmental Science
  - Geography & GIS
  - Wolfram Language
  - Work at Wolfram
thumbnail: media/posts/earths-hottest-day-ever-recorded-july-22-2024-analyzed-and-visualised-through-climate-data/Hottest-day-on-earth-Social-Media-2.png
date_published: 2024-07-28T09:17:34+02:00
date_modified: 2026-01-17T17:23:35+01:00
---

July 22, 2024 was the hottest day in recorded history, according to provisional data from the European climate service.

**Note:** This post was originally a short technical article I shared on the Wolfram Community forum. For an interactive experience with live demonstrations or to download this text and source code as a Wolfram Notebook, please visit the original post [here](https://community.wolfram.com/groups/-/m/t/3234937). 

## Introduction

On July 24, 2024, [the Associated Press reported that July 22, 2024 broke the record for the hottest day ever recorded on earth](https://apnews.com/article/hottest-day-ever-climate-change-weather-heat-extreme-global-warming-8e2b0b7fa0360ecb931ca333a832c694), according to provisional data from the European climate service, Copernicus.

In the article, Sibi Arasu and Seth Borenstein report that “Monday was 0.06 degrees Celsius (0.1 degree Fahrenheit) hotter than Sunday, which was .01 degrees Celsius hotter (0.2 degrees Fahrenheit) than the previous hottest day on record, July 6, 2023.”

The data they cite are from the [ECMWF Reanalysis v5 (ERA5) dataset](https://cds.climate.copernicus.eu/datasets/reanalysis-era5-single-levels?tab=overview), which provides hourly spatial estimates of many atmospheric, land and oceanic climate variables, including surface air temperature and sea surface temperature, daily, from 1940 to the present day.

While Copernicus provides free access to these data, the size of raw dataset files (which are large gridded data layer stacks stored in NetCDF format) makes many ad hoc analyses prohibitively expensive. However, and fortunately, Copernicus and the University of Maine’s Climate Change Institute both provide trackers for the average global temperature based on ERA5 data. These are:

- Copernicus’ Climate Pulse: [https://pulse.climate.copernicus.eu/](https://pulse.climate.copernicus.eu/) (near real time, typically 2 days behind)

- The University of Maine’s Climate Reanalyzer: [https://climatereanalyzer.org/clim/t2_daily/?dm_id=world](https://climatereanalyzer.org/clim/t2_daily/?dm_id=world) (a few more days delay)

How easy would it be to import and study these data in the Wolfram Language? Let’s find out.

## Getting Global Mean Surface Temperature Data

### Importing and Preprocessing Data from Climate Pulse:

Climate Pulse conveniently provides a [link](https://sites.ecmwf.int/data/climatepulse/data/series/era5_daily_series_2t_global.csv) to download a table of global surface air temperature data from 1940 to the latest data available. Let’s import these data: {codetext}

:::cell
```wolfram
surfaceAirTempData = 
 Import["https://sites.ecmwf.int/data/climatepulse/data/series/era5_daily_series_2t_global.csv", "Dataset", HeaderLines -> 19][All, 
   KeyMap[Last[StringSplit[#, "\n"]] &, #] &] //(*iconize:Function*)(
  Dataset[#, MaxItems -> 5]& )(*/iconize*)
```

<table class="wl-data">
<caption>Rows 1–5 of 30,887</caption>
<thead>
<tr><th>date</th><th>2t</th><th>clim&#95;91-20</th><th>ano&#95;91-20</th><th>status</th></tr>
</thead>
<tbody>
<tr><td>1940-01-01</td><td>11.72</td><td>12.48</td><td>-0.76</td><td>FINAL</td></tr>
<tr><td>1940-01-02</td><td>11.66</td><td>12.47</td><td>-0.81</td><td>FINAL</td></tr>
<tr><td>1940-01-03</td><td>11.66</td><td>12.47</td><td>-0.8</td><td>FINAL</td></tr>
<tr><td>1940-01-04</td><td>11.68</td><td>12.46</td><td>-0.78</td><td>FINAL</td></tr>
<tr><td>1940-01-05</td><td>11.6</td><td>12.45</td><td>-0.85</td><td>FINAL</td></tr>
</tbody>
</table>
:::

Neat! The columns key (dropped from the .csv table during the import) defines the columns as: 

```text
# Columns:
#  2t: Daily mean absolute temperature based on hourly values from 00 to 23 UTC
#  clim_91-20: Daily climatology for 1991-2020
#  ano_91-20: Daily anomaly relative to the 1991-2020 daily climatology
#  status: Preliminary or final

# Units: deg. C
# Last updated: 25 Jul 2024
```

To construct time series from these data, it'll help to convert the values from the date column into Wolfram Language date objects: {codetext}

:::cell
```wolfram
surfaceAirTempData = 
 surfaceAirTempData[
   All, <|#, 
     "date" -> 
      FromDateString[#date, {"Year", "-", "Month", "-", 
        "Day"}]|> &] //(*iconize:Function*)(
  Dataset[#, MaxItems -> 5]& )(*/iconize*)
```

<table class="wl-data">
<caption>Rows 1–5 of 30,887</caption>
<thead>
<tr><th>date</th><th>2t</th><th>clim&#95;91-20</th><th>ano&#95;91-20</th><th>status</th></tr>
</thead>
<tbody>
<tr><td>Mon 1 Jan 1940</td><td>11.72</td><td>12.48</td><td>-0.76</td><td>FINAL</td></tr>
<tr><td>Tue 2 Jan 1940</td><td>11.66</td><td>12.47</td><td>-0.81</td><td>FINAL</td></tr>
<tr><td>Wed 3 Jan 1940</td><td>11.66</td><td>12.47</td><td>-0.8</td><td>FINAL</td></tr>
<tr><td>Thu 4 Jan 1940</td><td>11.68</td><td>12.46</td><td>-0.78</td><td>FINAL</td></tr>
<tr><td>Fri 5 Jan 1940</td><td>11.6</td><td>12.45</td><td>-0.85</td><td>FINAL</td></tr>
</tbody>
</table>
:::

### Constructing and Plotting Time Series from the Data:

Now that we have the data, we can get a time series of daily mean absolute temperatures like so: {codetext}

:::cell
```wolfram
dailyMeanSurfaceAirTempTS = 
 TimeSeries[Normal[surfaceAirTempData[All, {#"date", #"2t"} &]]]
```

![Output](https://phileasdg.github.io/media/posts/earths-hottest-day-ever-recorded-july-22-2024-analyzed-and-visualised-through-climate-data/output-06.png =329x47)
:::

Plotting it is as easy as: {codetext}

:::cell
```wolfram
DateListPlot[dailyMeanSurfaceAirTempTS,
 PlotLabel -> 
  "Mean Daily Surface Air Temperature, World (90°S-90°N, 0-360°E)",
 FrameLabel -> {"Year", "Temperature (°C)"},
 ImageSize -> Large]
```

![Output](https://phileasdg.github.io/media/posts/earths-hottest-day-ever-recorded-july-22-2024-analyzed-and-visualised-through-climate-data/output-08.png =573x379)
:::

### Verifying the Claims Made by the AP &amp; Others:

Based on these data, was the hottest day on record really last Monday? Let's confirm: {codetext}

:::cell
```wolfram
MaximalBy[surfaceAirTempData, "2t"]
```

<table class="wl-data">
<thead>
<tr><th>date</th><th>2t</th><th>clim&#95;91-20</th><th>ano&#95;91-20</th><th>status</th></tr>
</thead>
<tbody>
<tr><td>Mon 22 Jul 2024</td><td>17.16</td><td>16.25</td><td>0.9</td><td>FINAL</td></tr>
</tbody>
</table>
:::

What were the top 5 hottest recorded days since 1940? {codetext}

:::cell
```wolfram
MaximalBy[surfaceAirTempData, "2t", 5]
```

<table class="wl-data">
<thead>
<tr><th>date</th><th>2t</th><th>clim&#95;91-20</th><th>ano&#95;91-20</th><th>status</th></tr>
</thead>
<tbody>
<tr><td>Mon 22 Jul 2024</td><td>17.16</td><td>16.25</td><td>0.9</td><td>FINAL</td></tr>
<tr><td>Tue 23 Jul 2024</td><td>17.15</td><td>16.25</td><td>0.9</td><td>FINAL</td></tr>
<tr><td>Sun 21 Jul 2024</td><td>17.09</td><td>16.25</td><td>0.85</td><td>FINAL</td></tr>
<tr><td>Wed 24 Jul 2024</td><td>17.09</td><td>16.26</td><td>0.84</td><td>PRELIMINARY</td></tr>
<tr><td>Thu 6 Jul 2023</td><td>17.08</td><td>16.2</td><td>0.88</td><td>FINAL</td></tr>
</tbody>
</table>
:::

Note that the top four hottest days on record were this month.

## Reproducing the Famous Global Mean Surface Temperature Multi-Year Overlay Plot

With the data we have collected, we can now reproduce the now famous year over year plot of global mean surface temperatures from Climate Pulse: {codetext}

:::cell
```wolfram
Module[{data, colors, keys, styles, legend},
 (*Group data by year, then interpret each date as if it were in 2000, and convert the data for each year into time series:*)
 data = surfaceAirTempData[GroupBy[DateValue[#date, "Year"] &]][All, 
    All, {DateObject[
       Prepend[DateValue[#"date", {"Month", "Day"}], 2000]], #"2t"} &][
   All, TimeSeries];
 (*Add the mean time series from 1991 to 2020 to the data:*)
 data = Append[
   data, ("1991-2020 mean" -> Mean[KeyTake[data, Range[1991, 2020]]])];
 (*Get legend keys:*)
 keys = Normal[Keys[data]];
 (*Define the colors and styles for each time series:*)
 colors = 
  Replace[keys, {2023 -> Orange, 2024 -> Red, 
    "1991-2020 mean" -> Gray, _ -> LightGray}, 1];
 styles = Thread[{
    Replace[
     keys, {2023 -> Thickness[10^-2.5], 2024 -> Thickness[10^-2.5], 
      "1991-2020 mean" -> {Dashed, Thickness[10^-2.5]}, _ -> 
       Thickness[10^-2.8]}, 1],
    colors
    }];
 (*Plot the overlaid time series with the appropriate legend:*)
 legend = 
  LineLegend[Directive @@@ styles, #, LegendLayout -> {"Column", 6}] &@
   keys;
 Labeled[
  DateListPlot[TemporalData[Normal[Values[data]]],
   PlotStyle -> styles,
   PlotLabel -> 
    Pane[Column[{Text[
        Style["Daily Surface Air Temperature, World, (90°S-90°N, 0-360°E)", {18, Black}]], 
       Text["Dataset: ECMWF Reanalysis v5 (ERA5) downloaded from C3S, and provided by pulse.climate.copernicus.eu"]}], 600, 
     Alignment -> Center], 
   FrameLabel -> {Automatic, Style["Temperature (°C)", 14]}, 
   GridLines ->(*iconize:List*){{
DateObject[{2000, 1, 1}, "Day"], 
DateObject[{2000, 2, 1}, "Day"], 
DateObject[{2000, 3, 1}, "Day"], 
DateObject[{2000, 4, 1}, "Day"], 
DateObject[{2000, 5, 1}, "Day"], 
DateObject[{2000, 6, 1}, "Day"], 
DateObject[{2000, 7, 1}, "Day"], 
DateObject[{2000, 8, 1}, "Day"], 
DateObject[{2000, 9, 1}, "Day"], 
DateObject[{2000, 10, 1}, "Day"], 
DateObject[{2000, 11, 1}, "Day"], 
DateObject[{2000, 12, 1}, "Day"]}, 
Range[11, 18]}(*/iconize*), ImageSize -> Large],
  legend, Bottom]
 ]
```

![Output](https://phileasdg.github.io/media/posts/earths-hottest-day-ever-recorded-july-22-2024-analyzed-and-visualised-through-climate-data/output-14.png =579x744)
:::

## Getting These Data for Specific Time Ranges and Regions from Climate Reanalyzer

It would be helpful to have a function that automates the process of importing these data for different available regions and time ranges.

This task is quite straightforward using data from Climate Reanalyzer.

Define a function to import time series from Climate Reanalyzer: {codetext}

:::cell init
```wolfram
ClearAll[CRDailySurfaceAirTemp]
CRDailySurfaceAirTemp[
  area_String : "world", {startDate_DateObject, endDate_DateObject}] :=
  Module[{data = 
     Import["https://climatereanalyzer.org/clim/t2_daily/json/era5_" <>
        ToLowerCase[area] <> "_t2_day.json", "Dataset"]},
   TimeSeriesWindow[
    TimeSeries@
     DeleteCases[
      Normal@Flatten[
        data[Select[StringLength[#name] === 4 &]][All, 
         Thread[{DateRange[
             DateObject[{ToExpression[#name], 1, 1}],
             
             DateObject[{ToExpression[#name], 1, 1}] + 
              Quantity[Length[#data] - 1, "Days"]], #data}] &], 
        1], {_, Null}], {startDate, endDate}]
   ] /; (MemberQ[{"world", "nh", "sh", "arctic", "antarctic", 
      "tropics"}, ToLowerCase[area]] && 
    startDate >= DateObject[{1940, 1, 1}] && 
    endDate <= Today - Quantity[7, "Days"])

CRDailySurfaceAirTemp[area_String : "world"] := 
 CRDailySurfaceAirTemp[
  area, {DateObject[{1940, 1, 1}], Today - Quantity[7, "Days"]}]
```
:::

The function supports importing data from six regions, specified with the area parameter: 

- "World" → The whole world, 90°S-90°N, 0-360°E
- "NH" → The northern hemisphere, 0-90°N, 0-360°E
- "SH" → The southern hemisphere, 0-90°S, 0-360°E
- "Arctic" → 66.5-90°N, 0-360°E
- "Antarctic" → 66.5-90°S, 0-360°E
- "Tropics" → 23.5°S-23.5°N, 0-360°E

And takes an optional second argument specifying the start and end date for the requested data range in a list (from January 1st 1940 to seven days ago).

Consider the following example:

Request and plot the time series of daily surface temperatures in the Arctic from 1990 to 2000: {codetext}

:::cell
```wolfram
CRDailySurfaceAirTemp[
  "Arctic", {DateObject[{1990, 1, 1}, "Day"], 
   DateObject[{2000, 1, 1}, "Day"]}];
DateListPlot[%,
 PlotLabel -> 
  "Mean Daily Surface Air Temperature, Arctic (66.5°N-90°N, 0-360°E)",
 FrameLabel -> {"Year", "Temperature (°C)"},
 ImageSize -> Large]
```

![Output](https://phileasdg.github.io/media/posts/earths-hottest-day-ever-recorded-july-22-2024-analyzed-and-visualised-through-climate-data/output-19.png =573x375)
:::

## Map Animations:

Climate Pulse hosts recent raster maps of global surface temperatures. Here is the one corresponding to last Monday: {codetext}

:::cell
```wolfram
Labeled[Import[
  "https://sites.ecmwf.int/data/climatepulse/maps/wrap/daily/2t/absolute/2024/climpulse_map_era5_wrap_daily_2t_absolute_20240722.png"], 
 Import["https://sites.ecmwf.int/data/climatepulse/colourscales/climpulse_colourscale_daily_2t_absolute_horizontal.png"], Bottom]
```

![Output](https://phileasdg.github.io/media/posts/earths-hottest-day-ever-recorded-july-22-2024-analyzed-and-visualised-through-climate-data/output-21.png =600x325)
:::

I'd like to take a moment to highlight my RemoteSensing paclet, which presently provides a WL interface to NASA's GIBS and AppEEARS APIs for remote sensing data retrieval. While my paclet does not yet support access to Copernicus ERA5 data (look out for future releases), GIBS and AppEEARS both provide access to similar data products, which we can import and work with directly in the Wolfram Language.

Please feel free to consult the paclet documentation here: [https://resources.wolframcloud.com/PacletRepository/resources/PhileasDazeleyGaist/RemoteSensing/](https://resources.wolframcloud.com/PacletRepository/resources/PhileasDazeleyGaist/RemoteSensing/)

To install the paclet, run the following code: {codetext}

:::cell
```wolfram
PacletInstall["PhileasDazeleyGaist/RemoteSensing"]
```
:::

Load the paclet: {codetext}

:::cell init
```wolfram
Needs["PhileasDazeleyGaist`RemoteSensing`"]
```
:::

Using GIBSData, list global surface air temperature products: {codetext}

:::cell
```wolfram
productSelection = 
 Select[GIBSData[], 
  StringContainsQ[#, 
    RegularExpression["(?=.*Surface)(?=.*Air)(?=.*Temperature)"]] &]
```

```wolfram-output
{"GLDAS_Near_Surface_Air_Temperature_Monthly", "NLDAS_Near_Surface_Air_Temperature_Primary_Monthly",
 "AIRS_L3_Surface_Air_Temperature_Daily_Day", "AIRS_L3_Surface_Air_Temperature_Monthly_Day",
 "AIRS_L3_Surface_Air_Temperature_Daily_Night", "AIRS_L3_Surface_Air_Temperature_Monthly_Night",
 "AIRS_L2_Surface_Air_Temperature_Day", "AIRS_L2_Surface_Air_Temperature_Night"}
```
:::

Animate a map using one of these products: {codetext}

:::cell
```wolfram
With[{product = "AIRS_L3_Surface_Air_Temperature_Monthly_Day", 
  legend =(*iconize:Import*)Import[
   "https://gibs.earthdata.nasa.gov/legends/AIRS_Surface_Air_Temperature_Monthly_Day_V.svg"](*/iconize*), 
  dateRange = 
   DateRange[DateObject[{2022, 1}, "Month"], 
    DateObject[{2023, 1}, "Month"]]},
 Legended[((GeoGraphics["World", 
        GeoServer -> GIBSGeoServer[product, "Date" -> #],
        PlotLabel -> 
         StringRiffle[{product, #(*DateString[GIBSData[product][
           "DateDefault"]]*)}, " - "],
        ImageSize -> 450]) & /@ dateRange) // 
   ListAnimate[#, AnimationRunning -> False] &, legend]]
```

![Output](https://phileasdg.github.io/media/posts/earths-hottest-day-ever-recorded-july-22-2024-analyzed-and-visualised-through-climate-data/Animation2.gif =557x242)
:::

## Conclusion

In this article, we've explored how one can readily access and analyse global climate data using the Wolfram Language. We've shown how one can pull daily global mean surface air temperature data from specific geographical ranges and plot the data over time, as well as how to import recent raster maps of global surface temperatures from Copernicus' Climate Pulse. We've also highlighted the RemoteSensing paclet, a powerful tool that can interface with NASA's GIBS and AppEEARS APIs for convenient remote sensing data retrieval. 

With these functionalities, researchers in climate science and related fields are better equipped to analyse and interpret vast amounts of climate data right from within the Wolfram Language.