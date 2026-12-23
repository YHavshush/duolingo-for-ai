import s0_01 from "./s0-01";
import s0_02 from "./s0-02";
import s0_03 from "./s0-03";
import s0_04 from "./s0-04";
import s0_05 from "./s0-05";
import s0_06 from "./s0-06";
import s0_07 from "./s0-07";
import s0_08 from "./s0-08";
import s0_09 from "./s0-09";
import s0_10 from "./s0-10";
import s0_check from "./s0-check";
import s1_01 from "./s1-01";
import s1_02 from "./s1-02";
import s1_03 from "./s1-03";
import s1_04 from "./s1-04";
import s1_05 from "./s1-05";
import s1_06 from "./s1-06";
import s1_07 from "./s1-07";
import s1_08 from "./s1-08";
import s1_09 from "./s1-09";
import s1_10 from "./s1-10";
import s1_check from "./s1-check";
import type { Level } from "../types";

/** The curriculum in path order. */
export const levels: Level[] = [
  s0_01,
  s0_02,
  s0_03,
  s0_04,
  s0_05,
  s0_06,
  s0_07,
  s0_08,
  s0_09,
  s0_10,
  s0_check,
  s1_01,
  s1_02,
  s1_03,
  s1_04,
  s1_05,
  s1_06,
  s1_07,
  s1_08,
  s1_09,
  s1_10,
  s1_check,
];

export function getLevel(id: string): Level | undefined {
  return levels.find((l) => l.id === id);
}
