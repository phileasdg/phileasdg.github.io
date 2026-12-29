---
title: A Dynamical Model of Immune-System Response to mRNA, Live Virus, and Inactivated Vaccines
date: 2024-05-02T15:44
tags:
  - Complex Systems
  - Modelling
  - Network Science
  - Programming
  - Wolfram Language
  - Work at Wolfram
thumbnail: media/posts/a-dynamical-model-of-immune-system-response-to-mrna-live-virus-and-inactivated-vaccines-2/Screenshot-2024-05-02-at-10.14.00.png
date_published: 2024-05-02T15:44:47+02:00
date_modified: 2026-01-17T17:24:16+01:00
---

**Note:** This post was originally a short technical article I shared on the Wolfram Community forum. For an interactive experience with live demonstrations or to download this text and source code as a Wolfram Notebook, please visit the original post [here](https://community.wolfram.com/groups/-/m/t/3055726).

**Source article:** Zhaobin Xu, Jian Song, Hongmei Zhang, Zhenlin Wei, Dongqing Wei, Jacques Demongeot, A Mathematical Model Simulating the Adaptive Immune Response in Various Vaccines and Vaccination Strategies, medRxiv 2023.10.05.23296578. DOI: [https://doi.org/10.1101/2023.10.05.23296578](https://doi.org/10.1101/2023.10.05.23296578)

## Introduction

The accomplishments of vaccination are undeniable, leading to significant advances in human health. Yet, new infectious diseases and evolving pathogens constantly challenge our understanding of vaccine efficacy and immunity. Mathematical modelling is a crucial lens through which we can reach a more comprehensive understanding of these complexities. By simulating the biological responses to vaccines, models can provide critical insights into disease progression, vaccine performance, and optimal strategies for developing vaccines.

In this short text, we’ll explore an approach to constructing one such model in the Wolfram Language. We will reproduce a compartmental dynamical model of adaptive immune responses to vaccine treatments described in a recent preprint from medRxiv.org: A Mathematical Model Simulating the Adaptive Immune Response in Various Vaccines and Vaccination Strategies [Xu et al. 2023](https://www.medrxiv.org/content/10.1101/2023.10.05.23296578v1). Compartmental models are a class of mathematical models which divide variables of interest into sections or “compartments”. Each compartment represents a specific state within the system being studied. The models track how entities, like cells or molecules, interact within and between these compartments over time.

The stated goal of the paper is to construct a novel mathematical model to quantitatively research the activation of adaptive immune responses by vaccines. This model is used to simulate and compare the dynamics of antibody levels after administering different types of vaccines (inactivated, attenuated live virus, mRNA), thereby contributing to a better understanding of the mechanisms of various vaccines and vaccination strategies. Through the model, the authors aim to suggest strategies for vaccine design, while providing a comprehensive portrait of the inducible interactions between antibodies and antigens in the immune process.

## Setup

### Dependencies

We will make use of the [CompartmentalModeling](https://resources.wolframcloud.com/PacletRepository/resources/RobertNachbar/CompartmentalModeling/) paclet. You can install and load the paclet like so:

:::cell init
```wolfram
PacletInstall["RobertNachbar/CompartmentalModeling"]
```

![The installed paclet](https://phileasdg.github.io/media/posts/a-dynamical-model-of-immune-system-response-to-mrna-live-virus-and-inactivated-vaccines-2/output-02.png =402x42)
:::

:::cell init
```wolfram
Needs["RobertNachbar`CompartmentalModeling`"];
```
:::

You can find documentation for this paclet by following [this link](https://resources.wolframcloud.com/PacletRepository/resources/RobertNachbar/CompartmentalModeling/).

### Paper Tables {closed}

:::cell init
```wolfram
reactions =
 AssociationThread[{"Index", "Reaction"}, Transpose[#1]] &@(
  Thread[{Range[Length[#]], #}] &@{
  {Transition[IgM + Antigen, Subscript[k, 1], CenterDot[IgM, Antigen]],
   Transition[CenterDot[IgM, Antigen], Subscript[k, -1], IgM + Antigen]},
  Transition[CenterDot[IgM, Antigen], Subscript[k, 2], NullCompartment], (*Removed by immune system*)
  Transition[CenterDot[IgM, Antigen], Subscript[k, 3], IgM],
  Transition[IgM, Subscript[k, 4], IgG],
  {Transition[IgM + SelfAntigen, Subscript[k, 5], CenterDot[IgM, SelfAntigen]],
   Transition[CenterDot[IgM, SelfAntigen], Subscript[k, -5], IgM + SelfAntigen]},
  Transition[CenterDot[IgM, SelfAntigen], Subscript[k, 6], NullCompartment], (*Removed by immune system*)
  Transition[CenterDot[IgM, SelfAntigen], Subscript[k, 7], IgM],
  {Transition[IgG + Antigen, Subscript[k, 8], CenterDot[IgG, Antigen]],
   Transition[CenterDot[IgG, Antigen], Subscript[k, -8], IgG + Antigen]},
  Transition[CenterDot[IgG, Antigen], Subscript[k, 9], NullCompartment], (*Removed by immune system*)
  Transition[CenterDot[IgG, Antigen], Subscript[k, 10], IgG],
  {Transition[IgG + SelfAntigen, Subscript[k, 11], CenterDot[IgG, SelfAntigen]],
   Transition[CenterDot[IgG, SelfAntigen], Subscript[k, -11], IgG + SelfAntigen]},
  Transition[CenterDot[IgG, SelfAntigen], Subscript[k, 12], NullCompartment], (*Removed by immune system*)
  Transition[CenterDot[IgG, SelfAntigen], Subscript[k, 13], IgG],
  Transition[Antigen, Subscript[k, 14], Antigen],
  Transition[IgM, Subscript[k, 15], NullCompartment], (*Degradation*)
  Transition[IgG, Subscript[k, 16], NullCompartment], (*Degradation*)
  Transition[Antigen, Subscript[k, 17], NullCompartment], (*Degradation*)
  Transition[mRNA, Subscript[k, 18], Antigen],
  Transition[mRNA, Subscript[k, 19], NullCompartment]
  });
```
:::

:::cell init
```wolfram
modelParams = With[{
names = {
Subscript[k, 1], Subscript[k, -1], Subscript[k, 2], Subscript[k, 3], Subscript[k, 4], Subscript[k, 5],
Subscript[k, -5], Subscript[k, 6], Subscript[k, 7], Subscript[k, 8], Subscript[k, -8], Subscript[k, 9],
Subscript[k, 10], Subscript[k, 11], Subscript[k, -11], Subscript[k, 12], Subscript[k, 13], Subscript[k, 14],
Subscript[k, 15], Subscript[k, 16], Subscript[k, 17], Subscript[k, 18], Subscript[k, 19]},
desc = {
"IgM-antigen binding constant",
"Dissociation constant of IgM-antigen complex",
"Clearing rate of IgM-antigen complex",
"Activation constant of IgM-antigen complex on IgM regeneration",
"Transformation rate of IgG from IgM",
"IgM-Self-antigen binding constant",
"Dissociation constant of IgM-Self-antigen complex",
"Clearing rate of IgM-Self-antigen complex",
"Activation constant of IgM-Self-antigen complex",
"IgG-antigen binding constant",
"Dissociation constant of IgG-antigen complex",
"Clearing rate of IgG-antigen complex",
"Activation constant of IgG-antigen complex on IgG regeneration",
"IgG-Self-antigen binding constant",
"Dissociation constant of IgG-Self-antigen complex",
"Clearing rate of IgG-Self-antigen complex",
"Activation constant of IgG-Self-antigen complex on IgG regeneration",
"Replication rate of viral antigens",
"Degradation rate of IgM",
"Degradation rate of IgG",
"Degradation rate of antigen",
"Translation rate of mRNA",
"Degradation rate of mRNA"},
values = (*ScientificForm/@*){
(1.*^-5), (1.*^-14), 1, 2,
(1.*^-3), (1.*^-8), (1.*^-14), 1, 2, (1.*^-5), (1.*^-14), 1, 2,
(1.*^-8), (1.*^-14), 1, 2,
.3(*for attenuated live virus vaccine*)| 0(*for other vaccines*),
0.1, 0.02, 0.02, 0.1, 0.1}},
AssociationThread[{"Name", "Description", "Value"}, {names, desc, values}]
];
```
:::

:::cell init
```wolfram
stateVars = With[{
vars = Array[Subscript[x, #] &, 9],
longVars = {
IgM, Antigen, (IgM\[CenterDot]Antigen),
IgG, (IgG\[CenterDot]Antigen), SelfAntigen,
(IgM\[CenterDot]SelfAntigen), (IgG\[CenterDot]SelfAntigen), mRNA},
meanings = {
"IgM", "Antigen", "IgM-antigen complex",
"IgG", "IgG-antigen complex", "Self-antigen",
"IgM-Self-antigen complex", "IgG-Self-antigen complex", "mRNA"},
init = {
100,
1.*^6 (*For inactivated vaccine*) |
0 (*For mRNA vaccine*) |
1 (*for attenuated live virus vaccine*),
0, 0, 0, 1.*^6, 0, 0,
0 (*For inactivated vaccine... or attenuated live virus vaccine also.*) |
1.*^6 (*For mRNA vaccine*)}},
AssociationThread[{"Variable", "LongVariable", "Meaning", "InitialValue"}, {vars, longVars, meanings, init}]
];
```
:::

## Reactions, Parameters, and State Variables of the Model

The authors of the paper helpfully provide three tables fully specifying the interactions between state variables (components) of the system, as well as model parameters and initial conditions. I have reproduced these tables below. Note that some parameter values and initial conditions depend on the selected vaccine treatment type. More precisely:

- The replication rate of viral antigens, described by parameter <em>k</em><sub>14</sub>, should be set to .3 in the case of a simulation of the administration of an attenuated live virus vaccine, and 0 otherwise.

- The initial condition of the state variable <em>x</em><sub>2</sub> (Antigen) should be set to 10<sup>6</sup> for simulation with an inactivated vaccine, 0 with an mRNA vaccine, and 1 for an attenuated live virus vaccine.

- The initial condition of the state variable <em>x</em><sub>9</sub> (mRNA) should be set to 0 for simulation with an inactivated or attenuated live virus vaccine, and 10<sup>6</sup> for an mRNA vaccine.

For a more in-depth explanation of these parameters and initial conditions, please refer to [the paper](https://www.medrxiv.org/content/10.1101/2023.10.05.23296578v1).

Table 1: Model reaction index and descriptions. {codetext}

:::cell hide=input
```wolfram
Transpose[Dataset[reactions]]
```

<table class="wl-data">
<thead>
<tr><th>Index</th><th>Reaction</th><th>Rate constant</th></tr>
</thead>
<tbody>
<tr><td>1</td><td>IgM + Antigen ⇌ IgM·Antigen</td><td>k<sub>1</sub>, k<sub>−1</sub></td></tr>
<tr><td>2</td><td>IgM·Antigen → ∅</td><td>k<sub>2</sub></td></tr>
<tr><td>3</td><td>IgM·Antigen → IgM</td><td>k<sub>3</sub></td></tr>
<tr><td>4</td><td>IgM → IgG</td><td>k<sub>4</sub></td></tr>
<tr><td>5</td><td>IgM + SelfAntigen ⇌ IgM·SelfAntigen</td><td>k<sub>5</sub>, k<sub>−5</sub></td></tr>
<tr><td>6</td><td>IgM·SelfAntigen → ∅</td><td>k<sub>6</sub></td></tr>
<tr><td>7</td><td>IgM·SelfAntigen → IgM</td><td>k<sub>7</sub></td></tr>
<tr><td>8</td><td>IgG + Antigen ⇌ IgG·Antigen</td><td>k<sub>8</sub>, k<sub>−8</sub></td></tr>
<tr><td>9</td><td>IgG·Antigen → ∅</td><td>k<sub>9</sub></td></tr>
<tr><td>10</td><td>IgG·Antigen → IgG</td><td>k<sub>10</sub></td></tr>
<tr><td>11</td><td>IgG + SelfAntigen ⇌ IgG·SelfAntigen</td><td>k<sub>11</sub>, k<sub>−11</sub></td></tr>
<tr><td>12</td><td>IgG·SelfAntigen → ∅</td><td>k<sub>12</sub></td></tr>
<tr><td>13</td><td>IgG·SelfAntigen → IgG</td><td>k<sub>13</sub></td></tr>
<tr><td>14</td><td>Antigen → Antigen</td><td>k<sub>14</sub></td></tr>
<tr><td>15</td><td>IgM → ∅</td><td>k<sub>15</sub></td></tr>
<tr><td>16</td><td>IgG → ∅</td><td>k<sub>16</sub></td></tr>
<tr><td>17</td><td>Antigen → ∅</td><td>k<sub>17</sub></td></tr>
<tr><td>18</td><td>mRNA → Antigen</td><td>k<sub>18</sub></td></tr>
<tr><td>19</td><td>mRNA → ∅</td><td>k<sub>19</sub></td></tr>
</tbody>
</table>
:::

Table 2: Estimates of the model parameters. {codetext}

:::cell hide=input
```wolfram
Transpose@Dataset[modelParams]
```

<table class="wl-data">
<thead>
<tr><th>Name</th><th>Description</th><th>Value</th></tr>
</thead>
<tbody>
<tr><td>k<sub>1</sub></td><td>IgM-antigen binding constant</td><td>0.00001</td></tr>
<tr><td>k<sub>−1</sub></td><td>Dissociation constant of IgM-antigen complex</td><td>0.00000000000001</td></tr>
<tr><td>k<sub>2</sub></td><td>Clearing rate of IgM-antigen complex</td><td>1</td></tr>
<tr><td>k<sub>3</sub></td><td>Activation constant of IgM-antigen complex on IgM regeneration</td><td>2</td></tr>
<tr><td>k<sub>4</sub></td><td>Transformation rate of IgG from IgM</td><td>0.001</td></tr>
<tr><td>k<sub>5</sub></td><td>IgM-Self-antigen binding constant</td><td>0.00000001</td></tr>
<tr><td>k<sub>−5</sub></td><td>Dissociation constant of IgM-Self-antigen complex</td><td>0.00000000000001</td></tr>
<tr><td>k<sub>6</sub></td><td>Clearing rate of IgM-Self-antigen complex</td><td>1</td></tr>
<tr><td>k<sub>7</sub></td><td>Activation constant of IgM-Self-antigen complex</td><td>2</td></tr>
<tr><td>k<sub>8</sub></td><td>IgG-antigen binding constant</td><td>0.00001</td></tr>
<tr><td>k<sub>−8</sub></td><td>Dissociation constant of IgG-antigen complex</td><td>0.00000000000001</td></tr>
<tr><td>k<sub>9</sub></td><td>Clearing rate of IgG-antigen complex</td><td>1</td></tr>
<tr><td>k<sub>10</sub></td><td>Activation constant of IgG-antigen complex on IgG regeneration</td><td>2</td></tr>
<tr><td>k<sub>11</sub></td><td>IgG-Self-antigen binding constant</td><td>0.00000001</td></tr>
<tr><td>k<sub>−11</sub></td><td>Dissociation constant of IgG-Self-antigen complex</td><td>0.00000000000001</td></tr>
<tr><td>k<sub>12</sub></td><td>Clearing rate of IgG-Self-antigen complex</td><td>1</td></tr>
<tr><td>k<sub>13</sub></td><td>Activation constant of IgG-Self-antigen complex on IgG regeneration</td><td>2</td></tr>
<tr><td>k<sub>14</sub></td><td>Replication rate of viral antigens</td><td>0.3 | 0</td></tr>
<tr><td>k<sub>15</sub></td><td>Degradation rate of IgM</td><td>0.1</td></tr>
<tr><td>k<sub>16</sub></td><td>Degradation rate of IgG</td><td>0.02</td></tr>
<tr><td>k<sub>17</sub></td><td>Degradation rate of antigen</td><td>0.02</td></tr>
<tr><td>k<sub>18</sub></td><td>Translation rate of mRNA</td><td>0.1</td></tr>
<tr><td>k<sub>19</sub></td><td>Degradation rate of mRNA</td><td>0.1</td></tr>
</tbody>
</table>
:::

Table 3: Time-dependent variables of the model characterizing the antibody-antigen interactions. {codetext}

:::cell hide=input
```wolfram
Transpose@Dataset[stateVars]
```

<table class="wl-data">
<thead>
<tr><th>Variable</th><th>LongVariable</th><th>Meaning</th><th>InitialValue</th></tr>
</thead>
<tbody>
<tr><td>x<sub>1</sub></td><td>IgM</td><td>IgM</td><td>100</td></tr>
<tr><td>x<sub>2</sub></td><td>Antigen</td><td>Antigen</td><td>1.×10<sup>6</sup> | 0 | 1</td></tr>
<tr><td>x<sub>3</sub></td><td>IgM·Antigen</td><td>IgM-antigen complex</td><td>0</td></tr>
<tr><td>x<sub>4</sub></td><td>IgG</td><td>IgG</td><td>0</td></tr>
<tr><td>x<sub>5</sub></td><td>IgG·Antigen</td><td>IgG-antigen complex</td><td>0</td></tr>
<tr><td>x<sub>6</sub></td><td>SelfAntigen</td><td>Self-antigen</td><td>1000000.</td></tr>
<tr><td>x<sub>7</sub></td><td>IgM·SelfAntigen</td><td>IgM-Self-antigen complex</td><td>0</td></tr>
<tr><td>x<sub>8</sub></td><td>IgG·SelfAntigen</td><td>IgG-Self-antigen complex</td><td>0</td></tr>
<tr><td>x<sub>9</sub></td><td>mRNA</td><td>mRNA</td><td>0 | 1.×10<sup>6</sup></td></tr>
</tbody>
</table>
:::

## Extracting Model Information

We can use tools from the <strong>CompartmentalModeling</strong> paclet to extract useful information about the model. For instance, we can use <code>CompartmentalModelGraph</code> to visualise the model’s structure:

:::cell
```wolfram
CompartmentalModelGraph[reactions["Reaction"], ImageSize -> Full]
```

![Graph of the model’s compartments and reactions](https://phileasdg.github.io/media/posts/a-dynamical-model-of-immune-system-response-to-mrna-live-virus-and-inactivated-vaccines-2/output-14.png =788x382)
:::

The CompartmentalModeling paclet contains convenient functions to streamline the process of building models. For instance, we can use <code>KineticCompartmentalModel</code> to generate differential equations from a list of component transitions (the reactions).

Fetch model data: {codetext}

:::cell
```wolfram
modelData = KineticCompartmentalModel[reactions["Reaction"], t];
Dataset[modelData]
```

![The model data](https://phileasdg.github.io/media/posts/a-dynamical-model-of-immune-system-response-to-mrna-live-virus-and-inactivated-vaccines-2/output-16.png =448x638)
:::

These data are very useful for quickly building and simulating compartmental models.

## Numerical Simulations

### Preparing Model ODEs

Owing to details related to the original code implementation of the model, the authors provide a slightly modified system of ODEs describing the model. This system is reproduced below and numerically approximated using <code>NDSolve</code> for different vaccine treatments:

Reproduce the system of ODEs from the paper: {codetext}

:::cell
```wolfram
paperODEs = {
Subscript[x, 1]'[t] ==
-Subscript[k, 4] Subscript[x, 1][t] - Subscript[k, 15] Subscript[x, 1][t] - Subscript[k, 1] Subscript[x, 1][t] Subscript[x, 2][t] + Subscript[k, -1] Subscript[x, 3][t] +
Subscript[k, 3] Subscript[x, 3][t] - Subscript[k, 5] Subscript[x, 1][t] Subscript[x, 6][t] + Subscript[k, -5] Subscript[x, 7][t] + Subscript[k, 7] Subscript[x, 7][t],
Subscript[x, 2]'[t] ==
Subscript[k, 14] Subscript[x, 2][t] - Subscript[k, 17] Subscript[x, 2][t] - Subscript[k, 1] Subscript[x, 1][t] Subscript[x, 2][t] + Subscript[k, -1] Subscript[x, 3][t] -
Subscript[k, 8] Subscript[x, 2][t] Subscript[x, 4][t] + Subscript[k, -8] Subscript[x, 5][t] + Subscript[k, 18] Subscript[x, 9][t],
Subscript[x, 3]'[t] == Subscript[k, 1] Subscript[x, 1][t] Subscript[x, 2][t] - Subscript[k, -1] Subscript[x, 3][t] - Subscript[k, 2] Subscript[x, 3][t],
Subscript[x, 4]'[t] ==
Subscript[k, 4] Subscript[x, 1][t] - Subscript[k, 16] Subscript[x, 4][t] - Subscript[k, 8] Subscript[x, 2][t] Subscript[x, 4][t] + Subscript[k, -8] Subscript[x, 5][t] +
Subscript[k, 10] Subscript[x, 5][t] - Subscript[k, 11] Subscript[x, 4][t] Subscript[x, 6][t] + Subscript[k, -11] Subscript[x, 8][t] + Subscript[k, 13] Subscript[x, 8][t],
Subscript[x, 5]'[t] == Subscript[k, 8] Subscript[x, 2][t] Subscript[x, 4][t] - Subscript[k, -8] Subscript[x, 5][t] - Subscript[k, 9] Subscript[x, 5][t],
Subscript[x, 6]'[t] == 0.`,
Subscript[x, 7]'[t] == Subscript[k, 5] Subscript[x, 1][t] Subscript[x, 6][t] - Subscript[k, -5] Subscript[x, 7][t] - Subscript[k, 6] Subscript[x, 7][t],
Subscript[x, 8]'[t] == Subscript[k, 11] Subscript[x, 4][t] Subscript[x, 6][t] - Subscript[k, -11] Subscript[x, 8][t] - Subscript[k, 12] Subscript[x, 8][t],
Subscript[x, 9]'[t] == -Subscript[k, 19] Subscript[x, 9][t]
};
```
:::

Let’s also get some replacement rules to easily convert between the variable names in plain English, and the symbols used in the paper for the model’s system of ODEs.

Plain English variables ↔ ODE variables: {codetext}

:::cell
```wolfram
{varsShort, varsLong} = Lookup[stateVars, {"Variable", "LongVariable"}];
toEng = Thread[varsShort -> varsLong];
toSym = Thread[varsLong -> varsShort];
```
:::

### Vaccine Treatment Simulations

In the paper, the authors model three cases:

1. Inactivated Vaccine Simulation

2. Attenuated Live Virus Vaccine

3. mRNA Vaccine

These cases are solved numerically in the three following sections. The inactivated vaccine and mRNA vaccines each take two injections, one at <em>t</em> = 0, the other at <em>t</em> = 50. The attenuated live-virus vaccine takes a single dose at <em>t</em> = 0. The injection dosage is 10<sup>6</sup> for all simulations.

### 1. Inactivated Vaccine Simulation

Model-specific parameters and initial conditions:

- Replication rate of viral antigens: <em>k</em><sub>14</sub> = 0

- Antigen = <em>x</em><sub>2</sub>[0] = 10<sup>6</sup>

- mRNA = <em>x</em><sub>9</sub>[0] = 0

Define model parameters corresponding to the inactivated vaccine setup: {codetext}

:::cell
```wolfram
params =
Thread[modelParams["Name"] -> modelParams["Value"]] /.
(Subscript[k, 14] -> _) -> (Subscript[k, 14] -> 0)
```

```wolfram-output media/posts/a-dynamical-model-of-immune-system-response-to-mrna-live-virus-and-inactivated-vaccines-2/data/output-20.wl
{k₁ → 0.00001, k₋₁ → 1.×10⁻¹⁴, k₂ → 1, k₃ → 2, k₄ → 0.001, k₅ → 1.×10⁻⁸, k₋₅ → 1.×10⁻¹⁴, k₆ → 1, k₇ → 2, k₈ → 0.00001, k₋₈ → 1.×10⁻¹⁴, k₉ → 1, k₁₀ → 2, k₁₁ → 1.×10⁻⁸, k₋₁₁ → 1.×10⁻¹⁴, k₁₂ → 1, k₁₃ → 2, k₁₄ → 0, k₁₅ → 0.1, k₁₆ → 0.02, k₁₇ → 0.02, k₁₈ → 0.1, k₁₉ → 0.1}
```
:::

Define initial conditions of the system corresponding to the inactivated vaccine setup: {codetext}

:::cell
```wolfram
inits = ReplaceAll[
((Equal @@@ Thread[{Through[#1[0]], #2}] &) @@
Lookup[stateVars, {"LongVariable", "InitialValue"}]),
{Antigen[0] == _ -> Antigen[0] == 1.*^6,
mRNA[0] == _ -> mRNA[0] == 0}];

Column[inits]
```

```wolfram-output media/posts/a-dynamical-model-of-immune-system-response-to-mrna-live-virus-and-inactivated-vaccines-2/data/output-22.wl
IgM[0] == 100
Antigen[0] == 1.×10⁶
(IgM·Antigen)[0] == 0
IgG[0] == 0
(IgG·Antigen)[0] == 0
SelfAntigen[0] == 1.×10⁶
(IgM·SelfAntigen)[0] == 0
(IgG·SelfAntigen)[0] == 0
mRNA[0] == 0
```
:::

Construct the system of equations for NDSolve, with parameter values and initial conditions: {codetext}

:::cell
```wolfram
sys = {
paperODEs,
WhenEvent[t == 50, Antigen[t] -> 10^6],
inits
} /.
Join[params, toEng];
```
:::

To simulate the second injection, we use <code>WhenEvent</code> to replace the value of the antigen state variable at <em>t</em> = 50 with 10<sup>6</sup>.

Solve numerically with NDSolve, from <em>t</em> = 0 to <em>t</em> = 100: {codetext}

:::cell
```wolfram
sol = First@NDSolve[sys, modelData["Variables"], {t, 0, 100}];
```
:::

Plot the solution: {codetext}

:::cell
```wolfram
Plot[Evaluate[Through[varsLong[t]] /. sol], {t, 0, 100},
PlotLegends -> varsLong, PlotRange -> Full, ImageSize -> 450]
```

![Simulated quantities over time](https://phileasdg.github.io/media/posts/a-dynamical-model-of-immune-system-response-to-mrna-live-virus-and-inactivated-vaccines-2/output-26.png =581x257)
:::

### 2. Attenuated Live Virus Vaccine

Model-specific parameters and initial conditions:

- Replication rate of viral antigens: <em>k</em><sub>14</sub> = .3

- Antigen = <em>x</em><sub>2</sub>[0] = 1

- mRNA = <em>x</em><sub>9</sub>[0] = 0

Define model parameters corresponding to the attenuated live virus vaccine setup: {codetext}

:::cell
```wolfram
params =
Thread[modelParams["Name"] -> modelParams["Value"]] /.
(Subscript[k, 14] -> _) -> (Subscript[k, 14] -> .3)
```

```wolfram-output media/posts/a-dynamical-model-of-immune-system-response-to-mrna-live-virus-and-inactivated-vaccines-2/data/output-28.wl
{k₁ → 0.00001, k₋₁ → 1.×10⁻¹⁴, k₂ → 1, k₃ → 2, k₄ → 0.001, k₅ → 1.×10⁻⁸, k₋₅ → 1.×10⁻¹⁴, k₆ → 1, k₇ → 2, k₈ → 0.00001, k₋₈ → 1.×10⁻¹⁴, k₉ → 1, k₁₀ → 2, k₁₁ → 1.×10⁻⁸, k₋₁₁ → 1.×10⁻¹⁴, k₁₂ → 1, k₁₃ → 2, k₁₄ → 0.3, k₁₅ → 0.1, k₁₆ → 0.02, k₁₇ → 0.02, k₁₈ → 0.1, k₁₉ → 0.1}
```
:::

Define initial conditions of the system corresponding to the attenuated live virus vaccine setup: {codetext}

:::cell
```wolfram
inits = ReplaceAll[
((Equal @@@ Thread[{Through[#1[0]], #2}] &) @@
Lookup[stateVars, {"LongVariable", "InitialValue"}]),
{Antigen[0] == _ -> Antigen[0] == 1,
mRNA[0] == _ -> mRNA[0] == 0}];

Column[inits]
```

```wolfram-output media/posts/a-dynamical-model-of-immune-system-response-to-mrna-live-virus-and-inactivated-vaccines-2/data/output-30.wl
IgM[0] == 100
Antigen[0] == 1
(IgM·Antigen)[0] == 0
IgG[0] == 0
(IgG·Antigen)[0] == 0
SelfAntigen[0] == 1.×10⁶
(IgM·SelfAntigen)[0] == 0
(IgG·SelfAntigen)[0] == 0
mRNA[0] == 0
```
:::

Construct the system of equations for NDSolve, with parameter values and initial conditions: {codetext}

:::cell
```wolfram
sys = {
paperODEs,
inits
} /.
Join[params, toEng];
```
:::

Solve numerically with NDSolve, from <em>t</em> = 0 to <em>t</em> = 100: {codetext}

:::cell
```wolfram
sol = First@NDSolve[sys, modelData["Variables"], {t, 0, 100}];
```
:::

Plot the solution: {codetext}

:::cell
```wolfram
Plot[Evaluate[Through[varsLong[t]] /. sol], {t, 0, 100},
PlotLegends -> varsLong, PlotRange -> Full, ImageSize -> 450]
```

![Simulated quantities over time](https://phileasdg.github.io/media/posts/a-dynamical-model-of-immune-system-response-to-mrna-live-virus-and-inactivated-vaccines-2/output-34.png =580x252)
:::

### 3. mRNA Vaccine

Model-specific parameters and initial conditions:

- Replication rate of viral antigens: <em>k</em><sub>14</sub> = 0

- Antigen = <em>x</em><sub>2</sub>[0] = 0

- mRNA = <em>x</em><sub>9</sub>[0] = 10<sup>6</sup>

Define model parameters corresponding to the mRNA vaccine setup: {codetext}

:::cell
```wolfram
params =
Thread[modelParams["Name"] -> modelParams["Value"]] /.
(Subscript[k, 14] -> _) -> (Subscript[k, 14] -> 0)
```

```wolfram-output media/posts/a-dynamical-model-of-immune-system-response-to-mrna-live-virus-and-inactivated-vaccines-2/data/output-36.wl
{k₁ → 0.00001, k₋₁ → 1.×10⁻¹⁴, k₂ → 1, k₃ → 2, k₄ → 0.001, k₅ → 1.×10⁻⁸, k₋₅ → 1.×10⁻¹⁴, k₆ → 1, k₇ → 2, k₈ → 0.00001, k₋₈ → 1.×10⁻¹⁴, k₉ → 1, k₁₀ → 2, k₁₁ → 1.×10⁻⁸, k₋₁₁ → 1.×10⁻¹⁴, k₁₂ → 1, k₁₃ → 2, k₁₄ → 0, k₁₅ → 0.1, k₁₆ → 0.02, k₁₇ → 0.02, k₁₈ → 0.1, k₁₉ → 0.1}
```
:::

Define initial conditions of the system corresponding to the mRNA vaccine setup: {codetext}

:::cell
```wolfram
inits = ReplaceAll[
((Equal @@@ Thread[{Through[#1[0]], #2}] &) @@
Lookup[stateVars, {"LongVariable", "InitialValue"}]),
{Antigen[0] == _ -> Antigen[0] == 0,
mRNA[0] == _ -> mRNA[0] == 10^6}];

Column[inits]
```

```wolfram-output media/posts/a-dynamical-model-of-immune-system-response-to-mrna-live-virus-and-inactivated-vaccines-2/data/output-38.wl
IgM[0] == 100
Antigen[0] == 0
(IgM·Antigen)[0] == 0
IgG[0] == 0
(IgG·Antigen)[0] == 0
SelfAntigen[0] == 1.×10⁶
(IgM·SelfAntigen)[0] == 0
(IgG·SelfAntigen)[0] == 0
mRNA[0] == 1000000
```
:::

Construct the system of equations for NDSolve, with parameter values and initial conditions: {codetext}

:::cell
```wolfram
sys = {
paperODEs,
WhenEvent[t == 50, mRNA[t] -> 10^6],
inits
} /.
Join[params, toEng];
```
:::

To simulate the second injection, we use <code>WhenEvent</code> to replace the value of the mRNA state variable at <em>t</em> = 50 with 10<sup>6</sup>.

Solve numerically with NDSolve, from <em>t</em> = 0 to <em>t</em> = 100: {codetext}

:::cell
```wolfram
sol = First@NDSolve[sys, modelData["Variables"], {t, 0, 100}];
```
:::

Plot the solution: {codetext}

:::cell
```wolfram
Plot[Evaluate[Through[varsLong[t]] /. sol], {t, 0, 100},
PlotLegends -> varsLong, PlotRange -> Full, ImageSize -> 450]
```

![Simulated quantities over time](https://phileasdg.github.io/media/posts/a-dynamical-model-of-immune-system-response-to-mrna-live-virus-and-inactivated-vaccines-2/output-42.png =581x257)
:::

## Closing Notes

Through the exploration of this dynamical immune response model, we have seen how mathematical modelling in the Wolfram Language can be used to derive insights into complex biological systems.

If you are interested in this work, and would like to learn more, please make sure to give the [source paper](https://www.medrxiv.org/content/10.1101/2023.10.05.23296578v1) a read! I primarily intend this post to demonstrate how one might conduct this form of modelling in the Wolfram Language. I also highly encourage you to try Bob Nachbar’s [CompartmentalModeling](https://resources.wolframcloud.com/PacletRepository/resources/RobertNachbar/CompartmentalModeling/) paclet. It is not just for biologists, but could be a valuable tool for anyone dealing with interconnected systems that can be represented as compartments.
