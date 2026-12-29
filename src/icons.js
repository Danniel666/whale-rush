"use strict";
// 每张图标最多 18×18 格，四周留一格描边。顺序与技能、组合技一致。
const skillSprites = (() => {
  const colors = {
    K: ink,
    W: white,
    S: "#b8dfff",
    s: "#6687bd",
    d: "#384b81",
    L: "#fff5ae",
    Y: yellow,
    o: "#ff9e37",
    b: "#be542a",
    p: "#ffb5cb",
    R: pink,
    r: "#de285a",
    m: "#912558",
    H: "#bafff3",
    A: mint,
    a: "#15c4b0",
    t: "#117a93",
    I: "#acf5ff",
    B: "#5ad3ff",
    u: "#2594ed",
    n: "#3156bb",
    P: "#edd6ff",
    V: lilac,
    v: "#9252e9",
    h: "#6438b0",
  };
  const tiles = [
    // 双管齐射
    `
   LY
  WLYo
 WLYYYo     LY
 LYoooob   WLYo
 Yoooobb  WLYYYo
 KKKKKKK  LYoooob
 WLYYYob  Yoooobb
 Yoooobb  KKKKKKK
 WLYYYob  WLYYYob
 LWLYYob  Yoooobb
 LWLYYob  WLYYYob
 LLYYYob  LWLYYob
 YYoooob  LWLYYob
WLLYYYYob LLYYYob
 Yoooobb  YYoooob
         WLLYYYYob
          Yoooobb`,
    // 增压弹头
    `
       R      pWW
  W    p    pWWWR
 WpW    p  WppRRR
  W       WpRRRrm
         SWRRRrrm
        WdSRRrrm
       WpSsSrrm
  p   WpRRdsSm
   R WpRRRRds
    WpRRRRrr   p
   WSRRRRrr     R
  WpdSRRrr   p
 pWRRdsrm   pWp
  pRRrds     p
 p mrrm
R  pm   p
  R      R`,
    // 极速装填
    `
   WLYo  WLYo
    WLYo  WLYo
  L  WLYo  WLYo
      WLYo  WLYo
 YYY   WLYo  WLYo
        WLYo  WLYo
WLLLL   WLLY  WLLY
        LYYo  LYYo
 YYY   LYYo  LYYo
      LYYo  LYYo
  o  LYYo  LYYo
    LYYo  LYYo
   LYYo  LYYo`,
    // 穿甲弹
    `
    WSs     WSs
    SSd     SSd
    Ssd     Ssd
    ssd   WH  d
 A  ddK    WHH
           WHHH
  HHHHHHHHHHHHAAA
WWWWWWWWWWWWWWWWHA
  AAAAAAAAAAAAAaa
    ddK    AAat
    ssd    Aat
    Ssd   At  d
    SSd     Ssd
    ssd     SSd
    dd      ssd`,
    // 月轮飞刃
    `
       WHAAA
     WWHHa
   WWHHa      H
  WHHHa       H
 WHHHa       HWH
 WHAat      HWWWH
WHHAt        HWH
WHAAa         H
WHAAat        H
WHHAAa
 HHHAAa          H
 WHHAAAaa       HA
  WHHAAAAaa   HAa
   WHHHAAAAAAAAa
    WHHHHAAAAat
      WWHHaaa`,
    // 连锁闪电
    `
        WPPPPPPV
       WPPVVVVv
      WPPVVVVv
  V  WPPVVVVv
  W WPPVVVVv   P
   WPPVVVv    V
  WPPVVVv
 WPPVVVvWWWWWWWP
WPPPPPPPPPPPPVV
VvvvvvVPPPVVVv
      WPVVVVv
     WPVVVVv   V
 P  WPVVVVv   PWP
   WPVVVv      V
  WPVVv
 WPVv
 WV
 W`,
    // 潮汐脉冲
    `
        WI
       WIIB
       WIBB
      WIBBBu
     WIBBBBBu
    WIWBBBBuun
 B  IWWBBBBuun  B
I   IBBBBBuuun   I
B    IBBuuuBn    B
u   B nnuuBn B   u
   W          W
 B  IB      BI  B
  u   IIBBII   u
I    u      u    I
 BII        IIBBI
  uBBIIIIIIIBBu
    uuuBBuuun`,
    // 鲸尾加速
    `
             WHHAA
           WHAAat
          WHAAat
    HH   WHAAAat
        WHAAAAat
 AAHH  WHAAAAat
       HHHAAat
     HHHAAaat
    HHHHAAa
WWHH HAAaaat
      HHHAAaat
       HHAAAAat
  AAA   HHHAAAat
         HHHAAat
          HHAAAat
     aa     HHAaat
              Aaat`,
    // 海港补给
    `
     WSSSSSSW
    WSsssssssS
    Ss      sd
  ppppppppppppRR
 pWWRRRRRRRRRRRRr
pWWRRRRWWWWRRRRRrr
pWRRRRRWWWWRRRRRrr
pRRRRRRWWWWRRRRRrr
pRRRWWWWWWWWWWRRrr
pRRRWWWWWWWWWWRRrr
RrrrWWWWWWWWWWrrrm
RrrrSSSWWWWSSSrrrm
RrrrmrrWWWWrrrrmrm
prrrmrrWWWWrrrrmrm
 RrrrrrSSSSrrrrrm
  mmmmmmmmmmmmmm`,
    // 磁力背包
    `
            H
     A     HWA
    HWA     A
     a
 WSSSS   WSSSS
 WWSSs   WWSSs
 SSssd   SSssd
 KKKKK   KKKKK
 PPVVv   PPVVv
 PWVVv   PWVVv
 PWVVv   PVVvv
 PPVVv   PVvvh
 PVVVv   PVvvh
  PVVVvPPVvvh
  PPVVVVVvvvh
   PVVVVvvvh
    vvvvvhh
      hhh`,
    // 鲸脂修复
    `
   pppp    pppp
 pWWppRR  pppRRRr
 pWppRRRppRRRRRRr
pWppRRRRRRRRRRRRrr
pWpRRRWWRRRRRRRRrr
pRRRRRWWRRRRRRRRrr
pRRRRWWWWRRRWRRRrr
pWWWWWrrWRRWWWRRrr
 RrrrRRRWRWWrWWWS
  RRRRRRWWWrrrrm
   RRRRRRWrrrmm
    RRRRRRrrrm
     RRRRrrrm
      Rrrrmm
       rrmm
        mm`,
    // 弹跳分裂
    `
            Y
      Y     L   W
 L    L    W   L
  WL   W  W   Y
    L  L  L      Y
     Y L W    LLY
       WWW  WL
   o  WWWWWW
     oWWWLL  WLYYo
    YWWY L    L
   LWWY  Y     Y
  WLWY    o  L  o
 WLWYo       W
 WLoo      LWWWL
 Yob         W
 b           L`,
    // 风暴雷云
    `
       WPPP
     WWPPVVVv
    WPPVVVVVVv
   WPPVVVVVVVVv
 WPPVVVVVVVVVVVV
WPVVVVVVVVVVVVVVv
PVVVVVVVVVVVVvVVvh
VvvVVVVvvVVVvvvvvh
 vvvvvvPPPPPPVvvh
  hhhhPWWWWPvhvh
     WPWWPv
  I WPPVPWWWWP  I
 B  PWWWWWWPv  B
       WPVv
      WPVv  I
     WPv   B
    WP
    W`,
    // 冰晶月轮
    `
      WWIIBBB
    WWIIBu
   WIIBu      B
  WIIBu        B
 WIIB    I     IB
 WIIB I  I  I   IB
WIIB   I I I     B
WIu     IWI      u
IB   IWWWWWWWI   n
u       IWI     BI
n      I I I   uIW
B     I  I  I BIIW
 IB      I    BIW
  B          BIW
   B       uBIW
         uBIIW
      BBBIIW`,
    // 鲸尾漩涡
    `
WHH           HHW
 HAAAH     HAAAA
 WHAAAAH HAAAAat
  WHAAAAAAAAAat
  HHHAAAAAAAatt
   HHHaAAAAatt
      aAAAAa
 H    aAAAat    H
  A   aAAAat   A
 H   atAAat     H
H   HAaaat  a    A
AH   HHHAAaaa   HA
 aAHH         HAa
   aAAHHHHHHAAa
  H  taaaaaat
   AH      HAA
     aAAAaat
       ttt`,
  ];
  return tiles.map((tile) => {
    const rows = tile.slice(1).split("\n");
    const x = floor((20 - max(...rows.map((row) => row.length))) / 2);
    const y = floor((20 - rows.length) / 2);
    return image(20, 20, () => {
      for (const outline of [true, false]) {
        rows.forEach((row, j) => {
          for (let i = 0; i < row.length; i++) {
            const color = colors[row[i]];
            if (!color) continue;
            if (outline) {
              box(x + i - 1, y + j, 3, 1, ink);
              box(x + i, y + j - 1, 1, 3, ink);
            } else box(x + i, y + j, 1, 1, color);
          }
        });
      }
    });
  });
})();

function skillIcon(j, x, y, size) {
  stamp(skillSprites[j], x - size / 2, y - size / 2, size, size);
}
