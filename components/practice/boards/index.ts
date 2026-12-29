import * as cards from "./cards";
import * as count from "./count";
import * as graphs from "./graphs";
import { number_tiles } from "./number-tiles";
import * as parts from "./parts";
import * as slide from "./slide";
import type { PuzzleElement } from "./shared";

/** Every element a question can use, by the name the question bank gives it. */
export const ELEMENTS: Record<string, PuzzleElement> = { ...cards, ...count, ...graphs, ...parts, ...slide, number_tiles };
