// Unified 118-Element Periodic Table, Dual-Currency (⭐ Stars + ⚡ Power) & Element Upgrade Engine
(function (global) {
  const HUB_KEY = "star_elements_v1";
  const EN_KEY = "starwords_g3a_v1";
  const ZH_KEY = "star-lab.v1";
  const REACTOR_KEY = "star_reactor_v1";

  // Review conversion rates & reactor power duration
  const EN_REVIEWS_PER_POWER = 3; // 英语每复习对 3 个已学词 = +1 ⚡
  const ZH_REVIEWS_PER_POWER = 2; // 汉字每复习对 2 个已学字 = +1 ⚡
  const POWER_HOURS_PER_UNIT = 4; // 每投入 1 ⚡ 供电 4 小时
  const MAX_GRID_HOURS = 24;      // 电网蓄电上限 24 小时
  const LEVEL_MULTS = { 1: 1.0, 2: 1.5, 3: 2.2 };

  const count = n => Number.isSafeInteger(n) && n >= 0 ? n : 0;

  const ELEMENTS = [{"z":1,"sym":"H","zh":"氢","en":"Hydrogen","mass":"1.008","col":1,"row":1,"cat":"双原子非金属","catKey":"nonmetal","fact":"宇宙里大约 75% 的普通物质都是氢！太阳每时每刻都在把氢原子核聚变成氦，释放出照亮整个太阳系的光和热。","shells":[1],"g4":"Hydrogen · 轻快闪电小氢气球","rarity":"N","rarityLabel":"普通","cost":1,"rColor":"#FF4FD8","rColorName":"氢巴尔末紫红","rRole":"fusion","rMw":130,"rHeat":32,"rNote":"人造小太阳托卡马克聚变点火！氢等离子体发出炫目紫红光，零碳狂发电！","needsCollider":false},{"z":2,"sym":"He","zh":"氦","en":"Helium","mass":"4.002602","col":18,"row":1,"cat":"稀有气体","catKey":"noble","fact":"氦气比空气轻得多，而且脾气超级稳定、绝对不会燃烧，所以游乐园里高高飘起的彩色气球最喜欢用它来充气！","shells":[2],"g4":"","rarity":"N","rarityLabel":"普通","cost":1,"rColor":"#FFB86C","rColorName":"氦气蜜桃金","rRole":"coolant","rMw":25,"rHeat":-28,"rNote":"超导氦气注入冷却回路！发出柔和蜜桃金辉光，帮反应堆迅速降温散热！","needsCollider":false},{"z":3,"sym":"Li","zh":"锂","en":"Lithium","mass":"6.94","col":1,"row":2,"cat":"碱金属","catKey":"alkali","fact":"锂是最轻的金属，甚至能浮在水面上！你手里的平板、手机和电动汽车的锂电池，全靠锂离子来回奔跑供电。","shells":[2,1],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#FF2A5F","rColorName":"锂焰胭脂红","rRole":"fusion","rMw":65,"rHeat":16,"rNote":"锂在聚变堆里变身氚燃料增殖层！同时绽放出鲜艳的胭脂红焰色！","needsCollider":false},{"z":4,"sym":"Be","zh":"铍","en":"Beryllium","mass":"9.012183","col":2,"row":2,"cat":"碱土金属","catKey":"alkaline","fact":"一些望远镜的反射镜会用到轻质的铍。","shells":[2,2],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#7DD3FC","rColorName":"铍中子反射蓝","rRole":"boost","rMw":45,"rHeat":8,"rNote":"铍制成中子反射层把逃跑的中子全弹回堆芯，发电效率瞬间猛涨！","needsCollider":false},{"z":5,"sym":"B","zh":"硼","en":"Boron","mass":"10.81","col":13,"row":2,"cat":"类金属","catKey":"metalloid","fact":"硼是核电站里的“刹车高手”！用硼做的控制棒插进反应堆，能瞬间吸收多余的中子，稳稳给核反应堆降温。","shells":[2,3],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#10F59B","rColorName":"硼焰翡翠绿","rRole":"control","rMw":0,"rHeat":-45,"rNote":"硼控制棒咔哒插入堆芯！发出酷炫翡翠绿焰光，一口吞掉多余中子紧急降温！","needsCollider":false},{"z":6,"sym":"C","zh":"碳","en":"Carbon","mass":"12.011","col":14,"row":2,"cat":"多原子非金属","catKey":"nonmetal","fact":"铅笔芯里黑黑软软的石墨，和闪闪发光、世界最硬的钻石，其实全都是由同一种原子——碳原子——按不同队形排出来的！","shells":[2,4],"g4":"Carbon · 硬核推理大师","rarity":"N","rarityLabel":"普通","cost":1,"rColor":"#38BDF8","rColorName":"石墨星尘青","rRole":"boost","rMw":55,"rHeat":6,"rNote":"高纯度石墨慢化剂就位！让快中子变慢更好撞开铀核，发电效率飙升！","needsCollider":false},{"z":7,"sym":"N","zh":"氮","en":"Nitrogen","mass":"14.007","col":15,"row":2,"cat":"双原子非金属","catKey":"nonmetal","fact":"我们每吸一口空气，里面将近五分之四都是氮气！液氮冷到零下 196°C，一秒就能把玫瑰花冻得像玻璃一样脆。","shells":[2,5],"g4":"","rarity":"N","rarityLabel":"普通","cost":1,"rColor":"#A78BFA","rColorName":"液氮极光紫","rRole":"coolant","rMw":0,"rHeat":-32,"rNote":"零下 196°C 液氮呼啸冲入散热塔！冒出紫色极光雾气，堆芯立刻凉快！","needsCollider":false},{"z":8,"sym":"O","zh":"氧","en":"Oxygen","mass":"15.999","col":16,"row":2,"cat":"双原子非金属","catKey":"nonmetal","fact":"氧气占空气的五分之一，让我们畅快呼吸；如果把氧气冻到零下 183°C 变成液态氧，它还会呈现出梦幻的淡蓝色，甚至能被磁铁吸住！","shells":[2,6],"g4":"","rarity":"N","rarityLabel":"普通","cost":1,"rColor":"#60A5FA","rColorName":"液氧冰晶蓝","rRole":"town","rMw":0,"rHeat":0,"rNote":"哈哈，核裂变不需要氧气助燃哦！不过送给星星小镇居民呼吸，空气清新度拉满！","needsCollider":false},{"z":9,"sym":"F","zh":"氟","en":"Fluorine","mass":"18.998403","col":17,"row":2,"cat":"双原子非金属","catKey":"nonmetal","fact":"氟是元素周期表里脾气最“活泼”的非金属老大，不过温和的氟化物躲在牙膏里，是保护牙齿不怕蛀虫的好帮手。","shells":[2,7],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#7DD3FC","rColorName":"非金属星云蓝","rRole":"town","rMw":12,"rHeat":-5,"rNote":"氟（F）闪出非金属星云蓝！它不是核燃料，已经自动运往旁边星星小镇当神奇建材啦！","needsCollider":false},{"z":10,"sym":"Ne","zh":"氖","en":"Neon","mass":"20.17976","col":18,"row":2,"cat":"稀有气体","catKey":"noble","fact":"把氖气充进透明玻璃管再通上电，它会立刻发出超级耀眼的橘红色霓虹光——夜晚城市里的霓虹灯招牌就是它的大舞台！","shells":[2,8],"g4":"Neon · 创意全能霓虹星","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#FF5522","rColorName":"氖灯霓虹橘","rRole":"town","rMw":15,"rHeat":0,"rNote":"通电瞬间爆发耀眼霓虹橘红光！星星小镇的商业街霓虹招牌全部点亮啦！","needsCollider":false},{"z":11,"sym":"Na","zh":"钠","en":"Sodium","mass":"22.989769","col":1,"row":3,"cat":"碱金属","catKey":"alkali","fact":"纯金属钠软得能用小刀切开，一碰到水就会滋滋冒烟在水面跳舞；在快中子核电站里，液态钠还是超强冷却剂！","shells":[2,8,1],"g4":"","rarity":"N","rarityLabel":"普通","cost":1,"rColor":"#FFD000","rColorName":"钠焰炽金黄","rRole":"coolant","rMw":20,"rHeat":-38,"rNote":"液态钠冷却回路开启！金黄炽热钠光闪耀，把堆芯热量飞速运去烧水发电！","needsCollider":false},{"z":12,"sym":"Mg","zh":"镁","en":"Magnesium","mass":"24.305","col":2,"row":3,"cat":"碱土金属","catKey":"alkaline","fact":"每一片绿色树叶的叶绿素正中央，都坐着一颗镁原子！点燃镁条时还会发出像小太阳一样耀眼的炽白光芒。","shells":[2,8,2],"g4":"","rarity":"N","rarityLabel":"普通","cost":1,"rColor":"#FFFFFF","rColorName":"镁光超新星白","rRole":"boost","rMw":40,"rHeat":12,"rNote":"轰——像小太阳一样的炽白镁光闪耀全场，点亮了星星小镇的探照灯塔！","needsCollider":false},{"z":13,"sym":"Al","zh":"铝","en":"Aluminium","mass":"26.981539","col":13,"row":3,"cat":"后过渡金属","catKey":"post","fact":"铝是地壳里含量最多的金属，又轻又不容易生锈，从易拉罐到天上飞的大飞机机身都离不开它。","shells":[2,8,3],"g4":"","rarity":"N","rarityLabel":"普通","cost":1,"rColor":"#2DD4A8","rColorName":"轻金属薄荷光","rRole":"town","rMw":18,"rHeat":-6,"rNote":"铝（Al）闪出轻金属薄荷光！它不是核燃料，已经自动运往旁边星星小镇当神奇建材啦！","needsCollider":false},{"z":14,"sym":"Si","zh":"硅","en":"Silicon","mass":"28.085","col":14,"row":3,"cat":"类金属","catKey":"metalloid","fact":"海滩上的沙子主要成分是二氧化硅，而电脑、平板和 AI 超级计算机里的芯片心脏，就是用超高纯度的硅造出来的！","shells":[2,8,4],"g4":"","rarity":"N","rarityLabel":"普通","cost":1,"rColor":"#38BDF8","rColorName":"半导体芯片青","rRole":"boost","rMw":32,"rHeat":0,"rNote":"硅（Si）亮起半导体芯片青！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":15,"sym":"P","zh":"磷","en":"Phosphorus","mass":"30.973762","col":15,"row":3,"cat":"多原子非金属","catKey":"nonmetal","fact":"磷是 DNA 的组成元素之一。","shells":[2,8,5],"g4":"","rarity":"N","rarityLabel":"普通","cost":1,"rColor":"#7DD3FC","rColorName":"非金属星云蓝","rRole":"town","rMw":12,"rHeat":-5,"rNote":"磷（P）闪出非金属星云蓝！它不是核燃料，已经自动运往旁边星星小镇当神奇建材啦！","needsCollider":false},{"z":16,"sym":"S","zh":"硫","en":"Sulfur","mass":"32.06","col":16,"row":3,"cat":"多原子非金属","catKey":"nonmetal","fact":"有些温泉有气味，会让人想到含硫物质。","shells":[2,8,6],"g4":"","rarity":"N","rarityLabel":"普通","cost":1,"rColor":"#7DD3FC","rColorName":"非金属星云蓝","rRole":"town","rMw":12,"rHeat":-5,"rNote":"硫（S）闪出非金属星云蓝！它不是核燃料，已经自动运往旁边星星小镇当神奇建材啦！","needsCollider":false},{"z":17,"sym":"Cl","zh":"氯","en":"Chlorine","mass":"35.45","col":17,"row":3,"cat":"双原子非金属","catKey":"nonmetal","fact":"氯气是黄绿色的，泳池消毒水里微微的味道就是它派出的小卫士；它和钠组成氯化钠，就是我们每天吃的盐。","shells":[2,8,7],"g4":"","rarity":"N","rarityLabel":"普通","cost":1,"rColor":"#7DD3FC","rColorName":"非金属星云蓝","rRole":"town","rMw":12,"rHeat":-5,"rNote":"氯（Cl）闪出非金属星云蓝！它不是核燃料，已经自动运往旁边星星小镇当神奇建材啦！","needsCollider":false},{"z":18,"sym":"Ar","zh":"氩","en":"Argon","mass":"39.9481","col":18,"row":3,"cat":"稀有气体","catKey":"noble","fact":"氩气是空气里含量最多的稀有气体，性格特别“佛系”不爱和别人反应，所以科学家常请它住进灯泡和航天焊接舱里当保护罩。","shells":[2,8,8],"g4":"Argon · 星宸的经典主力芯","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#818CF8","rColorName":"氩弧电光紫","rRole":"coolant","rMw":10,"rHeat":-18,"rNote":"佛系稀有气体氩气形成紫色电弧保护罩，稳稳护住反应堆精密金属外壳！","needsCollider":false},{"z":19,"sym":"K","zh":"钾","en":"Potassium","mass":"39.09831","col":1,"row":4,"cat":"碱金属","catKey":"alkali","fact":"香蕉里藏着丰富的钾元素，帮助肌肉和神经正常工作！钾在火焰里会绽放出梦幻的淡紫色焰色。","shells":[2,8,8,1],"g4":"","rarity":"N","rarityLabel":"普通","cost":1,"rColor":"#C084FC","rColorName":"钾焰梦幻紫","rRole":"coolant","rMw":15,"rHeat":-26,"rNote":"钾在高温下绽放梦幻淡紫焰色！和钠组成液态钠钾合金，降温超给力！","needsCollider":false},{"z":20,"sym":"Ca","zh":"钙","en":"Calcium","mass":"40.0784","col":2,"row":4,"cat":"碱土金属","catKey":"alkaline","fact":"我们的骨骼、牙齿还有鸡蛋壳、珊瑚礁，都靠钙元素撑起坚固的铠甲！钙的焰色反应是温暖的砖红色。","shells":[2,8,8,2],"g4":"","rarity":"N","rarityLabel":"普通","cost":1,"rColor":"#FF7A45","rColorName":"钙焰砖橘红","rRole":"town","rMw":10,"rHeat":0,"rNote":"砖红色焰火一闪！钙不能当核燃料，但顺手帮星星小镇盖了坚固的大理石广场！","needsCollider":false},{"z":21,"sym":"Sc","zh":"钪","en":"Scandium","mass":"44.955908","col":3,"row":4,"cat":"过渡金属","catKey":"transition","fact":"它的熔点约为 1541 °C。","shells":[2,8,9,2],"g4":"","rarity":"N","rarityLabel":"普通","cost":1,"rColor":"#60A5FA","rColorName":"金属电弧蓝","rRole":"boost","rMw":28,"rHeat":0,"rNote":"钪（Sc）亮起金属电弧蓝！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":22,"sym":"Ti","zh":"钛","en":"Titanium","mass":"47.8671","col":4,"row":4,"cat":"过渡金属","catKey":"transition","fact":"钛金属又轻又硬，还不怕海水腐蚀，最爱被用来造宇宙飞船、深海潜艇和超轻眼镜架。","shells":[2,8,10,2],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#60A5FA","rColorName":"金属电弧蓝","rRole":"boost","rMw":28,"rHeat":0,"rNote":"钛（Ti）亮起金属电弧蓝！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":23,"sym":"V","zh":"钒","en":"Vanadium","mass":"50.94151","col":5,"row":4,"cat":"过渡金属","catKey":"transition","fact":"它的熔点约为 1910 °C。","shells":[2,8,11,2],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#60A5FA","rColorName":"金属电弧蓝","rRole":"boost","rMw":28,"rHeat":0,"rNote":"钒（V）亮起金属电弧蓝！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":24,"sym":"Cr","zh":"铬","en":"Chromium","mass":"51.99616","col":6,"row":4,"cat":"过渡金属","catKey":"transition","fact":"它的熔点约为 1907 °C。","shells":[2,8,12,2],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#60A5FA","rColorName":"金属电弧蓝","rRole":"boost","rMw":28,"rHeat":0,"rNote":"铬（Cr）亮起金属电弧蓝！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":25,"sym":"Mn","zh":"锰","en":"Manganese","mass":"54.938044","col":7,"row":4,"cat":"过渡金属","catKey":"transition","fact":"它的熔点约为 1246 °C。","shells":[2,8,13,2],"g4":"","rarity":"N","rarityLabel":"普通","cost":1,"rColor":"#60A5FA","rColorName":"金属电弧蓝","rRole":"boost","rMw":28,"rHeat":0,"rNote":"锰（Mn）亮起金属电弧蓝！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":26,"sym":"Fe","zh":"铁","en":"Iron","mass":"55.8452","col":8,"row":4,"cat":"过渡金属","catKey":"transition","fact":"地球最深处的地核主要就是滚烫的铁！铁原子核在宇宙里最稳固，是恒星核聚变的终极终点。","shells":[2,8,14,2],"g4":"","rarity":"N","rarityLabel":"普通","cost":1,"rColor":"#EF4444","rColorName":"铁星暗火红","rRole":"iron_egg","rMw":0,"rHeat":-10,"rNote":"触发宇宙级物理彩蛋！铁原子核最稳定，既不裂变也不聚变——反应堆摆烂了，但顺手给小镇建了座钢铁跨海大桥！","needsCollider":false},{"z":27,"sym":"Co","zh":"钴","en":"Cobalt","mass":"58.933194","col":9,"row":4,"cat":"过渡金属","catKey":"transition","fact":"它的熔点约为 1495 °C。","shells":[2,8,15,2],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#60A5FA","rColorName":"金属电弧蓝","rRole":"boost","rMw":28,"rHeat":0,"rNote":"钴（Co）亮起金属电弧蓝！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":28,"sym":"Ni","zh":"镍","en":"Nickel","mass":"58.69344","col":10,"row":4,"cat":"过渡金属","catKey":"transition","fact":"它的熔点约为 1455 °C。","shells":[2,8,16,2],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#60A5FA","rColorName":"金属电弧蓝","rRole":"boost","rMw":28,"rHeat":0,"rNote":"镍（Ni）亮起金属电弧蓝！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":29,"sym":"Cu","zh":"铜","en":"Copper","mass":"63.5463","col":11,"row":4,"cat":"过渡金属","catKey":"transition","fact":"铜是导电和导热的超级高手，火焰里会发出超级漂亮的翡翠绿光！家里电线全靠它送电。","shells":[2,8,17,2],"g4":"","rarity":"N","rarityLabel":"普通","cost":1,"rColor":"#00E699","rColorName":"铜焰孔雀绿","rRole":"boost","rMw":50,"rHeat":0,"rNote":"绝美孔雀绿焰色！高纯铜线铺满星星小镇电网，输电损耗清零、电力暴涨！","needsCollider":false},{"z":30,"sym":"Zn","zh":"锌","en":"Zinc","mass":"65.382","col":12,"row":4,"cat":"过渡金属","catKey":"transition","fact":"它的熔点约为 420 °C。","shells":[2,8,18,2],"g4":"","rarity":"N","rarityLabel":"普通","cost":1,"rColor":"#60A5FA","rColorName":"金属电弧蓝","rRole":"boost","rMw":28,"rHeat":0,"rNote":"锌（Zn）亮起金属电弧蓝！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":31,"sym":"Ga","zh":"镓","en":"Gallium","mass":"69.7231","col":13,"row":4,"cat":"后过渡金属","catKey":"post","fact":"镓是一种神奇的“怕热金属”——它的熔点只有 29.8°C，把一块硬邦邦的镓放在手心里，几秒钟就会融化成亮晶晶的小水洼！","shells":[2,8,18,3],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#2DD4A8","rColorName":"轻金属薄荷光","rRole":"town","rMw":18,"rHeat":-6,"rNote":"镓（Ga）闪出轻金属薄荷光！它不是核燃料，已经自动运往旁边星星小镇当神奇建材啦！","needsCollider":false},{"z":32,"sym":"Ge","zh":"锗","en":"Germanium","mass":"72.6308","col":14,"row":4,"cat":"类金属","catKey":"metalloid","fact":"它的熔点约为 938 °C。","shells":[2,8,18,4],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#38BDF8","rColorName":"半导体芯片青","rRole":"boost","rMw":32,"rHeat":0,"rNote":"锗（Ge）亮起半导体芯片青！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":33,"sym":"As","zh":"砷","en":"Arsenic","mass":"74.921596","col":15,"row":4,"cat":"类金属","catKey":"metalloid","fact":"它的熔点约为 614 °C。","shells":[2,8,18,5],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#38BDF8","rColorName":"半导体芯片青","rRole":"boost","rMw":32,"rHeat":0,"rNote":"砷（As）亮起半导体芯片青！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":34,"sym":"Se","zh":"硒","en":"Selenium","mass":"78.9718","col":16,"row":4,"cat":"多原子非金属","catKey":"nonmetal","fact":"它的熔点约为 221 °C。","shells":[2,8,18,6],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#7DD3FC","rColorName":"非金属星云蓝","rRole":"town","rMw":12,"rHeat":-5,"rNote":"硒（Se）闪出非金属星云蓝！它不是核燃料，已经自动运往旁边星星小镇当神奇建材啦！","needsCollider":false},{"z":35,"sym":"Br","zh":"溴","en":"Bromine","mass":"79.904","col":17,"row":4,"cat":"双原子非金属","catKey":"nonmetal","fact":"它的熔点约为 -7 °C。","shells":[2,8,18,7],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#7DD3FC","rColorName":"非金属星云蓝","rRole":"town","rMw":12,"rHeat":-5,"rNote":"溴（Br）闪出非金属星云蓝！它不是核燃料，已经自动运往旁边星星小镇当神奇建材啦！","needsCollider":false},{"z":36,"sym":"Kr","zh":"氪","en":"Krypton","mass":"83.7982","col":18,"row":4,"cat":"稀有气体","catKey":"noble","fact":"它的熔点约为 -157 °C。","shells":[2,8,18,8],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#A78BFA","rColorName":"稀有气体霓虹紫","rRole":"coolant","rMw":18,"rHeat":-20,"rNote":"氪（Kr）发出稀有气体霓虹紫，在反应堆管道里帮忙稳压散热，让核电站更安全！","needsCollider":false},{"z":37,"sym":"Rb","zh":"铷","en":"Rubidium","mass":"85.46783","col":1,"row":5,"cat":"碱金属","catKey":"alkali","fact":"它的熔点约为 39 °C。","shells":[2,8,18,8,1],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#FF6B57","rColorName":"碱金属暖焰","rRole":"coolant","rMw":15,"rHeat":-18,"rNote":"铷（Rb）发出碱金属暖焰，在反应堆管道里帮忙稳压散热，让核电站更安全！","needsCollider":false},{"z":38,"sym":"Sr","zh":"锶","en":"Strontium","mass":"87.621","col":2,"row":5,"cat":"碱土金属","catKey":"alkaline","fact":"它的熔点约为 777 °C。","shells":[2,8,18,8,2],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#FF2E63","rColorName":"锶焰烟花红","rRole":"town","rMw":15,"rHeat":0,"rNote":"烟花里最正宗的深红色就是锶！给星星小镇夜空放了一场盛大化学烟花秀！","needsCollider":false},{"z":39,"sym":"Y","zh":"钇","en":"Yttrium","mass":"88.905842","col":3,"row":5,"cat":"过渡金属","catKey":"transition","fact":"它的熔点约为 1526 °C。","shells":[2,8,18,9,2],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#60A5FA","rColorName":"金属电弧蓝","rRole":"boost","rMw":28,"rHeat":0,"rNote":"钇（Y）亮起金属电弧蓝！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":40,"sym":"Zr","zh":"锆","en":"Zirconium","mass":"91.2242","col":4,"row":5,"cat":"过渡金属","catKey":"transition","fact":"它的熔点约为 1855 °C。","shells":[2,8,18,10,2],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#60A5FA","rColorName":"金属电弧蓝","rRole":"boost","rMw":28,"rHeat":0,"rNote":"锆（Zr）亮起金属电弧蓝！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":41,"sym":"Nb","zh":"铌","en":"Niobium","mass":"92.906372","col":5,"row":5,"cat":"过渡金属","catKey":"transition","fact":"它的熔点约为 2477 °C。","shells":[2,8,18,11,2],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#60A5FA","rColorName":"金属电弧蓝","rRole":"boost","rMw":28,"rHeat":0,"rNote":"铌（Nb）亮起金属电弧蓝！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":42,"sym":"Mo","zh":"钼","en":"Molybdenum","mass":"95.951","col":6,"row":5,"cat":"过渡金属","catKey":"transition","fact":"它的熔点约为 2623 °C。","shells":[2,8,18,12,2],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#60A5FA","rColorName":"金属电弧蓝","rRole":"boost","rMw":28,"rHeat":0,"rNote":"钼（Mo）亮起金属电弧蓝！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":43,"sym":"Tc","zh":"锝","en":"Technetium","mass":"[98]","col":7,"row":5,"cat":"过渡金属","catKey":"transition","fact":"它的熔点约为 2157 °C。","shells":[2,8,18,13,2],"g4":"","rarity":"UR","rarityLabel":"对撞机限定","cost":12,"rColor":"#60A5FA","rColorName":"金属电弧蓝","rRole":"boost","rMw":28,"rHeat":0,"rNote":"锝（Tc）亮起金属电弧蓝！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":true},{"z":44,"sym":"Ru","zh":"钌","en":"Ruthenium","mass":"101.072","col":8,"row":5,"cat":"过渡金属","catKey":"transition","fact":"它的熔点约为 2334 °C。","shells":[2,8,18,14,2],"g4":"","rarity":"SR","rarityLabel":"史诗","cost":4,"rColor":"#60A5FA","rColorName":"金属电弧蓝","rRole":"boost","rMw":28,"rHeat":0,"rNote":"钌（Ru）亮起金属电弧蓝！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":45,"sym":"Rh","zh":"铑","en":"Rhodium","mass":"102.905502","col":9,"row":5,"cat":"过渡金属","catKey":"transition","fact":"它的熔点约为 1964 °C。","shells":[2,8,18,15,2],"g4":"","rarity":"SR","rarityLabel":"史诗","cost":4,"rColor":"#60A5FA","rColorName":"金属电弧蓝","rRole":"boost","rMw":28,"rHeat":0,"rNote":"铑（Rh）亮起金属电弧蓝！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":46,"sym":"Pd","zh":"钯","en":"Palladium","mass":"106.421","col":10,"row":5,"cat":"过渡金属","catKey":"transition","fact":"它的熔点约为 1555 °C。","shells":[2,8,18,16,2],"g4":"","rarity":"SR","rarityLabel":"史诗","cost":4,"rColor":"#60A5FA","rColorName":"金属电弧蓝","rRole":"boost","rMw":28,"rHeat":0,"rNote":"钯（Pd）亮起金属电弧蓝！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":47,"sym":"Ag","zh":"银","en":"Silver","mass":"107.86822","col":11,"row":5,"cat":"过渡金属","catKey":"transition","fact":"银在所有常见金属里导电性排名第一！古代人用它做银币和镜子，现代太阳能电池板里也少不了它。","shells":[2,8,18,17,2],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#E2E8F0","rColorName":"白银月华光","rRole":"boost","rMw":60,"rHeat":-8,"rNote":"导电之王白银接入变电站！发出清冷月华银光，发电传输直接开挂！","needsCollider":false},{"z":48,"sym":"Cd","zh":"镉","en":"Cadmium","mass":"112.4144","col":12,"row":5,"cat":"过渡金属","catKey":"transition","fact":"镉是核反应堆控制棒里的明星元素，最擅长一口吞掉乱跑的热中子，让核电站稳稳运行。","shells":[2,8,18,18,2],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#34D399","rColorName":"镉棒翠青光","rRole":"control","rMw":0,"rHeat":-48,"rNote":"核电站御用镉控制棒降下！翠青光闪过，暴躁的中子瞬间乖乖立正降温！","needsCollider":false},{"z":49,"sym":"In","zh":"铟","en":"Indium","mass":"114.8181","col":13,"row":5,"cat":"后过渡金属","catKey":"post","fact":"它的熔点约为 157 °C。","shells":[2,8,18,18,3],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#2DD4A8","rColorName":"轻金属薄荷光","rRole":"town","rMw":18,"rHeat":-6,"rNote":"铟（In）闪出轻金属薄荷光！它不是核燃料，已经自动运往旁边星星小镇当神奇建材啦！","needsCollider":false},{"z":50,"sym":"Sn","zh":"锡","en":"Tin","mass":"118.7107","col":14,"row":5,"cat":"后过渡金属","catKey":"post","fact":"它的熔点约为 232 °C。","shells":[2,8,18,18,4],"g4":"","rarity":"N","rarityLabel":"普通","cost":1,"rColor":"#2DD4A8","rColorName":"轻金属薄荷光","rRole":"town","rMw":18,"rHeat":-6,"rNote":"锡（Sn）闪出轻金属薄荷光！它不是核燃料，已经自动运往旁边星星小镇当神奇建材啦！","needsCollider":false},{"z":51,"sym":"Sb","zh":"锑","en":"Antimony","mass":"121.7601","col":15,"row":5,"cat":"类金属","catKey":"metalloid","fact":"它的熔点约为 631 °C。","shells":[2,8,18,18,5],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#38BDF8","rColorName":"半导体芯片青","rRole":"boost","rMw":32,"rHeat":0,"rNote":"锑（Sb）亮起半导体芯片青！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":52,"sym":"Te","zh":"碲","en":"Tellurium","mass":"127.603","col":16,"row":5,"cat":"类金属","catKey":"metalloid","fact":"它的熔点约为 450 °C。","shells":[2,8,18,18,6],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#38BDF8","rColorName":"半导体芯片青","rRole":"boost","rMw":32,"rHeat":0,"rNote":"碲（Te）亮起半导体芯片青！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":53,"sym":"I","zh":"碘","en":"Iodine","mass":"126.904473","col":17,"row":5,"cat":"双原子非金属","catKey":"nonmetal","fact":"它的熔点约为 114 °C。","shells":[2,8,18,18,7],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#7DD3FC","rColorName":"非金属星云蓝","rRole":"town","rMw":12,"rHeat":-5,"rNote":"碘（I）闪出非金属星云蓝！它不是核燃料，已经自动运往旁边星星小镇当神奇建材啦！","needsCollider":false},{"z":54,"sym":"Xe","zh":"氙","en":"Xenon","mass":"131.2936","col":18,"row":5,"cat":"稀有气体","catKey":"noble","fact":"氙气不仅能做成超级亮的汽车氙气大灯，还是太空深空探测器“离子推进器”的酷炫推进工质！","shells":[2,8,18,18,8],"g4":"","rarity":"SR","rarityLabel":"史诗","cost":4,"rColor":"#6366F1","rColorName":"氙灯深空蓝","rRole":"town","rMw":35,"rHeat":0,"rNote":"深空离子推进器的氙气蓝光亮起！星星小镇的航天发射塔通电预热！","needsCollider":false},{"z":55,"sym":"Cs","zh":"铯","en":"Cesium","mass":"132.905452","col":1,"row":6,"cat":"碱金属","catKey":"alkali","fact":"它的熔点约为 29 °C。","shells":[2,8,18,18,8,1],"g4":"","rarity":"SR","rarityLabel":"史诗","cost":4,"rColor":"#FF6B57","rColorName":"碱金属暖焰","rRole":"coolant","rMw":15,"rHeat":-18,"rNote":"铯（Cs）发出碱金属暖焰，在反应堆管道里帮忙稳压散热，让核电站更安全！","needsCollider":false},{"z":56,"sym":"Ba","zh":"钡","en":"Barium","mass":"137.3277","col":2,"row":6,"cat":"碱土金属","catKey":"alkaline","fact":"它的熔点约为 727 °C。","shells":[2,8,18,18,8,2],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#84CC16","rColorName":"钡焰苹果绿","rRole":"town","rMw":15,"rHeat":0,"rNote":"清新的苹果绿焰色！顺手做成防辐射重晶石盾墙，把核电站护得严严实实！","needsCollider":false},{"z":57,"sym":"La","zh":"镧","en":"Lanthanum","mass":"138.905477","col":3,"row":9,"cat":"镧系元素","catKey":"lanthanide","fact":"它的熔点约为 920 °C。","shells":[2,8,18,19,8,2],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#F472B6","rColorName":"稀土激光玫红","rRole":"boost","rMw":42,"rHeat":6,"rNote":"镧（La）亮起稀土激光玫红！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":58,"sym":"Ce","zh":"铈","en":"Cerium","mass":"140.1161","col":4,"row":9,"cat":"镧系元素","catKey":"lanthanide","fact":"它的熔点约为 795 °C。","shells":[2,8,18,20,8,2],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#F472B6","rColorName":"稀土激光玫红","rRole":"boost","rMw":42,"rHeat":6,"rNote":"铈（Ce）亮起稀土激光玫红！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":59,"sym":"Pr","zh":"镨","en":"Praseodymium","mass":"140.907662","col":5,"row":9,"cat":"镧系元素","catKey":"lanthanide","fact":"它的熔点约为 935 °C。","shells":[2,8,18,21,8,2],"g4":"","rarity":"SR","rarityLabel":"史诗","cost":4,"rColor":"#F472B6","rColorName":"稀土激光玫红","rRole":"boost","rMw":42,"rHeat":6,"rNote":"镨（Pr）亮起稀土激光玫红！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":60,"sym":"Nd","zh":"钕","en":"Neodymium","mass":"144.2423","col":6,"row":9,"cat":"镧系元素","catKey":"lanthanide","fact":"它的熔点约为 1024 °C。","shells":[2,8,18,22,8,2],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#F472B6","rColorName":"稀土激光玫红","rRole":"boost","rMw":42,"rHeat":6,"rNote":"钕（Nd）亮起稀土激光玫红！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":61,"sym":"Pm","zh":"钷","en":"Promethium","mass":"[145]","col":7,"row":9,"cat":"镧系元素","catKey":"lanthanide","fact":"它的熔点约为 1042 °C。","shells":[2,8,18,23,8,2],"g4":"","rarity":"UR","rarityLabel":"对撞机限定","cost":12,"rColor":"#F472B6","rColorName":"稀土激光玫红","rRole":"boost","rMw":42,"rHeat":6,"rNote":"钷（Pm）亮起稀土激光玫红！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":true},{"z":62,"sym":"Sm","zh":"钐","en":"Samarium","mass":"150.362","col":8,"row":9,"cat":"镧系元素","catKey":"lanthanide","fact":"它的熔点约为 1072 °C。","shells":[2,8,18,24,8,2],"g4":"","rarity":"SR","rarityLabel":"史诗","cost":4,"rColor":"#F472B6","rColorName":"稀土激光玫红","rRole":"boost","rMw":42,"rHeat":6,"rNote":"钐（Sm）亮起稀土激光玫红！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":63,"sym":"Eu","zh":"铕","en":"Europium","mass":"151.9641","col":9,"row":9,"cat":"镧系元素","catKey":"lanthanide","fact":"它的熔点约为 826 °C。","shells":[2,8,18,25,8,2],"g4":"","rarity":"SR","rarityLabel":"史诗","cost":4,"rColor":"#F472B6","rColorName":"稀土激光玫红","rRole":"boost","rMw":42,"rHeat":6,"rNote":"铕（Eu）亮起稀土激光玫红！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":64,"sym":"Gd","zh":"钆","en":"Gadolinium","mass":"157.253","col":10,"row":9,"cat":"镧系元素","catKey":"lanthanide","fact":"它的熔点约为 1312 °C。","shells":[2,8,18,26,8,2],"g4":"","rarity":"SR","rarityLabel":"史诗","cost":4,"rColor":"#F472B6","rColorName":"稀土激光玫红","rRole":"boost","rMw":42,"rHeat":6,"rNote":"钆（Gd）亮起稀土激光玫红！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":65,"sym":"Tb","zh":"铽","en":"Terbium","mass":"158.925352","col":11,"row":9,"cat":"镧系元素","catKey":"lanthanide","fact":"它的熔点约为 1356 °C。","shells":[2,8,18,27,8,2],"g4":"","rarity":"SR","rarityLabel":"史诗","cost":4,"rColor":"#F472B6","rColorName":"稀土激光玫红","rRole":"boost","rMw":42,"rHeat":6,"rNote":"铽（Tb）亮起稀土激光玫红！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":66,"sym":"Dy","zh":"镝","en":"Dysprosium","mass":"162.5001","col":12,"row":9,"cat":"镧系元素","catKey":"lanthanide","fact":"它的熔点约为 1407 °C。","shells":[2,8,18,28,8,2],"g4":"","rarity":"SR","rarityLabel":"史诗","cost":4,"rColor":"#F472B6","rColorName":"稀土激光玫红","rRole":"boost","rMw":42,"rHeat":6,"rNote":"镝（Dy）亮起稀土激光玫红！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":67,"sym":"Ho","zh":"钬","en":"Holmium","mass":"164.930332","col":13,"row":9,"cat":"镧系元素","catKey":"lanthanide","fact":"它的熔点约为 1461 °C。","shells":[2,8,18,29,8,2],"g4":"","rarity":"SR","rarityLabel":"史诗","cost":4,"rColor":"#F472B6","rColorName":"稀土激光玫红","rRole":"boost","rMw":42,"rHeat":6,"rNote":"钬（Ho）亮起稀土激光玫红！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":68,"sym":"Er","zh":"铒","en":"Erbium","mass":"167.2593","col":14,"row":9,"cat":"镧系元素","catKey":"lanthanide","fact":"它的熔点约为 1529 °C。","shells":[2,8,18,30,8,2],"g4":"","rarity":"SR","rarityLabel":"史诗","cost":4,"rColor":"#F472B6","rColorName":"稀土激光玫红","rRole":"boost","rMw":42,"rHeat":6,"rNote":"铒（Er）亮起稀土激光玫红！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":69,"sym":"Tm","zh":"铥","en":"Thulium","mass":"168.934222","col":15,"row":9,"cat":"镧系元素","catKey":"lanthanide","fact":"它的熔点约为 1545 °C。","shells":[2,8,18,31,8,2],"g4":"","rarity":"SR","rarityLabel":"史诗","cost":4,"rColor":"#F472B6","rColorName":"稀土激光玫红","rRole":"boost","rMw":42,"rHeat":6,"rNote":"铥（Tm）亮起稀土激光玫红！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":70,"sym":"Yb","zh":"镱","en":"Ytterbium","mass":"173.0451","col":16,"row":9,"cat":"镧系元素","catKey":"lanthanide","fact":"它的熔点约为 824 °C。","shells":[2,8,18,32,8,2],"g4":"","rarity":"SR","rarityLabel":"史诗","cost":4,"rColor":"#F472B6","rColorName":"稀土激光玫红","rRole":"boost","rMw":42,"rHeat":6,"rNote":"镱（Yb）亮起稀土激光玫红！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":71,"sym":"Lu","zh":"镥","en":"Lutetium","mass":"174.96681","col":17,"row":9,"cat":"镧系元素","catKey":"lanthanide","fact":"它的熔点约为 1652 °C。","shells":[2,8,18,32,9,2],"g4":"","rarity":"SR","rarityLabel":"史诗","cost":4,"rColor":"#F472B6","rColorName":"稀土激光玫红","rRole":"boost","rMw":42,"rHeat":6,"rNote":"镥（Lu）亮起稀土激光玫红！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":72,"sym":"Hf","zh":"铪","en":"Hafnium","mass":"178.492","col":4,"row":6,"cat":"过渡金属","catKey":"transition","fact":"它的熔点约为 2233 °C。","shells":[2,8,18,32,10,2],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#60A5FA","rColorName":"金属电弧蓝","rRole":"boost","rMw":28,"rHeat":0,"rNote":"铪（Hf）亮起金属电弧蓝！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":73,"sym":"Ta","zh":"钽","en":"Tantalum","mass":"180.947882","col":5,"row":6,"cat":"过渡金属","catKey":"transition","fact":"它的熔点约为 3017 °C。","shells":[2,8,18,32,11,2],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#60A5FA","rColorName":"金属电弧蓝","rRole":"boost","rMw":28,"rHeat":0,"rNote":"钽（Ta）亮起金属电弧蓝！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":74,"sym":"W","zh":"钨","en":"Tungsten","mass":"183.841","col":6,"row":6,"cat":"过渡金属","catKey":"transition","fact":"钨是所有纯金属里熔点最高的王者（高达 3422°C）！传统白炽灯泡里那根烧得通红却不会化掉的灯丝就是钨做的。","shells":[2,8,18,32,12,2],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#60A5FA","rColorName":"金属电弧蓝","rRole":"boost","rMw":28,"rHeat":0,"rNote":"钨（W）亮起金属电弧蓝！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":75,"sym":"Re","zh":"铼","en":"Rhenium","mass":"186.2071","col":7,"row":6,"cat":"过渡金属","catKey":"transition","fact":"它的熔点约为 3186 °C。","shells":[2,8,18,32,13,2],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#60A5FA","rColorName":"金属电弧蓝","rRole":"boost","rMw":28,"rHeat":0,"rNote":"铼（Re）亮起金属电弧蓝！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":76,"sym":"Os","zh":"锇","en":"Osmium","mass":"190.233","col":8,"row":6,"cat":"过渡金属","catKey":"transition","fact":"它的熔点约为 3033 °C。","shells":[2,8,18,32,14,2],"g4":"","rarity":"SSR","rarityLabel":"传说","cost":8,"rColor":"#60A5FA","rColorName":"金属电弧蓝","rRole":"boost","rMw":28,"rHeat":0,"rNote":"锇（Os）亮起金属电弧蓝！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":77,"sym":"Ir","zh":"铱","en":"Iridium","mass":"192.2173","col":9,"row":6,"cat":"过渡金属","catKey":"transition","fact":"它的熔点约为 2446 °C。","shells":[2,8,18,32,15,2],"g4":"","rarity":"SSR","rarityLabel":"传说","cost":8,"rColor":"#60A5FA","rColorName":"金属电弧蓝","rRole":"boost","rMw":28,"rHeat":0,"rNote":"铱（Ir）亮起金属电弧蓝！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":78,"sym":"Pt","zh":"铂","en":"Platinum","mass":"195.0849","col":10,"row":6,"cat":"过渡金属","catKey":"transition","fact":"它的熔点约为 1768 °C。","shells":[2,8,18,32,16,2],"g4":"","rarity":"SSR","rarityLabel":"传说","cost":8,"rColor":"#60A5FA","rColorName":"金属电弧蓝","rRole":"boost","rMw":28,"rHeat":0,"rNote":"铂（Pt）亮起金属电弧蓝！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":79,"sym":"Au","zh":"金","en":"Gold","mass":"196.966569","col":11,"row":6,"cat":"过渡金属","catKey":"transition","fact":"黄金延展性惊人，1 克黄金就能拉出两三公里长的极细金丝！地球上的黄金大多诞生于中子星相撞的宇宙烟花。","shells":[2,8,18,32,17,2],"g4":"","rarity":"SSR","rarityLabel":"传说","cost":8,"rColor":"#FACC15","rColorName":"黄金帝王金","rRole":"boost","rMw":85,"rHeat":0,"rNote":"传说级黄金触点装入核心控制台！闪耀耀眼帝王金光，全站输出超级加倍！","needsCollider":false},{"z":80,"sym":"Hg","zh":"汞","en":"Mercury","mass":"200.5923","col":12,"row":6,"cat":"过渡金属","catKey":"transition","fact":"汞就是水银，是唯一一种在常温下呈液态的金属！它像会流动的小银珠，但有毒，绝对不能用手碰哦。","shells":[2,8,18,32,18,2],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#60A5FA","rColorName":"金属电弧蓝","rRole":"boost","rMw":28,"rHeat":0,"rNote":"汞（Hg）亮起金属电弧蓝！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":false},{"z":81,"sym":"Tl","zh":"铊","en":"Thallium","mass":"204.38","col":13,"row":6,"cat":"后过渡金属","catKey":"post","fact":"它的熔点约为 304 °C。","shells":[2,8,18,32,18,3],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#2DD4A8","rColorName":"轻金属薄荷光","rRole":"town","rMw":18,"rHeat":-6,"rNote":"铊（Tl）闪出轻金属薄荷光！它不是核燃料，已经自动运往旁边星星小镇当神奇建材啦！","needsCollider":false},{"z":82,"sym":"Pb","zh":"铅","en":"Lead","mass":"207.21","col":14,"row":6,"cat":"后过渡金属","catKey":"post","fact":"它的熔点约为 327 °C。","shells":[2,8,18,32,18,4],"g4":"","rarity":"N","rarityLabel":"普通","cost":1,"rColor":"#94A3B8","rColorName":"铅盾银灰光","rRole":"coolant","rMw":10,"rHeat":-30,"rNote":"液态铅冷却兼超级防辐射装甲上线！把核电站护得铜墙铁壁，温度直降！","needsCollider":false},{"z":83,"sym":"Bi","zh":"铋","en":"Bismuth","mass":"208.980401","col":15,"row":6,"cat":"后过渡金属","catKey":"post","fact":"它的熔点约为 272 °C。","shells":[2,8,18,32,18,5],"g4":"","rarity":"R","rarityLabel":"稀有","cost":2,"rColor":"#2DD4A8","rColorName":"轻金属薄荷光","rRole":"town","rMw":18,"rHeat":-6,"rNote":"铋（Bi）闪出轻金属薄荷光！它不是核燃料，已经自动运往旁边星星小镇当神奇建材啦！","needsCollider":false},{"z":84,"sym":"Po","zh":"钋","en":"Polonium","mass":"[209]","col":16,"row":6,"cat":"后过渡金属","catKey":"post","fact":"它的熔点约为 254 °C。","shells":[2,8,18,32,18,6],"g4":"","rarity":"SR","rarityLabel":"史诗","cost":4,"rColor":"#2DD4A8","rColorName":"轻金属薄荷光","rRole":"town","rMw":18,"rHeat":-6,"rNote":"钋（Po）闪出轻金属薄荷光！它不是核燃料，已经自动运往旁边星星小镇当神奇建材啦！","needsCollider":false},{"z":85,"sym":"At","zh":"砹","en":"Astatine","mass":"[210]","col":17,"row":6,"cat":"类金属","catKey":"metalloid","fact":"它的熔点约为 302 °C。","shells":[2,8,18,32,18,7],"g4":"","rarity":"UR","rarityLabel":"对撞机限定","cost":12,"rColor":"#38BDF8","rColorName":"半导体芯片青","rRole":"boost","rMw":32,"rHeat":0,"rNote":"砹（At）亮起半导体芯片青！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":true},{"z":86,"sym":"Rn","zh":"氡","en":"Radon","mass":"[222]","col":18,"row":6,"cat":"稀有气体","catKey":"noble","fact":"它的熔点约为 -71 °C。","shells":[2,8,18,32,18,8],"g4":"","rarity":"SR","rarityLabel":"史诗","cost":4,"rColor":"#A78BFA","rColorName":"稀有气体霓虹紫","rRole":"coolant","rMw":18,"rHeat":-20,"rNote":"氡（Rn）发出稀有气体霓虹紫，在反应堆管道里帮忙稳压散热，让核电站更安全！","needsCollider":false},{"z":87,"sym":"Fr","zh":"钫","en":"Francium","mass":"[223]","col":1,"row":7,"cat":"碱金属","catKey":"alkali","fact":"它的熔点约为 27 °C。","shells":[2,8,18,32,18,8,1],"g4":"","rarity":"UR","rarityLabel":"对撞机限定","cost":12,"rColor":"#FF6B57","rColorName":"碱金属暖焰","rRole":"coolant","rMw":15,"rHeat":-18,"rNote":"钫（Fr）发出碱金属暖焰，在反应堆管道里帮忙稳压散热，让核电站更安全！","needsCollider":true},{"z":88,"sym":"Ra","zh":"镭","en":"Radium","mass":"[226]","col":2,"row":7,"cat":"碱土金属","catKey":"alkaline","fact":"居里夫人历经千辛万苦提炼出的放射性元素镭，在黑暗中会发出幽幽的淡蓝色荧光，曾震撼了整个物理学界。","shells":[2,8,18,32,18,8,2],"g4":"","rarity":"SSR","rarityLabel":"传说","cost":8,"rColor":"#38BDF8","rColorName":"镭光幽冥蓝","rRole":"fission","rMw":95,"rHeat":28,"rNote":"居里夫人发现的镭发出神秘幽蓝荧光，稳定释放核衰变热能给小镇供电！","needsCollider":false},{"z":89,"sym":"Ac","zh":"锕","en":"Actinium","mass":"[227]","col":3,"row":10,"cat":"锕系元素","catKey":"actinide","fact":"它的熔点约为 1227 °C。","shells":[2,8,18,32,19,8,2],"g4":"","rarity":"SR","rarityLabel":"史诗","cost":4,"rColor":"#34D399","rColorName":"锕系核能翠绿","rRole":"fission","rMw":125,"rHeat":32,"rNote":"锕（Ac）属于放射性核能家族，投入堆芯释放炽热粒子流，为星星小镇澎湃发电！","needsCollider":false},{"z":90,"sym":"Th","zh":"钍","en":"Thorium","mass":"232.03774","col":4,"row":10,"cat":"锕系元素","catKey":"actinide","fact":"钍是未来“第四代钍基熔盐核电站”的超级清洁核燃料，在地球上的储量比铀还要丰富！","shells":[2,8,18,32,20,8,2],"g4":"","rarity":"SSR","rarityLabel":"传说","cost":8,"rColor":"#22D3EE","rColorName":"熔盐极光蓝","rRole":"fission","rMw":115,"rHeat":24,"rNote":"钍基熔盐裂变启动！干净高效、发热温和，是未来第四代核电之星！","needsCollider":false},{"z":91,"sym":"Pa","zh":"镤","en":"Protactinium","mass":"231.035882","col":5,"row":10,"cat":"锕系元素","catKey":"actinide","fact":"它的熔点约为 1568 °C。","shells":[2,8,18,32,21,8,2],"g4":"","rarity":"SR","rarityLabel":"史诗","cost":4,"rColor":"#34D399","rColorName":"锕系核能翠绿","rRole":"fission","rMw":125,"rHeat":32,"rNote":"镤（Pa）属于放射性核能家族，投入堆芯释放炽热粒子流，为星星小镇澎湃发电！","needsCollider":false},{"z":92,"sym":"U","zh":"铀","en":"Uranium","mass":"238.028913","col":6,"row":10,"cat":"锕系元素","catKey":"actinide","fact":"核物理大明星铀！铀-235 发生核裂变链式反应时释放的能量超乎想象——1 公斤铀产生的能量，相当于燃烧几千吨煤炭！","shells":[2,8,18,32,22,8,2],"g4":"","rarity":"SSR","rarityLabel":"传说","cost":8,"rColor":"#00E5FF","rColorName":"切伦科夫冰蓝","rRole":"fission","rMw":145,"rHeat":36,"rNote":"铀-235 中子链式裂变！反应堆涌出梦幻的切伦科夫冰蓝强光，电力狂飙！","needsCollider":false},{"z":93,"sym":"Np","zh":"镎","en":"Neptunium","mass":"[237]","col":7,"row":10,"cat":"锕系元素","catKey":"actinide","fact":"它的熔点约为 639 °C。","shells":[2,8,18,32,23,8,2],"g4":"","rarity":"UR","rarityLabel":"对撞机限定","cost":12,"rColor":"#34D399","rColorName":"锕系核能翠绿","rRole":"fission","rMw":125,"rHeat":32,"rNote":"镎（Np）属于放射性核能家族，投入堆芯释放炽热粒子流，为星星小镇澎湃发电！","needsCollider":true},{"z":94,"sym":"Pu","zh":"钚","en":"Plutonium","mass":"[244]","col":8,"row":10,"cat":"锕系元素","catKey":"actinide","fact":"钚-238 能持续稳定地发出热量，旅行者号探测器和好奇号火星车能飞出太阳系或在火星工作十几年，全靠它当“核电池”！","shells":[2,8,18,32,24,8,2],"g4":"","rarity":"UR","rarityLabel":"对撞机限定","cost":12,"rColor":"#38F9D7","rColorName":"核能翡翠青","rRole":"fission","rMw":170,"rHeat":42,"rNote":"钚-239 超级核燃料点燃！堆芯射出翡翠青高能辉光，整座小镇电力拉满！","needsCollider":true},{"z":95,"sym":"Am","zh":"镅","en":"Americium","mass":"[243]","col":9,"row":10,"cat":"锕系元素","catKey":"actinide","fact":"它的熔点约为 1176 °C。","shells":[2,8,18,32,25,8,2],"g4":"","rarity":"UR","rarityLabel":"对撞机限定","cost":12,"rColor":"#34D399","rColorName":"锕系核能翠绿","rRole":"fission","rMw":125,"rHeat":32,"rNote":"镅（Am）属于放射性核能家族，投入堆芯释放炽热粒子流，为星星小镇澎湃发电！","needsCollider":true},{"z":96,"sym":"Cm","zh":"锔","en":"Curium","mass":"[247]","col":10,"row":10,"cat":"锕系元素","catKey":"actinide","fact":"它的熔点约为 1340 °C。","shells":[2,8,18,32,26,8,2],"g4":"","rarity":"UR","rarityLabel":"对撞机限定","cost":12,"rColor":"#34D399","rColorName":"锕系核能翠绿","rRole":"fission","rMw":125,"rHeat":32,"rNote":"锔（Cm）属于放射性核能家族，投入堆芯释放炽热粒子流，为星星小镇澎湃发电！","needsCollider":true},{"z":97,"sym":"Bk","zh":"锫","en":"Berkelium","mass":"[247]","col":11,"row":10,"cat":"锕系元素","catKey":"actinide","fact":"它的熔点约为 986 °C。","shells":[2,8,18,32,27,8,2],"g4":"","rarity":"UR","rarityLabel":"对撞机限定","cost":12,"rColor":"#34D399","rColorName":"锕系核能翠绿","rRole":"fission","rMw":125,"rHeat":32,"rNote":"锫（Bk）属于放射性核能家族，投入堆芯释放炽热粒子流，为星星小镇澎湃发电！","needsCollider":true},{"z":98,"sym":"Cf","zh":"锎","en":"Californium","mass":"[251]","col":12,"row":10,"cat":"锕系元素","catKey":"actinide","fact":"它的熔点约为 900 °C。","shells":[2,8,18,32,28,8,2],"g4":"","rarity":"UR","rarityLabel":"对撞机限定","cost":12,"rColor":"#F472B6","rColorName":"锎中子星粉","rRole":"fission","rMw":190,"rHeat":48,"rNote":"传说级中子源锎-252 投入堆芯！粉紫色高能粒子流爆发，瞬间点亮整座未来城！","needsCollider":true},{"z":99,"sym":"Es","zh":"锿","en":"Einsteinium","mass":"[252]","col":13,"row":10,"cat":"锕系元素","catKey":"actinide","fact":"它的熔点约为 860 °C。","shells":[2,8,18,32,29,8,2],"g4":"","rarity":"UR","rarityLabel":"对撞机限定","cost":12,"rColor":"#34D399","rColorName":"锕系核能翠绿","rRole":"fission","rMw":125,"rHeat":32,"rNote":"锿（Es）属于放射性核能家族，投入堆芯释放炽热粒子流，为星星小镇澎湃发电！","needsCollider":true},{"z":100,"sym":"Fm","zh":"镄","en":"Fermium","mass":"[257]","col":14,"row":10,"cat":"锕系元素","catKey":"actinide","fact":"它的熔点约为 1527 °C。","shells":[2,8,18,32,30,8,2],"g4":"","rarity":"UR","rarityLabel":"对撞机限定","cost":12,"rColor":"#34D399","rColorName":"锕系核能翠绿","rRole":"fission","rMw":125,"rHeat":32,"rNote":"镄（Fm）属于放射性核能家族，投入堆芯释放炽热粒子流，为星星小镇澎湃发电！","needsCollider":true},{"z":101,"sym":"Md","zh":"钔","en":"Mendelevium","mass":"[258]","col":15,"row":10,"cat":"锕系元素","catKey":"actinide","fact":"这是在实验室中合成的元素；它的英文名是 Mendelevium。","shells":[2,8,18,32,31,8,2],"g4":"","rarity":"UR","rarityLabel":"对撞机限定","cost":12,"rColor":"#34D399","rColorName":"锕系核能翠绿","rRole":"fission","rMw":125,"rHeat":32,"rNote":"钔（Md）属于放射性核能家族，投入堆芯释放炽热粒子流，为星星小镇澎湃发电！","needsCollider":true},{"z":102,"sym":"No","zh":"锘","en":"Nobelium","mass":"[259]","col":16,"row":10,"cat":"锕系元素","catKey":"actinide","fact":"这是在实验室中合成的元素；它的英文名是 Nobelium。","shells":[2,8,18,32,32,8,2],"g4":"","rarity":"UR","rarityLabel":"对撞机限定","cost":12,"rColor":"#34D399","rColorName":"锕系核能翠绿","rRole":"fission","rMw":125,"rHeat":32,"rNote":"锘（No）属于放射性核能家族，投入堆芯释放炽热粒子流，为星星小镇澎湃发电！","needsCollider":true},{"z":103,"sym":"Lr","zh":"铹","en":"Lawrencium","mass":"[266]","col":17,"row":10,"cat":"锕系元素","catKey":"actinide","fact":"这是在实验室中合成的元素；它的英文名是 Lawrencium。","shells":[2,8,18,32,32,9,2],"g4":"","rarity":"UR","rarityLabel":"对撞机限定","cost":12,"rColor":"#34D399","rColorName":"锕系核能翠绿","rRole":"fission","rMw":125,"rHeat":32,"rNote":"铹（Lr）属于放射性核能家族，投入堆芯释放炽热粒子流，为星星小镇澎湃发电！","needsCollider":true},{"z":104,"sym":"Rf","zh":"𬬻","en":"Rutherfordium","mass":"[267]","col":4,"row":7,"cat":"过渡金属","catKey":"transition","fact":"这是在实验室中合成的元素；它的英文名是 Rutherfordium。","shells":[2,8,18,32,32,10,2],"g4":"","rarity":"UR","rarityLabel":"对撞机限定","cost":12,"rColor":"#60A5FA","rColorName":"金属电弧蓝","rRole":"fission","rMw":220,"rHeat":48,"rNote":"𬬻（Rf）亮起金属电弧蓝！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":true},{"z":105,"sym":"Db","zh":"𬭊","en":"Dubnium","mass":"[268]","col":5,"row":7,"cat":"过渡金属","catKey":"transition","fact":"这是在实验室中合成的元素；它的英文名是 Dubnium。","shells":[2,8,18,32,32,11,2],"g4":"","rarity":"UR","rarityLabel":"对撞机限定","cost":12,"rColor":"#60A5FA","rColorName":"金属电弧蓝","rRole":"fission","rMw":220,"rHeat":48,"rNote":"𬭊（Db）亮起金属电弧蓝！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":true},{"z":106,"sym":"Sg","zh":"𬭳","en":"Seaborgium","mass":"[269]","col":6,"row":7,"cat":"过渡金属","catKey":"transition","fact":"这是在实验室中合成的元素；它的英文名是 Seaborgium。","shells":[2,8,18,32,32,12,2],"g4":"","rarity":"UR","rarityLabel":"对撞机限定","cost":12,"rColor":"#60A5FA","rColorName":"金属电弧蓝","rRole":"fission","rMw":220,"rHeat":48,"rNote":"𬭳（Sg）亮起金属电弧蓝！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":true},{"z":107,"sym":"Bh","zh":"𬭛","en":"Bohrium","mass":"[270]","col":7,"row":7,"cat":"过渡金属","catKey":"transition","fact":"这是在实验室中合成的元素；它的英文名是 Bohrium。","shells":[2,8,18,32,32,13,2],"g4":"","rarity":"UR","rarityLabel":"对撞机限定","cost":12,"rColor":"#60A5FA","rColorName":"金属电弧蓝","rRole":"fission","rMw":220,"rHeat":48,"rNote":"𬭛（Bh）亮起金属电弧蓝！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":true},{"z":108,"sym":"Hs","zh":"𬭶","en":"Hassium","mass":"[269]","col":8,"row":7,"cat":"过渡金属","catKey":"transition","fact":"这是在实验室中合成的元素；它的英文名是 Hassium。","shells":[2,8,18,32,32,14,2],"g4":"","rarity":"UR","rarityLabel":"对撞机限定","cost":12,"rColor":"#60A5FA","rColorName":"金属电弧蓝","rRole":"fission","rMw":220,"rHeat":48,"rNote":"𬭶（Hs）亮起金属电弧蓝！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":true},{"z":109,"sym":"Mt","zh":"鿏","en":"Meitnerium","mass":"[278]","col":9,"row":7,"cat":"性质仍在研究","catKey":"unknown","fact":"这是在实验室中合成的元素；它的英文名是 Meitnerium。","shells":[2,8,18,32,32,15,2],"g4":"","rarity":"UR","rarityLabel":"对撞机限定","cost":12,"rColor":"#C084FC","rColorName":"超重粒子紫芒","rRole":"fission","rMw":220,"rHeat":48,"rNote":"鿏（Mt）属于放射性核能家族，投入堆芯释放炽热粒子流，为星星小镇澎湃发电！","needsCollider":true},{"z":110,"sym":"Ds","zh":"鐽","en":"Darmstadtium","mass":"[281]","col":10,"row":7,"cat":"性质仍在研究","catKey":"unknown","fact":"这是在实验室中合成的元素；它的英文名是 Darmstadtium。","shells":[2,8,18,32,32,16,2],"g4":"","rarity":"UR","rarityLabel":"对撞机限定","cost":12,"rColor":"#C084FC","rColorName":"超重粒子紫芒","rRole":"fission","rMw":220,"rHeat":48,"rNote":"鐽（Ds）属于放射性核能家族，投入堆芯释放炽热粒子流，为星星小镇澎湃发电！","needsCollider":true},{"z":111,"sym":"Rg","zh":"錀","en":"Roentgenium","mass":"[282]","col":11,"row":7,"cat":"性质仍在研究","catKey":"unknown","fact":"这是在实验室中合成的元素；它的英文名是 Roentgenium。","shells":[2,8,18,32,32,17,2],"g4":"","rarity":"UR","rarityLabel":"对撞机限定","cost":12,"rColor":"#C084FC","rColorName":"超重粒子紫芒","rRole":"fission","rMw":220,"rHeat":48,"rNote":"錀（Rg）属于放射性核能家族，投入堆芯释放炽热粒子流，为星星小镇澎湃发电！","needsCollider":true},{"z":112,"sym":"Cn","zh":"鎶","en":"Copernicium","mass":"[285]","col":12,"row":7,"cat":"过渡金属","catKey":"transition","fact":"这是在实验室中合成的元素；它的英文名是 Copernicium。","shells":[2,8,18,32,32,18,2],"g4":"","rarity":"UR","rarityLabel":"对撞机限定","cost":12,"rColor":"#60A5FA","rColorName":"金属电弧蓝","rRole":"fission","rMw":220,"rHeat":48,"rNote":"鎶（Cn）亮起金属电弧蓝！虽然不直接裂变，但帮星星核电站升级了特种合金与电路，电力效率提升！","needsCollider":true},{"z":113,"sym":"Nh","zh":"鉨","en":"Nihonium","mass":"[286]","col":13,"row":7,"cat":"性质仍在研究","catKey":"unknown","fact":"这是在实验室中合成的元素；它的英文名是 Nihonium。","shells":[2,8,18,32,32,18,3],"g4":"","rarity":"UR","rarityLabel":"对撞机限定","cost":12,"rColor":"#C084FC","rColorName":"超重粒子紫芒","rRole":"fission","rMw":220,"rHeat":48,"rNote":"鉨（Nh）属于放射性核能家族，投入堆芯释放炽热粒子流，为星星小镇澎湃发电！","needsCollider":true},{"z":114,"sym":"Fl","zh":"鈇","en":"Flerovium","mass":"[289]","col":14,"row":7,"cat":"后过渡金属","catKey":"post","fact":"这是在实验室中合成的元素；它的英文名是 Flerovium。","shells":[2,8,18,32,32,18,4],"g4":"","rarity":"UR","rarityLabel":"对撞机限定","cost":12,"rColor":"#2DD4A8","rColorName":"轻金属薄荷光","rRole":"fission","rMw":220,"rHeat":48,"rNote":"鈇（Fl）闪出轻金属薄荷光！它不是核燃料，已经自动运往旁边星星小镇当神奇建材啦！","needsCollider":true},{"z":115,"sym":"Mc","zh":"镆","en":"Moscovium","mass":"[289]","col":15,"row":7,"cat":"性质仍在研究","catKey":"unknown","fact":"这是在实验室中合成的元素；它的英文名是 Moscovium。","shells":[2,8,18,32,32,18,5],"g4":"","rarity":"UR","rarityLabel":"对撞机限定","cost":12,"rColor":"#C084FC","rColorName":"超重粒子紫芒","rRole":"fission","rMw":220,"rHeat":48,"rNote":"镆（Mc）属于放射性核能家族，投入堆芯释放炽热粒子流，为星星小镇澎湃发电！","needsCollider":true},{"z":116,"sym":"Lv","zh":"鉝","en":"Livermorium","mass":"[293]","col":16,"row":7,"cat":"性质仍在研究","catKey":"unknown","fact":"这是在实验室中合成的元素；它的英文名是 Livermorium。","shells":[2,8,18,32,32,18,6],"g4":"","rarity":"UR","rarityLabel":"对撞机限定","cost":12,"rColor":"#C084FC","rColorName":"超重粒子紫芒","rRole":"fission","rMw":220,"rHeat":48,"rNote":"鉝（Lv）属于放射性核能家族，投入堆芯释放炽热粒子流，为星星小镇澎湃发电！","needsCollider":true},{"z":117,"sym":"Ts","zh":"鿬","en":"Tennessine","mass":"[294]","col":17,"row":7,"cat":"性质仍在研究","catKey":"unknown","fact":"这是在实验室中合成的元素；它的英文名是 Tennessine。","shells":[2,8,18,32,32,18,7],"g4":"","rarity":"UR","rarityLabel":"对撞机限定","cost":12,"rColor":"#C084FC","rColorName":"超重粒子紫芒","rRole":"fission","rMw":220,"rHeat":48,"rNote":"鿬（Ts）属于放射性核能家族，投入堆芯释放炽热粒子流，为星星小镇澎湃发电！","needsCollider":true},{"z":118,"sym":"Og","zh":"鿫","en":"Oganesson","mass":"[294]","col":18,"row":7,"cat":"性质仍在研究","catKey":"unknown","fact":"鿫（Og）是目前人类在粒子加速器里造出的原子序数最大的终极元素，只存在不到千分之一秒，是周期表右下角的终极 Boss！","shells":[2,8,18,32,32,18,8],"g4":"","rarity":"UR","rarityLabel":"对撞机限定","cost":12,"rColor":"#E879F9","rColorName":"鿫终极极光","rRole":"fission","rMw":220,"rHeat":50,"rNote":"118 号终极 Boss 鿫降临！堆芯爆发宇宙奇点级极光，星星小镇直接迈入星际时代！","needsCollider":true}];
  // 真实核物理分类校准：
  // 1) 控制棒减功率 (<0 MW)：硼 B、镉 Cd、钐 Sm、钆 Gd、铪 Hf（真正吸收中子降功率+强降温，免耗⚡）
  // 2) 真实核聚变/核裂变/慢化反射/超导电网 (>0 MW)：消耗 1⚡ 续电 4 小时并真实升温
  // 3) 非核反应化学/冷却元素 (=0 MW)：不加功率也不减功率，免耗⚡，照常放 3D 化学特效与实现居民心愿
  const CONTROL_RODS = {
    5:  { rMw: -60, rHeat: -65, rNote: "硼控制棒深插堆芯！吸收热中子直接降低反应堆功率（-60 MW）并强力降温！" },
    48: { rMw: -70, rHeat: -75, rNote: "镉控制棒插入堆芯！一口吞掉多余中子，迅速拉低功率（-70 MW）稳住堆温！" },
    62: { rMw: -50, rHeat: -55, rNote: "钐控制棒吸收中子！平稳拉低堆芯功率（-50 MW）并散热！" },
    64: { rMw: -65, rHeat: -70, rNote: "钆是中子吸收冠军！立刻压低功率（-65 MW）强效给堆芯降温！" },
    72: { rMw: -55, rHeat: -60, rNote: "核潜艇同款铪控制棒就位！精准降功率（-55 MW）防过热！" }
  };
  const POWER_BOOST_Z = new Set([1, 3, 4, 6, 14, 29, 40, 47, 79]);
  ELEMENTS.forEach(el => {
    if (CONTROL_RODS[el.z]) {
      el.rRole = "control";
      el.rMw = CONTROL_RODS[el.z].rMw;
      el.rHeat = CONTROL_RODS[el.z].rHeat;
      el.rNote = CONTROL_RODS[el.z].rNote;
    } else if (el.z >= 88) {
      el.rRole = "fission";
      el.rMw = Math.max(95, Number(el.rMw) || 120);
      el.rHeat = Math.max(85, Number(el.rHeat) || 95);
    } else if (POWER_BOOST_Z.has(el.z)) {
      if (el.z === 1) { el.rMw = 130; el.rHeat = 75; }
      else if (el.z === 3) { el.rMw = 75; el.rHeat = 45; }
      else if (el.z === 4) { el.rMw = 45; el.rHeat = 18; }
      else if (el.z === 6) { el.rMw = 55; el.rHeat = 20; }
      else if (el.z === 14) { el.rMw = 30; el.rHeat = 6; }
      else if (el.z === 29) { el.rMw = 50; el.rHeat = 8; }
      else if (el.z === 40) { el.rMw = 40; el.rHeat = 10; }
      else if (el.z === 47) { el.rMw = 60; el.rHeat = 5; }
      else if (el.z === 79) { el.rMw = 85; el.rHeat = 10; }
    } else {
      el.rMw = 0;
      if (el.rRole === "coolant") {
        el.rHeat = Math.min(-30, Number(el.rHeat) || -35);
      } else {
        el.rHeat = 0;
      }
    }
  });

  const BY_Z = Object.create(null);
  ELEMENTS.forEach(e => { BY_Z[e.z] = e; });

  function readJson(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function writeJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch (e) {
      return false;
    }
  }

  function getSources() {
    const en = readJson(EN_KEY) || {};
    const zh = readJson(ZH_KEY) || {};

    const enRawStars = count(Number(en.stars) || 0);
    const enMastered = en.mastered ? Object.keys(en.mastered).filter(k => en.mastered[k]).length : 0;
    // 保住星星账面上已有的 70+ 颗星不缩水，后续每新会写 1 词 = +1 ⭐
    const enStars = Math.max(enMastered, enRawStars);

    // 英语复习能量：新版 reviewPoints (每3次有效旧词复习+1) + 兼容阿珩旧版 reviewRewards
    const enReviewCount = count(Number(en.reviewCount) || 0);
    const enReviewNeed = EN_REVIEWS_PER_POWER - (enReviewCount % EN_REVIEWS_PER_POWER);
    const enPower = Math.floor(enReviewCount / EN_REVIEWS_PER_POWER) + count(en.reviewRewards);

    // 汉字星星：v2 要求新字独立默写满 3 遍加入 firstMastered 才 +1 ⭐（并无损保住旧版已得星星）
    const zhFirstList = Array.isArray(zh.firstMastered) ? zh.firstMastered : [];
    const zhEarnedList = Array.isArray(zh.earned) ? zh.earned : [];
    const zhRecordsLearned = zh.records
      ? Object.values(zh.records).filter(r => r && Number(r.ok) > 0).length
      : 0;
    const zhUnlockedLegacy = count(Number(zh.unlocked) || 0);
    const zhUnionCount = new Set([...zhFirstList, ...zhEarnedList]).size;
    const zhStars = zh.v2MasteryMigrated
      ? Math.max(zhUnionCount, count(Number(zh.legacyStars) || 0))
      : Math.max(zhUnionCount, zhRecordsLearned, zhUnlockedLegacy);

    // 汉字发电能量：熟字复习每 2 字 +1 ⚡ + 趣味选字/炼金/多音字/古诗游戏每 5 题 +1 ⚡ + 每日练习奖励 + 隔天巩固
    const zhReviewCount = count(Number(zh.reviewCount) || 0);
    const zhReviewNeed = ZH_REVIEWS_PER_POWER - (zhReviewCount % ZH_REVIEWS_PER_POWER);
    const zhGameHits = count(Number(zh.gameHits) || 0);
    const zhGamePower = Math.floor(zhGameHits / 5);
    const zhPower = Math.floor(zhReviewCount / ZH_REVIEWS_PER_POWER) + zhGamePower + count(zh.practiceRewards) + zhEarnedList.length;

    return {
      enStars,
      enMastered,
      enPower,
      enReviewCount,
      enReviewNeed,
      zhStars,
      zhPower,
      zhReviewCount,
      zhReviewNeed,
      // Legacy compat aliases
      enEnergy: enStars,
      enNextNeed: 1,
      zhEnergy: zhStars
    };
  }

  function loadHub() {
    const raw = readJson(HUB_KEY) || {};
    const lit = Array.isArray(raw.lit)
      ? Array.from(new Set(raw.lit.map(Number).filter(n => n >= 1 && n <= 118)))
      : [];
    if (!lit.includes(1)) lit.unshift(1);

    const meta = raw.litMeta && typeof raw.litMeta === "object" ? { ...raw.litMeta } : { "1": { source: "starter", cost: 0 } };
    const legacy = Math.min(118, count((readJson(ZH_KEY) || {}).unlocked));
    let dirty = false;
    for (let z = 1; z <= legacy; z++) {
      if (!lit.includes(z)) {
        lit.push(z);
        meta[z] = { source: "legacy_chinese", cost: 0 };
        dirty = true;
      }
    }

    const levels = raw.levels && typeof raw.levels === "object" ? { ...raw.levels } : {};
    lit.forEach(z => {
      if (!levels[z] || levels[z] < 1) levels[z] = 1;
    });

    // Dual-currency migration: preserve existing lit elements cleanly & never put user into star debt!
    let spentStars = typeof raw.spentStars === "number" && raw.spentStars >= 0
      ? raw.spentStars
      : (typeof raw.spentEnergy === "number" && raw.spentEnergy >= 0 ? raw.spentEnergy : Math.max(0, lit.length - 1));

    let spentPower = typeof raw.spentPower === "number" && raw.spentPower >= 0 ? raw.spentPower : 0;
    let starBonus = Number(raw.starBonus ?? raw.bonus) || 0;
    // 首次升级双货币赠送 +6 ⚡ 启动发电能量，让星星马上能体验给小镇充电！
    let powerBonus = typeof raw.powerBonus === "number" ? raw.powerBonus : 6;
    let dualMigrated = Boolean(raw.dualMigratedV1);

    if (!dualMigrated) {
      const src = getSources();
      const grossStars = src.enStars + src.zhStars + starBonus;
      // 确保迁移后星星账面绝对不欠债，且之前已点亮的元素按每颗 1⭐ 温和折算（绝不吞掉他的 70 多颗星！）
      const gentlePastSpent = Math.min(Math.max(0, lit.length - 1), grossStars);
      spentStars = Math.min(spentStars, gentlePastSpent);
      dualMigrated = true;
      dirty = true;
    }

    const hub = {
      lit,
      litMeta: meta,
      levels,
      spentStars,
      spentPower,
      starBonus,
      powerBonus,
      dualMigratedV1: dualMigrated,
      theme: raw.theme === "cream" ? "cream" : "dark",
      // Legacy compat field
      spentEnergy: spentStars,
      bonus: starBonus
    };
    if (dirty) saveHub(hub);
    return hub;
  }

  function saveHub(h) {
    h.spentEnergy = h.spentStars;
    h.bonus = h.starBonus;
    return writeJson(HUB_KEY, h);
  }

  function getElementLevel(z) {
    const hub = loadHub();
    return hub.lit.includes(Number(z)) ? Math.min(3, Math.max(1, Number(hub.levels[z]) || 1)) : 0;
  }

  function getUpgradeCost(z, currentLevel) {
    const el = BY_Z[Number(z)];
    if (!el) return 999;
    const lv = currentLevel || getElementLevel(z) || 1;
    if (lv >= 3) return 0;
    return lv === 1 ? Math.max(2, el.cost) : Math.max(4, el.cost * 2);
  }

  function getElementEffectiveMw(z) {
    const el = BY_Z[Number(z)];
    if (!el) return 0;
    const lv = Math.max(1, getElementLevel(z) || 1);
    const mult = LEVEL_MULTS[lv] || 1;
    return el.rMw !== 0 ? Math.round(el.rMw * mult) : 0;
  }

  function getElementStageTitle(el, lv) {
    if (!el) return "";
    if (el.z === 1) return ["", "Lv.1 氕 (普通氢核)", "Lv.2 氘 (重氢核聚变燃料)", "Lv.3 氚 (超重氢人造太阳王牌)"][lv];
    if (el.z === 2) return ["", "Lv.1 氦-4 (超导冷却气)", "Lv.2 超流态液氦", "Lv.3 月球氦-3 (终极聚变神燃料)"][lv];
    if (el.z === 92) return ["", "Lv.1 天然铀 U-238", "Lv.2 核电浓缩铀 U-235", "Lv.3 航天级超纯高浓铀芯"][lv];
    return ["", "Lv.1 标准纯度态", "Lv.2 高纯浓缩态 (发电×1.5)", "Lv.3 超纯晶核态 (发电×2.2)"][lv] || "Lv.1 标准态";
  }

  // =========================================================================
  // Reactor Grid Power & Real-Time Blackout Engine
  // =========================================================================
  function getReactorGridState() {
    const r = readJson(REACTOR_KEY) || {};
    const now = Date.now();
    const powerUntil = Number(r.powerUntil) || 0;
    const remainMs = Math.max(0, powerUntil - now);
    const peakMw = Number(r.peakMw ?? r.activeMw) || 0;
    const spanMs = remainMs > 0
      ? Math.max(remainMs, Number(r.powerSpanMs) || Math.max(remainMs, POWER_HOURS_PER_UNIT * 3600000))
      : (Number(r.powerSpanMs) || 0);
    // 前 15% 续航保持满载稳压（畅享烟花/火箭），之后 85% 随剩余电量线性缓缓掉电，依次熄灭烟花→火箭→高铁→摩天轮→小学→住宅→停电
    const ratio = spanMs > 0 ? Math.min(1, remainMs / spanMs) : 0;
    let effectiveMw = 0;
    if (remainMs > 0 && peakMw > 0) {
      effectiveMw = ratio >= 0.85 ? peakMw : Math.max(1, Math.round(peakMw * (ratio / 0.85)));
    }
    const isPowered = remainMs > 0 && effectiveMw > 0;
    const hadPowerBefore = powerUntil > 0 && powerUntil <= now && (Number(r.lastActiveMw) || peakMw || 0) > 0;
    return {
      now,
      powerUntil,
      powerSpanMs: spanMs,
      remainMs,
      remainHours: remainMs / 3600000,
      batteryPct: Math.round(ratio * 100),
      isDraining: isPowered && ratio < 0.85,
      isPowered,
      isBlackout: hadPowerBefore && !isPowered,
      peakMw: isPowered ? peakMw : 0,
      activeMw: effectiveMw,
      activeTemp: isPowered ? Math.max(28, Math.round(28 + ((Number(r.activeTemp) || 28) - 28) * (peakMw > 0 ? effectiveMw / peakMw : 1))) : 28,
      droppedCount: isPowered ? (Number(r.droppedCount) || 0) : 0,
      droppedZ: isPowered && Array.isArray(r.droppedZ) ? r.droppedZ : [],
      bestMw: Number(r.bestMw) || 0
    };
  }

  function formatRemainTime(ms) {
    if (!ms || ms <= 0) return "已停电";
    const totalSec = Math.ceil(ms / 1000);
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    if (h > 0) return `${h}小时${String(m).padStart(2, "0")}分`;
    return `${String(m).padStart(2, "0")}分${String(s).padStart(2, "0")}秒`;
  }

  function getSummary() {
    const hub = loadHub();
    const src = getSources();
    const totalStars = src.enStars + src.zhStars + hub.starBonus;
    if (hub.spentStars > totalStars) {
      hub.spentStars = totalStars;
      saveHub(hub);
    }
    const availableStars = Math.max(0, totalStars - hub.spentStars);

    const totalPower = src.enPower + src.zhPower + hub.powerBonus;
    if (hub.spentPower > totalPower) {
      hub.spentPower = totalPower;
      saveHub(hub);
    }
    const availablePower = Math.max(0, totalPower - hub.spentPower);
    const grid = getReactorGridState();

    return {
      hub,
      src,
      grid,
      litCount: hub.lit.length,
      total: 118,
      // Stars (⭐ Unlock & Upgrade Elements)
      totalStars,
      spentStars: hub.spentStars,
      availableStars,
      // Power (⚡ Power Nuclear Plant & Town Grid)
      totalPower,
      spentPower: hub.spentPower,
      availablePower,
      powerHoursPerUnit: POWER_HOURS_PER_UNIT,
      maxGridHours: MAX_GRID_HOURS,
      // Legacy compat aliases (available = availableStars so /elements/ & AI call cards work seamlessly)
      totalEnergy: Math.floor(totalStars / 5) + totalPower,
      spentEnergy: hub.spentStars,
      available: availableStars,
      theme: hub.theme
    };
  }

  function isLit(z) {
    return loadHub().lit.includes(Number(z));
  }

  function lightElement(z) {
    const num = Number(z);
    const el = BY_Z[num];
    if (!el) return { ok: false, reason: "invalid" };
    const sum = getSummary();
    if (sum.hub.lit.includes(num)) return { ok: true, already: true, el, summary: sum };
    if (sum.availableStars < el.cost) {
      return { ok: false, reason: "no_stars", el, need: el.cost, available: sum.availableStars };
    }
    sum.hub.lit.push(num);
    sum.hub.levels[num] = 1;
    sum.hub.spentStars += el.cost;
    sum.hub.litMeta[String(num)] = { at: new Date().toISOString(), source: "stars", cost: el.cost };
    if (!saveHub(sum.hub)) return { ok: false, reason: "storage", el };
    return { ok: true, already: false, el, summary: getSummary() };
  }

  function upgradeElement(z) {
    const num = Number(z);
    const el = BY_Z[num];
    if (!el) return { ok: false, reason: "invalid" };
    const sum = getSummary();
    if (!sum.hub.lit.includes(num)) return { ok: false, reason: "not_lit", el };
    const curLv = Math.min(3, Math.max(1, Number(sum.hub.levels[num]) || 1));
    if (curLv >= 3) return { ok: false, reason: "max_level", el, level: 3 };
    const cost = getUpgradeCost(num, curLv);
    if (sum.availableStars < cost) {
      return { ok: false, reason: "no_stars", el, need: cost, available: sum.availableStars, level: curLv };
    }
    const nextLv = curLv + 1;
    sum.hub.levels[num] = nextLv;
    sum.hub.spentStars += cost;
    if (!saveHub(sum.hub)) return { ok: false, reason: "storage", el };
    return {
      ok: true,
      el,
      level: nextLv,
      cost,
      effectiveMw: getElementEffectiveMw(num),
      stageTitle: getElementStageTitle(el, nextLv),
      summary: getSummary()
    };
  }

  function lightNextInOrder() {
    const sum = getSummary();
    const litSet = new Set(sum.hub.lit);
    let nextUnlit = null;
    for (let z = 1; z <= 118; z++) {
      if (!litSet.has(z)) {
        if (!nextUnlit) nextUnlit = BY_Z[z];
        if (sum.availableStars >= BY_Z[z].cost) {
          return lightElement(z);
        }
      }
    }
    if (!nextUnlit) return { ok: false, reason: "all_lit" };
    return { ok: false, reason: "no_stars", el: nextUnlit, need: nextUnlit.cost, available: sum.availableStars };
  }

  // Spend 1 ⚡ to drop an element into the reactor & extend town power by +4 hours (up to 24h cap)
  function consumePowerForDrop(z) {
    const num = Number(z);
    const el = BY_Z[num];
    const sum = getSummary();
    if (!el || !sum.hub.lit.includes(num)) {
      return { ok: false, reason: "not_lit" };
    }
    if (el.rMw <= 0) {
      const r0 = readJson(REACTOR_KEY) || {};
      const now0 = Date.now();
      return {
        ok: true,
        freeCoolant: true,
        availablePower: sum.availablePower,
        powerUntil: Number(r0.powerUntil) || 0,
        remainMs: Math.max(0, (Number(r0.powerUntil) || 0) - now0),
        addedHours: 0,
        level: getElementLevel(num),
        effectiveMw: getElementEffectiveMw(num)
      };
    }
    if (sum.availablePower < 1) {
      return { ok: false, reason: "no_power", availablePower: 0 };
    }
    sum.hub.spentPower += 1;
    if (!saveHub(sum.hub)) return { ok: false, reason: "storage" };

    const r = readJson(REACTOR_KEY) || {};
    const now = Date.now();
    const baseUntil = r.powerUntil && r.powerUntil > now ? r.powerUntil : now;
    const addedMs = POWER_HOURS_PER_UNIT * 3600 * 1000;
    const maxUntil = now + MAX_GRID_HOURS * 3600 * 1000;
    r.powerUntil = Math.min(maxUntil, baseUntil + addedMs);
    r.powerSpanMs = Math.max(addedMs, r.powerUntil - now);
    writeJson(REACTOR_KEY, r);

    return {
      ok: true,
      availablePower: sum.availablePower - 1,
      powerUntil: r.powerUntil,
      remainMs: r.powerUntil - now,
      addedHours: POWER_HOURS_PER_UNIT,
      level: getElementLevel(num),
      effectiveMw: getElementEffectiveMw(num)
    };
  }

  function syncReactorTelemetry(mw, temp, countDropped, droppedZ, manualStop, isFuelUpdate) {
    const r = readJson(REACTOR_KEY) || {};
    const cleanMw = Math.max(0, Math.round(Number(mw) || 0));
    r.activeMw = cleanMw;
    if (isFuelUpdate !== false) {
      r.peakMw = cleanMw;
      if (cleanMw > 0 && r.powerUntil > Date.now() && !r.powerSpanMs) {
        r.powerSpanMs = Math.max(POWER_HOURS_PER_UNIT * 3600000, r.powerUntil - Date.now());
      }
    }
    if (cleanMw > 0) r.lastActiveMw = cleanMw;
    r.activeTemp = Math.round(Number(temp) || 28);
    r.droppedCount = count(Number(countDropped) || 0);
    if (Array.isArray(droppedZ)) r.droppedZ = droppedZ.slice(-20);
    if (manualStop) {
      r.powerUntil = 0;
      r.powerSpanMs = 0;
      r.peakMw = 0;
    } else if (cleanMw === 0) {
      r.peakMw = 0;
    }
    r.bestMw = Math.max(Number(r.bestMw) || 0, cleanMw);
    writeJson(REACTOR_KEY, r);
  }

  function setTheme(theme) {
    const hub = loadHub();
    hub.theme = theme === "cream" ? "cream" : "dark";
    saveHub(hub);
    return hub.theme;
  }

  function exportAllProgress() {
    const payload = {
      v: 2,
      exportedAt: new Date().toISOString(),
      en: readJson(EN_KEY),
      zh: readJson(ZH_KEY),
      hub: loadHub(),
      reactor: readJson(REACTOR_KEY)
    };
    const jsonStr = JSON.stringify(payload);
    const bytes = new TextEncoder().encode(jsonStr);
    let bin = "";
    bytes.forEach(b => { bin += String.fromCharCode(b); });
    const code = "STARLAB1:" + btoa(bin);
    return { payload, jsonStr, code };
  }

  function importAllProgress(rawInput) {
    const text = String(rawInput || "").replace(/[\u200B-\u200D\uFEFF]/g, "").trim();
    if (!text) throw new Error("请先粘贴存档码或选择备份文件哦～");
    let obj;
    if (/^starlab1\s*[:：]/i.test(text)) {
      const b64 = text.replace(/^starlab1\s*[:：]/i, "").replace(/\s+/g, "");
      const bin = atob(b64);
      const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
      obj = JSON.parse(new TextDecoder().decode(bytes));
    } else {
      obj = JSON.parse(text);
    }
    if (!obj || typeof obj !== "object" || (!obj.en && !obj.zh && !obj.hub)) {
      throw new Error("这段存档格式不对，没有识别到星星实验室的进度数据。");
    }
    if (obj.en && typeof obj.en === "object") writeJson(EN_KEY, obj.en);
    if (obj.zh && typeof obj.zh === "object") writeJson(ZH_KEY, obj.zh);
    if (obj.hub && typeof obj.hub === "object") writeJson(HUB_KEY, obj.hub);
    if (obj.reactor && typeof obj.reactor === "object") writeJson(REACTOR_KEY, obj.reactor);
    return getSummary();
  }

  // =========================================================================
  // Starlight Town Residents' Chemical Wishes & Affection (❤️ 0~100%) Engine
  // =========================================================================
  const TOWN_WISH_CATALOG = [
    { id: "w_h", resident: "阿宇船长", icon: "🚀", matchZ: [1], text: "我想看像人造小太阳一样的「紫红色核聚变」闪电！", hint: "提示：宇宙里最多的 1 号元素哦" },
    { id: "w_he", resident: "乐乐园长", icon: "🎡", matchZ: [2], text: "气球节想要「蜜桃金超流体」，听说冷到极点还会爬墙！", hint: "提示：给气球充气的 2 号稀有气体" },
    { id: "w_li", resident: "豆豆博士", icon: "🔬", matchZ: [3], text: "科学馆想看「胭脂红焰色」，还能帮核聚变造氚燃料！", hint: "提示：手机电池里最轻的金属" },
    { id: "w_ctrl", resident: "豆豆博士", icon: "🔬", matchZ: [5, 48], text: "堆芯有点热！求扔一根能「一口吞掉中子的控制棒」降降温！", hint: "提示：核电站御用刹车高手（硼或镉）" },
    { id: "w_c", resident: "豆豆博士", icon: "🔬", matchZ: [6], text: "想请「石墨中子减速带」出场，它和钻石是同一种元素哦！", hint: "提示：铅笔芯和钻石都是由它组成的" },
    { id: "w_n", resident: "糖糖店长", icon: "🍰", matchZ: [7], text: "冰淇淋店想要「零下 196℃ 的紫色液氮白雾」做分子冰淇淋！", hint: "提示：空气里占将近五分之四的气体" },
    { id: "w_ne", resident: "糖糖店长", icon: "🍰", matchZ: [10], text: "美食街想要点亮耀眼的「橘红色霓虹灯」招牌！", hint: "提示：10 号霓虹灯招牌明星气体" },
    { id: "w_na", resident: "乐乐园长", icon: "🎡", matchZ: [11], text: "游乐园想看「金黄色炽热焰火」，听说这种碱金属一碰水就炸毛！", hint: "提示：和氯手拉手能变成食盐的金属" },
    { id: "w_mg", resident: "阿宇船长", icon: "🚀", matchZ: [12], text: "发射场想要像小太阳一样「刺眼的炽白强光」照明！", hint: "提示：树叶叶绿素正中央的金属" },
    { id: "w_al", resident: "乐乐园长", icon: "🎡", matchZ: [13], text: "想看像仙女棒一样的「银白金属火花」烟花！", hint: "提示：易拉罐和大飞机机身常用的轻金属" },
    { id: "w_si", resident: "豆豆博士", icon: "🔬", matchZ: [14, 32], text: "科学馆电脑缺「半导体芯片青光」，快派芯片心脏元素来！", hint: "提示：海滩沙子和电脑芯片的核心元素" },
    { id: "w_p", resident: "小星星同学", icon: "👧", matchZ: [15], text: "好想看黑暗里会发出「幽幽绿光」的神秘元素！", hint: "提示：白磷在暗处发冷光哦" },
    { id: "w_s", resident: "豆豆博士", icon: "🔬", matchZ: [16], text: "想看燃烧时冒出神秘「蓝紫色火焰」的非金属元素！", hint: "提示：温泉气味里常常藏着它" },
    { id: "w_k", resident: "小星星同学", icon: "👧", matchZ: [19], text: "听说香蕉里藏着一种金属，烧起来会发「梦幻淡紫色火焰」！", hint: "提示：19 号碱金属元素" },
    { id: "w_fe", resident: "铁蛋列车长", icon: "🚆", matchZ: [26], text: "求派「原子核最稳固、既不裂变也不聚变」的金属来建跨海铁桥！", hint: "提示：恒星核聚变的终点、地核的主角" },
    { id: "w_cu", resident: "铁蛋列车长", icon: "🚆", matchZ: [29], text: "高铁站想要「绝美孔雀绿焰色」，顺便升级超强导电电线！", hint: "提示：家里电线里最常见的紫红色金属" },
    { id: "w_sr", resident: "乐乐园长", icon: "🎡", matchZ: [38], text: "今晚烟花秀想要最正宗的「深红烟花焰色」！", hint: "提示：38 号碱土金属，红色烟花主角" },
    { id: "w_ba", resident: "乐乐园长", icon: "🎡", matchZ: [56], text: "游乐园想要清新的「苹果绿焰色」烟花！", hint: "提示：56 号元素，绿色烟花主角" },
    { id: "w_noble", resident: "糖糖店长", icon: "🍰", matchZ: [18, 36, 54], text: "商业街想看「稀有气体放电霓虹光」（紫电弧或深空蓝）！", hint: "提示：18 号氩、36 号氪或 54 号氙" },
    { id: "w_gold", resident: "糖糖店长", icon: "🍰", matchZ: [47, 79], text: "想请「导电之王白银」或「帝王金」给小镇装超导金线！", hint: "提示：47 号银或 79 号金" },
    { id: "w_pb", resident: "豆豆博士", icon: "🔬", matchZ: [82], text: "想请能「稳稳挡住伽马射线的金属盾牌」来保护小镇！", hint: "提示：82 号重金属防辐射装甲" },
    { id: "w_fis", resident: "阿宇船长", icon: "🚀", matchZ: [90, 92, 94], text: "火箭要冲上月球！求来一场超震撼的「核裂变链式反应」满电充能！", hint: "提示：铀、钍、钚等重核裂变燃料" }
  ];

  const TOWN_SOS_MESSAGES = [
    { resident: "乐乐园长", icon: "🎡", text: "站长救命！摩天轮停在半空中啦，游乐园黑漆漆一片，大家都在等电呢！" },
    { resident: "小星星同学", icon: "👧", text: "教室停电看不见黑板啦！站长快去复习赚 ⚡ 给小镇重新送电呀！" },
    { resident: "糖糖店长", icon: "🍰", text: "汉堡店的烤箱断电啦，薯条才炸到一半！求站长赶紧投料发电～" },
    { resident: "铁蛋列车长", icon: "🚆", text: "磁浮高铁没电停在桥上啦！好感度正在往下掉，站长快来救场！" },
    { resident: "阿宇船长", icon: "🚀", text: "发射场指挥塔黑屏了！快扔一颗元素进反应堆重启电网吧！" }
  ];

  function pickNextTownWish(litList, excludeId) {
    const litSet = new Set(Array.isArray(litList) ? litList : [1]);
    const candidates = TOWN_WISH_CATALOG.filter(w => w.id !== excludeId && w.matchZ.some(z => litSet.has(z)));
    if (candidates.length) {
      return candidates[Math.floor(Math.random() * candidates.length)];
    }
    const anyMatch = TOWN_WISH_CATALOG.filter(w => w.matchZ.some(z => litSet.has(z)));
    if (anyMatch.length) return anyMatch[0];
    const fallbackZ = litList && litList.length ? litList[Math.floor(Math.random() * litList.length)] : 1;
    const el = BY_Z[fallbackZ] || BY_Z[1];
    return {
      id: "w_dyn_" + el.z,
      resident: "豆豆博士",
      icon: "🔬",
      matchZ: [el.z],
      text: `科学馆今天想看「${el.rColorName}」特效的电力！`,
      hint: `提示：周期表里属于「${el.cat}」的那颗元素哦`
    };
  }

  const WISH_COOLDOWN_MIN_MS = 20 * 60 * 1000; // 20 分钟
  const WISH_COOLDOWN_MAX_MS = 40 * 60 * 1000; // 40 分钟（随机均值约半小时）

  function getTownSocialState() {
    const hub = loadHub();
    const r = readJson(REACTOR_KEY) || {};
    const grid = getReactorGridState();
    const now = Date.now();
    let aff = typeof r.affection === "number" && Number.isFinite(r.affection) ? r.affection : 80;
    let lastAt = Number(r.affectionAt) || now;
    let dirty = typeof r.affection !== "number" || !r.affectionAt;

    if (now > lastAt) {
      const pu = Number(r.powerUntil) || 0;
      const hadPower = (Number(r.peakMw) || Number(r.lastActiveMw) || Number(r.activeMw) || 0) > 0;
      let poweredMs = 0, blackoutMs = 0;
      if (hadPower && pu > 0) {
        if (pu >= now) {
          poweredMs = now - lastAt;
        } else if (pu <= lastAt) {
          blackoutMs = now - lastAt;
        } else {
          poweredMs = pu - lastAt;
          blackoutMs = now - pu;
        }
      }
      if (poweredMs > 0) aff += (poweredMs / 3600000) * 2.5;
      if (blackoutMs > 0) aff -= (blackoutMs / 3600000) * 4.5;
      aff = Math.min(100, Math.max(10, Math.round(aff * 100) / 100));
      if (now - lastAt >= 30000) {
        lastAt = now;
        dirty = true;
      }
    }

    const litSet = new Set(hub.lit);
    let wish = r.wish || null;
    let nextWishAt = Number(r.nextWishAt) || 0;
    if (wish && (!Array.isArray(wish.matchZ) || !wish.matchZ.some(z => litSet.has(z)))) {
      wish = pickNextTownWish(hub.lit, wish.id);
      nextWishAt = 0;
      dirty = true;
    } else if (!wish) {
      if (!nextWishAt || now >= nextWishAt) {
        wish = pickNextTownWish(hub.lit, r.lastWishId);
        nextWishAt = 0;
        dirty = true;
      }
    }

    if (dirty) {
      r.affection = aff;
      r.affectionAt = lastAt;
      r.wish = wish;
      r.nextWishAt = nextWishAt;
      writeJson(REACTOR_KEY, r);
    }

    const sosIdx = Math.floor(now / 45000) % TOWN_SOS_MESSAGES.length;
    const sos = grid.isBlackout ? TOWN_SOS_MESSAGES[sosIdx] : null;
    const wishCooldownMs = !wish && nextWishAt > now ? (nextWishAt - now) : 0;

    return {
      affection: Math.round(aff),
      affectionRaw: aff,
      wish,
      nextWishAt,
      wishCooldownMs,
      sos,
      wishesFulfilled: count(Number(r.wishesFulfilled) || 0),
      isBlackout: grid.isBlackout,
      isPowered: grid.isPowered
    };
  }

  function checkTownWishOnDrop(z) {
    const num = Number(z);
    const state = getTownSocialState();
    const r = readJson(REACTOR_KEY) || {};
    const wish = state.wish;
    const matched = Boolean(wish && Array.isArray(wish.matchZ) && wish.matchZ.includes(num));
    const el = BY_Z[num];
    if (matched) {
      const nextAff = Math.min(100, Math.round((state.affectionRaw + 12) * 100) / 100);
      const cooldownMs = WISH_COOLDOWN_MIN_MS + Math.floor(Math.random() * (WISH_COOLDOWN_MAX_MS - WISH_COOLDOWN_MIN_MS + 1));
      const nextWishAt = Date.now() + cooldownMs;
      r.affection = nextAff;
      r.affectionAt = Date.now();
      r.lastWishId = wish.id;
      r.wish = null;
      r.nextWishAt = nextWishAt;
      r.wishesFulfilled = count(Number(r.wishesFulfilled) || 0) + 1;
      writeJson(REACTOR_KEY, r);
      return {
        matched: true,
        delta: 12,
        affection: Math.round(nextAff),
        resident: wish.resident,
        icon: wish.icon,
        elName: el ? el.zh : "",
        nextWish: null,
        nextWishAt,
        cooldownMin: Math.round(cooldownMs / 60000),
        wishesFulfilled: r.wishesFulfilled
      };
    }
    // 扔错了绝不扣好感度！
    return {
      matched: false,
      delta: 0,
      affection: state.affection,
      resident: wish ? wish.resident : "小镇居民",
      icon: wish ? wish.icon : "💌",
      hint: wish ? wish.hint : ""
    };
  }

  function adjustTownAffection(delta) {
    const sc = getTownSocialState();
    const r = readJson(REACTOR_KEY) || {};
    const nextAff = Math.min(100, Math.max(10, Math.round((sc.affectionRaw + (Number(delta) || 0)) * 100) / 100));
    r.affection = nextAff;
    r.affectionAt = Date.now();
    writeJson(REACTOR_KEY, r);
    return Math.round(nextAff);
  }

  global.StarElementsHub = {
    ELEMENTS,
    BY_Z,
    EN_REVIEWS_PER_POWER,
    ZH_REVIEWS_PER_POWER,
    POWER_HOURS_PER_UNIT,
    MAX_GRID_HOURS,
    LEVEL_MULTS,
    getSummary,
    isLit,
    getElementLevel,
    getUpgradeCost,
    getElementEffectiveMw,
    getElementStageTitle,
    lightElement,
    upgradeElement,
    lightNextInOrder,
    getReactorGridState,
    formatRemainTime,
    consumePowerForDrop,
    syncReactorTelemetry,
    getTownSocialState,
    checkTownWishOnDrop,
    adjustTownAffection,
    setTheme,
    exportAllProgress,
    importAllProgress
  };
})(window);
