"use client";

import type { Puzzle } from "@/content/types";
import { BuildView } from "./BuildView";
import { ChoiceView } from "./ChoiceView";
import { FillView } from "./FillView";
import { MappingView } from "./MappingView";
import { MissingView } from "./MissingView";
import { TapView } from "./TapView";
import { TrueFalseView } from "./TrueFalseView";
import type { PuzzleViewProps } from "./types";

export function PuzzleView({ puzzle, ...props }: PuzzleViewProps<Puzzle>) {
  switch (puzzle.type) {
    case "welke-is-beter":
    case "wat-check-je-eerst":
    case "stuur-bij":
    case "klopt-dit":
      return <ChoiceView puzzle={puzzle} {...props} />;
    case "waar-tik-je":
      return <TapView puzzle={puzzle} {...props} />;
    case "wat-mist-er":
      return <MissingView puzzle={puzzle} {...props} />;
    case "bouw":
      return <BuildView puzzle={puzzle} {...props} />;
    case "vul-aan":
      return <FillView puzzle={puzzle} {...props} />;
    case "waar-of-niet-waar":
      return <TrueFalseView puzzle={puzzle} {...props} />;
    case "wat-is-dit-stuk":
    case "koppel":
    case "sorteer":
    case "welke-functie":
      return <MappingView puzzle={puzzle} {...props} />;
  }
}
