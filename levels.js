// One command per line, units are 16px tiles, y grows downward. Edit here to change levels.
const LEVELS = [
{ name: 'Early Garden', w: 122, h: 24, ops: `
open 2 1 118 15; start 7 16
c 13 15 3; block 22 14 5 2; c 23 13 3
pit 36 16 3; key 37 13; pit 43 16 3; arc 43 14 3
flag 48 16
block 51 15 16 1; block 55 14 12 1; block 59 13 8 1; walk 60 13 66
block 69 1 4 10; block 76 8 3 8; block 76 8 8 2; key 74 8; c 73 13 1; c 75 11 1
flag 78 8
spikes 79 15 21; arc 84 6 3; block 87 9 4 2; c 88 8 2; arc 91 7 3; block 94 8 4 3; key 99 5
block 100 8 20 8; flag 102 8; c 105 7 4; door 114 8` },
{ name: 'Windy Well', w: 50, h: 53, ops: `
open 3 44 29 5; start 6 49; c 14 48 3; slime 20 49
open 29 28 3 21; block 27 44 2 1; c 29 42 1; c 31 39 1; c 29 36 1; key 31 33
open 4 28 28 5; flag 26 33 -1; slime 20 33; c 16 31 3; slime 13 33 100; key 13 29
open 4 14 3 19; block 7 28 2 1; c 6 26 1; c 4 23 1; c 6 20 1
open 4 14 40 5; flag 9 19; slime 15 19; c 18 17 3; walk 24 19 32; c 26 16 3; slime 36 19 60
open 41 3 3 16; block 39 14 2 1; c 43 12 1
open 20 3 24 6; flag 38 9 -1; pit 32 9 3; key 33 6; c 27 8 3; door 22 9` },
{ name: 'Thorn Woods', w: 112, h: 27, ops: `
open 2 1 108 19; start 6 20; c 10 19 2
pit 15 20 3; pit 21 20 3; key 22 17; open 29 20 3 7; arc 29 18 3; walk 33 20 39; pit 41 20 3
flag 46 20; block 49 1 4 15; block 56 11 3 9; block 56 11 8 2; c 53 16 1; c 55 13 1; key 53 9
flag 58 11
spikes 59 19 34; arc 64 9 3; block 67 11 4 2; arc 71 8 3; block 74 9 5 2; slime 76 9; c 76 5 1
arc 79 8 3; block 82 11 4 2; key 87 7; block 89 10 3 2
block 93 12 17 8; flag 95 12; pit 99 12 3; c 99 9 3; door 107 12` },
{ name: 'Sleepy Cave', w: 74, h: 40, ops: `
open 2 3 40 6; start 5 9; pit 13 9 3; slime 20 9; c 23 8 3; pit 29 9 3; key 30 6
open 38 3 4 20; c 41 13 1; c 41 16 1
open 10 17 32 6; flag 37 23 -1; pit 31 23 3; walk 22 23 28; c 24 20 3; slime 18 23 100
open 10 17 3 18; c 10 27 1; c 10 30 1
open 10 28 60 7; flag 15 35; pit 20 35 3; block 26 33 4 2; key 27 29; pit 32 35 3; pit 38 35 3; c 36 34 1; walk 44 35 52; c 45 33 4; slime 58 35
open 67 10 3 25; block 65 28 2 2; c 69 28 1; c 67 25 1; c 69 22 1; key 67 18
open 48 10 22 5; flag 63 15 -1; pit 57 15 3; c 57 12 3; door 50 15` },
{ name: 'Cloud Peak', w: 60, h: 60, ops: `
open 2 50 50 7; start 5 57; pit 13 57 3; slime 20 57; pit 25 57 3; key 26 54; walk 30 57 38; c 32 55 3
open 49 30 3 27; block 47 49 2 4; flag 43 57; c 51 49 1; c 49 46 1; c 51 43 1; c 49 40 1
open 24 30 28 7; flag 46 37 -1; pit 40 37 3; slime 36 37; pit 30 37 3; key 31 34
open 24 14 3 23; block 27 30 2 3; c 26 28 1; c 24 25 1; c 26 22 1
open 24 13 32 7; flag 28 20; open 31 20 19 3; spikes 31 22 19; block 34 19 3 4; block 40 18 3 5; block 46 19 3 4; arc 37 17 3; arc 43 17 3
open 53 3 3 17; block 51 13 2 2; key 55 11; c 53 13 1
open 26 3 30 6; flag 50 9 -1; slime 44 9; walk 34 9 41; c 36 6 4; door 28 9` }];
if (typeof module !== 'undefined') module.exports = LEVELS;
