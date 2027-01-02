// 拼图工坊 · 矢量画框。坐标和颜色由同一套参数驱动缩略图、预览和导出。
window.StudioFrames = (() => {
  "use strict";

  const groups = {
    sweet: "可爱甜系", east: "东方古风", tech: "帅气机能", noir: "性感暗调",
    classicArt: "欧式古典", dream: "梦幻仙气", fresh: "日系清新", vintage: "复古信笺",
    snow: "雪景清冷", melancholy: "忧郁低饱和", japaneseMuted: "低饱和日系", dark: "暗黑氛围"
  };
  const frames = {
    cream: "奶油裱花", pearl: "珍珠串", lace: "蕾丝花边",
    jade: "金线回廊", bamboo: "竹节", ruyi: "如意云头",
    ruler: "银色标尺", rivet: "金属铆钉", mech: "机械切角",
    chain: "锁链", velvetRose: "蔷薇花环",
    baroque: "巴洛克雕花", gilded: "鎏金浮雕", oil: "油画框",
    orbit: "星月轨迹", prism: "虹彩水晶", washi: "和纸胶带", letter: "复古信纸"
  };
  const shapes = {
    frosted: "奶油花边", bunny: "兔耳", moon: "月洞窗", begonia: "海棠窗",
    fan: "团扇", chamfer: "机甲切角", shield: "盾形", gothic: "哥特尖拱",
    arch: "圆拱门", cameo: "洛可可花窗", cloud: "绵云", torn: "撕纸边"
  };
  const patterns = {
    gingham: "奶油格", tinyBerry: "草莓糖", crochet: "钩花蕾丝",
    ripples: "青海波", crackle: "冰裂纹", vines: "缠枝莲", lattice: "菱花窗格",
    mesh: "金属网格", carbon: "碳纤维", glitch: "故障条纹",
    diamonds: "暗红菱纹", silk: "丝绸褶皱", blackLace: "暗花蕾丝",
    damask: "宫廷壁纸", brocade: "织锦纹", herring: "人字织纹",
    streak: "流星雨", gauze: "薄纱", stars: "星芒",
    petals: "落樱", herb: "手绘花草", notebook: "细格纹", paper: "旧纸纤维", post: "邮戳"
  };
  const patternGroups = {
    sweet: ["gingham","tinyBerry","crochet"],
    east: ["ripples","crackle","vines","lattice"],
    tech: ["mesh","carbon","glitch"],
    noir: ["diamonds","silk","blackLace"],
    classicArt: ["damask","brocade","herring"],
    dream: ["streak","gauze","stars"],
    fresh: ["petals","herb","notebook"],
    vintage: ["paper","post"]
  };
  const corners = {
    bow: "蝴蝶结", berry: "草莓", bear: "小熊", fret: "回纹角花", lotus: "莲花",
    auspice: "祥云", target: "瞄准框", barcode: "条形码", rose: "玫瑰", thorn: "荆棘",
    scroll: "卷草", lily: "鸢尾花", gem: "水晶", feather: "羽毛", blossom: "樱花", mount: "纸质相角"
  };
  const materials = {
    matte: "哑光", metal: "金属", foil: "烫金", velvet: "丝绒", paper: "纸张", glass: "磨砂玻璃"
  };
  const categories = {
    sweetEast: { label: "甜系与古风", types: ["cream", "pearl", "lace", "jade", "bamboo", "ruyi"] },
    techDark: { label: "机能与暗调", types: ["ruler", "rivet", "mech", "chain", "velvetRose"] },
    artDream: { label: "古典与梦幻", types: ["baroque", "gilded", "oil", "orbit", "prism"] },
    freshPaper: { label: "清新与复古", types: ["washi", "letter"] }
  };

  // 颜色依次为底色、饰线、纹样、角饰和内框。角标位按左上、右上、左下、右下排列。
  const recipes = [
    ["sweet", "草莓奶霜", "cream", "frosted", "gingham", "bow", "matte", "ffdfdf d85876 f592a1 e86586 fffaf0", 18, 3],
    ["sweet", "蜜糖小熊", "pearl", "bunny", "tinyBerry", "bear", "paper", "ffeac9 b06644 e7946a ba7142 fff9e9", 21, 12],
    ["east", "烟雨月窗", "jade", "moon", "ripples", "fret", "matte", "133e41 dcbc83 519184 e5bc75 f3d395", 24],
    ["east", "海棠春晓", "ruyi", "begonia", "vines", "lotus", "paper", "efe5d2 9e4a3d be9971 b84249 fff4da", 20],
    ["tech", "蓝焰机能", "ruler", "chamfer", "mesh", "target", "metal", "132338 78c6ff 6288a9 d0e4f3 5faee5", 17],
    ["tech", "钛银序列", "mech", "shield", "carbon", "barcode", "metal", "bec7c8 17252f 46616c 15242d f2fc46", 18, 9],
    ["noir", "夜色玫瑰", "velvetRose", "ellipse", "blackLace", "rose", "velvet", "4f1125 e1b17d a6556d b12848 dfa970", 18],
    ["noir", "午夜荆棘", "chain", "gothic", "diamonds", "thorn", "velvet", "201b2d c7b5cf 894265 d38da8 94324f", 26],
    ["classicArt", "鎏金回廊", "baroque", "arch", "brocade", "scroll", "foil", "483224 e6c27b b58e56 f1c479 f2da9b", 26],
    ["classicArt", "鸢尾宫廷", "gilded", "cameo", "damask", "lily", "foil", "234653 f4dc9c 739695 f2cd74 e5ba68", 20],
    ["dream", "月光羽笺", "orbit", "cloud", "streak", "feather", "glass", "293967 ffe7ae 94afd8 fff1cc e5dafa", 24, 9],
    ["dream", "极光晶屿", "prism", "chamfer", "stars", "gem", "glass", "d9ecf9 5b7faf a08cd6 7999d9 f9fdff", 18],
    ["fresh", "樱花手帐", "washi", "torn", "herb", "blossom", "paper", "fff9eb 908a62 96ac77 ea849b ffffff", 20, 6],
    ["vintage", "午后信笺", "letter", "rect", "paper", "mount", "paper", "e0c598 815334 936340 633d2c fff5df", 20]
  ];
  const defaults = {
    material: "matte", trimColor: "#ae804c", corner: "none", cornerSize: 18,
    cornerOpacity: 100, cornerColor: "#b47a46", cornerMirror: true, cornerMask: 15,
    innerMode: "decorative", innerFit: "safe"
  };

  const rgb = hex => [1,3,5].map(i => parseInt(hex.slice(i,i+2),16));
  const hex = channels => "#" + channels.map(v => Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,"0")).join("");
  function mix(a,b,t) {
    const other = rgb(b);
    return hex(rgb(a).map((v,i) => v + (other[i]-v)*t));
  }
  const luminance = color => {
    const [r,g,b] = rgb(color);
    return (r*0.299 + g*0.587 + b*0.114) / 255;
  };
  const presets = recipes.map(([group,name,type,innerShape,patternType,corner,material,colors,cornerSize,cornerMask=15]) => {
    const [color,trimColor,patternColor,cornerColor,fillColor] = colors.split(" ").map(c => "#"+c);
    const bg = mix(color,luminance(color)<0.45 ? "#090c16" : "#ffffff",0.52);
    const radius = group === "sweet" ? 48 : group === "tech" ? 2 : 14;
    return {
      id:"studio-"+type, name, group,
      layout:{padding:24,gap:22,radius,bottomPadding:0},
      border:{
        type, color, trimColor, material, corner, cornerSize, cornerMask, cornerColor, innerShape,
        cornerMirror: corner !== "bear",
        thickness:type==="letter" ? 52 : 76, patternType, patternColor, patternSize:group==="tech" ? 28 : 46,
        innerFrame:{enabled:true,width:group==="sweet" ? 22 : 11,fillColor,borderColor:trimColor}
      },
      background:{type:"color",color:bg,bgPattern:{enabled:true,type:patternType,color:mix(bg,patternColor,0.45),size:44,density:44}},
      shadow:{enabled:true,color:"#201c23",opacity:0.16,blur:14,offsetX:0,offsetY:5}
    };
  });

  // 仅追加子路径，不重置当前路径，供相框挖空、图片裁剪、羽化和印章蒙版复用。
  function trace(ctx,shape,x,y,w,h) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(w/100,h/100);
    const corner = Math.min(0.14*w,0.14*h);
    const dx = corner*100/w, dy = corner*100/h;
    let px,py;
    const move = (a,b) => { ctx.moveTo(a,b); px=a; py=b; };
    const line = (a,b) => { ctx.lineTo(a,b); px=a; py=b; };
    // 浏览器根据裁剪区细分贝塞尔曲线时，分块蒙版和整图可能相差半个像素。
    // 按输出尺度固定细分点，使二者在同一像素位置收边。
    const matrix = ctx.getTransform();
    const scale = Math.max(Math.hypot(matrix.a,matrix.b), Math.hypot(matrix.c,matrix.d));
    const curve = (a,b,c,d,e,f) => {
      const bend = Math.max(Math.hypot(px-2*a+c,py-2*b+d), Math.hypot(a-2*c+e,b-2*d+f));
      const steps = Math.max(8, Math.ceil(Math.sqrt(10 * scale * bend)));
      for (let i=1; i<=steps; i++) {
        const t=i/steps, u=1-t;
        ctx.lineTo(px*u*u*u+3*a*t*u*u+3*c*t*t*u+e*t*t*t, py*u*u*u+3*b*t*u*u+3*d*t*t*u+f*t*t*t);
      }
      px=e;py=f;
    };
    switch (shape) {
      case "moon":
        move(50+Math.min(w,h)*50/w,50);
        ctx.ellipse(50,50,Math.min(w,h)*50/w,Math.min(w,h)*50/h,0,0,Math.PI*2);
        break;
      case "frosted":
        move(15,0.7);
        for(let i=0;i<4;i++) {
          for(let j=15;j<85;j+=5) curve(j+1,0,j+4,0,j+5,0.7);
          curve(94,0.7,99.3,6,99.3,15);
          ctx.translate(100,0); ctx.rotate(Math.PI/2);
          px=15;py=0.7;
        }
        break;
      case "bunny":
        move(13,26); curve(1,-4,22,-11,31,19); curve(41,16,59,16,69,19);
        curve(78,-11,99,-4,87,26); curve(109,45,104,91,75,97);
        curve(64,101,36,101,25,97); curve(-4,91,-9,45,13,26);
        break;
      case "begonia":
        move(50,0);
        for(let i=0;i<4;i++) {
          curve(63,0,73,7,76,16); curve(77,21,79,23,84,24); curve(93,27,100,37,100,50);
          ctx.translate(100,0); ctx.rotate(Math.PI/2);
          px=50;py=0;
        }
        break;
      case "fan":
        move(50,0); curve(78,0,100,18,100,47); curve(100,78,77,89,58,93);
        curve(54,94,52,95,50,100); curve(48,95,46,94,42,93);
        curve(23,89,0,78,0,47); curve(0,18,22,0,50,0);
        break;
      case "chamfer":
        move(dx,0); line(100,0); line(100,100-dy); line(100-dx,100); line(0,100); line(0,dy);
        break;
      case "shield":
        move(dx,0); line(100-dx,0); line(100,dy); line(100,78);
        line(80,91); line(50,100); line(20,91); line(0,78); line(0,dy);
        break;
      case "gothic":
        move(0,100); line(0,44); curve(0,18,31,11,50,0); curve(69,11,100,18,100,44); line(100,100);
        break;
      case "arch": {
        const rise = Math.min(50,w*50/h);
        move(0,100); line(0,rise); ctx.ellipse(50,rise,50,rise,0,Math.PI,Math.PI*2); line(100,100);
        break;
      }
      case "cameo":
        move(50,0);
        for(let i=0;i<4;i++) {
          curve(64,0,68,11,80,8); curve(79,15,85,21,92,20); curve(89,32,100,36,100,50);
          ctx.translate(100,0); ctx.rotate(Math.PI/2);
          px=50;py=0;
        }
        break;
      case "cloud":
        move(50,0);
        for(let i=0;i<4;i++) {
          curve(57,0,63,1,68,6); curve(84,1,99,16,94,32); curve(99,37,100,43,100,50);
          ctx.translate(100,0); ctx.rotate(Math.PI/2);
          px=50;py=0;
        }
        break;
      case "torn": {
        const random = seeded(625);
        move(0,0);
        for(let i=0;i<4;i++) {
          for(let k=1;k<80;k++) line(k*1.25,random()*1.25);
          line(100,0); ctx.translate(100,0); ctx.rotate(Math.PI/2);
        }
        break;
      }
    }
    ctx.closePath();
    ctx.restore();
  }

  function seeded(seed) {
    return () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  }
  function path(ctx,d,fill,stroke,width=1) {
    const p = new Path2D(d);
    if (fill) { ctx.fillStyle = fill; ctx.fill(p); }
    if (stroke) { ctx.lineWidth = width; ctx.strokeStyle = stroke; ctx.stroke(p); }
  }
  function dot(ctx,x,y,r,color) {
    ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fillStyle=color; ctx.fill();
  }
  function place(ctx,x,y,scale,angle,draw) {
    ctx.save(); ctx.translate(x,y); ctx.scale(scale,scale); ctx.rotate(angle); draw(); ctx.restore();
  }
  function flower(ctx,x,y,r,color,center) {
    place(ctx,x,y,r/20,0,() => {
      for(let i=0;i<5;i++) {
        path(ctx,"M0 0 Q-14 -10 -4 -20 L0 -17 L4 -20 Q14 -10 0 0",color);
        ctx.rotate(2*Math.PI/5);
      }
      dot(ctx,0,0,4,center);
    });
  }
  const star = "M0-20 Q2-2 14 0 Q2 2 0 20 Q-2 2-14 0 Q-2-2 0-20Z";
  const leaf = "M0 0 Q-4-17 12-23 Q16-7 0 0Z";
  const fleur = "M0 22 Q-2 6-13 8 Q-26 2-18-9 Q-7-14-4 3 Q-2-1-8-14 L0-28 L8-14 Q2-1 4 3 Q7-14 18-9 Q26 2 13 8 Q2 6 0 22Z";


  // 平铺纹样只生成一个离屏单元。随机种子固定，预览和高清导出保持相同排布。
  const tileCache = new Map();
  function paintTile(ctx,type,c) {
    const random = seeded(814);
    const stroke = (d,width=2) => path(ctx,d,null,c,width);
    const fill = d => path(ctx,d,c);
    const dots = (count,max) => {
      for(let i=0;i<count;i++) dot(ctx,random()*100,random()*100,random()*max,c);
    };
    ctx.lineJoin = ctx.lineCap = "round";
    ctx.fillStyle = c;
    switch(type) {
      case "gingham":
        ctx.globalAlpha=0.45; ctx.fillRect(0,0,47,100); ctx.fillRect(0,0,100,47);
        ctx.globalAlpha=0.9; ctx.fillRect(19,19,10,10);
        stroke("M69 73h10m-5-5v10",4);
        break;
      case "tinyBerry":
        for(const [x,y] of [[25,25],[75,75]]) place(ctx,x,y,0.6,-0.25,()=>{
          fill("M0 28 Q-38-10 -14-14 Q0-10 14-14 Q38-10 0 28 M0-14l-12-9 10 2 2-7 4 7 10-1Z");
          ctx.globalCompositeOperation="destination-out";
          for(const [a,b] of [[-10,-3],[7,-3],[0,9]]) dot(ctx,a,b,2.5,c);
        });
        flower(ctx,75,25,8,c,c); flower(ctx,25,75,8,c,c);
        break;
      case "crochet":
        for(let i=0;i<12;i++) place(ctx,50,50,1,i*Math.PI/6,()=>{
          stroke("M0-9 Q-18-30 0-44 Q18-30 0-9Z",2.2); dot(ctx,0,-48,2,c);
        });
        stroke("M0 0 Q32 0 50 50 T100 100 M0 100 Q0 68 50 50 T100 0");
        break;
      case "ripples":
        for(let j=0;j<=3;j++) for(let x=-50+(j%2)*50;x<=150;x+=100) {
          for(let r=10;r<=50;r+=10) {
            ctx.beginPath();
            ctx.arc(x,50+j*25,r,Math.PI*1.16,Math.PI*1.84);
            ctx.strokeStyle=c; ctx.lineWidth=2.25; ctx.stroke();
          }
        }
        break;
      case "crackle":
        stroke("M0 17 19 23 36 3 36 0M19 23 15 55 41 70 62 39 50 17 36 3M0 81 15 55M41 70 36 100M41 70 73 85 100 81M73 85 86 47 62 39M86 47 100 17M50 17 86 0M86 100 73 85");
        break;
      case "vines":
        stroke("M0 50C48 50 25 0 50 0 S52 50 100 50M0 50C48 50 25 100 50 100 S52 50 100 50");
        fill("M50 68Q25 64 25 43Q36 44 50 61Q38 45 50 28Q62 45 50 61Q64 44 75 43Q75 64 50 68");
        fill("M18 49Q-3 38 4 28Q15 30 18 49M82 51Q103 62 96 72Q85 70 82 51");
        break;
      case "lattice":
        stroke("M0 0 100 100M100 0 0 100 M0 50 50 0 100 50 50 100Z M25 25H75V75H25Z",2.8);
        dot(ctx,50,50,5,c); break;
      case "mesh":
        stroke("M0 0H100V100H0ZM0 50H100M50 0V100",2);
        stroke("M0 0H100V100H0Z",3); dot(ctx,50,50,3,c); break;
      case "carbon":
        for(let y=0;y<4;y++) for(let x=0;x<4;x++) {
          ctx.globalAlpha=(x+y)%2 ? 0.9 : 0.36;
          for(let k=0;k<4;k++) ctx.fillRect(x*25+k*6,y*25,4.5,24);
        }
        break;
      case "glitch":
        for(let i=0;i<28;i++) {
          ctx.globalAlpha=random(); ctx.fillRect(74*random(),100*random(),2+random()*24,1+random()*5);
        }
        break;
      case "diamonds":
        stroke("M0 0 50 100 100 0 M0 100 50 0 100 100",3);
        fill("M50 28 61 50 50 72 39 50Z"); break;
      case "silk":
        for(let i=-30;i<=130;i+=4) {
          ctx.globalAlpha=0.18+0.8*Math.pow(Math.sin(i*Math.PI/50),4);
          ctx.beginPath(); ctx.moveTo(i,0);ctx.bezierCurveTo(i+49,32,i-49,68,i,100);
          ctx.strokeStyle=c; ctx.lineWidth=4.2;ctx.stroke();
        }
        break;
      case "blackLace":
        stroke("M0 0 100 100 M0 100 100 0 M0 50 50 0 100 50 50 100Z",2.3);
        for(let j=0;j<4;j++) place(ctx,50,50,1,j*Math.PI/2,()=>{
          fill("M0-5 Q-18-16 0-36 Q18-16 0-5");
          stroke("M0-43Q-38-16 0-1 Q38-16 0-43");
          dot(ctx,0,-47,2,c);
        });
        break;
      case "damask":
        place(ctx,50,45,1,0,()=>fill(fleur));
        stroke("M50 0C50 16 0 7 7 52Q18 84 50 100Q82 84 93 52C100 7 50 16 50 0",3);
        fill("M47 87Q17 75 18 54Q40 62 47 87M53 87Q83 75 82 54Q60 62 53 87");
        break;
      case "brocade":
        stroke("M0 50 50 0 100 50 50 100Z");
        for(let i=0;i<4;i++) place(ctx,50,50,1,i*Math.PI/2,()=>{
          fill("M0-4Q-18-20 0-38Q18-20 0-4"); dot(ctx,17,17,4,c);
        });
        break;
      case "herring":
        for(let i=-25;i<105;i+=10) stroke("M0 "+i+"l25 24 25-24 25 24 25-24",4);
        break;
      case "streak":
        fill("M12 53 73 4 15 57 M42 97 99 50 45 100");
        place(ctx,14,55,0.47,0,()=>fill(star)); dots(10,1.7); break;
      case "gauze":
        for(let i=-80;i<=110;i+=5) {
          ctx.globalAlpha=0.5+0.46*Math.sin(i*Math.PI/25);
          stroke("M"+i+" 0l80 100 M"+(i+60)+" 0l-50 100",1.6);
        }
        break;
      case "stars":
        place(ctx,28,28,1,0,()=>fill(star));place(ctx,73,68,0.6,0,()=>fill(star));dots(12,1.7); break;
      case "petals":
        flower(ctx,30,32,19,c,c);
        fill("M77 61Q55 75 65 85L70 81L75 86Q85 79 77 61M19 74Q37 67 39 79Q33 88 19 74");
        break;
      case "herb":
        stroke("M17 79Q31 50 54 34M70 86Q78 74 86 53");
        fill("M23 68Q7 57 19 44Q29 50 23 68M29 61Q41 46 54 56Q46 69 29 61M76 76Q96 63 95 78Q89 85 76 76");
        flower(ctx,53,30,14,c,c); dot(ctx,86,51,4,c);break;
      case "notebook":
        stroke("M0 0H100V100H0Z M0 50H100 M50 0V100",1.65);break;
      case "post":
        stroke("M20 43a26 26 0 1 0 52 0a26 26 0 1 0-52 0M25 43a21 21 0 1 0 42 0a21 21 0 1 0-42 0");
        for(let i=0;i<3;i++) stroke("M0 "+(61+i*9)+"q25-15 50 0t50 0",2.6);
        place(ctx,46,42,0.65,0,()=>fill(star));break;
      case "paper":
        dots(55,1.45);
        for(let i=0;i<24;i++) {
          ctx.globalAlpha=random();
          place(ctx,random()*100,random()*100,random()+0.4,random()*2-1,()=>stroke("M0 0l8 0.5",1.35));
        }
        break;
      case "grain": dots(1800,1.1); break;
      case "brush":
        for(let i=0;i<150;i++) {
          ctx.globalAlpha=random();
          ctx.fillRect(random()*80,random()*100,random()*20,0.65);
        }
        break;
    }
  }

  function texture(ctx,x,y,w,h,type,c,size,density,opacity=0.58) {
    const step = size * (1.65-density*0.013)*2;
    const transform = ctx.getTransform();
    const scale = Math.max(Math.hypot(transform.a,transform.b),Math.hypot(transform.c,transform.d));
    const pixels = Math.max(48, Math.min(512, Math.ceil(step*scale)));
    const key = [type,c,pixels].join(".");
    let tile = tileCache.get(key);
    if(!tile) {
      tile=document.createElement("canvas"); tile.width=tile.height=pixels;
      const t=tile.getContext("2d");
      t.scale(pixels/100,pixels/100);
      paintTile(t,type,c);
      if(tileCache.size>=24) tileCache.delete(tileCache.keys().next().value);
      tileCache.set(key,tile);
    }
    const pattern=ctx.createPattern(tile,"repeat");
    if(!pattern) return;
    const unit=step/pixels;
    pattern.setTransform(new DOMMatrix([unit,0,0,unit,x,y]));
    ctx.save();ctx.globalAlpha*=opacity;ctx.fillStyle=pattern;ctx.fillRect(x,y,w,h);ctx.restore();
  }

  function finish(ctx,x,y,w,h,material) {
    if(material==="matte") return;
    const stops={
      metal:[-0.24,0.2,-0.14,0.05,0.32,-0.1,0.15],
      foil:[-0.25,0.39,-0.21,0.08,0.37,-0.09,0.23,-0.24,0.3],
      velvet:[-0.4,-0.12,0.06,-0.23,-0.05,-0.33],
      glass:[0.34,0.07,0.21,0.09,0.38]
    }[material];
    if(stops) {
      const grad=ctx.createLinearGradient(x,y,x+w,y+h*0.68);
      stops.forEach((s,i)=>grad.addColorStop(i/(stops.length-1),s>0 ?
        "rgba(255,255,255,"+s+")" : "rgba(12,7,19,"+(-s)+")"));
      ctx.fillStyle=grad;ctx.fillRect(x,y,w,h);
    }
    const metal=material==="metal" || material==="foil";
    const ink=material==="paper" ? "#542d13" : "#ffffff";
    texture(ctx,x,y,w,h,metal?"brush":"grain",ink,40,50,material==="glass" ? 0.19 : 0.095);
    if(material==="paper") texture(ctx,x,y,w,h,"paper",ink,55,50,0.12);
  }


  function rose(ctx,c,accent) {
    const pale=mix(c,"#ffebbc",0.65);
    path(ctx,"M-1 0Q-15 2-24-9Q-8-13-1 0M0 2Q12-10 24-8Q15 6 0 2M-4 2Q-18 2-17 12Q-5 9-4 2M2 3Q16 2 19 9Q9 12 2 3Z",accent);
    path(ctx,"M0-10Q12-13 10-4Q18 4 8 7Q4 16-3 10Q-13 11-11 3Q-17-5-8-7Q-7-14 0-10Z",c,pale,0.85);
    path(ctx,"M-8-6Q5-6 6 4Q1 11-6 5Q-9-5 3-4Q7-3 8-8M-7 2Q-6 9 5 5M2-1Q6 3 0 3T-1-1Z",null,pale,1.3);
  }

  // 角饰采用 100 × 100 的局部坐标，默认按所在角镜像。
  function ornament(ctx,id,c,accent) {
    const pale=mix(c,"#fffbee",0.68), dark=mix(c,"#31151d",0.34);
    const stroke=(d,width=3,color=c)=>path(ctx,d,null,color,width);
    const fill=(d,color=c)=>path(ctx,d,color);
    switch(id) {
      case "bow":
        place(ctx,48,40,2,-0.28,()=>{
          path(ctx,"M-2 0-16 17-9 15-6 20L0 3 8 20 10 14 17 16 2 0Z",c,dark,1.35);
          path(ctx,"M0 0Q-23-20-19-1T0 3Q21 17 19 0T0 0Z",c,dark,1.4);
          stroke("M-5 2-13 0M5 2 13 0",1.4,pale);
          path(ctx,"M-4 0Q-4-4 0-4T4 0V3Q4 7 0 7T-4 3Z",pale,dark,1.3);
        });break;
      case "berry":
        place(ctx,48,49,1,-0.47,()=>{
          path(ctx,"M0 40Q-60-3-25-23Q-16-27 0-21Q16-27 25-23Q60-3 0 40Z",c,dark,2);
          fill("M0-11-24-16-11-26-21-35-1-31 2-43 9-31 22-35 14-23 24-17 9-15 5-3Z","#698657");
          for(let y=0;y<3;y++) for(let x=0;x<3-y;x++) dot(ctx,x*16-(2-y)*8,y*12-5,2.4,pale);
        });break;
      case "bear":
        for(const x of [23,75]) {dot(ctx,x,26,16,dark);dot(ctx,x,26,10,pale);}
        dot(ctx,49,50,37,c);dot(ctx,49,64,15,pale);
        for(const x of [35,63]) dot(ctx,x,46,3.8,"#442d2a");
        dot(ctx,49,58,4.6,"#442d2a");stroke("M49 61v4q-6 8-10 0m10 0q5 8 10 0",2.5,"#442d2a");
        break;
      case "fret":
        stroke("M7 96V7H96M16 76V16H76M16 43H43V16M43 43V70H23V55H33M43 43H70V23H55V33",2.8);
        fill("M25 25H35V35H25Z"); break;
      case "lotus":
        place(ctx,41,41,1,-Math.PI/4,()=>{
          path(ctx,"M0 32Q-46 25-49-7Q-17-6 0 29Q17-6 49-7Q46 25 0 32M0 32Q-34 12-26-23Q-4-12 0 12Q4-12 26-23Q34 12 0 32",c,pale,2.5);
          path(ctx,"M0 30Q-24 2 0-38Q24 2 0 30",c,pale,2.5);
          stroke("M-37 33Q-20 26 0 36Q20 26 37 33",3.5,accent);
        }); break;
      case "auspice":
        stroke("M8 76Q10 48 29 53C57 61 50 28 31 34Q12 42 28 47M10 42C-3 20 31 9 42 24C41 1 81 4 78 30Q88 21 98 24Q79 26 75 40H52M51 29Q64 41 69 24Q68 11 56 19",4.5);
        stroke("M13 91Q18 60 35 65Q52 68 60 50",2);
        break;
      case "target":
        stroke("M8 47V8H47M8 65V95M65 8H95",4);
        stroke("M15 50H30M22 43V57M43 22H57M50 15V29",2.8,accent);
        fill("M14 70 70 14H89L14 89Z");break;
      case "barcode": {
        let x=5;
        for(const bar of [4,2,6,3,2,5,2,2,5,3,7,2,2,4]) {
          ctx.fillStyle=c;ctx.fillRect(x,9,bar,bar%2 ? 21 : 26);x+=bar+3;
        }
        fill("M6 42H50V46H6ZM56 42H87V46H56Z");break;
      }
      case "rose":
        place(ctx,45,45,1.96,-0.68,()=>rose(ctx,c,accent));
        place(ctx,78,14,0.5,0,()=>fill(star,accent));break;
      case "thorn":
        stroke("M10 96Q50 5 94 11M9 13Q8 77 65 48Q76 39 55 30M9 13Q77 8 48 65Q39 76 30 55",2.5);
        fill("M8 10 37 23 25 25 23 37ZM60 22 67 5 71 16ZM22 60 5 67 16 71ZM40 37 55 39 41 46Z");
        place(ctx,26,26,0.62,0,()=>fill(star,pale)); break;
      case "scroll":
        stroke("M8 96Q8 23 73 25Q96 26 84 40Q77 48 70 40M96 8Q23 8 25 73Q26 96 40 84Q48 77 40 70M10 10Q20 32 43 43Q33 19 10 10Z",2.6);
        fill("M15 56Q-2 21 19 26Q31 31 15 56M56 15Q21-2 26 19Q31 31 56 15");
        dot(ctx,12,12,5.5,pale);break;
      case "lily":
        place(ctx,42,42,1.55,-Math.PI/4,()=>{
          path(ctx,fleur,c,dark,1.2);stroke("M-9 6H9M-1 1V-20",1.6,pale);
        });
        stroke("M9 89Q9 61 30 58M89 9Q61 9 58 30");break;
      case "gem":
        place(ctx,42,42,1,-0.65,()=>{
          path(ctx,"M-25-8 0-41 25-8 0 55Z",c,pale,2);
          fill("M-25-8 0-41-10-8 0 55Z",pale);fill("M10-8 0 55 25-8Z",dark);
          stroke("M-25-8H25M0-41 10-8 0 55",1.6,pale);
        });
        place(ctx,13,83,0.7,0,()=>fill(star));break;
      case "feather":
        fill("M9 92Q1 61 18 45L17 57Q36 8 94 8L66 29 81 26Q73 46 43 52L64 52Q51 71 27 72L39 74Z");
        stroke("M9 93Q24 52 82 16",2.5,dark);stroke("M9 93Q8 43 64 19",1.6);
        break;
      case "blossom":
        flower(ctx,36,36,32,c,pale);flower(ctx,71,56,18,mix(c,pale,0.35),accent);
        place(ctx,17,88,1,0,()=>fill(leaf,accent));
        place(ctx,65,24,1,0.7,()=>fill(leaf,accent));break;
      case "mount":
        fill("M3 3H92L3 92Z"); stroke("M12 66V12H66",2.5,mix(c,"#ffdc98",0.45));
        stroke("M4 91 92 3",2.4,dark);break;
    }
  }

  function drawCorners(ctx,x,y,w,h,m) {
    if(!corners[m.corner] || !m.cornerMask || !m.cornerOpacity) return;
    const side=Math.min(w,h)*m.cornerSize/100;
    const inset=Math.min(w,h)*0.018;
    ctx.save();
    ctx.globalAlpha*=m.cornerOpacity/100;
    ctx.lineCap=ctx.lineJoin="round";
    for(let i=0;i<4;i++) {
      if(!(m.cornerMask & (1<<i))) continue;
      ctx.save();
      ctx.translate(x+(i&1 ? w-inset : inset), y+(i&2 ? h-inset : inset));
      const s=side/100;
      ctx.scale(i&1 ? -s : s,i&2 ? -s : s);
      if(!m.cornerMirror) {
        if(i&1) {ctx.translate(100,0);ctx.scale(-1,1);}
        if(i&2) {ctx.translate(0,100);ctx.scale(1,-1);}
      }
      ornament(ctx,m.corner,m.cornerColor,m.trimColor);
      ctx.restore();
    }
    ctx.restore();
  }


  function drawTrim(ctx,x,y,w,h,m,radius) {
    const t=Math.min(m.thickness,m.top,m.bottom,Math.min(w,h)*0.16);
    if(!frames[m.type] || t<=0) return;
    ctx.save();
    ctx.translate(x,y);
    ctx.lineCap=ctx.lineJoin="round";
    const c=m.trimColor, pale=mix(c,"#fffcec",0.72), dark=mix(c,"#150d14",0.43);
    const outline=(inset,weight,ink=c) => {
      const d=inset*t;
      ctx.beginPath();ctx.roundRect(d,d,w-d*2,h-d*2,Math.max(0,radius-d));
      ctx.strokeStyle=ink;ctx.lineWidth=Math.max(0.65,weight*t);ctx.stroke();
    };
    const sides=draw=>{
      ctx.save();
      for(let i=0;i<4;i++) {
        const length=i%2 ? h : w;
        ctx.save();ctx.scale(t,t);
        draw(length/t,i);
        ctx.restore();ctx.translate(length,0);ctx.rotate(Math.PI/2);
      }
      ctx.restore();
    };
    const repeat=(length,spacing,margin,draw)=>{
      const n=Math.max(1,Math.min(220,Math.round((length-2*margin)/spacing)));
      for(let j=0;j<n;j++) draw(margin+(j+0.5)*(length-2*margin)/n,j);
    };
    const stroke=(d,width=0.055,ink=c)=>path(ctx,d,null,ink,width);
    const diamond="M0-0.29 0.42 0 0 0.29-0.42 0Z";
    switch(m.type) {
      case "lace":
        outline(0.12,0.045);
        sides(l=>repeat(l,0.8,0.32,u=>place(ctx,u,0.18,1,0,()=>{
          path(ctx,"M-0.4 0C-0.47 0.7-0.1 0.58 0 0.78C0.1 0.58 0.47 0.7 0.4 0Z",pale,c,0.04);
          stroke("M0 0.46Q-0.32 0.1 0 0.08Q0.32 0.1 0 0.46Z",0.04);
          dot(ctx,0,0.58,0.048,c);
        })));
        break;
      case "cream":
        outline(0.16,0.06,c);
        sides(l=>{
          repeat(l,0.47,0.55,(u,j)=>{
            dot(ctx,u,0.65,0.28,pale);
            dot(ctx,u,0.61,0.078,j%2?c:m.patternColor);
          });
          ctx.setLineDash([0.13,0.14]);
          stroke("M0.9 0.83H"+(l-0.9),0.045);
        });
        for(const u of [-1.1,0,1.1]) place(ctx,w/2+t*u,h-0.5*t,t*0.018,0,()=>{
          path(ctx,"M0 14Q-25-3-12-11Q-5-15 0-8Q6-15 12-11Q25-3 0 14Z",c);
        });
        break;
      case "pearl":
        outline(0.5,0.04,dark);outline(0.85,0.035);
        sides(l=>repeat(l,0.59,0.3,u=>{
          dot(ctx,u,0.5,0.285,dark);dot(ctx,u,0.48,0.27,mix(c,"#fffaf3",0.76));
          dot(ctx,u-0.05,0.435,0.208,pale);dot(ctx,u-0.095,0.39,0.101,"#ffffff");
        }));break;
      case "jade":
        outline(0.19,0.055);outline(0.42,0.026);
        sides(l=>place(ctx,l/2,0.52,1,0,()=>{
          path(ctx,"M-1.8 0Q-0.65 0 0-0.36Q0.65 0 1.8 0Q0.65 0 0 0.36Q-0.65 0-1.8 0",m.color,c,0.05);
          path(ctx,diamond,c);dot(ctx,0,0,0.09,pale);
        }));break;
      case "bamboo":
        outline(0.5,0.32,dark);outline(0.47,0.22);outline(0.4,0.048,pale);
        sides(l=>repeat(l,3,0,u=>{
          ctx.fillStyle=dark;ctx.fillRect(u-0.08,0.245,0.16,0.51);
          ctx.fillStyle=pale;ctx.fillRect(u-0.042,0.245,0.032,0.51);
          place(ctx,u,0.4,0.035,0.82,()=>path(ctx,leaf,c));
        }));break;
      case "ruyi":
        outline(0.16,0.055);outline(0.34,0.025);
        sides(l=>repeat(l,2.2,0.85,u=>place(ctx,u,0.46,0.8,0,()=>{
          stroke("M-1.3 0H-0.63C-0.52-0.4-0.22-0.44 0-0.2C0.22-0.44 0.52-0.4 0.63 0H1.3M-0.64 0Q-0.9 0.36-0.31 0.29Q0.12 0.15-0.28 0.05M0.64 0Q0.9 0.36 0.31 0.29Q-0.12 0.15 0.28 0.05");
          path(ctx,"M0 0.24 0.17 0.44 0 0.6-0.17 0.44Z",c);
        })));break;
      case "ruler":
        outline(0.32,0.044,pale);outline(0.82,0.03);
        sides(l=>{
          repeat(l,0.26,1.65,(u,j)=>{
            ctx.fillStyle=j%5 ? pale : c;ctx.fillRect(u,0.35,0.025,j%5 ? 0.19 : 0.38);
          });
          ctx.fillStyle=m.color;ctx.fillRect(l/2-0.64,0.16,1.28,0.6);
          place(ctx,l/2,0.46,1,0,()=>stroke("M-0.34 0H0.34M0-0.23V0.23"));
        });break;
      case "rivet":
        outline(0.11,0.06,pale);outline(0.84,0.09,dark);
        sides(l=>repeat(l,1.45,0,u=>{
          dot(ctx,u,0.5,0.32,dark);dot(ctx,u,0.48,0.27,pale);dot(ctx,u,0.52,0.24,c);
          place(ctx,u,0.5,1,-0.7,()=>stroke("M-0.16 0H0.16",0.068,dark));
        }));break;
      case "mech":
        outline(0.12,0.06);outline(0.9,0.045,dark);
        sides(l=>{
          place(ctx,l/2,0.5,1,0,()=>path(ctx,"M-2.4-0.23H2.4L1.9 0.23H-1.9Z",c));
          for(let i=-4;i<=4;i++) place(ctx,l/2+i*0.36,0.5,1,0,()=>stroke("M-0.08 0.12 0.08-0.12",0.125,m.innerFrame.fillColor));
          stroke("M0.6 0.64H1.55L2.1 0.28H3.1",0.1);
        });break;
      case "chain":
        outline(0.13,0.035);
        sides(l=>repeat(l,0.71,0.45,u=>place(ctx,u,0.51,1,-0.28,()=>{
          stroke("M-0.26-0.21H0.26A0.21 0.21 0 1 1 0.26 0.21H-0.26A0.21 0.21 0 1 1-0.26-0.21Z",0.092);
          stroke("M-0.26-0.22H0.26",0.04,pale);
        })));break;
      case "velvetRose":
        outline(0.22,0.046);outline(0.4,0.02);
        for(const v of [0.61*t,h-0.61*t]) {
          for(const u of [-1.7,1.7]) place(ctx,w/2+u*t,v,0.042*t,0,()=>rose(ctx,m.cornerColor,c));
          place(ctx,w/2,v,0.076*t,0,()=>rose(ctx,m.cornerColor,c));
        }
        for(const v of [w*0.048,w*0.952]) place(ctx,v,h/2,t*0.03,0,()=>path(ctx,star,c));
        break;
      case "baroque":
      case "gilded":
      case "oil":
        outline(0.18,0.29,dark);outline(0.15,0.18);outline(0.1,0.043,pale);
        outline(0.73,0.13,dark);outline(0.71,0.076);outline(0.82,0.029,pale);
        if(m.type==="baroque") {
          sides(l=>place(ctx,l/2,0.46,1,0,()=>{
            path(ctx,"M-2 0Q-0.92-0.02 0-0.37Q0.92-0.02 2 0Q0.92 0.02 0 0.37Q-0.92 0.02-2 0",dark,pale,0.038);
            path(ctx,diamond,null,c,0.056);dot(ctx,0,0,0.09,pale);
          }));
        } else if(m.type==="gilded") {
          sides(l=>repeat(l,0.33,0.35,u=>{
            dot(ctx,u,0.49,0.135,c);dot(ctx,u-0.042,0.45,0.059,pale);
          }));
        } else {
          sides(l=>{stroke("M0 0 1 1",0.04,dark);stroke("M"+l+" 0l-1 1",0.04,dark);});
        }
        break;
      case "orbit":
        outline(0.28,0.036);
        sides((l,i)=>{
          repeat(l,1.68,0.8,(u,j)=>place(ctx,u,0.43,j%2?0.014:0.023,0,()=>path(ctx,star,j%2?c:pale)));
          if(!i) place(ctx,l/2,0.68,1,0,()=>{
            path(ctx,"M0.44-0.48A0.66 0.66 0 1 1-0.55-0.35A0.55 0.55 0 0 0 0.44-0.48",c);
          });
        });break;
      case "prism":
        sides(l=>repeat(l,1.6,0,(u,j)=>place(ctx,u,0.5,1,0,()=>{
          path(ctx,"M-0.82-0.46 0.82-0.46 0.2 0.46Z",j%2?pale:"#fff6fc",c,0.025);
          path(ctx,"M-0.82-0.46-0.36 0.46 0.2 0.46Z",j%2?"#e8ccf9":"#77decf");
        })));outline(0.84,0.063,pale);break;
      case "washi":
        outline(0.18,0.03);
        for(const [u,v,a] of [[1.38,1.12,-0.67],[w/t-1.38,h/t-1.12,-0.67]]) place(ctx,u*t,v*t,t,a,()=>{
          ctx.globalAlpha*=0.86;ctx.fillStyle=mix(c,pale,0.26);ctx.fillRect(-1.77,-0.5,3.54,1);
          for(let j=-5;j<=5;j++) place(ctx,j*0.29,0,1,0,()=>stroke("M-0.15-0.5 0.15 0.5",0.12,pale));
        });break;
      case "letter":
        outline(0.26,0.05);outline(0.42,0.023);
        ctx.setLineDash([t*0.17,t*0.23]);outline(0.69,0.025);ctx.setLineDash([]);
        place(ctx,w/2,h-t*0.55,t,0,()=>{
          ctx.fillStyle=m.color;ctx.fillRect(-2.5,-0.3,5,0.6);
          stroke("M-2 0H2M-1.3 0.17H1.3M-0.9-0.17H0.9",0.037);
        });
        break;
    }
    ctx.restore();
  }


  // 对缩小后的可见像素分箱，辅助色同时考虑出现次数和与主色的距离。
  function palette(pixels) {
    const bins=new Map();
    for(let i=0;i<pixels.length;i+=4) {
      if(pixels[i+3]<96) continue;
      const key=(pixels[i]>>5)*64+(pixels[i+1]>>5)*8+(pixels[i+2]>>5);
      const bin=bins.get(key) || {sum:[0,0,0],n:0};
      for(let k=0;k<3;k++) bin.sum[k]+=pixels[i+k];
      bin.n++;
      bins.set(key,bin);
    }
    if(!bins.size) return null;
    const colors=Array.from(bins.values(),b=>({n:b.n,values:b.sum.map(v=>v/b.n)})).sort((a,b)=>b.n-a.n);
    const main=colors[0].values;
    const score=b=>Math.sqrt(b.n)*b.values.reduce((s,v,i)=>s+(main[i]-v)**2,0);
    const secondary=colors.reduce((best,b)=>score(b)>score(best)?b:best);
    const base=hex(main);
    const accent=colors.length>1 ? hex(secondary.values) : mix(base,luminance(base)>0.5?"#452c24":"#f9c995",0.52);
    const light=mix(base,"#fffefa",0.79);
    const dark=mix(base,"#0b101b",0.74);
    return {base,accent,light,dark};
  }

  return {
    groups, frames, shapes, patterns, patternGroups, corners, materials, defaults, categories, presets,
    trace, texture, finish, drawTrim, drawCorners, palette, mix, luminance,
    clearCache:()=>tileCache.clear()
  };
})();
