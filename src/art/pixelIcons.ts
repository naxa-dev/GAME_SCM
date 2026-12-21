import type { ElementType, SkillId } from '../types';

export type PxIconName =
  | 'sword'
  | 'heart'
  | 'mana'
  | 'manaEmpty'
  | 'card'
  | 'gold'
  | 'gem'
  | 'helm'
  | 'armor'
  | 'crown'
  | 'skull'
  | 'shield'
  | 'lock'
  | 'scroll'
  | 'move'
  | 'redraw'
  | 'turnEnd'
  | 'star'
  | 'fire'
  | 'water'
  | 'forest'
  | 'light'
  | 'dark'
  | 'neutral'
  | 'taunt'
  | 'thorns'
  | 'chivalry'
  | 'revive'
  | 'ranged'
  | 'flying'
  | 'swift'
  | 'double'
  | 'pierce'
  | 'poison'
  | 'regen'
  | 'lifesteal'
  | 'rally'
  | 'burn'
  | 'frostbite'
  | 'growth'
  | 'artillery'
  | 'flank'
  | 'charge'
  | 'root'
  | 'deathrattle'
  | 'freeze'
  | 'sleep';

/** The original 12px grids, kept for reference. */
export const GRIDS: Record<PxIconName, { pal: Record<string, string>; rows: string[] }> = {
  sword: {
    pal: { W: '#ffffff', S: '#cdd8e8', D: '#6b7a94', G: '#f2c14e', B: '#8c4b1e', O: '#120d1a' },
    rows: [
      '........OO..',
      '.......OWSO.',
      '......OWSDO.',
      '.....OWSDO..',
      '....OWSDO...',
      '..OOOSDO....',
      '.OGGGGO.....',
      '..OOBGO.....',
      '.OOBOO......',
      'OOBO........',
      '.OO.........',
      '............',
    ],
  },
  heart: {
    pal: { H: '#ff9aa8', R: '#eb3b52', D: '#99182c', O: '#120d1a' },
    rows: [
      '............',
      '..OOO..OOO..',
      '.OHHROORRO..',
      'OHRRRROORRO.',
      'OHRRRRRRRRO.',
      'ORRRRRRRRDO.',
      '.ORRRRRRDO..',
      '..ORRRRDO...',
      '...ORRDO....',
      '....ODO.....',
      '.....O......',
      '............',
    ],
  },
  mana: {
    pal: { W: '#e6fbff', C: '#4cd3ff', B: '#1978c8', O: '#0d1528' },
    rows: [
      '.....OO.....',
      '....OWCO....',
      '...OWCCBO...',
      '..OWCCCBOO..',
      '.OWCCCCBBBO.',
      '.OCCCCCCBBO.',
      '..OCCCCBBO..',
      '...OCCBBO...',
      '....OBBO....',
      '.....OO.....',
      '............',
      '............',
    ],
  },
  manaEmpty: {
    pal: { M: '#3a3452', D: '#1c182c', O: '#0c0914' },
    rows: [
      '.....OO.....',
      '....OMMO....',
      '...OMDDMO...',
      '..OMDDDDMO..',
      '.OMDDDDDDMO.',
      '.OMDDDDDDMO.',
      '..OMDDDDMO..',
      '...OMDDMO...',
      '....OMMO....',
      '.....OO.....',
      '............',
      '............',
    ],
  },
  card: {
    pal: { W: '#fff2be', G: '#e0a938', P: '#4d3a78', D: '#241a3d', O: '#100b1a' },
    rows: [
      '..OOOOOOOO..',
      '.OGGGGGGGGO.',
      '.OGWWPPPPGO.',
      '.OGWWPPPPGO.',
      '.OGPPPPPPGO.',
      '.OGPPWWPPGO.',
      '.OGPPWWPPGO.',
      '.OGPDDDDPGO.',
      '.OGDDDDDDGO.',
      '.OGGGGGGGGO.',
      '..OOOOOOOO..',
      '............',
    ],
  },
  gold: {
    pal: { W: '#fff8cc', Y: '#ffd54f', D: '#b87614', O: '#1c1106' },
    rows: [
      '...OOOOOO...',
      '..OYYYYYYO..',
      '.OYWWYYYYDO.',
      '.OYWYYWYYDO.',
      '.OYWYYWYYDO.',
      '.OYWYYWYYDO.',
      '.OYWYYWYYDO.',
      '.OYYYYYDDDO.',
      '..ODDDDDDO..',
      '...OOOOOO...',
      '............',
      '............',
    ],
  },
  gem: {
    pal: { W: '#f2fdff', C: '#62e2ff', P: '#c084ff', B: '#3680e0', O: '#100b1a' },
    rows: [
      '...OOOOOO...',
      '..OWWCCPPBO.',
      '.OWWWCCPPBBO',
      '.OCCWCCPPBBO',
      '..OCCCCPPBO.',
      '...OCCCPBO..',
      '....OCCBO...',
      '.....OBO....',
      '......O.....',
      '............',
      '............',
      '............',
    ],
  },
  helm: {
    pal: { W: '#fffbe0', G: '#f2c452', S: '#c2cee4', D: '#687492', O: '#100c18' },
    rows: [
      '...OOOOOO...',
      '..OGWGGGGDO.',
      '.OSSSSSSSSSO',
      '.OSWWSSSDDSO',
      '.OSSOOOOODSO',
      '.OSSO..OODSO',
      '.OSSO..OODSO',
      '..OOO...OOO.',
      '............',
      '............',
      '............',
      '............',
    ],
  },
  armor: {
    pal: { W: '#fffbe4', G: '#f0c04e', S: '#b0bedc', D: '#5c6686', O: '#100c18' },
    rows: [
      '.OOO....OOO.',
      'OGWGOOOOGGDO',
      'OGGGSSWWGGDO',
      '.OOSSWGGSSOO',
      '...OSGGGSO..',
      '...OSSGSSOO.',
      '....OSDDSO..',
      '....OOOOOO..',
      '............',
      '............',
      '............',
      '............',
    ],
  },
  crown: {
    pal: { W: '#fff8cc', G: '#ffd24c', D: '#b37412', R: '#e84359', O: '#140c1a' },
    rows: [
      '............',
      '.O...OO...O.',
      'OGO.OGGO.OGO',
      'OGGOOGGOOGGO',
      'OGGWGGGGWGGO',
      'OGGRGGGGRGGO',
      'ODGGGGGGGGDO',
      '.ODDDDDDDDO.',
      '.OOOOOOOOOO.',
      '............',
      '............',
      '............',
    ],
  },
  skull: {
    pal: { W: '#f0ecff', S: '#aba3c2', E: '#e63956', O: '#100a18' },
    rows: [
      '...OOOOOO...',
      '..OWWWWWWO..',
      '.OWWWWWWWWO.',
      '.OWEEWWEEWO.',
      '.OWEEWWEEWO.',
      '.OWWWOOWWWO.',
      '..OWWWWWWO..',
      '..OSOSOSOS..',
      '...OOOOOO...',
      '............',
      '............',
      '............',
    ],
  },
  shield: {
    pal: { W: '#e0f8ff', C: '#63d8ff', B: '#2072b8', O: '#100c1c' },
    rows: [
      '..OOOOOOOO..',
      '.OCCCCCCCCO.',
      '.OCWWCCCCBO.',
      '.OCWWCCCCBO.',
      '.OCCCCCCCBO.',
      '.OCCCCCCBBO.',
      '..OCCCCBBO..',
      '...OCCBBO...',
      '....OBBO....',
      '.....OO.....',
      '............',
      '............',
    ],
  },
  lock: {
    pal: { H: '#f2b8ff', P: '#a64dff', D: '#4d1980', O: '#11081c' },
    rows: [
      '....OOOO....',
      '...OHHHHO...',
      '...OH..HO...',
      '..OOOOOOOO..',
      '.OPPPPPPPPO.',
      '.OPPHHHPPDO.',
      '.OPPPOPPPDO.',
      '.OPPPOPPPDO.',
      '.OPDDDDDDDO.',
      '..OOOOOOOO..',
      '............',
      '............',
    ],
  },
  scroll: {
    pal: { W: '#fff2cf', P: '#d4b274', D: '#825e2e', O: '#140e0a' },
    rows: [
      '..OOOOOOO...',
      '.OWWWWWWWOO.',
      '.OWPPPPPOWO.',
      '..OWWWWWOO..',
      '..OWDDDWWO..',
      '..OWWWWWWO..',
      '..OWDDDWWO..',
      '.OOWWWWWWO..',
      'OWOPPPPPPO..',
      '.OOOOOOOO...',
      '............',
      '............',
    ],
  },
  move: {
    pal: { W: '#d9f6ff', C: '#4cc9ff', O: '#0c1829' },
    rows: [
      '.....OO.....',
      '....OWWO....',
      '...OWCCWO...',
      '..O..CC..O..',
      '.OWO.CC.OWO.',
      'OWCCCCCCCCWO',
      '.OWO.CC.OWO.',
      '..O..CC..O..',
      '...OWCCWO...',
      '....OWWO....',
      '.....OO.....',
      '............',
    ],
  },
  redraw: {
    pal: { W: '#e8ffcf', G: '#6be67f', D: '#228741', O: '#0d1a12' },
    rows: [
      '...OOOOOO...',
      '..OGGGGGGO..',
      '.OGWO..OGGO.',
      '.OGOO..OGGWO',
      '.OO......OOO',
      'OOO......OO.',
      'OWGGO..OOGO.',
      '.OGGO..OWGO.',
      '..ODDDDDDO..',
      '...OOOOOO...',
      '............',
      '............',
    ],
  },
  turnEnd: {
    pal: { W: '#d9ffb3', G: '#59f24e', D: '#1d9129', O: '#0a1c0d' },
    rows: [
      '...OOOOOO...',
      '..OGWWWWGO..',
      '.OGGO..OGGO.',
      'OGGO....OGWO',
      'OGOO....OGGO',
      'OGGO....OOGO',
      'OWGO....OGGO',
      '.OGGO..OGGO.',
      '..ODGGGGDO..',
      '...OOOOOO...',
      '............',
      '............',
    ],
  },
  star: {
    pal: { W: '#ffffff', Y: '#ffd95e', D: '#c48118', O: '#1a1106' },
    rows: [
      '.....OO.....',
      '....OYYO....',
      '....OWYO....',
      '.OOOWYYWOOO.',
      'OYYWWYYWWYYO',
      '.OYYYYYYYYO.',
      '..OYYDDYYO..',
      '..OYDOODYO..',
      '.OYDO..ODYO.',
      '.OOO....OOO.',
      '............',
      '............',
    ],
  },
  fire: {
    pal: { W: '#fff59e', Y: '#ffaa33', R: '#e63926', O: '#1c080a' },
    rows: [
      '......OO....',
      '.....ORRO...',
      '....ORYRO...',
      '...ORRYRRO..',
      '..ORRYWYRO..',
      '.ORRYWWYRO..',
      '.ORRYWWYRRO.',
      '.ORRRYYRRRO.',
      '..ORRRRRRO..',
      '...OOOOOO...',
      '............',
      '............',
    ],
  },
  water: {
    pal: { W: '#e8fbff', C: '#4cc9ff', B: '#1d6ec2', O: '#0a1628' },
    rows: [
      '.....OO.....',
      '....OCCO....',
      '...OWCCBO...',
      '..OWCCCBOO..',
      '.OWCCCCBBBO.',
      '.OWCCCCCBBO.',
      '.OCCCCCCBBO.',
      '.OCCCCBBBBO.',
      '..OBBBBBBO..',
      '...OOOOOO...',
      '............',
      '............',
    ],
  },
  forest: {
    pal: { H: '#d8ff99', G: '#5bd464', D: '#1d7532', O: '#0b1c10' },
    rows: [
      '......OOOO..',
      '....OOGGGGO.',
      '...OGHHGGGO.',
      '..OGHGGGGDO.',
      '.OGGGGDGGDO.',
      '.OGGGDGGGDO.',
      '.OGGDGGGDO..',
      '..OGDDDDO...',
      '..ODDOOO....',
      '.ODO........',
      '..O.........',
      '............',
    ],
  },
  light: {
    pal: { W: '#ffffff', Y: '#ffe375', D: '#c48b1d', O: '#1c1508' },
    rows: [
      '.....OO.....',
      '....OYYO....',
      '....OWYO....',
      '..OOOWYOOO..',
      '.OYYWWWWYYO.',
      'OYYWWWWWWYYO',
      '.OYYWWWWYYO.',
      '..OOODYOOO..',
      '....ODYO....',
      '....ODDO....',
      '.....OO.....',
      '............',
    ],
  },
  dark: {
    pal: { H: '#f0ccff', P: '#a654ff', D: '#4a1880', O: '#12081c' },
    rows: [
      '....OOOOO...',
      '..OOHPPPPO..',
      '.OHPPPOOO...',
      '.OPPPO......',
      '.OPPPO......',
      '.OPPPDO.....',
      '.OPPDDDOOO..',
      '..OPDDDDDPO.',
      '...OOOOOOO..',
      '............',
      '............',
      '............',
    ],
  },
  neutral: {
    pal: { W: '#ffffff', S: '#c2bcd6', D: '#655f7d', O: '#12101a' },
    rows: [
      '.....OO.....',
      '....OWSO....',
      '...OWSSDO...',
      '..OWSSSDOO..',
      '.OWSSSSDDDO.',
      '.OSSSSSSDDO.',
      '..OSSSSDDDO.',
      '...OSSDDDO..',
      '....ODDDO...',
      '.....OOO....',
      '............',
      '............',
    ],
  },
  taunt: {
    pal: { W: '#fff2be', G: '#d99e36', D: '#6e4512', O: '#160e08' },
    rows: [
      '.OOOOOOOOOO.',
      'OGGGGGGGGGGO',
      'OGWWGGGGGGDO',
      'OGWWGGWWGGDO',
      'OGGGGGWWGGDO',
      '.OGGGGGGGDO.',
      '..OGGGGGDO..',
      '...OGGGDO...',
      '....OGDO....',
      '.....OO.....',
      '............',
      '............',
    ],
  },
  thorns: {
    pal: { H: '#c2ff85', G: '#49b856', D: '#1f5e28', O: '#0d1a0f' },
    rows: [
      '..O......O..',
      '.OHO....OHO.',
      '..OGO..OGO..',
      '.OOGG..GGOO.',
      'OHGGGGGGGGHO',
      '.OOGDDDDGOO.',
      '..OGD..DGO..',
      '.OHO....OHO.',
      '..O......O..',
      '............',
      '............',
      '............',
    ],
  },
  chivalry: {
    pal: { W: '#ffffff', G: '#ffd257', B: '#4ca6ff', O: '#101424' },
    rows: [
      '.....OO.....',
      '....OGGO....',
      '...OGWWGO...',
      '.OOGGWWGGOO.',
      'OGGBBWWBBGGO',
      '.OOGBWWBGOO.',
      '...OGWWGO...',
      '...OGBBGO...',
      '....OGGO....',
      '.....OO.....',
      '............',
      '............',
    ],
  },
  revive: {
    pal: { W: '#ffffff', G: '#8cffb3', Y: '#ffe878', O: '#121c16' },
    rows: [
      '....OOOO....',
      '...OWYYWO...',
      '..OWYGGYWO..',
      '.OOGWWWWGOO.',
      '.OGWWGGWWGO.',
      '..OOGWWGOO..',
      '...OGGGGO...',
      '....OGGO....',
      '.....OO.....',
      '............',
      '............',
      '............',
    ],
  },
  ranged: {
    pal: { W: '#ffffff', C: '#75e0ff', B: '#a87442', O: '#16110c' },
    rows: [
      '....OO...OO.',
      '...OBO..OWCO',
      '..OBO..OWCO.',
      '.OBO..OWCO..',
      '.OBO.OWCO...',
      '.OBOOWCO....',
      '.OBO.OO.....',
      '..OBO.......',
      '...OBO......',
      '....OO......',
      '............',
      '............',
    ],
  },
  flying: {
    pal: { W: '#ffffff', S: '#cce6ff', B: '#6699cc', O: '#101624' },
    rows: [
      '.OOO....OOO.',
      'OWWWOOOOOWWO',
      'OWWWWWWWWWWO',
      '.OWSSWWSSWO.',
      '..OSSSSSSO..',
      '...OBBBBO...',
      '....OOOO....',
      '............',
      '............',
      '............',
      '............',
      '............',
    ],
  },
  swift: {
    pal: { W: '#ffffff', Y: '#ffe159', O: '#1c1406' },
    rows: [
      '.....OOOOO..',
      '....OWWWYO..',
      '...OWWYYO...',
      '..OWWYYOOOO.',
      '.OWYYYYWWYO.',
      '..OOOOYYWO..',
      '.....OYYO...',
      '....OYYO....',
      '...OYYO.....',
      '....OO......',
      '............',
      '............',
    ],
  },
  double: {
    pal: { W: '#ffffff', R: '#ff7066', Y: '#ffd559', O: '#1c0c0e' },
    rows: [
      '.OO......OO.',
      'OWRO....ORWO',
      '.OWRO..ORWO.',
      '..OWROORWO..',
      '...OYYYYO...',
      '..ORWOOWRO..',
      '.ORWO..OWRO.',
      '.OOO....OOO.',
      '............',
      '............',
      '............',
      '............',
    ],
  },
  pierce: {
    pal: { W: '#ffffff', O: '#1c0b0b', R: '#ff5c4d', Y: '#ffd966' },
    rows: [
      '.......OOO..',
      '......OWWRO.',
      '.....OWWRRO.',
      '....OWWRRO..',
      '...OYYRRO...',
      '..OYYRRO....',
      '.OYYRRO.....',
      'OYYRRO......',
      '.OOOO.......',
      '............',
      '............',
      '............',
    ],
  },
  poison: {
    pal: { H: '#e899ff', P: '#9c3be0', G: '#6ef27a', O: '#160921' },
    rows: [
      '.....OO.....',
      '....OHPO....',
      '...OHPPPO...',
      '..OHPPGPPO..',
      '.OHPPGGPPPO.',
      '.OPPPGGPPPO.',
      '.OPPPPPPPPO.',
      '..OPPPPPPO..',
      '...OOOOOO...',
      '............',
      '............',
      '............',
    ],
  },
  regen: {
    pal: { W: '#ffffff', G: '#5ce67e', D: '#1d823b', O: '#0c1c12' },
    rows: [
      '....OOOO....',
      '....OGGO....',
      '....OWGO....',
      '.OOOGWGOOO..',
      'OGGGWWWGGGO.',
      'OGDDWWWDDGO.',
      '.OOODWDOOO..',
      '....ODDO....',
      '....OOOO....',
      '............',
      '............',
      '............',
    ],
  },
  lifesteal: {
    pal: { H: '#ff99b8', R: '#d9214e', D: '#6e0d2a', O: '#1a060e' },
    rows: [
      '.....OO.....',
      '....OHRO....',
      '...OHRRDO...',
      '..OHRRRDOO..',
      '.OHRRRRDDDO.',
      '.ORRRRRRDDO.',
      '.ORRRRRDDDO.',
      '..ORRRDDDO..',
      '...OOOOOO...',
      '............',
      '............',
      '............',
    ],
  },
  rally: {
    pal: { W: '#fff4c2', G: '#f2b844', R: '#d93b4b', O: '#1c0e10' },
    rows: [
      '..OO........',
      '.OGGOOOOOO..',
      '.OGWRRRRRRO.',
      '.OGWRRWWRRO.',
      '.OGWRRRRRRO.',
      '.OGGOOOOOO..',
      '.OGGO.......',
      '.OGGO.......',
      '.OGGO.......',
      '..OO........',
      '............',
      '............',
    ],
  },
  burn: {
    pal: { W: '#fff6c2', Y: '#ffb732', R: '#eb4823', D: '#8c1a11', O: '#170807' },
    rows: [
      '.....OO.....',
      '....ORYO....',
      '...ORYWRO...',
      '..ORYWYYRO..',
      '.OORYWWYROO.',
      '.ORYWWWWYRO.',
      '.ORRYYYYRDO.',
      '.ODRRRRRRDO.',
      '..ODDRRDDO..',
      '...OOOOOO...',
      '............',
      '............',
    ],
  },
  frostbite: {
    pal: { W: '#ffffff', C: '#8af0ff', B: '#2a92de', D: '#154785', O: '#081326' },
    rows: [
      '....OOOO....',
      '...OWCCWO...',
      '..OWCCCCBO..',
      '.OWCCWWCCBO.',
      '.OCCWWWWBBO.',
      '..OBCWWCBO..',
      '..OOBCCBOO..',
      '...OB..BO...',
      '...OO..OO...',
      '............',
      '............',
      '............',
    ],
  },
  growth: {
    pal: { W: '#f0ffd6', L: '#8cf065', G: '#3ab54a', D: '#1b662c', O: '#0a1c10' },
    rows: [
      '.....OO.....',
      '....OWLO....',
      '...OWLLGO...',
      '.OOOWLLGOOO.',
      'OLLGWWWGLLGO',
      'OGGGWGWGGGDO',
      '.OO..GG..OO.',
      '....OGGO....',
      '...OGDDGO...',
      '...OOOOOO...',
      '............',
      '............',
    ],
  },
  freeze: {
    pal: { W: '#ffffff', C: '#7ae8ff', B: '#2998d9', O: '#0a1c2e' },
    rows: [
      '.....OO.....',
      '..O..WW..O..',
      '.OCO.CC.OCO.',
      '..OCCWWCCO..',
      'OOWWCCCCWWOO',
      '..OCCWWCCO..',
      '.OCO.CC.OCO.',
      '..O..BB..O..',
      '.....OO.....',
      '............',
      '............',
      '............',
    ],
  },
  sleep: {
    pal: { W: '#e0ecff', B: '#7aa8ff', O: '#10182b' },
    rows: [
      '.....OOOOOO.',
      '.....OWWWBO.',
      '.......OBO..',
      '......OBO...',
      '.OOOOOWWWBO.',
      '.OWWBBOOOOO.',
      '...OBO......',
      '..OBO.......',
      '.OWWWBO.....',
      '.OOOOOO.....',
      '............',
      '............',
    ],
  },
  artillery: {
    pal: { W: '#fff2be', G: '#e8b64c', S: '#7c849e', D: '#383d52', F: '#ff6a3d', O: '#100d18' },
    rows: [
      '.......OOO..',
      '......OFFWO.',
      '....OOOSSFO.',
      '...OGGSSDDO.',
      '..OGGSSDDO..',
      '.OOGSSDDO...',
      '.ODDDDDO....',
      '..OGOGGO....',
      '.OGOOOGO....',
      '..OO..OO....',
      '............',
      '............',
    ],
  },
  flank: {
    pal: { W: '#ffffff', C: '#7ce8ff', Y: '#ffd562', O: '#101424' },
    rows: [
      '......OOOO..',
      '.....OYYWWO.',
      '......OOYWO.',
      '.....OCWYWO.',
      '....OCWOO...',
      '...OCWO.....',
      '..OCWO......',
      '..OCWOOOO...',
      '..OCCCCCCOO.',
      '...OOOOOOOO.',
      '............',
      '............',
    ],
  },
  charge: {
    pal: { W: '#ffffff', Y: '#ffd966', R: '#ff6438', O: '#180b0a' },
    rows: [
      '............',
      '..OOOO......',
      '.OYYWWO.OOO.',
      '..OOYYWOWWRO',
      '.OOOOYYWWRRO',
      'OYYYYWWWWWRRO',
      '.OOOOYYWWRRO',
      '..OOYYWOWWRO',
      '.OYYWWO.OOO.',
      '..OOOO......',
      '............',
      '............',
    ],
  },
  root: {
    pal: { H: '#c8ff8c', G: '#56c85e', D: '#236630', O: '#0b180e' },
    rows: [
      '..OO....OO..',
      '.OHGO..OGHO.',
      '..OGGOOGGO..',
      '.OOGGGGGGOO.',
      'OHGGDOODGGHO',
      '.OOGGGGGGOO.',
      '..OGGOOGGO..',
      '.OGDO..ODGO.',
      '.ODO....ODO.',
      '..O......O..',
      '............',
      '............',
    ],
  },
  deathrattle: {
    pal: { W: '#f2f0ff', C: '#43cbb8', S: '#9c96b8', O: '#100c1a' },
    rows: [
      '....OOOO....',
      '...OCCCCO...',
      '..OCWWWWCO..',
      '.OCWWCCWWCO.',
      '.OCCCCCCCCO.',
      '..OWWWWWWO..',
      '..OWOOWOOW..',
      '...OSSSSO...',
      '....OOOO....',
      '............',
      '............',
      '............',
    ],
  },
};

const INLINE_GRID_ICONS = new Set<PxIconName>(['artillery', 'flank', 'charge', 'root', 'deathrattle']);
const INLINE_SVG_CACHE = new Map<PxIconName, string>();

function gridToSvgDataUri(name: PxIconName): string {
  let uri = INLINE_SVG_CACHE.get(name);
  if (uri) return uri;
  const g = GRIDS[name];
  const rects: string[] = [];
  g.rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.' || !g.pal[ch]) continue;
      rects.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="${g.pal[ch]}"/>`);
    }
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" shape-rendering="crispEdges">${rects.join('')}</svg>`;
  uri = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  INLINE_SVG_CACHE.set(name, uri);
  return uri;
}


/**
 * Shaded 20px icons drawn with the same pipeline as the figures (public/assets/icons).
 * Shown a little larger than the old 12px grids; at 20px they keep their exact pixels.
 */
export function pxIcon(name: PxIconName, size = 14, extraCls = ''): string {
  // A moon reads as the dark element; sleep is spelled out
  if (name === 'sleep') return `<span class="px-zz ${extraCls}">Zz</span>`;
  const px = size >= 16 ? Math.round(size * 1.25) : Math.min(20, size + 5);
  if (INLINE_GRID_ICONS.has(name)) {
    return `<img class="px-icon ${extraCls}" src="${gridToSvgDataUri(name)}" width="${px}" height="${px}" alt="" draggable="false" style="image-rendering:pixelated;vertical-align:middle" />`;
  }
  const crisp = px === 20 || px === 40 ? 'pixelated' : 'auto';
  return `<img class="px-icon ${extraCls}" src="./assets/icons/${name}.png" width="${px}" height="${px}" alt="" draggable="false" style="image-rendering:${crisp};vertical-align:middle" />`;
}

export function pxElementIcon(el: ElementType, size = 14): string {
  return pxIcon(el, size);
}

export function pxSkillIcon(sk: SkillId, size = 12): string {
  return pxIcon(sk, size);
}
