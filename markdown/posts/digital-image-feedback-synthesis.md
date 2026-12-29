---
title: Digital Image Feedback Synthesis
date: 2022-12-09T03:57
tags:
  - Art
  - Complex Systems
  - Modelling
  - Programming
  - Undergraduate work
  - Wolfram Language
thumbnail: media/posts/digital-image-feedback-synthesis/Screenshot-2022-12-08-at-23.12.15.png
---

## Update:

You can read an expanded exploration of this project at [this Wolfram community forum page](https://community.wolfram.com/groups/-/m/t/2816083). If you're interested in interacting directly with my code, that's the place. ;) If not, feel free to keep reading on! :) 

## Pre(r)amble

<figure class="post__image">I still haven't found the best way to share Mathematica projects, which is a shame because it has quickly become my favourite prototyping and computational exploration programming language. Somehow, linking to Mathematica notebooks in the cloud just doesn't feel right. It feels like cheating, like I'm getting away with a pretend blog post. It's all pretty silly, but there you go. <br/><br/>Just a couple days ago, I wrote a notebook implementing a video feedback synthesis process diagram by José María Castelo from his project [MorphogenCV](https://github.com/jmcastelo/MorphogenCV). <br/><br/>Here is José's diagram: <br/><br/>![](../../media/posts/digital-image-feedback-synthesis//image.png =449x824)</figure>

<br/><br/>In this blog post, I'm going to write about this implementation and the cool things it does. I'll explore the code, providing explanations and code output as examples. Note: In this project, I wrote my code above all to be readable. It is quite slow, and I may rewrite it some day to be much faster. There are many obvious ways it could be improved, but I am satisfied now with how easy it is to parse when reading.

## Video Feedback

Video feedback is a unique visual phenomenon that occurs when a video camera is pointed at a monitor displaying the camera's own output. This creates a feedback loop, resulting in a pattern of video distortion and abstraction. By following José's diagram, we will be able to create a Mathematica function that can simulate this phenomenon and produce really cool video feedback patterns. Let's begin.

## Understanding the process

José's diagram allows us to break the feedback synthesis into discrete steps for each recursion. These are:

1. Preprocessing the input image by equalizing its histogram and optionally shifting the image hue.
2. Make three copies of the preprocessed input, and process them according to three different processes. The first process applies contrast, brightness, sharpening, rotating, and resizing adjustments to the copy. The second applies two blurring adjustments to the copy. Lastly, the third applies contrast, brightness, erosion, and blur to the copy.
3. Blend the processed copies

## Implementation

Let's see what this looks like in practice! First, let's define an input image:

:::cell
```wolfram
input = (*picture:https://phileasdg.github.io/media/posts/digital-image-feedback-synthesis/input.png*)Import["https://phileasdg.github.io/media/posts/digital-image-feedback-synthesis/input.png"](*/picture*);
```
:::

Let's preprocess the image: 

:::cell
```wolfram
prepareImage[image_, hueshift_ : 0] :=
 Module[{img = image, channels}, img = HistogramTransform[img];
  img = ColorConvert[img, "HSB"];
  channels = ColorSeparate[img, "HSB"];
  img = ColorConvert[
    ColorCombine[Join[{channels[[1]] + hueshift}, channels[[2 ;; All]]], "HSB"],
    "RGB"]]
```
:::

:::cell
```wolfram
(*Prepare the sample image*)
prepared = prepareImage[input]
```

![Output](https://phileasdg.github.io/media/posts/digital-image-feedback-synthesis/output-prepared.png =120x119)
:::

Now, let's take the prepared image, and apply the processes described in the previous section to three separate copies:

The first process: 

:::cell
```wolfram
processOne[image_, scale_ : 1, θ_ : 0, brightness_ : 0, contrast_ : 0, sharpening_ : 0] :=
 Module[{img = image}, img = ImageAdjust[img];
  img = ImageAdjust[img, {contrast, brightness}];
  img = Sharpen[img, sharpening];
  img = ImageRotate[img, θ, Background -> Transparent, Masking -> Full,
    Padding -> Transparent];
  img = ImageResize[img, ImageDimensions[img][[1]] scale]]
```
:::

:::cell
```wolfram
(*Apply the first process to the prepared image*)
preparedP1 = processOne[prepared, .9, .01, -.1, .1, 1]
```

![Output](https://phileasdg.github.io/media/posts/digital-image-feedback-synthesis/output-process1.png =110x109)
:::

The second process: 

:::cell
```wolfram
processTwo[image_, blur_ : 0, radius_ : 0] := Module[{img = image}, img = Blur[img, blur];
  img = MeanFilter[img, radius]]
```
:::

:::cell
```wolfram
(*Apply the second process to the prepared image*)
preparedP2 = processTwo[prepared, 1, 1]
```

![Output](https://phileasdg.github.io/media/posts/digital-image-feedback-synthesis/output-process2.png =120x119)
:::

The third process:

:::cell
```wolfram
processThree[image_, contrast_ : 0, brightness_ : 0, erosion_ : 0, radius_ : 0] :=
 Module[{img}, img = ImageAdjust[image];
  img = ImageAdjust[img, {contrast, brightness}];
  img = Erosion[img, erosion];
  img = GaussianFilter[img, radius]]
```
:::

:::cell
```wolfram
(*Apply the third process to the prepared image*)
preparedP3 = processThree[prepared, -.1, .1, .5, 2]
```

![Output](https://phileasdg.github.io/media/posts/digital-image-feedback-synthesis/output-process3.png =120x119)
:::

Finally, we blend the resulting images together:

:::cell
```wolfram
canvas = Max[{
        ImageDimensions[preparedP1][[#]],
        ImageDimensions[preparedP2][[#]],
        ImageDimensions[preparedP3][[#]]}] & /@ Range[2] // Image[ConstantArray[0, #]] & //
   SetAlphaChannel[#, #] &;
blend = Blend[{
   ImageCompose[canvas, {preparedP1, 1}],
   ImageCompose[canvas, {preparedP2, 1}],
   ImageCompose[canvas, {preparedP3, 1}]}]
```

![Output](https://phileasdg.github.io/media/posts/digital-image-feedback-synthesis/output-blend.png =119x119)
:::

Here is a visualisation of the steps of the process: 

:::cell
```wolfram
{preparedP1, preparedP2, preparedP3};
ToExpression[StringReplace[ToString[HoldForm[{prepared, %, blend}]], {"," -> " ->"}]]
```

![Output](https://phileasdg.github.io/media/posts/digital-image-feedback-synthesis/output-steps.png =678x119)
:::

All that's left to do is tie these steps together in a function:

:::cell
```wolfram
applyFeedback[image_, hueshift_ : 0, scale_ : 1, θ_ : 0, brightness_ : 0, contrast_ : 0,
  sharpening_ : 0, blur_ : 0, radius_ : 0, erosion_ : 0] :=
 Module[{img, p1, p2, p3, canvas}, img = prepareImage[image, hueshift];
  p1 = processOne[img, scale, θ, brightness, contrast, sharpening];
  p2 = processTwo[img, blur, radius];
  p3 = processThree[img, contrast, brightness, erosion, radius];
  (*Properly scale images before blending*)
  canvas = Max[{
         ImageDimensions[p1][[#]],
         ImageDimensions[p2][[#]],
         ImageDimensions[p3][[#]]}] & /@ Range[2] // Image[ConstantArray[0, #]] & //
    SetAlphaChannel[#, #] &;
  img = Blend[{
     ImageCompose[canvas, {p1, 1}],
     ImageCompose[canvas, {p2, 1}],
     ImageCompose[canvas, {p3, 1}]}];
  img = ImageResize[img, ImageDimensions[image][[1]]]
  ]
```
:::

:::cell
```wolfram
Graphics[applyFeedback[input], ImageSize -> Tiny]
```

![Output](https://phileasdg.github.io/media/posts/digital-image-feedback-synthesis/output-apply.png =94x94)
:::

Let's visualise the first few iterations of feedback from a starting image at some arbitrary settings:

:::cell
```wolfram
Manipulate[
 NestList[applyFeedback[#,
    hueshift,
    scale, θ,
    brightness, contrast, sharpening,
    blur, radius, erosion] &, input, n],
 {{n, 5}, 1, 100, 1}, {hueshift, 0, 1}, {{scale, 1}, 0.1`, 2}, {{θ, -0.001`}, -π, π},
 {{brightness, -.1`}, -1, 1}, {{contrast, 0.1`}, 0, 1}, {{sharpening, 1}, 0, 10},
 {blur, 0, 100, 1}, {radius, 0, 100, 1}, {{erosion, .2}, 0, 2}, SaveDefinitions -> True,
 SynchronousUpdating -> False
 ]
```

![Output](https://phileasdg.github.io/media/posts/digital-image-feedback-synthesis/output-manipulate1.png =710x483)
:::

Then let's visualise the result after many iterations starting from the same input.

:::cell
```wolfram
Manipulate[
 Graphics[Nest[applyFeedback[#,
     hueshift,
     scale, θ,
     brightness, contrast, sharpening,
     blur, radius, erosion] &, input, n], ImageSize -> 300],
 {{n, 250}, 1, 500, 1}, {hueshift, 0, 1}, {{scale, 1.001}, 0.1`, 1.5},
 {{θ, -0.0001}, -2 π, 2 π},
 {{brightness, .01`}, -1, 1}, {{contrast, 0.2`}, 0, 1}, {{sharpening, 3}, 0, 10},
 {{blur, 1.5}, 0, 10}, {radius, 0, 10, 1}, {{erosion, .05}, 0, 2}, SaveDefinitions -> True,
 SynchronousUpdating -> False
 ]
```

![Output](https://phileasdg.github.io/media/posts/digital-image-feedback-synthesis/output-manipulate2.png =610x355)
:::

Here are some examples of output I got from playing around with the settings for a bit:

![](../../media/posts/digital-image-feedback-synthesis/Screenshot-2022-12-09-at-18.26.26.png =696x358)

You get these interesting stripy shapes for even very simple inputs, for instance: 

:::cell
```wolfram
shape = Rasterize[Graphics[{RGBColor[.25, .5, .75], Rotate[Rectangle[], Pi/4]}], RasterSize -> 100]
```

![Output](https://phileasdg.github.io/media/posts/digital-image-feedback-synthesis/output-shape.png =94x94)
:::

:::cell
```wolfram
Manipulate[
 Graphics[Nest[applyFeedback[#,
     hueshift,
     scale, θ,
     brightness, contrast, sharpening,
     blur, radius, erosion] &, shape, n], ImageSize -> 300],
 {{n, 250}, 1, 500, 1}, {hueshift, 0, 1}, {{scale, 1`}, 0.1`, 1.5},
 {{θ, -0.0001}, -2 π, 2 π},
 {{brightness, .01`}, -1, 1}, {{contrast, 0.2`}, 0, 1}, {{sharpening, 3}, 0, 10},
 {{blur, 1.5}, 0, 10}, {radius, 0, 10, 1}, {{erosion, .05}, 0, 2}, SaveDefinitions -> True,
 SynchronousUpdating -> False
 ]
```

![Output](https://phileasdg.github.io/media/posts/digital-image-feedback-synthesis/output-manipulate3.png =610x358)
:::

I hope this exploration was fun! I'll end this post with a gallery of curated outputs from playing around with different inputs and settings: 

<div class="gallery-wrapper"><div class="gallery" data-columns="3" data-is-empty="false" data-translation="Add images"><figure class="gallery__item"><a data-size="1000x992" href="../../media/posts/digital-image-feedback-synthesis/gallery/pattern1-3.png">![](../../media/posts/digital-image-feedback-synthesis/gallery/pattern1-3-thumbnail.png =768x762)</a></figure><figure class="gallery__item"><a data-size="1000x992" href="../../media/posts/digital-image-feedback-synthesis/gallery/pattern2-3.png">![](../../media/posts/digital-image-feedback-synthesis/gallery/pattern2-3-thumbnail.png =768x762)</a></figure><figure class="gallery__item"><a data-size="1000x992" href="../../media/posts/digital-image-feedback-synthesis/gallery/pattern3-3.png">![](../../media/posts/digital-image-feedback-synthesis/gallery/pattern3-3-thumbnail.png =768x762)</a></figure><figure class="gallery__item"><a data-size="1000x992" href="../../media/posts/digital-image-feedback-synthesis/gallery/pattern4-3.png">![](../../media/posts/digital-image-feedback-synthesis/gallery/pattern4-3-thumbnail.png =768x762)</a></figure><figure class="gallery__item"><a data-size="1000x992" href="../../media/posts/digital-image-feedback-synthesis/gallery/pattern5-3.png">![](../../media/posts/digital-image-feedback-synthesis/gallery/pattern5-3-thumbnail.png =768x762)</a></figure><figure class="gallery__item"><a data-size="1000x1000" href="../../media/posts/digital-image-feedback-synthesis/gallery/pattern6-3.png">![](../../media/posts/digital-image-feedback-synthesis/gallery/pattern6-3-thumbnail.png =768x768)</a></figure><figure class="gallery__item"><a data-size="1000x1000" href="../../media/posts/digital-image-feedback-synthesis/gallery/pattern7-3.png">![](../../media/posts/digital-image-feedback-synthesis/gallery/pattern7-3-thumbnail.png =768x768)</a></figure><figure class="gallery__item"><a data-size="1000x1000" href="../../media/posts/digital-image-feedback-synthesis/gallery/pattern8-3.png">![](../../media/posts/digital-image-feedback-synthesis/gallery/pattern8-3-thumbnail.png =768x768)</a></figure><figure class="gallery__item"><a data-size="1000x1000" href="../../media/posts/digital-image-feedback-synthesis/gallery/pattern9-3.png">![](../../media/posts/digital-image-feedback-synthesis/gallery/pattern9-3-thumbnail.png =768x768)</a></figure>
<figure class="gallery__item"><a data-size="1000x1000" href="../../media/posts/digital-image-feedback-synthesis/gallery/pattern10-3.png">![](../../media/posts/digital-image-feedback-synthesis/gallery/pattern10-3-thumbnail.png =768x768)</a></figure>
<figure class="gallery__item"><a data-size="1000x1000" href="../../media/posts/digital-image-feedback-synthesis/gallery/pattern11-3.png">![](../../media/posts/digital-image-feedback-synthesis/gallery/pattern11-3-thumbnail.png =768x768)</a></figure>
<figure class="gallery__item"><a data-size="1000x1000" href="../../media/posts/digital-image-feedback-synthesis/gallery/pattern12-3.png">![](../../media/posts/digital-image-feedback-synthesis/gallery/pattern12-3-thumbnail.png =768x768)</a></figure>
<figure class="gallery__item"><a data-size="1000x1000" href="../../media/posts/digital-image-feedback-synthesis/gallery/pattern13-3.png">![](../../media/posts/digital-image-feedback-synthesis/gallery/pattern13-3-thumbnail.png =768x768)</a></figure>
<figure class="gallery__item"><a data-size="1000x1000" href="../../media/posts/digital-image-feedback-synthesis/gallery/pattern14-3.png">![](../../media/posts/digital-image-feedback-synthesis/gallery/pattern14-3-thumbnail.png =768x768)</a></figure>
<figure class="gallery__item"><a data-size="1000x1000" href="../../media/posts/digital-image-feedback-synthesis/gallery/pattern15-3.png">![](../../media/posts/digital-image-feedback-synthesis/gallery/pattern15-3-thumbnail.png =768x768)</a></figure>