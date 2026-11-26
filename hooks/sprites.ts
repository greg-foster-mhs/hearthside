// Sprites generated with Gemini to Greg's brief (the originals are in the
// mod's sprites folder): each cut from its magenta background, brought down
// to a pixel grid and a small palette. One character per pixel; '.' is
// empty. The husky is drawn in a gray-and-white coat and recolored per coat.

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

// One stroked path per color, each pixel run a one-pixel-tall line: about a
// third smaller than filled rectangles, which keeps the scene under the
// backdrop's size limit. Mirror flips the frame left to right.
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
      paths[color] = (paths[color] ?? '') + `M${x} ${y}.5h${end - x}`
      x = end
    }
  })
  return Object.entries(paths)
    .map(([c, d]) => `<path stroke="${c}" d="${d}"/>`)
    .join('')
}

export type CoatRamp = {
  topDark: string
  topLight: string
  whiteDark: string
  whiteLight: string
  copper?: [string, string]
}

// Recolor the gray-and-white frames by brightness: the outline stays, the
// gray top coat and the cream white each map onto the coat's own ramp, and
// the blue eyes stay blue.
export function recolor(pal: string[], coat: CoatRamp | null): string[] {
  if (coat === null) return pal
  return pal.map(c => {
    const [r, g, b] = hex(c)
    if (Math.max(r, g, b) - Math.min(r, g, b) > 90) return c
    const L = 0.3 * r + 0.59 * g + 0.11 * b
    if (L <= 60) return c
    if (coat.copper && L >= 140 && L < 180) return mix(coat.copper[0], coat.copper[1], (L - 140) / 40)
    if (L < 170) return mix(coat.topDark, coat.topLight, (L - 60) / 110)
    return mix(coat.whiteDark, coat.whiteLight, (L - 170) / 60)
  })
}

export const COUPLE: Art = {
  pal: ["#f4d6ab", "#f2c38e", "#daa973", "#ca8466", "#b86f50", "#796844", "#526843", "#bb4336", "#99503f", "#814b2f", "#7d403c", "#74432e", "#723c3a", "#424841", "#a63630", "#902c2c", "#7c2629", "#66342e", "#5b3128", "#63242a", "#4a2c26", "#45211b", "#2c343e", "#21262c", "#481c1a", "#371c1a"],
  rows: [
    '.....................vzvvvz..............................................',
    '....................zzrjuulvv.vv.........................................',
    '..................vsslllluusjllz.............jjjjjj......................',
    '.................zslrlllljuuuluv...........jjbbceddjj....................',
    '................zssijjllljejusjjv.........jbbceeeccccj...................',
    '................zsllijeilivvuvjeiz.......jcceceeecccccj..................',
    '................zssslujjezzuvuvilv......jbccceccccccccdj.................',
    '...............uuuluulsvlvbbbbzzuv......accijdjjcccccccd.................',
    '...............zuuvvlsszvvbbbbczusv....jaajdaaacjaaaiccdl................',
    '...............zuuvvszzzzbbbbbbvsz.....jcbcaaaaajacciccej................',
    '...............uuuuuuvvvvvbbbsuvsz....jcclcaaaaaccccceeee................',
    '...............vuuzzzccvvbbbbbbvv.....jccjjaaaaaijcccceee................',
    '................zucvzcvvvcbbbvvs......jcjlaaaaaaaddccecil................',
    '................zucivbbavbbbbzas......jcivzzaaavzzejccceel...............',
    '.................ucecbbbbbbbbbbv......vdjianaaaanaceejjeej...............',
    '..................zecbbbbbbbebbvyyyyyyylelafaaaafacjccleec...............',
    '.................vzuvbbbbbbbbbbrrllllllldlbaaaaaaaabdcedeld..............',
    '...........yyyyvvezvzebbbbbbbbuvyyyyyyyjciaaaaaaaajbdiecdsjyy............',
    '.........yyeeijjllvtzsjbbbbbbrtoooooooobiiaaacaaaajccieccjjeeyy..........',
    '........yjejyvvvyvxxxsderbbbsooohhhhoolbcijraaaaajjcccicccjyviey.........',
    '.......yjlyypopppxnnnxcdeexnxxoooooooolojeeijllliclbcjiicblqyvjjy........',
    '......yejyyhhhhxxnggngxxxxxgwnxxhoooooodjcerriedccbberiiidclhqyley.......',
    '......yiyyhooohxnggggngggggngggxdooooohlbceekirbmjbeeeriiidlohyyly.......',
    '......yjyhhoooxnggggggggggggggggxoooooolareddidddjdeederiidloohyjy.......',
    '......ysyqooooxngggggggggggggcggcooooolcbbdddddddddddddeidlooohyjy.......',
    '......yjyooooxxgggggggggggggggwcxxooooleremdddddddddddderdlooooyjy.......',
    '......ylyooooxxggggnggggggggggdggxoooooleedaddddddjdedderdjloooyly.......',
    '......vryyoooxxggggxggggggggaaaaaaoooopremcfdddddddedddetiloooyssv.......',
    '.......ysyoooxnggngxnggggggmssjejauooopmaaaaamddddderdddriooooyss........',
    '.......yyypooxnggxxxxngggraddaaaaawooprmusjssbmeddeerdddetooopyyyv.......',
    '.....yyhhtyqpxgnwgxxxwxsbjljdaaaabbxppemaaaaadameeerrdddetpoqythhyy......',
    '...tthhhhhpyqxgnggggngubbbbscaaaabexprrbaaaacljarrrdddddetpqyphhhhhtt....',
    '..thhhhhhopyqxngggggxgubbbbudaaaaeexprdejaaaeaaaaddddddeitpqyophhhhhhy...',
    '.thhphhhpppyyxnnggggxgxbbbdrcdaaabbxqrrbjaaadaaaardedddietqyyopphhhhhht..',
    'yhpyyoohpppqyqxnnnnnwnxxddqnccaacrrqqqsbjaaajbbacriiiiiitqqyqppohpoyypht.',
    'ypyyyypppptqyqtxxxxxxxxxsnnnnmmmmtqqqqqsccadclsssttiiittqqqyqqpoppyyyypy.',
    'ypylliypoqqqyttxxwwwxxwxnnnwxxxxxxyyyyyturmrrsssuuusssiitqtytqqopyirlyyy.',
    'ypyjyryyoqqtytyxwnxxwwwwxxxxwwwwnnxxyyyvkkmmsrsskkkusuietyyytqqoyyrsjypy.',
    'yyyyyrjyptqtyyqxxxxwwnnnnxxxwwnnnnnnxqziikkmmkkkkkkkrruusqqytqqpyjryyyqy.',
    '.yyyzrjypttyqpqqxwwwnnnnnnxxwwwnnnnnxzzkkkkkkkkkkkkkkrszqqpqytqpyjryyyy..',
    '....vrjyptyohhpqxwwwwnwnnnnxwwwxnwnnxzkkkkkkkkkkkmmrrsszqqhhpyypyjrv.....',
    '....vjjypyoohhhoqxwwwwwwnnnxxxwwxwwnwzkkkmkkkkkkkuussrzqqhhhhoypyjjv.....',
    '....vijyytohhhhhhpxxwxxwwwwxxxxxwwwwwzkkkrmkkkkkkkzzzzphhhhhhhyyyjiv.....',
    '....vijvyyppptpotttttxwwwwwxtttxwwwwwkkkkkrmrkkkrkrzztthopttqppyvjiv.....',
    '...vvijyyypppppppppptxwwwwwxxptxwwwwwkkkkkrmmkkkrkrrzqpppppppppyyjiiv....',
    '...vzjjyyyppppppppppqxwwwwwxpqtxwwwwwvuvuvzmmkkkrrkrztpppppppppyvjjiv....',
    '...vvjlvyyqpppppppppqxwwwwwxpqtxxwwwxzzvrezvmuvvurmvztppppppppyyvljjz....',
    '....vjlytytttttqqqppqtxwwwwxtqqxxwwwxttttccduddduvzzqqqqqtttttytyljvv....',
    '....vslsstyyyyyyyyyyyyxwwwwxyyyxxwwwxyyyycccdrccdtyyyyyyyyyyyytvslrz.....',
    '.....sllsslrjjrlrrrrssxwwwwxssxwxxwxxssssscczvabbzssrrlllljrrrrslls......',
    '.....vjlsszzzzzvjllrssxwxxwwxsxwwnnnxsssszzzsvvzzsssrlljvzzzzzvsljz......',
    '.....zijsz.vzz..zvvvvvxwnnnnxzzxxxxxzzvvzzssszlllsvzzzzz..zzv.zzjjz......',
    '.....vvrv..vvz........xxxxxx..zsusvzz.....vssszllsv.......zvv..zsrv......',
    '......vrs.............zssvvz..zussvusv....zssszslss............zsv.......',
    '......ziz.............vssvvuz.zzusllliz...zsrsvjlls............zrz.......',
    '.....verz.............zsuljjs..zssusuuv..vjlszvjjzz............vriv......',
    '.....zvv..............zvsljjlz..vvzzzzv.zjilszljjvz.............vvz......',
    '.......................vsssssz...........zzvvviijv.......................',
    '........................vzzzz................vvzz........................',
  ],
}

export const DOG_SIT: Art = {
  pal: ["#eee5cd", "#ebe1c9", "#e4d8c1", "#d4c7b2", "#c3b5a2", "#ac9d8e", "#96897f", "#85807d", "#827a76", "#7d706c", "#6d6a6a", "#615d5f", "#5c5455", "#504f54", "#4e4245", "#363438", "#d4bba4", "#a89185", "#5ec4ff"],
  rows: [
    '..o.......p......................',
    '..kp.....pfp.....................',
    '..enp...pcrp.....................',
    '..qnnppppbgbp....................',
    '..fojiiioejep....................',
    '..piihhhhmjdp....................',
    '.pfacgahhhlep....................',
    '.pcbiaaahiinop...................',
    '.pschapscikimp...................',
    '.fsabghbaaaknn...................',
    'pgabbbaaaaafknp..................',
    'pppaaaaaabbdllp..................',
    'ppcaaaaabddlnnp..................',
    'ogmamfaaddlnnmnp.................',
    '..ofeggdddgllhnp.................',
    '...gggedddkkghpp.................',
    '..meeeecckidgknnp................',
    '..mceddaiicdinnnnn...............',
    '..mfbbaaabcllijnhnn..............',
    '...ebbbbbbighhllhknp.............',
    '...bccbbegebhhljgknnp............',
    '...dbbbbbabbhhhghklnp....lll.....',
    '...mebbbaabdhhigjkkmmp..mfbbal...',
    '...meedcdbbhhhlikkkmmn..mlbbacf..',
    '....ejecefbhhhgkkllmmmp...gffdd..',
    '....ofjeegahhhfnllooolp...lhhddl.',
    '....offmffaggeolloeejolp..phhfdlo',
    '....offfjfodeeoloddhiilp..pliecdo',
    '....odff.oocccoiddhhiiipp.pnigem.',
    '....odffoiobbcooedhhiillppplkifo.',
    '....oddooiobbeioeeiiiiklpnllgfk..',
    '....ocdo.oobboijgeiikkkkpmligfj..',
    '....mcdo.mobboiimffkkkkjpjigfm...',
    '...mcccoggbbcokimfgffjgppooo.....',
    '..ocbcd.omcbboooecbeffjo.........',
    '..mmoo..oebco..ooodmmmm..........',
    '.........ooo.....................',
  ],
}

export const DOG_LIE: Art = {
  pal: ["#ece2cb", "#e9dec7", "#e3d7c1", "#d1c3af", "#bdaf9e", "#a59689", "#91867d", "#85817c", "#837c77", "#7e726e", "#737070", "#696566", "#645859", "#525157", "#524349", "#37343a", "#e2cab1", "#d3b9a3", "#a68579", "#5ec4ff"],
  rows: [
    '........p......pp...........................',
    '.......pjp.....pcp..........................',
    '.......prpp...pdsp..........................',
    '.......qspppppnsrp..........................',
    '.......pphiiiinmmcp.........................',
    '.......pghdhhiimqlp.........................',
    '.......pahibbiiilnp.........................',
    '.......pagdbaaiiinp.........................',
    '.......tpebptpckkklp........................',
    '......maaaaftbaaaikp........................',
    '......paaaaaaaaabiknp.......................',
    '......ppaaaaaaaabjonp.......................',
    '......ppbaaaaacddnnnopp.....................',
    '......ommljeddddmmlinnnpppnnllppp...........',
    '.......oomgffdcdllhionnnnnnlliiiip..........',
    '........oggfedckiggnnnknnnlliikiilp.........',
    '........eeeeegidbdlnnnknlkkkkdghiilp........',
    '.......oeceebgcccllkkhgnkkkncihiiiilo.......',
    '........oaabcbbhikiiligkkklcchhhhhhlnp......',
    '........cebbbbfgbciilkkkkklchhhhhhhknnopp...',
    '........ccdbbdbaabhikkkkkkmcbhhhhhikolmnnp..',
    '.......ofcedbebbbghhmgkkkkgmchhhhhgjjplijlp.',
    '......meffgedecchhhhjgifffflccchhiliipihjlo.',
    '....mbccfgjfflcchhhhpfffffonmmeddhfjoofhhkpo',
    '.lcbbbbefgmobbbadehgoigilffmjfffdefoecggfkpp',
    'mcbbbbefmaabbbbbbdffoooomjoebbbcdfmaaabeglp.',
    'mdfcm.mmbbbaaabeefgm.......mdemmooobaadefl..',
    '.mmo..mbbbbbmm....................bbeeemo...',
    '......mcoef.......................ooooo.....',
    '.......ooo..................................',
  ],
}

export const DOG_CURL: Art = {
  pal: ["#ebe1c9", "#ded2bc", "#c6b8a5", "#a89a8c", "#8d837b", "#837e7a", "#807c79", "#7d7976", "#7a7472", "#726a69", "#656367", "#5b595f", "#585055", "#4e4c52", "#453c44", "#353339", "#e7d6b7", "#aa8c79"],
  rows: [
    '..........ppppppppp..............',
    '.......ppllkkhllllllmmnp.........',
    '......pnjeghhiphkllhhhhhlp.......',
    '.....okihhhhgjcphlkhhhhhhhkp.....',
    '..ppnlikkkpppncohkkijhkhhggko....',
    '..pkplllklnokccoghkillnekgghkp...',
    '..bbkonihhhgnccpkjlkcbeefgghjlp..',
    '.obdqllhggggghdpllloceeefgggjll..',
    '.pncrlggggfgggipllpbffefffffgjlp.',
    '.nodmjfgggffffikolpbfffffffgkkmp.',
    'pnodkgfffffeaaflpnpbfffffffgkommp',
    'pmpohjgfaaaeaaabonpbdfffijjjjokmp',
    '.ooijjfaaaaeajacoooccffffijeeofmp',
    '.onjjaaaondbbaccojjpccemeeimmdgmp',
    'pnnjcaaaaaaabaaembmopmdddmmddffmp',
    'penmcccbaaaaabcmccjaabdeeeefhinn.',
    'odcbemddcaaaaooodjaaaabdeffikmnp.',
    '.mbbdjaaabaaapponcaaaaddeejkmmp..',
    '...mmbbaammbbmopobccccdeiijmoo...',
    '.....mddd.......ddecdcdklono.....',
    '...................oopppp........',
  ],
}

export const DOG_WALK_A: Art = {
  pal: ["#eee4cb", "#ebdfc7", "#dbcdb7", "#c3b3a1", "#b09f8f", "#9c9085", "#8e847c", "#85807b", "#827c78", "#84746e", "#7a7674", "#6e6a69", "#685b5a", "#58565a", "#55494b", "#3c373b", "#cdb19d", "#5ec4ff"],
  rows: [
    '.............................pp.....p...',
    '............................pcp....pp...',
    '............................pcc...pqp...',
    '....maaamm.................pdjbpppoqq...',
    '..lcbaaaaal................pcocnklkpp...',
    '.mabbdddaab...............podmiiiiakp...',
    '.maaekiidcb...............oojiiifbahd...',
    'mmafllno.mm..............pnliiiiaadabp..',
    'mbckln..................pniiliibrrdarp..',
    'madknp.................pnkkiaaaarfbaap..',
    'lcchnnp..............ppnnlkgaaaaaaaaaap.',
    '.dcflmpp.ppmpmmmpppppoolllllcaaaaaaaappp',
    '.dddglnnolkkkklllnonlloohhnlcbaabjbabopp',
    '..eeeennliiiikkiknongknnhggmmcccccmmmoo.',
    '...ppjokiiiiiiiiiiongknllhgilccdfoooop..',
    '.....pgiiiiiliiiiilkghlhllgdikddfo......',
    '.....ofiiiiimiiiiiikggiiihkbbiddf.......',
    '.....oeiggiinliiiiiihglhhhkibaddo.......',
    '.....ehiggghhlliiiiiikhhidchdbcd........',
    '.....eiiggihcffllihiikhhhdbbdddo........',
    '....ofehggiccgeekkllllfhhgaaddeo........',
    '.....eeggggcoojmeeleleegghhbjfo.........',
    '.....gegggabojjjooeeeejeghhdjm..........',
    '.....eegfcc.ojjjo.oooomdhhfdo...........',
    '....deeecm..ojjf......omdcdco...........',
    '...ocbbco...jgej......jjobbba...........',
    '...obbm....ofee......ogggdaaaa..........',
    '...obd......meeo.....meeo.fabbm.........',
    '...bbo.......eeeo....eeo...mbbb.........',
    '...bbo........eeem...eem....ebam........',
    '...aaad........mmo...eedm...oabbm.......',
    '...mooo..............moom....mbbco......',
    '..............................oooo......',
  ],
}

export const DOG_WALK_B: Art = {
  pal: ["#ede4cd", "#eadfc7", "#dbcdb7", "#c7b9a6", "#b3a493", "#a09487", "#93877d", "#87827e", "#837e7a", "#847873", "#7a7674", "#6f6a69", "#685d5b", "#57565a", "#584849", "#39383a", "#5ec4ff"],
  rows: [
    '.............................pp.....p...',
    '............................pdp....pp...',
    '............................pca...pnp...',
    '....mbado..................pcjappppdp...',
    '..laabdd...................pcogkiikpp...',
    '.mbaabe...................ppcmhiiikkp...',
    '.fbbdeo...................ppmihiaafhb...',
    'mfadhh...................pnmiiiaaaahbp..',
    'mbchin..................pmkklhhaqpdhqp..',
    'mbehmn..................pnkiaaabqhbbam..',
    'mddillp...............ppnkkiaaaaaaaaabl.',
    '.eciilnp..pppppppppppponhllncbaaaaaaaopp',
    '.ddeflnnpplllllmnnnnnnnlhhnncbbaaaaaapp.',
    '..eefklmliiiikklllnngnnnhhknldcdcclmmoo.',
    '...ppffoiiiiiiiiilnggnmmmhhhkbddggoooo..',
    '......pliiiiiiiiiilggllillgehhcegp......',
    '......piiiiiliiiiiiigliiilfbbfddep......',
    '.....pfhgggilliiiiiigiiiiiibbcddd.......',
    '.....efgggiiilliiiiiiiiiddcfaacdo.......',
    '.....ddgggiifeglliiilkiidbbbdccdo.......',
    '.....oegghiicgfflllllehhhabbcddf........',
    '.....oeghhhccooffffkfdhiibafdego........',
    '.....oeghhccolloofeeodiiieeeejm.........',
    '.....oeghdbmojkjjomjodhhhdmomgff........',
    '....mdeeccc.oljjj...odeeeo.oggfdm.......',
    '...odbbco...ogffm....dbee...ogeddm......',
    '...ocbb.....offj.....obam.....mdcc......',
    '...obb......ofem.....oabm......mcco.....',
    '...bbf.......eee.....obbm......mcco.....',
    '...bbm........eeem...obao......occo.....',
    '...bbb........oeeeo...aao......ogdo.....',
    '...bbbo........oom....ebbc......oo......',
    '....oo................mbfeo.............',
    '.......................ooo..............',
  ],
}

