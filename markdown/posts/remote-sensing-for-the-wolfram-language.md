---
title: Remote Sensing for the Wolfram Language
date: 2023-07-12T05:58
tags:
  - Environmental Science
  - Geography & GIS
  - Programming
  - Wolfram Language
  - Work at Wolfram
thumbnail: media/posts/remote-sensing-for-the-wolfram-language/BlogHeader-2.png
---

## Some Context

This summer, I was fortunate to attend the Wolfram Summer School at Bentley University in Waltham MA. It was a fast-paced, intense, challenging and exciting experience, and I am grateful to all who contributed to making it such a motivating and worthwhile three weeks. 

The Wolfram Summer School is an educational program hosted by Wolfram Research, the company behind Wolfram Alpha, Mathematica, and the Wolfram Language. It brings together students once a year to explore cutting-edge computational topics, problem-solving techniques, and hands-on projects using Wolfram tech. Students engage in collaborative learning, work on their projects with industry experts, and develop practical skills in computational thinking and programming. 

At the heart of the program for each student is their summer school project. Students at the Wolfram Summer School choose (or are sometimes assigned) a project to work on in meetings with Stephen Wolfram and their summer school mentors. For my project, I decided to build as versatile and robust a remote sensing tool as I could for the Wolfram Language. 

My project progressed quickly throughout the program with the help and guidance of my project mentor, [Christopher Wolfram](https://christopherwolfram.com/), whose support was crucial to my success. At the end of the summer school, I delivered a presentation on my work, as well as a [post on the Wolfram Community forum](https://community.wolfram.com/groups/-/m/t/2959942), and a [Wolfram Language paclet: RemoteSensing](https://resources.wolframcloud.com/PacletRepository/resources/PhileasDazeleyGaist/RemoteSensing/). 

You can also view other WSS projects [here](https://www.wolframcloud.com/obj/microsites/summerschool/projects.html).

## The RemoteSensing Paclet

**Just a heads up: **If you decide to try my paclet, be aware that it is and will likely continue to be a bit of a *work-in-progress*. I have found it to be quite robust, but you may encounter bugs, as well as service outages from the NASA GIBS and AppEEARS APIs. If you encounter issues with my paclet, including bugs or unclear documentation, please do not hesitate to contact me so that I may address them!

**What is the RemoteSensing Paclet? **The [RemoteSensing paclet](https://resources.wolframcloud.com/PacletRepository/resources/PhileasDazeleyGaist/RemoteSensing/) contains various functions that allow you to make requests to the GIBS and AρρEEARS APIs for geographic products from various US federal agencies, and work with the returned data in the Wolfram Language. The RemoteSensing GIBS functions can be used with GeoImage and GeoGraphics through the GeoServer option, while the AρρEEARS functions can be used to request scientific grade geographic data product samples.

### Installation

To install the RemoteSensing paclet to your version of Wolfram Language, you'll need to run the following lines of code:

:::cell
```wolfram
PacletInstall["PhileasDazeleyGaist/RemoteSensing", UpdatePacletSites -> True];
```
:::

:::cell
```wolfram
PacletObject["PhileasDazeleyGaist/RemoteSensing"]
```

![Output](https://phileasdg.github.io/media/posts/remote-sensing-for-the-wolfram-language/output-paclet.png =370x48)
:::

:::cell
```wolfram
Needs["PhileasDazeleyGaist`RemoteSensing`"]
```
:::

The second line is not strictly necessary, but it will help you to make sure the paclet installed correctly, and you have the latest version (1.0.3 as of Jul 21 2023, when I am writing this blog post). 

### Example Usage

Once you have the paclet installed and imported into your active kernel session, it's ready to use! So let's see some simple examples of what that can look like.

Please note: Admittedly, this short blog post leaves out a fairly large number of things you can do with the RemoteSensing paclet. If you'd like to know more about what is possible with it (including making timelapse animations with NASA imagery), I strongly suggest you take a look at my [Wolfram Community post](https://community.wolfram.com/groups/-/m/t/2959942) about RemoteSensing, and the [RemoteSensing paclet repository page](https://resources.wolframcloud.com/PacletRepository/resources/PhileasDazeleyGaist/RemoteSensing/).

<h4>GIBS</h4>

The NASA GIBS (Global Imagery Browse Services) API is a web service provided by NASA used to access and retrieve satellite imagery and related data. The API provides an interface to access a vast collection of global Earth science data through WMTS (Web Map Tile Service).<br/>​​<br/>GIBS provides raster tiles, which can be useful for visualisation and data exploration, but should be avoided for serious research, as it does not provide access to the raw layer data. Its advantages are that it is fast, pretty robust, and very flexible.

To request GIBS data using the RemoteSensing paclet, you'll make use of the following functions:

1. `GIBSData` which retrieves information about available GIBS layers.
2. <code style="font-weight: var(--font-weight-normal);">GIBSGeoServer</code> which builds a `GeoServer` request template for a layer.

Here's an example showing how you might use them: 

Find a layer of interest:

:::cell
```wolfram
Select[GIBSData[], StringContainsQ[#, "Albedo"] &]
```

```wolfram-output media/posts/remote-sensing-for-the-wolfram-language/data/output-01.wl
{MERRA2_ISCCP_Cloud_Albedo_Monthly, MERRA2_Surface_Albedo_Monthly, MISR_TOA_Albedo_Average_Red_Monthly, MODIS_Combined_L3_Black_Sky_Albedo_Daily, MODIS_Combined_L3_White_Sky_Albedo_Daily, OMI_Single_Scattering_Albedo}
```
:::

Consult information about the layer:

:::cell
```wolfram
GIBSData["MERRA2_Surface_Albedo_Monthly"] // Dataset
```

<table class="wl-data">
<tbody>
<tr><th>Title</th><td>Surface Albedo (Monthly, MERRA2)</td></tr>
<tr><th>TileMatrixSet</th><td>GoogleMapsCompatible&#95;Level6</td></tr>
<tr><th>Template</th><td>…</td></tr>
<tr><th>DateRange</th><td>{Tue 1 Jan 1980, Thu 1 Jun 2023}</td></tr>
<tr><th>DateDefault</th><td>Thu 1 Jun 2023</td></tr>
</tbody>
</table>
:::

Visualise layer using either `GeoGraphics` or `GeoImage`:

:::cell
```wolfram
{GeoGraphics["World", GeoServer -> GIBSGeoServer["MERRA2_Surface_Albedo_Monthly"]], 
 GeoImage["World", GeoServer -> GIBSGeoServer["MERRA2_Surface_Albedo_Monthly"]]}
```

![Output](https://phileasdg.github.io/media/posts/remote-sensing-for-the-wolfram-language/output-world.png =386x127)
:::

Customise your visualisation as you might with any other `GeoGraphics` or `GeoImage` plot:

:::cell
```wolfram
{GeoGraphics["World", GeoServer -> #, GeoProjection -> "LambertAzimuthal"], 
   GeoImage[Sequence[GeoCenter -> GeoPosition["NorthPole"], GeoRange -> Quantity[4000, "Kilometers"]], 
    GeoServer -> #, GeoProjection -> "AzimuthalEquidistant"]} & @@ 
 GIBSGeoServer["MERRA2_Surface_Albedo_Monthly"]
```

![Output](https://phileasdg.github.io/media/posts/remote-sensing-for-the-wolfram-language/output-projections.png =386x180)
:::

And there you go! You've made a visualisation using a NASA GIBS WMTS product.

<h4>AρρEEARS</h4>

AρρEEARS is a geographic data access service provided by NASA. The [AρρEEARS website](https://appeears.earthdatacloud.nasa.gov/) describes it like so: “The Application for Extracting and Exploring Analysis Ready Samples (AρρEEARS) offers a simple and efficient way to access and transform geospatial data from a variety of federal data archives. AρρEEARS enables users to subset geospatial datasets using spatial, temporal, and band/layer parameters.”<br/>​<br/>AρρEEARS requires you to be signed in on [NASA EarthData](https://www.earthdata.nasa.gov/). Fortunately, it’s quite easy (and most importantly, free) to register an account, and the RemoteSensing paclet provides tools to log you in programmatically.<br/>​<br/>AρρEEARS allows you to access the real recorded data values for any available remote sensing product it offers. This makes it an appropriate tool to use if you are in need of accurate data for analysis or other scientific research. However, it is not so good for data exploration, as it can be fairly slow depending on the scale of the task and the availability of the API, and it will often return large numbers of heavy files. Use AρρEEARS if you already know what you want, and you need precise and accurate data.

To request AρρEEARS data using the RemoteSensing paclet, you'll make use of the following functions:

1. `AppEEARSData` which retrieves information about available AρρEEARS products and layers.
2. <code style="font-weight: var(--font-weight-normal);">AppEEARSImages</code> which makes a request to AρρEEARS and returns the resulting data when it completes.

Now, the AρρEEARS workflow is a little different because depending on your task, you might prefer to make an AρρEEARS request and work with it asynchronously. This is a little more involved, and although I will not show examples of it here, you can find some in my [community post](https://community.wolfram.com/groups/-/m/t/2959942), and the [paclet documentation](https://resources.wolframcloud.com/PacletRepository/resources/PhileasDazeleyGaist/RemoteSensing/).

Get a list of available AρρEEARS products with `AppEEARSData`:

:::cell
```wolfram
AppEEARSData[] // RandomSample[#, 10] &
```

```wolfram-output media/posts/remote-sensing-for-the-wolfram-language/data/output-02.wl
{MOD14A2, MYD16A2, MODTBGA, MOD13A3, MOD15A2H, MYD21A1N, MCD12Q2, MYD21A1D, MOD21A1D, MOD09Q1}
```
:::

Get information about a product:

:::cell
```wolfram
AppEEARSData["MYD09GA", "Dataset"]
```

<table class="wl-data">
<tbody>
<tr><th>Layers</th><td>{…20}</td></tr>
<tr><th>Platform</th><td>Aqua MODIS</td></tr>
<tr><th>Description</th><td>Surface Reflectance Bands 1-7</td></tr>
<tr><th>RasterType</th><td>Tile</td></tr>
<tr><th>Resolution</th><td>500/1000m</td></tr>
<tr><th>TemporalGranularity</th><td>Daily</td></tr>
<tr><th>Version</th><td>061</td></tr>
<tr><th>Available</th><td>True</td></tr>
<tr><th>DocLink</th><td>https://doi.org/10.5067/MODIS/MYD09GA.061</td></tr>
<tr><th>Source</th><td>LP DAAC</td></tr>
<tr><th>TemporalExtentStart</th><td>2002-07-04</td></tr>
<tr><th>TemporalExtentEnd</th><td>Present</td></tr>
<tr><th>Deleted</th><td>False</td></tr>
<tr><th>DOI</th><td>10.5067/MODIS/MYD09GA.061</td></tr>
<tr><th>Info</th><td></td></tr>
<tr><th>ProductAndVersion</th><td>MYD09GA.061</td></tr>
</tbody>
</table>
:::

The above dataset contains the names of available AρρEEARS layers for the MYD09GA product. Now, to request information about a specific layer, you might do this:

:::cell
```wolfram
AppEEARSData[{"MYD09GA", "sur_refl_b03_1"}, "Dataset"]
```

<table class="wl-data">
<tbody>
<tr><th>AddOffset</th><td>0.0</td></tr>
<tr><th>Available</th><td>True</td></tr>
<tr><th>DataType</th><td>float32</td></tr>
<tr><th>Description</th><td>Surface Reflectance Band 3</td></tr>
<tr><th>Dimensions</th><td>{time, YDim&#95;1, XDim&#95;1}</td></tr>
<tr><th>FillValue</th><td>−28 672</td></tr>
<tr><th>FillValueRaw</th><td>−28672</td></tr>
<tr><th>Group</th><td></td></tr>
<tr><th>IsQA</th><td>False</td></tr>
<tr><th>Layer</th><td>sur&#95;refl&#95;b03&#95;1</td></tr>
<tr><th>OrigDataType</th><td>int16</td></tr>
<tr><th>OrigValidMax</th><td>16 000</td></tr>
<tr><th>OrigValidMin</th><td>−100</td></tr>
<tr><th>QualityLayers</th><td>['QC&#95;500m&#95;1']</td></tr>
<tr><th>QualityProductAndVersion</th><td>MYD09GA.061</td></tr>
<tr><th>ScaleFactor</th><td>0.0001</td></tr>
<tr><th>Units</th><td>Reflectance</td></tr>
<tr><th>ValidMax</th><td>1.6</td></tr>
<tr><th>ValidMin</th><td>−0.01</td></tr>
<tr><th>XSize</th><td>2400</td></tr>
<tr><th>YSize</th><td>2400</td></tr>
</tbody>
</table>
:::

And you might make a request for AρρEEARS imagery using <code style="font-weight: var(--font-weight-normal);">AppEEARSImages</code> like this (note that this might take some time to process):

:::cell
```wolfram
AppEEARSImages[{"MYD09GA", "sur_refl_b03_1"}, 
  <|"BoundingBox" -> Entity["AdministrativeDivision", {"Bretagne", "France"}], 
   "StartDate" -> DatePlus[Today, Quantity[-1, "Weeks"]], "EndDate" -> Today|>] // Dataset
```

![Output](https://phileasdg.github.io/media/posts/remote-sensing-for-the-wolfram-language/output-images.png =377x508)
:::

## Closing thoughts

If you've read this far, I hope this blog post has inspired you to try [my paclet](https://resources.wolframcloud.com/PacletRepository/resources/PhileasDazeleyGaist/RemoteSensing/) for yourself. Just take a chance to mess around with it! I am actively working to maintain and improve it, and I am always excited to receive [feedback](../../pages/about/) about my work! If you find bugs or have suggestions for its improvement, please don't hesitate to be in touch with me! I look forward to your notes!
