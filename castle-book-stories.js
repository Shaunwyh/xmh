// Append books to preserve existing spread asset paths and reading records.
// The cover selector sorts by publication time independently of this array.
export const BOOKS = [
  {id:'starlight',sequence:1,publishedAt:'2026-12-01T16:08:21+08:00',title:'把星星带回家',summary:'公主带着一只小灯，出门找一颗走丢的星星。',tone:'rose',pages:[
    {scene:'starlight',phase:0,title:'窗边多了一点光',description:'傍晚，公主收起晾在窗边的丝带，一点金光忽然落在手背上。她抬起头，屋顶上挂着一颗摇摇晃晃的小星星。',wash:'#eee6c4'},
    {scene:'starlight',phase:1,title:'带上小灯，出发',description:'星星滑进了花园。公主提起空着的小灯，沿台阶往下走。裙摆扫过草尖，沾了一圈亮晶晶的露水。',wash:'#e8e4c4'},
    {scene:'starlight',phase:2,title:'它躲进了高高的草里',description:'草丛忽亮忽暗，像有人藏着一枚金纽扣。公主蹲下来拨开叶子，星星却顺着一阵风，又跳到了另一边。',wash:'#e1e5c8'},
    {scene:'starlight',phase:3,title:'不用追那么快',description:'她停下来，把小灯放在身旁。过了一会儿，那点光慢慢靠近，轻轻停在她伸出的手心上。',wash:'#ece1c5'},
    {scene:'starlight',phase:4,title:'装得下星光的小灯',description:'公主打开灯盖，星星自己钻了进去。小灯暖暖地亮起来，把脚边那条细细的路照得清清楚楚。',wash:'#ede0c2'},
    {scene:'starlight',phase:5,title:'原来，你想回天上',description:'走到城堡前，灯里的星星一直朝屋顶探头。公主便登上露台，踮起脚，把灯盖轻轻打开。',wash:'#e5dfbe',night:true},
    {scene:'starlight',phase:6,title:'晚安，明天还看得见',description:'星星升回夜空，在最高的塔尖上方闪了一下。公主把空灯留在窗边，明晚抬头时，就知道该往哪里看了。',wash:'#e5dfbe',night:true}
  ]},
  {id:'borrowed-sunshine',sequence:2,publishedAt:'2026-12-01T16:08:21+08:00',title:'雨停之前',summary:'一把伞、几只水洼，和一个不急着回家的下午。',tone:'sage',pages:[
    {scene:'rain',phase:0,title:'今天，听起来不一样',description:'早晨的雨敲着窗台，公主把原本要带出门的画纸放了回去。她听了一会儿，还是拿起了门边那把小伞。',wash:'#e1e4d2'},
    {scene:'rain',phase:1,title:'屋檐外的小世界',description:'伞撑开时，雨声一下近了。公主沿花园的小路慢慢走，看见每片叶子的尖上，都吊着一颗圆圆的水珠。',wash:'#e2e6d5'},
    {scene:'rain',phase:2,title:'水洼里有另一座城堡',description:'她在水洼前停住了。塔尖、云和她的小皇冠，全倒着住在水里。她轻轻点一下，另一座城堡就晃成了波纹。',wash:'#e2e5d0'},
    {scene:'rain',phase:3,title:'踩过去，溅起一朵花',description:'公主提起裙摆，试着跨过水洼。鞋尖还是溅起了水花。她看看湿掉的鞋，再看看水里，忍不住又轻轻踩了一下。',wash:'#e7e5ce'},
    {scene:'rain',phase:4,title:'雨声慢慢变小了',description:'回去的路上，雨点越来越稀。公主把伞往后挪了一点，一缕阳光正好落在鼻尖上，她眯着眼站了一会儿。',wash:'#e9e7c9'},
    {scene:'rain',phase:5,title:'把彩虹晾在门前',description:'城堡上方架起了彩虹。她把伞撑在门口晾干，换上软软的拖鞋。今天没有画画，可心里已经存下了好多颜色。',wash:'#ede8ce'}
  ]},
  {id:'last-slice',sequence:3,publishedAt:'2026-12-01T16:08:21+08:00',title:'给自己的下午茶',summary:'厨房里有一点手忙脚乱，也有一块属于自己的蛋糕。',tone:'peach',pages:[
    {scene:'picnic',phase:0,title:'今天想吃草莓蛋糕',description:'公主翻到食谱里折角的那一页，决定自己试一试。她系好围裙，把面粉、鸡蛋和草莓一样一样搬到小桌上。',wash:'#f0dfc0'},
    {scene:'picnic',phase:1,title:'面粉比想象中轻',description:'第一勺面粉倒得有点急，桌面像落了一小场雪。公主愣了一下，抹抹鼻子，重新扶稳碗，慢慢搅了起来。',wash:'#f1dfc7'},
    {scene:'picnic',phase:2,title:'等香气走出烤箱',description:'蛋糕进了烤箱，她搬来小凳坐着等。先是安静，后来窗边暖了起来，再后来，一阵甜甜的香气绕过了椅背。',wash:'#f0e2c8'},
    {scene:'picnic',phase:3,title:'歪一点，也很好看',description:'奶油没有抹得很平，草莓也排得不太齐。公主把最后一颗放在正中间，转着盘子看了看，觉得这样也挺好。',wash:'#f0dfc9'},
    {scene:'picnic',phase:4,title:'先给自己切一大块',description:'她把茶杯放好，切下带着草莓的那一块。第一口有点烫，第二口刚刚好。原来忙了半天，真的会变得更好吃。',wash:'#ede2c9'},
    {scene:'picnic',phase:5,title:'剩下的，明天再吃',description:'公主盖好剩下的蛋糕，把食谱上的折角轻轻抚平。窗外的光慢慢挪过桌面，她捧着茶，不着急收拾，也不着急起身。',wash:'#ede3ce'}
  ]},
  {id:'waiting-for-a-flower',sequence:4,publishedAt:'2026-12-01T16:08:21+08:00',title:'等一朵花醒来',summary:'从一粒种子到第一朵花，公主每天都去窗下看看。',tone:'olive',pages:[
    {scene:'garden',phase:0,title:'一粒小小的种子',description:'公主整理抽屉时，找到一包忘了名字的花种。她挑了一粒，埋进窗下的花盆里，又插上一张空白的小纸牌。',wash:'#e2e7c8'},
    {scene:'garden',phase:1,title:'今天，先浇一点水',description:'清早，她把水壶倾斜一点，水落进泥土里，颜色变深了。花盆还是原来的样子，她却忍不住又多看了两眼。',wash:'#e5e8cf'},
    {scene:'garden',phase:2,title:'终于，冒出一个小尖',description:'几天以后，泥土裂开了一条细缝。公主把脸凑过去，一点嫩绿正顶着土往外钻。她连走回屋里的脚步都轻了些。',wash:'#e7e9cf'},
    {scene:'garden',phase:3,title:'没有开花的日子',description:'新叶长出来了，花却还没有。公主搬了小凳，坐在旁边给纸牌画花边。画完时，叶子上的水珠正好落下来。',wash:'#e3e8ce'},
    {scene:'garden',phase:4,title:'夜里，替它挡一挡风',description:'风把窗帘吹了起来。公主披上外衣，给花盆搭了一小片挡风的纸棚，压好四角，才放心关上窗。',wash:'#dfe4c9',night:true},
    {scene:'garden',phase:5,title:'花苞先松开了一点',description:'第二天，枝头多了一个鼓鼓的花苞。公主放下水壶，蹲在旁边。她没有伸手帮忙，只把挡住阳光的小棚挪开。',wash:'#e8e9ce'},
    {scene:'garden',phase:6,title:'原来，你是这样的花',description:'花瓣终于一片片展开。公主在那张空白纸牌上画下它的样子，插回花盆前。明天早晨，她还会来给它浇水。',wash:'#ecebd2'}
  ]},
  {id:'paper-plane-worries',sequence:5,publishedAt:'2026-12-04T03:36:25+08:00',title:'把烦恼折成纸飞机',summary:'今天有点不开心。那就先写下来，再去窗边吹一会儿风。',tone:'sage',pages:[
    {scene:'paper-plane',phase:0,title:'今天，笑不太出来',description:'公主的画涂坏了，喜欢的丝带也找不到。她把画纸摊在桌上，盯着那块多出来的颜色，怎么也不想再添一笔。',wash:'#e2e7d5'},
    {scene:'paper-plane',phase:1,title:'纸背面还有空地方',description:'她把纸翻过来，写下：今天有点糟。想了想，又补了一句：我的丝带到底跑哪儿去了。写完，倒没刚才那么堵了。',wash:'#e5e6d0'},
    {scene:'paper-plane',phase:2,title:'折一下，再折一下',description:'窗帘被风吹了起来。公主看着手里的纸，先对折，再折出两只翅膀。那块涂坏的颜色，刚好成了飞机尾巴上的花纹。',wash:'#e8e5ce'},
    {scene:'paper-plane',phase:3,title:'哎呀，落到脚边了',description:'第一次没飞远，飞机一头扎在拖鞋旁边。公主弯腰捡起来，把折歪的翅膀扶正。她对着机头吹了口气，决定再试一次。',wash:'#ebe6ce'},
    {scene:'paper-plane',phase:4,title:'这一次，借一点风',description:'她走到露台，等风把裙摆轻轻托起来，才松开手。飞机越过低低的围栏，在花园上方拐了一个很大的弯。',wash:'#e6e8cc'},
    {scene:'paper-plane',phase:5,title:'原来躲在这里',description:'公主追着飞机下楼，在玫瑰架边找到了它。旁边的枝条上，还挂着她丢了一整天的丝带。她踮起脚，两个都带了回来。',wash:'#eee5c9'},
    {scene:'paper-plane',phase:6,title:'明天再画，也来得及',description:'回到房间，她把丝带系好，让纸飞机停在窗边。画还没画完，不过今天先这样吧。公主换上睡衣，给自己倒了一小杯温水。',wash:'#e5e1cb',night:true}
  ]},
  {id:'little-jar-of-joy',sequence:6,publishedAt:'2026-12-04T03:36:25+08:00',title:'收集一点小开心',summary:'带一只空口袋出门，回家时，多了几件舍不得忘的小事。',tone:'peach',pages:[
    {scene:'little-joys',phase:0,title:'先出门走一小段',description:'公主在屋里待了一上午，心情像没晾干的毛巾。她把一只空罐放在窗台，披上外衣，决定出门走到面包店就回来。',wash:'#ede2c9'},
    {scene:'little-joys',phase:1,title:'一片刚好接住的叶子',description:'树上的叶子转着圈落下来，恰好停在她手心。叶尖缺了一个小口，像被谁偷偷咬过。公主翻来覆去看了一会儿，把它装进口袋。',wash:'#e3e7cc'},
    {scene:'little-joys',phase:2,title:'风车替她转了好几圈',description:'拐角的小风车卡住了。她拨开挡着它的细枝，风车忽然转得飞快，把她额前的碎发都吹乱了。她伸手按住头发，笑出了声。',wash:'#e9e6cc'},
    {scene:'little-joys',phase:3,title:'面包还热着呢',description:'面包店刚出炉一小盘圆面包。公主捧着纸袋，先掰了一点边边。外面脆脆的，里面软软的，她干脆沿着河边多走了一段。',wash:'#f0e0c6'},
    {scene:'little-joys',phase:4,title:'坐到影子挪了位置',description:'她在长椅上慢慢吃完面包。阳光从鞋尖移到裙边，河里的云也换了形状。没有什么特别的事发生，可她忽然不急着回去了。',wash:'#eee7cc'},
    {scene:'little-joys',phase:5,title:'给今天留个小位置',description:'回家后，公主把叶子放进空罐，又剪出两张小纸片，一张画风车，一张画面包。画得不大像，不过她自己一看就知道。',wash:'#f0e4cf'},
    {scene:'little-joys',phase:6,title:'不必装满，也很好',description:'罐子还空着大半。公主拧好盖子，放回窗台，叶子和纸片在里面轻轻碰了一下。明天要是又有点不开心，就先打开看看。',wash:'#e6e2cc',night:true}
  ]}
];
export const newestBooks=()=>BOOKS.slice().sort((a,b)=>Date.parse(b.publishedAt)-Date.parse(a.publishedAt)||b.sequence-a.sequence);
export const SPREADS=BOOKS.flatMap((book,bookIndex)=>book.pages.map((page,pageIndex)=>({...page,bookId:book.id,bookIndex,pageIndex})));
export const startOfBook=id=>SPREADS.findIndex(page=>page.bookId===id);
