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

// Immeubles de la ville. Les enseignes reprennent les couleurs du plan.
export function building(c,p){
  c.save();
  c.translate(p.ix,p.doorY*32);
  const {box,frame,words,oval,pot}=tools(c);
  const [tile,lit,shade]=p.palette;
  const dark='#101933',glass='#24456c';
  const network=p.id==='competences',lab=p.id==='projets',clock=p.id==='experiences';
  function facade(x,y,w,h){
    frame(x,y,w,h,'#4d6285',dark,4);
    box(x+4,y+4,w-8,5,'#8ba2ba');
    box(x+w-13,y+9,9,h-13,'#324669');
    for(let j=12;j<h-14;j+=18){
      box(x+6,y+j,w-20,14,dark);
      for(let i=8;i<w-24;i+=14){
        const light=(i*17+j*31)%13;
        box(x+i,y+j+2,11,10,light<4?lit:light<8?'#58a1bf':glass);
        box(x+i,y+j+2,11,3,'#18204266');
      }
    }
  }
  box(-105,-117,229,127,'#08132a88');
  if(network){
    for(const x of [-87,87]){
      frame(x-6,-183,12,76,'#94aec8',dark);
      for(let i=0;i<3;i++)frame(x-16+i*3,-153-i*10,32-i*6,7,lit,dark,2);
      frame(x-6,-189,12,12,'#ff577b',dark);
    }
    facade(-113,-128,226,78);
    facade(-61,-158,122,87);
  }else if(clock){
    facade(-101,-115,202,60);
    facade(-76,-137,152,69);
    facade(-44,-162,88,102);
  }else if(lab){
    facade(-112,-148,78,94);
    facade(-30,-115,140,68);
    for(let r=0;r<4;r++)frame(9+r*23,-132,20,20,'#36416a',dark);
    for(let i=0;i<3;i++)box(-109,-144+i*17,6,12,lit);
  }else{
    facade(-104,-123,208,75);
    facade(-77,-152,154,89);
    frame(-84,-154,168,12,tile,dark);
    box(-78,-151,156,3,lit);
  }
  // Vitrines et auvent avec éclairage de la ligne.
  frame(-110,-78,220,78,shade,dark,4);
  frame(-116,-81,232,18,tile,dark,4);
  box(-112,-77,224,4,lit);
  frame(-119,-65,238,8,lit,dark,2);
  for(const s of [-1,1]){
    const x=s*69-29;
    frame(x,-55,58,43,glass,dark,4);
    for(let i=0;i<3;i++){
      const a=x+5+i*17;
      box(a,-51,14,32,i===1?'#3983ae':'#2e648d');
      box(a,-51,14,4,lit);
      if(network){
        frame(a,-45,14,29,'#253858',dark,2);
        for(let j=0;j<4;j++)box(a+3,-42+j*6,7,2,j%2?'#8cfdec':lit);
      }else{
        box(a,-29,14,9,lit);
        for(let j=0;j<3;j++)box(a+2+j*3,-36-j*3,4,4,'#caf8ff');
      }
    }
    box(s*104-2,-52,4,39,lit);
    frame(x-3,-15,64,9,tile,dark,2);
    if(!network)pot(s*90,-2);
  }
  frame(-32,-58,64,60,'#6483a0',dark,4);
  frame(-24,-51,48,53,'#173455',dark);
  for(const x of [-19,2]){
    box(x,-46,17,42,glass);box(x,-46,17,7,lit);
    box(x,-39,17,20,'#4381a0');box(x+6,-27,4,10,cream);
  }
  for(let i=0;i<3;i++)frame(-32-i*5,-3+i*5,64+i*10,7,i===2?lit:'#adc9cd',dark,2);
  if(clock){
    oval(0,-95,30,30,dark);oval(0,-95,26,26,lit);oval(0,-95,21,21,dark);
    box(-2,-111,4,18,cream);box(0,-97,13,4,cream);
  }else{
    frame(-47,-119,94,49,dark,dark);
    frame(-43,-115,86,41,dark,lit,2);
    words(0,-86,network?'>_':lab?'</>':'BK',26,lit);
  }
  c.restore();
}

// Panorama répété au-delà des limites de la zone piétonne.
export function skyline(rand){
  const cv=document.createElement('canvas');
  cv.width=640;cv.height=448;
  const {box,frame}=tools(cv.getContext('2d'));
  box(0,0,640,448,'#101932');
  for(let row=0;row<6;row++)for(let i=0;i<10;i++){
    const x=i*64+(row%2)*32,y=row*112-45-Math.floor(rand()*64);
    for(const left of [x,x-640]){
      if(left<-64)continue;
      frame(left,y,61,198,'#19294a','#101832');
      box(left+4,y+4,53,9,'#354467');
      box(left+44,y+13,14,178,'#131f40');
      box(left+10,y-9,24,10,'#24365b');
      for(let j=0;j<14;j++)for(let k=0;k<4;k++){
        box(left+7+k*9,y+19+j*11,6,5,rand()<.22?rand()<.3?'#ae805e':'#467fa1':'#253c63');
      }
    }
  }
  return cv;
}

// Chaque segment est horizontal ou vertical. Le plan, le sol et les paquets
// utilisent les mêmes coordonnées, calculées à partir de la porte du bâtiment.
export function connections(places){
  return places.map(p=>{
    const d=Math.sign(p.ix-624),south=p.y>10;
    const points=south?[[624+14*d,343],[624+14*d,692],[p.ix,692]]:
      [[624+32*d,335],[624+32*d,362],[p.ix,362]];
    points.push([p.ix,p.doorY*32+14]);
    const segments=points.slice(1).map(([x,y],i)=>{
      const [a,b]=points[i],len=Math.abs(x-a)+Math.abs(y-b);
      return {a,b,dx:(x-a)/len,dy:(y-b)/len,len};
    });
    return {points,segments,length:segments.reduce((n,s)=>n+s.len,0),color:p.palette[1]};
  });
}

function cables(c,links){
  const {frame}=tools(c);
  for(const {points,color} of links){
    c.save();
    c.beginPath();
    c.moveTo(points[0][0],310);
    for(const [x,y] of points)c.lineTo(x,y);
    for(const [width,col] of [[15,'#152339'],[9,color+'60'],[4,color]]){
      c.strokeStyle=col;c.lineWidth=width;c.stroke();
    }
    c.restore();
    for(const [x,y] of points.slice(1)){
      frame(x-9,y-9,18,18,color,'#14223a',3);
      frame(x-5,y-5,10,10,'#efffff','#283756',2);
    }
  }
}

export function packets(c,links,t){
  for(const link of links){
    const count=Math.ceil(link.length/155);
    for(let i=0;i<count;i++){
      let offset=(t*.105+i*link.length/count)%link.length;
      for(const {a,b,dx,dy,len} of link.segments){
        if(offset>len){offset-=len;continue;}
        const x=Math.round(a+offset*dx),y=Math.round(b+offset*dy);
        for(let j=1;j<=3&&offset>=j*7;j++){
          c.fillStyle=link.color+['','dd','99','55'][j];
          c.fillRect(x-4-j*7*dx,y-4-j*7*dy,8,8);
        }
        c.fillStyle=link.color+'44';c.fillRect(x-9,y-9,18,18);
        c.fillStyle='#f6ffff';c.fillRect(x-4,y-4,8,8);
        break;
      }
    }
  }
  const train=Math.round(t*.105%1760)-424;
  if(train<1248 && train>-378){
    const {box,frame}=tools(c);
    c.save();c.beginPath();c.rect(0,748,1248,52);c.clip();
    for(let i=0;i<3;i++){
      const left=train+i*126;
      frame(left,756,124,37,'#dae9ec','#15243c');
      box(left+3,762,118,20,'#1a3051');
      box(left+3,782,118,5,'#38d0ca');
      for(let j=0;j<6;j++)box(left+8+j*18,765,14,12,j%3?'#ffc980':'#ffeba7');
      if(i===2)box(left+118,775,5,5,'#feffad');
    }
    c.restore();
  }
  // Reflet du balayage sur le globe du centre.
  const y=Math.floor((t/24)%70)-35;
  const w=Math.round(Math.sqrt(1225-y*y));
  c.fillStyle='#c2ffff96';c.fillRect(624-w,227+y,w*2,3);
}

function exchange(c){
  const {oval,box,frame}=tools(c);
  for(const [y,w,h,color] of [[317,52,29,'#101933'],[311,48,27,'#6e91b0'],[305,48,26,'#1b3859'],[303,41,20,'#65ffe2'],[300,37,19,'#19395a']])oval(624,y,w,h,color);
  for(let i=0;i<3;i++){
    frame(590,285-11*i,68,14,'#466382','#101933');
    box(596,290-11*i,30,3,'#132b49');
    for(let j=0;j<3;j++)box(636+6*j,290-11*i,3,3,'#6affdd');
  }
  oval(624,263,31,9,'#8dfff3');
  oval(624,227,45,45,'#4fffee24');oval(624,227,38,38,'#91ffff');
  oval(624,227,35,35,'#155784');
  c.save();
  c.strokeStyle='#57efef';c.lineWidth=2;
  for(const [w,h] of [[18,35],[35,14],[35,34]]){
    c.beginPath();c.ellipse(624,227,w,h,0,0,Math.PI*2);c.stroke();
  }
  box(623,193,2,68,'#60fff4');box(590,226,68,2,'#60fff4');
  const nodes=[[607,214],[624,226],[640,201],[654,234],[610,246]];
  c.beginPath();
  for(const [x,y] of nodes)c.lineTo(x,y);
  c.strokeStyle='#c4ffff';c.stroke();
  for(const [x,y] of nodes)frame(x-4,y-4,8,8,'#fffaae','#164d7b',1);
  c.restore();
}


export function paintIsland(c,places,at,rand,links,backdrop){
  const {box,frame,oval}=tools(c);
  c.drawImage(backdrop,0,0);c.drawImage(backdrop,640,0);
  c.drawImage(backdrop,0,448);c.drawImage(backdrop,640,448);
  function tree(x,y){
    oval(x+3,y,23,7,'#10203e77');
    frame(x-20,y-8,40,11,'#677f95','#142139');
    frame(x-6,y-30,12,25,'#996167');
    for(const [a,b,r] of [[0,-37,22],[-10,-28,13],[10,-28,14],[1,-52,14]]){
      for(const [j,color] of ['#122742','#18536a','#20867f','#40b88b'].entries()){
        oval(x+a-j,y+b-j*2,r-j*3,r-j*3,color);
      }
    }
    for(let j=0;j<7;j++)box(x+rand()*27-16,y-38-rand()*19,6,3,'#77f1b1');
  }
  function roof(x,y){
    // Toits des immeubles en bordure, avec gaines et balises.
    frame(x-23,y-36,46,74,'#2d4565','#101c39');
    box(x-20,y-29,40,4,'#567692');
    for(let i=0;i<4;i++)for(let j=0;j<3;j++)
      box(x-17+i*9,y-14+j*15,6,9,rand()<.32?'#e7b379':'#4184a5');
    frame(x-24,y-60,48,38,'#4c6884','#15213b');
    frame(x-18,y-53,21,24,'#1c344f');
    for(let j=0;j<4;j++)box(x-14,y-49+j*5,13,2,'#597596');
    frame(x+7,y-50,11,19,'#88a4b9');
    if(rand()>.45){
      box(x+10,y-89,4,43,'#192b48');
      frame(x+7,y-90,10,10,'#ff746f','#192b48',2);
    }
  }
  function relay(x,y){
    oval(x,y,14,6,'#16204288');
    frame(x-11,y-20,22,22,'#446882');
    frame(x-5,y-63,10,50,'#aec7d2');
    frame(x-15,y-69,30,15,'#8efffd','#132444');
    box(x-11,y-60,22,4,'#e5ffff');
    box(x-4,y-15,8,3,'#50ffd6');
    for(let i=0;i<3;i++){
      const w=4+i*5;
      box(x-w,y-76-i*6,w*2,3,'#8fffe7');
      if(i)for(const d of [-1,1])box(x+d*w-2,y-74-i*6,4,3,'#8fffe7');
    }
  }
  function bench(x,y){
    for(const a of [-27,22])box(x+a,y-20,6,24,ink);
    for(const h of [-24,-16,-6]){frame(x-33,y+h,66,10,'#b67359',ink,2);box(x-31,y+h+2,62,2,'#ffc980');}
  }
  // Viaduc au-dessus des toits de la ville.
  for(let y=1;y<24;y++)for(let x=1;x<38;x++){
    if(at(x,y)===3)continue;
    const a=x*32,b=y*32;
    box(a-7,b-7,46,63,'#0c1932');box(a-4,b-4,40,54,'#425776');
    box(a,b+32,32,14,'#273551');box(a+4,b+38,23,3,'#529ab8');
  }
  for(let y=1;y<24;y++)for(let x=1;x<38;x++){
    const a=x*32,b=y*32,t=at(x,y);
    if(t===3)continue;
    if(t===1){
      box(a,b,32,32,'#334565');
      box(a,b,31,31,(x+y)%3?'#3b4e6d':'#3e5171');
      box(a,b,30,2,'#465b7b');
      if(x===19&&y>14&&y<21)box(a+14,b+6,4,16,'#98a8c0');
      if(y===11||y===21)box(a+6,b+23,16,3,'#9bacc3');
    }else{
      box(a,b,32,32,'#465778');box(a+1,b+1,30,30,(x+y)%2?'#627592':'#657a96');
      box(a+1,b+1,30,2,'#778aa5');
      if((x*5+y*3)%17===0){
        frame(a+6,b+6,20,20,'#425776',ink,2);
        for(let i=0;i<4;i++)box(a+9,b+9+i*4,14,2,'#223456');
      }
    }
    for(const [dx,dy] of [[-1,0],[1,0],[0,1],[0,-1]]){
      const next=at(x+dx,y+dy);
      if(next===3||t===1&&next!==1){
        box(a+(dx>0?28:0),b+(dy>0?28:0),dx?4:32,dy?4:32,next===3?'#53d4e4':'#95b3c4');
      }
    }
  }
  for(const x of [386,814])for(const y of [327,677]){
    for(let j=0;j<6;j++)box(x,y+j*8,46,4,'#c8d6dd');
  }
  cables(c,links);
  for(let y=0;y<25;y++)for(let x=0;x<39;x++){
    const a=x*32,b=y*32,t=at(x,y);
    if(t===5){
      if(y===23){
        frame(a,b+4,32,25,'#263452');
        box(a+3,b+7,26,4,'#5ed8ea');
        for(let i=0;i<3;i++)box(a+5+i*8,b+15,4,8,'#4679a1');
      }else if((x<4||x>34)&&y>3){
        if(y%3===0)roof(a+16,b);
      }else if(y!==1||x%2===0)tree(a+16,b+25);
    }
    if(t===6){
      frame(a,b+2,32,28,'#176460','#263553');
      for(let j=0;j<5;j++)box(a+4+rand()*16,b+6+rand()*11,8,6,j%2?'#4ed5a2':'#219480');
      box(a+3,b+24,26,3,'#9effde');
    }
    if(t===7)relay(a+16,b+23);
    if(t===8)bench(a+(x<19?5:27),b+15);
  }
  places.forEach(p=>building(c,p));
  exchange(c);
  // Voie de métro au pied du quartier.
  box(0,787,1248,13,'#0e182e');
  for(let x=0;x<1248;x+=16)box(x,788,6,12,'#40526b');
  box(0,790,1248,2,'#87a1b5');box(0,797,1248,2,'#87a1b5');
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
