// 验证规程与状态头里的关键约束是否真的写进去了
// （注意：有些约束在 CORE_RULES 里，有些只在 sessionHeader 的输出里，所以要分别检查）
import { CORE_RULES, CORE_RULES_COMPACT, IDLE_HINT, sessionHeader, dropOpeningSections } from '../lib/rules.js';

const coreChecks = [
  ['一次只做一章', '问学生要不要开始下一章'],
  ['不提前生成后面的内容', '一章一章来'],
  ['标注生成内容', '自己生成的要标明'],
  ['禁止一口气写完整本', '不编整本教材'],
  ['音标不得臆造冒充课本', '音标、引文只有教材里确实有才照抄'],
  ['落盘后必须记状态', '落盘后立刻记状态'],
  ['记状态用工具而非命令', '用 teaching_update'],
  ['题目选项不标推荐', '选项里一律不写"推荐"'],
  // 2026-10-21：学生投诉"很多时候还没给出教授内容就出题"，规程补硬性顺序约束
  ['先讲后考铁律', '先讲，再考'],
  ['禁止只发题目', '禁止只发题目'],
  ['禁止跳过讲解直接出题', '禁止跳过讲解直接出题'],
  ['微点正文 400~500 字', '每个微点的正文 **400~500 字**'],
  ['不许出题的场景', '不许讲、不许出题'],
  ['第四节自查出题前先看有无讲解', '同一条回复里，题目**前面**是否已经有讲授内容'],
  // 2026-10-23：规程没写门禁时模型会发明"换个说法"绕过，改成硬门禁 + 只考刚讲的点
  ['硬门禁：信号制不是提醒', '信号制，被拒不是建议'],
  ['硬门禁：正文 ≥300 字算讲过', '正文不少于 300 字'],
  // 2026-11-03：只写批改就出下一题的事故 → 门禁同时看"有没有讲授段"
  ['硬门禁：只写批改不算讲解', '批改不算讲授'],
  ['规程：每个微点要报坐标', '每个微点都要报坐标'],
  ['题目只考刚讲的点', '讲的是 A，就只能考 A'],
  ['第四节自查题目是否只考刚讲的点', '刚讲的那个**微点'],
  // 2026-12-04：UML 课连续 12 次 chars=0 事故 → 讲解必须落正文，写进思考不算
  ['讲解必须写正文不能写进思考', '讲解只能写在**正文**里'],
  ['思考不算讲课', '思考不算讲课'],
  ['思考只做提纲', '思考里只留几行提纲'],
];

// 精简版（讲过 5 节以上才启用，最容易踩坑的是英语/Python 这类长课）
const compactChecks = [
  ['精简版：先讲再考', '先讲再考'],
  ['精简版：禁止只发题目', '绝不能只发题目'],
  ['精简版：硬门禁', '≥300 字正文'],
  ['精简版：只写批改不算讲解', '批改不算讲授'],
  ['精简版：只考刚讲的点', '讲 A 就只能考 A'],
  ['精简版：讲解只能写正文', '写进思考不算讲课'],
];

let pass = 0, total = 0;
console.log('=== CORE_RULES（教学档正文）===');
for (const [name, needle] of coreChecks) {
  total++;
  const ok = CORE_RULES.includes(needle);
  if (ok) pass++;
  console.log(`${ok ? '✅' : '❌'} ${name}（找 "${needle}"）`);
}

// 状态头：只在"已有小节进度"时才会输出这些行，所以造一个有进度的状态
const header = sessionHeader({
  on: true,
  subject: '测试课题',
  chapter: '第1章',
  currentSection: '1.2 介绍自己',
  learnedSections: ['1.1 见面打招呼'],
  nextSection: '1.3 性格与爱好',
  debts: [],
  finished: [],
  dataDir: 'D:/x/projects/测试课题/03-产出',
});

console.log('\n=== sessionHeader（随状态变化的部分）===');
const headerChecks = [
  ['状态头显示当前小节', '当前小节：1.2 介绍自己'],
  ['状态头显示已讲完的小节', '已讲完的小节：1.1 见面打招呼'],
  ['状态头显示下一小节', '下一小节：1.3 性格与爱好'],
  ['小节边界约束', '不要跳到更后面'],
  ['落盘位置提示', '资料落盘位置：D:/x/projects/测试课题/03-产出'],
];
for (const [name, needle] of headerChecks) {
  total++;
  const ok = header.includes(needle);
  if (ok) pass++;
  console.log(`${ok ? '✅' : '❌'} ${name}（找 "${needle}"）`);
}

const teachingRules = dropOpeningSections(CORE_RULES);
const phaseChecks = [
  ['上课档剔除开课三节（〇开课流程）', !teachingRules.includes('### 〇、开课流程')],
  ['上课档剔除第一节（备课）', !teachingRules.includes('### 一、备课')],
  ['上课档保留讲解模板', teachingRules.includes('### 四、怎么讲')],
  ['上课档保留门禁', teachingRules.includes('### 七、出题门禁')],
  ['开课档仍含开课流程', CORE_RULES.includes('### 〇、开课流程')],
];
console.log('\n=== 阶段裁剪（2026-12-04 A 方案）===');
for (const [name, ok] of phaseChecks) {
  total++;
  if (ok) pass++;
  console.log(`${ok ? '✅' : '❌'} ${name}`);
}

console.log('\n=== CORE_RULES_COMPACT（长课精简档）===');
for (const [name, needle] of compactChecks) {
  total++;
  const ok = CORE_RULES_COMPACT.includes(needle);
  if (ok) pass++;
  console.log(`${ok ? '✅' : '❌'} ${name}（找 "${needle}"）`);
}

console.log(`\n规程长度: ${CORE_RULES.length} 字符（精简档 ${CORE_RULES_COMPACT.length} 字符） | 识别提示: ${IDLE_HINT.length} 字符 | 状态头: ${header.length} 字符`);
console.log(`结果: ${pass}/${total}`);
process.exit(pass === total ? 0 : 1);
