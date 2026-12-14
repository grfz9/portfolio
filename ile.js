// Décors du campus. Les éléments statiques sont dessinés une seule fois.
const ink = '#253348', cream = '#fff2ca';
function tools(c){
  function box(x,y,w,h,color){
    c.fillStyle=color;
    c.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function frame(x,y,w,h,color,edge=ink,b=3){
    box(x,y,w,h,edge); box(x+b,y+b,w-2*b,h-2*b,color);
  }
  // Ellipses en bandes de pixels
  function oval(x,y,w,h,color){
    for(let i=-h;i<h;i+=3){
      const a=3*Math.round(w*Math.sqrt(1-((i+1)/h)**2)/3);
      box(x-a,y+i,a*2,3,color);
    }
  }
  function words(x,y,text,size,color){
    c.font='900 '+size+'px monospace';c.textAlign='center';c.fillStyle=color;c.fillText(text,x,y);
  }
  function windowPane(x,y,w,h){
    frame(x-3,y-3,w+6,h+6,'#995944');
    frame(x,y,w,h,'#4e98b8');
    box(x+3,y+3,w-6,7,'#336581');
    box(x+3,y+h-12,w-6,9,'#94dfdf');
    for(let j=0;j<4;j++)box(x+6+3*j,y+18-j*3,6,3,'#c7ffff');
    box(x+w/2-2,y,4,h,ink);box(x,y+h/2,w,3,ink);
    box(x-5,y+h,w+10,5,cream);
  }
  function pot(x,y){
    frame(x-13,y-22,26,22,'#cd6741');frame(x-16,y-23,32,8,'#ffb368',ink,2);
    for(const i of [-1,1,0]){
      oval(x+i*10,y-35+Math.abs(i)*6,10,15,'#186353');
      oval(x+i*10-2,y-39+Math.abs(i)*6,7,10,'#72bc55');
      box(x+i*10-4,y-43+Math.abs(i)*6,4,8,'#bbdf62');
    }
  }
  return {box,frame,oval,words,windowPane,pot};
}

export function building(c,p){
  c.save(); c.translate(p.ix,p.doorY*32);
  const {box,frame,oval,words,windowPane,pot}=tools(c);
  const tech=p.id==='competences', lab=p.id==='projets', school=p.id==='experiences';
  const [tile,lit,shade]=p.palette;
  box(-105,-120,232,133,'#21484955');
  frame(-110,-108,220,108,tech?'#548199':lab?'#a483b4':'#ffd699');
  box(-106,-99,212,29,tech?'#345268':lab?'#735787':'#d89b6a');
  box(-106,-16,212,12,shade);
  for(const s of [-1,1]){
    windowPane(s*68-22,-66,44,40);
    frame(s*100-5,-87,10,82,lit);
    if(!tech && !school){
      frame(s*68-24,-24,48,12,'#934332');
      for(let j=-18;j<=18;j+=6){
        box(s*68+j,-31,6,10,'#348046');box(s*68+j,-34+(j%4),5,6,j%4?'#ff785f':'#fff79f');
      }
    }
  }
  frame(-28,-65,56,65,'#945041');
  frame(-22,-59,44,59,'#2d3343');
  for(const x of [-18,3]){
    box(x,-54,15,32,tech?'#46e0f6':'#67b3c2');box(x,-54,15,6,'#36718a');
    box(x,-18,15,13,shade);box(x+4,-28,6,5,'#ffec89');
  }
  for(let i=0;i<3;i++)frame(-33-i*5,-3+i*6,66+i*10,8,cream,'#996851',2);
  if(tech){
    frame(-117,-143,234,67,shade);
    frame(-111,-139,222,48,tile);
    for(let x=-102;x<100;x+=36){
      frame(x,-131,32,31,'#326297');
      box(x+3,-128,26,3,'#92d7ed');box(x+15,-126,2,23,'#659ecf');box(x+3,-115,26,2,'#659ecf');
    }
    for(const x of [-91,84]){
      frame(x-8,-156,18,16,'#95b9c9');
      box(x-2,-179,5,26,ink);frame(x-5,-182,11,11,'#ff705d');
      box(x-11,-164,23,4,ink);
    }
    for(const x of [-97,-43,43,97])box(x-2,-73,5,50,lit);
    frame(-120,-92,240,14,lit);
    frame(-39,-109,78,42,ink,lit);
    words(0,-80,'>_',24,lit);
  } else {
    if(lab){
      for(const x of [-88,-61]){
        frame(x-8,-168,20,64,'#79567d');
        frame(x-11,-171,26,11,'#f8cb8e');
        box(x-5,-151,14,9,'#ffa171');
      }
    }
    for(let j=0;j<8;j++){
      const x=93+j*4,y=-146+j*9;
      frame(-x,y,2*x,14,tile);
      box(-x+4,y+3,2*x-8,3,lit);
      for(let i=-x+12+(j%2)*10;i<x-3;i+=20)box(i,y+6,3,5,shade);
    }
    frame(-127,-76,254,10,shade);
    if(school){
      for(const x of [-92,-39,39,92]){
        frame(x-8,-72,16,70,cream);
        frame(x-12,-19,24,16,'#ffd899');
        frame(x-12,-76,24,13,'#fff0c8');
      }
      for(let j=0;j<15;j++){
        const w=4+j*7;box(-w,-134+j*4,2*w,6,ink);
        if(j>2)box(-w+10,-134+j*4,w*2-20,6,j>5?'#e7964e':cream);
      }
      frame(-109,-75,218,14,cream);
      oval(0,-94,18,18,ink);oval(0,-94,13,13,cream);
      box(-2,-105,4,13,ink);box(0,-96,9,4,ink);
    }else if(lab){
      frame(-50,-114,100,51,'#352f59',ink,4);
      frame(-45,-109,90,40,'#352f59','#ff9ad8',2);
      words(0,-81,'</>',25,'#ffc1dd');
      for(let i=-4;i<=4;i++)frame(i*9-5,-66,12,14,i%2?cream:lit,ink,2);
    }else{
      frame(-37,-130,74,63,'#ffda9d');
      for(let j=0;j<13;j++){
        const w=5+j*4;
        box(-w,-166+j*4,w*2,6,ink);box(-w+5,-166+j*4,w*2-10,6,tile);
        if(j>3)box(-w+12,-166+j*4,w*2-24,6,cream);
      }
      frame(-28,-113,56,40,shade);words(0,-85,'BK',25,cream);
      frame(-40,-63,80,10,tile);
    }
  }
  if(tech||school){pot(-68,-7);pot(68,-7);}
  c.restore();
}

export function paintIsland(c,places,at,rand){
  const {box,frame,oval}=tools(c);
  function tree(x,y,i){
    const tones=[['#15545a','#18785a','#38a957','#86cf54'],['#174958','#126558','#28956a','#4dc183'],['#63464a','#c15a67','#ee8580','#ffbd97']][i];
    oval(x+4,y,31,10,'#275e5055');frame(x-8,y-35,16,36,'#aa6546');
    box(x-4,y-22,4,17,'#ec9e52');
    for(const [a,b,r] of [[0,-42,30],[-15,-34,19],[15,-37,20],[0,-58,22]]){
      for(let j=0;j<4;j++)oval(x+a-j,y+b-j*3,r-j*3,r-j*4,tones[j]);
      for(let j=0;j<6;j++)box(x+a+rand()*22-14,y+b-r+rand()*12,6,4,i===2?'#ffdfae':'#c6eb7966');
    }
  }
  function flowers(x,y){
    for(let j=0;j<4;j++){
      const a=x+Math.floor(rand()*21),b=y+Math.floor(rand()*18);
      box(a,b,3,8,'#347e45');box(a-3,b+3,6,3,'#469445');
      box(a-3,b-3,9,5,['#fffdd0','#ff9477','#ffe35b'][j%3]);box(a,b-2,3,3,'#fc9144');
    }
  }
  function lamp(x,y){
    oval(x,y,12,5,'#36434555');frame(x-7,y-12,14,12,'#597281');
    frame(x-4,y-48,8,40,'#6a8184');frame(x-10,y-64,20,22,'#ffb449');
    box(x-5,y-59,8,11,'#fffaaf');box(x-13,y-65,26,5,ink);box(x-7,y-71,14,6,ink);
    box(x-3,y-75,6,4,'#ffdc87');
  }
  function bench(x,y){
    for(const a of [-27,22])box(x+a,y-20,6,24,ink);
    for(const h of [-24,-16,-6]){frame(x-33,y+h,66,10,'#ce6944',ink,2);box(x-31,y+h+2,62,2,'#ffb65d');}
  }
  // Les rives, les chemins et les obstacles utilisent la même grille que le joueur.
  const land=(x,y)=>at(x,y)!==3;
  for(let y=0;y<25;y++)for(let x=0;x<39;x++){
    if(!land(x,y))continue;
    const a=x*32,b=y*32;
    box(a-10,b-8,52,66,'#83ecdf');box(a-6,b-4,44,59,'#276474');
    box(a-3,b,38,51,'#92543e');box(a,b,32,46,'#d58a51');
    box(a+4,b+30,9,13,'#f9b560');
  }
  for(let y=0;y<25;y++)for(let x=0;x<39;x++){
    if(!land(x,y))continue;
    const a=x*32,b=y*32,path=at(x,y)===1;
    box(a,b,32,32,path?'#efc485':'#8bcc68');
    if(path){
      for(let j=0;j<2;j++){
        const k=(y+j)%2*8;
        box(a+k,b+j*16,22,13,'#ffdc99');box(a+k,b+j*16+12,21,2,'#deab72');
        box(a+k,b+j*16,15,2,'#ffe7ab');
      }
    }else{
      for(let j=0;j<6;j++){
        const u=a+rand()*27,v=b+rand()*28;
        box(u,v,5,3,j%2?'#78bd62':'#a2d96a');
        if(!j){box(u-2,v-3,3,5,'#60ae59');box(u+3,v-5,3,6,'#61b85b');}
      }
      if(rand()<.17)flowers(a+5,b+6);
    }
    for(const [dx,dy] of [[-1,0],[1,0],[0,1],[0,-1]]){
      if(path?at(x+dx,y+dy)!==1:!land(x+dx,y+dy))
        box(a+(dx>0?29:0),b+(dy>0?29:0),dx?3:32,dy?3:32,path?'#c29762':'#458450');
    }
  }
  // Parterres et mobilier
  for(let y=0;y<25;y++)for(let x=0;x<39;x++){
    const a=x*32,b=y*32,t=at(x,y);
    if(t===5)tree(a+16,b+25,rand()<.11?2:Math.floor(rand()*2));
    if(t===6){frame(a,b+2,34,28,'#398353','#70483c');box(a+3,b+24,28,4,'#f7af67');flowers(a+6,b+3);}
    if(t===7)lamp(a+16,b+23);
    if(t===8)bench(a+16,b+20);
  }
  places.forEach(p=>building(c,p));
  // Fontaine de la place
  for(const [y,w,h,color] of [[322,55,33,'#30546e66'],[316,51,33,ink],[312,48,33,'#bb8875'],[306,48,30,cream],[306,41,24,ink],[309,38,21,'#309dc7'],[312,35,15,'#63def1']])oval(624,y,w,h,color);
  frame(614,267,20,49,'#d19571');box(617,271,6,42,cream);
  oval(624,271,28,14,ink);oval(624,268,25,11,cream);oval(624,266,21,7,'#4ccbee');
  for(const x of [-18,-11,11,18]){
    box(624+x,268,4,41,'#8de7f8');box(625+x,270,2,40,'#efffff');
    box(618+x,311,14,3,'#ebffff');
  }
  frame(618,245,12,23,'#6deaff');oval(624,244,10,8,'#c6ffff');
}

// Sprites 16 × 19. Les couleurs, les accessoires et la marche sont indépendants.
const sprite=[
  '.....######.....',
  '...##hhhhhh##...',
  '..#hHHHHhhhhh#..',
  '..#HHhhhhhhhhh#.',
  '.#hhhhhhhhh#hh#.',
  '.#hhhsshhssss#..',
  '..#hsssssssss#..',
  '.#shss#sss#ss#..',
  '.#ssss#sss#ss#..',
  '..##sppsssspp#..',
  '....#sssssss#...',
  '...#cc#####cc#..',
  '..#cCcCwwcCcCc#.',
  '..#cccCwwcCccc#.',
  '..#ss#cccccc#s#.',
  '..#ss#dddddd#s#.',
  '...##bbb#bbb##..',
  '....#bbb#bbb#...',
  '....#www#www#...'
];
export function actor(c,x,y,style,dir='down',step=0,blink=false){
  const [shirt,shadow,hair,light,skin,extra]=style;
  const colors={'#':'#202038',s:skin,c:shirt,d:shadow,h:hair,H:light,w:'#fff9db',b:'#414065',p:'#eb896c',C:'#ffffff80'};
  c.save();
  c.translate(Math.round(x),Math.round(y));
  const {box,oval}=tools(c);
  oval(0,0,16,5,'#162a4355');
  c.scale(dir==='left'?-1:1,1);
  c.translate(-20,-48);c.scale(2.5,2.5);
  for(let i=0;i<sprite.length;i++){
    const row=sprite[i];
    for(let j=0;j<row.length;j++){
      let k=row[j];
      if(k==='.')continue;
      if(dir==='up'){
        if(i>4&&i<10&&j>=3&&j<=12)k='h';
        if(i===10&&j>4&&j<12)k='h';
        if(i>=11&&i<16&&j>5&&j<11)k=i===11?'#':i===12?'H':'d';
      }else if(blink&&i===7&&k==='#'&&(j===6||j===10))k='s';
      const lift=i<16?Number(step!==0):Number(step===(j<8?-1:1));
      box(j+(dir==='left'||dir==='right'?Number(i>=6&&i<=10):0),i-lift,1,1,colors[k]);
    }
  }
  c.translate(0,step?-1:0);
  if(extra==='cap'){
    box(2,2,12,3,shadow);box(3,1,10,3,shirt);box(dir==='up'?2:5,4,11,1,ink);
    box(7,2,2,2,cream);
  }else if(extra==='bun'){
    oval(5,1,4,4,ink);box(3,-1,5,4,hair);box(3,2,5,1,shirt);
  }else if(extra==='glasses'&&dir!=='up'){
    for(const j of [4,9]){box(j,7,5,3,ink);box(j+1,7,3,2,'#90dbe4');}
  }else if(extra==='hat'){
    box(1,3,14,2,'#e99834');box(3,1,10,3,'#ffde5c');box(7,0,2,3,cream);
  }
  if(extra==='headset'){
    for(const a of [1,13]){box(a,6,2,4,ink);box(a,7,2,2,shirt);}
    box(11,10,3,1,ink);
  }
  c.restore();
}

export function furniture(c,o,p){
  c.save();c.translate(o.x,o.y);
  const {box,frame,oval,words,pot}=tools(c);
  const [tile,lit,shade]=p.palette;
  const w=o.w/2;
  box(6-w,-16,o.w,52,'#172a4144');
  frame(-w,-25,o.w,50,shade);frame(-w-2,-30,o.w+4,35,tile);
  box(2-w,-26,o.w-4,5,lit);
  for(let j=-w+8;j<w-15;j+=24){box(j,9,19,10,'#20203966');box(j+5,10,8,2,lit);}
  function monitor(x,symbol){
    frame(x-10,-24,20,16,ink);frame(x-31,-65,62,46,'#142d42','#263047',5);
    box(x-26,-60,52,4,'#325068');words(x,-32,symbol,19,'#63f6ca');
    frame(x-24,-13,48,13,'#628395',ink,2);
    for(let i=-19;i<=19;i+=6)box(x+i,-10,3,5,'#dfecde');
  }
  function paper(x,y){
    frame(x-13,y-17,28,34,cream,ink,2);
    for(let j=0;j<4;j++)box(x-8,y-10+j*5,j===0?10:17,2,'#9b8381');
  }
  function books(x){
    for(let j=0;j<4;j++)frame(x-15+j%2*4,-18-j*8,32,10,[lit,'#f37160','#78b8cf',cream][j],ink,2);
  }
  function rack(x){
    frame(x-24,-83,48,81,'#495269');
    for(let j=0;j<6;j++){
      const y=-78+12*j;
      box(x-20,y,40,9,'#171d32');box(x-16,y+3,17,3,'#687d9e');
      box(x+6,y+3,4,3,j%2?'#7bffbc':'#f9cd5c');box(x+13,y+3,3,3,'#7bffbc');
    }
  }
  switch(o.id){
    case 'maison': monitor(-12,'BK');pot(49,-6);break;
    case 'cv': books(-40);paper(0,-29);paper(32,-19);break;
    case 'langues':
      books(-43);frame(-5,-41,10,33,cream);frame(-24,-12,48,9,'#9d5734');
      oval(0,-43,26,26,ink);oval(0,-43,23,23,'#45b8eb');
      for(const [x,y] of [[-11,-52],[-5,-45],[3,-35],[11,-53]])oval(x,y,8,7,'#96cc51');
      break;
    case 'poste':
      frame(-27,-58,54,55,'#e5504e');box(-18,-48,36,7,ink);words(0,-18,'@',19,cream);paper(44,-20);break;
    case 'serveurs':rack(-51);rack(0);rack(51);break;
    case 'cisco':
      frame(-37,-80,74,72,'#b67b45');frame(-31,-74,62,60,cream);
      words(0,-53,'CISCO',15,'#2171a2');box(-22,-45,44,3,'#c89e78');oval(0,-30,10,10,'#f6ac21');books(56);break;
    case 'netscan':monitor(-23,'LAN');monitor(37,'IP');break;
    case 'atelier':rack(-34);frame(4,-54,49,46,'#248772');
      for(let j=0;j<4;j++)box(9+j*5,-48,3,33,'#fada67');
      frame(27,-43,20,20,'#a2afbf');break;
    case 'arcade':
      for(const x of [-29,29]){
        frame(x-28,-80,56,82,x<0?'#d5587f':'#664db1');
        frame(x-23,-65,46,36,'#1c2744');words(x,-40,x<0?'♥':'★',20,'#ffcc65');
        frame(x-27,-25,54,13,lit);box(x-14,-32,4,13,ink);box(x-16,-35,8,7,'#ff664a');
        box(x+10,-22,8,5,'#f4586e');
      }break;
    case 'lycee':books(-42);frame(-22,-65,76,58,'#296657');words(16,-32,'BTS',20,cream);break;
    case 'iut':monitor(-21,'{ }');books(36);break;
    case 'dhl':
      for(const [x,y] of [[-49,-38],[-9,-38],[-26,-69],[28,-39]]){
        frame(x,y,39,34,'#f9c442');box(x+15,y+3,9,10,cream);words(x+19,y+26,'DHL',12,'#ba3531');
      }break;
    case 'chantier':
      for(const x of [-30,30]){
        for(let i=0;i<8;i++)box(x-i*2-4,-52+i*5,8+i*4,5,i===3||i===4?cream:'#ff713c');
        frame(x-24,-13,48,10,'#ff8b37');
      }break;
    case 'bureau':frame(-50,-58,100,54,'#3f7aac');frame(-40,-50,60,32,'#3f7aac',cream,2);
      box(-12,-47,2,28,cream);box(14,-17,42,8,'#ffca50');break;
  }
  c.restore();
}

export function paintRoom(c,p,stations){
  const {box,frame,oval,words,windowPane,pot}=tools(c);
  const [tile,lit,shade]=p.palette;
  const tech=p.id==='competences', lab=p.id==='projets', school=p.id==='experiences';
  frame(8,8,752,560,shade,ink,8);
  frame(20,18,728,532,tech?'#51637e':lab?'#746f9b':'#c0845c',ink,5);
  for(let y=90;y<540;y+=25){
    for(let x=28;x<734;x+=48){
      const offset=(!tech&&!lab&&y%2)?22:0;
      const a=x+offset;
      box(a,y,Math.min(46,740-a),23,tech?'#637e98':lab?'#9186ac':'#dfaa70');
      box(a,y,Math.min(44,740-a),3,'#ffffff22');
      if(!tech&&!lab)box(a+4,y+11,14,2,'#96534230');
    }
  }
  frame(22,20,724,82,tile);
  box(26,24,716,8,lit);box(26,86,716,12,shade);box(24,102,720,12,'#16263744');
  for(const x of [54,614]){
    if(tech||school){
      frame(x,30,102,62,shade);
      for(let k=0;k<2;k++)for(let j=0;j<10;j++){
        const a=x+6+j*9,b=36+k*27;
        box(a,b,7,20,tech?ink:[cream,tile,'#96bf85','#f59c61'][j%4]);
        box(a+1,b+3,5,3,tech?'#5ffdc8':lit);
      }
    }else windowPane(x,33,96,50);
  }
  for(const x of [210,558]){
    box(x-2,25,4,35,ink);oval(x,63,15,12,ink);oval(x,64,12,9,'#ffb341');box(x-9,66,18,7,'#fff6b8');
  }
  frame(267,34,234,50,shade);words(384,66,p.room.toUpperCase(),20,cream);
  frame(311,117,146,431,shade,ink);
  frame(318,124,132,410,tile,lit);
  for(let y=140;y<531;y+=20)for(const x of [326,435])box(x,y,7,9,lit);
  if(tech||lab){
    for(const x of [81,687]){
      box(x,104,5,415,shade);box(x+7,104,3,415,lit);
      for(let y=145;y<530;y+=100)frame(x-5,y,19,19,lit);
    }
  }
  for(const x of [47,721])for(const y of [145,536])pot(x,y);
  // Les motifs au sol restent praticables, y compris les câbles et les tapis.
  if(tech){
    for(const x of [165,600]){
      for(const y of [159,445]){
        frame(x-53,y-18,106,38,'#41526d','#96aaba');
        for(let i=0;i<11;i++)box(x-45+i*8,y-11,4,22,'#1b324c');
      }
      for(let i=0;i<3;i++){
        const color=[lit,'#ffc450','#7df3a3'][i],left=x<384;
        const a=x+(left?1:-1)*(86+i*12);
        box(a,165,5,275,ink);box(a+1,165,2,275,color);
        for(const y of [165+i*10,435-i*10]){
          box(a,y,left?310-a:680-a,5,ink);
          box(a,y+1,left?310-a:680-a,2,color);
        }
      }
    }
  }else if(lab){
    for(const x of [165,600]){
      for(let j=0;j<2;j++){
        const y=188+j*196;
        frame(x-104,y-40,208,122,shade,'#474364',5);
        for(let i=0;i<16;i++){
          box(x-98+i*12,y-35,6,6,'#ffd267');box(x-98+i*12,y+71,6,6,'#ffd267');
        }
      }
    }
  }else if(school){
    for(const x of [273,495]){
      box(x-4,106,8,425,shade);
      box(x-1,106,3,425,lit);
      for(const y of [180,316,452]){
        oval(x,y,13,13,shade);oval(x,y,9,9,lit);oval(x,y,4,4,shade);
      }
    }
    // Rose des vents en marqueterie dans l’espace libre de la galerie.
    oval(608,454,56,48,'#bb774f');oval(608,454,51,43,'#eec180');
    for(let i=0;i<4;i++){
      c.save();c.translate(608,454);c.rotate(Math.PI*i/2);
      for(let j=0;j<9;j++){
        box(-j,4*j-38,j+1,5,shade);box(0,4*j-38,j+1,5,'#ffecae');
      }
      c.restore();
    }
  }else{
    for(const x of [170,598]){
      for(const y of [216,404]){
        oval(x,y,113,70,'#aa634c');oval(x,y,108,66,'#ffde98');oval(x,y,103,61,'#bf674c');
        for(const a of [-92,92])for(let i=-2;i<=2;i++)box(x+a-3,y+i*9,6,5,'#f9c977');
      }
    }
  }
  for(const o of stations)furniture(c,o,p);
  frame(324,532,120,40,ink,lit);words(384,558,'SORTIE ↓',16,cream);
}
