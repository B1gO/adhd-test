export interface Question {
  id: number;
  text: string;
  category: 'inattention' | 'hyperactivity' | 'impulsivity';
  isPartA: boolean;
}

export const questions: Question[] = [
  // Part A - 核心筛查问题 (1-6)
  {
    id: 1,
    text: "当你完成一项工作中最困难的部分后，你是否难以处理收尾的细节？",
    category: "inattention",
    isPartA: true,
  },
  {
    id: 2,
    text: "当你需要做一件需要条理性的事情时，你是否难以把事情安排得井井有条？",
    category: "inattention",
    isPartA: true,
  },
  {
    id: 3,
    text: "你是否经常难以记住约定或承诺的事情？",
    category: "inattention",
    isPartA: true,
  },
  {
    id: 4,
    text: "当一项任务需要大量思考时，你是否经常逃避或拖延开始？",
    category: "inattention",
    isPartA: true,
  },
  {
    id: 5,
    text: "当你长时间坐着时，你是否经常坐立不安或扭动手脚？",
    category: "hyperactivity",
    isPartA: true,
  },
  {
    id: 6,
    text: "你是否经常感觉自己像被马达驱动一样停不下来？",
    category: "hyperactivity",
    isPartA: true,
  },
  // Part B - 完整评估问题 (7-18)
  {
    id: 7,
    text: "你是否经常在工作或日常活动中因粗心而犯错？",
    category: "inattention",
    isPartA: false,
  },
  {
    id: 8,
    text: "当进行无聊或重复的工作时，你是否难以保持注意力？",
    category: "inattention",
    isPartA: false,
  },
  {
    id: 9,
    text: "即使别人在对你说话，你是否难以集中注意力听？",
    category: "inattention",
    isPartA: false,
  },
  {
    id: 10,
    text: "你是否经常把东西放错地方，或者难以找到家里或办公室的物品？",
    category: "inattention",
    isPartA: false,
  },
  {
    id: 11,
    text: "你是否容易被周围的活动或噪音分心？",
    category: "inattention",
    isPartA: false,
  },
  {
    id: 12,
    text: "你是否经常在会议或其他需要保持坐姿的场合离开座位？",
    category: "hyperactivity",
    isPartA: false,
  },
  {
    id: 13,
    text: "你是否经常感到内心不安或坐不住？",
    category: "hyperactivity",
    isPartA: false,
  },
  {
    id: 14,
    text: "当有空闲时间时，你是否难以安静地放松下来？",
    category: "hyperactivity",
    isPartA: false,
  },
  {
    id: 15,
    text: "在社交场合，你是否发现自己话太多？",
    category: "impulsivity",
    isPartA: false,
  },
  {
    id: 16,
    text: "当与他人交谈时，你是否经常在对方说完之前就接话？",
    category: "impulsivity",
    isPartA: false,
  },
  {
    id: 17,
    text: "当需要排队等待时，你是否难以耐心等待？",
    category: "impulsivity",
    isPartA: false,
  },
  {
    id: 18,
    text: "你是否经常在别人忙碌时打断他们？",
    category: "impulsivity",
    isPartA: false,
  },
];

export const answerOptions = [
  { value: 0, label: "从不", description: "这种情况几乎不会发生" },
  { value: 1, label: "很少", description: "偶尔会发生" },
  { value: 2, label: "有时", description: "有时会发生" },
  { value: 3, label: "经常", description: "经常会发生" },
  { value: 4, label: "非常频繁", description: "几乎总是如此" },
];

export const funFacts = [
  {
    trigger: 4,
    content: "你知道吗？游泳名将菲尔普斯在小时候被诊断出ADHD，他将游泳作为释放精力的方式，最终成为奥运史上获得金牌最多的运动员。",
  },
  {
    trigger: 8,
    content: "ADHD并不是注意力的缺乏，而是注意力调节的不同。许多ADHD人士在感兴趣的事情上反而能够超级专注（hyperfocus）。",
  },
  {
    trigger: 12,
    content: "研究表明，成年人中约有4-5%患有ADHD，但很多人直到成年后才被诊断出来。了解自己是改善生活的第一步。",
  },
  {
    trigger: 16,
    content: "企业家中ADHD的比例高于普通人群。创造力、冒险精神和快速思维可以成为独特的优势。",
  },
];

export interface ResultLevel {
  min: number;
  max: number;
  level: "low" | "moderate" | "high";
  title: string;
  description: string;
  color: string;
}

export const resultLevels: ResultLevel[] = [
  {
    min: 0,
    max: 16,
    level: "low",
    title: "低可能性",
    description: "根据你的回答，你目前的症状与ADHD的关联性较低。如果你仍有担忧，可以继续观察或咨询专业人士。",
    color: "#10B981",
  },
  {
    min: 17,
    max: 23,
    level: "moderate",
    title: "中等可能性",
    description: "你的回答显示出一些可能与ADHD相关的特征。建议你进一步了解ADHD，并考虑咨询专业人士进行更详细的评估。",
    color: "#F59E0B",
  },
  {
    min: 24,
    max: 72,
    level: "high",
    title: "较高可能性",
    description: "根据你的回答，你表现出较多可能与ADHD相关的症状。强烈建议你预约精神科医生或心理科医生进行专业评估。",
    color: "#8B5CF6",
  },
];
