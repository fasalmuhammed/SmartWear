import "./Avatar.css";

const COLOR_MAP = {
  black:"#1c1c1c", white:"#f0ede8", red:"#d94040", blue:"#2d6fd4",
  green:"#2eaa6a", yellow:"#d4b020", pink:"#d96898", purple:"#7a5cd4",
  orange:"#d46e28", brown:"#7a5030", grey:"#707070", gray:"#707070",
  navy:"#1a3460", beige:"#c8a87a", cream:"#e8e0cc", olive:"#5a6830",
  maroon:"#6a1818", teal:"#167878", coral:"#d44838", mustard:"#a87c10",
  charcoal:"#303030", denim:"#2a4878", khaki:"#8a7850", default:"#506070"
};

const SKIN = {
  light:"#FDDBB4", medium:"#D4956A", dark:"#8B5E3C",
  "deep dark":"#5C3317", fair:"#F5D5B0"
};

const gc = (n) => COLOR_MAP[(n||"").toLowerCase().trim()] || COLOR_MAP.default;

const normalizeStyle = (value = "") => value.toLowerCase().replace(/[\s_-]+/g, "");

// ─── Clothing shape components ───────────────────────────

// TOP STYLES
function TShirt({ x, y, w, h, color, skin }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="8" fill={color} />
    <polygon points={`${x+w/2},${y+2} ${x+w/2-14},${y+22} ${x+w/2+14},${y+22}`} fill={skin} />
    <rect x={x-26} y={y+2} width={26} height={h*0.72} rx="12" fill={color} />
    <rect x={x+w} y={y+2} width={26} height={h*0.72} rx="12" fill={color} />
  </g>;
}

function Shirt({ x, y, w, h, color, skin }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="8" fill={color} />
    <polygon points={`${x+w/2},${y+4} ${x+w/2-10},${y+26} ${x+w/2},${y+18}`} fill={skin} />
    <polygon points={`${x+w/2},${y+4} ${x+w/2+10},${y+26} ${x+w/2},${y+18}`} fill={skin} />
    {[14,28,42,56].map((d,i)=><circle key={i} cx={x+w/2} cy={y+d} r="2.5" fill="rgba(255,255,255,0.3)" />)}
    <rect x={x-28} y={y+2} width={28} height={h*0.88} rx="12" fill={color} />
    <rect x={x+w} y={y+2} width={28} height={h*0.88} rx="12" fill={color} />
  </g>;
}

function Polo({ x, y, w, h, color, skin }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="8" fill={color} />
    <rect x={x+w/2-12} y={y} width={24} height={18} rx="4" fill={gc("navy")} />
    <circle cx={x+w/2} cy={y+22} r="3" fill="rgba(255,255,255,0.3)" />
    <circle cx={x+w/2} cy={y+34} r="3" fill="rgba(255,255,255,0.3)" />
    <rect x={x-24} y={y+2} width={24} height={h*0.72} rx="12" fill={color} />
    <rect x={x+w} y={y+2} width={24} height={h*0.72} rx="12" fill={color} />
  </g>;
}

function Hoodie({ x, y, w, h, color }) {
  const dark = color + "bb";
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="10" fill={color} />
    <path d={`M${x+w/2-20} ${y+2} Q${x+w/2} ${y-16} ${x+w/2+20} ${y+2}`} fill={dark} />
    <rect x={x+w/2-22} y={y+h*0.6} width={44} height={22} rx="6" fill={dark} />
    <line x1={x+w/2-6} y1={y+10} x2={x+w/2-6} y2={y+30} stroke="rgba(255,255,255,0.3)" strokeWidth="2"/>
    <line x1={x+w/2+6} y1={y+10} x2={x+w/2+6} y2={y+30} stroke="rgba(255,255,255,0.3)" strokeWidth="2"/>
    <rect x={x-28} y={y+2} width={28} height={h*0.82} rx="12" fill={color} />
    <rect x={x+w} y={y+2} width={28} height={h*0.82} rx="12" fill={color} />
  </g>;
}

function Kurta({ x, y, w, h, color, skin }) {
  return <g>
    <rect x={x} y={y} width={w} height={h+30} rx="6" fill={color} />
    <rect x={x+w/2-10} y={y} width={20} height={14} rx="4" fill={skin} />
    <line x1={x+w/2} y1={y+14} x2={x+w/2} y2={y+50} stroke="rgba(255,255,255,0.25)" strokeWidth="1.5"/>
    {[18,30,42].map((d,i)=><circle key={i} cx={x+w/2} cy={y+d} r="2" fill="rgba(255,255,255,0.35)" />)}
    <line x1={x+8} y1={y+h} x2={x+8} y2={y+h+28} stroke={color} strokeWidth="3"/>
    <line x1={x+w-8} y1={y+h} x2={x+w-8} y2={y+h+28} stroke={color} strokeWidth="3"/>
    <rect x={x-28} y={y+2} width={28} height={h*0.9} rx="12" fill={color} />
    <rect x={x+w} y={y+2} width={28} height={h*0.9} rx="12" fill={color} />
  </g>;
}

// BOTTOM STYLES
function Jeans({ x, y, w, h, color }) {
  return <g>
    <rect x={x} y={y} width={w/2-2} height={h} rx="8" fill={color} />
    <rect x={x+w/2+2} y={y} width={w/2-2} height={h} rx="8" fill={color} />
    <rect x={x} y={y} width={w} height={14} rx="4" fill={color} />
    <line x1={x+w/4} y1={y+14} x2={x+w/4} y2={y+h} stroke="rgba(255,255,255,0.15)" strokeWidth="1.5"/>
    <line x1={x+3*w/4} y1={y+14} x2={x+3*w/4} y2={y+h} stroke="rgba(255,255,255,0.15)" strokeWidth="1.5"/>
    {[8,w-14].map((dx,i)=><rect key={i} x={x+dx} y={y} width={6} height={10} rx="2" fill="rgba(255,255,255,0.2)"/>)}
  </g>;
}

function FormalPants({ x, y, w, h, color }) {
  return <g>
    <rect x={x} y={y} width={w/2-2} height={h} rx="6" fill={color} />
    <rect x={x+w/2+2} y={y} width={w/2-2} height={h} rx="6" fill={color} />
    <rect x={x} y={y} width={w} height={12} rx="3" fill={color} />
    <line x1={x+w/4} y1={y+12} x2={x+w/4} y2={y+h} stroke="rgba(255,255,255,0.2)" strokeWidth="1"/>
    <line x1={x+3*w/4} y1={y+12} x2={x+3*w/4} y2={y+h} stroke="rgba(255,255,255,0.2)" strokeWidth="1"/>
  </g>;
}

function Shorts({ x, y, w, h, color }) {
  const sh = h * 0.55;
  return <g>
    <rect x={x} y={y} width={w/2-2} height={sh} rx="8" fill={color} />
    <rect x={x+w/2+2} y={y} width={w/2-2} height={sh} rx="8" fill={color} />
    <rect x={x} y={y} width={w} height={12} rx="4" fill={color} />
  </g>;
}

function TrackPants({ x, y, w, h, color }) {
  const stripe = "rgba(255,255,255,0.25)";
  return <g>
    <rect x={x} y={y} width={w/2-2} height={h} rx="8" fill={color} />
    <rect x={x+w/2+2} y={y} width={w/2-2} height={h} rx="8" fill={color} />
    <rect x={x} y={y} width={w} height={14} rx="4" fill={color} />
    <rect x={x+4} y={y+14} width={5} height={h-14} rx="2" fill={stripe} />
    <rect x={x+w-9} y={y+14} width={5} height={h-14} rx="2" fill={stripe} />
    <rect x={x} y={y+h-12} width={w/2-2} height={12} rx="4" fill="rgba(255,255,255,0.15)" />
    <rect x={x+w/2+2} y={y+h-12} width={w/2-2} height={12} rx="4" fill="rgba(255,255,255,0.15)" />
  </g>;
}

// OUTERWEAR STYLES
function Blazer({ x, y, w, h, color, topColor }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="10" fill={color} />
    <polygon points={`${x+w/2},${y+8} ${x+w/2-22},${y+52} ${x+w/2-6},${y+52}`} fill={topColor} />
    <polygon points={`${x+w/2},${y+8} ${x+w/2+22},${y+52} ${x+w/2+6},${y+52}`} fill={topColor} />
    <rect x={x+14} y={y+h*0.55} width={22} height={10} rx="3" fill="rgba(0,0,0,0.2)" />
    <circle cx={x+w/2} cy={y+h*0.48} r="4" fill="rgba(255,255,255,0.2)" />
    <rect x={x-28} y={y+2} width={28} height={h*0.88} rx="12" fill={color} />
    <rect x={x+w} y={y+2} width={28} height={h*0.88} rx="12" fill={color} />
  </g>;
}

function DenimJacket({ x, y, w, h, color }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="8" fill={color} />
    <polygon points={`${x+w/2},${y+6} ${x+w/2-18},${y+28} ${x+w/2+18},${y+28}`} fill={gc("navy")} />
    <rect x={x+10} y={y+26} width={20} height={16} rx="3" fill="rgba(255,255,255,0.12)" />
    <rect x={x+w-30} y={y+26} width={20} height={16} rx="3" fill="rgba(255,255,255,0.12)" />
    <line x1={x+w/2} y1={y+28} x2={x+w/2} y2={y+h} stroke="rgba(255,255,255,0.2)" strokeWidth="1.5"/>
    <rect x={x-26} y={y+2} width={26} height={h*0.82} rx="12" fill={color} />
    <rect x={x+w} y={y+2} width={26} height={h*0.82} rx="12" fill={color} />
  </g>;
}

function Jacket({ x, y, w, h, color }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="10" fill={color} />
    <rect x={x+w/2-12} y={y} width={24} height={16} rx="4" fill={gc("charcoal")} />
    <line x1={x+w/2} y1={y+16} x2={x+w/2} y2={y+h} stroke="rgba(255,255,255,0.15)" strokeWidth="1.5"/>
    <rect x={x-28} y={y+2} width={28} height={h*0.86} rx="12" fill={color} />
    <rect x={x+w} y={y+2} width={28} height={h*0.86} rx="12" fill={color} />
  </g>;
}

// SHOE STYLES
function Sneakers({ lx, rx, y, color }) {
  return <g>
    <ellipse cx={lx} cy={y+8} rx={20} ry={9} fill={color} />
    <rect x={lx-20} y={y} width={40} height={12} rx="6" fill={color} />
    <rect x={lx-16} y={y+2} width={32} height={4} rx="2" fill="rgba(255,255,255,0.3)" />
    <ellipse cx={rx} cy={y+8} rx={20} ry={9} fill={color} />
    <rect x={rx-20} y={y} width={40} height={12} rx="6" fill={color} />
    <rect x={rx-16} y={y+2} width={32} height={4} rx="2" fill="rgba(255,255,255,0.3)" />
  </g>;
}

function FormalShoes({ lx, rx, y, color }) {
  return <g>
    <ellipse cx={lx} cy={y+8} rx={21} ry={8} fill={color} />
    <rect x={lx-20} y={y+1} width={40} height={10} rx="5" fill={color} />
    <ellipse cx={rx} cy={y+8} rx={21} ry={8} fill={color} />
    <rect x={rx-20} y={y+1} width={40} height={10} rx="5" fill={color} />
  </g>;
}

function Boots({ lx, rx, y, color }) {
  return <g>
    <rect x={lx-18} y={y-22} width={36} height={32} rx="6" fill={color} />
    <ellipse cx={lx} cy={y+8} rx={20} ry={9} fill={color} />
    <rect x={rx-18} y={y-22} width={36} height={32} rx="6" fill={color} />
    <ellipse cx={rx} cy={y+8} rx={20} ry={9} fill={color} />
  </g>;
}

function Sandals({ lx, rx, y, color }) {
  return <g>
    <ellipse cx={lx} cy={y+8} rx={18} ry={7} fill={color} />
    <line x1={lx-14} y1={y+2} x2={lx+14} y2={y+2} stroke={color} strokeWidth="4" strokeLinecap="round"/>
    <ellipse cx={rx} cy={y+8} rx={18} ry={7} fill={color} />
    <line x1={rx-14} y1={y+2} x2={rx+14} y2={y+2} stroke={color} strokeWidth="4" strokeLinecap="round"/>
  </g>;
}

function Cap({ color }) {
  return <g>
    <path d="M72 63 Q100 43 128 63 L126 74 Q100 58 74 74 Z" fill={color} />
    <path d="M98 69 Q126 68 140 78 Q123 81 100 78 Z" fill={color} />
  </g>;
}

function Watch({ color }) {
  return <g>
    <rect x="40" y="215" width="8" height="42" rx="4" fill={color} />
    <circle cx="44" cy="236" r="8" fill="#d8d8d8" stroke={color} strokeWidth="3" />
  </g>;
}

function Chain({ color }) {
  return <g>
    <path d="M86 168 Q100 184 114 168" stroke={color} strokeWidth="3" fill="none" strokeLinecap="round" />
  </g>;
}

// DRESS
function Dress({ x, y, topColor, skin }) {
  return <g>
    <path d={`M${x-36} ${y} Q${x} ${y-14} ${x+36} ${y} L${x+52} ${y+160} Q${x} ${y+176} ${x-52} ${y+160} Z`} fill={topColor} />
    <path d={`M${x-36} ${y} Q${x} ${y-14} ${x+36} ${y}`} stroke={topColor} strokeWidth="8" fill="none"/>
    <path d={`M${x-14} ${y-4} Q${x} ${y+14} ${x+14} ${y-4}`} stroke={skin} strokeWidth="3" fill="none"/>
    <rect x={x-36} y={y+58} width={72} height={8} rx="4" fill="rgba(0,0,0,0.1)"/>
  </g>;
}

// ─── HEAD (gender-specific) ───────────────────────────────
function MaleHead({ skin }) {
  return <g>
    <ellipse cx="100" cy="100" rx="38" ry="44" fill={skin} />
    <ellipse cx="100" cy="62" rx="38" ry="18" fill="#2C1810" />
    <rect x="62" y="62" width="76" height="16" rx="4" fill="#2C1810" />
    <ellipse cx="85" cy="100" rx="5.5" ry="6.5" fill="white" />
    <ellipse cx="115" cy="100" rx="5.5" ry="6.5" fill="white" />
    <circle cx="86" cy="101" r="3.5" fill="#1a0e08" />
    <circle cx="116" cy="101" r="3.5" fill="#1a0e08" />
    <circle cx="87" cy="100" r="1.2" fill="white" />
    <circle cx="117" cy="100" r="1.2" fill="white" />
    <path d="M78 91 Q85 87 92 91" stroke="#2C1810" strokeWidth="2.2" fill="none" strokeLinecap="round"/>
    <path d="M108 91 Q115 87 122 91" stroke="#2C1810" strokeWidth="2.2" fill="none" strokeLinecap="round"/>
    <path d="M97 107 Q100 115 103 107" stroke="rgba(0,0,0,0.2)" strokeWidth="1.5" fill="none"/>
    <path d="M91 120 Q100 127 109 120" stroke="#b06050" strokeWidth="2" fill="none" strokeLinecap="round"/>
    <ellipse cx="62" cy="104" rx="8" ry="10" fill={skin} />
    <ellipse cx="138" cy="104" rx="8" ry="10" fill={skin} />
    <rect x="87" y="132" width="26" height="24" rx="8" fill={skin} />
  </g>;
}

function FemaleHead({ skin }) {
  return <g>
    <ellipse cx="100" cy="98" rx="37" ry="43" fill={skin} />
    <ellipse cx="100" cy="60" rx="40" ry="20" fill="#2C1810" />
    <rect x="58" y="74" width="18" height="78" rx="8" fill="#2C1810" />
    <rect x="124" y="74" width="18" height="78" rx="8" fill="#2C1810" />
    <rect x="60" y="58" width="80" height="20" rx="4" fill="#2C1810" />
    <ellipse cx="85" cy="97" rx="5.5" ry="6.5" fill="white" />
    <ellipse cx="115" cy="97" rx="5.5" ry="6.5" fill="white" />
    <circle cx="86" cy="98" r="3.5" fill="#1a0e08" />
    <circle cx="116" cy="98" r="3.5" fill="#1a0e08" />
    <circle cx="87" cy="97" r="1.2" fill="white" />
    <circle cx="117" cy="97" r="1.2" fill="white" />
    <path d="M79 91 L81 88 M85 90 L85 87 M91 91 L93 88" stroke="#1a0e08" strokeWidth="1.5"/>
    <path d="M109 91 L107 88 M115 90 L115 87 M121 91 L119 88" stroke="#1a0e08" strokeWidth="1.5"/>
    <path d="M78 89 Q85 85 92 89" stroke="#2C1810" strokeWidth="2" fill="none" strokeLinecap="round"/>
    <path d="M108 89 Q115 85 122 89" stroke="#2C1810" strokeWidth="2" fill="none" strokeLinecap="round"/>
    <path d="M97 105 Q100 112 103 105" stroke="rgba(0,0,0,0.2)" strokeWidth="1.3" fill="none"/>
    <path d="M90 118 Q96 113 100 114 Q104 113 110 118 Q104 124 100 124 Q96 124 90 118Z" fill="#E8697A"/>
    <ellipse cx="63" cy="102" rx="7" ry="9" fill={skin} />
    <ellipse cx="137" cy="102" rx="7" ry="9" fill={skin} />
    <circle cx="63" cy="112" r="3.5" fill="#c9a96e" />
    <circle cx="137" cy="112" r="3.5" fill="#c9a96e" />
    <rect x="88" y="130" width="24" height="26" rx="8" fill={skin} />
  </g>;
}

// ─── Main Avatar ──────────────────────────────────────────
export default function Avatar({ user, outfit, wardrobeItems }) {
  const skinTone = user?.skin_tone || "medium";
  const skin = SKIN[skinTone] || SKIN.medium;
  const gender = user?.gender || "neutral";

  // Priority 1: Use explicit AI render instructions for precision
  const aiRender = outfit?.avatar_render;

  let topStyle, topColor, bottomStyle, bottomColor, shoeStyle, shoeColor, accessoryStyle, accessoryColor;

  if (aiRender) {
    topStyle = aiRender.top_type || "tshirt";
    topColor = gc(aiRender.top_color);
    bottomStyle = aiRender.bottom_type || "jeans";
    bottomColor = gc(aiRender.bottom_color);
    shoeStyle = aiRender.shoes_type || "sneaker";
    shoeColor = gc(aiRender.shoes_color);
    accessoryStyle = aiRender.accessory_type || "none";
    accessoryColor = gc(aiRender.accessory_color);
  } else {
    // Priority 2: Fallback to database item matching logic
    const ids = outfit?.item_ids || [];
    const findItem = (cats) =>
      wardrobeItems?.find(i => ids.includes(i.id) &&
        cats.some(c => (i.category?.name || i.category || "").toLowerCase().includes(c.toLowerCase())));

    const topItem    = findItem(["Tops","Activewear"]);
    const bottomItem = findItem(["Bottoms"]);
    const shoeItem   = findItem(["Shoes"]);
    const outerItem  = findItem(["Outerwear"]);

    topStyle    = (outerItem ? outerItem.style : (topItem?.style || "tshirt")).toLowerCase();
    topColor    = gc(outerItem ? outerItem.color : topItem?.color);
    bottomStyle = (bottomItem?.style || "jeans").toLowerCase();
    bottomColor = gc(bottomItem?.color);
    shoeStyle   = (shoeItem?.style || "sneakers").toLowerCase();
    shoeColor   = gc(shoeItem?.color) || "#1c1c1c";
    accessoryStyle = "none";
    accessoryColor = gc("charcoal");
  }

  // Layout coordinates
  const torsoX = 56, torsoY = 152, torsoW = 88, torsoH = 106;
  const legX = 58, legY = 256, legW = 84, legH = 128;
  const shoeY = 370;

  const renderTop = () => {
    const style = normalizeStyle(topStyle);
    if (style.includes("hoodie")) return <Hoodie x={torsoX} y={torsoY} w={torsoW} h={torsoH} color={topColor} />;
    if (style.includes("tshirt") || style.includes("tee")) return <TShirt x={torsoX} y={torsoY} w={torsoW} h={torsoH} color={topColor} skin={skin} />;
    if (style.includes("polo")) return <Polo x={torsoX} y={torsoY} w={torsoW} h={torsoH} color={topColor} skin={skin} />;
    if (style.includes("buttonup") || style.includes("dressshirt") || style === "shirt") return <Shirt x={torsoX} y={torsoY} w={torsoW} h={torsoH} color={topColor} skin={skin} />;
    if (style.includes("kurta")) return <Kurta x={torsoX} y={torsoY} w={torsoW} h={torsoH} color={topColor} skin={skin} />;
    if (style.includes("blazer")) return <Blazer x={torsoX} y={torsoY} w={torsoW} h={torsoH} color={topColor} topColor="#eee" />;
    if (style.includes("denimjacket")) return <DenimJacket x={torsoX} y={torsoY} w={torsoW} h={torsoH} color={topColor} />;
    if (style.includes("jacket") || style.includes("coat")) return <Jacket x={torsoX} y={torsoY} w={torsoW} h={torsoH} color={topColor} />;
    return <TShirt x={torsoX} y={torsoY} w={torsoW} h={torsoH} color={topColor} skin={skin} />;
  };

  const renderBottom = () => {
    const style = normalizeStyle(bottomStyle);
    if (style.includes("formal") || style.includes("trouser") || style.includes("dresspant") || style.includes("chino"))
      return <FormalPants x={legX} y={legY} w={legW} h={legH} color={bottomColor} />;
    if (style.includes("short")) return <Shorts x={legX} y={legY} w={legW} h={legH} color={bottomColor} />;
    if (style.includes("track") || style.includes("jogger"))
      return <TrackPants x={legX} y={legY} w={legW} h={legH} color={bottomColor} />;
    return <Jeans x={legX} y={legY} w={legW} h={legH} color={bottomColor} />;
  };

  const renderShoes = () => {
    const lx = 80, rx = 120;
    const style = normalizeStyle(shoeStyle);
    if (style.includes("boot")) return <Boots lx={lx} rx={rx} y={shoeY} color={shoeColor} />;
    if (style.includes("formal") || style.includes("oxford") || style.includes("loafer"))
      return <FormalShoes lx={lx} rx={rx} y={shoeY} color={shoeColor} />;
    if (style.includes("sandal")) return <Sandals lx={lx} rx={rx} y={shoeY} color={shoeColor} />;
    return <Sneakers lx={lx} rx={rx} y={shoeY} color={shoeColor} />;
  };

  const renderAccessory = () => {
    const style = normalizeStyle(accessoryStyle);
    if (style.includes("cap")) return <Cap color={accessoryColor} />;
    if (style.includes("watch")) return <Watch color={accessoryColor} />;
    if (style.includes("chain")) return <Chain color={accessoryColor} />;
    return null;
  };

  return (
    <div className="avatar-container">
      <div className={`avatar-frame ${outfit ? "has-outfit" : ""}`}>
        <svg viewBox="0 0 200 400" xmlns="http://www.w3.org/2000/svg" className="avatar-svg">
          <ellipse cx="100" cy="396" rx="44" ry="7" fill="rgba(0,0,0,0.15)" />

          {outfit ? (
            <>
              {renderBottom()}
              {renderTop()}
              {renderShoes()}
              {renderAccessory()}
            </>
          ) : (
            <>
              <TShirt x={torsoX} y={torsoY} w={torsoW} h={torsoH} color="#4a5568" skin={skin} />
              <Jeans  x={legX}   y={legY}   w={legW}   h={legH}   color="#2d3a4a" />
              <Sneakers lx={80} rx={120} y={shoeY} color="#303030" />
            </>
          )}

          {(gender === "female") ? <FemaleHead skin={skin} /> : <MaleHead skin={skin} />}
        </svg>
      </div>
    </div>
  );
}
