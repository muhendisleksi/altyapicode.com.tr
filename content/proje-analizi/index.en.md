---
title: "Project analysis"
type: alan
url: "/en/project-analysis/"
betikler: ["ana"]
description: "Architectural, structural, utility and landscape sheets come together in one model. The places where they touch are listed with their measure and description."
ustEtiket: "Clashes and comparison"
ozet: "Architectural, structural, utility and landscape sheets come together in one model. The places where they touch are listed with their measure and description."
parcalar: ["analiz-akis", "bulgular"]
video: "v-analiz"
bolumler:
  - baslik: "Clash scan"
    surum: "1.0.4"
    maddeler:
      - { ad: "Overlapping", yazi: "Bodies pass through each other" }
      - { ad: "Crossing", yazi: "They cross in plan, at different levels" }
      - { ad: "Close", yazi: "The gap is below the threshold" }
    sekil:
      dosya: "img/sekil/p01.png"
      alt: "Clashes tab: findings grouped as overlapping, crossing and close, each with its measure and description"
      not: "Clashes tab · sample file"
  - baslik: "Clashes between networks"
    metin: "Places where pipes and manholes cross are marked in 3D and added to the findings list."
  - baslik: "Revision difference"
    surum: "1.0.4"
    metin: "Two revisions are laid over each other; added, deleted and moved objects appear in separate colours."
  - baslik: "Finished ground"
    surum: "1.0.4"
    metin: "The finished ground surface is built from the levels written on the sheet."
  - baslik: "Compliance check"
    metin: "The model is checked against a rule set; every rule carries its source and article number. The first set is landscape."
yapmaz:
  - "It does not read every sheet on its own; what cannot be read is asked to you."
  - "What a layer means is not left to guesswork; you confirm the mapping."
  - "It performs no structural or hydraulic calculation."
  - "22 conflicts is the result of one project; not every project gives this number."
  - "A finding does not replace the engineer's approval."
demolar: ["d04", "v-hazir"]
sorular: ["kurum", "dwg"]
---
