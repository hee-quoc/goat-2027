// One command per line, units are 16px tiles, y grows downward. Edit here to change levels.
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const SEASONS = ['spring', 'summer', 'autumn', 'winter'], seasonOf = month => SEASONS[(month - 1) / 3 | 0];
// One level per month, in calendar order.
const LEVELS = [
{ month: 1, name: 'Early Garden', w: 122, h: 24, ops: `
open 2 1 118 15; start 7 16
c 13 15 3; block 22 14 5 2; c 23 13 3
pit 36 16 3; key 37 13; pit 43 16 3; arc 43 14 3
flag 48 16
block 51 15 16 1; block 55 14 12 1; block 59 13 8 1; walk 60 13 66
block 69 1 4 10; block 76 8 3 8; block 76 8 8 2; key 74 8; c 73 13 1; c 75 11 1
flag 78 8
spikes 79 15 21; arc 84 6 3; block 87 9 4 2; c 88 8 2; arc 91 7 3; block 94 8 4 3; key 99 5
block 100 8 20 8; flag 102 8; c 105 7 4; door 114 8` },
{ month: 2, name: 'Lantern Lane', w: 126, h: 24, ops: `
open 2 1 122 15; start 6 16
c 10 15 3; block 16 14 3 2; block 21 12 3 4; c 21 11 3; block 26 14 3 2; pit 31 16 3; walk 36 16 42; key 39 12
flag 45 16; pit 50 16 3; block 53 15 4 1; c 54 14 2; pit 57 16 3; block 60 14 4 2; pit 64 16 3; arc 64 12 3
slime 70 16; c 70 11 1; block 75 11 4 5; key 77 8
flag 82 16; spikes 88 15 18; block 90 12 3 2; arc 93 8 3; block 96 10 3 2; key 100 7; block 102 12 3 2
c 108 15 3; walk 111 16 117; door 121 16` },
{ month: 3, name: 'Rice Terraces', w: 70, h: 45, ops: `
open 2 2 66 40; start 6 42; c 10 41 3; pit 16 42 3; block 22 39 12 3; slime 28 39; c 28 34 1
block 38 36 16 6; walk 40 36 49; key 45 33; block 56 33 12 9; flag 60 33 -1
block 47 30 7 2; c 48 29 3; block 37 27 8 2; slime 40 27; block 27 24 8 2; c 29 23 3; block 15 21 10 2; flag 18 21
block 6 18 7 2; key 8 15; block 27 18 6 2; arc 24 15 3; block 35 15 6 2; c 36 14 3; block 43 13 5 2; block 51 11 5 2; key 49 8; block 58 9 10 2; c 59 8 3; door 64 9` },
{ month: 4, name: 'Windy Well', w: 50, h: 53, ops: `
open 3 44 29 5; start 6 49; c 14 48 3; slime 20 49
open 29 28 3 21; block 27 44 2 1; c 29 42 1; c 31 39 1; c 29 36 1; key 31 33
open 4 28 28 5; flag 26 33 -1; slime 20 33; c 16 31 3; slime 13 33 100; key 13 29
open 4 14 3 19; block 7 28 2 1; c 6 26 1; c 4 23 1; c 6 20 1
open 4 14 40 5; flag 9 19; slime 15 19; c 18 17 3; walk 24 19 32; c 26 16 3; slime 36 19 60
open 41 3 3 16; block 39 14 2 1; c 43 12 1
open 20 3 24 6; flag 38 9 -1; pit 32 9 3; key 33 6; c 27 8 3; door 22 9` },
{ month: 5, name: 'Firefly Hollow', w: 60, h: 50, ops: `
open 26 4 31 6; start 53 10; c 46 9 3; pit 42 10 3; slime 37 10; c 33 8 3
open 24 4 3 22; key 25 14; c 26 18 1
open 24 20 32 6; flag 29 26; walk 33 26 40; pit 43 26 3; arc 43 23 3; slime 49 26 60
open 53 20 3 24; key 55 33; c 53 36 1
open 8 38 48 6; flag 50 44 -1; pit 44 44 3; c 42 43 2; pit 38 44 3; walk 26 44 34; c 28 42 3; slime 21 44
open 8 26 3 18; block 11 38 2 2; c 8 36 1; c 10 33 1; open 8 26 13 6; key 14 28; door 18 32` },
{ month: 6, name: 'Monsoon Cliff', w: 110, h: 30, ops: `
open 2 2 106 20; start 5 22; open 14 22 3 8; arc 14 19 3; walk 19 22 25; c 20 20 3
open 28 22 14 8; block 31 20 3 2; arc 34 16 3; block 37 18 3 2; key 38 14
flag 44 22; pit 49 22 3; c 52 21 2; pit 55 22 3; slime 61 22; block 65 17 4 5; c 65 16 3; key 67 13; flag 68 17
open 69 22 20 8; block 72 15 3 2; slime 73 15; block 78 12 4 2; c 78 11 3; key 83 9; block 85 14 3 2
block 89 16 19 6; flag 91 16; walk 94 16 99; pit 101 16 2; c 97 14 3; door 105 16` },
{ month: 7, name: 'Thorn Woods', w: 112, h: 27, ops: `
open 2 1 108 19; start 6 20; c 10 19 2
pit 15 20 3; pit 21 20 3; key 22 17; open 29 20 3 7; arc 29 18 3; walk 33 20 39; pit 41 20 3
flag 46 20; block 49 1 4 15; block 56 11 3 9; block 56 11 8 2; c 53 16 1; c 55 13 1; key 53 9
flag 58 11
spikes 59 19 34; arc 64 9 3; block 67 11 4 2; arc 71 8 3; block 74 9 5 2; slime 76 9; c 76 5 1
arc 79 8 3; block 82 11 4 2; key 87 7; block 89 10 3 2
block 93 12 17 8; flag 95 12; pit 99 12 3; c 99 9 3; door 107 12` },
{ month: 8, name: 'Harvest Tower', w: 46, h: 60, ops: `
open 2 50 40 7; start 5 57; pit 12 57 3; walk 18 57 26; c 19 55 3; key 30 54
open 39 36 3 21; block 37 50 2 3; c 40 47 1; c 39 43 1
open 4 36 38 6; flag 36 42 -1; slime 30 42; pit 24 42 3; c 24 39 3; walk 12 42 20
open 4 20 3 22; block 7 36 2 2; key 5 31; c 6 28 1
open 4 20 38 6; flag 9 26; pit 14 26 3; block 19 24 3 2; c 19 23 3; pit 22 26 3; slime 28 26 90; c 27 22 3; pit 33 26 3
open 39 6 3 20; block 37 20 2 2; c 41 17 1; c 39 13 1; open 14 6 28 5; flag 36 11 -1; walk 22 11 32; key 27 7; c 20 9 2; door 17 11` },
{ month: 9, name: 'Full Moon Fair', w: 120, h: 26, ops: `
open 2 2 116 18; start 5 20; block 12 18 4 2; block 18 16 4 4; c 18 15 3; block 24 18 4 2
spikes 30 19 22; block 32 17 3 2; slime 33 17; key 36 11; block 38 14 4 2; c 38 13 3; block 45 16 3 2; slime 46 16 100; arc 48 13 3
flag 54 20; block 60 2 4 13; block 67 9 3 11; block 67 9 9 2; c 64 14 1; c 66 11 1; key 65 7; flag 70 9
spikes 76 19 26; block 79 10 3 2; arc 82 6 3; block 85 8 3 2; slime 86 8; block 91 10 3 2; key 94 7; block 97 12 3 2
block 102 14 16 6; walk 105 14 110; c 106 12 3; door 114 14` },
{ month: 10, name: 'Sleepy Cave', w: 74, h: 40, ops: `
open 2 3 40 6; start 5 9; pit 13 9 3; slime 20 9; c 23 8 3; pit 29 9 3; key 30 6
open 38 3 4 20; c 41 13 1; c 41 16 1
open 10 17 32 6; flag 37 23 -1; pit 31 23 3; walk 22 23 28; c 24 20 3; slime 18 23 100
open 10 17 3 18; c 10 27 1; c 10 30 1
open 10 28 60 7; flag 15 35; pit 20 35 3; block 26 33 4 2; key 27 29; pit 32 35 3; pit 38 35 3; c 36 34 1; walk 44 35 52; c 45 33 4; slime 58 35
open 67 10 3 25; block 65 28 2 2; c 69 28 1; c 67 25 1; c 69 22 1; key 67 18
open 48 10 22 5; flag 63 15 -1; pit 57 15 3; c 57 12 3; door 50 15` },
{ month: 11, name: 'Frost Stair', w: 80, h: 46, ops: `
open 2 4 36 6; start 5 10; pit 10 10 3; pit 16 10 3; key 17 6; slime 23 10; c 26 8 3
open 35 4 3 36; c 36 16 1; c 35 22 1; c 37 28 1
open 35 34 42 6; flag 40 40; pit 45 40 3; walk 50 40 57; c 52 38 3; pit 59 40 3; key 60 37; slime 65 40
open 74 18 3 22; block 72 34 2 2; c 75 31 1; c 74 26 1
open 44 18 33 6; flag 70 24 -1; pit 64 24 3; walk 54 24 61; c 56 22 3; slime 50 24 50
open 44 5 3 19; block 47 18 2 2; key 45 14; open 44 5 30 5; flag 49 10; c 52 8 3; pit 56 10 3; walk 61 10 67; door 71 10` },
{ month: 12, name: 'Cloud Peak', w: 60, h: 60, ops: `
open 2 50 50 7; start 5 57; pit 13 57 3; slime 20 57; pit 25 57 3; key 26 54; walk 30 57 38; c 32 55 3
open 49 30 3 27; block 47 49 2 4; flag 43 57; c 51 49 1; c 49 46 1; c 51 43 1; c 49 40 1
open 24 30 28 7; flag 46 37 -1; pit 40 37 3; slime 36 37; pit 30 37 3; key 31 34
open 24 14 3 23; block 27 30 2 3; c 26 28 1; c 24 25 1; c 26 22 1
open 24 13 32 7; flag 28 20; open 31 20 19 3; spikes 31 22 19; block 34 19 3 4; block 40 18 3 5; block 46 19 3 4; arc 37 17 3; arc 43 17 3
open 53 3 3 17; block 51 13 2 2; key 55 11; c 53 13 1
open 26 3 30 6; flag 50 9 -1; slime 44 9; walk 34 9 41; c 36 6 4; door 28 9` }];
if (typeof module !== 'undefined') module.exports = LEVELS;
