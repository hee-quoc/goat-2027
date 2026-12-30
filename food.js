// What a goat would rather have than carrots. Each: [name, sprite]
Object.assign(PAL, { l: '#a8ec72', d: '#1f6457', n: '#d3e35c' });
const FOOD = [
  ['Jackfruit leaf', ['......lgg.', '....llgyGg', '...lggyggG', '..lggyggG.', '..lgyyggG.', '.lggyggG..', '.lgyggG...', '..yGGG....', 'bb........']],
  ['Chinaberry leaf', ['..l..l..l..', '.lgGlgGlgG.', '..gG.gG.gG.', 'bbbbbbbbbbl', '.gG.gG.gGl.', 'lgGlgGlgG..', '.l..l..l...']],
  ['Leucaena', ['.....www...', '....wyWyw..', '.l.l.www.l.', '.g.g.g.g.g.', 'bbbbbbbbbbb', '.g.g.g.g.g.', '.l.l.l.l.l.']],
  ['Banana leaf', ['.......lll.', '.....lglgyl', '....lglgygl', '..lglglyglg', '.lglglyglg.', '.glglyglg..', '.lglyglg...', '..lyglg....', 'nny........']],
  ['Bean vine', ['..gg....gg.', '.g..g..gGgg', '.g...bb.gG.', '..bbb..lnn.', '.gg....gnng', 'gGgg.lnngg.', '.gG..gnng..', '......gg...']],
  ['Young shoots', ['.....l..ll.', '.l...gl.bg.', '.gl..b.b...', '..gb.bbb.l.', 'l..bbb..bg.', 'gl..bbbb...', '.gbbb......', '...bb......', '...Bb......']],
  ['Tree bark', ['.bbbbbb..', 'bTbbTbbB.', 'bbBbTbbB.', 'bTbbbBbBt', 'bTbTbbbBt', 'bbBTbBbB.', 'bTbbbbTB.', '.BBBBBB..']],
  ['Wedelia', ['...y.y...', '.yyyyyyy.', '.yyOOOyy.', 'yyOoOoOyy', '.yyOOOyy.', '.yyyyyyy.', '...ygy...', '.lg.g.gl.', '..gGgGg..']],
  ['Ca gai leo', ['...vv....g.', '..vyyv..gGg', '...vv.b..g.', '.g..bb.bb..', 'gGgb.r...b.', '.g..rrR.rr.', '....rRR.rRR', '.....R...R.']],
  ['Stemona root', ['..lg.gg..', '.lgggggG.', '.lgglggG.', '..gglgG..', '...glG...', '..t.b.t..', '.tT.t.tT.', '.tT.tT.tT', '..T.tT..T', '.....T...']],
  ['Akebia', ['....l....', '.l.lgg.l.', 'lggggGggg', '.ggGbGgG.', '..gGbGg..', '.gg.b.gG.', '....bvv..', '...vvVVv.', '...vVVv..']],
  ['Coralberry', ['...dgd....', '.dggggdd..', 'dggd.dggd.', '.d.bbb.dd.', '..b.b.b...', '.rr.rr.rr.', '.rRwrRwrR.', '..rr.rr...', '..rR.rR...']],
  ['Guinea grass', ['n...n...n.', '.n.nn..n..', '.gn..nn..l', '.lg.g..gl.', '..gg.g.g..', 'l..gggg..l', '.gggGgggg.', '..GgGgG...', '...GGG....']],
  ['Pangola grass', ['n..n..n..', '.n.n.n...', '..nnn....', '...g...l.', 'l..g..lg.', '.gl.glg..', '..ggGg...', '..GgGG...']],
  ['Para grass', ['...l...l..', '..lg..lg..', '..gg.lgg.l', '...gvgg.lg', 'l...gg.lgg', 'lgl.vggg..', '.gggggG...', '...gvG....', '....G.....']],
  ['Bermuda grass', ['..n.....n..', '..n.n.n.n..', 'l.g.g.g.g.l', '.gg.gg.gg.g', '..ggggggGg.', 'bbbgbbbgbbb', '..t...t..t.']],
  ['Salt lick', ['...wwww..', '.wwpppqW.', 'wpppwpqqW', 'wpwpppqqW', 'wppppwqqW', '.wpppqqq.', '..qqqqq..']],
  ['Spring water', ['....w....', '....c....', '...ccc...', '..ccccC..', '..wcccC..', '.cwccccC.', '.cwccccC.', '..ccccC..', '...CCC...']]
].map(([name, rows], i) => ({ name, boost: i < 7 ? 'high' : i < 12 ? 'shield' : i < 16 ? 'fast' : 'air', img: outline(spr(rows), '#fff4dc') })); // cream edge, like a sewn-on patch, keeps greens readable on trees
const MENU = [[12, 7, 13, 0, 14, 15, 17], [7, 3, 12, 10, 13, 0, 16], [14, 13, 4, 2, 7, 17, 9], [4, 2, 10, 1, 3, 14, 16], [8, 3, 15, 9, 1, 4, 17], [17, 3, 14, 10, 16, 2, 8], [5, 0, 11, 6, 8, 12, 17], [12, 6, 13, 11, 5, 15, 16], [11, 0, 7, 14, 17, 8, 5], [9, 11, 8, 6, 10, 15, 16, 17], [6, 9, 15, 5, 16, 10, 1], [3, 2, 5, 7, 13, 4, 16, 17]]; // what grows each month
// Each kind of food gives its own boost
const BOOSTS = {
  fast: { kind: 'Grasses', name: 'Sprint', does: 'run faster', col: '#d3e35c' },
  high: { kind: 'Leaves and bark', name: 'Spring', does: 'jump higher', col: '#7ee07a' },
  shield: { kind: 'Herbs', name: 'Shield', does: 'survive one hit', col: '#ff9db3' },
  air: { kind: 'Salt and water', name: 'Air hop', does: 'jump again in mid-air', col: '#7fe3e8' }
};
