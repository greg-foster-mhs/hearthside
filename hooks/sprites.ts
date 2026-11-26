// Sprites taken from the sprite sheets Greg supplied: each frame cut from
// its cell, the background removed, brought back to its pixel grid and
// reduced to a small palette. One character per pixel; '.' is empty.
// The husky frames are drawn in a gray-and-white coat and recolored per coat.

export type Art = { rows: string[]; pal: string[] }

const KEYS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

function hex(c: string): [number, number, number] {
  const n = parseInt(c.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export function mix(a: string, b: string, t: number): string {
  const x = hex(a)
  const y = hex(b)
  const k = Math.max(0, Math.min(1, t))
  return '#' + x.map((v, i) => Math.round(v + (y[i]! - v) * k).toString(16).padStart(2, '0')).join('')
}

// One path per color; mirror flips the frame left to right.
export function render(art: Art, pal: string[] = art.pal, mirror = false): string {
  const w = Math.max(...art.rows.map(r => r.length))
  const paths: Record<string, string> = {}
  art.rows.forEach((raw, y) => {
    let row = raw.padEnd(w, '.')
    if (mirror) row = row.split('').reverse().join('')
    let x = 0
    while (x < w) {
      const c = row[x]!
      const color = c === '.' ? undefined : pal[KEYS.indexOf(c)]
      if (color === undefined) {
        x++
        continue
      }
      let end = x + 1
      while (end < w && row[end] === c) end++
      paths[color] = (paths[color] ?? '') + `M${x} ${y}h${end - x}v1h${x - end}z`
      x = end
    }
  })
  return Object.entries(paths)
    .map(([c, d]) => `<path fill="${c}" d="${d}"/>`)
    .join('')
}

export type CoatRamp = {
  topDark: string
  topLight: string
  whiteDark: string
  whiteLight: string
  copper?: [string, string]
}

// Recolor the gray-and-white frames by brightness: outline stays, the gray
// top coat and the white each map onto the coat's own ramp; blue eyes stay.
export function recolor(pal: string[], coat: CoatRamp | null): string[] {
  if (coat === null) return pal
  return pal.map(c => {
    const [r, g, b] = hex(c)
    if (Math.max(r, g, b) - Math.min(r, g, b) > 40) return c
    const L = 0.3 * r + 0.59 * g + 0.11 * b
    if (L <= 48) return c
    if (coat.copper && L >= 140 && L < 182) return mix(coat.copper[0], coat.copper[1], (L - 140) / 42)
    if (L < 170) return mix(coat.topDark, coat.topLight, (L - 48) / 122)
    return mix(coat.whiteDark, coat.whiteLight, (L - 170) / 70)
  })
}

export const MAN: Art = {
  pal: ["#ebcaa7", "#e1bb9a", "#c1a388", "#a98c73", "#987961", "#8d6a51", "#786a56", "#7c5944", "#6c5b4b", "#704d3a", "#605548", "#5c4c3d", "#584839", "#61412f", "#544030", "#55392a", "#493e30", "#47392b", "#453426", "#472e1f", "#392c1f", "#402517", "#302219", "#2a1a12"],
  rows: [
    '...............osttsud............',
    '.............kpjhhipptro..........',
    '............njhjnnjjjhhjo.........',
    '...........djjnnntpjjhhhjt........',
    '..........dljfhhhjjhnffhhjk.......',
    '..........rhfcfnnpfdejeffjni......',
    '........irhhdfvpnppecehcfjnx......',
    '........gnjfdttvvttjddnefpng......',
    '.........gndfvfeecctjfjnfhpte.....',
    '.........lpfftbbbbbdtnfjphnls.....',
    '........etjfnnbaabbcpphfpnnjrg....',
    '........lonjtxvbacvtvptphspuu.....',
    '........igvoxetaaaepcptvpvww......',
    '..........upuctaaaamaethfvvu......',
    '..........rssbcaaaadadndtvtwl.....',
    '..........kstbaaaaaaaevvtsuig.....',
    '...........gphbababbcptooso.......',
    '............lpjbbbbdpppmoqq.......',
    '............kstjjjnpicsstx........',
    '...........rrmvcheeeoqmgkmm.......',
    '...........mlmondfcnrsiigime......',
    '...........ulimseedvmoggggqi......',
    '..........svruileagpskgggimu......',
    '..........qdjtkolctlorutprqs......',
    '.........kecfwplifomlrrobbcq......',
    '.......grqgcgusnvpolmrmvcbcu......',
    '......smikmuurjefvpurmmtccdci.....',
    '......umkkklsuojltmluurwecedsg....',
    '.xq..oprmklqquqiilopouxxudeiui....',
    'usogisfiwqmqquxwwwspsrxxwqttqx....',
    'wrpstsjlqxsrswqmrulgiquwmwlilug...',
    'wstijjvswwuxuwukiisggimuaxstvssi..',
    'muvpplpuxllsvgiukklmgilubmwxvnnjg.',
    'gxvpppwwxojnvhgmlqqugggkrgvcfhcbi.',
    '.wuuswkxwspjvmhsuuswwiiglxeqpmmll.',
    '..xxwg..urstuonxxwmxuwwus.........',
    '........wsuuwwwms.................',
    '........dxxxq.....................',
  ],
}

export const WOMAN: Art = {
  pal: ["#f5e0b2", "#eacfa5", "#e0c29b", "#d2b289", "#bfab8d", "#b19b7f", "#ac8e6c", "#9c8972", "#9b7d58", "#8a7760", "#857056", "#806749", "#6f6151", "#6e563e", "#6a4e34", "#5e4f40", "#5c4533", "#583f2e", "#4f4033", "#4d3826", "#473224", "#3d2e22", "#382619", "#2a1a0f"],
  rows: [
    '.................hemef............',
    '..............ff.beigglk..........',
    '.............flbdgidddcekk........',
    '............ffdgillgdabcdn........',
    '...........eecbafcccbdbadgo.......',
    '...........hbabfddcbabebagio......',
    '..........fgbafliiicaacfbciq......',
    '..........eeaclooooiaaaiddir......',
    '..........kdaiicdccifabdiilln.....',
    '.........elcakfccccelbabcgigph....',
    '.........hicctncccfholcbccdlq.....',
    '.........jhdnwxiccwxqooliglth.....',
    '..........jikqqgcbcphholiorlq.....',
    '.........aajgmhdbbbkefnfgogoij....',
    '.........a.hfkbbbbbcbficlofofhk...',
    '...........lgqcbbbbbbgegtnddlfp...',
    '..........jhgrlcdcbcgobotoidilp...',
    '...........lkkrwgffiugenwxogdr....',
    '...........ehotirooinfktttwrcn....',
    '............wrtkjfieuwtnmnrwgfp...',
    '...........esspwrgniuqqmjknwmuh...',
    '...........kwtpnnfhkwsmjkjmptf....',
    '...........vkxqpwcktrtnpqtvrh.....',
    '..........mfcxssrnntqswxlhfqe.....',
    '.........smaevuvqnqrqqsuhecjf.....',
    '.......mpppmjwtjnvrusssukdefh.....',
    '......ksmppsturqhutpvusrqedhjs....',
    '......swsmmppvumpptppwxuwffhpu....',
    '.wvs.pqmsspsssvwsusvvswxxvptuuf...',
    'xvmvswmmpvvpsvwwwxwmpqxwxxsqnu....',
    'xvurpptuqxxwwwwpmpskkmswmpwpsww...',
    'mwwrpnqwxwsswupsmmmpjjpxfhuxwruuh.',
    'hvwurqtwxuqpxnmpsmpspjjmubvvnqhejp',
    '.wuwstwxxtsprwmmvusvwmkmjvmpjwpkmp',
    '..xvvvjfswtrquppwwxxxvpmpp.ms.eehe',
    '...xx...svtwuwtwxvkf.wxwx.........',
    '........jvvwxvxp..................',
  ],
}

export const DOG_SIT: Art = {
  pal: ["#e3e3e2", "#dbdbdc", "#cbcbcc", "#b8b7b9", "#a6a6a7", "#949496", "#7a7a7c", "#66676b", "#5c5d64", "#55585f", "#4f5155", "#47494d", "#3e4044", "#35373a", "#2d2f33", "#222326", "#5ec4ff"],
  rows: [
    '.......k..............................',
    '......nnk......np.....................',
    '.....mkmm.....onkg....................',
    '.....ofjmp...onhfl....................',
    '.....pimnokkppjcgk....................',
    '....mmimlmlkmmechl....................',
    '...mnfhecbhjikgdil....................',
    '.nnnlcebagcgihkfil....................',
    'llmokbacjqeehhilni....................',
    'mfhcaabafgcchhimnh....................',
    'lfjcbabaaaaadhjlmp....................',
    'lgljecaaaaaabfjloo....................',
    '.pdejiebaaaabbgmpl....................',
    '.gjdcegdcbbbbbckppm...................',
    '..jmfdeedcabccioop....................',
    '...gmfeeedccdhnopo....................',
    '....kfedddddhlnnoog...................',
    '...hkfdddccfkklnopp...................',
    '...phedddccdegjmoop...................',
    '...meddcbbbbcjknmknn..................',
    '..fnddbbbbbbgknmjjlop.................',
    '...nebbbbbafjlkjiikmoj................',
    '...mkcbbbbahgdhiihkmook......giig.....',
    '...jldbbbbbdcagiiilljnpj....fjbbeh....',
    '...khedaaaaaaagiijlkklno......ebacgf..',
    '...hkeebaaaaachjijkjkjlnm.....ogaabj..',
    '....ofedaaccbfiijjjjjjjmnm....nlbbbk..',
    '....oegfdacebfhijkkkmmlkno....nmfdbdne',
    '....gkhgfedgcdhhknjmmkkjmnp...omifecne',
    '.....pgkgffjcaggkommfiiiknng..onkiecne',
    '.....pfgnhflcacflpmehjiiimol..pokidcoe',
    '.....offjnkodabempheiiiiikon.moljhdfoe',
    '.....ofegpppdbbfiigeiiiiikoonoljifcl..',
    '.....ofegphpdbbehggdiiiijlopnljjgcfm..',
    '.....pfegpepdbbfhglcfiiikmopjjigdhn...',
    '.....pedihdocabljfnmegkkmmnphgefnj....',
    '....kgccigfhbacnmihggeehjmmloppnf.....',
    '...lfecdlkhdbadnogebbdddfmk...........',
    '...pgdekophdcakionifehnnnl............',
    '...gmlkh..khggl..kppppp...............',
  ],
}

export const DOG_LIE: Art = {
  pal: ["#e3e5e4", "#d8d9da", "#c5c5c8", "#afafb2", "#98999d", "#808084", "#6b6c70", "#5c5f66", "#575961", "#535760", "#4f5158", "#484a51", "#404147", "#36383b", "#2f2f33", "#202124", "#5ec4ff"],
  rows: [
    '......fol.......ol............................',
    '......nhin.....mhfi...........................',
    '......oekmk...fkdfo...........................',
    '......ocgjofffogdfml..........................',
    '......ochlnoopofbeio..........................',
    '......ogmmnkjjkmdeho..........................',
    '......oommffkkjjgemo..........................',
    '......oekfdkeikjhlmog.........................',
    '.....pladccdbdhiijllo.........................',
    '.....pgdebcbccfjiimmo.........................',
    '.....ppjbaagonefihkkog........................',
    '.....pnebadnqfabdhklmof.......................',
    '....ppdaaaabbaaaadfjmpg.......................',
    '...mpgcaaaaaaaaaaadllopn......................',
    '...mpoodaaaaaaaabbhlmooopoompppppgg...........',
    '....ommaaaabcbbbbflkmmmmnnmoijkkkmoo..........',
    '....ffbbbcehfcccekklmkkmnmkmljjjjklll.........',
    '.....gglkkkhdddfkfklmjilmlhikjjilllkmni.......',
    '.......fohfdddcdddikihijnjiiiklhhhhhilo.......',
    '.......gmddddcaccgkjhijjliiiinfhiiiiilnppp....',
    '.......pmdddcbbbfjghjjijhhhhmfghiiiiilnpnnn...',
    '.......emecdbabagfcfjiihhhhineghiiijjlonnllnf.',
    '........ogbcbbabdacijiklhhhknfdiiijjjlnhpkikp.',
    '.......olkfcccbcdbgkhhjmghhghmcfkjijklnoohhhmn',
    '...fmnoiegheeddemfehhhiefgddengceiklkkopggggkn',
    '.hlccceeffnlighgecbfgfifeddekopndffffkiecciiio',
    'kgcdcdeflnifabbaaaaacdhgeefmleccbbcfncaaacfelm',
    'nceddfmolbcbaabbaaabdeoponoibdfbcbgibaaaadflpe',
    'lolmnmnpeeccbejhiijklnp....oopnmhlngcccdddko..',
    '..eede..plgkimooooooge......hggg...inoooooh...',
    '........flllkf................................',
  ],
}

export const DOG_CURL: Art = {
  pal: ["#dee0de", "#c2c4c6", "#a5a5a7", "#858688", "#6e7178", "#60646c", "#5a5e67", "#575b64", "#54575f", "#4f545d", "#4c4f56", "#464950", "#3d4044", "#36373b", "#2d2e32", "#1e1f22"],
  rows: [
    '...............eopook.cccc..................',
    '............nnppmllijoooopmlki..............',
    '..........fmnljjfgfgjkgikmopppppk...........',
    '......depppmmljifeffegihhllllmlikmj.........',
    '....moppiiihjmmmmlefffgljghghhiggknn........',
    '..ppojkkfghghjhijmlggffkjfghhjhhjihnm.......',
    '.ooeejmhffgfgihfggnlfffjifghlmighjgknp......',
    'dnmfhmieegghhjlfefjokgggghilnffffgjjlof.....',
    '..nomhbcdehhhjmneedolhhhhhimeegfffhjkpond...',
    '...ombaccabfkkjmooonhghiigjlbefffffkkonmnh..',
    '...pmbcdadabejikllmhhhijjihlbfffffhllonmnod.',
    '...omfdcajjjdeiijjkkhghikjhjbefffgkllmkommn.',
    '...ooldaainibacgjehkghfledhnebghjklmmnlnkknl',
    '...oibaaabcaaaacfglkhhbgdcdhndbcejklkpphgjnm',
    '..fndccaaaaaaaccmpnliibjedeejoomcbbepogdejnm',
    '.lfmpdkaaaabdgefdbbaccbihdkmdbbbcemmcaccejlk',
    'kcdmppeaaacildaaaaaaabcgonpdcbabcieaabccceoe',
    'obddpocbbdmlbaaaabbbccdlc.leficckdaaabbcdnd.',
    'okomppppmnlmbacacnoooome...pppppfbbbbbbend..',
    '.dd.cddd...lillff...............koonnnnf....',
    '...........cdddec...........................',
  ],
}

export const DOG_WALK_A: Art = {
  pal: ["#e7e8e8", "#cfd0d1", "#b4b5b7", "#9b9c9f", "#858588", "#737375", "#656669", "#5d6067", "#5b5d64", "#575c65", "#53555c", "#4d4e54", "#46474a", "#3d3e43", "#343439", "#25252a", "#5ec4ff"],
  rows: [
    '..................................ppi....kk......',
    '.................................mnem...gpp......',
    '................................fofbnk.fpgo......',
    '.....efff.......................mmdbfokpmeo......',
    '....egggfeg....................enfcbfonomio......',
    '...keaaaabde...................mofbbglklnno......',
    '..edaabeeddg..................gpnefmlgfghlpg.....',
    '.geaacgffle...................ppllllhhdacdcn.....',
    '.neaaffip....................opmlkkligaaabeen....',
    'ndcbehgoe...................dpnlkklkgdagdbegm....',
    'obbekilm....................nokkjkkgbbenqbagl....',
    'nbbfkknm...................folkkkicaaabefaaaimn..',
    'nbbeikno..................gpnmjjhbaaaaaaaaaaadnne',
    'occchlmpm..............oopponmjjhbaaaaaaaaaaahppf',
    'gfddhmnnpi..mpoooooooooppoonmmnljdbaaaaaaaaaabfpf',
    '.ifcdmnmopppnlkklllmnnoonkknmnnnmicbaacdeebbbcm..',
    '..mfcdmnnopmkkkkjklklnnnkhjlnljknnfccccbekffgnh..',
    '...lgcdinplhihiihikkjknnjjijmlhhcehccccehmnook...',
    '....kmnopojhhhhhhhjjjjlmkhjhlljiebbcccdm.........',
    '.......poihhhhhghhijjjjljjhhjjjjhdaabcel.........',
    '.......phhhhhhgklhhhjjjjhjhhijhhiibabcel.........',
    '......opiihhhhhjlljjjjjjjjjhjjjddicacdek.........',
    '......okijiihhhhgnkkjjjjjkmjjjkfbbbbbdf..........',
    '......odgjiihhhednkkjjjjjmljjjjkdacbcdp..........',
    '......odgkjijjjcdeddfjjjjmmnijikgbebbi...........',
    '......odfjjjjjededdccddeffeohhhihcedgm...........',
    '......odfkjkjfchokkfddccccdofghhibfop............',
    '.....eodfjkkfbepppppomedccclfdeggbgn.............',
    '.....mkcehgdcepnfhhlofmllklnndbbbabod............',
    '....mgbbbccdgonifffne...omkloodbaaabf............',
    '...kfcbbbcdinlmgfeln....ohffhondaaaabe...........',
    '...ldbbbelph.ogeekm.....oheelp.lhecaabe..........',
    '...ldbbhn....mfedl......pgeemm..dlmcaacg.........',
    '...mdadp.....gledif.....pgddm......kbaaff........',
    '...mcadi......ofddih....pgddp......oecadn........',
    '...mcadi.......medelm...pgccfe.....emdcco........',
    '...mcbbdn......difegn....iddelm.....flmhf........',
    '....fgegm........kkif....gglmon......non.........',
    '....fmnof.................fmmmg..................',
  ],
}

export const DOG_WALK_B: Art = {
  pal: ["#e7e7e8", "#ced0d1", "#b5b7ba", "#9c9da0", "#86878a", "#747578", "#65676a", "#5c626b", "#5a5e65", "#545962", "#525358", "#4b4e54", "#45474a", "#3c3e42", "#303235", "#242629", "#5ec4ff"],
  rows: [
    '...................................pm.....lg.....',
    '..................................ngj....nol.....',
    '.................................nndeo..mnnm.....',
    '.....fgggf......................opfcdphmnfkm.....',
    '....gfigig......................mmdbdppongpm.....',
    '...efaaaabg....................ookbdellmlhpg.....',
    '..fdaabdeedi...................poncjikkjjjmk.....',
    '.igaadfgkm....................nplmklllfbbdhf.....',
    '.gfbbfjno.....................nmjkllkjcbbbfcj....',
    'gdbbeglpd....................oomkkiljcclhbddi....',
    'kcadglnp....................gonkjkkfdbcmqcafn....',
    'icaellmp...................eoomkikdbaaadgcaacgk..',
    'idbemmnp................eefpomljkcaaaaaaaaaaacppk',
    'oecdmmopp..............eppppomljhbaaaaaaaaaaacppi',
    '.ecckllnpj..eppoooppopppomnoonllkfbaaaaaaaaaaafpi',
    '.mfddkmnoopppmkkkklmnnnonkjoomllkkebabadfecaaadn.',
    '..iedbikmnpnjjiiiihhkmnnlhhloljfkklecccccfkkkln..',
    '...oiddfnonihhhiijkjhimmjhhhlmkjegidddddmilmmn...',
    '....gmmmpnhhhihiihhgihhmmhhhillkhaacdddkl........',
    '.......noihhhhhhhhihhhhkkhhhhiklkdaacceo.........',
    '.......onhhhhhhmljhhhhihhhhhhhillgbabcdo.........',
    '.......pniiiiiihnmihhhhihhhhhhhehkcbbcdo.........',
    '......monjjjjjjhnnjihiiihhihhhgebbcbbcgn.........',
    '......nmgkjjjjjffojiiiihgjkjhhhgbacbcek..........',
    '......njgjjjjjkcdedcehhggimihhijdadccgm..........',
    '......ngfjjjjjdcoeedccdfehlihhhjfcfcfg...........',
    '......offjjjjfbnpkkfddcccccjfjjjgcjll............',
    '.....gpefjjjebfoopponiecccdneejkfcmo.............',
    '.....mgcdefebephfffjomnnnnnomcdeccdp.............',
    '.....kcccbbbkokffefml...lonmohbabccff............',
    '....lebbabdonlgfeemo....lmgfnpebababn............',
    '...kebabemod.offelk.....oiefnfkkcbbaao...........',
    '...kfcbeo....fieem......ogeem..dofcaack..........',
    '...lfbco......meem......oednf....pfbaagf.........',
    '...leacl......ffdeg.....pddmg.....lebabge........',
    '...keabg.......neefm....oedfi......mdcbbl........',
    '...kebcdo......ngfgmn...mieeel.....egeeel........',
    '....ieffn.......fmmmg...fiiiim......kppp.........',
    '....opppg................cmmmm...................',
  ],
}

