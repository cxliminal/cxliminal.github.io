import { chapterLevels } from "../stages/progression.js";
var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};

// levels.js
var require_levels = __commonJS({
  "levels.js"(exports, module) {
    module.exports = [
      { "rows": ["..#..", ".#..E", ".#*..", "r....", "##S##"], "lamps": [{ "side": "E", "path": [2, 3, 2, 1] }] },
      { "rows": ["...Er", ".....", "....#", "#.S#.", ".*..."], "lamps": [{ "side": "N", "path": [3, 2, 1, 2] }] },
      { "rows": ["..#..", ".ESr.", "#....", ".....", "...*#"], "lamps": [{ "side": "W", "path": [0, 1, 2, 1] }] },
      { "rows": ["..##.", "#.S..", "..#..", "E....", "*.r.."], "lamps": [{ "side": "S", "path": [1, 2, 3, 2, 1, 0] }] },
      { "rows": ["S....", ".#...", "#..r.", ".E..#", "..#.*"], "lamps": [{ "side": "W", "path": [3, 2, 1, 0, 1, 2] }] },
      { "rows": [".r...", "S.#..", ".*...", "..E.#", "##.#."], "lamps": [{ "side": "W", "path": [3, 4, 3, 2] }] },
      { "rows": ["##..#", "r.S.*", "..#..", ".....", ".E#.."], "lamps": [{ "side": "W", "path": [2, 3, 2, 1] }] },
      { "rows": [".....", ".#...", "..ErS", ".#..#", ".#*.."], "lamps": [{ "side": "S", "path": [3, 2, 1, 0, 1, 2, 3, 4] }] },
      { "rows": ["...Er", ".S..#", ".*.#.", ".#...", "#...."], "lamps": [{ "side": "N", "path": [2, 1, 0, 1] }] },
      { "rows": [".#..r", ".....", "....S", "*#.##", ".E..."], "lamps": [{ "side": "W", "path": [4, 3, 2, 3] }] },
      { "rows": [".*...", "#...S", "...##", ".....", "...Er"], "lamps": [{ "side": "E", "path": [3, 2, 1, 0, 1, 2] }] },
      { "rows": ["#....", "#...#", "..#..", "r....", ".ES*#"], "lamps": [{ "side": "N", "path": [2, 3, 2, 1] }] },
      { "rows": ["E....", ".....", ".##.S", "r*#..", "..#.#"], "lamps": [{ "side": "N", "path": [1, 0, 1, 2] }] },
      { "rows": ["..ES#", ".....", ".#.##", "#r...", ".*..."], "lamps": [{ "side": "S", "path": [2, 1, 0, 1, 2, 3] }] },
      { "rows": [".#...", "*r...", ".#...", ".E#..", "..S#."], "lamps": [{ "side": "N", "path": [3, 2, 1, 0, 1, 2, 3, 4] }] },
      { "rows": [".....", "#.r.#", "..S#.", ".....", "..E*."], "lamps": [{ "side": "S", "path": [4, 3, 2, 1, 2, 3] }] },
      { "rows": ["*..E#", ".#...", ".....", ".....", "S..r#"], "lamps": [{ "side": "S", "path": [2, 1, 2, 3, 4, 3] }] },
      { "rows": [".E..#", ".r#..", "*..S.", ".#...", "...#."], "lamps": [{ "side": "W", "path": [3, 2, 1, 2] }] },
      { "rows": ["*.r#.", "...##", "...E.", "...#S", "....."], "lamps": [{ "side": "S", "path": [1, 2, 3, 4, 3, 2] }] },
      { "rows": [".....", "##..*", "#....", ".#..E", "S...r"], "lamps": [{ "side": "E", "path": [0, 1, 2, 3, 4, 3, 2, 1] }] },
      { "rows": ["....E", "....*", "#...#", "..r#S", "#...."], "lamps": [{ "side": "E", "path": [0, 1, 2, 3, 4, 3, 2, 1] }] },
      { "rows": ["....E", "S#...", "...r.", "#....", "#*#.."], "lamps": [{ "side": "E", "path": [0, 1, 2, 3, 4, 3, 2, 1] }] },
      { "rows": [".....", ".#..*", "....r", "S#.#.", "..E#."], "lamps": [{ "side": "N", "path": [1, 2, 3, 4, 3, 2, 1, 0] }] },
      { "rows": [".....", "#...#", "..#..", "S..r*", "#.E.#"], "lamps": [{ "side": "E", "path": [1, 0, 1, 2, 3, 4, 3, 2] }] },
      { "rows": ["...#*", "..##.", "S....", ".#r..", "#...E"], "lamps": [{ "side": "W", "path": [0, 1, 2, 1] }] },
      { "rows": [".S..#", "#.##.", "..r..", "*.#r.", "....E", ".r.#."], "lamps": [{ "side": "W", "path": [4, 3, 4, 5] }] },
      { "rows": [".#...", "..rr.", "#...#", "#..#.", "E.#..", "r..S*"], "lamps": [{ "side": "W", "path": [2, 3, 4, 3] }] },
      { "rows": ["#.S..", "*.E..", "..rr.", "##..#", "#r..#", "r...."], "lamps": [{ "side": "W", "path": [1, 0, 1, 2] }] },
      { "rows": ["....#", "##...", "...#.", "..r.*", ".#.Sr", "E...."], "lamps": [{ "side": "S", "path": [2, 1, 2, 3] }] },
      { "rows": ["r#...", "...#*", "....r", "..rS.", "#...E", ".#..r"], "lamps": [{ "side": "E", "path": [4, 3, 2, 3] }] },
      { "rows": ["*..#r", "..E#.", ".r...", "..r#.", "....#", ".##.S"], "lamps": [{ "side": "N", "path": [2, 1, 0, 1, 2, 3, 4, 3] }] },
      { "rows": [".#..*", ".r...", "#....", "#.r..", "..r..", "E#.S."], "lamps": [{ "side": "E", "path": [3, 4, 3, 2] }] },
      { "rows": [".##rr", "#r..#", "..#..", "#....", "*S...", "r...E"], "lamps": [{ "side": "W", "path": [3, 4, 5, 4] }] },
      { "rows": ["S...E", "...#.", "##...", ".r.r.", "...*r", ".#..."], "lamps": [{ "side": "E", "path": [3, 2, 3, 4] }] },
      { "rows": ["E.##.", "rS...", ".....", "r.#..", "...*.", "#...."], "lamps": [{ "side": "N", "path": [2, 1, 0, 1] }] },
      { "rows": [".....", "...#.", ".*.rr", "Er.#.", ".##..", ".S..."], "lamps": [{ "side": "N", "path": [0, 1, 2, 1] }] },
      { "rows": [".....", "ES#r.", "..#..", "..r.#", "#...r", ".*.r."], "lamps": [{ "side": "N", "path": [2, 1, 0, 1, 2, 3, 4, 3] }] },
      { "rows": ["..#..", ".S#*E", "r#...", "....r", ".....", "..##."], "lamps": [{ "side": "S", "path": [3, 4, 3, 2, 1, 2] }] },
      { "rows": ["...r.", "S....", "##..E", "....#", "#...#", "#..r*"], "lamps": [{ "side": "W", "path": [4, 3, 2, 1, 2, 3] }] },
      { "rows": ["rr..r", ".#.S.", "..###", "E....", ".....", ".*..."], "lamps": [{ "side": "E", "path": [3, 2, 1, 2, 3, 4, 5, 4] }] },
      { "rows": ["..E..", ".#..S", ".#..r", ".r*##", ".....", "...r."], "lamps": [{ "side": "E", "path": [3, 2, 1, 2] }] },
      { "rows": ["..r..", "..r*.", "..r.#", "S#E..", ".....", ".#.#."], "lamps": [{ "side": "E", "path": [1, 2, 3, 2, 1, 0] }] },
      { "rows": ["..rr.", "..S..", "#.*..", "##...", ".E#..", "....."], "lamps": [{ "side": "E", "path": [3, 2, 1, 2, 3, 4, 5, 4] }] },
      { "rows": [".....", "#E.#.", ".r...", "#..r#", "S....", "r*r.#"], "lamps": [{ "side": "E", "path": [1, 2, 3, 4, 3, 2] }] },
      { "rows": ["..#..", "r.rE.", "...#.", ".....", "rS...", "##*#."], "lamps": [{ "side": "S", "path": [3, 4, 3, 2] }] },
      { "rows": ["*##..", "..rr.", ".....", "#E..#", "....S", "#...r"], "lamps": [{ "side": "S", "path": [1, 2, 3, 4, 3, 2] }] },
      { "rows": [".....", "r..r.", ".#S#*", "#r...", ".E...", "..#.."], "lamps": [{ "side": "E", "path": [3, 4, 5, 4, 3, 2, 1, 2] }] },
      { "rows": ["#.#..", "rS#..", "r.E..", "...#.", "..#..", "*r.r."], "lamps": [{ "side": "S", "path": [1, 2, 3, 2, 1, 0] }] },
      { "rows": [".r.r.", "#.*.#", "r...#", "S#...", "..#.E", "....."], "lamps": [{ "side": "S", "path": [3, 4, 3, 2] }] },
      { "rows": ["..r..", "#r...", "....#", "...r*", ".##..", "#..SE"], "lamps": [{ "side": "S", "path": [4, 3, 2, 3] }] },
      { "rows": ["#.S...", "#.....", "....##", ".r..##", "E.r.*#", "......"], "lamps": [{ "side": "S", "path": [1, 2, 3, 4, 3, 2] }, { "side": "W", "path": [4, 3, 2, 1, 2, 3] }] },
      { "rows": [".....r", "#.S..#", "......", "...#..", "......", "#*.Er#"], "lamps": [{ "side": "S", "path": [3, 4, 5, 4] }, { "side": "W", "path": [3, 4, 3, 2, 1, 2] }] },
      { "rows": [".r*rS.", "......", "#.....", "E.r.##", ".#..#.", "......"], "lamps": [{ "side": "S", "path": [4, 3, 2, 3, 4, 5] }, { "side": "W", "path": [4, 3, 2, 3, 4, 5] }] },
      { "rows": ["....r#", ".#.#.*", "rE..#.", "#.#r..", ".....r", "....S."], "lamps": [{ "side": "E", "path": [1, 2, 3, 4, 3, 2] }, { "side": "S", "path": [1, 2, 1, 0] }] },
      { "rows": ["...#..", ".##.E.", "#..S.#", "#.#.#.", "*.rr..", "......"], "lamps": [{ "side": "E", "path": [1, 2, 3, 4, 3, 2] }, { "side": "S", "path": [2, 1, 2, 3] }] },
      { "rows": ["......", "..r.#r", "*#...S", "##....", "#.#..r", "r#.E#."], "lamps": [{ "side": "W", "path": [2, 3, 4, 5, 4, 3] }, { "side": "N", "path": [1, 2, 3, 4, 3, 2, 1, 0] }] },
      { "rows": [".Er...", "r.#...", ".#..#.", ".....#", "...#S.", ".*.#.r"], "lamps": [{ "side": "W", "path": [2, 3, 4, 5, 4, 3] }, { "side": "N", "path": [3, 2, 1, 0, 1, 2, 3, 4] }] },
      { "rows": ["r....#", "..*.S.", "..r...", "r#.r..", ".#.##E", "#....#"], "lamps": [{ "side": "N", "path": [1, 2, 3, 4, 3, 2] }, { "side": "E", "path": [2, 1, 0, 1, 2, 3, 4, 3] }] },
      { "rows": ["S.....", ".....#", "......", "#..*#.", ".Er###", ".r...r"], "lamps": [{ "side": "W", "path": [3, 2, 1, 2] }, { "side": "N", "path": [2, 1, 0, 1, 2, 3] }] },
      { "rows": ["#r...*", "..#r..", "...r..", "..#E#.", "......", ".#..Sr"], "lamps": [{ "side": "S", "path": [2, 3, 4, 5, 4, 3] }, { "side": "W", "path": [2, 3, 2, 1, 0, 1] }] },
      { "rows": [".....r", ".S..*.", ".r.r..", "......", "Er..##", "..#.##"], "lamps": [{ "side": "S", "path": [0, 1, 2, 3, 2, 1] }, { "side": "W", "path": [0, 1, 2, 3, 2, 1] }] },
      { "rows": [".#....", "......", ".#...E", ".r.r.#", ".S.#r*", "..#.#."], "lamps": [{ "side": "W", "path": [2, 3, 4, 3] }, { "side": "N", "path": [2, 1, 2, 3] }] },
      { "rows": [".r....", "..#..r", "...E.#", "....S.", "....#*", "###.#."], "lamps": [{ "side": "N", "path": [0, 1, 2, 3, 2, 1] }, { "side": "E", "path": [2, 1, 2, 3] }] },
      { "rows": ["#..*.r", ".....r", ".E...r", "......", "##....", "#...#S"], "lamps": [{ "side": "S", "path": [1, 2, 3, 4, 3, 2, 1, 0] }, { "side": "W", "path": [2, 1, 2, 3, 4, 5, 4, 3] }] },
      { "rows": ["E...r.", ".#....", ".###.S", "#..r..", "..#...", "*....."], "lamps": [{ "side": "W", "path": [2, 3, 4, 3] }, { "side": "N", "path": [3, 2, 1, 2, 3, 4, 5, 4] }] },
      { "rows": ["..Er.r", ".....S", "..*r..", ".#..#.", ".#.#..", "....#."], "lamps": [{ "side": "W", "path": [2, 1, 2, 3, 4, 5, 4, 3] }, { "side": "N", "path": [2, 3, 4, 3, 2, 1] }] },
      { "rows": ["r..S#.", ".E.#.#", "r#....", "r....#", ".#.r#.", ".*...."], "lamps": [{ "side": "N", "path": [1, 2, 3, 4, 5, 4, 3, 2] }, { "side": "E", "path": [1, 2, 3, 2, 1, 0] }] },
      { "rows": ["......", "...*..", "......", ".#.Er#", ".##...", "..#.rS"], "lamps": [{ "side": "S", "path": [1, 2, 3, 4, 3, 2, 1, 0] }, { "side": "W", "path": [4, 5, 4, 3, 2, 3] }] },
      { "rows": ["r..#..", "r.#...", "..#r##", ".....S", "......", ".##E*#"], "lamps": [{ "side": "S", "path": [3, 2, 3, 4] }, { "side": "W", "path": [2, 1, 2, 3] }] },
      { "rows": [".E..#.", ".#.rr.", ".#.#r.", "#.....", "..*.#S", "......"], "lamps": [{ "side": "W", "path": [2, 3, 4, 5, 4, 3, 2, 1] }, { "side": "N", "path": [3, 4, 5, 4] }] },
      { "rows": ["#E.#r.", ".....#", "...#*.", ".#.#.r", "S.....", "......"], "lamps": [{ "side": "N", "path": [1, 2, 3, 4, 5, 4, 3, 2] }, { "side": "E", "path": [3, 2, 1, 0, 1, 2, 3, 4] }] },
      { "rows": ["#....S", "...#..", ".#r##.", ".E..#.", "r.#..r", "*.r..."], "lamps": [{ "side": "E", "path": [2, 3, 4, 3] }, { "side": "S", "path": [4, 3, 2, 1, 0, 1, 2, 3] }] },
      { "rows": ["..r...", "#....r", "E.....", "S...##", "...#..", "#..*.."], "lamps": [{ "side": "S", "path": [1, 2, 3, 2] }, { "side": "W", "path": [4, 3, 2, 1, 2, 3, 4, 5] }] },
      { "rows": [".#E.#.", "..r...", ".#S...", ".r...*", "#.r..#", ".#r..."], "lamps": [{ "side": "W", "path": [2, 3, 4, 5, 4, 3, 2, 1] }, { "side": "N", "path": [5, 4, 3, 2, 3, 4] }] },
      { "rows": ["....E.", "#r....", "..##..", ".#.#.r", "#*...#", "S.r..."], "lamps": [{ "side": "N", "path": [2, 3, 4, 3] }, { "side": "E", "path": [4, 5, 4, 3, 2, 3] }] },
      { "rows": [".*....", "r.....", "#*E#Sr", "#..##.", "#.....", "..#..."], "lamps": [{ "side": "E", "path": [1, 2, 3, 4, 3, 2, 1, 0] }, { "side": "S", "path": [4, 5, 4, 3] }] },
      { "rows": ["#....r", ".*E...", "......", ".r*..#", "r.#..S", "#.r..#"], "lamps": [{ "side": "S", "path": [2, 3, 4, 5, 4, 3] }, { "side": "W", "path": [3, 4, 5, 4] }] },
      { "rows": [".#r...", "r..#E.", ".S.##.", "*#...*", "......", "....r."], "lamps": [{ "side": "W", "path": [1, 2, 3, 4, 3, 2, 1, 0] }, { "side": "N", "path": [2, 1, 2, 3, 4, 5, 4, 3] }] },
      { "rows": ["#...E.", ".#....", "...#..", ".r.r#.", "..#**S", "..#..."], "lamps": [{ "side": "N", "path": [2, 3, 4, 5, 4, 3] }, { "side": "E", "path": [3, 2, 1, 2, 3, 4, 5, 4] }] },
      { "rows": ["..#...", ".r.S#.", "..rE.#", "......", ".*#r#.", "##*.r."], "lamps": [{ "side": "E", "path": [1, 2, 3, 4, 3, 2, 1, 0] }, { "side": "S", "path": [4, 3, 2, 1, 2, 3, 4, 5] }] },
      { "rows": ["r.E...", "..#..#", "#....#", "*..r..", "#.r...", ".##S#*"], "lamps": [{ "side": "S", "path": [0, 1, 2, 3, 2, 1] }, { "side": "W", "path": [5, 4, 3, 2, 3, 4] }] },
      { "rows": ["....E#", "..#rr.", ".*#..#", "....*.", "....S.", ".....#"], "lamps": [{ "side": "W", "path": [2, 3, 4, 5, 4, 3, 2, 1] }, { "side": "N", "path": [4, 5, 4, 3, 2, 3] }] },
      { "rows": ["S#..r.", "....#.", ".#*...", "...*rr", "...r#.", ".E#..."], "lamps": [{ "side": "N", "path": [1, 2, 3, 4, 5, 4, 3, 2] }, { "side": "E", "path": [0, 1, 2, 1] }] },
      { "rows": ["E....#", ".#....", "..r##.", "*.#rr*", "......", ".#S.##"], "lamps": [{ "side": "N", "path": [4, 3, 2, 1, 2, 3, 4, 5] }, { "side": "E", "path": [3, 4, 5, 4] }] },
      { "rows": ["*...S.", ".##rE#", ".....#", "..r*.r", "#.#..#", "r....."], "lamps": [{ "side": "S", "path": [1, 2, 3, 4, 3, 2] }, { "side": "W", "path": [1, 2, 3, 4, 5, 4, 3, 2] }] },
      { "rows": ["#..#..", "#.#...", "...*ES", "#.#...", "*....#", ".r...r"], "lamps": [{ "side": "S", "path": [2, 1, 2, 3, 4, 5, 4, 3] }, { "side": "W", "path": [3, 4, 3, 2, 1, 0, 1, 2] }] },
      { "rows": [".E...*", "......", "..#...", "#r#...", "#rr...", "#.S..*"], "lamps": [{ "side": "W", "path": [0, 1, 2, 3, 4, 3, 2, 1] }, { "side": "N", "path": [2, 3, 2, 1, 0, 1] }] },
      { "rows": ["*.#.E.", ".....#", ".....#", "...r.#", "S.*.#.", ".#r..."], "lamps": [{ "side": "N", "path": [2, 3, 4, 5, 4, 3] }, { "side": "E", "path": [2, 3, 2, 1, 0, 1] }] },
      { "rows": ["...r*.", "....*.", "S#....", ".#.r#.", "#r#E.#", "r.#..."], "lamps": [{ "side": "E", "path": [1, 2, 3, 4, 5, 4, 3, 2] }, { "side": "S", "path": [1, 2, 3, 2, 1, 0] }] },
      { "rows": [".r.#r*", ".....r", "#E..S.", "##....", "*.....", "....r#"], "lamps": [{ "side": "E", "path": [3, 2, 1, 0, 1, 2] }, { "side": "S", "path": [0, 1, 2, 1] }] },
      { "rows": ["r#..*.", ".....#", "rE.r..", "#*#...", ".r..S.", ".#...."], "lamps": [{ "side": "N", "path": [2, 3, 4, 5, 4, 3] }, { "side": "E", "path": [2, 3, 4, 3] }] },
      { "rows": ["#.#...", "E.....", ".r..#*", "...r#.", "...#.r", ".*S.#."], "lamps": [{ "side": "E", "path": [1, 2, 3, 2] }, { "side": "S", "path": [1, 2, 3, 4, 5, 4, 3, 2] }] },
      { "rows": [".r#.##", ".*..r.", "#..#..", "#S....", "....E.", "...*.."], "lamps": [{ "side": "W", "path": [2, 3, 4, 5, 4, 3, 2, 1] }, { "side": "N", "path": [3, 4, 5, 4, 3, 2, 1, 2] }] },
      { "rows": ["..#.*#", "....Er", "..r###", "..#r#.", "*..S..", "..r..#"], "lamps": [{ "side": "W", "path": [2, 3, 4, 3] }, { "side": "N", "path": [3, 2, 1, 2, 3, 4, 5, 4] }] },
      { "rows": ["*r..S#", ".....#", "..E.r.", ".##...", ".*r.#.", "......"], "lamps": [{ "side": "N", "path": [0, 1, 2, 3, 2, 1] }, { "side": "E", "path": [5, 4, 3, 2, 3, 4] }] },
      { "rows": ["#..#..", ".E..#.", "r.#*..", "...*..", "r#....", ".....S"], "lamps": [{ "side": "N", "path": [2, 1, 2, 3, 4, 3] }, { "side": "E", "path": [3, 4, 5, 4, 3, 2] }] },
      { "rows": [".S#r#.", "....r.", "E.....", "*..#*.", "..##.r", "......"], "lamps": [{ "side": "N", "path": [5, 4, 3, 4] }, { "side": "E", "path": [3, 2, 1, 2] }] },
      { "rows": [".#....", "S..##.", "...#..", "#.#..r", "*#r...", "*...E."], "lamps": [{ "side": "S", "path": [3, 4, 5, 4] }, { "side": "W", "path": [2, 3, 4, 3] }] },
      { "rows": ["S....r", "#..#.#", "..*E#.", "..r.#.", "...#..", "*.#..."], "lamps": [{ "side": "W", "path": [2, 1, 2, 3] }, { "side": "N", "path": [3, 2, 1, 2, 3, 4, 5, 4] }] },
      { "rows": [".....r", "#*....", "#.E*..", "rS....", "#...r.", "#..#.."], "lamps": [{ "side": "N", "path": [0, 1, 2, 1] }, { "side": "E", "path": [2, 1, 2, 3, 4, 5, 4, 3] }] },
      { "rows": ["....*.", ".r.a#.", "..#.b.", "...r#b", "..###S", "#.Er..", "#.a..*"], "lamps": [{ "side": "W", "path": [5, 4, 3, 4] }, { "side": "N", "path": [2, 1, 2, 3, 4, 5, 4, 3] }] },
      { "rows": ["b....#", "E.r...", "**#...", "....#.", "..b#..", ".#S.a#", "rra..#"], "lamps": [{ "side": "S", "path": [3, 2, 1, 2, 3, 4, 5, 4] }, { "side": "W", "path": [5, 6, 5, 4, 3, 4] }] },
      { "rows": ["E.#...", "....#.", "..#.r.", ".##..*", "*r.a#.", "br.Sab", ".....#"], "lamps": [{ "side": "S", "path": [2, 1, 0, 1, 2, 3] }, { "side": "W", "path": [0, 1, 2, 1] }] },
      { "rows": ["....*#", "..rSr.", "..br##", "#..b##", "....a.", ".*...E", ".....a"], "lamps": [{ "side": "E", "path": [2, 1, 2, 3] }, { "side": "S", "path": [4, 3, 2, 1, 0, 1, 2, 3] }] },
      { "rows": [".r#..*", "b#...#", ".ES...", "....b#", ".a....", ".r.*.#", ".....a"], "lamps": [{ "side": "W", "path": [1, 2, 3, 4, 3, 2, 1, 0] }, { "side": "N", "path": [4, 3, 2, 1, 2, 3] }] },
      { "rows": [".#b#r.", "r##a..", "..r..#", "*.b.#.", "#..#.*", "SrE...", "a.#..."], "lamps": [{ "side": "W", "path": [0, 1, 2, 3, 2, 1] }, { "side": "N", "path": [4, 5, 4, 3, 2, 3] }] },
      { "rows": ["#.#...", "###.a.", "rb.#.*", "..r.E.", "..#.Sr", "...#..", "*rab.."], "lamps": [{ "side": "W", "path": [3, 2, 3, 4] }, { "side": "N", "path": [3, 2, 1, 0, 1, 2, 3, 4] }] },
      { "rows": [".a.S#r", ".E#.#.", ".#...*", "...b..", "..##.b", "#...#r", "....*a"], "lamps": [{ "side": "E", "path": [4, 5, 6, 5, 4, 3, 2, 3] }, { "side": "S", "path": [0, 1, 2, 1] }] },
      { "rows": [".r#..#", "b*.r..", "...a.#", "...#.b", "S....r", ".*E#..", "a.##.."], "lamps": [{ "side": "S", "path": [1, 2, 3, 4, 3, 2] }, { "side": "W", "path": [1, 2, 1, 0] }] },
      { "rows": ["*##.b#", "a#....", "S..#*.", "......", "aE..#.", "r.r..r", "..#b.."], "lamps": [{ "side": "S", "path": [2, 3, 4, 3] }, { "side": "W", "path": [1, 2, 3, 4, 5, 4, 3, 2] }] },
      { "rows": ["...#.#", "a....r", "Sb...#", "...r..", "E.**a.", "r.b...", ".###.r"], "lamps": [{ "side": "N", "path": [1, 2, 3, 2, 1, 0] }, { "side": "E", "path": [3, 4, 5, 4, 3, 2, 1, 2] }] },
      { "rows": ["#b..*.", ".#.r#a", "..a...", "Sb#..#", ".....r", ".E.*.#", "..r..."], "lamps": [{ "side": "E", "path": [0, 1, 2, 1] }, { "side": "S", "path": [3, 4, 5, 4] }] },
      { "rows": ["#..r##", ".b..b.", "#..ra.", "S#...r", ".aE...", ".#.#..", ".*#r#*"], "lamps": [{ "side": "W", "path": [4, 5, 4, 3, 2, 1, 2, 3] }, { "side": "N", "path": [1, 2, 1, 0] }] },
      { "rows": ["*..#.#", "...#..", "..E...", "r#..##", "rab.#.", "ra....", "..*S#b"], "lamps": [{ "side": "N", "path": [2, 1, 2, 3, 4, 3] }, { "side": "E", "path": [3, 2, 3, 4] }] },
      { "rows": ["rE.#..", ".a#.r.", ".....*", ".#r...", "ab#S##", "br.*..", "##...."], "lamps": [{ "side": "S", "path": [5, 4, 3, 4] }, { "side": "W", "path": [4, 3, 2, 1, 2, 3] }] },
      { "rows": [".#S...", "#*a###", "...*..", "b...r.", ".a....", "##.Er.", "..b..r"], "lamps": [{ "side": "S", "path": [4, 5, 4, 3, 2, 1, 2, 3] }, { "side": "W", "path": [4, 5, 4, 3, 2, 1, 2, 3] }] },
      { "rows": ["##r..*", ".#.#.#", "a#..a.", "..#...", "..r...", "r...Eb", "rb*..S"], "lamps": [{ "side": "E", "path": [3, 4, 5, 4, 3, 2] }, { "side": "S", "path": [2, 3, 2, 1, 0, 1] }] },
      { "rows": ["#...rb", ".r....", ".a..*#", "*Er.#.", ".S..#.", "a...#.", "b.#.r."], "lamps": [{ "side": "E", "path": [4, 5, 4, 3] }, { "side": "S", "path": [2, 1, 2, 3] }] },
      { "rows": ["S.aE.#", ".r.b#*", "#.....", "..r...", "*r....", ".#..#.", "...ba."], "lamps": [{ "side": "E", "path": [3, 4, 5, 6, 5, 4, 3, 2] }, { "side": "S", "path": [3, 2, 1, 2, 3, 4] }] },
      { "rows": ["##b.a.", "#.....", "#.#*#.", "*....S", "r.#E.a", ".#....", "b#..r."], "lamps": [{ "side": "E", "path": [2, 3, 4, 5, 4, 3] }, { "side": "S", "path": [3, 2, 1, 2, 3, 4] }] },
      { "rows": ["r.S...", ".#.b#.", "##..*.", "....r#", ".*.#..", "b...aa", "E##r.#"], "lamps": [{ "side": "N", "path": [5, 4, 3, 4] }, { "side": "E", "path": [3, 4, 3, 2] }] },
      { "rows": ["....E#", ".b.#S.", "..r...", "#r.*##", ".#..b#", "...r#.", "*a...a"], "lamps": [{ "side": "W", "path": [3, 2, 1, 0, 1, 2, 3, 4] }, { "side": "N", "path": [3, 2, 1, 2, 3, 4, 5, 4] }] },
      { "rows": [".b.#..", "..#*..", "a.#.r.", "#*..#.", "S.#r..", ".ab...", "E.#.r."], "lamps": [{ "side": "S", "path": [3, 2, 1, 2, 3, 4] }, { "side": "W", "path": [5, 6, 5, 4] }] },
      { "rows": ["b*.S.#", "...a..", "Er..*#", "#..#..", "r#..b.", "....#a", ".r..#."], "lamps": [{ "side": "S", "path": [3, 2, 3, 4] }, { "side": "W", "path": [1, 0, 1, 2, 3, 4, 3, 2] }] },
      { "rows": ["....S.", "#.*.#.", "##a..r", "......", "b..b.E", "*r#a.r", "...#.."], "lamps": [{ "side": "N", "path": [1, 0, 1, 2, 3, 4, 3, 2] }, { "side": "E", "path": [1, 2, 3, 2] }] },
      { "rows": ["...#...", "..#S*r#", "..*...#", "r*.#b..", "r#b.a..", "..##.#.", ".r.a.E#"], "lamps": [{ "side": "W", "path": [1, 2, 1, 0] }, { "side": "N", "path": [4, 3, 4, 5] }, { "side": "E", "path": [2, 3, 4, 5, 6, 5, 4, 3] }] },
      { "rows": ["..#.b..", "##..a.E", "*...#..", "#.r..#.", "..#..#r", "..a#*..", "S.br..."], "lamps": [{ "side": "E", "path": [5, 6, 5, 4] }, { "side": "S", "path": [3, 4, 3, 2, 1, 2] }, { "side": "W", "path": [4, 3, 2, 1, 2, 3, 4, 5] }] },
      { "rows": [".S*.#rb", ".#....r", "..E#...", ".rb#a..", "#*#*.#.", "..a.r.#", "##..#.."], "lamps": [{ "side": "N", "path": [5, 4, 3, 4, 5, 6] }, { "side": "E", "path": [6, 5, 4, 3, 2, 3, 4, 5] }, { "side": "S", "path": [3, 4, 3, 2] }] },
      { "rows": [".r..S..", "#.*....", "r*.##..", ".b.a..#", ".#.*E..", "#..rr..", ".a.b..."], "lamps": [{ "side": "N", "path": [2, 1, 2, 3, 4, 3] }, { "side": "E", "path": [3, 4, 5, 4] }, { "side": "S", "path": [3, 4, 3, 2, 1, 2] }] },
      { "rows": ["..*.#.#", "..#.a#.", "..b....", "...ab.r", ".#.#...", "r.E..*r", "#.#..S."], "lamps": [{ "side": "E", "path": [3, 4, 3, 2] }, { "side": "S", "path": [4, 3, 2, 3, 4, 5, 6, 5] }, { "side": "W", "path": [4, 3, 2, 3, 4, 5, 6, 5] }] },
      { "rows": ["*.#..E.", "a....b#", "...##..", "#......", "*.ra.#.", ".r..*Sr", "b.#r..."], "lamps": [{ "side": "S", "path": [2, 1, 0, 1, 2, 3] }, { "side": "W", "path": [4, 3, 4, 5, 6, 5] }, { "side": "N", "path": [5, 6, 5, 4, 3, 2, 3, 4] }] },
      { "rows": ["#....E.", "..##.#.", ".*.*...", ".rb.a#r", "*....#.", "S.#b..a", ".r#...#"], "lamps": [{ "side": "S", "path": [3, 2, 1, 2, 3, 4] }, { "side": "W", "path": [2, 1, 0, 1] }, { "side": "N", "path": [3, 4, 5, 4] }] },
      { "rows": ["..Sa..#", "b.....#", ".a##...", "....#r.", "..r....", "b*....E", ".*..#.."], "lamps": [{ "side": "S", "path": [1, 2, 3, 2] }, { "side": "W", "path": [3, 4, 5, 4, 3, 2, 1, 2] }, { "side": "N", "path": [3, 2, 1, 0, 1, 2] }] },
      { "rows": ["a..r..r", ".S...*a", "#...#b#", "#...r..", ".#r....", ".E...*.", "b..#*.#"], "lamps": [{ "side": "N", "path": [3, 4, 5, 4, 3, 2] }, { "side": "E", "path": [3, 4, 5, 4] }, { "side": "S", "path": [1, 2, 1, 0] }] },
      { "rows": ["#.a....", "##*#.a*", "#.rr.#.", "..S...b", "..#.b..", "r.#.r*.", "..#..E."], "lamps": [{ "side": "W", "path": [5, 4, 3, 2, 1, 2, 3, 4] }, { "side": "N", "path": [2, 3, 4, 3, 2, 1, 0, 1] }, { "side": "E", "path": [1, 2, 3, 4, 3, 2] }] },
      { "rows": [".##..S.", "..*r#r.", "b.a#.#.", ".#...aE", "..*....", "..#..#.", "...b#.#"], "lamps": [{ "side": "S", "path": [2, 1, 2, 3] }, { "side": "W", "path": [5, 6, 5, 4] }, { "side": "N", "path": [3, 2, 1, 2, 3, 4, 5, 4] }] },
      { "rows": ["....a##", "*.#..#.", ".r..a.#", "....E.b", "*.rS#..", ".#..*b.", ".#...#."], "lamps": [{ "side": "W", "path": [0, 1, 2, 3, 4, 3, 2, 1] }, { "side": "N", "path": [2, 3, 4, 3] }, { "side": "E", "path": [3, 4, 3, 2, 1, 0, 1, 2] }] },
      { "rows": ["..r...b", "#*.a...", ".S..*#.", "*rb#..r", "...##..", "##.#.a.", "r..#E#."], "lamps": [{ "side": "N", "path": [5, 6, 5, 4] }, { "side": "E", "path": [3, 2, 1, 0, 1, 2] }, { "side": "S", "path": [6, 5, 4, 5] }] },
      { "rows": [".#.#...", "..#....", "..#*.ra", "..bE..a", ".*S..r#", ".b..#..", "......."], "lamps": [{ "side": "W", "path": [5, 4, 3, 2, 3, 4] }, { "side": "N", "path": [5, 4, 3, 2, 3, 4, 5, 6] }, { "side": "E", "path": [1, 2, 3, 2, 1, 0] }] },
      { "rows": ["..b*..#", ".ar##..", "r.....#", "..#.S..", "r*...##", "a.b..*E", "......."], "lamps": [{ "side": "S", "path": [3, 2, 1, 2, 3, 4, 5, 4] }, { "side": "W", "path": [3, 2, 1, 2, 3, 4] }, { "side": "N", "path": [2, 1, 2, 3, 4, 5, 4, 3] }] },
      { "rows": ["......E", ".......", ".##.a*#", "..*.r.b", "S....ra", "*.b##.#", "..#...#"], "lamps": [{ "side": "S", "path": [1, 2, 3, 2] }, { "side": "W", "path": [2, 3, 4, 3, 2, 1, 0, 1] }, { "side": "N", "path": [1, 2, 3, 2] }] },
      { "rows": ["....*.#", "#.....b", ".r....#", "SE.#...", "....ba#", ".#..#*a", ".r.#.#."], "lamps": [{ "side": "W", "path": [5, 6, 5, 4] }, { "side": "N", "path": [4, 3, 2, 3, 4, 5, 6, 5] }, { "side": "E", "path": [0, 1, 2, 3, 2, 1] }] },
      { "rows": ["#..r..#", "E.....a", "S#.*#..", "...*a.r", "r.##.#.", "#b.....", "#b#.*.."], "lamps": [{ "side": "S", "path": [6, 5, 4, 3, 4, 5] }, { "side": "W", "path": [3, 2, 3, 4, 5, 4] }, { "side": "N", "path": [3, 2, 1, 2, 3, 4, 5, 4] }] },
      { "rows": ["...#.r.", "r..E..*", "###.#aS", ".....#.", "..##..b", "...br.*", "..*ra.."], "lamps": [{ "side": "N", "path": [3, 2, 3, 4, 5, 4] }, { "side": "E", "path": [1, 2, 3, 2] }, { "side": "S", "path": [1, 0, 1, 2, 3, 2] }] },
      { "rows": ["S.....#", "...r...", ".b#r..a", "#.*...*", ".....#.", "#b.#.#a", "E.#..#."], "lamps": [{ "side": "E", "path": [3, 4, 5, 6, 5, 4, 3, 2] }, { "side": "S", "path": [2, 1, 2, 3, 4, 3] }, { "side": "W", "path": [1, 0, 1, 2, 3, 2] }] },
      { "rows": [".##ab*a", ".....##", ".......", "Eb...*.", ".r.*.#.", "#.#..#r", ".....S."], "lamps": [{ "side": "W", "path": [4, 5, 4, 3, 2, 3] }, { "side": "N", "path": [2, 3, 2, 1, 0, 1] }, { "side": "E", "path": [4, 5, 4, 3, 2, 3] }] },
      { "rows": ["#......", "#.E#...", "..a....", "#..r*.#", ".b.#*#b", "S..*...", ".a..#r."], "lamps": [{ "side": "N", "path": [4, 3, 2, 1, 2, 3] }, { "side": "E", "path": [3, 2, 3, 4, 5, 6, 5, 4] }, { "side": "S", "path": [5, 4, 3, 2, 1, 2, 3, 4] }] },
      { "rows": [".b..a.#", "#S.#.#.", ".b#*.r.", ".*.....", "#Er....", "..#...a", "r#..#.."], "lamps": [{ "side": "E", "path": [2, 1, 2, 3, 4, 5, 4, 3] }, { "side": "S", "path": [1, 0, 1, 2] }, { "side": "W", "path": [4, 5, 4, 3, 2, 1, 2, 3] }] },
      { "rows": [".*..a.#", ".b#.b#.", ".Sr#.*r", "..*....", ".....#.", "#...#..", ".E.a..."], "lamps": [{ "side": "S", "path": [3, 4, 5, 4, 3, 2] }, { "side": "W", "path": [5, 4, 3, 2, 1, 2, 3, 4] }, { "side": "N", "path": [2, 1, 0, 1, 2, 3, 4, 3] }] },
      { "rows": ["#...#b.", "#r*#*.*", ".......", "rE..a..", "....b..", "a..#r..", ".#Sr..."], "lamps": [{ "side": "E", "path": [2, 3, 2, 1, 0, 1] }, { "side": "S", "path": [4, 5, 4, 3, 2, 1, 2, 3] }, { "side": "W", "path": [3, 4, 5, 4, 3, 2] }] }
    ];
  }
});

// garden.js
var require_garden = __commonJS({
  "garden.js"(exports, module) {
    var CHAPTERS = [
      ["听竹小径", "循一盏巡灯，拾起第一点萤光。"],
      ["芦影曲岸", "借芦丛藏身，横穿开阔的河岸。"],
      ["双照回廊", "两束巡光交错，先看交点再落脚。"],
      ["拾星花坞", "拾齐两点流萤，再赴月门。"],
      ["潮汐水榭", "潮桥随拍起落，择时过桥。"],
      ["千灯归庭", "穿过三道巡光，带齐流萤归庭。"]
    ];
    var ACTIONS = ["U", "R", "D", "L", "W"];
    var DX = [0, 1, 0, -1, 0];
    var DY = [-1, 0, 1, 0, 0];
    function gcd(a, b) {
      return b ? gcd(b, a % b) : a;
    }
    function lcm(a, b) {
      return a / gcd(a, b) * b;
    }
    function bridgeOpen(tile, t) {
      return (t + (tile === "b" ? 2 : 0)) % 4 < 2;
    }
    function prepare(raw) {
      const tiles = raw.rows.join(""), w = raw.rows[0].length, h = raw.rows.length;
      const goals = [];
      for (let i = 0; i < tiles.length; i++) if (tiles[i] === "*") goals.push(i);
      let period = /[ab]/.test(tiles) ? 4 : 1;
      for (const lamp of raw.lamps) period = lcm(period, lamp.path.length);
      const level = {
        raw,
        tiles,
        w,
        h,
        goals,
        all: (1 << goals.length) - 1,
        period,
        start: tiles.indexOf("S"),
        exit: tiles.indexOf("E"),
        light: [],
        heads: []
      };
      for (let t = 0; t < period; t++) {
        const light = new Uint8Array(w * h), heads = [];
        for (const lamp of raw.lamps) {
          const lane = lamp.path[t % lamp.path.length], side = lamp.side;
          let x = side === "W" ? -1 : side === "E" ? w : lane;
          let y = side === "N" ? -1 : side === "S" ? h : lane;
          const dx = side === "W" ? 1 : side === "E" ? -1 : 0;
          const dy = side === "N" ? 1 : side === "S" ? -1 : 0;
          heads.push({ x, y, dx, dy });
          x += dx;
          y += dy;
          while (x >= 0 && x < w && y >= 0 && y < h) {
            const i = y * w + x;
            if (tiles[i] === "#" || tiles[i] === "r") break;
            light[i] |= dx ? 1 : 2;
            x += dx;
            y += dy;
          }
        }
        level.light.push(light);
        level.heads.push(heads);
      }
      return level;
    }
    function initial(level) {
      return { pos: level.start, tick: 0, mask: 0, status: "play" };
    }
    function destination(level, pos, action) {
      const a = ACTIONS.indexOf(action);
      if (a < 0) return -1;
      const x = pos % level.w + DX[a], y = Math.floor(pos / level.w) + DY[a];
      return x < 0 || y < 0 || x >= level.w || y >= level.h ? -1 : y * level.w + x;
    }
    function step(level, state, action) {
      if (state.status !== "play") return state;
      const pos = destination(level, state.pos, action), tick = state.tick + 1, tile = level.tiles[pos];
      if (pos < 0 || tile === "#") return state;
      if (pos !== state.pos && (tile === "a" || tile === "b") && !bridgeOpen(tile, tick)) return state;
      let mask = state.mask;
      if (level.light[tick % level.period][pos]) return { pos, tick, mask, status: "lost" };
      const goal = level.goals.indexOf(pos);
      if (goal >= 0) mask |= 1 << goal;
      return { pos, tick, mask, status: pos === level.exit && mask === level.all ? "won" : "play" };
    }
    function trace(level, route) {
      let state = initial(level);
      for (const action of route) state = step(level, state, action);
      return state;
    }
    module.exports = { CHAPTERS, ACTIONS, prepare, initial, destination, step, trace, bridgeOpen };
  }
});

// session.js
var require_session = __commonJS({
  "session.js"(exports, module) {
    var rawLevels = chapterLevels("27-stealth", require_levels(), tt.stageOrder);
    var { prepare, initial, step, trace, ACTIONS } = require_garden();
    var SAVE = "moon-garden.stealth.27.v1";
    var validId = (id) => Number.isInteger(id) && id >= 1 && id <= rawLevels.length;
    function loadSave(api) {
      let saved;
      try {
        saved = JSON.parse(api.getStorageSync(SAVE) || "{}") || {};
      } catch (_) {
        saved = {};
      }
      const best = {};
      for (const key of Object.keys(saved.best || {})) {
        const id = Number(key), route = saved.best[key];
        if (validId(id) && typeof route === "string" && /^[URDLW]+$/.test(route) && trace(prepare(rawLevels[id - 1]), route).status === "won") best[id] = route;
      }
      return {
        best,
        stageOrder: tt.stageOrder ?? 1,
        current: validId(saved.current) ? saved.current : 1,
        trail: typeof saved.trail === "string" && /^[URDLW]*$/.test(saved.trail) ? saved.trail : ""
      };
    }
    function createSession(api) {
      const book = loadSave(api);
      if (book.current !== tt.stage) book.trail = "";
      book.current = tt.stage;
      const s = {
        book,
        screen: "home",
        id: book.current,
        level: null,
        state: null,
        route: "",
        chapter: 0,
        hint: "",
        saveError: false,
        replayRoute: "",
        replayAt: 0,
        playing: false
      };
      function save() {
        try {
          api.setStorageSync(SAVE, JSON.stringify(book));
          s.saveError = false;
        } catch (_) {
          s.saveError = true;
        }
      }
      function open(id, resume) {
        if (!validId(id)) return;
        s.id = id;
        tt.startStage(id);
        s.level = prepare(rawLevels[id - 1]);
        s.state = initial(s.level);
        s.route = "";
        s.playing = false;
        s.hint = "";
        s.screen = "play";
        s.chapter = Math.floor((id - 1) / 25);
        if (resume && id === book.current) {
          const previous = trace(s.level, book.trail);
          if (previous.status === "play" && previous.tick === book.trail.length) {
            s.route = book.trail;
            s.state = previous;
          }
        }
        book.current = id;
        book.trail = s.route;
        save();
      }
      function act(a) {
        if (s.screen !== "play" || !ACTIONS.includes(a)) return;
        const after = step(s.level, s.state, a);
        if (after === s.state) {
          s.hint = "石墙或升起的潮桥挡住了去路";
          return;
        }
        const collected = after.mask !== s.state.mask;
        s.state = after;
        s.route += a;
        s.hint = collected ? "萤光入盏，继续向月门前行" : after.pos === s.level.exit && after.mask !== s.level.all ? "月门静候，请先拾齐所有流萤" : "";
        if (after.status !== "play") tt.finishStage(after.status === "won", s.id);
        if (after.status === "won") {
          if (!book.best[s.id] || s.route.length < book.best[s.id].length) book.best[s.id] = s.route;
          book.current = s.id < 150 ? ((s.id < 120 && tt.nextStage?.()) || s.id + 1) : rawLevels.findIndex((_, i) => !book.best[i + 1]) + 1 || 150;
          book.trail = "";
          s.screen = "won";
        } else if (after.status === "lost") {
          s.screen = "lost";
          book.trail = "";
        } else book.trail = s.route;
        save();
      }
      function replay() {
        if (s.screen !== "won") return;
        s.replayRoute = s.route;
        s.replayAt = 0;
        s.state = initial(s.level);
        s.screen = "replay";
        s.playing = false;
      }
      function advance() {
        if (s.screen !== "replay" || s.replayAt >= s.replayRoute.length) return;
        s.state = step(s.level, s.state, s.replayRoute[s.replayAt++]);
        if (s.replayAt === s.replayRoute.length) s.playing = false;
      }
      function backWin() {
        s.screen = "won";
        s.playing = false;
        s.state = trace(s.level, s.route);
      }
      return { s, open, act, replay, advance, backWin };
    }
    module.exports = { createSession, SAVE };
  }
});

// art.js
var require_art = __commonJS({
  "art.js"(exports, module) {
    var C = {
      ink: "#0e2028",
      deep: "#112b31",
      tile: "#244348",
      line: "#426264",
      mint: "#9cdbba",
      paper: "#f8ebc9",
      muted: "#a6beb2",
      gold: "#f4c77d",
      amber: "#d99b5c",
      red: "#d57f65"
    };
    function painter(ctx) {
      function box(x, y, w, h, r, fill, stroke) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
        if (fill) {
          ctx.fillStyle = fill;
          ctx.fill();
        }
        if (stroke) {
          ctx.strokeStyle = stroke;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
      function oval(x, y, rx, ry, fill, stroke) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(rx, ry);
        ctx.beginPath();
        ctx.arc(0, 0, 1, 0, 2 * Math.PI);
        if (fill) {
          ctx.fillStyle = fill;
          ctx.fill();
        }
        if (stroke) {
          ctx.lineWidth = 1 / Math.max(rx, ry);
          ctx.strokeStyle = stroke;
          ctx.stroke();
        }
        ctx.restore();
      }
      function lines(ps, color, width) {
        ctx.beginPath();
        ctx.moveTo(ps[0][0], ps[0][1]);
        for (let i = 1; i < ps.length; i++) ctx.lineTo(ps[i][0], ps[i][1]);
        ctx.strokeStyle = color;
        ctx.lineWidth = width || 1;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.stroke();
      }
      function poly(ps, color) {
        ctx.beginPath();
        ctx.moveTo(ps[0][0], ps[0][1]);
        for (let i = 1; i < ps.length; i++) ctx.lineTo(ps[i][0], ps[i][1]);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
      }
      function txt(s, x, y, size, color, align, bold, serif) {
        ctx.fillStyle = color || C.paper;
        ctx.font = (bold ? "bold " : "") + size + "px " + (serif ? '"Songti SC", serif' : '"PingFang SC", sans-serif');
        ctx.textAlign = align || "left";
        ctx.textBaseline = "middle";
        ctx.fillText(String(s), x, y);
      }
      function star(x, y, r, color) {
        poly([[x, y - r], [x + r * 0.22, y - r * 0.22], [x + r * 0.7, y], [x + r * 0.22, y + r * 0.22], [x, y + r], [x - r * 0.22, y + r * 0.22], [x - r * 0.7, y], [x - r * 0.22, y - r * 0.22]], color);
      }
      function glow(x, y, r, color) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, color);
        g.addColorStop(1, "rgba(245,209,119,0)");
        oval(x, y, r, r, g);
      }
      function icon(x, y, z, type) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(z, z);
        if (type === "player") {
          oval(0, 8, 11, 3, "#132a30");
          poly([[-2, -6], [-8, -1], [-11, 7], [-1, 10], [9, 7], [5, -3]], "#ba6657");
          poly([[-2, -6], [4, -5], [5, 5], [1, 9], [-1, 2]], "#df9671");
          oval(0, -6, 5, 5, "#e5bc92");
          poly([[-12, -5], [-7, -9], [0, -14], [8, -9], [12, -5], [5, -4], [-4, -4]], "#ebc992");
          lines([[-11, -5], [0, -6], [11, -5]], "#775b43", 1);
          lines([[6, 2], [10, 0], [12, 1]], "#e5bc92", 1);
          box(10, 1, 4, 6, 1, "#ffdf89");
        } else if (type === "fly") {
          glow(0, 0, 14, "rgba(220,255,154,0.5)");
          oval(-4, -3, 4, 2, "#d7ecd1");
          oval(4, -3, 4, 2, "#d7ecd1");
          oval(0, 1, 2.8, 4.4, "#f9ea91");
          star(6, 4, 3, C.mint);
        } else if (type === "gate") {
          oval(0, 0, 9, 10, null, "#b1d3b4");
          oval(0, 0, 7, 8, null, "#85ad99");
          box(-13, 6, 7, 4, 0, "#7d9e8e");
          box(6, 6, 7, 4, 0, "#7d9e8e");
          box(-12, 10, 24, 2, 0, "#b1c9a7");
        } else if (type === "rock") {
          oval(0, 8, 13, 3, "#20383a");
          poly([[-13, 7], [-10, -2], [-7, -4], [-5, -11], [1, -14], [5, -9], [5, -5], [10, -4], [13, 7], [4, 9]], "#78978a");
          poly([[-5, -11], [1, -14], [0, -6], [-3, -1], [-3, 5], [-10, 6], [-7, -1]], "#a4b8a1");
          poly([[0, -4], [4, -7], [5, 0], [10, -3], [12, 7], [1, 8], [4, 3]], "#4d6a61");
          lines([[-11, 8], [0, 9], [11, 7]], "#839a82", 1);
        } else if (type === "reed") {
          oval(0, 7, 13, 4, "#192e30");
          for (let i = 0; i < 9; i++) {
            const a = (i - 4) * 2, tip = a * 1.65, ty = -5 - i * 7 % 9;
            lines([[a * 0.25, 8], [a, 0], [tip, ty]], i % 2 ? "#85b68b" : "#639173", 1.3);
            if (i % 2) lines([[tip, ty], [tip + 1, ty - 3]], "#c5b47d", 2);
          }
        } else if (type === "lamp") {
          glow(0, 0, 12, "rgba(255,187,94,0.5)");
          box(-5, -6, 10, 12, 3, "#f0ab69", "#87634d");
          lines([[-6, -6], [6, -6]], "#553e33", 1.5);
          lines([[-4, 6], [4, 6]], "#553e33", 1.5);
          lines([[0, 7], [0, 10]], "#efbe79", 1);
        }
        ctx.restore();
      }
      function gardenScene(x, y, w, h) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(w / 320, h / 230);
        ctx.beginPath();
        ctx.rect(0, 0, 320, 230);
        ctx.clip();
        const sky = ctx.createLinearGradient(0, 0, 0, 230);
        sky.addColorStop(0, "#182d42");
        sky.addColorStop(0.62, "#46645b");
        sky.addColorStop(1, "#142f35");
        box(0, 0, 320, 230, 0, sky);
        for (let i = 0; i < 65; i++) {
          const sx = (19 + i * 47) % 320, sy = (7 + i * 43) % 127;
          oval(sx, sy, i % 7 ? 0.6 : 1.2, 0.65, "#b7c0a2");
        }
        glow(216, 60, 62, "rgba(239,207,148,0.36)");
        oval(216, 60, 24, 24, "#e1d5ac");
        oval(209, 53, 6, 4, "rgba(192,183,147,0.3)");
        oval(222, 69, 5, 3, "rgba(192,183,147,0.4)");
        function hill(base, hgt, freq, phase, col) {
          let ps = [[0, 230]];
          for (let i = 0; i <= 320; i += 4) ps.push([i, base + hgt * (0.5 * Math.sin(i / freq + phase) + 0.28 * Math.sin(i / 13 + phase) + 0.16 * Math.sin(i / 8))]);
          ps.push([320, 230]);
          poly(ps, col);
        }
        hill(106, 27, 32, 3, "#677d70");
        hill(122, 30, 44, 2, "#48675f");
        hill(139, 21, 26, 0, "#36574f");
        lines([[0, 154], [320, 143]], "#28463f", 5);
        box(0, 153, 320, 77, 0, "#294c4b");
        for (let i = 0; i < 72; i++) {
          let sx = (i * 57 + 11) % 320, sy = 155 + i * 29 % 74;
          lines([[sx, sy], [sx + 3 + i * 9 % 27, sy]], i % 4 ? "#395e57" : "#587163", 0.7);
        }
        for (let i = 0; i < 11; i++) {
          const a = 211 + 4 * Math.sin(i * 3);
          lines([[a - 10 + i * 0.6, 157 + i * 3], [a + 9 - i * 0.4, 157 + i * 3]], "#89977b", 1);
        }
        const plank = "#243a38";
        box(162, 139, 73, 4, 0, plank);
        box(159, 145, 82, 4, 0, "#203734");
        for (const sx of [167, 181, 216, 231]) box(sx, 112, 3.5, 29, 0, plank);
        box(171, 130, 57, 2, 0, "#384941");
        for (let sx = 173; sx < 231; sx += 6) box(sx, 129, 1.4, 10, 0, plank);
        poly([[150, 104], [160, 108], [176, 104], [188, 96], [199, 84], [203, 90], [214, 99], [229, 105], [246, 107], [251, 102], [247, 111], [230, 116], [170, 116], [154, 111]], "#223a37");
        lines([[151, 104], [160, 109], [179, 104], [190, 96], [199, 85], [207, 96], [224, 104], [244, 109], [251, 102]], "#9a9e78", 1);
        lines([[159, 111], [177, 114], [229, 114], [245, 110]], "#71816a", 1);
        lines([[199, 85], [199, 78]], "#a5ad87", 1.4);
        icon(177, 121, 0.54, "lamp");
        icon(224, 121, 0.54, "lamp");
        poly([[0, 0], [19, 0], [33, 17], [69, 28], [106, 26], [76, 33], [38, 27], [15, 16], [0, 13]], "#203c39");
        for (let i = 0; i < 24; i++) {
          const ax = 4 + i * 3.7, ay = 12 + Math.sin(i * 0.1) * 15, span = 18 + i * 13 % 34;
          let last = [ax, ay];
          for (let j = 1; j <= 5; j++) {
            let next = [ax + Math.sin(j * 0.45 + i) * 3 - j * 0.6, ay + j * span / 5];
            lines([last, next], "#304d42", 1);
            poly([[next[0], next[1] - 3], [next[0] + 4, next[1] - 4], [next[0] + 1, next[1] + 4]], "#395745");
            last = next;
          }
        }
        hill(218, 23, 50, 0, "#193533");
        for (let i = 0; i < 9; i++) icon(i * 7 - 6, 215 + 5 * Math.sin(i), 0.8, "reed");
        icon(77, 202, 1.35, "player");
        for (let i = 0; i < 17; i++) {
          let xx = 36 + i * 43 % 250, yy = 156 + i * 31 % 59;
          glow(xx, yy, 6, "rgba(236,224,137,.35)");
          star(xx, yy, i % 3 ? 1.7 : 3.1, "#f3e5a1");
        }
        ctx.restore();
      }
      return { box, oval, lines, poly, txt, star, glow, icon, gardenScene };
    }
    module.exports = { painter, C };
  }
});

// game.js
(function startMoonGarden() {
  const { createSession } = require_session();
  const { CHAPTERS, bridgeOpen } = require_garden();
  const { painter, C } = require_art();
  const api = tt;
  const game = createSession(api), s = game.s;
  const canvas = api.createCanvas(), ctx = canvas.getContext("2d");
  const { box, oval, lines, poly, txt, star, glow, icon, gardenScene } = painter(ctx);
  const W = 360, H = 640, grid = { x: 35, y: 139, w: 290 }, numerals = ["一", "二", "三", "四", "五", "六"];
  let scale = 1, left = 0, top = 0, pixel = 1, width = 360, height = 640, targets = [], touch = null, replayTimer = null, returnTo = "home";
  let sequence = 0;
  function summary() {
    return {
      screen: s.screen,
      level: s.id,
      chapter: s.chapter + 1,
      tick: s.state ? s.state.tick : 0,
      pos: s.state ? s.state.pos : null,
      mask: s.state ? s.state.mask : 0,
      route: s.route,
      current: s.book.current,
      completed: Object.keys(s.book.best).length,
      replayAt: s.replayAt,
      playing: s.playing,
      sequence
    };
  }
  function announce() {
    sequence++;
    console.info("[夜园手记] " + JSON.stringify(summary()));
  }
  if (typeof GameGlobal !== "undefined") GameGlobal.moonGardenState = summary;
  if (typeof globalThis !== "undefined") globalThis.moonGardenState = summary;
  function resize() {
    const info = api.getWindowInfo ? api.getWindowInfo() : api.getSystemInfoSync();
    width = info.windowWidth || info.screenWidth;
    height = info.windowHeight || info.screenHeight;
    const safe = info.safeArea || {}, menu = api.getMenuButtonBoundingClientRect ? api.getMenuButtonBoundingClientRect() : {};
    const t = Math.max(safe.top || 0, menu && menu.bottom || 0, 8) + 4, b = Math.min(safe.bottom || height, height) - 8;
    const l = Math.max(safe.left || 0, 0), r = Math.min(safe.right || width, width);
    scale = Math.min((r - l) / W, (b - t) / H);
    left = l + (r - l - W * scale) / 2;
    top = t + (b - t - H * scale) / 2;
    pixel = Math.min(3, Math.max(1, info.pixelRatio || 1));
    canvas.width = Math.round(width * pixel);
    canvas.height = Math.round(height * pixel);
    draw();
  }
  function region(key, x, y, w, h, fn) {
    targets.push({ key, x, y, w, h, fn });
  }
  function button(key, label, x, y, w, h, fn, accent) {
    const rim = accent ? C.gold : "#5c786f", fill = accent ? "#e1bf86" : "#1d383d";
    box(x, y, w, h, 7, fill, rim);
    txt(label, x + w / 2, y + h / 2, accent ? 16 : 14, accent ? "#203431" : C.paper, "center", true);
    region(key, x, y, w, h, fn);
  }
  function ghost(key, label, x, y, w, h, fn) {
    txt(label, x + w / 2, y + h / 2, 13, C.muted, "center");
    region(key, x, y, w, h, fn);
  }
  function segment(x1, y, x2) {
    lines([[x1, y], [x2, y]], "#3b5754", 0.8);
  }
  function header(label, backLabel, fn) {
    box(18, 10, 25, 25, 4, "#b96754");
    txt("萤", 30.5, 22.5, 16, "#fff1cf", "center", true, true);
    txt(label, 52, 23, 13, C.muted);
    if (fn) ghost("back", backLabel, 275, 3, 67, 38, fn);
    segment(18, 44, 342);
  }
  function feet() {
    txt(s.saveError ? "本机存档暂不可用" : "月下萤灯  ·  夜游手记", 180, 631, 10, s.saveError ? C.red : "#7d9a8e", "center");
  }
  function home() {
    header("夜 游 手 记", null);
    txt("月下萤灯", 19, 85, 44, C.paper, "left", true, true);
    txt("循着流萤，穿过巡灯照拂的夜园。", 21, 126, 15, C.muted);
    gardenScene(18, 151, 324, 233);
    box(18, 151, 324, 233, 0, null, "#9a9b77");
    box(28, 162, 55, 21, 3, "#1f3736");
    txt("夜园图录", 55, 173, 10, C.paper, "center");
    segment(18, 409, 342);
    txt("游园进度", 21, 432, 13, C.muted);
    txt(Object.keys(s.book.best).length + " / 150 庭", 340, 432, 15, C.gold, "right", true);
    box(20, 453, 320, 3, 1, "#37534e");
    const done = Object.keys(s.book.best).length;
    if (done) box(20, 453, 320 * done / 150, 3, 1, C.mint);
    button("continue", (s.book.trail || done ? "继续夜游" : "提灯入园") + "   ·   第 " + s.book.current + " 关", 19, 475, 322, 49, () => game.open(s.book.current, true), true);
    button("atlas", "选择庭院", 19, 538, 155, 43, () => {
      s.screen = "chapters";
    });
    button("guide", "操作手册", 186, 538, 155, 43, () => {
      returnTo = "home";
      s.screen = "guide";
    });
    feet();
  }
  function chapters() {
    header("庭 院 图 录", "‹ 首页", () => {
      s.screen = "home";
    });
    txt("六卷夜园", 18, 80, 32, C.paper, "left", true, true);
    txt("可从任意一庭出发，归来便在图录留印。", 20, 116, 14, C.muted);
    for (let i = 0; i < 6; i++) {
      const y = 145 + i * 72, lo = i * 25 + 1, count2 = Array.from({ length: 25 }, (_, j) => s.book.best[lo + j]).filter(Boolean).length;
      box(18, y, 324, 61, 6, "#1d383b", "#3b5753");
      txt(numerals[i], 42, y + 30, 24, C.gold, "center", false, true);
      txt(CHAPTERS[i][0], 71, y + 21, 17, C.paper, "left", true);
      txt("第 " + lo + "–" + (lo + 24) + " 关", 71, y + 42, 12, C.muted);
      txt(count2 + " / 25   ›", 326, y + 31, 13, C.mint, "right");
      region("chapter-" + i, 18, y, 324, 61, () => {
        s.chapter = i;
        s.screen = "levels";
      });
    }
    feet();
  }
  function levels() {
    header("卷" + numerals[s.chapter] + " · 庭院图录", "‹ 六卷", () => {
      s.screen = "chapters";
    });
    txt(CHAPTERS[s.chapter][0], 18, 85, 34, C.paper, "left", true, true);
    txt(CHAPTERS[s.chapter][1], 20, 127, 14, C.muted);
    for (let i = 0; i < 25; i++) {
      const id = s.chapter * 25 + i + 1, x = 18 + i % 5 * 66, y = 161 + Math.floor(i / 5) * 70;
      const done = s.book.best[id];
      box(x, y, 58, 56, 5, done ? "#284c45" : "#213c40", done ? "#a1c3a0" : "#45615b");
      txt(id, x + 29, y + 26, 19, done ? C.gold : C.paper, "center", true);
      if (done) star(x + 48, y + 9, 4, C.gold);
      region("level-" + id, x, y, 58, 56, () => game.open(id, false));
    }
    segment(18, 520, 342);
    star(25, 546, 5, C.gold);
    txt("金星标记已通关的庭院", 39, 546, 13, C.muted);
    feet();
  }
  function guide() {
    header("夜 游 手 册", "‹ 返回", () => {
      s.screen = returnTo;
    });
    txt("过园有法", 19, 85, 34, C.paper, "left", true, true);
    const list = [
      ["player", "落脚与候灯", "点上下左右的邻格走一步。点「等一拍」留在原地。"],
      ["lamp", "先看下一拍", "金色光带是此刻的光。橙色叉标是下一拍危险格。"],
      ["rock", "山石遮光", "山石无法进入。巡灯遇山石后，石后形成阴影。"],
      ["reed", "借芦藏身", "芦丛能进入并挡光。在芦中等候同样安全。"],
      ["fly", "携萤赴月门", "踩到流萤即可收入灯中，拾齐所有流萤再进月门。"],
      ["gate", "潮桥随拍起落", "后两卷有潮桥。桥上小标显示下一拍能否登桥。"]
    ];
    list.forEach((item, i) => {
      let y = 140 + 64 * i;
      icon(37, y + 15, 0.94, item[0]);
      txt(item[1], 65, y + 3, 16, C.paper, "left", true);
      const desc = item[2], split = desc.indexOf("。") + 1;
      if (split < desc.length) {
        txt(desc.slice(0, split), 65, y + 25, 12, C.muted);
        txt(desc.slice(split), 65, y + 41, 12, C.muted);
      } else txt(desc, 65, y + 29, 12, C.muted);
    });
    button("guide-back", "合上手册", 18, 548, 324, 44, () => {
      s.screen = returnTo;
    }, true);
    feet();
  }
  function boardGeometry() {
    const n = Math.max(s.level.w, s.level.h), size = grid.w / n;
    return { size, x: grid.x + (grid.w - s.level.w * size) / 2, y: grid.y + (grid.w - s.level.h * size) / 2 };
  }
  function board() {
    const l = s.level, now = s.state, t = now.tick % l.period, next = (t + 1) % l.period, b = boardGeometry(), z = b.size;
    const bx = b.x, by = b.y, bw = z * l.w, bh = z * l.h;
    box(bx - 16, by - 16, bw + 32, bh + 32, 8, "#172f34", "#596f62");
    for (let i = 0; i < l.tiles.length; i++) {
      const col = i % l.w, row = Math.floor(i / l.w), x = bx + col * z, y = by + row * z, cx = x + z / 2, cy = y + z / 2, tile = l.tiles[i];
      box(x + 1, y + 1, z - 2, z - 2, 3, (col + row) % 2 ? "#284449" : "#2b4a4c");
      lines([[x + 5, y + z - 5], [x + 9, y + z - 5]], "#48615c", 0.7);
      const light = l.light[t][i];
      if (light) {
        box(x + 1, y + 1, z - 2, z - 2, 2, "rgba(230,159,76,0.16)");
        if (light & 1) {
          box(x + 1, cy - z * 0.12, z - 2, z * 0.24, 0, "rgba(236,175,90,0.25)");
          lines([[x + 1, cy], [x + z - 1, cy]], "#b9915f", 0.9);
        }
        if (light & 2) {
          box(cx - z * 0.12, y + 1, z * 0.24, z - 2, 0, "rgba(236,175,90,0.25)");
          lines([[cx, y + 1], [cx, y + z - 1]], "#b9915f", 0.9);
        }
      }
      const k = z / 39;
      if (tile === "#") icon(cx, cy, k, "rock");
      if (tile === "r") icon(cx, cy, k, "reed");
      if (tile === "E") icon(cx, cy, k, "gate");
      if (tile === "*" && !(now.mask & 1 << l.goals.indexOf(i))) icon(cx, cy, k, "fly");
      if (tile === "a" || tile === "b") {
        const open = bridgeOpen(tile, now.tick + 1);
        box(x + 6, y + 11, z - 12, z - 20, 2, "#18383e");
        for (let k2 = 0; k2 < 4; k2++) lines([[x + 8 + k2 * (z - 16) / 4, y + 10], [x + 8 + k2 * (z - 16) / 4, y + z - 9]], open ? "#b1aa83" : "#796f60", 3);
        txt(open ? "可入" : "升桥", cx, y + z - 7, 9, open ? C.mint : C.gold, "center", true);
      }
      if (l.light[next][i]) {
        const mx = x + z - 8, my = y + 8;
        lines([[mx - 2.3, my - 2.3], [mx + 2.3, my + 2.3]], "#ffc08b", 1.7);
        lines([[mx + 2.3, my - 2.3], [mx - 2.3, my + 2.3]], "#ffc08b", 1.7);
        lines([[x + 5, y + 2], [x + z - 4, y + 2]], "#d99a72", 1.2);
      }
      if (i === now.pos) {
        oval(cx, cy + z * 0.2, z * 0.31, z * 0.1, "#638778");
        icon(cx, cy, k * 1.02, "player");
      }
      if (s.screen === "play") region("cell-" + i, x, y, z, z, () => tapCell(i));
    }
    for (const head of l.heads[t]) {
      const x = head.x < 0 ? bx - 8 : head.x >= l.w ? bx + bw + 8 : bx + (head.x + 0.5) * z;
      const y = head.y < 0 ? by - 8 : head.y >= l.h ? by + bh + 8 : by + (head.y + 0.5) * z;
      icon(x, y, 0.77, "lamp");
    }
  }
  function tapCell(i) {
    const now = s.state.pos, w = s.level.w, dx = i % w - now % w, dy = Math.floor(i / w) - Math.floor(now / w);
    if (Math.abs(dx) + Math.abs(dy) > 1) {
      s.hint = "点身旁的上、下、左、右一格";
      return;
    }
    game.act(dx > 0 ? "R" : dx < 0 ? "L" : dy > 0 ? "D" : dy < 0 ? "U" : "W");
  }
  function count(mask) {
    let n = 0;
    while (mask) {
      n += mask & 1;
      mask >>= 1;
    }
    return n;
  }
  function play() {
    const replay = s.screen === "replay", l = s.level;
    header("卷" + numerals[s.chapter] + " · " + CHAPTERS[s.chapter][0], replay ? "‹ 结算" : "‹ 首页", () => {
      if (replay) game.backWin();
      else s.screen = "home";
    });
    txt(replay ? "重走萤径" : "第 " + String(s.id).padStart(3, "0") + " 庭", 19, 77, 30, C.paper, "left", true, true);
    txt("流萤  " + count(s.state.mask) + " / " + l.goals.length, 340, 80, 16, C.gold, "right", true);
    txt(replay ? "每一拍都沿着刚才的脚印前行。" : "点相邻格移动，拾齐流萤走进圆月门。", 20, 107, 14, C.muted);
    board();
    txt("第 " + s.state.tick + " 拍", 20, 465, 16, C.paper, "left", true);
    txt("巡灯周期  " + l.period + " 拍", 339, 465, 13, C.muted, "right");
    segment(19, 482, 341);
    lines([[22, 504], [39, 504]], "#dda463", 3);
    txt("当前灯光", 47, 505, 12, C.muted);
    txt("×", 166, 505, 20, "#ffc08b", "center", true);
    txt("下一拍危险", 181, 505, 12, C.muted);
    txt(replay ? "足迹  " + s.replayAt + " / " + s.replayRoute.length : s.hint || (s.id === 1 && s.state.tick === 0 ? (tt.stageOrder === 2 ? "先等一拍，再向右拾萤、向左回月门。" : "小径将亮，先等一拍再往前走。") : "先看橙色叉标，再选择落脚处。"), 20, 535, 14, C.paper);
    if (replay) {
      button("advance", s.replayAt === s.replayRoute.length ? "回到结算" : "走下一拍", 19, 555, 158, 45, () => {
        if (s.replayAt === s.replayRoute.length) game.backWin();
        else game.advance();
      }, true);
      button("auto", s.playing ? "暂停复演" : "自动复演", 185, 555, 156, 45, () => {
        if (s.replayAt === s.replayRoute.length) {
          game.backWin();
          game.replay();
        }
        s.playing = !s.playing;
      });
    } else {
      button("wait", "等 一 拍", 19, 554, 197, 47, () => game.act("W"), true);
      button("retry", "重新入园", 225, 554, 116, 47, () => game.open(s.id, false));
      ghost("guide", "操作手册", 132, 606, 96, 32, () => {
        returnTo = "play";
        s.screen = "guide";
      });
    }
  }
  function result() {
    const win = s.screen === "won", finale = win && s.id === 150;
    header("庭 院 手 记", "‹ 首页", () => {
      s.screen = "home";
    });
    txt("第 " + String(s.id).padStart(3, "0") + " 庭   /   " + CHAPTERS[s.chapter][0], 20, 83, 14, C.muted);
    txt(finale ? "千灯归庭" : win ? "萤归月门" : "巡灯照见了你", 18, 130, win ? 40 : 34, C.paper, "left", true, true);
    txt(finale ? "最后一庭的流萤已归，夜色渐明。" : win ? "把今夜的足迹，夹进这页手记。" : "这一拍，你落在了灯光里。", 20, 175, 15, C.muted);
    box(18, 205, 324, 178, 8, "#1b383d", "#587368");
    const cx = 180, cy = 289;
    for (let i = 0; i < 3; i++) oval(cx, cy, 46 + i * 10, 46 + i * 10, null, win ? "#48665b" : "#695b4e");
    glow(cx, cy, 52, win ? "rgba(213,227,148,.24)" : "rgba(235,142,83,.24)");
    icon(cx, cy, win ? 3.4 : 3.5, win ? "fly" : "lamp");
    if (win) {
      star(cx - 38, cy - 16, 4, C.gold);
      star(cx + 38, cy + 16, 3, C.gold);
    }
    txt("足迹  " + s.state.tick + " 拍", 20, 412, 15, C.paper, "left", true);
    txt(win ? "最短记录  " + s.book.best[s.id].length + " 拍" : "观察橙叉，避开下一拍的灯光", 340, 412, win ? 14 : 13, C.gold, "right");
    if (finale) txt(Object.keys(s.book.best).length === 150 ? "六卷全亮，百五十庭尽收灯中。" : "已点亮 " + Object.keys(s.book.best).length + " / 150 庭，可回图录补访。", 20, 448, 14, C.mint);
    else segment(18, 450, 342);
    button("primary", win ? finale ? "翻阅六卷庭院" : "游下一庭" : "再试一次", 18, 474, 324, 46, () => {
      if (finale) s.screen = "chapters";
      else game.open(win ? s.book.current : s.id, false);
    }, true);
    if (win) {
      button("replay", "复演足迹", 18, 535, 157, 42, () => game.replay());
      button("retry", "重游本庭", 185, 535, 157, 42, () => game.open(s.id, false));
    } else button("atlas", "选择庭院", 18, 535, 324, 42, () => {
      s.screen = "chapters";
    });
    feet();
  }
  function draw() {
    targets = [];
    ctx.setTransform(pixel, 0, 0, pixel, 0, 0);
    ctx.fillStyle = C.ink;
    ctx.fillRect(0, 0, width, height);
    ctx.translate(left, top);
    ctx.scale(scale, scale);
    if (s.screen === "home") home();
    else if (s.screen === "chapters") chapters();
    else if (s.screen === "levels") levels();
    else if (s.screen === "guide") guide();
    else if (s.screen === "play" || s.screen === "replay") play();
    else result();
  }
  function schedule() {
    if (replayTimer !== null) {
      clearTimeout(replayTimer);
      replayTimer = null;
    }
    if (s.playing && s.screen === "replay") replayTimer = setTimeout(() => {
      replayTimer = null;
      game.advance();
      draw();
      announce();
      schedule();
    }, 650);
  }
  function point(t) {
    return { x: ((t.clientX != null ? t.clientX : t.x) - left) / scale, y: ((t.clientY != null ? t.clientY : t.y) - top) / scale };
  }
  api.onTouchStart((e) => {
    touch = e.touches && e.touches.length === 1 ? point(e.touches[0]) : null;
  });
  api.onTouchEnd((e) => {
    if (!touch || !e.changedTouches || !e.changedTouches.length) return;
    const start = touch, end = point(e.changedTouches[0]);
    touch = null;
    if (Math.hypot(end.x - start.x, end.y - start.y) > 22) return;
    const contains = (a, p) => p.x >= a.x && p.x < a.x + a.w && p.y >= a.y && p.y < a.y + a.h;
    const hit = targets.find((a) => contains(a, start) && contains(a, end));
    if (!hit) return;
    hit.fn();
    draw();
    announce();
    schedule();
  });
  if (api.onTouchCancel) api.onTouchCancel(() => {
    touch = null;
  });
  if (api.onWindowResize) api.onWindowResize(resize);
  if (api.onShow) api.onShow(resize);
  if (api.onHide) api.onHide(() => {
    s.playing = false;
    schedule();
  });
  resize();
  announce();
})();
