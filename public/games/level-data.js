const TOTAL_LEVELS = 120;

const ARCHETYPES = {
  '01-packing': { name: '装箱路线', nouns: ['露营补给', '超市补货', '菜市场早班', '搬家货车', '冷链急送'], goals: ['让指定货物贴近车门', '避开固定障碍完成装载', '在最少旋转次数内关门', '把长短货物拼成无空洞布局'], modifiers: ['车门取货顺序变化', '轮拱位置变化', '车厢宽高变化', '先取货物增加', '提示次数减少'] },
  '02-tower': { name: '跳塔节奏', nouns: ['晨雾塔', '风铃塔', '红砖塔', '月台塔', '极光塔'], goals: ['连续踩稳移动平台', '在落点窗口内完成连跳', '少于指定失误数登顶', '在加速节奏中保持连跳'], modifiers: ['平台速度提升', '落点窗口收窄', '平台间距变化', '镜像移动路线', '连续跳跃加分'] },
  '03-catch': { name: '滑轨接球', nouns: ['金球训练', '夜市球场', '潮汐球场', '风洞球场', '极限球场'], goals: ['接住目标数量的金球', '避开干扰球完成连击', '保持挡板移动不越界', '在倒计时内达成连击'], modifiers: ['干扰球增加', '球速提升', '挡板宽度缩短', '目标分数提高', '连击中断惩罚'] },
  '04-rhythm': { name: '节拍点按', nouns: ['晨光节拍', '雨巷节拍', '霓虹节拍', '机械节拍', '终曲节拍'], goals: ['命中指定拍数', '保持连续精准判定', '在变速节拍中完成曲段', '用最少失误打满节奏槽'], modifiers: ['节拍速度提升', '判定窗口收窄', '节拍方向切换', '双点同时出现', '错拍扣除连击'] },
  '05-launch': { name: '弹射落点', nouns: ['花圃试射', '风车花园', '沙丘苗圃', '雨棚苗圃', '星尘花园'], goals: ['用限定次数命中目标花圃', '按顺序点亮花圃', '避开挡板完成精准弹射', '一次弹射连中多个目标'], modifiers: ['风向变化', '目标缩小', '挡板增加', '弹射次数减少', '连中目标移动'] },
  '06-memory': { name: '记忆翻牌', nouns: ['图案入门', '双影走廊', '彩窗档案', '反转档案', '记忆迷宫'], goals: ['在限定翻牌次数内配对', '连续找出指定数量的对子', '记住短暂展示的牌面', '保持零失误完成牌阵'], modifiers: ['牌阵扩大', '展示时间缩短', '牌面镜像', '配对目标增加', '错配冷却变长'] },
  '07-circuit': { name: '夜市送电', nouns: ['一号街灯', '雨棚电路', '霓虹回路', '错位电网', '夜市总闸'], goals: ['在限定步数内点亮所有招牌', '让电流绕过断路点', '保持线路连通完成回路', '用最短路径送电'], modifiers: ['断路点增加', '旋转次数减少', '线路镜像', '目标招牌增加', '误触消耗步数'] },
  '08-rotate': { name: '旋转拼图', nouns: ['灯塔入门', '月湾拼图', '风暴拼图', '镜面拼图', '极夜灯塔'], goals: ['在限定步数内复原拼图', '保持边缘连续完成图案', '先复原指定区域', '零多余旋转完成整图'], modifiers: ['棋盘扩大', '旋转方向限制', '干扰块增加', '步数减少', '目标图案镜像'] },
  '09-water': { name: '分水引流', nouns: ['小渠分水', '雨季分流', '潮沟分流', '多闸引水', '大坝终调'], goals: ['让目标池获得指定水量', '按顺序开启水闸', '平衡多个池子的水位', '在漏水前完成引流'], modifiers: ['水流速度提升', '闸门数量增加', '目标水量提高', '漏水口增加', '水闸冷却'] },
  '10-merge': { name: '限步合成', nouns: ['晶体入门', '双路合成', '交叉晶盘', '高压合成', '终阶晶核'], goals: ['在限定步数内合成目标阶', '保持棋盘空位完成连锁', '用一次连锁达到目标分', '避开死局合成指定晶体'], modifiers: ['初始晶体变化', '步数减少', '目标阶提升', '障碍晶体出现', '连锁倍率变化'] },
  '11-rail': { name: '山城错车', nouns: ['晨班站台', '雨线会车', '山腰换轨', '夜班调度', '终点联运'], goals: ['让两列车安全错车', '在限定拍数内完成调度', '先后通过指定站点', '避免任何一次阻塞'], modifiers: ['拍速提升', '站点增加', '换轨窗口缩短', '反向信号', '多列车联动'] },
  '12-print': { name: '三色版画', nouns: ['木刻入门', '套色街景', '反印花窗', '错层版画', '终章长卷'], goals: ['按正确顺序压印图案', '用最少试印完成套色', '避开重叠污染还原画面', '在限定墨色内完成版画'], modifiers: ['版面层数增加', '颜色顺序变化', '重叠区域增加', '试印次数减少', '镜像版面'] },
  '13-shell': { name: '贝壳称量', nouns: ['海滩称量', '潮汐天平', '偏重档案', '多组称量', '终极天平'], goals: ['用限定称量找出偏重贝壳', '在两次称量内确定答案', '排除多个相似贝壳', '保持称量顺序正确'], modifiers: ['候选贝壳增加', '偏重差缩小', '称量次数减少', '位置随机', '干扰贝壳增加'] },
  '14-river': { name: '芦苇湾漂流', nouns: ['浅滩试航', '横流河段', '芦苇急弯', '夜航河口', '归湾长漂'], goals: ['安全通过指定河段', '保持船况完成全程', '在旗门之间选择正确划桨', '用最少修正抵达终点'], modifiers: ['横流增强', '旗门移动', '船况减少', '河段增加', '视野缩短'] },
  '15-stars': { name: '一笔星图', nouns: ['晨星起笔', '双环星图', '折线星图', '暗面星图', '终夜星图'], goals: ['一笔点亮全部星星', '不重复经过关键星点', '在限定回退次数内完成', '保持路线连续不熄灭'], modifiers: ['星点增加', '连线交叉增加', '死路增加', '回退次数减少', '镜像星图'] },
  '16-tea': { name: '茶水配方', nouns: ['三壶入门', '分量校准', '连环倒水', '极限刻度', '终席茶会'], goals: ['用指定倒水次数得到目标容量', '保持壶中水量不溢出', '按顺序完成多杯配方', '在最少动作内校准茶水'], modifiers: ['目标刻度变化', '容器容量变化', '动作次数减少', '配方步骤增加', '壶位镜像'] },
  '17-field': { name: '田野观察', nouns: ['晨间观察', '湿地观察', '林缘观察', '夜行观察', '终野图鉴'], goals: ['找到指定数量的生物', '在限定机会内完成观察', '按路线顺序记录目标', '避开伪装目标完成图鉴'], modifiers: ['目标移动', '观察机会减少', '伪装目标增加', '路线分叉', '目标刷新变快'] },
  '18-mobile': { name: '风铃挂点', nouns: ['挂点入门', '双环平衡', '偏心挂架', '风中挂架', '终章风铃'], goals: ['让所有吊坠达到平衡', '保持挂点不冲突完成装配', '在限定调整次数内校准', '按指定顺序挂完风铃'], modifiers: ['挂点减少', '吊坠重量变化', '风向切换', '冲突区域增加', '平衡阈值收紧'] },
  '19-kitchen': { name: '夜市厨房', nouns: ['开灶第一单', '高峰出餐', '雨夜外卖', '连台大单', '收摊终局'], goals: ['在节拍内完成指定订单', '保持零焦糊完成交付', '连续出餐不掉单', '按出餐顺序服务顾客'], modifiers: ['订单增加', '节拍缩短', '锅位切换', '容错减少', '连单倍率提升'] },
  '20-auction': { name: '岛屿竞拍', nouns: ['码头竞拍', '潮汐竞价', '联岛竞拍', '逆风竞拍', '终局拍卖'], goals: ['在预算内赢下目标物品', '识别对手节奏完成竞价', '保持收益率达到目标', '按顺序收集拍品'], modifiers: ['对手增加', '预算收紧', '拍品价值变化', '出价窗口缩短', '虚假拍品增加'] },
  '21-slalom': { name: '雪岭旗门', nouns: ['雪线试滑', '冰坡连门', '侧风赛道', '夜雪赛道', '终极雪岭'], goals: ['在限定拍数内通过全部旗门', '保持路线连续不撞杆', '完成指定连弯组合', '在加速段保持最佳线'], modifiers: ['旗门增加', '输入窗口缩短', '坡度变化', '镜像赛道', '侧风干扰'] },
  '22-push': { name: '纸庭搬运', nouns: ['一箱入门', '双箱转角', '狭巷搬运', '多箱死角', '纸庭终局'], goals: ['在限定步数内把箱子推到目标', '避免箱子进入死角', '保持最少推动次数完成', '按顺序填满多个目标点'], modifiers: ['箱子增加', '死角增加', '步数减少', '目标点分层', '狭窄通道变化'] },
  '23-crossword': { name: '字巷填词', nouns: ['字巷入门', '偏旁交错', '古籍残页', '多义字阵', '终卷字墙'], goals: ['完成指定字格并保持交叉正确', '在限定提示内填完字阵', '先解锁关键交叉列', '保持零误填完成整页'], modifiers: ['字格增加', '提示减少', '同音字增加', '交叉列变化', '错误惩罚提升'] },
  '24-rescue': { name: '云港调度', nouns: ['晨港首航', '潮汐调度', '风暴救援', '多船联动', '终站归航'], goals: ['按顺序让旅客安全抵达', '在限定拍数内完成救援', '避免航线冲突保持船况', '优先处理高危航段'], modifiers: ['船只增加', '信号窗口缩短', '风向切换', '船况减少', '航段交叉'] },
  '25-farm': { name: '雾原农场', nouns: ['春田播种', '风天耕作', '雨季收成', '连作管理', '终年丰收'], goals: ['在季节周期内完成目标收成', '平衡水分和肥力保持土地', '按订单种植指定作物', '减少损耗完成满仓'], modifiers: ['天气变化', '订单增加', '土地面积变化', '收获窗口缩短', '害虫干扰'] },
  '26-melody': { name: '山谷调音', nouns: ['入谷校音', '回声合奏', '移调练习', '错拍合奏', '终曲归档'], goals: ['校对指定旋律并保持音高', '在限定试听次数内完成', '按顺序归档多个声部', '保持节拍一致完成合奏'], modifiers: ['音符增加', '试听次数减少', '整体移调', '节拍加速', '干扰音增加'] },
  '27-stealth': { name: '夜园潜行', nouns: ['月门潜行', '灯影回廊', '雨幕庭院', '多灯巡游', '终夜园林'], goals: ['避开灯光抵达出口', '在限定拍数内保持隐身', '观察巡逻路线完成穿越', '零触发完成整段路线'], modifiers: ['灯光增加', '巡逻加速', '安全区减少', '路线镜像', '警戒恢复变慢'] },
  '28-reef': { name: '珊瑚湾值守', nouns: ['浅湾值守', '漂浮物清理', '磁吊海沟', '涡轮海域', '终海图册'], goals: ['用正确工具清理指定海域', '在限定部署次数内完成', '保持海域生态值达标', '按顺序处理漂浮物'], modifiers: ['目标增加', '工具冷却', '海流改变', '生态阈值收紧', '磁吊范围缩短'] },
  '29-pottery': { name: '陶轮作坊', nouns: ['泥坯入门', '纹样拉坯', '薄壁杯组', '高压窑火', '终窑成器'], goals: ['按目标轮廓完成陶器', '保持壁厚在允许范围内', '在限定修整次数内完成', '连续完成指定器型'], modifiers: ['轮速提升', '目标轮廓变化', '容错收紧', '修整次数减少', '窑火节奏变化'] },
  '30-code': { name: '邮路编程', nouns: ['一号邮区', '分岔邮路', '夜班线路', '多站编排', '终班回执'], goals: ['编排指令让小车抵达终点', '在限定动作内完成送件', '按顺序访问多个站点', '避免线路冲突保持签收'], modifiers: ['站点增加', '动作预算减少', '障碍移动', '回路镜像', '重复指令惩罚'] },
};

function hash(text) {
  let value = 2166136261;
  for (const character of text) {
    value ^= character.charCodeAt(0);
    value = Math.imul(value, 16777619) >>> 0;
  }
  return value >>> 0;
}

function randomSequence(seed, count) {
  let value = seed >>> 0;
  return Array.from({ length: count }, () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value;
  });
}

function pick(list, value) {
  return list[value % list.length];
}

function buildLevel(id, level) {
  const current = Math.min(TOTAL_LEVELS, Math.max(1, Math.floor(Number(level) || 1)));
  const archetype = ARCHETYPES[id] ?? ARCHETYPES['02-tower'];
  const chapter = Math.floor((current - 1) / 10);
  const sequence = randomSequence(hash(`${id}:level:${current}`), 10);
  const noun = pick(archetype.nouns, sequence[0] + chapter);
  const goal = pick(archetype.goals, sequence[1] + current);
  const modifier = pick(archetype.modifiers, sequence[2] + chapter * 3);
  const phase = current <= 20 ? '入门' : current <= 40 ? '进阶' : current <= 60 ? '变奏' : current <= 80 ? '高压' : current <= 100 ? '专家' : current <= 110 ? '大师' : '终局';
  const target = 1 + Math.floor(current / 12) + (sequence[3] % 4);
  const layout = sequence.slice(4).map((value, index) => (value % (7 + Math.min(8, Math.floor(current / 15))) + index) % 15);
  const intensity = Number((1 + current / 60 + (sequence[4] % 9) / 20).toFixed(2));
  const timeMultiplier = Number((1 - Math.min(0.44, current / 360) - (sequence[5] % 5) / 100).toFixed(2));
  return {
    id: `${id}-${String(current).padStart(3, '0')}`,
    level: current,
    chapter: chapter + 1,
    phase,
    name: `${noun} · ${String(current).padStart(3, '0')}`,
    mission: `第 ${current} 关 · ${goal} · ${modifier}`,
    objective: `${goal}，目标强度 ${target}，完成后进入下一关。`,
    modifier,
    intensity,
    timeMultiplier,
    target,
    seed: hash(`${id}:${current}:layout`),
    layout,
    variation: sequence.slice(0, 4),
  };
}

export const GAME_LEVELS = Object.fromEntries(
  Object.keys(ARCHETYPES).map((id) => [id, Array.from({ length: TOTAL_LEVELS }, (_, index) => buildLevel(id, index + 1))]),
);

export function getGameLevel(id, level) {
  const current = Math.min(TOTAL_LEVELS, Math.max(1, Math.floor(Number(level) || 1)));
  return GAME_LEVELS[id]?.[current - 1] ?? buildLevel(id, current);
}

export function getGameLevels(id) {
  return GAME_LEVELS[id] ?? Array.from({ length: TOTAL_LEVELS }, (_, index) => buildLevel(id, index + 1));
}

export { ARCHETYPES, TOTAL_LEVELS };
