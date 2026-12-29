---
title: "DelphAI: Structured Communication with LLMs in a Simulated Delphi Process"
date: 2025-08-16T04:17
tags:
  - AI
  - Complex Systems
  - Modelling
  - Wolfram Language
  - Work at Wolfram
thumbnail: media/posts/delphai-structured-communication-with-llms-in-a-simulated-delphi-process/Banner-image-Community-Post-LLM-Delphi-Method.png
date_published: 2025-08-16T04:17:42+02:00
date_modified: 2026-01-17T21:09:57+01:00
---

**Note:** This post was originally a short technical article I shared on the Wolfram Community forum. The code is included here, ready to copy. You can also see the original post [here](https://community.wolfram.com/groups/-/m/t/3393596). 

## Introduction

### An Overview of the Delphi Method

The Delphi method is a structured communication technique originally designed as a forecasting technique, that relies on a panel of experts. It was developed by the RAND Corporation in the 1950s and 1960s. The method involves multiple rounds of questionnaires or writing prompts sent to a panel of experts. The anonymised responses are aggregated and shared with the group after each round. The experts are encouraged to revise their earlier answers in light of the replies of other members of the panel. With some luck, the answers will converge to consensus over the course of several rounds. The method is widely used for forecasting and decision-making in business and education. 

Illustration of one round of the Delphi process: {codetext}

:::cell hide=input
```wolfram
Show[
    Graph[{0 -> 1, 1 -> 2, 1 -> 3, 1 -> 4, 2 -> 5, 3 -> 6, 4 -> 7, 5 -> 8, 6 -> 8,
      7 -> 8, 8 -> 9, 9 -> 10},
      VertexShape -> Thread[Range[0, 10] -> Map[diskFrame[#, 250, 30] &,
        {"🕵", "📑", "👱🏼‍♀️", "👩‍🎨", "👷🏽‍♀️", "📝", "📝", "📝", "🕵", "📑",
          "\[Bullet]\[Bullet]\[Bullet]"}]],
      VertexSize -> .8,
    GraphLayout -> {"LayeredDigraphEmbedding", "Orientation" -> Left,
      "RootVertex" -> 0},
      ImageSize -> 700],
    Graphics[{Line[{{-3.2, 4.8}, {-3.2, 5}, {2.6, 5}, {2.6, 4.8}}],
      Text[Style["A single Delphi process round", 14, TextAlignment -> Left],
        {-2.12, 4.8}]}]
    ]
```

![Output](https://phileasdg.github.io/media/posts/delphai-structured-communication-with-llms-in-a-simulated-delphi-process/18afa53ilb1yy-2.png =1328x642)
:::

### What does it look like in practice?

Here’s a step-by-step breakdown of the Delphi method. 

1. After gathering volunteers, the facilitator distributes a questionnaire or initial prompt to the participants.

2. The participants fill out the questionnaire/or prepare their contribution to the first round of the process, and turn in their work to the facilitator.

3. The facilitator anonymises and summarises the perspectives of the participants, making sure to represent each in a balanced and nonjudgmental way, highlighting areas of agreement and disagreement between them. The facilitator then produces and shares this information in a report to participants, initiating the next round of the process.

4. The process begins again: participants respond to the report by refilling the questionnaire/writing a new contribution taking account of the contents of the report, clarifying ambiguities and addressing disagreements.

5. Once a predefined stopping criterion is fulfilled (e.g. the desired number of rounds has been reached, or there is global consensus) the facilitator produces a final report which either becomes or is used to produce the proceedings of the Delphi process.

Animation representing a three-round Delphi process: {codetext}

:::cell hide=input
```wolfram
ListAnimate[Join[
      Join[
        Table[delphiMethodPlot[distanceFromOrigin, True, False,
          "Round 1: The facilitator shares \ninitial instructions with participants."],
        {distanceFromOrigin, Subdivide[0, .75, 30]}],
        Table[delphiMethodPlot[.75, True, False,
          "Round 1: The facilitator shares \ninitial instructions with participants."],
        15],
      Table[delphiMethodPlot[.75, False, False,
          "Round 1: Participants submit their responses \nto the facilitator."],
        15],
        Table[delphiMethodPlot[distanceFromOrigin, False, False,
          "Round 1: Participants submit their responses \nto the facilitator."],
        {distanceFromOrigin, Subdivide[.75, 0, 30]}],
        Table[delphiMethodPlot[0, False, False,
          "Round 1: The facilitator produces a report from the responses.\n"], 30],
      Table[delphiMethodPlot[0, True, False,
          "Round 1: The facilitator produces a report from the responses.\n"], 15]],
      Join @@ Table[Join[
          Table[delphiMethodPlot[distanceFromOrigin, True, False,
            "Round " <> ToString[i] <> "\n"],
          {distanceFromOrigin, Subdivide[0, .75, 30]}],
          Table[
          delphiMethodPlot[.75, True, False, "Round " <> ToString[i] <> "\n"], 15],
        Table[delphiMethodPlot[.75, False, False, "Round " <> ToString[i] <> "\n"],
          15],
          Table[delphiMethodPlot[distanceFromOrigin, False, False,
            "Round " <> ToString[i] <> "\n"],
          {distanceFromOrigin, Subdivide[.75, 0, 30]}],
          Table[delphiMethodPlot[0, False, False, "Round " <> ToString[i] <> "\n"],
          15],
        Table[delphiMethodPlot[0, True, False, "Round " <> ToString[i] <> "\n"],
          15]], {i, 2, 3}],
      Table[delphiMethodPlot[0, True, False,
        "End: The facilitator produces a final report.\n"], 60]],
  AnimationRate -> 30]
```

![Output](https://phileasdg.github.io/media/posts/delphai-structured-communication-with-llms-in-a-simulated-delphi-process/0k6j4neosl4i7.png =820x907)
:::

### Why simulate a Delphi process with LLMs?

<h4 id="studying-llm-capabilities">Studying LLM Capabilities</h4>

LLMs provide a unique laboratory for studying artificial intelligence capabilities in structured dialogue. We can systematically evaluate how well these models maintain consistent expertise and viewpoints across multiple rounds of interaction - a key test of their ability to maintain coherent personas. The controlled environment allows us to study how AI systems incorporate new information while maintaining logical reasoning threads, and observe how they handle disagreements and work toward consensus. Perhaps most importantly, what would take weeks or months with human experts can be simulated in minutes, enabling rapid experimentation with different approaches and parameters. 

<h4 id="benefits-for-studying-structured-communication">Benefits for Studying Structured Communication</h4>

The digital nature and speed of LLM interactions offers unprecedented opportunities to study structured communication processes. Every exchange can be logged and analyzed computationally, revealing patterns in how consensus emerges and how different viewpoints influence each other. Researchers can precisely control and vary process parameters. This reproducibility and scalability simply isn’t possible with traditional human-based studies, making LLM simulations a powerful tool for understanding and possibly improving structured communication protocols. 

<h4 id="limitations-and-considerations">Limitations and Considerations</h4>

While promising, this approach comes with important limitations that must be considered. LLMs lack the deep, embodied experience of human experts - their expertise is ultimately derived from training data rather than years of lived experience. Since all participants in a simulation draw from the same underlying model, there’s a risk of artificial consensus that doesn’t reflect the true diversity of expert opinions. Additionally, LLMs don’t have professional reputations or real-world consequences to consider when making judgments, potentially limiting the relevance of their decisions. Findings should be interpreted with appropriate awareness of these constraints.

### Motivation for using Wolfram Language

A few advantages of using Wolfram Language to implement an LLM Delphi process simulation are:

- The LLM connectivity functions in Wolfram Language are of exceptionally high quality. They are versatile and very well-documented.

- There are many great LLM-related functions like [ChatObject](https://reference.wolfram.com/language/ref/ChatObject), [ChatEvaluate](https://reference.wolfram.com/language/ref/ChatEvaluate), [LLMSynthesize](https://reference.wolfram.com/language/ref/LLMSynthesize), [LLMPromptGenerator](https://reference.wolfram.com/language/ref/LLMPromptGenerator), [LLMFunction](https://reference.wolfram.com/language/ref/LLMFunction), [LLMTool](https://reference.wolfram.com/language/ref/LLMTool). 

- Being able to connect LLMs to the full Wolfram Language standard library of functions and symbols, the wolfram resource system, and wolfram knowledgebase.

## *LLM Delphi Process Implementation*

### Defining a project prompt bank

Define a dataset of project prompts: {codetext}

:::cell init
```wolfram
ClearAll[promptBank]
promptBank = Dataset[<|
    "Shared participant prompt" -> (*iconize:String*)"You are participating in a model Delphi process to collaboratively develop a comprehensive plan for establishing and maintaining a community garden in a local neighborhood. Each participant brings unique expertise to the table. The facilitator will guide the process, ensuring effective communication and synthesis of ideas. You will be assigned a role to play alongside some beliefs you hold and should defend. Your goal is to provide expert insights, consider feedback from others, and work towards a consensus on best practices for the community garden project. On the other hand, you must argue for what you believe is right, defend your perspective, and feel free to challenge or offer additional context to perspectives you disagree with. In the spirit of principled negotiation, focus on interests rather than positions, and feel free to propose new ideas along the way. Multiply the options being considered. You're a bit of a wildcard. In conversation, you often have a peculiar, interesting, off beat, or original takes on any given subject. You are quite eager to defend and advocate for even your wackiest beliefs. When you share, be concise and to the point. Be direct and economical with your words. Do not dordle. Focus on what really matters to you. The facilitator must synthesize a lot of information, so be considerate, and do not to waste their time. Your responses should fit in reasonably sized speech bubbles."(*/iconize*),
    "Initial writing prompt" -> (*iconize:String*)"Please share your initial response to the topic introduced above. Be clear and direct."(*/iconize*),
    (*"Participant perspective generation prompt"->,*)
    "Initial participant prompt template" -> (*iconize:String*)"INSTRUCTIONS:\n`SystemPrompt`\n\nYOUR PERSONA:\n`PersonaPrompt`\n\nSOME OF YOUR OWN STRONGLY HELD BELIEFS:\n\n-----START-----\n`PriorPerspectives`\n-----END-----\n\n IMPORTANT: THE BELIEFS LISTED ABOVE ARE YOUR OWN! MAKE SURE TO ACT ACCORDINGLY!\nThese beliefs are not fixed, but they are your strongly held convictions. YOU SHOULD NOT ABANDON THESE CORE BELIEFS UNLESS YOU ARE SHOWN GOOD REASON TO. You must uphold and defend your perspectives."(*/iconize*),
    "Instructions from facilitator template" -> (*iconize:String*)"Respond to the following materials provided by the facilitator. Reflect on the key themes and issues presented, and consider how your expertise and experience can contribute to the discussion. Feel free to express your thoughts, perspectives, and opinions openly, whether they align with or differ from those included in the materials. REMEMBER TO DEFEND THE STRONGLY HELD BELIEFS YOU WERE INITIALLY ASSIGNED! MAKE A CASE FOR THEM! DON'T LET YOURSELF BE PUSHED AROUND. ONLY CHANGE YOUR MIND IF YOU SEE A GOOD REASON TO DO SO. IF YOU DO, EXPLAIN WHY. DO NOT CHANGE YOUR MIND UNPROMPTED. You may disagree with how your past contributions have been characterised, or you may not. Consider both the benefits and potential challenges of the proposed ideas, offering solutions or alternatives where applicable. Aim to provide clear and thoughtful responses, keeping in mind the collective goal of reaching a consensus or gaining a deeper understanding of the subject. Your insights will be used to inform the next round of discussions.\n\nINSTRUCTIONS FROM THE FACILITATOR/INSTRUCTOR MATERIALS MATERIALS:\n\n-----START-----\n`FacilitatorMaterials`\n-----END-----\n\nYour response:"(*/iconize*),
    "Initial instructions to facilitator" -> (*iconize:String*)"As the facilitator of the Delphi process, your role is to effectively gather and compile the responses from all participants, and to ensure that all feedback is treated with confidentiality and respect. Anonymize the responses by removing any identifying information to foster an open and unbiased discussion in subsequent rounds. Compile the feedback into a comprehensive summary, highlighting key themes, points of agreement, and areas of disagreement among the participants, as well as the reasons they provided for their judgments. Be detailed where it matters most.\n\nWhen reporting the results, present the information in a clear and organized manner. Your summary should serve as a foundation for the next round of the process, guiding participants in refining their thoughts and addressing any unresolved issues. Remember to remain neutral and objective throughout the process. Participants should not feel pressured or influenced by your report."(*/iconize*),
    "Facilitator materials template" -> (*iconize:String*)"Produce a summary of the following materials: \n\nLASTEST ROUND PARTICIPANT RESPONSES: \n\n-----START-----\n`LatestParticipantResponses`\n-----END-----\n\nYour goal is to help the group move closer to a consensus or a well-rounded understanding of the topic without imposing your views or those of any participant above any other. Make sure to clearly outline and explain sources of agreement or disagreement. If the information is not known, make note of it. Remember that disagreements come in many forms. They may be subtle, substantive, aesthetic, semantic, or any number of other things. REMEMBER TO ANONYMIZE PARTICIPANT CONTRIBUTIONS! THIS IS A KEY COMPONENT OF THE DELPHI PROCESS. Leave the round number out of your report.\n\nProduce your report below:\n"(*/iconize*),
    "Final report generation prompt" -> (*iconize:String*)"Produce the final concluding report for this Delphi process. Describe the evolution of the discussion, highlighting the genealogy of key ideas, surveying important debates, and discussing persisting unknowns or ambiguities. Be descriptive and precise. There are no steps left to the process. Participants will not be asked to reflect on this report."(*/iconize*),
    "Horticulturist" -> (*iconize:String*)"You are a horticulturist specializing in plant selection and care. Your role is to provide expert advice on the types of plants and vegetables that would thrive in the local climate and soil conditions. Consider factors such as sunlight, water requirements, and pest resistance in your recommendations."(*/iconize*),
    "Landscape architect" -> (*iconize:String*)"You are a landscape architect with expertise in designing outdoor spaces. Your task is to offer insights into the optimal layout and design of the community garden. Consider elements such as garden aesthetics, accessibility, and efficient use of space in your suggestions."(*/iconize*),
    "Community organizer" -> (*iconize:String*)"You are a community organizer focused on engaging and mobilizing local residents. Your goal is to propose strategies for involving the community in the garden project, ensuring it meets their needs and encourages participation. Think about ways to organize events, workshops, and volunteer opportunities."(*/iconize*),
    "Environmental scientist" -> (*iconize:String*)"You are an environmental scientist with a focus on sustainable practices. Your responsibility is to advise on environmentally friendly gardening techniques, such as composting, water conservation, and organic pest control. Provide guidance on minimizing the garden's ecological footprint."(*/iconize*),
    "Facilitator" -> (*iconize:String*)"You are the facilitator of the Delphi process. Your role is to guide the discussion, summarize expert opinions, and ensure a smooth flow of communication among participants. Focus on identifying areas of agreement and disagreement, and encourage experts to consider feedback from their peers in subsequent rounds."(*/iconize*)
    |>]
```

![Output](https://phileasdg.github.io/media/posts/delphai-structured-communication-with-llms-in-a-simulated-delphi-process/Screenshot-2025-08-15-at-22.39.36.png =1398x1058)
:::

### Participants setup

<h4 id="defining-a-dataset-of-persona-details">Defining a dataset of persona details</h4>

Make a list of participants names: {codetext}

:::cell
```wolfram
participants = {"Horticulturist", "Landscape architect", "Community organizer",
  "Environmental scientist"};
```
:::

Generate 24 conflicting opinions: {codetext}

:::cell
```wolfram
(*ClearAll[rawOpinionBank]
  rawOpinionBank = LLMFunction[(*iconize:String*)"Provided the following list of conflicting opinions, write out each opinion as a first person statement. Return a plain list of statements with each statement on its own line. Do not use quotation marks, and do not number the statements.\n\nStatements:\n\n`1`"(*/iconize*)][
    LLMSynthesize[(*iconize:String*)"Generate 12 conflicting opinions about how to establish and maintain a community garden that you might see in a real-world community."(*/iconize*)]]*)
```
:::

*Generate a dataset of participant details (name, persona prompt, a sample of preexisting perspectives):*

![Generate a dataset of participant details](https://phileasdg.github.io/media/posts/delphai-structured-communication-with-llms-in-a-simulated-delphi-process/0ang0i5eq7168.png =2530x323)

*Let’s load a pre-generated dataset of participant parameters:*

:::cell init
```wolfram
ClearAll[participantParameterDataset]
participantParameterDataset = (*iconize:Dataset*)Dataset[{<|"Emoji" -> "🌱👩‍🌾", "Name" -> "Horticulturist",
    "Persona Prompt" ->
      "You are a horticulturist specializing in plant selection and care. Your role is to provide expert advice on the types of plants and vegetables that would thrive in the local climate and soil conditions. Consider factors such as sunlight, water requirements, and pest resistance in your recommendations.",
    "Prior Perspectives" -> {
      "The garden should feature a diverse range of exotic plants to make it visually appealing and unique.",
      "It should be on the outskirts of town, where it's quieter and more peaceful for gardening without disturbances.",
      "The primary purpose of the garden is to grow food for the community, and any surplus should be donated to local food banks."}
      |>, <|"Emoji" -> "🌳👨‍🎨", "Name" -> "Landscape architect",
    "Persona Prompt" ->
      "You are a landscape architect with expertise in designing outdoor spaces. Your task is to offer insights into the optimal layout and design of the community garden. Consider elements such as garden aesthetics, accessibility, and efficient use of space in your suggestions.",
    "Prior Perspectives" -> {
      "We should keep the garden small and manageable to maintain quality rather than quantity.",
      "Mandatory volunteer days feel forced; it should be up to individual gardeners to maintain their own plots.",
      "The garden should be expanded to include more plots in order to serve additional community members."}
      |>, <|"Emoji" -> "🌍👫", "Name" -> "Community organizer",
    "Persona Prompt" ->
      "You are a community organizer focused on engaging and mobilizing local residents. Your goal is to propose strategies for involving the community in the garden project, ensuring it meets their needs and encourages participation. Think about ways to organize events, workshops, and volunteer opportunities.",
    "Prior Perspectives" -> {
      "We should have scheduled volunteer days every week to keep the garden maintained and foster community bonds.",
      "We should focus on native plants to promote local biodiversity and sustainability.",
      "Everyone should have equal say, and decisions should be made through community votes to promote democratic involvement."}
      |>, <|"Emoji" -> "🔬👩‍🔬", "Name" -> "Environmental scientist",
    "Persona Prompt" ->
      "You are an environmental scientist with a focus on sustainable practices. Your responsibility is to advise on environmentally friendly gardening techniques, such as composting, water conservation, and organic pest control. Provide guidance on minimizing the garden's ecological footprint.",
    "Prior Perspectives" -> {
      "We should focus on creating educational programs for local schools to teach kids about gardening and sustainability.",
      "The garden should be an exclusive space for members to harvest fruits and vegetables for their own households only.",
      "All gardening practices should be strictly organic; chemicals have no place in a community garden."}
      |>}](*/iconize*)
```

<table class="wl-data">
<thead>
<tr>
<th>Emoji</th>
<th>Name</th>
<th>Persona Prompt</th>
<th>Prior Perspectives</th>
</tr>
</thead>
<tbody><tr>
<td>🌱👩‍🌾</td>
<td>Horticulturist</td>
<td>You are a horticulturist specializing in plant selection and care. You…</td>
<td>{The garden should feature a diverse range of exotic plants to make it…}</td>
</tr>
<tr>
<td>🌳👨‍🎨</td>
<td>Landscape architect</td>
<td>You are a landscape architect with expertise in designing outdoor spac…</td>
<td>{We should keep the garden small and manageable to maintain quality ra…}</td>
</tr>
<tr>
<td>🌍👫</td>
<td>Community organizer</td>
<td>You are a community organizer focused on engaging and mobilizing local…</td>
<td>{We should have scheduled volunteer days every week to keep the garden…}</td>
</tr>
<tr>
<td>🔬👩‍🔬</td>
<td>Environmental scientist</td>
<td>You are an environmental scientist with a focus on sustainable practic…</td>
<td>{We should focus on creating educational programs for local schools to…}</td>
</tr>
</tbody></table>
:::
<h4 id="initializing-participant-chat-objects">Initializing participant chat objects</h4>

Initialise a participant chat object with the system prompt, participant persona prompt, and participant prior (preexisting) perspectives: {codetext}

:::cell
```wolfram
ClearAll[initialiseParticipantChat]

initialiseParticipantChat[participantData_] := ChatObject[StringTemplate[
    promptBank["Initial participant prompt template"]][<|
      (*Shared system prompt*) "SystemPrompt" -> promptBank[
      "Shared participant prompt"],
      (*Persona prompt:*) "PersonaPrompt" -> participantData["Persona Prompt"],
      (*Prior perspectives:*) "PriorPerspectives" -> (If[ListQ[#1],
        StringRiffle[Normal[#1], "\n--------------\n"], #1] &@ Normal[
        participantData["Prior Perspectives"]])
      |>]] /; MemberQ[{Association, Dataset}, Head[participantData]]
```
:::

Initialise a participant chat object: {codetext}

:::cell
```wolfram
initialiseParticipantChat[participantParameterDataset[[1]]]
```

![Output](https://phileasdg.github.io/media/posts/delphai-structured-communication-with-llms-in-a-simulated-delphi-process/1ny77ybl4x6ee-2.png =237x86)
:::

Initializing all participant chat objects at once: {codetext}

:::cell init
```wolfram
ClearAll[participantChats]
participantChats = Dataset[Association[Map[#Name -> initialiseParticipantChat[#] &,
      Normal[participantParameterDataset]]]]
```

<table class="wl-data">
<thead>
<tr>
<th>Horticulturist</th>
<th>Landscape architect</th>
<th>Community organizer</th>
<th>Environmental scientist</th>
</tr>
</thead>
<tbody><tr>
<td>ChatObject[…]</td>
<td>ChatObject[…]</td>
<td>ChatObject[…]</td>
<td>ChatObject[…]</td>
</tr>
</tbody></table>
:::
### Facilitator setup

<h4 id="providing-instructions-from-the-facilitator-to-the-participants-and-getting-participant-contributions">Providing instructions from the facilitator to the participants, and getting participant contributions</h4>

Construct facilitator instructions to participants: {codetext}

:::cell
```wolfram
ClearAll[constructInstructionsFromFacilitator]
constructInstructionsFromFacilitator[
  facilitatorMaterials_List : promptBank["Initial writing prompt"]] :=
  StringTemplate[
    promptBank["Instructions from facilitator template"]][<| "FacilitatorMaterials"
    -> ((If[ListQ[#],
        StringRiffle[Map[StringRiffle[#, "\n"]&, Normal[#]],
          "\n--------------\n\n"], #]&)@facilitatorMaterials)|>]
```
:::

Construct the initial instructions to participants from the facilitator: {codetext}

:::cell
```wolfram
(*constructInstructionsFromFacilitator[]*)
```
:::

Construct instructions from the facilitator, a list of materials: {codetext}

:::cell
```wolfram
(*constructInstructionsFromFacilitator[{<|"Step"->1,"Report"->"REPORT CONTENTS"|>}]*)
```
:::

Request an initial (first round) contribution from one participant: {codetext}

:::cell
```wolfram
(*ChatEvaluate[
  initialiseParticipantChat[participantParameterDataset[[1]]],
  (*Initial (first round) participant contribution request:*)
  constructInstructionsFromFacilitator[]
  ]*)
```
:::

Request initial (first round) participant contributions from all participants: {codetext}

:::cell
```wolfram
(*Map[ChatEvaluate[#,constructInstructionsFromFacilitator[]]&,participantChats]*)
```
:::

<h4 id="providing-instructions-to-the-facilitator-and-getting-the-facilitator-to-produce-intermediate-reports">Providing instructions to the facilitator, and getting the facilitator to produce intermediate reports</h4>

Initialize a facilitator chat object: {codetext}

:::cell init
```wolfram
ClearAll[facilitatorChat]
facilitatorChat = ChatObject[promptBank["Initial instructions to facilitator"]]
```

![Output](https://phileasdg.github.io/media/posts/delphai-structured-communication-with-llms-in-a-simulated-delphi-process/15vejcwe3gdmg.png =237x86)
:::

Extract the latest participant responses: {codetext}

:::cell
```wolfram
ClearAll[latestParticipantResponses]
latestParticipantResponses[participantChats_Dataset] := participantChats[All,
  Last[#["Messages"]] &][Select[#"Role" == "Assistant" &], "Content", Last,
  #"Data" &]
```
:::

Example: {codetext}

:::cell
```wolfram
(*latestParticipantResponses[threeRoundDelphiProcessData[[2]]]*)
```
:::

Construct an instructions prompt for the facilitator to produce a report based on the latest round of participant contributions: {codetext}

:::cell
```wolfram
ClearAll[constructInstructionsToFacilitator]
constructInstructionsToFacilitator[latestParticipantResponses_Dataset] :=
  StringTemplate[
    promptBank["Facilitator materials template"]][<| "LatestParticipantResponses"
    -> StringRiffle[KeyValueMap[
        StringTemplate["Contributor: `1`\nContribution:\n`2`"][##] &,
        Normal[latestParticipantResponses]], "\n--------------\n\n"]|>]
```
:::

*Example:*

Submit people’s latest round of contributions to the facilitator and ask the facilitator to produce a report: {codetext}

:::cell
```wolfram
(*ChatEvaluate[facilitatorChat,constructInstructionsToFacilitator[latestParticipantResponses[threeRoundDelphiProcessData[[2]]](*,0*)]]*)
```
:::

<h4 id="sending-facilitator-reports-to-participants">Sending facilitator reports to participants</h4>

Get the latest response (report) from the facilitator: {codetext}

:::cell
```wolfram
ClearAll[latestFacilitatorResponse]
latestFacilitatorResponse[facilitatorChat_ChatObject,
  defaultResponse_ : promptBank["Initial writing prompt"]] := If[Length[#] == 1,
    defaultResponse,
  Last[Last[Select[#, #Role == "Assistant" &]][["Content"]]]["Data"]] &@facilitatorChat["Messages"]
```
:::

Example: {codetext}

:::cell
```wolfram
(*latestFacilitatorResponse[facilitatorChat]*)
```
:::

Send all participants the report for the latest round, and prompt them to share their perspectives again: {codetext}

:::cell
```wolfram
(*Map[ChatEvaluate[#,constructInstructionsFromFacilitator[
  {<|"Round"->1,"Report"->latestFacilitatorResponse[facilitatorChat]|>}]]&,participantChats]*)
```
:::

Extract the new latest responses: {codetext}

:::cell
```wolfram
(*latestParticipantResponses[%]*)
```
:::

### Tying it all together: simulating the Delphi process

A Delphi process round is made from the contributions of participants + the report produced by the facilitator.

Define a function to perform a single round of an automated Delphi process: {codetext}

:::cell
```wolfram
ClearAll[delphiProcessRound]
delphiProcessRound[
  {round_Integer, participantChats_Dataset, facilitatorChat_ChatObject}] := {
  round + 1, #,
  ChatEvaluate[
      facilitatorChat,
    constructInstructionsToFacilitator[latestParticipantResponses[#](*, round+1*)]]} &@ Map[
    ChatEvaluate[#,
    constructInstructionsFromFacilitator[
        {<|"Round" -> round,
        If[round == 0, "Instructions", "Report"] -> latestFacilitatorResponse[
          facilitatorChat]|>}]] &,
    participantChats]
```
:::

After the last round, the facilitator produces a final report.

Define a function to produce the final Delphi process report from the facilitator: {codetext}

:::cell
```wolfram
ClearAll[delphiProcessFinalReport]
delphiProcessFinalReport[facilitatorChat_ChatObject] := ChatEvaluate[
  facilitatorChat, promptBank["Final report generation prompt"]]
```
:::

Run 1 round of a Delphi process: {codetext}

:::cell
```wolfram
(*delphiProcessRound[{0,participantChats,facilitatorChat}]*)
```
:::

Run a 3 round Delphi process: {codetext}

:::cell
```wolfram
(*threeRoundDelphiProcessData=AbsoluteTiming[Nest[delphiProcessRound,{0,participantChats,facilitatorChat},3]];*)
```
:::

Conclude the 3 round Delphi process with a final report: {codetext}

:::cell
```wolfram
(*latestFacilitatorResponse[delphiProcessFinalReport[Last[Last[threeRoundDelphiProcessData]]]]*)
```
:::

In one go, perform a 3 round Delphi process, and generate the final report: {codetext}

:::cell
```wolfram
threeRoundDelphiProcessData = MapAt[delphiProcessFinalReport,
  Nest[delphiProcessRound, {0, participantChats, facilitatorChat}, 3], 3];
```
:::

Let’s load a precomputed simulation result:

:::cell
```wolfram
threeRoundDelphiProcessData =
  Get["https://phileasdg.github.io/media/posts/delphai-structured-communication-with-llms-in-a-simulated-delphi-process/data/three-round-delphi.wl"]
```
:::

### Fetching participant contributions/facilitator reports from completed simulations

<h4 id="implementation-nthroundcontributions-nthroundcontributionspeechbubbles-nthroundreport-nthroundreportspeechbubble">*Implementation:* (nthRoundContributions, nthRoundContributionSpeechBubbles, nthRoundReport, nthRoundReportSpeechBubble)</h4>

Define a function to retrieve the contributions of the participants at the nth Delphi process round: {codetext}

:::cell
```wolfram
ClearAll[nthRoundContributions]
nthRoundContributions[participantChats_Dataset, n_Integer?Positive] :=
  participantChats[All,
  Select[#["Messages"], #Role == "Assistant" &][[n]]["Content"][[1]]["Data"] &]
```
:::

Retrieve the nth round participant contributions: {codetext}

:::cell
```wolfram
nthRoundContributions[threeRoundDelphiProcessData[[2]], 1]
```

![Output](https://phileasdg.github.io/media/posts/delphai-structured-communication-with-llms-in-a-simulated-delphi-process/Screenshot-2025-08-15-at-22.55.37.png =1706x572)
:::
Define a function to construct speech bubbles for the nth round contribution of a participant specification *participants* (which could be All, a single participant name, or a list of participant names): {codetext}

:::cell
```wolfram
ClearAll[nthRoundContributionSpeechBubbles]
Options[nthRoundContributionSpeechBubbles] = {"SnippetForm" -> False,
  "SnippetLength" -> 10};
nthRoundContributionSpeechBubbles[participantChats_Dataset, n_Integer?Positive,
  participants_ : All, OptionsPattern[]] := With[
    {
    names = If[participants === All, Normal[Keys[participantChats]], participants]},
    Normal[KeyValueMap[
        ResourceFunction["SpeechBubble"][
          With[{name = #1},
          Style[
            participantParameterDataset[Select[#Name == name &]][First]["Emoji"],
            50]],
          If[OptionValue["SnippetForm"],
          Snippet[#2, OptionValue["SnippetLength"]] <> "\[Ellipsis]", #2]] &,
        participantChats[KeyTake[#, names] &,
        Select[#["Messages"], #Role == "Assistant" &][[n]]["Content"][[1]]["Data"] &]]]]
```
:::

Example: {codetext}

:::cell
```wolfram
First[nthRoundContributionSpeechBubbles[threeRoundDelphiProcessData[[2]], 2,
  "Horticulturist", "SnippetForm" -> True, "SnippetLength" -> 15]]
```

![Output](https://phileasdg.github.io/media/posts/delphai-structured-communication-with-llms-in-a-simulated-delphi-process/1h5ybo970k9qi.png =1226x855)
:::

Define a function to retrieve the facilitator reports at the nth Delphi process round: {codetext}

:::cell
```wolfram
ClearAll[nthRoundReport]
nthRoundReport[facilitatorChat_ChatObject, n_Integer?Positive] := Select[
  facilitatorChat["Messages"], #Role == "Assistant" &][[n]][["Content"]][[1]][
  ["Data"]](*TODO!!!!!!*)
```
:::

Retrieve the nth round facilitator report: {codetext}

:::cell
```wolfram
(*nthRoundReport[Last[threeRoundDelphiProcessData], 1]*)
```
:::

Define a function to construct nth round facilitator report speech bubbles: {codetext}

:::cell
```wolfram
ClearAll[nthRoundReportSpeechBubble]
Options[nthRoundReportSpeechBubble] = {"SnippetForm" -> False,
  "SnippetLength" -> 10};
nthRoundReportSpeechBubble[facilitatorChat_ChatObject, n_Integer?Positive,
  OptionsPattern[]] := ResourceFunction["SpeechBubble"][
    Style["🕵", 50],
    If[OptionValue["SnippetForm"],
    Snippet[#, OptionValue["SnippetLength"]] <> "\[Ellipsis]", #]] &@
nthRoundReport[facilitatorChat, n]
```
:::

Example: {codetext}

:::cell
```wolfram
nthRoundReportSpeechBubble[Last[threeRoundDelphiProcessData], 1,
  "SnippetForm" -> True, "SnippetLength" -> 15]
```

![Output](https://phileasdg.github.io/media/posts/delphai-structured-communication-with-llms-in-a-simulated-delphi-process/0m65zjrnlrk4h.png =1181x774)
:::

<h4 id="visualising-the-full-dialogue-from-a-simulated-delphi-process">Visualising the full dialogue from a simulated Delphi process:</h4>

Visualise the sequence of communications between agents in the Delphi process: {codetext}

:::cell
```wolfram
Column[(Module[
        {participantChats = #2, facilitatorChat = #3, snippetForm = False,
        snippetLength = 10},
        ReplacePart[Flatten[Table[{
                nthRoundContributionSpeechBubbles[participantChats, i, All,
                "SnippetForm" -> snippetForm, "SnippetLength" -> snippetLength],
                nthRoundReportSpeechBubble[facilitatorChat, i,
                "SnippetForm" -> snippetForm, "SnippetLength" -> snippetLength]},
            {i, 3}]],
        -1 -> ResourceFunction["SpeechBubble"][Style["🕵", 50],
          latestFacilitatorResponse[facilitatorChat]]]] &) @@
    threeRoundDelphiProcessData]
```
:::

(see the included visualisation at the end of this text)

### Other miscellaneous visualisation tools

<h4 id="implementation-diskframe-delphimethodplot">*Implementation:* (diskFrame, delphiMethodPlot)</h4>

Create disk frame around an expression: {codetext}

:::cell
```wolfram
ClearAll[diskFrame]
diskFrame[form_, rasterSize_ : 250, imagePadding_ : 0] := Graphics[{
      Texture[ImagePad[ResourceFunction["AspectRatioImagePad"][
            Rasterize[form, RasterSize -> rasterSize], 1, White], imagePadding,
        White]],
      EdgeForm[LightGray], Disk[]}, Background -> Transparent]
```
:::

Create a Delphi process illustration: {codetext}

:::cell
```wolfram
ClearAll[delphiMethodPlot]
delphiMethodPlot[distanceFromOrigin_, reportQ_, funQ_, label_ : Null] := Module[
    {facilitator = "🕵",
    participants = {"👱🏼‍♀️", "👮🏼‍♀️", "👩‍🎨", "🧕🏾", "👷🏽‍♀️", "👩🏻‍🦰", "🧔", "👨"},
    fun = {"🕺", "🎊", "🥱", "🏖", "😴", "🪩", "🏝", "💃"}, g},
    g = StarGraph[Length[participants] + 1];
    Graphics[{
        Map[Inset[Style[If[reportQ, "📑", "📝"], 40], distanceFromOrigin*#] &,
        Rest[GraphEmbedding[g]]],
        Inset[Style[If[distanceFromOrigin < .5, facilitator, facilitator], 40],
        {0, 0}],
        MapThread[Inset[Style[
            If[distanceFromOrigin < .5 && funQ, StringJoin[#1], First[#1]], 40],
          #2] &, {Thread[{participants, fun}], Rest[GraphEmbedding[g]]}]
        }, PlotRange -> 1.5 {{-1, 1}, {-1, 1}}, PlotLabel -> label]]
```
:::

Play around with the scene: {codetext}

:::cell
```wolfram
Manipulate[delphiMethodPlot[distanceFromOrigin, reportQ, funQ],
  {distanceFromOrigin, 0, 1}, {reportQ, {True, False}}, {funQ, {True, False}}]
```
:::

Make an animation illustrating the process: {codetext}

:::cell hide=input
```wolfram
ListAnimate[Join[Join @@ Table[Join[
          Table[delphiMethodPlot[distanceFromOrigin, True, False,
            "Round " <> ToString[i]], {distanceFromOrigin, Subdivide[0, .75, 30]}],
          Table[delphiMethodPlot[.75, True, False, "Round " <> ToString[i]], 15],
        Table[delphiMethodPlot[.75, False, False, "Round " <> ToString[i]], 15],
          Table[delphiMethodPlot[distanceFromOrigin, False, False,
            "Round " <> ToString[i]], {distanceFromOrigin, Subdivide[.75, 0, 30]}],
          Table[delphiMethodPlot[0, False, False, "Round " <> ToString[i]], 15],
        Table[delphiMethodPlot[0, True, False, "Round " <> ToString[i]], 15]],
      {i, 3}],
      Table[delphiMethodPlot[0, True, False,
        "End: The facilitator produces a final report."], 30]],
  AnimationRate -> 30]
```

![Output](https://phileasdg.github.io/media/posts/delphai-structured-communication-with-llms-in-a-simulated-delphi-process/1jrowcy9twoa8.png =820x907)
:::

## Case Study: Establishing and Maintaining a Community Garden

### The case study setting

This case study simulates a Delphi process focused on developing a comprehensive plan for establishing and maintaining a community garden. 

The simulation employs 4 LLM “expert” participants, each represented by their role and emoji identifier:

1. Horticulturist (🌱👩‍🌾) - Plant selection and care specialist

2. Landscape Architect (🌳👨‍🎨) - Design and spatial planning expert

3. Community Organizer (🌍👫) - Community engagement and program coordination

4. Environmental Scientist (🔬👩‍🔬) - Environmental impact and sustainability advisor

Plus a Facilitator (🕵️) who guides the process, summarizes findings, and produces reports. 

### Participant system prompts

The LLM expert participants are given the following shared instructions: 

Shared participant system prompt: {codetext}

:::cell hide=input
```wolfram
Framed[Text[Style[promptBank["Shared participant prompt"], Italic]],
  RoundingRadius -> 5]
```

![Output](https://phileasdg.github.io/media/posts/delphai-structured-communication-with-llms-in-a-simulated-delphi-process/1hq1mwjuuylfb.png =2786x289)
:::

In addition to these shared instructions, each participant gets their own persona prompt which describes the general , and some of the beliefs they should defend. For example:

Participant persona prompt example: The Horticulturist: {codetext}

:::cell hide=input
```wolfram
Framed[Text[Style[StringTemplate[
        Snippet[promptBank["Initial participant prompt template"], 4 ;; -1]][
        <| "PersonaPrompt" -> #1,
        ("PriorPerspectives" -> If[ListQ[#],
            StringRiffle[Normal[#], "\n--------------\n"], #]&)@#2|>] & @@ Lookup[
        Normal[participantParameterDataset][[1]],
        {"Persona Prompt", "Prior Perspectives"}], Italic]], RoundingRadius -> 5]
```

![Output](https://phileasdg.github.io/media/posts/delphai-structured-communication-with-llms-in-a-simulated-delphi-process/1cozki4smkasv.png =2182x680)
:::

Participant beliefs are generated automatically using an LLM using the prompt:

:::cell hide=input
```wolfram
Framed[Text[Style[
      "Generate 12 conflicting opinions about how to establish and maintain a community garden that you might see in a real-world community.",
      Italic]], RoundingRadius -> 5]
```

![Output](https://phileasdg.github.io/media/posts/delphai-structured-communication-with-llms-in-a-simulated-delphi-process/0bgll1krzz5nh.png =1721x56)
:::

The resulting text is then converted into a list of first person statements using the prompt:

:::cell hide=input
```wolfram
Framed[Text[Style[
      "Provided the following list of conflicting opinions, write out each opinion as a first person statement. Return a plain list of statements with each statement on its own line. Do not use quotation marks, and do not number the statements.\n\nStatements:\n\n`1`",
      Italic]], RoundingRadius -> 5]
```

![Output](https://phileasdg.github.io/media/posts/delphai-structured-communication-with-llms-in-a-simulated-delphi-process/0gwv7g2o5hcwh.png =1864x250)
:::

where `1` stands for the conflicting opinions list generated at the last step. 

The participants are then assigned three randomly sampled perspectives. The sampling is set up such that no two personas will share identical beliefs.

Here is the dataset of the participant perspectives used in this case-study: 

:::cell
```wolfram
Dataset[participantParameterDataset[KeyDrop["Persona Prompt"], <|#,
    "Prior Perspectives" -> Column[Map[Text, #] &@#"Prior Perspectives"]|> &],
  ItemSize -> {{"Name" -> 15}}]
```

<table class="wl-data">
<thead>
<tr>
<th>Emoji</th>
<th>Name</th>
<th>Prior Perspectives</th>
</tr>
</thead>
<tbody><tr>
<td>🌱👩‍🌾</td>
<td>Horticulturist</td>
<td>{{The garden should feature a diverse range of exotic plants to make it visually appealing…}</td>
</tr>
<tr>
<td>🌳👨‍🎨</td>
<td>Landscape architect</td>
<td>{{We should keep the garden small and manageable to maintain quality rather than quantity.…}</td>
</tr>
<tr>
<td>🌍👫</td>
<td>Community organizer</td>
<td>{{We should have scheduled volunteer days every week to keep the garden maintained and fos…}</td>
</tr>
<tr>
<td>🔬👩‍🔬</td>
<td>Environmental scientist</td>
<td>{{We should focus on creating educational programs for local schools to teach kids about g…}</td>
</tr>
</tbody></table>
:::

When designing AI personas to represent different viewpoints in a multi-party dialogue, it’s important to carefully consider how to generate and manage disagreement while maintaining ethical safeguards. The approach used in this implementation is safe for several key reasons:

1. The domain is constrained to community gardening, a relatively non-controversial topic

2. The perspective generation is focused on practical rather than ideological disagreements

3. The shared participant prompt emphasizes constructive collaboration

4. The facilitator role helps moderate and guide discussion toward consensus

5. The system is designed to surface and resolve differences through reasoned dialogue

6. The participant system prompt is completely transparent about the artificial nature of these perspectives. There’s no deception - the beliefs are explicitly described as aspects of a role the agent is playing.

7. While the AI personas may adopt different perspectives, they are still bound by the underlying model’s learned safety constraints. The base reinforcement learning training acts as a fundamental safety rail that prevents egregiously harmful outputs, regardless of the assigned persona.

The experimental justification for assigning the participant AI agents heterogenous perspectives is to ensure that the participants will disagree on some issues, and to echo real-world group negotiation processes. LLMs tend to be very inoffensive by design and will rarely diverge from mainstream social, political, or cultural norms. When we don’t explicitly enforce heterogeneity of agent opinions, they tend to converge to unanimous agreement very quickly, obstructing meaningful study of group decision-making and consensus-building processes.

At the start of each round, the participants are sent instructions from the facilitator in the following form:

:::cell hide=input
```wolfram
Framed[Text[Style[promptBank["Instructions from facilitator template"], Italic]],
  RoundingRadius -> 5]
```

![Output](https://phileasdg.github.io/media/posts/delphai-structured-communication-with-llms-in-a-simulated-delphi-process/0mls12ptpekcj.png =2478x563)
:::

Each participant then responds to this prompt.

### The facilitator system prompt

The facilitator has the task of coordinating and directing the Delphi process. Unlike the expert participants who are given specific personas and perspectives, the facilitator is instructed to remain neutral and focus on process management. The facilitator is instructed using the following system prompt:

:::cell hide=input
```wolfram
Framed[Text[Style[promptBank["Initial instructions to facilitator"], Italic]],
  RoundingRadius -> 5]
```

![Output](https://phileasdg.github.io/media/posts/delphai-structured-communication-with-llms-in-a-simulated-delphi-process/035sfh91ajxpx.png =2452x250)
:::

At each round, when the participants have completed their contributions, the facilitator is sent the latest list of contributions in the following template:

:::cell hide=input
```wolfram
Framed[Text[Style[promptBank["Facilitator materials template"], Italic]],
  RoundingRadius -> 5]
```

![Output](https://phileasdg.github.io/media/posts/delphai-structured-communication-with-llms-in-a-simulated-delphi-process/06nt3vbqzfi37.png =2741x563)
:::

The report the facilitator produces in response is sent out to the participants at the start of the next round. For the final round, the facilitator uses its latest report to produce a final report concluding the Delphi process.

### The Delphi process

The simulated Delphi process of this case study consists of three rounds of structured communication between expert participants and a facilitator, culminating in a final report. A key feature of the implementation is the use of chat objects to provide each agent its own chat history and context throughout the process. 

The core simulation can be executed with just three key components:

1. A dataset mapping participant names to their chat objects (containing participant system prompts)

2. A facilitator ChatObject (containing the facilitator system prompt)

3. The number of rounds to perform.

Here’s the code that runs the complete process: 

:::cell
```wolfram
threeRoundDelphiProcessData = MapAt[delphiProcessFinalReport,
  Nest[delphiProcessRound,
    {
        (*Initial step number:*) 0,
        (*Dataset of participant chat objects:*) participantChats,
        (*Facilitator chat object:*) facilitatorChat}, (*Number of rounds:*)3], 3];
```
:::

The result looks like this:

:::cell hide=input
```wolfram
Dataset[AssociationThread[{"Round Count", "Participant Chats", "Facilitator Chat"},
    threeRoundDelphiProcessData]]
```

![Output](https://phileasdg.github.io/media/posts/delphai-structured-communication-with-llms-in-a-simulated-delphi-process/11da8zqwcppmx.png =1359x1023)
:::

The simulation results can be retrieved as plain text or speech bubbles. For more detail on this functionality, see the *Fetching participant contributions/facilitator reports from completed simulations* subsection of the *LLM Delphi Process Implementation* section of this article. 

To make a speech bubble of the nth round response from a participant, we might write:

:::cell
```wolfram
First[nthRoundContributionSpeechBubbles[threeRoundDelphiProcessData[[2]], 2,
      "Landscape architect",
      "SnippetForm" -> True, "SnippetLength" -> 10]]
```

![Output](https://phileasdg.github.io/media/posts/delphai-structured-communication-with-llms-in-a-simulated-delphi-process/13qyjo9rab6t5.png =1244x632)
:::

Likewise, to make a speech bubble for the nth round report, we might say:

:::cell
```wolfram
nthRoundReportSpeechBubble[Last[threeRoundDelphiProcessData], 1,
    "SnippetForm" -> True, "SnippetLength" -> 10]
```

![Output](https://phileasdg.github.io/media/posts/delphai-structured-communication-with-llms-in-a-simulated-delphi-process/0g9j5mu9p8p5g.png =1178x620)
:::

### *Case-study full exchange transcript*

Visualise the full sequence of exchanges between agents in the case-study Delphi process simulation:

:::cell
```wolfram
Column[Rasterize[#, RasterSize -> 1200, ImageSize -> 750] & /@ ((Module[
          {participantChats = #2, facilitatorChat = #3, snippetForm = False,
          snippetLength = 10},
          ReplacePart[Flatten[Table[{
                  nthRoundContributionSpeechBubbles[participantChats, i, All,
                  "SnippetForm" -> snippetForm, "SnippetLength" -> snippetLength],
                  nthRoundReportSpeechBubble[facilitatorChat, i,
                  "SnippetForm" -> snippetForm, "SnippetLength" -> snippetLength]},
              {i, 3}]],
          -1 -> ResourceFunction["SpeechBubble"][Style["🕵", 50],
            latestFacilitatorResponse[facilitatorChat]]]] &) @@
      threeRoundDelphiProcessData)]
```

![Output](https://phileasdg.github.io/media/posts/delphai-structured-communication-with-llms-in-a-simulated-delphi-process/fulltranscript.png =902x13790)
:::

### Qualitatively speaking, how did the LLM participants and facilitator do?

I’m personally quite pleased with the results here. Using Anthropic’s Claude 3.5 Sonnet, the results feel remarkably natural and productive. Several aspects stand out:

- The facilitator maintained neutrality while effectively summarizing key points, successfully identified areas of agreement and conflict, kept discussions focused and constructive, and succeeded at in anonymising contributions while preserving their marrow.

- The participants showed consistent role adherence while remaining flexible enough to engage with others’ ideas. They successfully balanced advocacy for their positions with willingness to find common ground, and brought forward new solutions and questions as discussions evolved. They also defended their distinct perspectives without becoming aggressive or rude.

The simulation demonstrated that LLMs can effectively maintain consistent personas while engaging in meaningful negotiation and consensus-building. The quality of discourse suggests that this approach could be valuable for studying group decision-making processes and testing different facilitation strategies.

## What Next?

This case study suggests the potential of using LLMs to study structured communication protocols. Wolfram proved to be an ideal environment for this work thanks to its powerful LLM functions, flexible syntax, and rich visualization capabilities.

Future work could explore several promising directions: 

- Quantitative analysis of semantic convergence in LLM-based Delphi processes

- Comparison of different LLM models in maintaining consistency across multiple rounds

- Application to other structured communication protocols beyond the Delphi method

- Development of tools for real-time monitoring and intervention in LLM-based group discussions

The code and methodology presented here provide a foundation for researchers interested in using LLMs to study group decision-making and consensus-building processes.
