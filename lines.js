/* momonaku — Tokyo Lines
 * Canonical line-color registry. SINGLE SOURCE OF TRUTH.
 *
 * RULE: never invent, eyeball, approximate, brighten, darken or replace a line
 * color anywhere in gameplay. UI states must alter opacity / outline / border /
 * neutral surround / scale / shadow instead. See getReadableTextColor() in
 * game.js for foreground text on top of a route color.
 *
 * confidence:
 *   high    — strong published digital value / consistently documented
 *   medium  — operator-defined line color, HEX from widely used digital refs
 *   verify  — check against latest operator brand/route-map material before a
 *             public commercial release:
 *             https://en.wikipedia.org/wiki/Template:Ja-rail-color
 *
 * touristPriority: 1 = core v1 question pool, 2 = supported, 3 = long tail.
 */

const LINES = {
  /* ---- 9.1 Tokyo Metro ---- */
  "metro-ginza":      { operator: "Tokyo Metro", name: "Ginza Line",      shortName: "Ginza",      symbol: "G", color: "#FF9500", confidence: "high", sourceClass: "published-digital-reference", touristPriority: 1 },
  "metro-marunouchi": { operator: "Tokyo Metro", name: "Marunouchi Line", shortName: "Marunouchi", symbol: "M", color: "#F62E36", confidence: "high", sourceClass: "published-digital-reference", touristPriority: 1 },
  "metro-hibiya":     { operator: "Tokyo Metro", name: "Hibiya Line",     shortName: "Hibiya",     symbol: "H", color: "#B5B5AC", confidence: "high", sourceClass: "published-digital-reference", touristPriority: 1 },
  "metro-tozai":      { operator: "Tokyo Metro", name: "Tozai Line",      shortName: "Tozai",      symbol: "T", color: "#009BBF", confidence: "high", sourceClass: "published-digital-reference", touristPriority: 1 },
  "metro-chiyoda":    { operator: "Tokyo Metro", name: "Chiyoda Line",    shortName: "Chiyoda",    symbol: "C", color: "#00BB85", confidence: "high", sourceClass: "published-digital-reference", touristPriority: 1 },
  "metro-yurakucho":  { operator: "Tokyo Metro", name: "Yurakucho Line",  shortName: "Yurakucho",  symbol: "Y", color: "#C1A470", confidence: "high", sourceClass: "published-digital-reference", touristPriority: 1 },
  "metro-hanzomon":   { operator: "Tokyo Metro", name: "Hanzomon Line",   shortName: "Hanzomon",   symbol: "Z", color: "#8F76D6", confidence: "high", sourceClass: "published-digital-reference", touristPriority: 1 },
  "metro-namboku":    { operator: "Tokyo Metro", name: "Namboku Line",    shortName: "Namboku",    symbol: "N", color: "#00AC9B", confidence: "high", sourceClass: "published-digital-reference", touristPriority: 1 },
  "metro-fukutoshin": { operator: "Tokyo Metro", name: "Fukutoshin Line", shortName: "Fukutoshin", symbol: "F", color: "#9C5E31", confidence: "high", sourceClass: "published-digital-reference", touristPriority: 1 },

  /* ---- 9.2 Toei ---- */
  "toei-asakusa":   { operator: "Toei Subway", name: "Asakusa Line",  shortName: "Asakusa (Toei)", symbol: "A", color: "#E85298", confidence: "high",   sourceClass: "published-digital-reference", touristPriority: 1 },
  "toei-mita":      { operator: "Toei Subway", name: "Mita Line",     shortName: "Mita",           symbol: "I", color: "#0079C2", confidence: "high",   sourceClass: "published-digital-reference", touristPriority: 1 },
  "toei-shinjuku":  { operator: "Toei Subway", name: "Shinjuku Line", shortName: "Shinjuku (Toei)",symbol: "S", color: "#6CBB5A", confidence: "high",   sourceClass: "published-digital-reference", touristPriority: 1 },
  "toei-oedo":      { operator: "Toei Subway", name: "Oedo Line",     shortName: "Oedo",           symbol: "E", color: "#B6007A", confidence: "high",   sourceClass: "published-digital-reference", touristPriority: 1 },
  "toei-arakawa":   { operator: "Toei",        name: "Tokyo Sakura Tram (Toden Arakawa Line)", shortName: "Sakura Tram", symbol: "SA", color: "#D75B80", confidence: "medium", sourceClass: "community-palette", touristPriority: 3 },
  "toei-nippori":   { operator: "Toei",        name: "Nippori-Toneri Liner", shortName: "Nippori-Toneri", symbol: "NT", color: "#D53A77", confidence: "medium", sourceClass: "community-palette", touristPriority: 3 },

  /* ---- 9.3 JR East ---- */
  "jr-yamanote":        { operator: "JR East", name: "Yamanote Line",        shortName: "Yamanote",     symbol: "JY", color: "#9ACD32", confidence: "medium", sourceClass: "route-map-digital-reference", touristPriority: 1 },
  "jr-keihin-tohoku":   { operator: "JR East", name: "Keihin-Tohoku Line",   shortName: "Keihin-Tohoku",symbol: "JK", color: "#00BFFF", confidence: "medium", sourceClass: "route-map-digital-reference", touristPriority: 1 },
  "jr-chuo-rapid":      { operator: "JR East", name: "Chuo Line (Rapid)",    shortName: "Chuo Rapid",   symbol: "JC", color: "#FF4500", confidence: "medium", sourceClass: "route-map-digital-reference", touristPriority: 1 },
  "jr-chuo-sobu":       { operator: "JR East", name: "Chuo-Sobu Line (Local)", shortName: "Chuo-Sobu",  symbol: "JB", color: "#FFD700", confidence: "medium", sourceClass: "route-map-digital-reference", touristPriority: 1 },
  "jr-saikyo":          { operator: "JR East", name: "Saikyo Line",          shortName: "Saikyo",       symbol: "JA", color: "#2E8B57", confidence: "medium", sourceClass: "route-map-digital-reference", touristPriority: 1 },
  "jr-shonan-shinjuku": { operator: "JR East", name: "Shonan-Shinjuku Line", shortName: "Shonan-Shinjuku", symbol: "JS", color: "#FF0000", confidence: "medium", sourceClass: "route-map-digital-reference", touristPriority: 1 },
  "jr-keiyo":           { operator: "JR East", name: "Keiyo Line",           shortName: "Keiyo",        symbol: "JE", color: "#DC143C", confidence: "medium", sourceClass: "route-map-digital-reference", touristPriority: 1 },
  "jr-musashino":       { operator: "JR East", name: "Musashino Line",       shortName: "Musashino",    symbol: "JM", color: "#FF4500", confidence: "medium", sourceClass: "route-map-digital-reference", touristPriority: 3 },
  "jr-joban-rapid":     { operator: "JR East", name: "Joban Line (Rapid)",   shortName: "Joban Rapid",  symbol: "JJ", color: "#3CB371", confidence: "medium", sourceClass: "route-map-digital-reference", touristPriority: 2 },
  "jr-joban-local":     { operator: "JR East", name: "Joban Line (Local)",   shortName: "Joban Local",  symbol: "JL", color: "#808080", confidence: "medium", sourceClass: "route-map-digital-reference", touristPriority: 3 },
  "jr-yokosuka":        { operator: "JR East", name: "Yokosuka Line",        shortName: "Yokosuka",     symbol: "JO", color: "#0070B9", confidence: "medium", sourceClass: "route-map-digital-reference", touristPriority: 1 },
  "jr-tokaido":         { operator: "JR East", name: "Tokaido Line",         shortName: "Tokaido",      symbol: "JT", color: "#FFA500", confidence: "medium", sourceClass: "route-map-digital-reference", touristPriority: 1 },
  "jr-utsunomiya":      { operator: "JR East", name: "Utsunomiya Line",      shortName: "Utsunomiya",   symbol: "JU", color: "#FFA500", confidence: "medium", sourceClass: "route-map-digital-reference", touristPriority: 3 },
  "jr-yokohama":        { operator: "JR East", name: "Yokohama Line",        shortName: "Yokohama",     symbol: "JH", color: "#9ACD32", confidence: "medium", sourceClass: "route-map-digital-reference", touristPriority: 3 },
  "jr-nambu":           { operator: "JR East", name: "Nambu Line",           shortName: "Nambu",        symbol: "JN", color: "#F2D01F", confidence: "medium", sourceClass: "route-map-digital-reference", touristPriority: 3 },
  "jr-tsurumi":         { operator: "JR East", name: "Tsurumi Line",         shortName: "Tsurumi",      symbol: "JI", color: "#F2D01F", confidence: "medium", sourceClass: "route-map-digital-reference", touristPriority: 3 },
  "jr-ueno-tokyo":      { operator: "JR East", name: "Ueno-Tokyo Line",      shortName: "Ueno-Tokyo",   symbol: null, color: "#91268F", confidence: "verify", sourceClass: "community-palette", touristPriority: 3 },
  "jr-sagami":          { operator: "JR East", name: "Sagami Line",          shortName: "Sagami",       symbol: null, color: "#009793", confidence: "verify", sourceClass: "community-palette", touristPriority: 3 },
  "jr-kawagoe":         { operator: "JR East", name: "Kawagoe Line",         shortName: "Kawagoe",      symbol: null, color: "#A6A9AB", confidence: "verify", sourceClass: "community-palette", touristPriority: 3 },
  "jr-hachiko":         { operator: "JR East", name: "Hachiko Line",         shortName: "Hachiko",      symbol: null, color: "#A09D95", confidence: "verify", sourceClass: "community-palette", touristPriority: 3 },

  /* ---- 9.4 Tokyu ---- */
  "tokyu-toyoko":       { operator: "Tokyu", name: "Tokyu Toyoko Line",       shortName: "Toyoko",       symbol: "TY", color: "#DA0042", confidence: "medium", sourceClass: "community-palette", touristPriority: 2 },
  "tokyu-meguro":       { operator: "Tokyu", name: "Tokyu Meguro Line",       shortName: "Meguro",       symbol: "MG", color: "#009CD2", confidence: "medium", sourceClass: "community-palette", touristPriority: 3 },
  "tokyu-shin-yokohama":{ operator: "Tokyu", name: "Tokyu Shin-Yokohama Line",shortName: "Shin-Yokohama",symbol: "SH", color: "#890D84", confidence: "medium", sourceClass: "community-palette", touristPriority: 3 },
  "tokyu-denentoshi":   { operator: "Tokyu", name: "Tokyu Den-en-toshi Line", shortName: "Den-en-toshi", symbol: "DT", color: "#20A288", confidence: "medium", sourceClass: "community-palette", touristPriority: 2 },
  "tokyu-oimachi":      { operator: "Tokyu", name: "Tokyu Oimachi Line",      shortName: "Oimachi",      symbol: "OM", color: "#F18C43", confidence: "medium", sourceClass: "community-palette", touristPriority: 3 },
  "tokyu-ikegami":      { operator: "Tokyu", name: "Tokyu Ikegami Line",      shortName: "Ikegami",      symbol: "IK", color: "#EE86A7", confidence: "medium", sourceClass: "community-palette", touristPriority: 3 },
  "tokyu-tamagawa":     { operator: "Tokyu", name: "Tokyu Tamagawa Line",     shortName: "Tokyu Tamagawa", symbol: "TM", color: "#AE0079", confidence: "medium", sourceClass: "community-palette", touristPriority: 3 },
  "tokyu-setagaya":     { operator: "Tokyu", name: "Tokyu Setagaya Line",     shortName: "Setagaya",     symbol: "SG", color: "#FCC70D", confidence: "medium", sourceClass: "community-palette", touristPriority: 3 },
  "ymr-minatomirai":    { operator: "Yokohama Minatomirai Railway", name: "Minatomirai Line", shortName: "Minatomirai", symbol: "MM", color: "#19559F", confidence: "medium", sourceClass: "community-palette", touristPriority: 3 },
  "ymr-kodomonokuni":   { operator: "Yokohama Minatomirai Railway / Tokyu operation", name: "Kodomonokuni Line", shortName: "Kodomonokuni", symbol: "KD", color: "#0068B7", confidence: "verify", sourceClass: "community-palette", touristPriority: 3 },

  /* ---- 9.5 Keio ---- */
  "keio-line":       { operator: "Keio", name: "Keio Line",       shortName: "Keio",       symbol: "KO", color: "#E3379F", confidence: "medium", sourceClass: "community-palette", touristPriority: 1 },
  "keio-inokashira": { operator: "Keio", name: "Inokashira Line", shortName: "Inokashira", symbol: "IN", color: "#1A407B", confidence: "medium", sourceClass: "community-palette", touristPriority: 2 },

  /* ---- 9.6 Odakyu (blue family) ---- */
  "odakyu-odawara":  { operator: "Odakyu", name: "Odakyu Odawara Line",  shortName: "Odakyu Odawara",  symbol: "OH", color: "#2683CE", confidence: "medium", sourceClass: "community-palette", touristPriority: 2 },
  "odakyu-enoshima": { operator: "Odakyu", name: "Odakyu Enoshima Line", shortName: "Odakyu Enoshima", symbol: "OE", color: "#2683CE", confidence: "medium", sourceClass: "community-palette", touristPriority: 3 },
  "odakyu-tama":     { operator: "Odakyu", name: "Odakyu Tama Line",     shortName: "Odakyu Tama",     symbol: "OT", color: "#2683CE", confidence: "medium", sourceClass: "community-palette", touristPriority: 3 },

  /* ---- 9.7 Tobu ---- */
  "tobu-skytree":    { operator: "Tobu", name: "Tobu Skytree Line",   shortName: "Tobu Skytree",  symbol: "TS", color: "#005AAA", confidence: "medium", sourceClass: "community-palette", touristPriority: 2 },
  "tobu-isesaki":    { operator: "Tobu", name: "Tobu Isesaki Line",   shortName: "Tobu Isesaki",  symbol: "TI", color: "#DC143C", confidence: "medium", sourceClass: "community-palette", touristPriority: 3 },
  "tobu-nikko":      { operator: "Tobu", name: "Tobu Nikko Line",     shortName: "Tobu Nikko",    symbol: "TN", color: "#FFA500", confidence: "medium", sourceClass: "community-palette", touristPriority: 3 },
  "tobu-urban-park": { operator: "Tobu", name: "Tobu Urban Park Line",shortName: "Urban Park",    symbol: "TD", color: "#00BFFF", confidence: "medium", sourceClass: "community-palette", touristPriority: 3 },
  "tobu-tojo":       { operator: "Tobu", name: "Tobu Tojo Line",      shortName: "Tobu Tojo",     symbol: "TJ", color: "#004098", confidence: "medium", sourceClass: "community-palette", touristPriority: 2 },

  /* ---- 9.8 Seibu ---- */
  "seibu-ikebukuro": { operator: "Seibu", name: "Seibu Ikebukuro Line", shortName: "Seibu Ikebukuro", symbol: "SI", color: "#ED772D", confidence: "medium", sourceClass: "community-palette", touristPriority: 2 },
  "seibu-shinjuku":  { operator: "Seibu", name: "Seibu Shinjuku Line",  shortName: "Seibu Shinjuku",  symbol: "SS", color: "#00A6BF", confidence: "medium", sourceClass: "community-palette", touristPriority: 2 },
  "seibu-tamako":    { operator: "Seibu", name: "Seibu Tamako Line",    shortName: "Tamako",          symbol: "ST", color: "#FAAA27", confidence: "verify", sourceClass: "community-palette", touristPriority: 3 },
  "seibu-kokubunji": { operator: "Seibu", name: "Seibu Kokubunji Line", shortName: "Kokubunji",       symbol: "SK", color: "#34B559", confidence: "verify", sourceClass: "community-palette", touristPriority: 3 },
  "seibu-tamagawa":  { operator: "Seibu", name: "Seibu Tamagawa Line",  shortName: "Seibu Tamagawa",  symbol: "SW", color: "#ED772D", confidence: "verify", sourceClass: "community-palette", touristPriority: 3 },
  "seibu-yamaguchi": { operator: "Seibu", name: "Seibu Yamaguchi Line (Leo Liner)", shortName: "Leo Liner", symbol: "SY", color: "#EF473D", confidence: "verify", sourceClass: "community-palette", touristPriority: 3 },

  /* ---- 9.9 Keisei / airport corridor ---- */
  "keisei-main":     { operator: "Keisei", name: "Keisei Main Line",        shortName: "Keisei Main",  symbol: "KS", color: "#005AAA", confidence: "medium", sourceClass: "community-palette", touristPriority: 2 },
  "keisei-skyaccess":{ operator: "Keisei", name: "Narita SKY ACCESS Line",  shortName: "SKY ACCESS",   symbol: "KS", color: "#FF8620", confidence: "medium", sourceClass: "community-palette", touristPriority: 2 },
  /* Renamed from Shin-Keisei Line on 1 April 2025. Never label as Shin-Keisei. */
  "keisei-matsudo":  { operator: "Keisei", name: "Keisei Matsudo Line",     shortName: "Keisei Matsudo", symbol: "KS", color: "#FF69B4", confidence: "verify", sourceClass: "community-palette", touristPriority: 3, formerName: "Shin-Keisei Line" },
  "hokuso":          { operator: "Hokuso Railway", name: "Hokuso Line",     shortName: "Hokuso",       symbol: "HS", color: "#00BFFF", confidence: "medium", sourceClass: "community-palette", touristPriority: 3 },

  /* ---- 9.10 Keikyu ---- */
  /* Some references render Keikyu as #00BFFF; #32CAE2 is the v1 registry value. */
  "keikyu-main":     { operator: "Keikyu", name: "Keikyu Main Line", shortName: "Keikyu", symbol: "KK", color: "#32CAE2", confidence: "medium", sourceClass: "community-palette", touristPriority: 2 },

  /* ---- 9.11 Sotetsu ---- */
  "sotetsu-main":    { operator: "Sotetsu", name: "Sotetsu Main Line", shortName: "Sotetsu", symbol: "SO", color: "#0071C1", confidence: "medium", sourceClass: "community-palette", touristPriority: 3 },

  /* ---- 9.12 Other Tokyo-area systems ---- */
  "rinkai":          { operator: "Tokyo Waterfront Area Rapid Transit", name: "Rinkai Line", shortName: "Rinkai", symbol: "R",  color: "#00418E", confidence: "verify", sourceClass: "community-palette", touristPriority: 1 },
  "yurikamome":      { operator: "Yurikamome", name: "Yurikamome",           shortName: "Yurikamome",     symbol: "U",  color: "#1662B8", confidence: "verify", sourceClass: "community-palette", touristPriority: 2 },
  "tokyo-monorail":  { operator: "Tokyo Monorail", name: "Tokyo Monorail Haneda Airport Line", shortName: "Tokyo Monorail", symbol: "MO", color: "#000080", confidence: "medium", sourceClass: "community-palette", touristPriority: 1 },
  "tsukuba-express": { operator: "Metropolitan Intercity Railway", name: "Tsukuba Express", shortName: "Tsukuba Express", symbol: "TX", color: "#000084", confidence: "medium", sourceClass: "community-palette", touristPriority: 1 },
  "toyo-rapid":      { operator: "Toyo Rapid Railway", name: "Toyo Rapid Line", shortName: "Toyo Rapid", symbol: "TR", color: "#0AAA3C", confidence: "verify", sourceClass: "community-palette", touristPriority: 3 },
  "saitama-rapid":   { operator: "Saitama Railway", name: "Saitama Rapid Railway Line", shortName: "Saitama Rapid", symbol: "SR", color: "#345CAA", confidence: "verify", sourceClass: "community-palette", touristPriority: 3 },
  "tama-monorail":   { operator: "Tama Monorail", name: "Tama Toshi Monorail Line", shortName: "Tama Monorail", symbol: "TT", color: "#27625E", confidence: "verify", sourceClass: "community-palette", touristPriority: 3 },
  "enoden":          { operator: "Enoshima Electric Railway", name: "Enoden", shortName: "Enoden", symbol: "EN", color: "#F6BE18", confidence: "verify", sourceClass: "community-palette", touristPriority: 3 },
  "shonan-monorail": { operator: "Shonan Monorail", name: "Shonan Monorail Enoshima Line", shortName: "Shonan Monorail", symbol: null, color: "#800000", confidence: "verify", sourceClass: "community-palette", touristPriority: 3 },
  "chiba-monorail":  { operator: "Chiba Urban Monorail", name: "Chiba Urban Monorail", shortName: "Chiba Monorail", symbol: "CM", color: "#2843BA", confidence: "verify", sourceClass: "community-palette", touristPriority: 3 }
};

/* Stations used in trivia. Relationships are hand-validated, never inferred at
 * runtime. `lines` lists only lines present in this registry — it is not an
 * exhaustive account of every service calling at the station. */
const STATIONS = {
  shibuya:      { id: "shibuya",      name: "Shibuya",      lines: ["jr-yamanote","jr-saikyo","jr-shonan-shinjuku","metro-ginza","metro-hanzomon","metro-fukutoshin","tokyu-toyoko","tokyu-denentoshi","keio-inokashira"] },
  shinjuku:     { id: "shinjuku",     name: "Shinjuku",     lines: ["jr-yamanote","jr-chuo-rapid","jr-chuo-sobu","jr-saikyo","jr-shonan-shinjuku","toei-shinjuku","toei-oedo","metro-marunouchi","keio-line","odakyu-odawara","seibu-shinjuku"] },
  ueno:         { id: "ueno",         name: "Ueno",         lines: ["jr-yamanote","jr-keihin-tohoku","jr-joban-rapid","jr-utsunomiya","jr-tokaido","metro-ginza","metro-hibiya","keisei-main"] },
  asakusa:      { id: "asakusa",      name: "Asakusa",      lines: ["metro-ginza","toei-asakusa","tobu-skytree","tsukuba-express"] },
  ginza:        { id: "ginza",        name: "Ginza",        lines: ["metro-ginza","metro-marunouchi","metro-hibiya"] },
  tokyo:        { id: "tokyo",        name: "Tokyo",        lines: ["jr-yamanote","jr-keihin-tohoku","jr-chuo-rapid","jr-tokaido","jr-yokosuka","jr-keiyo","jr-utsunomiya","metro-marunouchi"] },
  ikebukuro:    { id: "ikebukuro",    name: "Ikebukuro",    lines: ["jr-yamanote","jr-saikyo","jr-shonan-shinjuku","metro-marunouchi","metro-yurakucho","metro-fukutoshin","tobu-tojo","seibu-ikebukuro"] },
  shinagawa:    { id: "shinagawa",    name: "Shinagawa",    lines: ["jr-yamanote","jr-keihin-tohoku","jr-tokaido","jr-yokosuka","keikyu-main"] },
  akihabara:    { id: "akihabara",    name: "Akihabara",    lines: ["jr-yamanote","jr-keihin-tohoku","jr-chuo-sobu","metro-hibiya","tsukuba-express"] },
  omotesando:   { id: "omotesando",   name: "Omotesando",   lines: ["metro-ginza","metro-chiyoda","metro-hanzomon"] },
  roppongi:     { id: "roppongi",     name: "Roppongi",     lines: ["metro-hibiya","toei-oedo"] },
  otemachi:     { id: "otemachi",     name: "Otemachi",     lines: ["metro-marunouchi","metro-tozai","metro-chiyoda","metro-hanzomon","toei-mita"] },
  nakameguro:   { id: "nakameguro",   name: "Nakameguro",   lines: ["metro-hibiya","tokyu-toyoko"] },
  kichijoji:    { id: "kichijoji",    name: "Kichijoji",    lines: ["jr-chuo-rapid","jr-chuo-sobu","keio-inokashira"] },
  harajuku:     { id: "harajuku",     name: "Harajuku",     lines: ["jr-yamanote"] },
  meijijingumae:{ id: "meijijingumae",name: "Meiji-jingumae 'Harajuku'", lines: ["metro-chiyoda","metro-fukutoshin"] },
  nakano:       { id: "nakano",       name: "Nakano",       lines: ["jr-chuo-rapid","jr-chuo-sobu","metro-tozai"] },
  ochanomizu:   { id: "ochanomizu",   name: "Ochanomizu",   lines: ["jr-chuo-rapid","jr-chuo-sobu","metro-marunouchi","toei-mita"] },
  maihama:      { id: "maihama",      name: "Maihama",      lines: ["jr-keiyo"] },
  odaiba:       { id: "odaiba",       name: "Odaiba (Daiba / Tokyo Teleport area)", lines: ["yurikamome","rinkai"] },
  hamamatsucho: { id: "hamamatsucho", name: "Hamamatsucho", lines: ["jr-yamanote","jr-keihin-tohoku","tokyo-monorail","toei-asakusa"] },
  nihombashi:   { id: "nihombashi",   name: "Nihombashi",   lines: ["metro-ginza","metro-tozai","toei-asakusa"] },
  yoyogiuehara: { id: "yoyogiuehara", name: "Yoyogi-Uehara", lines: ["metro-chiyoda","odakyu-odawara"] },
  oshiage:      { id: "oshiage",      name: "Oshiage (Skytree)", lines: ["metro-hanzomon","toei-asakusa","tobu-skytree","keisei-main"] },
  kagurazaka:   { id: "kagurazaka",   name: "Kagurazaka",   lines: ["metro-tozai"] },
  tsukiji:      { id: "tsukiji",      name: "Tsukiji",      lines: ["metro-hibiya"] },
  shimbashi:    { id: "shimbashi",    name: "Shimbashi",    lines: ["jr-yamanote","jr-keihin-tohoku","jr-tokaido","metro-ginza","toei-asakusa","yurikamome"] },
  meguro:       { id: "meguro",       name: "Meguro",       lines: ["jr-yamanote","metro-namboku","toei-mita","tokyu-meguro"] },
  iidabashi:    { id: "iidabashi",    name: "Iidabashi",    lines: ["jr-chuo-sobu","metro-tozai","metro-yurakucho","metro-namboku","toei-oedo"] },
  korakuen:     { id: "korakuen",     name: "Korakuen",     lines: ["metro-marunouchi","metro-namboku"] }
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = { LINES, STATIONS };
}
