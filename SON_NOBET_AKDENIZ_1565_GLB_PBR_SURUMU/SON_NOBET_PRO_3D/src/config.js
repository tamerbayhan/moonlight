/* Tek noktadan oyun içeriği: düşmanlar, yapılar, silahlar, dalgalar, hikâye. */
export const DATA={
  world:{islandRadius:72, spawn:[14,27], lighthouse:[-15,-8], oilDepot:[21,49], durationBase:317},
  WEAPONS:[
    {id:'arquebus',name:'Arkebüz',speed:176,gravity:11,wind:1.0,damage:68,range:225,mag:1,reserve:26,reload:4.6,cooldown:1.2,spread:.007,color:0xf3d8a2,smoke:14,description:'Yavaş doldurulur; etkili ve güçlü.'},
    {id:'bow',name:'Uzun yay',speed:92,gravity:12,wind:2.2,damage:27,range:150,mag:1,reserve:48,reload:1.05,cooldown:.38,spread:.009,color:0xf4e6c4,smoke:0,description:'Hızlı fakat balistik yayı belirgindir.'},
    {id:'swivel',name:'Döner top',speed:124,gravity:16,wind:.7,damage:145,range:245,mag:1,reserve:14,reload:6.5,cooldown:1.4,spread:.015,color:0x36302b,smoke:24,description:'Ağır gülle; kısa menzilli alan hasarı.'}
  ],
  BUILDINGS:[
    {id:'battery',key:'1',name:'Kıyı topçu siperi',cost:145,repair:45,hp:220,range:145,damage:58,rate:5.1,details:'Korsan gemilerine otomatik top atışı.'},
    {id:'wall',key:'2',name:'Taş sur duvarı',cost:80,repair:25,hp:270,range:0,damage:0,rate:0,details:'Fenerin alacağı hasarın bir bölümünü emer.'},
    {id:'watch',key:'3',name:'Gözetleme kulesi',cost:110,repair:35,hp:155,range:120,damage:22,rate:2.0,details:'Okçu ateşiyle çıkarma birliklerini ve tekneleri vurur.'},
    {id:'chain',key:'4',name:'Zincirli bariyer',cost:115,repair:30,hp:185,range:40,damage:3,rate:1,details:'Kıyıya yakın gemileri yavaşlatır.'},
    {id:'fireboat',key:'5',name:'Yangın kayığı',cost:185,repair:55,hp:115,range:105,damage:93,rate:9,details:'Zift dolu kayıkla yakıcı alan saldırısı.'}
  ],
  ENEMIES:{
    skiff:{name:'Korsan kürekli kayığı',hp:88,speed:12.5,damage:6,reward:25,scale:.95,crew:2,fire:14,role:'scout',color:0x886444},
    cutter:{name:'Latin yelkenli çektiri',hp:105,speed:15,damage:7,reward:34,scale:1.03,crew:2,fire:12,role:'zigzag',color:0x76644d},
    smuggler:{name:'Kaçakçı sandalı',hp:70,speed:16,damage:5,reward:27,scale:.9,crew:1,fire:14,role:'scout',color:0x604939},
    galley:{name:'Korsan kadırgası',hp:175,speed:9.0,damage:10,reward:53,scale:1.38,crew:4,fire:12,role:'landing',color:0x65513e},
    corsair:{name:'Kızıl sancaklı korsan',hp:240,speed:9.2,damage:12,reward:68,scale:1.67,crew:3,fire:11,role:'flanker',color:0x643d32},
    brig:{name:'Silahlı büyük yelkenli',hp:325,speed:7.2,damage:15,reward:81,scale:2.1,crew:4,fire:10,role:'gunship',color:0x4b3b31},
    fireship:{name:'Zift yüklü ateş gemisi',hp:125,speed:12.7,damage:18,reward:61,scale:1.12,crew:0,fire:19,role:'rammer',color:0x47322e},
    bombard:{name:'Bombarda top gemisi',hp:380,speed:6.3,damage:19,reward:104,scale:2.05,crew:2,fire:12,role:'artillery',color:0x493b30},
    siege:{name:'Ağır kuşatma kalyonu',hp:560,speed:5.6,damage:22,reward:139,scale:2.65,crew:5,fire:10,role:'artillery',color:0x37322f},
    raider:{name:'Kıyı akıncısı',hp:68,speed:4.1,damage:8,reward:18,scale:.7,crew:0,fire:4,land:true,role:'infantry'},
    sapper:{name:'Kuşatma lağımcısı',hp:92,speed:3.8,damage:15,reward:29,scale:.75,crew:0,fire:5,land:true,role:'sapper'},
    marksman:{name:'Korsan tüfekçisi',hp:54,speed:3.4,damage:5,reward:31,scale:.7,crew:0,fire:6,land:true,role:'marksman'}
  },
  LEVELS:[
    {id:1,number:'I',title:'UFUKTAKİ İLK YELKEN',subtitle:'Kırlangıç Adası · Bahar 1565',startingMoney:285,startingOil:66,startingHP:100,startingBeacon:100,weather:'açık',wind:[1.45,.4],
      intro:'1565 baharı. Haritalarda adı silinmiş Kırlangıç Adası’na yeni fener muhafızı olarak geldin.\n\nAkdeniz’in bu yalnız geçidinde Osmanlı limanlarına ulaşan tüccarlar senin ışığına güveniyor. Ancak batı ufkunda balıkçı sandallarına benzemeyen yelkenler belirdi.\n\nKıyıyı tahkim et. İlk atışı sen yapacaksın.',
      mid:['Ufukta açılan kirli beyaz yelkenler artık saklanmıyor.', 'Küçük kayıklar kıyıya sokuluyor. Çıkarma ihtimalini göz ardı etme.', 'Fırtına kıyıya kırılıyor. Feneri söndürmemelisin.'],
      outro:'Korsanlar geri çekiliyor. Fakat ele geçirilen kırık bir dümen, bunun keşif saldırısı olduğunu anlatıyor.\n\nAdada öğrendiğin gerçeği Osmanlı kıyı garnizonuna ulaştırmak için tek güvenilir yol, güvercinliğindeki son haberci kuş. Bir mektup hazırla; rüzgârı kollayıp onu gönder.',
      waves:[
        {name:'İlk Keşif',prep:25,duration:80,ships:[['skiff',5],['cutter',4],['smuggler',2],['galley',2]],raiders:2,interval:5.5},
        {name:'Korsan Baskını',prep:18,duration:85,ships:[['skiff',5],['cutter',5],['galley',5],['fireship',2]],raiders:4,interval:4.5},
        {name:'Fırtına Hattı',prep:18,duration:91,ships:[['galley',5],['cutter',4],['brig',4],['fireship',3],['corsair',3]],raiders:5,interval:4.3}
      ]},
    {id:2,number:'II',title:'KUŞATMA VE SON HABER',subtitle:'Kırlangıç Adası · Yaz 1565',startingMoney:350,startingOil:77,startingHP:100,startingBeacon:100,weather:'sisli',wind:[-1.2,1.3],
      intro:'İlk güvercin adadan ayrıldı. Onun anakaraya ulaşması saatler sürecek, fakat korsanların yeni filosu ufukta çoktan göründü.\n\nBu kez gemiler arka arkaya değil, tek bir sancak altında ilerliyor. Ağır toplarını iskeleye yönelttiler.\n\nHaberci kuş yoluna devam ederken, Osmanlı askerlerinin bu kıyıdaki ışığı görebileceği güne kadar dayan.',
      mid:['Düşman sancakları tek bir kumandanın buyruğunda ilerliyor.', 'Kuşatma kalyonu top menziline girdi! Taş savunmaların kader belirleyecek.', 'Anakarada üç ateş işareti yükseldi: İlk haber ulaştı! Fakat kuşatma hâlâ sürüyor.'],
      outro:'Son kuşatma da püskürtüldü. Fenerin tepesinde hâlâ bir ışık yanıyor.\n\nOsmanlı garnizonuna ikinci mektubu gönder: Düşmanın ağır donanmasının rotasını bildir. Bu kez doğru rüzgârı seçmek yalnızca adayı değil, bütün kıyıdaki gemileri kurtarabilir.',
      waves:[
        {name:'Sancak Birliği',prep:24,duration:82,ships:[['galley',5],['cutter',5],['corsair',5],['brig',4],['fireship',2]],raiders:4,interval:3.8},
        {name:'Kalyon Topları',prep:17,duration:93,ships:[['brig',5],['galley',4],['corsair',4],['siege',2],['fireship',3],['bombard',3]],raiders:6,interval:3.8},
        {name:'Son Kuşatma',prep:17,duration:100,ships:[['siege',4],['brig',6],['corsair',6],['galley',4],['fireship',4],['bombard',3]],raiders:8,interval:3.35}
      ]}
  ],
  ROUTES:[
    {id:'north',name:'Kuzey boğazı',distance:108,base:81,risk:.12,desc:'Kısa rota; sert yan rüzgâra açık.'},
    {id:'coast',name:'Kıyı hattı',distance:133,base:86,risk:.07,desc:'Kara işaretlerini takip eder; daha güvenli.'},
    {id:'open',name:'Açık deniz',distance:167,base:89,risk:.19,desc:'En uzun rota; uygun rüzgârda çok hızlı.'}
  ]
};
