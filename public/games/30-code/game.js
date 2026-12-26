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
      { "id": 1, "width": 2, "height": 1, "rails": [2, 8], "start": 0, "dir": 1, "stops": [1], "slots": 4, "loop": false },
      { "id": 2, "width": 2, "height": 2, "rails": [2, 12, 0, 1], "start": 0, "dir": 1, "stops": [3], "slots": 6, "loop": false },
      { "id": 3, "width": 3, "height": 3, "rails": [2, 10, 12, 0, 0, 5, 0, 0, 1], "start": 0, "dir": 1, "stops": [8], "slots": 8, "loop": false },
      { "id": 4, "width": 3, "height": 4, "rails": [2, 10, 12, 0, 0, 5, 0, 0, 5, 0, 0, 1], "start": 0, "dir": 1, "stops": [11], "slots": 9, "loop": false },
      { "id": 5, "width": 2, "height": 4, "rails": [2, 12, 0, 5, 0, 5, 0, 1], "start": 0, "dir": 1, "stops": [7], "slots": 8, "loop": false },
      { "id": 6, "width": 4, "height": 3, "rails": [0, 0, 0, 4, 0, 0, 0, 5, 2, 10, 10, 9], "start": 8, "dir": 1, "stops": [3], "slots": 9, "loop": false },
      { "id": 7, "width": 5, "height": 3, "rails": [0, 0, 0, 6, 8, 0, 0, 0, 5, 0, 2, 10, 10, 9, 0], "start": 10, "dir": 1, "stops": [4], "slots": 11, "loop": false },
      { "id": 8, "width": 4, "height": 3, "rails": [0, 0, 6, 8, 0, 0, 5, 0, 2, 10, 9, 0], "start": 8, "dir": 1, "stops": [3], "slots": 10, "loop": false },
      { "id": 9, "width": 3, "height": 3, "rails": [0, 2, 12, 0, 0, 5, 2, 10, 9], "start": 1, "dir": 1, "stops": [6], "slots": 10, "loop": false },
      { "id": 10, "width": 3, "height": 4, "rails": [2, 10, 12, 0, 0, 5, 0, 0, 5, 2, 10, 9], "start": 0, "dir": 1, "stops": [9], "slots": 12, "loop": false },
      { "id": 11, "width": 4, "height": 4, "rails": [2, 10, 10, 12, 0, 0, 0, 5, 0, 0, 0, 5, 2, 10, 10, 9], "start": 12, "dir": 1, "stops": [0], "slots": 14, "loop": false },
      { "id": 12, "width": 3, "height": 4, "rails": [0, 2, 12, 0, 0, 5, 0, 0, 5, 2, 10, 9], "start": 1, "dir": 1, "stops": [9], "slots": 11, "loop": false },
      { "id": 13, "width": 4, "height": 6, "rails": [2, 10, 10, 12, 0, 0, 0, 5, 0, 0, 0, 5, 0, 6, 10, 9, 0, 5, 0, 0, 0, 1, 0, 0], "start": 0, "dir": 1, "stops": [21], "slots": 16, "loop": false },
      { "id": 14, "width": 5, "height": 3, "rails": [2, 10, 12, 0, 4, 0, 0, 5, 0, 5, 0, 0, 3, 10, 9], "start": 0, "dir": 1, "stops": [4], "slots": 14, "loop": false },
      { "id": 15, "width": 4, "height": 3, "rails": [0, 0, 0, 4, 2, 12, 0, 5, 0, 3, 10, 9], "start": 4, "dir": 1, "stops": [3], "slots": 12, "loop": false },
      { "id": 16, "width": 4, "height": 3, "rails": [2, 10, 12, 0, 0, 0, 5, 0, 0, 0, 3, 8], "start": 0, "dir": 1, "stops": [10, 11], "slots": 11, "loop": false },
      { "id": 17, "width": 2, "height": 4, "rails": [2, 12, 0, 5, 0, 5, 2, 9], "start": 0, "dir": 1, "stops": [7, 6], "slots": 11, "loop": false },
      { "id": 18, "width": 4, "height": 3, "rails": [2, 10, 10, 12, 0, 0, 0, 5, 2, 10, 10, 9], "start": 0, "dir": 1, "stops": [11, 8], "slots": 14, "loop": false },
      { "id": 19, "width": 3, "height": 3, "rails": [2, 10, 12, 0, 0, 5, 0, 2, 9], "start": 0, "dir": 1, "stops": [8, 7], "slots": 11, "loop": false },
      { "id": 20, "width": 5, "height": 2, "rails": [0, 0, 6, 10, 8, 2, 10, 9, 0, 0], "start": 5, "dir": 1, "stops": [2, 4], "slots": 11, "loop": false },
      { "id": 21, "width": 5, "height": 3, "rails": [2, 12, 0, 0, 0, 0, 5, 0, 0, 0, 0, 3, 10, 10, 8], "start": 0, "dir": 1, "stops": [11, 14], "slots": 12, "loop": false },
      { "id": 22, "width": 3, "height": 4, "rails": [4, 0, 0, 3, 10, 12, 0, 0, 5, 0, 2, 9], "start": 10, "dir": 1, "stops": [5, 0], "slots": 13, "loop": false },
      { "id": 23, "width": 5, "height": 6, "rails": [2, 10, 12, 0, 0, 0, 0, 5, 0, 0, 0, 0, 5, 0, 0, 0, 0, 3, 10, 12, 0, 0, 0, 0, 5, 0, 0, 0, 0, 1], "start": 0, "dir": 1, "stops": [17, 29], "slots": 16, "loop": false },
      { "id": 24, "width": 4, "height": 5, "rails": [2, 10, 10, 12, 0, 0, 0, 5, 0, 6, 10, 9, 0, 5, 0, 0, 0, 1, 0, 0], "start": 0, "dir": 1, "stops": [11, 17], "slots": 16, "loop": false },
      { "id": 25, "width": 4, "height": 3, "rails": [0, 4, 0, 0, 0, 3, 10, 12, 2, 10, 10, 9], "start": 8, "dir": 1, "stops": [7, 1], "slots": 14, "loop": false },
      { "id": 26, "width": 6, "height": 3, "rails": [0, 0, 0, 6, 10, 12, 0, 0, 0, 5, 0, 5, 2, 10, 10, 9, 0, 1], "start": 12, "dir": 1, "stops": [3, 17], "slots": 16, "loop": false },
      { "id": 27, "width": 4, "height": 6, "rails": [0, 0, 0, 4, 0, 0, 0, 5, 0, 6, 10, 9, 0, 5, 0, 0, 0, 5, 0, 0, 2, 9, 0, 0], "start": 20, "dir": 1, "stops": [9, 3], "slots": 15, "loop": false },
      { "id": 28, "width": 4, "height": 2, "rails": [6, 10, 10, 12, 3, 10, 10, 9], "start": 4, "dir": 1, "stops": [3, 4], "slots": 15, "loop": false },
      { "id": 29, "width": 3, "height": 3, "rails": [2, 14, 12, 0, 5, 5, 0, 3, 9], "start": 0, "dir": 1, "stops": [8, 1], "slots": 14, "loop": false },
      { "id": 30, "width": 7, "height": 4, "rails": [2, 10, 10, 12, 0, 0, 0, 0, 0, 0, 5, 0, 0, 4, 0, 0, 0, 5, 0, 0, 5, 0, 0, 0, 3, 10, 10, 9], "start": 0, "dir": 1, "stops": [24, 13], "slots": 18, "loop": false },
      { "id": 31, "width": 6, "height": 3, "rails": [0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 5, 2, 10, 10, 10, 10, 9], "start": 12, "dir": 1, "stops": [5], "slots": 8, "loop": true },
      { "id": 32, "width": 4, "height": 5, "rails": [0, 0, 0, 4, 0, 0, 0, 5, 0, 0, 0, 5, 0, 0, 0, 5, 2, 10, 10, 9], "start": 16, "dir": 1, "stops": [3], "slots": 8, "loop": true },
      { "id": 33, "width": 7, "height": 4, "rails": [2, 10, 10, 10, 10, 10, 12, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 1], "start": 0, "dir": 1, "stops": [6, 27], "slots": 9, "loop": true },
      { "id": 34, "width": 4, "height": 6, "rails": [2, 10, 10, 12, 0, 0, 0, 5, 0, 0, 0, 5, 0, 0, 0, 5, 0, 0, 0, 5, 0, 0, 0, 1], "start": 0, "dir": 1, "stops": [23], "slots": 8, "loop": true },
      { "id": 35, "width": 6, "height": 5, "rails": [2, 10, 10, 10, 10, 12, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 1], "start": 0, "dir": 1, "stops": [29], "slots": 9, "loop": true },
      { "id": 36, "width": 7, "height": 3, "rails": [2, 10, 10, 10, 10, 10, 12, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 1], "start": 0, "dir": 1, "stops": [6, 20], "slots": 9, "loop": true },
      { "id": 37, "width": 5, "height": 4, "rails": [2, 10, 10, 10, 12, 0, 0, 0, 0, 5, 0, 0, 0, 0, 5, 0, 0, 0, 0, 1], "start": 0, "dir": 1, "stops": [19], "slots": 8, "loop": true },
      { "id": 38, "width": 4, "height": 4, "rails": [0, 0, 0, 4, 0, 0, 0, 5, 0, 0, 0, 5, 2, 10, 10, 9], "start": 12, "dir": 1, "stops": [3], "slots": 7, "loop": true },
      { "id": 39, "width": 4, "height": 3, "rails": [2, 10, 10, 12, 0, 0, 0, 5, 0, 2, 10, 9], "start": 0, "dir": 1, "stops": [3, 9], "slots": 9, "loop": true },
      { "id": 40, "width": 4, "height": 3, "rails": [2, 14, 10, 12, 0, 5, 0, 5, 2, 11, 10, 9], "start": 0, "dir": 1, "stops": [8], "slots": 8, "loop": true },
      { "id": 41, "width": 7, "height": 3, "rails": [2, 10, 10, 10, 10, 10, 12, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 2, 10, 10, 9], "start": 0, "dir": 1, "stops": [17], "slots": 9, "loop": true },
      { "id": 42, "width": 7, "height": 6, "rails": [2, 10, 10, 12, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 3, 10, 10, 8], "start": 0, "dir": 1, "stops": [3, 41], "slots": 12, "loop": true },
      { "id": 43, "width": 5, "height": 5, "rails": [2, 10, 10, 10, 12, 0, 0, 0, 0, 5, 0, 0, 0, 0, 5, 0, 0, 0, 0, 5, 0, 2, 10, 10, 9], "start": 0, "dir": 1, "stops": [21], "slots": 9, "loop": true },
      { "id": 44, "width": 8, "height": 3, "rails": [2, 10, 10, 10, 12, 0, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0, 3, 10, 10, 8], "start": 0, "dir": 1, "stops": [23], "slots": 11, "loop": true },
      { "id": 45, "width": 5, "height": 4, "rails": [2, 10, 10, 10, 12, 0, 0, 0, 0, 5, 0, 0, 0, 0, 5, 0, 2, 10, 10, 9], "start": 0, "dir": 1, "stops": [4, 16], "slots": 10, "loop": true },
      { "id": 46, "width": 5, "height": 7, "rails": [0, 0, 0, 0, 4, 0, 0, 0, 0, 5, 0, 0, 0, 0, 5, 0, 0, 6, 10, 9, 0, 0, 5, 0, 0, 0, 0, 5, 0, 0, 2, 10, 9, 0, 0], "start": 30, "dir": 1, "stops": [4], "slots": 13, "loop": true },
      { "id": 47, "width": 7, "height": 7, "rails": [2, 10, 10, 12, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 3, 10, 10, 12, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 1], "start": 0, "dir": 1, "stops": [24, 48], "slots": 14, "loop": true },
      { "id": 48, "width": 9, "height": 7, "rails": [0, 0, 0, 0, 0, 0, 6, 10, 8, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 6, 10, 10, 9, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 2, 10, 10, 9, 0, 0, 0, 0, 0], "start": 54, "dir": 1, "stops": [8], "slots": 16, "loop": true },
      { "id": 49, "width": 3, "height": 7, "rails": [2, 12, 0, 0, 5, 0, 0, 5, 0, 0, 3, 12, 0, 0, 5, 0, 0, 5, 0, 0, 1], "start": 0, "dir": 1, "stops": [10, 20], "slots": 12, "loop": true },
      { "id": 50, "width": 8, "height": 5, "rails": [0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 6, 10, 10, 9, 0, 0, 0, 0, 5, 0, 0, 0, 2, 10, 10, 10, 9, 0, 0, 0], "start": 32, "dir": 1, "stops": [7], "slots": 14, "loop": true },
      { "id": 51, "width": 7, "height": 7, "rails": [0, 0, 0, 0, 0, 6, 8, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 6, 10, 9, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 2, 10, 10, 9, 0, 0, 0], "start": 42, "dir": 1, "stops": [24, 6], "slots": 16, "loop": true },
      { "id": 52, "width": 9, "height": 7, "rails": [2, 10, 10, 10, 10, 12, 0, 0, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0, 0, 3, 10, 10, 12, 0, 0, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0, 0, 1], "start": 0, "dir": 1, "stops": [62], "slots": 14, "loop": true },
      { "id": 53, "width": 8, "height": 3, "rails": [2, 10, 10, 10, 12, 0, 0, 0, 0, 0, 0, 0, 3, 10, 10, 12, 0, 0, 0, 0, 0, 0, 0, 1], "start": 0, "dir": 1, "stops": [12, 23], "slots": 13, "loop": true },
      { "id": 54, "width": 6, "height": 3, "rails": [2, 10, 10, 12, 0, 0, 0, 0, 0, 3, 12, 0, 0, 0, 0, 0, 3, 8], "start": 0, "dir": 1, "stops": [17], "slots": 9, "loop": true },
      { "id": 55, "width": 8, "height": 4, "rails": [2, 10, 10, 12, 0, 0, 0, 0, 0, 0, 0, 3, 10, 12, 0, 0, 0, 0, 0, 0, 0, 3, 10, 12, 0, 0, 0, 0, 0, 0, 0, 1], "start": 0, "dir": 1, "stops": [11, 31], "slots": 13, "loop": true },
      { "id": 56, "width": 5, "height": 7, "rails": [0, 0, 0, 0, 4, 0, 0, 0, 0, 5, 0, 0, 0, 6, 9, 0, 0, 0, 5, 0, 0, 0, 6, 9, 0, 0, 0, 5, 0, 0, 2, 10, 9, 0, 0], "start": 30, "dir": 1, "stops": [4], "slots": 13, "loop": true },
      { "id": 57, "width": 6, "height": 4, "rails": [0, 0, 0, 0, 6, 8, 0, 0, 0, 6, 9, 0, 0, 0, 6, 9, 0, 0, 2, 10, 9, 0, 0, 0], "start": 18, "dir": 1, "stops": [14, 5], "slots": 14, "loop": true },
      { "id": 58, "width": 6, "height": 4, "rails": [0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 6, 9, 0, 0, 0, 6, 9, 0, 2, 10, 10, 9, 0, 0], "start": 18, "dir": 1, "stops": [5], "slots": 11, "loop": true },
      { "id": 59, "width": 5, "height": 4, "rails": [0, 0, 0, 0, 4, 0, 0, 0, 6, 9, 0, 0, 6, 9, 0, 2, 10, 9, 0, 0], "start": 15, "dir": 1, "stops": [12, 4], "slots": 12, "loop": true },
      { "id": 60, "width": 6, "height": 4, "rails": [2, 12, 0, 0, 0, 0, 0, 3, 12, 0, 0, 0, 0, 0, 3, 12, 0, 0, 0, 0, 0, 3, 10, 8], "start": 0, "dir": 1, "stops": [23], "slots": 9, "loop": true },
      { "id": 61, "width": 5, "height": 4, "rails": [2, 10, 14, 10, 12, 0, 0, 5, 0, 5, 0, 0, 5, 0, 5, 0, 0, 3, 10, 9], "start": 0, "dir": 1, "stops": [2, 4, 19], "slots": 9, "loop": true },
      { "id": 62, "width": 5, "height": 3, "rails": [0, 0, 0, 0, 4, 0, 0, 0, 0, 5, 2, 10, 10, 10, 9], "start": 10, "dir": 1, "stops": [12, 14, 9, 4], "slots": 9, "loop": true },
      { "id": 63, "width": 5, "height": 5, "rails": [0, 0, 0, 0, 4, 0, 0, 0, 0, 5, 0, 0, 0, 0, 5, 0, 0, 0, 0, 5, 2, 10, 10, 10, 9], "start": 20, "dir": 1, "stops": [22, 24, 14, 4], "slots": 10, "loop": true },
      { "id": 64, "width": 5, "height": 2, "rails": [2, 10, 10, 10, 12, 0, 0, 0, 0, 1], "start": 0, "dir": 1, "stops": [2, 4, 9], "slots": 8, "loop": true },
      { "id": 65, "width": 5, "height": 7, "rails": [0, 0, 0, 0, 4, 0, 0, 0, 0, 5, 0, 0, 0, 0, 5, 0, 0, 0, 0, 5, 0, 0, 0, 0, 5, 0, 0, 0, 0, 5, 2, 10, 10, 10, 9], "start": 30, "dir": 1, "stops": [32, 34, 19, 4], "slots": 10, "loop": true },
      { "id": 66, "width": 3, "height": 5, "rails": [0, 0, 4, 0, 0, 5, 0, 0, 5, 0, 0, 5, 2, 10, 9], "start": 12, "dir": 1, "stops": [13, 14, 8, 2], "slots": 9, "loop": true },
      { "id": 67, "width": 3, "height": 4, "rails": [0, 0, 4, 0, 0, 5, 0, 0, 5, 2, 10, 9], "start": 9, "dir": 1, "stops": [10, 11, 2], "slots": 8, "loop": true },
      { "id": 68, "width": 3, "height": 3, "rails": [0, 0, 4, 0, 0, 5, 2, 10, 9], "start": 6, "dir": 1, "stops": [7, 8, 5, 2], "slots": 8, "loop": true },
      { "id": 69, "width": 6, "height": 5, "rails": [2, 10, 10, 10, 12, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 3, 8], "start": 0, "dir": 1, "stops": [2, 4, 16, 28, 29], "slots": 13, "loop": true },
      { "id": 70, "width": 6, "height": 2, "rails": [0, 0, 6, 10, 10, 8, 2, 10, 9, 0, 0, 0], "start": 6, "dir": 1, "stops": [7, 8, 2, 5], "slots": 11, "loop": true },
      { "id": 71, "width": 8, "height": 3, "rails": [2, 10, 10, 14, 12, 0, 0, 0, 0, 0, 0, 5, 5, 0, 0, 0, 0, 0, 0, 3, 11, 10, 10, 8], "start": 0, "dir": 1, "stops": [2, 4, 12, 20, 23], "slots": 13, "loop": true },
      { "id": 72, "width": 8, "height": 5, "rails": [2, 10, 10, 10, 12, 0, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0, 3, 10, 10, 8], "start": 0, "dir": 1, "stops": [2, 4, 20, 36, 39], "slots": 14, "loop": true },
      { "id": 73, "width": 7, "height": 2, "rails": [2, 10, 10, 10, 12, 0, 0, 0, 0, 0, 0, 3, 10, 8], "start": 0, "dir": 1, "stops": [2, 4, 11, 13], "slots": 12, "loop": true },
      { "id": 74, "width": 7, "height": 3, "rails": [0, 0, 0, 0, 6, 10, 8, 0, 0, 0, 0, 5, 0, 0, 2, 10, 10, 10, 9, 0, 0], "start": 14, "dir": 1, "stops": [16, 18, 11, 4, 6], "slots": 13, "loop": true },
      { "id": 75, "width": 5, "height": 7, "rails": [0, 0, 6, 10, 8, 0, 0, 5, 0, 0, 0, 0, 5, 0, 0, 0, 0, 5, 0, 0, 0, 0, 5, 0, 0, 0, 0, 5, 0, 0, 2, 10, 9, 0, 0], "start": 30, "dir": 1, "stops": [31, 32, 17, 2, 4], "slots": 13, "loop": true },
      { "id": 76, "width": 3, "height": 3, "rails": [0, 6, 12, 0, 5, 5, 2, 11, 9], "start": 1, "dir": 1, "stops": [6, 8], "slots": 12, "loop": true },
      { "id": 77, "width": 5, "height": 4, "rails": [0, 0, 0, 2, 12, 0, 0, 0, 0, 5, 0, 0, 0, 0, 5, 2, 10, 10, 10, 9], "start": 3, "dir": 1, "stops": [15, 4, 3], "slots": 20, "loop": true },
      { "id": 78, "width": 5, "height": 2, "rails": [2, 12, 0, 0, 0, 0, 3, 10, 10, 8], "start": 0, "dir": 1, "stops": [9, 6, 0], "slots": 18, "loop": true },
      { "id": 79, "width": 3, "height": 3, "rails": [2, 10, 12, 0, 0, 5, 2, 10, 9], "start": 6, "dir": 1, "stops": [0, 8], "slots": 16, "loop": true },
      { "id": 80, "width": 8, "height": 2, "rails": [2, 10, 10, 12, 0, 0, 0, 0, 0, 0, 0, 3, 10, 10, 10, 8], "start": 0, "dir": 1, "stops": [15, 11, 0], "slots": 22, "loop": true },
      { "id": 81, "width": 7, "height": 3, "rails": [2, 10, 12, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 3, 10, 10, 10, 8], "start": 0, "dir": 1, "stops": [20, 2, 0], "slots": 24, "loop": true },
      { "id": 82, "width": 5, "height": 3, "rails": [0, 6, 10, 10, 8, 0, 5, 0, 0, 0, 2, 9, 0, 0, 0], "start": 10, "dir": 1, "stops": [4, 1], "slots": 14, "loop": true },
      { "id": 83, "width": 4, "height": 2, "rails": [0, 0, 2, 12, 2, 10, 10, 9], "start": 2, "dir": 1, "stops": [4, 3, 2], "slots": 15, "loop": true },
      { "id": 84, "width": 3, "height": 2, "rails": [2, 10, 12, 2, 10, 9], "start": 3, "dir": 1, "stops": [0, 2, 3], "slots": 18, "loop": true },
      { "id": 85, "width": 8, "height": 2, "rails": [0, 0, 0, 6, 10, 10, 10, 8, 2, 10, 10, 9, 0, 0, 0, 0], "start": 8, "dir": 1, "stops": [7, 11], "slots": 18, "loop": true },
      { "id": 86, "width": 4, "height": 4, "rails": [6, 10, 10, 12, 7, 10, 10, 13, 5, 0, 0, 5, 3, 10, 10, 9], "start": 0, "dir": 1, "stops": [12, 15, 0], "slots": 18, "loop": true },
      { "id": 87, "width": 6, "height": 2, "rails": [2, 10, 10, 12, 0, 0, 0, 0, 0, 3, 10, 8], "start": 0, "dir": 1, "stops": [11, 3, 0], "slots": 20, "loop": true },
      { "id": 88, "width": 6, "height": 3, "rails": [0, 6, 10, 10, 10, 8, 0, 5, 0, 0, 0, 0, 2, 9, 0, 0, 0, 0], "start": 12, "dir": 1, "stops": [5, 1], "slots": 16, "loop": true },
      { "id": 89, "width": 4, "height": 4, "rails": [0, 2, 10, 12, 0, 0, 0, 5, 0, 0, 0, 5, 2, 10, 10, 9], "start": 1, "dir": 1, "stops": [12, 3, 1], "slots": 18, "loop": true },
      { "id": 90, "width": 5, "height": 4, "rails": [0, 0, 6, 10, 8, 0, 0, 5, 0, 0, 0, 0, 5, 0, 0, 2, 10, 9, 0, 0], "start": 15, "dir": 1, "stops": [4, 2, 15], "slots": 22, "loop": true },
      { "id": 91, "width": 3, "height": 4, "rails": [6, 10, 12, 5, 0, 5, 5, 0, 5, 3, 10, 9], "start": 0, "dir": 1, "stops": [2, 9, 0], "slots": 15, "loop": true },
      { "id": 92, "width": 6, "height": 3, "rails": [6, 10, 10, 10, 10, 12, 5, 0, 0, 0, 0, 5, 3, 10, 10, 10, 10, 9], "start": 12, "dir": 1, "stops": [17, 5, 0, 12], "slots": 15, "loop": true },
      { "id": 93, "width": 4, "height": 4, "rails": [6, 10, 10, 12, 5, 0, 0, 5, 5, 0, 0, 5, 3, 10, 10, 9], "start": 12, "dir": 1, "stops": [15, 3, 12], "slots": 10, "loop": true },
      { "id": 94, "width": 5, "height": 3, "rails": [6, 10, 10, 10, 12, 5, 0, 0, 0, 5, 3, 10, 10, 10, 9], "start": 10, "dir": 1, "stops": [14, 0, 10], "slots": 15, "loop": true },
      { "id": 95, "width": 5, "height": 3, "rails": [6, 10, 14, 10, 12, 5, 0, 5, 0, 5, 3, 10, 11, 10, 9], "start": 0, "dir": 1, "stops": [4, 14, 0], "slots": 14, "loop": true },
      { "id": 96, "width": 4, "height": 3, "rails": [6, 10, 10, 12, 5, 0, 0, 5, 3, 10, 10, 9], "start": 0, "dir": 1, "stops": [3, 11, 8, 0], "slots": 10, "loop": true },
      { "id": 97, "width": 5, "height": 4, "rails": [6, 10, 10, 10, 12, 5, 0, 0, 0, 5, 5, 0, 0, 0, 5, 3, 10, 10, 10, 9], "start": 15, "dir": 1, "stops": [19, 0, 15], "slots": 15, "loop": true },
      { "id": 98, "width": 3, "height": 4, "rails": [6, 10, 12, 7, 10, 13, 5, 0, 5, 3, 10, 9], "start": 9, "dir": 1, "stops": [11, 2, 0, 9], "slots": 10, "loop": true },
      { "id": 99, "width": 3, "height": 4, "rails": [6, 10, 12, 5, 0, 5, 7, 10, 13, 3, 10, 9], "start": 0, "dir": 1, "stops": [2, 11, 0], "slots": 11, "loop": true },
      { "id": 100, "width": 3, "height": 3, "rails": [6, 10, 12, 5, 0, 5, 3, 10, 9], "start": 6, "dir": 1, "stops": [8, 0, 6], "slots": 10, "loop": true },
      { "id": 101, "width": 4, "height": 3, "rails": [6, 14, 10, 12, 5, 5, 0, 5, 3, 11, 10, 9], "start": 0, "dir": 1, "stops": [3, 11, 0], "slots": 12, "loop": true },
      { "id": 102, "width": 5, "height": 4, "rails": [6, 10, 10, 10, 12, 7, 10, 10, 10, 13, 5, 0, 0, 0, 5, 3, 10, 10, 10, 9], "start": 15, "dir": 1, "stops": [19, 4, 0, 15], "slots": 11, "loop": true },
      { "id": 103, "width": 4, "height": 4, "rails": [6, 10, 14, 12, 5, 0, 5, 5, 5, 0, 5, 5, 3, 10, 11, 9], "start": 0, "dir": 1, "stops": [3, 12, 0], "slots": 10, "loop": true },
      { "id": 104, "width": 6, "height": 4, "rails": [6, 10, 10, 10, 10, 12, 5, 0, 0, 0, 0, 5, 5, 0, 0, 0, 0, 5, 3, 10, 10, 10, 10, 9], "start": 0, "dir": 1, "stops": [5, 23, 18, 0], "slots": 15, "loop": true },
      { "id": 105, "width": 6, "height": 4, "rails": [6, 10, 10, 10, 14, 12, 5, 0, 0, 0, 5, 5, 5, 0, 0, 0, 5, 5, 3, 10, 10, 10, 11, 9], "start": 0, "dir": 1, "stops": [5, 23, 0], "slots": 14, "loop": true },
      { "id": 106, "width": 6, "height": 3, "rails": [2, 10, 10, 10, 10, 12, 6, 10, 10, 10, 10, 9, 3, 10, 10, 10, 10, 8], "start": 0, "dir": 1, "stops": [5, 17], "slots": 16, "loop": true },
      { "id": 107, "width": 4, "height": 4, "rails": [2, 10, 10, 12, 6, 10, 10, 9, 3, 10, 10, 12, 2, 10, 10, 9], "start": 12, "dir": 1, "stops": [15, 8, 7, 0], "slots": 19, "loop": true },
      { "id": 108, "width": 4, "height": 3, "rails": [2, 10, 10, 12, 6, 10, 10, 9, 3, 10, 10, 8], "start": 0, "dir": 1, "stops": [3, 4, 11], "slots": 14, "loop": true },
      { "id": 109, "width": 4, "height": 4, "rails": [2, 10, 14, 12, 6, 10, 11, 9, 3, 10, 10, 12, 2, 10, 10, 9], "start": 12, "dir": 1, "stops": [15, 0], "slots": 17, "loop": true },
      { "id": 110, "width": 5, "height": 5, "rails": [2, 10, 10, 10, 12, 0, 0, 0, 0, 5, 6, 10, 10, 10, 9, 5, 0, 0, 0, 0, 3, 10, 10, 10, 8], "start": 0, "dir": 1, "stops": [4, 10, 24], "slots": 17, "loop": true },
      { "id": 111, "width": 3, "height": 4, "rails": [2, 10, 12, 6, 10, 9, 3, 10, 12, 2, 10, 9], "start": 9, "dir": 1, "stops": [11, 6, 5, 0], "slots": 19, "loop": true },
      { "id": 112, "width": 3, "height": 3, "rails": [2, 10, 12, 6, 10, 9, 3, 10, 8], "start": 0, "dir": 1, "stops": [2, 8], "slots": 13, "loop": true },
      { "id": 113, "width": 4, "height": 7, "rails": [2, 10, 10, 12, 0, 0, 0, 5, 6, 10, 10, 9, 5, 0, 0, 0, 3, 10, 10, 12, 0, 0, 0, 5, 2, 10, 10, 9], "start": 24, "dir": 1, "stops": [27, 16, 11, 0], "slots": 22, "loop": true },
      { "id": 114, "width": 3, "height": 3, "rails": [2, 14, 12, 6, 15, 9, 3, 11, 8], "start": 0, "dir": 1, "stops": [2, 3, 8], "slots": 14, "loop": true },
      { "id": 115, "width": 3, "height": 7, "rails": [2, 10, 12, 0, 0, 5, 6, 10, 9, 5, 0, 0, 3, 10, 12, 4, 0, 5, 3, 10, 9], "start": 0, "dir": 1, "stops": [2, 18, 15], "slots": 20, "loop": true },
      { "id": 116, "width": 5, "height": 5, "rails": [2, 10, 10, 10, 12, 0, 0, 0, 0, 5, 6, 10, 10, 10, 9, 5, 0, 0, 0, 4, 3, 10, 10, 10, 9], "start": 0, "dir": 1, "stops": [4, 10, 24, 19], "slots": 20, "loop": true },
      { "id": 117, "width": 3, "height": 7, "rails": [6, 10, 12, 5, 0, 5, 7, 10, 9, 5, 0, 0, 3, 10, 12, 0, 0, 5, 2, 10, 9], "start": 18, "dir": 1, "stops": [20, 12, 8, 0, 6], "slots": 20, "loop": true },
      { "id": 118, "width": 4, "height": 5, "rails": [6, 10, 10, 12, 5, 0, 0, 1, 3, 10, 10, 12, 0, 0, 0, 5, 2, 10, 10, 9], "start": 16, "dir": 1, "stops": [19, 3, 7], "slots": 17, "loop": true },
      { "id": 119, "width": 6, "height": 4, "rails": [6, 10, 10, 10, 10, 12, 7, 10, 10, 10, 10, 9, 3, 10, 10, 10, 10, 12, 2, 10, 10, 10, 10, 9], "start": 18, "dir": 1, "stops": [23, 12, 11, 0, 6], "slots": 26, "loop": true },
      { "id": 120, "width": 6, "height": 3, "rails": [6, 10, 10, 10, 10, 12, 3, 10, 10, 10, 10, 13, 2, 10, 10, 10, 10, 9], "start": 12, "dir": 1, "stops": [17, 6, 5, 11], "slots": 20, "loop": true },
      { "id": 121, "width": 5, "height": 9, "rails": [0, 0, 4, 0, 0, 0, 0, 5, 0, 0, 0, 0, 5, 0, 0, 0, 0, 5, 0, 0, 2, 10, 15, 10, 8, 0, 0, 5, 0, 0, 0, 0, 5, 0, 0, 0, 0, 5, 0, 0, 0, 0, 1, 0, 0], "start": 20, "dir": 1, "stops": [24, 2, 42], "slots": 21, "loop": true },
      { "id": 122, "width": 5, "height": 7, "rails": [0, 4, 0, 0, 0, 0, 5, 0, 0, 0, 2, 15, 10, 10, 8, 0, 5, 0, 0, 0, 0, 5, 0, 0, 0, 0, 5, 0, 0, 0, 0, 1, 0, 0, 0], "start": 10, "dir": 1, "stops": [14, 31, 11, 1], "slots": 19, "loop": true },
      { "id": 123, "width": 8, "height": 6, "rails": [0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 2, 10, 10, 15, 10, 10, 10, 8, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0], "start": 24, "dir": 1, "stops": [31, 43, 27, 3], "slots": 22, "loop": true },
      { "id": 124, "width": 7, "height": 4, "rails": [0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 2, 10, 10, 15, 10, 10, 8, 0, 0, 0, 1, 0, 0, 0], "start": 14, "dir": 1, "stops": [20, 3, 24], "slots": 18, "loop": true },
      { "id": 125, "width": 7, "height": 6, "rails": [0, 0, 4, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 2, 10, 15, 10, 10, 10, 8, 0, 0, 5, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0], "start": 21, "dir": 1, "stops": [27, 2, 23, 37], "slots": 20, "loop": true },
      { "id": 126, "width": 4, "height": 7, "rails": [0, 4, 0, 0, 0, 5, 0, 0, 2, 15, 10, 8, 0, 5, 0, 0, 0, 5, 0, 0, 0, 5, 0, 0, 0, 1, 0, 0], "start": 8, "dir": 1, "stops": [11, 25, 9, 1], "slots": 18, "loop": true },
      { "id": 127, "width": 5, "height": 5, "rails": [0, 0, 4, 0, 0, 0, 0, 5, 0, 0, 0, 0, 5, 0, 0, 2, 10, 15, 10, 8, 0, 0, 1, 0, 0], "start": 15, "dir": 1, "stops": [19, 2, 22], "slots": 19, "loop": true },
      { "id": 128, "width": 4, "height": 6, "rails": [0, 4, 0, 0, 0, 5, 0, 0, 0, 5, 0, 0, 2, 15, 10, 8, 0, 5, 0, 0, 0, 1, 0, 0], "start": 12, "dir": 1, "stops": [15, 1, 13, 21], "slots": 18, "loop": true },
      { "id": 129, "width": 7, "height": 5, "rails": [0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 2, 10, 10, 15, 10, 10, 8, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], "start": 14, "dir": 1, "stops": [20, 3, 17, 31], "slots": 19, "loop": true },
      { "id": 130, "width": 5, "height": 8, "rails": [0, 4, 0, 0, 0, 0, 5, 0, 0, 0, 0, 5, 0, 0, 0, 0, 5, 0, 0, 0, 2, 15, 10, 10, 8, 0, 5, 0, 0, 0, 0, 5, 0, 0, 0, 0, 1, 0, 0, 0], "start": 20, "dir": 1, "stops": [24, 1, 36, 20], "slots": 27, "loop": true },
      { "id": 131, "width": 6, "height": 6, "rails": [0, 0, 0, 4, 0, 0, 2, 10, 10, 15, 10, 8, 0, 0, 0, 5, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 1, 0, 0], "start": 6, "dir": 1, "stops": [11, 3, 9, 33, 6], "slots": 29, "loop": true },
      { "id": 132, "width": 6, "height": 7, "rails": [0, 0, 0, 4, 0, 0, 0, 0, 0, 5, 0, 0, 2, 10, 10, 15, 10, 8, 0, 0, 0, 5, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 1, 0, 0], "start": 12, "dir": 1, "stops": [17, 3, 15, 39, 12], "slots": 31, "loop": true },
      { "id": 133, "width": 8, "height": 7, "rails": [0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 2, 10, 10, 15, 10, 10, 10, 8, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0], "start": 24, "dir": 1, "stops": [31, 3, 51, 24], "slots": 26, "loop": true },
      { "id": 134, "width": 7, "height": 5, "rails": [0, 0, 4, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 2, 10, 15, 10, 10, 10, 8, 0, 0, 1, 0, 0, 0, 0], "start": 21, "dir": 1, "stops": [27, 2, 23, 30, 21], "slots": 26, "loop": true },
      { "id": 135, "width": 7, "height": 4, "rails": [0, 0, 4, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 2, 10, 15, 10, 10, 10, 8, 0, 0, 1, 0, 0, 0, 0], "start": 14, "dir": 1, "stops": [20, 2, 16, 23, 14], "slots": 26, "loop": true },
      { "id": 136, "width": 6, "height": 4, "rails": [0, 0, 0, 6, 10, 12, 6, 10, 10, 15, 10, 9, 5, 0, 0, 5, 0, 0, 3, 10, 10, 9, 0, 0], "start": 9, "dir": 1, "stops": [5, 6, 11, 9], "slots": 25, "loop": true },
      { "id": 137, "width": 7, "height": 5, "rails": [6, 10, 12, 0, 0, 0, 0, 5, 0, 5, 0, 0, 0, 0, 3, 10, 15, 10, 10, 10, 12, 0, 0, 5, 0, 0, 0, 5, 0, 0, 3, 10, 10, 10, 9], "start": 16, "dir": 1, "stops": [20, 0, 30, 2, 16], "slots": 30, "loop": true },
      { "id": 138, "width": 4, "height": 4, "rails": [6, 12, 0, 0, 3, 15, 10, 12, 0, 5, 0, 5, 0, 3, 10, 9], "start": 5, "dir": 1, "stops": [15, 0, 7, 1, 5], "slots": 30, "loop": true },
      { "id": 139, "width": 3, "height": 4, "rails": [0, 6, 12, 0, 5, 5, 6, 15, 9, 3, 9, 0], "start": 7, "dir": 1, "stops": [8, 6, 1, 7], "slots": 14, "loop": true },
      { "id": 140, "width": 5, "height": 4, "rails": [6, 10, 10, 12, 0, 5, 0, 0, 5, 0, 3, 10, 10, 15, 12, 0, 0, 0, 3, 9], "start": 13, "dir": 1, "stops": [19, 0, 14, 3, 13], "slots": 30, "loop": true },
      { "id": 141, "width": 8, "height": 7, "rails": [6, 10, 10, 12, 0, 0, 0, 0, 5, 0, 0, 5, 0, 0, 0, 0, 5, 0, 0, 5, 0, 0, 0, 0, 3, 10, 10, 15, 10, 10, 10, 12, 0, 0, 0, 5, 0, 0, 0, 5, 0, 0, 0, 5, 0, 0, 0, 5, 0, 0, 0, 3, 10, 10, 10, 9], "start": 27, "dir": 1, "stops": [31, 0, 51, 3, 27], "slots": 30, "loop": true },
      { "id": 142, "width": 5, "height": 5, "rails": [0, 6, 10, 10, 12, 0, 5, 0, 0, 5, 0, 5, 0, 0, 5, 6, 15, 10, 10, 9, 3, 9, 0, 0, 0], "start": 16, "dir": 1, "stops": [4, 15, 19, 16], "slots": 24, "loop": true },
      { "id": 143, "width": 5, "height": 5, "rails": [0, 0, 0, 6, 12, 0, 0, 0, 5, 5, 0, 0, 0, 5, 5, 6, 10, 10, 15, 9, 3, 10, 10, 9, 0], "start": 18, "dir": 1, "stops": [19, 20, 3, 23, 18], "slots": 26, "loop": true },
      { "id": 144, "width": 3, "height": 4, "rails": [0, 6, 12, 6, 15, 9, 5, 5, 0, 3, 9, 0], "start": 4, "dir": 1, "stops": [2, 9, 5, 10, 4], "slots": 27, "loop": true },
      { "id": 145, "width": 4, "height": 7, "rails": [6, 10, 12, 0, 5, 0, 5, 0, 5, 0, 5, 0, 3, 10, 15, 12, 0, 0, 5, 5, 0, 0, 5, 5, 0, 0, 3, 9], "start": 14, "dir": 1, "stops": [15, 12, 26, 14], "slots": 16, "loop": true },
      { "id": 146, "width": 5, "height": 4, "rails": [6, 10, 10, 12, 0, 3, 10, 10, 15, 12, 0, 0, 0, 5, 5, 0, 0, 0, 3, 9], "start": 8, "dir": 1, "stops": [19, 0, 9, 3, 8], "slots": 29, "loop": true },
      { "id": 147, "width": 5, "height": 3, "rails": [6, 10, 12, 0, 0, 3, 10, 15, 10, 12, 0, 0, 3, 10, 9], "start": 7, "dir": 1, "stops": [9, 0, 12, 2, 7], "slots": 21, "loop": true },
      { "id": 148, "width": 8, "height": 5, "rails": [0, 0, 0, 6, 10, 10, 10, 12, 6, 10, 10, 15, 10, 10, 10, 9, 5, 0, 0, 5, 0, 0, 0, 0, 5, 0, 0, 5, 0, 0, 0, 0, 3, 10, 10, 9, 0, 0, 0, 0], "start": 11, "dir": 1, "stops": [7, 8, 15, 11], "slots": 28, "loop": true },
      { "id": 149, "width": 6, "height": 3, "rails": [0, 6, 10, 10, 10, 12, 6, 15, 10, 10, 10, 9, 3, 9, 0, 0, 0, 0], "start": 7, "dir": 1, "stops": [11, 12, 1, 13, 7], "slots": 22, "loop": true },
      { "id": 150, "width": 4, "height": 7, "rails": [0, 0, 6, 12, 0, 0, 5, 5, 0, 0, 5, 5, 6, 10, 15, 9, 5, 0, 5, 0, 5, 0, 5, 0, 3, 10, 9, 0], "start": 14, "dir": 1, "stops": [3, 24, 15, 26, 14], "slots": 30, "loop": true }
    ];
  }
});

// rules.js
var require_rules = __commonJS({
  "rules.js"(exports, module) {
    var directions = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    var bits = [1, 2, 4, 8];
    var primitive = ["F", "L", "R", "D"];
    var chapters = [
      ["见习邮亭", "辨认车头，沿轨道到站投递。"],
      ["双站支线", "先投一号站，再去二号站。"],
      ["长轨货场", "用重复指令，压缩直道上的前进。"],
      ["阶梯街巷", "寻找弯道之间反复出现的节拍。"],
      ["沿街派件", "把前进和投递编成重复的小段。"],
      ["折返车场", "送达远站后掉头，回程再投递。"],
      ["方环水道", "沿环线选择转向，读准站点顺序。"],
      ["梭形邮区", "穿过多次转弯，串起沿途站点。"],
      ["十字中转", "从交汇点进入各支线，再回到中心。"],
      ["终班总线", "统筹环线与折返，用短程序收班。"]
    ];
    function initial(level) {
      return { pos: level.start, dir: level.dir, delivered: 0, steps: 0, state: "ready", reason: "", history: [], slot: -1 };
    }
    function repeatParts(token) {
      const m = /^B([1-6])([12])$/.exec(token);
      return m && [Number(m[1]), Number(m[2])];
    }
    function expand(program) {
      const tape = [];
      for (let i = 0; i < program.length; i++) {
        const op = program[i];
        if (primitive.indexOf(op) >= 0) tape.push({ op, slot: i });
        else {
          const params = repeatParts(op);
          if (!params || params[0] > tape.length) throw new Error("重复段之前的动作不足");
          const segment = tape.slice(-params[0]);
          for (let n = 0; n < params[1]; n++) segment.forEach((item) => tape.push({ op: item.op, slot: i }));
        }
      }
      return tape;
    }
    function nextStop(level, pos, dir) {
      if (!(level.rails[pos] & bits[dir])) return -1;
      return pos + directions[dir][0] + directions[dir][1] * level.width;
    }
    function tick(level, state, tape) {
      if (state.state !== "running") return;
      const item = tape[state.steps];
      if (!item) return fail(state, "指令走完，还有信件未送达");
      state.slot = item.slot;
      state.history.push(item.op);
      state.steps++;
      if (item.op === "F") {
        const p = nextStop(level, state.pos, state.dir);
        if (p < 0) return fail(state, "前方没有轨道，请先转弯");
        state.pos = p;
      } else if (item.op === "L") state.dir = (state.dir + 3) % 4;
      else if (item.op === "R") state.dir = (state.dir + 1) % 4;
      else if (state.pos !== level.stops[state.delivered]) return fail(state, "请到 " + (state.delivered + 1) + " 号站再投递");
      else state.delivered++;
      if (state.delivered === level.stops.length) state.state = "won";
      else if (state.steps === tape.length) fail(state, "指令走完，还有信件未送达");
    }
    function fail(state, message) {
      state.state = "failed";
      state.reason = message;
    }
    module.exports = { chapters, directions, primitive, initial, expand, repeatParts, nextStop, tick };
  }
});

// session.js
var require_session = __commonJS({
  "session.js"(exports, module) {
    var levels = chapterLevels("30-code", require_levels(), tt.stageOrder);
    var { initial, expand, repeatParts, tick, primitive } = require_rules();
    var KEY = "gear-post-office-v1";
    function valid(program, level) {
      if (!Array.isArray(program) || program.length > level.slots) return false;
      if (!program.every((op) => primitive.includes(op) || level.loop && typeof op === "string" && repeatParts(op))) return false;
      try {
        expand(program);
        return true;
      } catch (e) {
        return false;
      }
    }
    function createSession2(api2) {
      let save = { last: 1, drafts: {}, solutions: {}, stageOrder: tt.stageOrder ?? 1 };
      try {
        const value = JSON.parse(api2.getStorageSync(KEY) || "{}");
        if (Number.isInteger(value.last) && levels[value.last - 1]) save.last = value.last;
        for (const level of levels) for (const key of ["drafts", "solutions"]) {
          const p = value[key] && value[key][level.id];
          if (valid(p, level)) save[key][level.id] = p;
        }
      } catch (e) {
      }
      save.last = tt.stage;
      const s = {
        page: "home",
        modal: "",
        level: levels[save.last - 1],
        chapter: 0,
        back: "home",
        program: [],
        robot: null,
        tape: [],
        prev: null,
        elapsed: 0,
        finishDelay: 0,
        pageIndex: 0,
        repeatSize: 1,
        repeatCount: 1,
        inspect: 0,
        message: "",
        saveError: false,
        save,
        actions: 0
      };
      function persist() {
        try {
          api2.setStorageSync(KEY, JSON.stringify(save));
          s.saveError = false;
        } catch (e) {
          s.saveError = true;
        }
      }
      function load(id) {
        tt.startStage(id);
        s.level = levels[id - 1];
        s.page = "play";
        s.modal = "";
        s.message = "";
        s.chapter = Math.floor((id - 1) / 15);
        save.last = id;
        s.program = (save.drafts[id] || save.solutions[id] || []).slice();
        reset();
        persist();
      }
      function reset() {
        s.robot = initial(s.level);
        s.prev = null;
        s.tape = [];
        s.elapsed = 0;
        s.finishDelay = 0;
        s.modal = "";
        s.pageIndex = Math.floor(Math.max(0, s.program.length - 1) / 12);
      }
      function storeEdit() {
        reset();
        s.message = "";
        save.drafts[s.level.id] = s.program.slice();
        persist();
      }
      function append(token) {
        if (s.program.length >= s.level.slots) {
          s.message = "指令槽已满，可撤销或点槽位重写";
          return;
        }
        s.program.push(token);
        storeEdit();
      }
      function receipt() {
        const stored = save.solutions[s.level.id];
        if (!stored || stored.length > s.program.length) save.solutions[s.level.id] = s.program.slice();
        persist();
        s.modal = "won";
        tt.finishStage(true, s.level.id);
      }
      function execute() {
        if (!s.program.length) {
          s.message = "先点一枚指令，再发车";
          return;
        }
        reset();
        s.tape = expand(s.program);
        s.robot.state = "running";
        tt.startStage(s.level.id);
        s.elapsed = 190;
        s.message = "";
      }
      function update(dt) {
        if (s.page !== "play" || s.modal || !s.robot) return;
        if (s.finishDelay > 0) {
          s.finishDelay -= dt;
          if (s.finishDelay <= 0) {
            if (s.robot.state === "won") receipt();
            else {
              s.modal = "failed";
              tt.finishStage(false, s.level.id);
            }
          }
          return;
        }
        if (s.robot.state !== "running") return;
        s.elapsed += dt;
        if (s.elapsed < 350) return;
        s.elapsed %= 350;
        s.prev = { pos: s.robot.pos, dir: s.robot.dir, delivered: s.robot.delivered };
        tick(s.level, s.robot, s.tape);
        s.pageIndex = Math.floor(s.robot.slot / 12);
        if (s.robot.state !== "running") s.finishDelay = 400;
      }
      function act(key) {
        s.actions++;
        if (key === "levels") {
          s.back = s.page;
          s.backModal = s.modal;
          s.page = "levels";
          s.chapter = Math.floor((s.level.id - 1) / 15);
          s.modal = "";
          return;
        }
        if (key === "back") {
          s.page = s.back;
          s.modal = s.backModal || "";
          return;
        }
        if (key === "home") {
          s.page = "home";
          s.modal = "";
          return;
        }
        if (key === "continue") {
          load(save.last);
          return;
        }
        if (key === "help") {
          s.modal = "help";
          return;
        }
        if (key === "close") {
          s.modal = "";
          return;
        }
        if (key.startsWith("chapter:")) {
          s.chapter = Number(key.slice(8));
          return;
        }
        if (key.startsWith("level:")) {
          load(Number(key.slice(6)));
          return;
        }
        if (key === "retry" || key === "stop") {
          reset();
          s.message = "程序已保留，可以修改后发车";
          return;
        }
        if (key === "next") {
          load((s.level.id < 120 && tt.nextStage?.()) || Math.min(150, s.level.id + 1));
          return;
        }
        if (key === "run") {
          execute();
          return;
        }
        if (key === "undo") {
          if (s.program.length) {
            s.program.pop();
            storeEdit();
          } else s.message = "纸带还是空的";
          return;
        }
        if (key === "clear") {
          s.modal = "clear";
          return;
        }
        if (key === "erase") {
          s.program = [];
          storeEdit();
          return;
        }
        if (key === "best") {
          s.program = save.solutions[s.level.id].slice();
          storeEdit();
          s.message = "已载入本关最短的已存程序";
          return;
        }
        if (key.startsWith("page:")) {
          s.pageIndex = Number(key.slice(5));
          return;
        }
        if (key.startsWith("op:")) {
          append(key.slice(3));
          return;
        }
        if (key === "repeat") {
          if (!s.level.loop) {
            s.message = "第 31 关开放重复指令";
            return;
          }
          if (!s.program.length) {
            s.message = "先排入要重复的动作";
            return;
          }
          if (s.program.length >= s.level.slots) {
            s.message = "槽位已满，请先撤销";
            return;
          }
          s.repeatSize = 1;
          s.repeatCount = 1;
          s.modal = "repeat";
          return;
        }
        if (key.startsWith("size:")) {
          s.repeatSize = Number(key.slice(5));
          return;
        }
        if (key.startsWith("count:")) {
          s.repeatCount = Number(key.slice(6));
          return;
        }
        if (key === "insert") {
          append("B" + s.repeatSize + s.repeatCount);
          return;
        }
        if (key.startsWith("slot:")) {
          s.inspect = Number(key.slice(5));
          s.modal = "slot";
          return;
        }
        if (key === "truncate") {
          s.program = s.program.slice(0, s.inspect);
          storeEdit();
        }
      }
      function state() {
        return {
          page: s.page,
          modal: s.modal,
          id: s.level.id,
          chapter: s.chapter + 1,
          program: s.program.slice(),
          robot: s.robot && { pos: s.robot.pos, dir: s.robot.dir, delivered: s.robot.delivered, state: s.robot.state, steps: s.robot.steps, slot: s.robot.slot },
          signed: Object.keys(save.solutions).length,
          actions: s.actions,
          repeat: [s.repeatSize, s.repeatCount],
          message: s.message,
          saveError: s.saveError
        };
      }
      return { s, act, update, state };
    }
    module.exports = { createSession: createSession2, KEY };
  }
});

// art.js
var require_art = __commonJS({
  "art.js"(exports, module) {
    var P2 = {
      paper: "#f6f0db",
      sheet: "#fff9e8",
      ink: "#19394a",
      dark: "#102f41",
      mid: "#47616b",
      metal: "#789390",
      faded: "#b9bdab",
      pale: "#dce0c9",
      red: "#c74c32",
      orange: "#f27d4b",
      gold: "#ffc767",
      mint: "#9ad4b7",
      grid: "#365562"
    };
    function artist(c2) {
      function rect(x, y, w, h, fill) {
        c2.fillStyle = fill;
        c2.fillRect(x, y, w, h);
      }
      function line(points, color, w = 1) {
        c2.beginPath();
        c2.moveTo(points[0][0], points[0][1]);
        points.slice(1).forEach((p) => c2.lineTo(p[0], p[1]));
        c2.strokeStyle = color;
        c2.lineWidth = w;
        c2.lineCap = "round";
        c2.lineJoin = "round";
        c2.stroke();
      }
      function poly(points, fill, stroke, width = 1) {
        c2.beginPath();
        c2.moveTo(points[0][0], points[0][1]);
        points.slice(1).forEach((p) => c2.lineTo(p[0], p[1]));
        c2.closePath();
        c2.fillStyle = fill;
        c2.fill();
        if (stroke) {
          c2.strokeStyle = stroke;
          c2.lineWidth = width;
          c2.stroke();
        }
      }
      function circle(x, y, r, fill, stroke, w = 1) {
        c2.beginPath();
        c2.arc(x, y, r, 0, Math.PI * 2);
        if (fill) {
          c2.fillStyle = fill;
          c2.fill();
        }
        if (stroke) {
          c2.strokeStyle = stroke;
          c2.lineWidth = w;
          c2.stroke();
        }
      }
      function box(x, y, w, h, r, fill, stroke) {
        c2.beginPath();
        c2.moveTo(x + r, y);
        c2.lineTo(x + w - r, y);
        c2.quadraticCurveTo(x + w, y, x + w, y + r);
        c2.lineTo(x + w, y + h - r);
        c2.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        c2.lineTo(x + r, y + h);
        c2.quadraticCurveTo(x, y + h, x, y + h - r);
        c2.lineTo(x, y + r);
        c2.quadraticCurveTo(x, y, x + r, y);
        c2.closePath();
        if (fill) {
          c2.fillStyle = fill;
          c2.fill();
        }
        if (stroke) {
          c2.strokeStyle = stroke;
          c2.lineWidth = 1;
          c2.stroke();
        }
      }
      function label(t, x, y, size = 14, color = P2.ink, weight = 500, align = "left", mono = false) {
        c2.font = weight + " " + size + "px " + (mono ? "monospace" : "sans-serif");
        c2.textAlign = align;
        c2.textBaseline = "middle";
        c2.fillStyle = color;
        c2.fillText(String(t), x, y);
      }
      function mail(x, y, k, color = P2.ink, paper = P2.paper) {
        box(x, y, 20 * k, 14 * k, 2 * k, paper, color);
        line([[x + k, y + k], [x + 10 * k, y + 8 * k], [x + 19 * k, y + k]], color, 1.5 * k);
      }
      function gear(x, y, r, fill, hole) {
        c2.save();
        c2.translate(x, y);
        for (let i = 0; i < 8; i++) {
          c2.rotate(Math.PI / 4);
          rect(-r * 0.23, -r, r * 0.46, r * 0.43, fill);
        }
        circle(0, 0, r * 0.8, fill);
        circle(0, 0, r * 0.31, hole);
        c2.restore();
      }
      function icon(op, x, y, k, color) {
        c2.save();
        c2.translate(x, y);
        c2.scale(k, k);
        if (op === "F") {
          line([[0, 9], [0, -8], [-6, -2]], color, 2.6);
          line([[0, -8], [6, -2]], color, 2.6);
        } else if (op === "R" || op === "L") {
          c2.scale(op === "R" ? 1 : -1, 1);
          line([[-5, 9], [-5, 0], [-3, -4], [8, -4], [3, -9]], color, 2.6);
          line([[8, -4], [3, 1]], color, 2.6);
        } else if (op === "D") mail(-9, -6, 0.9, color, null);
        else {
          line([[7, -4], [5, -7], [-4, -7], [-8, -3], [-8, 4], [-5, 7], [3, 7]], color, 2.2);
          line([[3, 3], [7, 7], [3, 11]], color, 2.2);
        }
        c2.restore();
      }
      function wheels(x, y, r) {
        circle(x, y + 2, r + 1, P2.dark);
        circle(x, y, r, P2.ink, P2.paper, 1.5);
        circle(x, y, r * 0.56, P2.metal);
        circle(x, y, r * 0.27, P2.gold);
      }
      function truck(x, y, k) {
        c2.save();
        c2.translate(x, y);
        c2.scale(k, k);
        rect(-66, 13, 133, 8, P2.dark);
        wheels(-42, 20, 12);
        wheels(41, 20, 12);
        poly([[-65, 10], [-63, -23], [-58, -28], [-2, -28], [3, -23], [3, 11]], P2.orange, P2.ink, 2.5);
        rect(-62, -22, 63, 4, P2.gold);
        box(-56, -16, 47, 22, 2, P2.red);
        mail(-45, -13, 1.25, P2.ink, P2.sheet);
        circle(-60, 5, 1.7, P2.ink);
        circle(-3, 5, 1.7, P2.ink);
        poly([[2, 12], [2, -14], [10, -29], [34, -29], [45, -9], [58, -6], [64, 4], [64, 13]], P2.gold, P2.ink, 2.5);
        poly([[9, -12], [15, -24], [31, -24], [36, -12]], P2.ink);
        line([[22, -22], [17, -15]], P2.mint, 2);
        rect(7, -8, 2, 15, P2.red);
        rect(32, -6, 6, 2, P2.ink);
        box(49, -3, 13, 7, 2, P2.sheet, P2.ink);
        rect(-67, 10, 134, 4, P2.orange);
        rect(60, 11, 8, 4, P2.ink);
        c2.restore();
      }
      function postcard(x, y, w, h) {
        rect(x, y, w, h, P2.ink);
        c2.save();
        c2.beginPath();
        c2.rect(x + 4, y + 4, w - 8, h - 8);
        c2.clip();
        rect(x + 4, y + 4, w - 8, h - 8, "#b6d0bc");
        const base = y + h;
        circle(x + w * 0.76, y + h * 0.36, h * 0.22, "#f9ce85");
        for (let i = 0; i < 5; i++) line([[x + w * 0.65, y + 27 + i * 7], [x + w * 0.87, y + 27 + i * 7]], "#f4daa4", 1);
        poly([
          [x, base - 38],
          [x, base - 62],
          [x + 46, base - 80],
          [x + 76, base - 70],
          [x + 124, base - 95],
          [x + 194, base - 62],
          [x + 235, base - 74],
          [x + w, base - 56],
          [x + w, base]
        ], "#85a698");
        for (let i = 0; i < 11; i++) {
          const xx = x + 10 + i * 31, hh = 18 + i * 17 % 37, yy = base - 36 - hh;
          rect(xx, yy, 22, hh, "#628384");
          poly([[xx - 2, yy], [xx + 7, yy - 6], [xx + 22, yy]], "#567579");
          for (let j = 0; j < 2; j++) rect(xx + 4 + j * 8, yy + 7, 3, 5, "#bad0af");
        }
        const tower = x + w * 0.8;
        rect(tower - 8, base - 92, 16, 56, P2.mid);
        poly([[tower - 11, base - 92], [tower, base - 111], [tower + 11, base - 92]], P2.ink);
        circle(tower, base - 84, 5, P2.sheet, P2.ink);
        line([[tower, base - 88], [tower, base - 84], [tower + 3, base - 83]], P2.ink);
        rect(x, base - 35, w, 35, P2.ink);
        line([[x, base - 30], [x + w, base - 30]], P2.mint, 2);
        for (let i = 0; i < w; i += 18) line([[x + i, base - 20], [x + i + 11, base - 20]], P2.metal, 2);
        truck(x + w * 0.4, base - 57, 1.02);
        for (let i = 0; i < 3; i++) line([[x + 25 + i * 3, base - 67 + i * 6], [x + 45, base - 67 + i * 6]], P2.sheet, 1.5);
        c2.restore();
        for (let i = y + 9; i < y + h - 3; i += 13) {
          circle(x, i, 2.5, P2.paper);
          circle(x + w, i, 2.5, P2.paper);
        }
      }
      function tram(x, y, k, angle) {
        c2.save();
        c2.translate(x, y);
        c2.rotate(angle);
        c2.scale(k, k);
        box(-10, -15, 20, 31, 5, P2.ink, P2.paper);
        rect(-12, -10, 3, 7, P2.gold);
        rect(9, -10, 3, 7, P2.gold);
        rect(-12, 5, 3, 6, P2.gold);
        rect(9, 5, 3, 6, P2.gold);
        box(-8, -13, 16, 25, 3, P2.orange);
        poly([[-6, -7], [0, -13], [6, -7]], P2.sheet);
        rect(-5, -5, 10, 3, P2.dark);
        mail(-6, 1, 0.6, P2.ink, P2.gold);
        c2.restore();
      }
      return { rect, line, poly, circle, box, label, mail, gear, icon, truck, postcard, tram };
    }
    module.exports = { artist, P: P2 };
  }
});

// view.js
var require_view = __commonJS({
  "view.js"(exports, module) {
    var { P: P2, artist } = require_art();
    var { chapters, directions, repeatParts, expand } = require_rules();
    var opName = { F: "前进", L: "左转", R: "右转", D: "投递", B: "重复" };
    var opColor = { F: P2.mint, L: "#a6ccdf", R: "#b3c2ef", D: P2.gold, B: "#ecb5a2" };
    var pad = (n) => String(n).padStart(3, "0");
    var chapterNo = ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
    function view2(c2, s) {
      const a = artist(c2), { rect, line, poly, circle, box, label, gear, mail, icon, postcard, tram } = a;
      let hits2 = [];
      function hit(key, x, y, w, h) {
        hits2.push({ key, x, y, w, h });
      }
      function btn(key, text, x, y, w, h, style = "light", size = 15) {
        const fill = style === "red" ? P2.red : style === "dark" ? P2.ink : style === "on" ? P2.gold : P2.sheet;
        box(x, y, w, h, 5, fill, style === "red" ? P2.red : P2.ink);
        label(text, x + w / 2, y + h / 2, size, style === "red" || style === "dark" ? P2.sheet : P2.ink, 700, "center");
        hit(key, x, y, w, h);
      }
      function stripe(x, y, w) {
        rect(x, y, w, 4, P2.pale);
        for (let i = 0; i < w - 5; i += 16) poly([[x + i, y + 4], [x + i + 4, y], [x + i + 10, y], [x + i + 6, y + 4]], i % 32 ? P2.mid : P2.red);
      }
      function head(left, right) {
        gear(22, 21, 10, P2.red, P2.paper);
        label(left, 39, 21, 14, P2.ink, 750);
        label(right, 342, 21, 11, P2.mid, 700, "right", true);
        line([[16, 42], [344, 42]], P2.ink, 1);
      }
      function home() {
        head("机械邮务局", "GEAR POST  /  150");
        label("齿轮邮差", 17, 94, 51, P2.ink, 900);
        label("给小车编一条邮路", 19, 139, 20, P2.red, 700);
        postcard(17, 174, 326, 196);
        label("投递手册", 18, 406, 19, P2.ink, 800);
        label("全 10 个邮区", 342, 407, 13, P2.mid, 600, "right");
        line([[18, 426], [342, 426]], P2.faded);
        const items = [["01", "看车头和站号"], ["02", "排入指令"], ["03", "发车投递"]];
        items.forEach((v, i) => {
          const x = 20 + i * 110;
          label(v[0], x, 450, 13, P2.red, 700, "left", true);
          label(v[1], x, 476, 15, P2.ink, 650);
        });
        const count = Object.keys(s.save.solutions).length;
        btn("continue", count || s.save.drafts[s.save.last] ? "继续投递  →" : "开始投递  →", 17, 518, 326, 55, "red", 19);
        btn("levels", "邮区选关", 17, 586, 158, 41);
        btn("help", "操作手册", 185, 586, 158, 41);
        if (count) label("已签收 " + count + " / 150", 341, 138, 12, P2.mid, 600, "right");
      }
      function select() {
        head("邮路档案", "ROUTE INDEX");
        label("选择邮区", 17, 80, 30, P2.ink, 800);
        btn("back", "返回", 278, 60, 65, 37, "light", 14);
        label("十个邮区均可直接试投", 18, 116, 14, P2.mid);
        for (let i = 0; i < 10; i++) {
          const x = 17 + i % 5 * 66, y = 144 + Math.floor(i / 5) * 51;
          btn("chapter:" + i, String(i + 1).padStart(2, "0"), x, y, 61, 43, i === s.chapter ? "dark" : "light", 18);
        }
        stripe(17, 261, 326);
        label("第" + chapterNo[s.chapter] + "邮区", 18, 294, 14, P2.red, 700);
        label(chapters[s.chapter][0], 17, 333, 32, P2.ink, 800);
        label(chapters[s.chapter][1], 18, 373, 14, P2.mid);
        for (let i = 0; i < 15; i++) {
          const id = s.chapter * 15 + i + 1, x = 17 + i % 5 * 66, y = 406 + Math.floor(i / 5) * 56;
          btn("level:" + id, pad(id), x, y, 60, 48, s.save.solutions[id] ? "on" : "light", 17);
          if (s.save.solutions[id]) circle(x + 52, y + 8, 2.3, P2.red);
        }
        label("金色票根表示已经签收", 18, 603, 13, P2.mid);
        label(Object.keys(s.save.solutions).length + " / 150", 343, 603, 14, P2.ink, 700, "right", true);
      }
      function board() {
        const l = s.level, z = s.robot;
        box(12, 88, 336, 244, 8, P2.dark);
        label("轨道图", 24, 104, 11, P2.mint, 700);
        label("北 ↑", 335, 104, 11, P2.mint, 700, "right");
        for (let y = 125; y <= 313; y += 14) for (let x = 23; x < 342; x += 14) rect(x, y, 1.3, 1.3, P2.grid);
        const cell = Math.min(54, 270 / Math.max(1, l.width - 1), 158 / Math.max(1, l.height - 1));
        const ox2 = 180 - (l.width - 1) * cell / 2, oy2 = 211 - (l.height - 1) * cell / 2;
        const xy = (p) => [ox2 + p % l.width * cell, oy2 + Math.floor(p / l.width) * cell];
        const rail = Math.max(5, Math.min(10, cell * 0.23));
        l.rails.forEach((mask, p) => {
          if (!mask) return;
          const from2 = xy(p);
          [1, 2].forEach((dir2) => {
            if (!(mask & 1 << dir2)) return;
            const dx = directions[dir2][0], dy = directions[dir2][1], to = [from2[0] + cell * dx, from2[1] + cell * dy];
            line([from2, to], "#637e7d", rail + 2);
            line([from2, to], P2.pale, rail - 1);
            for (let j = 1; j < 4; j++) {
              const xx = from2[0] + dx * j * cell / 4, yy = from2[1] + dy * j * cell / 4;
              line([[xx - dy * rail * 0.3, yy - dx * rail * 0.3], [xx + dy * rail * 0.3, yy + dx * rail * 0.3]], "#92a497", 1);
            }
          });
        });
        l.rails.forEach((mask, p) => {
          if (mask) {
            const pt = xy(p);
            circle(pt[0], pt[1], rail * 0.56, P2.metal);
            circle(pt[0], pt[1], rail * 0.25, P2.sheet);
          }
        });
        const start = xy(l.start);
        circle(start[0], start[1], Math.min(14, cell * 0.37), null, P2.orange, 1.6);
        l.stops.forEach((p, i) => {
          const pt = xy(p), r = Math.min(13, cell * 0.43);
          circle(pt[0], pt[1], r, i < z.delivered ? P2.mint : i === z.delivered ? P2.gold : P2.sheet, P2.dark, 2);
          label(i < z.delivered ? "✓" : i + 1, pt[0], pt[1] + 0.5, Math.min(16, cell * 0.53), P2.ink, 800, "center");
        });
        const target = xy(z.pos), from = s.prev ? xy(s.prev.pos) : target;
        const mix = s.prev && z.state === "running" ? Math.min(1, s.elapsed / 190) : 1;
        let change = s.prev ? (z.dir - s.prev.dir + 4) % 4 : 0;
        if (change === 3) change = -1;
        const dir = s.prev ? s.prev.dir + change * mix : z.dir, px = from[0] + (target[0] - from[0]) * mix, py = from[1] + (target[1] - from[1]) * mix;
        tram(px, py, Math.min(1.02, cell / 32), dir * Math.PI / 2);
        const at = l.stops.indexOf(z.pos);
        if (at >= 0) {
          const r = Math.min(8, cell * 0.29);
          circle(px + 9, py - 11, r, at < z.delivered ? P2.mint : P2.gold, P2.ink);
          label(at + 1, px + 9, py - 11, r * 1.5, P2.ink, 800, "center");
        }
        label("车头白箭头指向前方", 24, 315, 11, "#c4d7cb");
        label(z.delivered + " / " + l.stops.length + " 已投", 335, 315, 12, P2.gold, 700, "right");
      }
      function paperTape() {
        const editing = s.robot.state === "ready", p = s.program, l = s.level;
        label("程序纸带", 14, 354, 18, P2.ink, 800);
        label(p.length + " / " + l.slots + " 槽", 346, 354, 13, P2.mid, 700, "right", true);
        const base = s.pageIndex * 12;
        for (let j = 0; j < 12 && base + j < l.slots; j++) {
          const idx = base + j, x = 13 + j % 6 * 56.4, y = 375 + Math.floor(j / 6) * 30;
          const op = p[idx], sel = !editing && s.robot.slot === idx;
          box(x, y, 52, 25, 3, sel ? P2.ink : op ? opColor[op[0]] : P2.sheet, op ? P2.ink : P2.faded);
          if (op) {
            const rep = repeatParts(op);
            if (rep) label("回" + rep[0] + "×" + rep[1], x + 26, y + 13, 12, sel ? P2.sheet : P2.ink, 750, "center");
            else {
              icon(op, x + 12, y + 12, 0.62, sel ? P2.sheet : P2.ink);
              label(opName[op], x + 22, y + 13, 12, sel ? P2.sheet : P2.ink, 650);
            }
            if (editing) hit("slot:" + idx, x, y, 52, 25);
          } else label(String(idx + 1).padStart(2, "0"), x + 26, y + 13, 10, P2.metal, 500, "center", true);
        }
        const pages = Math.ceil(l.slots / 12);
        if (pages > 1) {
          for (let i = 0; i < pages; i++) {
            const x = 14 + i * 37;
            box(x, 439, 32, 25, 4, i === s.pageIndex ? P2.ink : P2.pale);
            label(i + 1 + "页", x + 16, 452, 11, i === s.pageIndex ? P2.sheet : P2.ink, 650, "center");
            if (editing) hit("page:" + i, x, 438, 32, 28);
          }
        }
        if (editing) {
          if (s.save.solutions[l.id]) btn("best", "存解", 170, 438, 50, 27, "light", 12);
          btn("clear", "清空", 229, 438, 53, 27, "light", 12);
          btn("undo", "撤销", 289, 438, 57, 27, "light", 12);
        }
      }
      function play() {
        const l = s.level, chapter = Math.floor((l.id - 1) / 15), z = s.robot;
        head("齿轮邮差", "GEAR POST  /  " + pad(l.id));
        btn("home", "‹ 邮局", 13, 50, 59, 28, "light", 12);
        label(chapters[chapter][0], 83, 64, 19, P2.ink, 800);
        btn("levels", "第 " + pad(l.id) + " 关  ▾", 239, 50, 108, 28, "light", 13);
        board();
        paperTape();
        const ready = z.state === "ready";
        let msg = l.id === 1 ? "点「前进」和「投递」，再发车" : l.id === 2 ? "先前进，在弯道右转，再前进并投递" : l.id === 31 && tt.stageOrder === 2 ? "先走通，再试用「重复」压缩前三步" : l.loop ? "按站号投递，点「重复」缩短纸带" : "按站号投递，每次前进一格";
        if (s.message) msg = s.message;
        if (!ready) msg = z.state === "running" ? z.slot < 0 ? "发车，正在读取纸带" : "执行第 " + (z.slot + 1) + " 槽  ·  下一站 " + (z.delivered + 1) + " 号" : z.reason || "投递完成，正在盖章";
        label(msg, 15, 487, 14, P2.ink, 650);
        if (ready) {
          hit("help", 309, 470, 38, 32);
          circle(333, 486, 10, P2.pale);
          label("?", 333, 487, 14, P2.mid, 800, "center");
        }
        ["F", "L", "R", "D", "B"].forEach((op, i) => {
          const x = 13 + i * 67.4, enabled = op !== "B" || l.loop;
          box(x, 509, 63, 65, 5, enabled && ready ? opColor[op] : P2.pale, enabled && ready ? P2.ink : P2.faded);
          icon(op, x + 31.5, 530, 1, enabled ? P2.ink : P2.metal);
          label(opName[op], x + 31.5, 554, 14, enabled ? P2.ink : P2.mid, 700, "center");
          if (ready) hit(op === "B" ? "repeat" : "op:" + op, x, 509, 63, 65);
        });
        if (ready) btn("run", "▶  执行程序", 13, 589, 334, 49, "red", 18);
        else btn("stop", "停止并回到起点", 13, 589, 334, 49, "dark", 16);
      }
      function modal() {
        const name = s.modal;
        hits2 = [];
        rect(0, 0, 360, 650, "rgba(16,42,53,0.65)");
        const y = name === "help" ? 106 : 134, h = name === "help" ? 433 : 378;
        box(23, y + 5, 314, h, 8, P2.dark);
        box(22, y, 314, h, 8, P2.sheet, P2.ink);
        stripe(33, y + 13, 292);
        const left = 42, mid = 179;
        function title(k, t) {
          label(k, left, y + 41, 12, P2.red, 750);
          label(t, left, y + 78, 29, P2.ink, 850);
        }
        if (name === "help") {
          title("机械邮务局  /  使用说明", "操作手册");
          const rows = [
            ["01", "白箭头是车头，沿轨道每次前进一格。"],
            ["02", "左转、右转只改变朝向，小车留在原格。"],
            ["03", "按站号从小到大，到站后点「投递」。"],
            ["04", "重复可复制最近 1–6 个已展开动作，"],
            ["", "再执行 1 或 2 次，只占一个槽。"],
            ["05", "点纸带槽可从该处重写，发车后逐步试跑。"]
          ];
          rows.forEach((r, i) => {
            label(r[0], left, y + 121 + i * 34, 12, P2.red, 700, "left", true);
            label(r[1], left + 23, y + 121 + i * 34, 12.8, P2.ink, 550);
          });
          label("草稿和已签收程序会自动存到本机。", left, y + 338, 14, P2.mid, 600);
          btn("close", "收起手册", left, y + 367, 274, 44, "dark");
          return;
        }
        if (name === "repeat") {
          const flat = expand(s.program).map((x) => x.op);
          title("指令编辑  /  回送", "重复上一段");
          label("向前取几个已执行动作？", left, y + 121, 15, P2.ink, 650);
          for (let i = 1; i <= 6; i++) {
            const xx = left + (i - 1) * 46;
            if (i <= flat.length) btn("size:" + i, String(i), xx, y + 142, 40, 35, s.repeatSize === i ? "on" : "light");
            else {
              box(xx, y + 142, 40, 35, 4, P2.pale);
              label(i, xx + 20, y + 160, 14, P2.metal, 600, "center");
            }
          }
          label("这段再执行几次？", left, y + 206, 15, P2.ink, 650);
          [1, 2].forEach((n, i) => btn("count:" + n, n + " 次", left + i * 90, y + 225, 80, 34, s.repeatCount === n ? "on" : "light"));
          label(flat.slice(-s.repeatSize).map((o) => opName[o]).join("·"), left, y + 287, 13, P2.mid, 600);
          btn("close", "取消", left, y + 316, 72, 42);
          btn("insert", "加入纸带", left + 82, y + 316, 192, 42, "red");
          return;
        }
        if (name === "slot" || name === "clear") {
          const slot = name === "slot", token = s.program[s.inspect] || "", parts = repeatParts(token);
          title("程序纸带  /  编辑", slot ? "第 " + (s.inspect + 1) + " 槽" : "清空纸带？");
          label(slot ? parts ? "回取最近 " + parts[0] + " 个动作，再走 " + parts[1] + " 次" : opName[token] : "这次草稿将从空纸带开始。", left, y + 147, 17, P2.ink, 650);
          label(slot ? "从这一槽重写会移除本槽和后续指令。" : "已签收的程序可通过「存解」取回。", left, y + 198, 14, P2.mid);
          btn("close", "返回", left, y + 312, 76, 43);
          btn(slot ? "truncate" : "erase", slot ? "从此槽重写" : "清空草稿", left + 84, y + 312, 190, 43, "red");
          return;
        }
        const won = name === "won", last = s.level.id === 150, all = Object.keys(s.save.solutions).length === 150;
        title(won ? "邮路回执  /  " + pad(s.level.id) : "线路检修  /  " + pad(s.level.id), won ? last ? "终班抵达" : "邮件已签收" : "小车停下了");
        const yy = y + 141;
        if (won) {
          gear(mid, yy + 9, 32, P2.red, P2.sheet);
          mail(mid - 14, yy, 1.4, P2.ink, P2.gold);
          label(s.level.stops.length + " 站签收  ·  " + s.program.length + " 槽  ·  " + s.robot.steps + " 步", mid, y + 211, 17, P2.ink, 750, "center");
          label(last ? all ? "150 条邮路全部签收，感谢邮差！" : "第 150 关已抵达，邮册收录了这次投递。" : "程序已存档，可重跑或查看其他邮路。", mid, y + 249, 14, P2.mid, 600, "center");
        } else {
          label(s.robot.reason, mid, y + 153, 19, P2.red, 750, "center");
          label("停在第 " + (s.robot.slot + 1) + " 槽，已投 " + s.robot.delivered + " 站。", mid, y + 203, 15, P2.ink, 650, "center");
          label("返回修改会保留整条纸带。", mid, y + 247, 14, P2.mid, 600, "center");
        }
        btn("retry", won ? "再跑一次" : "返回修改", left, y + 311, 125, 43, won ? "light" : "red");
        btn(won && !last ? "next" : "levels", won && !last ? "下一关  →" : "邮区选关", left + 137, y + 311, 137, 43, won ? "red" : "light");
      }
      function draw2() {
        hits2 = [];
        rect(0, 0, 360, 650, P2.paper);
        if (s.page === "home") home();
        else if (s.page === "levels") select();
        else play();
        if (s.modal) modal();
        if (s.saveError) {
          box(41, 2, 278, 26, 3, P2.red);
          label("本机存储暂不可用，进度仅保留在本次会话", 180, 15, 12, P2.sheet, 650, "center");
        }
        return hits2;
      }
      return draw2;
    }
    module.exports = { view: view2 };
  }
});

// game.js
var { createSession } = require_session();
var { view } = require_view();
var { P } = require_art();
var api = tt;
var canvas = api.createCanvas();
var c = canvas.getContext("2d");
var session = createSession(api);
var drawScreen = view(c, session.s);
var W;
var H;
var dpr;
var scale;
var ox;
var oy;
var hits = [];
var pressed = null;
var lastTime = null;
var queued = false;
var visible = true;
function trace(event) {
  const state = session.state();
  console.info("GEAR_POST " + JSON.stringify({ event, page: state.page, modal: state.modal, id: state.id, chapter: state.chapter, program: state.program, robot: state.robot, signed: state.signed, actions: state.actions, repeat: state.repeat }));
}
function draw() {
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = P.paper;
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.setTransform(scale * dpr, 0, 0, scale * dpr, ox * dpr, oy * dpr);
  hits = drawScreen();
}
function resize() {
  const info = typeof api.getWindowInfo === "function" ? api.getWindowInfo() : api.getSystemInfoSync();
  W = info.windowWidth || info.screenWidth;
  H = info.windowHeight || info.screenHeight;
  const safe = info.safeArea || {};
  let cap = null;
  try {
    cap = api.getMenuButtonBoundingClientRect && api.getMenuButtonBoundingClientRect();
  } catch (e) {
  }
  const top = Math.max(0, safe.top || 0, cap && cap.bottom || 0) + 3;
  const left = Math.max(0, safe.left || 0), right = Math.min(W, safe.right || W), bottom = Math.min(H, safe.bottom || H) - 4;
  scale = Math.min((right - left) / 360, (bottom - top) / 650);
  ox = left + (right - left - 360 * scale) / 2;
  oy = top + (bottom - top - 650 * scale) / 2;
  dpr = Math.max(1, Math.min(3, info.pixelRatio || 1));
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  draw();
}
function queue() {
  if (!visible || queued) return;
  if (session.s.page !== "play" || session.s.modal || !session.s.robot || session.s.robot.state !== "running" && session.s.finishDelay <= 0) return;
  queued = true;
  const raf = typeof requestAnimationFrame === "function" ? requestAnimationFrame : (cb) => setTimeout(() => cb(Date.now()), 25);
  raf((time) => {
    queued = false;
    if (!visible) return;
    if (!Number.isFinite(time)) time = Date.now();
    const dt = lastTime == null ? 16 : Math.max(0, Math.min(150, time - lastTime));
    lastTime = time;
    const modal = session.s.modal;
    session.update(dt);
    draw();
    if (session.s.modal !== modal) trace("receipt");
    queue();
  });
}
function control(touch) {
  if (!touch) return null;
  const cx = touch.clientX !== void 0 ? touch.clientX : touch.pageX, cy = touch.clientY !== void 0 ? touch.clientY : touch.pageY;
  const x = (cx - ox) / scale, y = (cy - oy) / scale;
  for (let i = hits.length - 1; i >= 0; i--) {
    const h = hits[i];
    if (x >= h.x && y >= h.y && x < h.x + h.w && y < h.y + h.h) return h.key;
  }
  return null;
}
api.onTouchStart((e) => {
  if (pressed) return;
  const t = (e.changedTouches || e.touches || [])[0];
  if (t) pressed = { key: control(t), id: t.identifier };
});
api.onTouchEnd((e) => {
  if (!pressed) return;
  const t = Array.from(e.changedTouches || []).find((item) => item.identifier === pressed.id);
  if (!t) return;
  const selected = pressed.key;
  pressed = null;
  if (selected && control(t) === selected) {
    session.act(selected);
    lastTime = null;
    draw();
    trace(selected);
    queue();
  }
});
if (api.onTouchCancel) api.onTouchCancel(() => {
  pressed = null;
});
if (api.onWindowResize) api.onWindowResize(resize);
if (api.onHide) api.onHide(() => {
  visible = false;
  pressed = null;
  lastTime = null;
});
if (api.onShow) api.onShow(() => {
  visible = true;
  lastTime = null;
  resize();
  queue();
});
var probe = () => Object.assign(session.state(), {
  screen: { width: W, height: H, scale, ox, oy },
  controls: hits.map((h) => ({ key: h.key, x: ox + (h.x + h.w / 2) * scale, y: oy + (h.y + h.h / 2) * scale }))
});
if (typeof GameGlobal !== "undefined") GameGlobal.gearPostState = probe;
if (typeof globalThis !== "undefined") globalThis.gearPostState = probe;
resize();
trace("boot");
