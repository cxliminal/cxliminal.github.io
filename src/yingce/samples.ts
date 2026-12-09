export const TEAMS = [
  {
    id: 'analysis',
    name: '赢分析',
    title: '看见哪段素材值得复用',
    description: '按同一商品和时间窗口对照素材。把创意判断追到口播原句与切片，编导可以带着具体证据写下一稿。',
    image: '/yingce/media/analyst.jpg',
    imageAlt: '放大镜聚焦一张趋势图的场景插图',
    deliverable: '素材证据卡',
    steps: [
      {
        label: '场景讲解',
        time: '00:00–00:03',
        title: '让观众先认出使用场景',
        text: '「出门前还有五分钟，咖啡装进杯里直接走。」先给同类用户熟悉的时刻，再引出商品。',
      },
      {
        label: '商品演示',
        time: '00:03–00:08',
        title: '把关键动作拍完整',
        text: '手部近景呈现打开、饮用、闭合三个动作。把这段登记为下一版分镜的参考证据。',
      },
      {
        label: '使用体验',
        time: '00:08–00:12',
        title: '给出观众能判断的细节',
        text: '同一镜头里展示手持与放入包侧袋的动作，让观众用参照物判断尺寸。',
      },
    ],
  },
  {
    id: 'production',
    name: '赢制作',
    title: '把创意拆成可以交付的镜头',
    description: '把素材证据带到文案、分镜和制作任务，后续改稿、改剪都能沿用参考切片。',
    image: '/yingce/media/creative.jpg',
    imageAlt: '暖光摄影棚里的摄影器材与胶片场景插图',
    deliverable: '15 秒短片分镜',
    steps: [
      {
        label: '出门',
        time: '00:00–00:03',
        title: '通勤包和桌面同框',
        text: '俯拍整理通勤包。开场口播「出门前还有五分钟」，保留手部动作的自然声音。',
      },
      {
        label: '开合',
        time: '00:03–00:08',
        title: '用近景交代杯盖动作',
        text: '镜头从握持切到开盖与闭合。沿用分析阶段选中的 00:03–00:08 素材证据。',
      },
      {
        label: '收纳',
        time: '00:08–00:12',
        title: '侧袋入包，保留一镜到底',
        text: '机位贴近通勤包，用手和侧袋做尺寸参照。字幕只标当前动作，留出画面空间。',
      },
      {
        label: '收尾',
        time: '00:12–00:15',
        title: '回到使用场景',
        text: '切回出门镜头，补一句按日常携带需求选容量的提醒，结尾停在商品与通勤包同框。',
      },
    ],
  },
  {
    id: 'media',
    name: '赢投放',
    title: '看清一版成片的实际表现',
    description: '把成片版本同投放数据关联，统一观察窗口和归因口径，复盘后把待验证的问题交回制作。',
    image: '/yingce/media/media.jpg',
    imageAlt: '金属推子与调节旋钮的场景插图',
    deliverable: '素材投放对照',
    steps: [],
  },
  {
    id: 'live',
    name: '赢直播',
    title: '把一段直播讲清楚',
    description: '围绕商品安排讲解顺序。用分段讲稿承接卖点，用复盘把观众提问带回下一场。',
    image: '/yingce/media/live.jpg',
    imageAlt: '直播话筒和演播室的场景插图',
    deliverable: '9 分钟主播流程表',
    steps: [
      {
        label: '场景引入',
        time: '00–02 分',
        title: '让观众说出自己的通勤习惯',
        text: '「你们是手拿着杯子，还是习惯装进包侧袋？」先收集场景，再决定重点演示哪个动作。',
      },
      {
        label: '实物演示',
        time: '02–06 分',
        title: '镜头跟着手，完整演示开合',
        text: '用近景演示开合和握持，然后切到通勤包收纳。导播记录哪一步出现最多追问。',
      },
      {
        label: '答疑回收',
        time: '06–09 分',
        title: '按尺寸和使用疑问逐条回应',
        text: '把直播间频繁出现的问题记到复盘，下次将高频问题提前到对应演示动作之前。',
      },
    ],
  },
] as const;

export const MEDIA_RESULTS = [
  { label: '场景讲解', spend: 32000, gmv: 83200, orders: 1040 },
  { label: '商品演示', spend: 48000, gmv: 115200, orders: 1440 },
  { label: '使用体验', spend: 20000, gmv: 49600, orders: 620 },
] as const;
