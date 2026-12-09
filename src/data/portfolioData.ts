export const PROJECT_CATEGORIES = [
  { id: 'all', label: '全部项目' },
  { id: 'agent', label: 'Agent' },
  { id: 'aigc', label: 'AIGC' },
  { id: 'miniapp', label: '小程序' },
  { id: 'app', label: 'APP' },
  { id: 'game', label: '游戏' },
  { id: 'web', label: 'Web' },
] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number]['id'];
type WorkCategory = Exclude<ProjectCategory, 'all'>;

export interface ProjectMetric {
  value: string;
  label: string;
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  domain: Exclude<SkillDomainId, 'all'>;
  categories: readonly [WorkCategory, ...WorkCategory[]];
  categoryLabel: string;
  year: string;
  duration: string;
  role: string;
  client: string;
  featured: boolean;
  image?: string;
  imageAlt: string;
  summary: string;
  challenge: string;
  architecture: string;
  outcome: string;
  techStack: string[];
  skillDomains: SkillDomainId[];
  metrics: ProjectMetric[];
  liveUrl?: string;
  repoUrl?: string;
}

export type SkillDomainId =
  | 'all'
  | 'agent-aigc'
  | 'web-service'
  | 'mobile-miniapp'
  | 'game-dev'
  | 'design-motion';

export interface SkillItem {
  id: string;
  name: string;
  domain: Exclude<SkillDomainId, 'all'>;
  domainLabel: string;
  proficiency: number;
  years: string;
  summary: string;
  tools: string[];
  relatedProjectIds: string[];
}

export interface RadarAxis {
  id: string;
  label: string;
  domain: Exclude<SkillDomainId, 'all'>;
  score: number;
}

export interface ExperienceItem {
  id: string;
  period: string;
  role: string;
  company: string;
  location: string;
  summary: string;
  highlights: string[];
  stack: string[];
}

export const HERO_METRICS = [
  { value: '7 大域', label: 'AI、后端、游戏、全端与视效贯通' },
  { value: '36+ 个', label: 'FDE 一线部署交付商业项目' },
  { value: '120 万+', label: '小程序、小游戏与 APP 累计用户' },
  { value: '14 天', label: '从 0-1 原型设计到生产上线周期' },
] as const;

export const PROJECTS: ProjectItem[] = [
  {
    id: 'nexus-agent',
    index: '01',
    title: 'Nexus Ops 企业级多 Agent 智能体协同平台',
    subtitle: '深入客户一线部署的多智能体任务编排、工具调用与 RAG 知识执行系统',
    domain: 'agent-aigc',
    categories: ['agent'],
    categoryLabel: 'Agent 智能体',
    year: '2025',
    duration: '3 个月',
    role: 'FDE 前沿部署工程师 / 主架构师',
    client: '大型供应链与企业服务客户',
    featured: true,
    image: '/src/assets/images/fde_agent_orchestra_1796623942656.jpg',
    imageAlt: '深色玻璃多面体节点与钴蓝及暖金光路构成的智能体协同拓扑装置摄影',
    summary:
      '驻场客户业务一线，将原本依赖 6 个独立系统的工单研判、SQL 查询、合同比对与异常回写整合为自主规划的多 Agent 协同工作流。',
    challenge:
      '客户内部异构 ERP 与数据库接口规范不统一，通用对话助手幻觉率高且无法安全执行写操作，需要高可控、可审计的真实生产级智能体闭环。',
    architecture:
      '基于 LangGraph 与 MCP 工具协议设计 Planner-Executor-Verifier 三层智能体状态机，接入混合向量检索、结构化函数调用权限沙箱与人类审批中断机制，并构建实时链路追踪面板。',
    outcome:
      '核心运营工单自动闭环率达 78%，跨系统人工核对耗时降低 84%，上线 8 周内推广至客户 5 个核心业务大区。',
    techStack: ['LangGraph', 'MCP Protocol', 'Python', 'TypeScript', 'RAG', 'PostgreSQL'],
    skillDomains: ['agent-aigc', 'web-service'],
    metrics: [
      { value: '78%', label: '复杂业务工单自动闭环率' },
      { value: '-84%', label: '跨系统人工流转耗时下降' },
      { value: '12 天', label: '首版驻场 PoC 验证上线' },
    ],
  },
  {
    id: 'fluxgrid-service',
    index: '02',
    title: 'FluxGrid 高并发云原生 Web Service 中台',
    subtitle: '面向多端客户端与 AI 推理流的分布式 API 网关、事件总线与实时服务集群',
    domain: 'web-service',
    categories: ['web'],
    categoryLabel: 'Web Service',
    year: '2025',
    duration: '5 个月',
    role: '全栈与后端架构负责人',
    client: 'FluxGrid SaaS 平台',
    featured: false,
    image: '/src/assets/images/fde_web_service_1796623926914.jpg',
    imageAlt: '精密哑光黑阳极氧化散热片与钴蓝光纤信号通路组成的云服务架构摄影',
    summary:
      '从零设计与落地支持 Web、小程序与原生 APP 统一接入的高可用微服务网关，承载实时 SSE/WebSocket 推送、计费鉴权与异步任务调度。',
    challenge:
      '多端业务高峰期存在突发流量洪峰与长连接模型流式输出阻塞，旧版单体后端 P99 延迟飙升至 2.4 秒以上且频繁触发连接池耗尽。',
    architecture:
      '采用 Go + Node.js 混合服务层，引入 Redis Streams 异步削峰、多级边缘缓存与零停机灰度发布流水线；通过 OpenTelemetry 打通端到端链路追踪与自动弹性扩容。',
    outcome:
      '平稳支撑 25,000+ QPS 峰值吞吐，P99 接口延迟降至 38ms，全年生产服务可用性稳定在 99.97%。',
    techStack: ['Go', 'Node.js', 'PostgreSQL', 'Redis', 'Docker', 'Kubernetes'],
    skillDomains: ['web-service'],
    metrics: [
      { value: '25,000+', label: '峰值稳定承载 QPS 吞吐' },
      { value: '38 ms', label: '核心接口 P99 响应延迟' },
      { value: '99.97%', label: '全年生产服务可用性 SLA' },
    ],
  },
  {
    id: 'musepipe-aigc',
    index: '03',
    title: 'MusePipe 工业级 AIGC 视觉与短片生成管线',
    subtitle: '定制化 ComfyUI 节点集群、品牌风格 LoRA 与多模态营销视频生产平台',
    domain: 'agent-aigc',
    categories: ['aigc'],
    categoryLabel: 'AIGC 管线',
    year: '2025',
    duration: '4 个月',
    role: 'AIGC 工程与产品主创',
    client: '新消费品牌与内容工作室',
    featured: false,
    image: '/src/assets/images/fde_aigc_pipeline_1796623934034.jpg',
    imageAlt: '电影定焦镜头与折射钴蓝及暖金光带的光学水晶棱镜静物摄影',
    summary:
      '为品牌设计团队搭建可控、高一致性的商业级 AIGC 生成工作流，实现商品主图换景、多角度角色一致性输出与分镜级动态视频批量渲染。',
    challenge:
      '市面通用生图工具难以保持品牌 VI 色彩、产品结构细节与镜头运动一致性，且非技术设计师难以直接驾驭复杂的底层节点参数。',
    architecture:
      '基于 ComfyUI API 封装可视化 Web 工作台，集成 ControlNet 深度/线稿约束、专属商品微调模型与视频首尾帧插值管线，并结合 GPU 弹性队列自动调度。',
    outcome:
      '新品视觉与短视频素材交付周期从 2 周压缩至 1 天，单季内容制作综合成本降低 72%，品牌审核一次通过率达 91%。',
    techStack: ['ComfyUI', 'Flux / SDXL', 'ControlNet', 'Video Gen', 'Python', 'React'],
    skillDomains: ['agent-aigc', 'design-motion'],
    metrics: [
      { value: '-72%', label: '商业视觉与短片制作成本下降' },
      { value: '91%', label: '品牌资产一致性审核通过率' },
      { value: '1 天', label: '整套新品主视觉与短片交付周期' },
    ],
  },
  {
    id: 'starfall-game',
    index: '04',
    title: '星穹突围 · 微信小游戏与跨端 3D 动作游艺',
    subtitle: '融合自定义流体特效着色器、爽快打击手感与多人联机的轻量化 3D 动作游戏',
    domain: 'game-dev',
    categories: ['game'],
    categoryLabel: '游戏与小游戏',
    year: '2024',
    duration: '6 个月',
    role: '主程 / 游戏交互与技术美术',
    client: '独立发行合作项目',
    featured: true,
    image: '/src/assets/images/fde_game_cosmos_1796623932915.jpg',
    imageAlt: '科幻探索者与碳纤维越野车伫立在俯瞰钴蓝能量河流与金色行星环的玄武岩悬崖上',
    summary:
      '同时面向微信小游戏、抖音小游戏与移动端原生发布的 3D 肉鸽动作游戏，兼顾首包秒开体积约束与主机级光影打击体验。',
    challenge:
      '小游戏平台对首包大小与中低端安卓机内存极为严苛，传统 3D 工程动辄上百 MB 且同屏弹幕与物理粒子极易引发闪退与掉帧。',
    architecture:
      '采用分包按需流式加载与 GPU Instancing 合批渲染，自研轻量化 URP/WebGL 定制着色器与对象池物理碰撞系统，将核心首包压至 3.8MB 并支持帧同步双人联机。',
    outcome:
      '微信小游戏上线首月自然新增突破 48 万玩家，次日留存达 43.5%，中端机型稳定 60fps 运行。',
    techStack: ['Unity / Cocos', 'C# / TypeScript', 'GLSL Shader', '微信小游戏', '帧同步'],
    skillDomains: ['game-dev', 'mobile-miniapp'],
    metrics: [
      { value: '48 万+', label: '微信小游戏首月自然新增玩家' },
      { value: '3.8 MB', label: '极限优化后的核心首包体积' },
      { value: '43.5%', label: '核心动作玩法次日留存率' },
    ],
  },
  {
    id: 'qingzhou-miniapp',
    index: '05',
    title: '轻舟生活 · 微信小程序与全端原生 APP 套件',
    subtitle: '一套业务内核覆盖微信小程序、iOS 与 Android 原生体验的消费级产品矩阵',
    domain: 'mobile-miniapp',
    categories: ['miniapp', 'app'],
    categoryLabel: '小程序与 APP',
    year: '2024',
    duration: '5 个月',
    role: '全端产品与移动研发负责人',
    client: '新锐生活方式品牌',
    featured: false,
    image: '/src/assets/images/fde_miniapp_suite_1796623934014.jpg',
    imageAlt: '深色洞石上对称摆放的哑光黑手机与平板电脑，屏幕展示极简钴蓝网格界面',
    summary:
      '独立完成从 0-1 产品规划、交互原型到微信小程序（商城 + 社区 + 线下核销）及跨端 iOS/Android APP 的完整研发与上架交付。',
    challenge:
      '客户同时需要微信生态裂变获客与原生 APP 深度会员留存，常规双团队并行开发会导致需求割裂、发版步调不一致与双倍研发预算。',
    architecture:
      '统一领域数据契约与共享状态内核，小程序侧深度优化分包预加载、微信支付与订阅消息闭环；APP 侧基于 Flutter/React Native 实现丝滑手势过渡、蓝牙硬件直连与离线缓存。',
    outcome:
      '累计服务 72 万+ 注册会员，小程序扫码核销转化率提升 36%，App Store 持续保持 4.9 分用户评价。',
    techStack: ['微信小程序', 'Flutter / React Native', 'TypeScript', '微信支付', 'Swift / Kotlin'],
    skillDomains: ['mobile-miniapp', 'design-motion'],
    metrics: [
      { value: '72 万+', label: '小程序与 APP 累计注册会员' },
      { value: '+36%', label: '线下扫码与核销转化率提升' },
      { value: '4.9 分', label: 'App Store 真实用户综合评分' },
    ],
  },
  {
    id: 'veloce-motion',
    index: '06',
    title: 'Veloce 旗舰硬件新品发布 CG 动画与宣传片',
    subtitle: '涵盖创意脚本、3D 流体与材质模拟、剪辑调色及声效设计的商业级发布影片',
    domain: 'design-motion',
    categories: ['aigc'],
    categoryLabel: '动画视频',
    year: '2024',
    duration: '6 周',
    role: '动态导演与 3D 视效制作',
    client: 'Veloce Acoustic 声学硬件品牌',
    featured: false,
    image: '/src/assets/images/fde_motion_film_1796623934435.jpg',
    imageAlt: '悬浮于半透明钴蓝流体缎带与暖金轮廓光中的拉丝钛金属声学设备 CG 动画静帧',
    summary:
      '为旗舰级声学硬件发布会打造 90 秒 4K 商业 CG 主片及社交媒体竖版动效素材包，以物理流体丝带具象化声波传导质感。',
    challenge:
      '需要在 6 周极短档期内交付兼具工业设计精度与影院级材质光影的发布片，同时同步产出官网交互式 Web 序列帧与多平台投放版本。',
    architecture:
      '结合 Blender/C4D 物理流体解算、Octane/Redshift 光线追踪渲染与 AIGC 概念分镜预演，后期经 After Effects 合成、DaVinci 电影级调色并输出无损 WebM 供官网滚动驱动。',
    outcome:
      '发布会主片全网自然播放量突破 340 万次，助力新品首发 48 小时预售额达成目标的 210%。',
    techStack: ['Blender / C4D', 'After Effects', 'DaVinci Resolve', 'Houdini / Fluid', 'AIGC Previz'],
    skillDomains: ['design-motion', 'agent-aigc'],
    metrics: [
      { value: '340 万+', label: '新品发布影片全网播放量' },
      { value: '210%', label: '新品 48 小时预售目标达成率' },
      { value: '4K 60fps', label: '影院级主片与官网动效双交付' },
    ],
  },
  {
    id: 'arcstudio-product',
    index: '07',
    title: 'ArcStudio 端到端产品设计架构与多端体验体系',
    subtitle: '从业务流程重构、信息架构、高保真交互原型到跨端 Design Token 落地',
    domain: 'design-motion',
    categories: ['web'],
    categoryLabel: '产品设计',
    year: '2025',
    duration: '10 周',
    role: '产品设计师与设计工程负责人',
    client: '企业级 AI 研发协同平台',
    featured: false,
    imageAlt: 'ArcStudio 产品架构信息流、交互组件原语与多端设计变量映射蓝图',
    summary:
      '以 FDE 视角直面真实一线用户访谈与漏斗诊断，重构复杂 B 端工作台的核心任务路径，并建立覆盖 Web、小程序与移动端的统一设计系统。',
    challenge:
      '产品经多轮功能堆叠后导航层级达 5 层，新客户上手培训需 3 天以上，且 Web 后台与移动端交互语言严重割裂。',
    architecture:
      '梳理 4 条核心黄金路径将关键操作步骤压缩 60%，在 Figma 建立语义化三层变量体系并直接同步至 React / Flutter 组件库，消除设计走查返工。',
    outcome:
      '客户首日激活完成率提升 54%，核心高频任务平均完成时间减少 48%，研发与设计交付对齐耗时缩短一半。',
    techStack: ['产品架构', 'Figma Variables', '交互原型', 'Design Tokens', '可用性测试'],
    skillDomains: ['design-motion', 'web-service'],
    metrics: [
      { value: '+54%', label: '新客户首日核心流程激活率' },
      { value: '-48%', label: '高频任务平均操作耗时下降' },
      { value: '3 端统一', label: 'Web / 小程序 / APP 设计变量同步' },
    ],
  },
  {
    id: 'yingce-agent',
    index: '08',
    title: '赢策 · 电商增长工作台',
    subtitle: '面向电商内容团队的多专家 Agent 工作台',
    domain: 'agent-aigc',
    categories: ['agent'],
    categoryLabel: 'Agent 智能体',
    year: '2026',
    duration: '专题展示',
    role: '工作台与交互展示',
    client: '赢策',
    featured: false,
    image: '/yingce/screens/home.webp',
    imageAlt: '赢策工作台首页，展示增长专家团、近期对话和工作产物',
    summary: '在同一个工作台里调用赢分析、赢制作、赢投放与赢直播，查看真实界面与电商交付样例。',
    challenge: '素材分析、视频制作、投放和直播需要不同的知识与工具，也需要共享上下文。',
    architecture: '用四个专家团承接场景，连接 AI 对话、专职员工、技能库、资料库和报告库。',
    outcome: '专题通过九张实机截图和四组交互样例展示工作台的主要使用场景。',
    techStack: ['多 Agent', 'MCP', 'React', 'Three.js'],
    skillDomains: ['agent-aigc', 'web-service'],
    metrics: [
      { value: '4 组', label: '增长专家团' },
      { value: '9 张', label: '工作台实机截图' },
      { value: '4 组', label: '可交互交付样例' },
    ],
    liveUrl: '/yingce/',
  },
];

export const SKILL_DOMAINS: { id: SkillDomainId; label: string }[] = [
  { id: 'all', label: '全部 7 大能力' },
  { id: 'agent-aigc', label: 'Agent 与 AIGC' },
  { id: 'web-service', label: 'Web Service' },
  { id: 'mobile-miniapp', label: '小程序与 APP' },
  { id: 'game-dev', label: '游戏与小游戏' },
  { id: 'design-motion', label: '产品与动画视频' },
];

export const SKILLS: SkillItem[] = [
  {
    id: 'skill-agent',
    name: 'AI Agent 智能体研发与一线部署',
    domain: 'agent-aigc',
    domainLabel: 'Agent 与 AIGC',
    proficiency: 95,
    years: '核心专长',
    summary:
      'Multi-Agent 任务编排、MCP 工具协议接入、企业私有 RAG 检索增强、Function Calling 权限控制与可观测评估闭环。',
    tools: ['LangGraph', 'MCP', 'Python', 'TypeScript', 'RAG / Eval'],
    relatedProjectIds: ['nexus-agent', 'musepipe-aigc', 'yingce-agent'],
  },
  {
    id: 'skill-web-service',
    name: '高并发 Web Service 与云原生全栈',
    domain: 'web-service',
    domainLabel: 'Web Service',
    proficiency: 93,
    years: '6 年经验',
    summary:
      '分布式 REST/GraphQL/gRPC 服务设计、实时 SSE/WebSocket 流式网关、数据库建模与 Docker/K8s 自动化部署。',
    tools: ['Go', 'Node.js', 'React 19', 'PostgreSQL', 'Redis', 'Kubernetes'],
    relatedProjectIds: ['fluxgrid-service', 'nexus-agent'],
  },
  {
    id: 'skill-aigc',
    name: 'AIGC 商业生成工作流与模型微调',
    domain: 'agent-aigc',
    domainLabel: 'Agent 与 AIGC',
    proficiency: 94,
    years: '深度实战',
    summary:
      '定制化 ComfyUI 自动化节点管线、品牌风格 LoRA 微调、ControlNet 精准控图及多模态 AI 视频生成与工程封装。',
    tools: ['ComfyUI', 'Flux / SDXL', 'LoRA', 'ControlNet', 'AI Video'],
    relatedProjectIds: ['musepipe-aigc', 'veloce-motion'],
  },
  {
    id: 'skill-miniapp-app',
    name: '微信小程序、小游戏与跨端 APP 开发',
    domain: 'mobile-miniapp',
    domainLabel: '小程序与 APP',
    proficiency: 92,
    years: '5 年经验',
    summary:
      '微信生态小程序/小游戏极限性能优化、微信支付与裂变闭环、以及 Flutter / React Native 原生级 iOS & Android 应用交付。',
    tools: ['微信小程序', '微信小游戏', 'Flutter', 'React Native', 'Swift / Kotlin'],
    relatedProjectIds: ['qingzhou-miniapp', 'starfall-game'],
  },
  {
    id: 'skill-game',
    name: '游戏开发与实时图形交互（3D / 2D）',
    domain: 'game-dev',
    domainLabel: '游戏与小游戏',
    proficiency: 91,
    years: '4 年经验',
    summary:
      '核心玩法状态机、物理碰撞与打击手感调优、自定义 GLSL/HLSL 着色器、GPU 合批优化与多人帧同步联机。',
    tools: ['Unity', 'Cocos Creator', 'WebGL / Canvas', 'GLSL Shader', 'C#'],
    relatedProjectIds: ['starfall-game'],
  },
  {
    id: 'skill-product',
    name: '端到端产品设计与交互系统',
    domain: 'design-motion',
    domainLabel: '产品与动画视频',
    proficiency: 90,
    years: '5 年经验',
    summary:
      '0-1 业务需求拆解、信息架构与用户旅程设计、高保真交互原型验证，以及贯通多端的 Figma Design Token 体系。',
    tools: ['产品架构', 'Figma', '交互原型', 'Design System', '可用性研究'],
    relatedProjectIds: ['arcstudio-product', 'qingzhou-miniapp'],
  },
  {
    id: 'skill-motion',
    name: '商业动画视频与 3D 动态视觉',
    domain: 'design-motion',
    domainLabel: '产品与动画视频',
    proficiency: 88,
    years: '4 年经验',
    summary:
      '产品发布 CG 宣传片、3D 流体与材质灯光模拟、MG 动效包装、影视级剪辑调色，以及可嵌入网页的交互视频资产。',
    tools: ['Blender', 'Cinema 4D', 'After Effects', 'DaVinci Resolve', 'Lottie'],
    relatedProjectIds: ['veloce-motion', 'musepipe-aigc'],
  },
];

export const RADAR_AXES: RadarAxis[] = [
  { id: 'r1', label: 'Agent 智能体', domain: 'agent-aigc', score: 95 },
  { id: 'r2', label: 'Web Service', domain: 'web-service', score: 93 },
  { id: 'r3', label: '产品设计', domain: 'design-motion', score: 90 },
  { id: 'r4', label: '动画视频', domain: 'design-motion', score: 88 },
  { id: 'r5', label: 'AIGC 管线', domain: 'agent-aigc', score: 94 },
  { id: 'r6', label: '游戏开发', domain: 'game-dev', score: 91 },
  { id: 'r7', label: '小程序 / APP', domain: 'mobile-miniapp', score: 92 },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'exp-fde-lead',
    period: '2023.08 — 至今',
    role: '高级 FDE 前沿部署工程师（AI & 全端交付）',
    company: '前沿智能系统与企业级 AI 落地团队',
    location: '上海 / 客户一线驻场',
    summary:
      '作为连接底层大模型能力与复杂真实业务场景的核心单兵/小组负责人，直接驻场拆解需求并完成从产品原型、Agent 智能体、Web Service 后端到多端客户端的闭环上线。',
    highlights: [
      '主导 10+ 客户现场 AI Agent 与 RAG 生产部署，平均 14 天完成从业务诊断到首版可用系统上线。',
      '构建高并发 Web Service 统一网关与多租户推理编排层，峰值支撑 25,000+ QPS 且全年保持 99.97% 可用性。',
      '同步输出企业级 AIGC 内容生成工作流与产品发布动画短片，助力客户新品推广与商业转化提效 70%+。',
    ],
    stack: ['LangGraph', 'MCP', 'Go / Node.js', 'React', 'ComfyUI', 'Kubernetes'],
  },
  {
    id: 'exp-mobile-game',
    period: '2021.06 — 2023.07',
    role: '全端应用与小游戏技术负责人',
    company: '星舟互动科技（APP / 小程序 / 游戏矩阵）',
    location: '上海 / 杭州',
    summary:
      '统筹消费级微信小程序、原生跨端 APP 以及微信/抖音小游戏产品线，打通产品体验设计、客户端研发、游戏核心玩法与后端增长闭环。',
    highlights: [
      '主导上线《星穹突围》跨端 3D 动作小游戏，将首包极限压缩至 3.8MB，上线首月自然新增突破 48 万玩家。',
      '独立负责「轻舟生活」微信小程序与 iOS/Android APP 一体化架构，累计沉淀 72 万+ 注册会员并保持 4.9 分应用商店口碑。',
      '搭建统一的 Design Token 与多端组件库，跨端迭代交付效率提升 50% 以上。',
    ],
    stack: ['Unity / Cocos', '微信小程序', '微信小游戏', 'Flutter', 'TypeScript', 'GLSL'],
  },
  {
    id: 'exp-product-motion',
    period: '2019.09 — 2021.05',
    role: '产品设计师 & 创意动效开发工程师',
    company: '独立数字产品与动态视觉工作室',
    location: '杭州 / 远程',
    summary:
      '为科技硬件、互联网创业团队提供 0-1 产品设计、交互官网开发以及 3D CG 发布动画视频制作，奠定「设计思维 + 工程落地 + 视觉表达」三位一体的复合能力底座。',
    highlights: [
      '累计主导 15+ 互联网与硬件产品 0-1 体验设计与原型验证，多个项目首日激活率提升超 50%。',
      '独立完成多部 4K 商业 CG 宣传片与交互式 Web 视觉官网制作，单片最高播放量突破 340 万次。',
    ],
    stack: ['Figma', 'Blender / C4D', 'After Effects', 'DaVinci Resolve', 'WebGL'],
  },
];

export const PORTRAIT_IMAGE = '/src/assets/images/portrait_lin_yu_1796615948358.jpg';

export const CONTACT_EMAIL = 'fde.studio@example.com';

export const PROJECT_INQUIRY_TYPES = [
  'AI Agent 智能体定制与一线部署',
  'Web Service 架构与全栈开发',
  '小程序 / 小游戏 / APP 全端开发',
  '游戏开发与创意交互体验',
  'AIGC 工作流与动画视频制作',
  '产品设计与端到端 FDE 顾问合作',
] as const;
