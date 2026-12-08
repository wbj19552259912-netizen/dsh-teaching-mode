/**
 * dsh-teaching-mode v0.8.0 鈥斺€?DSH 鏁欏笀妯″紡鎻掍欢
 *
 * 涓€鍙ヨ瘽锛氭妸"涓€娆′竴涓皬鐭ヨ瘑鐐?鈫?灏忕煡璇嗙偣閰?1 閬撳崱鐗囦緥棰?鈫?鐭ヨ瘑鐐规敹鍙ｅ啀鍔?2 閬?鈫?灏忚妭鍑哄涔犺祫鏂?鐨勬暀瀛﹂棴鐜紝
 * 鍋氭垚涓€涓彲寮€鍏崇殑鎻掍欢銆傚紑鍚悗瑙勭▼甯搁┗娉ㄥ叆锛屾ā鍨嬫寜鑰佸笀鐨勬柟寮忔暀锛涘叧闂悗鍙敞鍏ユ瀬杞荤殑璇嗗埆鎻愮ず銆? *
 * 鐢ㄦ硶锛堟枩鏉犲懡浠わ級锛? *   /teaching on | off | status
 *   /teaching setup <璇鹃> | <鏁欐潗>
 *   /teaching progress <褰撳墠绔?
 *   /teaching debt <娆犺处鍐呭>
 *   /teaching done <宸茶瀹屽唴瀹?
 *   /teaching section <褰撳墠灏忚妭>
 *   /teaching next-section <涓嬩竴灏忚妭>
 *   /teaching learn-section <鍒氳瀹岀殑灏忚妭>
 *   /teaching finish-section <鍒氳瀹岀殑灏忚妭> | <涓嬩竴灏忚妭>   鈫?璁插畬涓€鑺傜敤杩欎釜锛堣嚜鍔ㄦ帹杩涳級
 *   /teaching finish-chapter <鏁寸珷璁插畬> | <涓嬩竴绔?          鈫?鏁寸珷瀛﹀畬鐢ㄨ繖涓? *   /teaching gen <宸茬敓鎴愭暀鏉愮殑绔?
 *   /teaching learn <宸插瀹岀殑绔?
 *   /teaching next <涓嬩竴绔?
 *   /teaching exam <鏃ユ湡> | <棰樺瀷鍒嗗€? | <鑼冨洿> | <鐪熼>
 *   /teaching repair            鈫?涓€娆℃€т慨鑴忔暟鎹? *   /teaching prune [-f]        鈫?娓呯┖澹充細璇濊褰曪紙榛樿鍙瑙堬級
 *   /teaching courses           鈫?鍒楀嚭璇剧▼锛堣法浼氳瘽鍚堝苟瑙嗗浘锛? *   /teaching link <浼氳瘽鍓?8 浣?  鈫?鎶婃湰浼氳瘽鎸傚埌鍒殑浼氳瘽鐨勮绋嬩笂
 *   /teaching reset
 *
 * 閰嶇疆锛堣缃?鈫?鎻掍欢 鈫?鎻掍欢閰嶇疆锛屾垨 profile 鐨?cordis.patch.yml锛夛細
 *   defaultOn   鏂颁細璇濋粯璁ゅ紑鍚暀甯堟ā寮忥紙榛樿 false锛? *   statePath   鐘舵€佹枃浠惰矾寰勶紙榛樿 $DSH_HOME/teaching-mode/state.json锛? *   rulesText   鏁翠綋鏇挎崲鏁欏瑙勭▼鏂囨湰锛堥珮绾х敤娉曪級
 *   extraRules  杩藉姞鍒拌绋嬫湯灏剧殑棰濆瑕佹眰
 *
 * 璁捐鍘熷垯锛氱姸鎬佹寜"浼氳瘽"瀛橈紙浜掍笉骞叉壈锛夛紝鍚屼竴闂ㄨ璺ㄤ細璇濊嚜鍔ㄥ悎骞讹紱姣忎釜娉ㄥ唽鐐瑰崟鐙厹搴曪紝
 * 浠讳竴娉ㄥ唽澶辫触閮戒笉鎷栧灝鎻掍欢锛涘嵏杞芥棤娈嬬暀锛堢姸鎬佹枃浠剁暀鍦ㄧ鐩橈紝鍙墜鍔ㄥ垹锛夈€? */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import {
  CORE_RULES, IDLE_HINT, WELCOME_INSTRUCTION, sessionHeader, composeRules, prepStateOf,
  phaseOf, briefGapsOf, PHASES, PHASE_TEXT,
} from './rules.js';

export const name = 'dsh-teaching-mode';

/** 鍙€夋敞鍏ワ細systemPrompt 鏄涓绘€绘槸鎻愪緵鐨勶紱commands / tools 鏈夊氨鐢ㄣ€?*/
export const inject = ['systemPrompt'];

const require = createRequire(import.meta.url);

/** 鎻掍欢鐗堟湰锛堣瘖鏂棩蹇楅噷甯︾増鏈彿锛屾柟渚跨‘璁?閲嶅惎鍚庡埌搴曞姞杞界殑鏄摢涓€鐗?锛?*/
const VERSION = '0.10.9';

/** 鎻掍欢閰嶇疆 schema銆侱SH 鎹鍦ㄨ缃噷鑷姩鐢熸垚琛ㄥ崟锛屽苟鎶婃敼鍔ㄥ啓鍥?profile 鐨?cordis.patch.yml銆? *  schemastery 鐢卞涓绘彁渚涳紙peer锛夛紝鏌愪簺瀹夎甯冨眬涓嬪彲鑳借В鏋愪笉鍒帮紱閭ｆ椂鍙€€鍖栦负"娌℃湁璁剧疆琛ㄥ崟"锛岀粷涓嶈兘璁╂彃浠跺姞杞藉け璐ャ€?*/
export const Config = (() => {
  try {
    const stub = process.env.TEACHING_MODE_SCHEMA_STUB;   // 娴嬭瘯鐢細鎸囧悜 schemastery 鐨勭洰褰?    const req = createRequire(stub ? path.join(stub, 'noop.js') : import.meta.url);
    const mod = req('@deepseek-ai/schemastery');
    // 涓嶅悓鐗堟湰/妗╃殑瀵煎嚭褰㈡€佷笉鍚岋細z 鍛藉悕瀵煎嚭銆佺洿鎺ュ鍑恒€佹垨 default 瀵煎嚭
    const z = mod && mod.z && typeof mod.z.object === 'function'
      ? mod.z
      : (mod && typeof mod.object === 'function' ? mod : mod && mod.default);
    if (!z || typeof z.object !== 'function') return undefined;
    return z.object({
      defaultOn: z.boolean().default(false).description('鏂颁細璇濋粯璁よ繘鍏ユ暀瀛︺€傚叧闂椂鎻掍欢浠嶄細娉ㄥ叆鏋佽交鐨勮瘑鍒彁绀猴細浣犺銆屽紑鍚暀甯堟ā寮忋€嶆垨甯︾潃璇剧▼鍐呭鎻愰棶鏃舵墠寮€鍦猴紝骞虫椂涓嶆墦鎵般€?),
      statePath: z.string().default('').description('鐘舵€佹枃浠惰矾寰勶紙鐣欑┖鍒欑敤 $DSH_HOME/teaching-mode/state.json锛?),
      rulesText: z.string().default('').description('鏁翠綋鏇挎崲鏁欏瑙勭▼鏂囨湰锛堥珮绾х敤娉曪紝鐣欑┖鐢ㄥ唴缃級'),
      extraRules: z.string().default('').description('杩藉姞鍒拌绋嬫湯灏剧殑棰濆瑕佹眰'),
    });
  } catch {
    return undefined;
  }
})();

/** 瀛楁闀垮害涓婇檺锛?026-10-18 鍔狅級銆? *  鐪熷疄鏁欒锛歝hapter 琚ā鍨嬪杩?150+ 瀛楀彊杩般€佹暀鏉愯鏄庡啓鎴愬皬浣滄枃鈥斺€旂姸鎬佹瘡杞兘瑕佹敞鍏ワ紝瓒婇暱瓒婅吹锛? *  鑰屼笖鏈哄櫒鏃犳硶鍒ゆ柇"杩欎竴绔犲埌搴曞瀹屾病"銆傝秴闄愰€夋嫨鎶ラ敊鑰屼笉鏄潤榛樻埅鏂細鎴柇浼氳妯″瀷浠ヤ负璁颁笅浜嗭紝鍏跺疄涓簡銆?*/
const LIMITS = {
  subject: 40,
  material: 200,
  chapter: 60,
  section: 60,
  list: 100,
  debt: 200,
  debtsMax: 50,
  debtsResolved: 50,
  requirements: 300,       // v0.10锛氬鐢熻姹傦紙绠€鐭紝鐘舵€佹瘡杞敞鍏ワ級
  syllabusText: 40000,     // v0.10锛氭暀瀛﹀ぇ绾插叏鏂囦笂闄愶紙鍐欐枃浠讹紝涓嶈繘鐘舵€侊級
};

/** 鏂颁細璇濈殑绌虹姸鎬?*/
function EMPTY_STATE() {
  return {
    on: false,
    subject: '',
    material: '',
    chapter: '',
    chapterNote: '',
    currentSection: '',
    nextSection: '',
    learnedSections: [],
    finished: [],
    debts: [],              // 娆犺处鏉＄洰锛歿id, text, status: open|resolved|dropped, addedAt, resolvedAt, note}
    debtSeq: 0,             // 娆犺处缂栧彿鑷
    recentMistakes: [],     // 鏈€杩戦敊棰樻憳瑕侊紙鏄庣粏鍐?<dataDir>/閿欓鏈?md锛屼笉濉炶繘鐘舵€侊級
    mistakeStats: { total: 0, byLayer: {} },
    generatedChapters: [],
    learnedChapters: [],
    nextChapter: '',
    examDate: '',
    examTypes: '',
    examScope: '',
    examPapers: '',
    dataDir: '',
    cwd: '',
    prep: '',                // 澶囪闂搁棬锛?026-10-22 鍔狅級锛?' 鏈瘎浼?| 'pending' 寰呭璇?| 'confirmed' 宸插畬鎴?    // 鈹€鈹€ v0.10 寮€璇剧姸鎬佹満锛?026-11-11锛夆攢鈹€
    phase: '',               // '' 鏈樉寮忚缃紙鎸夎繘搴︽帹瀵硷級| briefing | syllabus | ready | teaching
    materialMode: '',        // '' 鏈棶杩?| 'textbook' 鏈夌幇鎴愭暀鏉?| 'outline' 鍙湁绱犳潗
    requirements: '',        // 瀛︾敓瑕佹眰锛堣€冭瘯/杩涘害/璁叉硶锛夛紝鈮?00 瀛?    syllabus: null,          // { mode, path, microCount, lineCount, confirmedAt }
    receipt: '',             // 寮€璇惧洖鎵х爜 TM-xxxx锛堝鐢熺‘璁ゅぇ绾插悗鐢熸垚锛?    startedAt: '',           // 姝ｅ紡寮€璇炬椂闂达紙teaching_start 閫氳繃鏃跺啓鍏ワ級
    updatedAt: '',
  };
}

/** 瓒呴檺妫€鏌ワ細閫氳繃杩斿洖 null锛屽惁鍒欒繑鍥炵粰浜虹湅鐨勪腑鏂囬敊璇?*/
function tooLong(label, value, max) {
  const s = String(value ?? '');
  if (s.length <= max) return null;
  return `銆?{label}銆嶅お闀匡細${s.length} 瀛楋紝涓婇檺 ${max} 瀛椼€傜姸鎬佹瘡杞兘瑕佹敞鍏ワ紝璇风簿绠€鍚庨噸浼狅紙鍙欒堪鍐欒繘璁蹭箟鏂囦欢锛岀姸鎬侀噷鍙暀鍏抽敭淇℃伅锛夈€俙;
}

/** 鏂囦欢鍚嶅畨鍏ㄥ寲锛氬幓鎺?Windows / POSIX 閮戒笉鍏佽鐨勫瓧绗?*/
function safeName(s) {
  return String(s ?? '')
    .replace(/[\\/:*?"<>|]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60);
}

/** 绠楀嚭"璇ュ璇濊嚜宸辩殑"璧勬枡钀界洏鐩綍锛?浼氳瘽宸ヤ綔鐩綍>/projects/<璇鹃>/03-浜у嚭 */
export function deriveDataDir(cwd, subject) {
  if (!cwd || !subject) return '';
  const safe = safeName(subject);
  if (!safe) return '';
  return path.join(cwd, 'projects', safe, '03-浜у嚭');
}

/** 钀界洏鐩綍鑷鑷剤锛?026-10-16 鍔狅級銆? *  瑙勫垯锛氱洰褰曞瓨鍦?鈫?涓嶅姩锛涢噸绠楃浉鍚?鈫?涓嶅姩锛涢噸绠椾笉鍚屼笖鏂拌矾寰勭‘瀹炲瓨鍦?鈫?閲囩敤锛堣鏀瑰悕/鎸蛋锛夛紱
 *  閲嶇畻涓嶅悓浣嗘柊璺緞涔熶笉瀛樺湪 鈫?淇濆畧涓嶇寽锛屼繚鎸佸師鍊笺€傝繑鍥炴槸鍚︽敼鍔ㄣ€?*/
export function ensureDataDir(st, cwd) {
  if (!st || !st.subject) return false;
  const current = String(st.dataDir || '');
  if (current && fs.existsSync(current)) return false;
  const base = cwd || st.cwd || '';
  // 鍏堟寜璇鹃閲嶇畻锛涢噸绠楀嚭鏉ョ殑璺緞涔熶笉瀛樺湪鏃讹紝閫€涓€姝ュ湪 projects/ 涓嬫壘鍚屼竴闂ㄨ**宸插瓨鍦?*鐨勭洰褰曪紙鎺ュ姏鑷剤锛?026-11-03锛?  const recomputed = deriveDataDir(base, st.subject);
  const guess = suggestDataDir(base, st.subject);
  const pick = (recomputed && fs.existsSync(recomputed)) ? recomputed : (guess || '');
  if (!pick || pick === current) return false;
  st.dataDir = pick;
  return true;
}

/**
 * 鎺ュ姏鑷剤锛?026-11-03锛夛細妯″瀷鎺ュ姏涓婅鏃朵細鎶婅棰樺啓鎴愩€岄珮绛夋暟瀛︼紙鍚屾祹绗竷鐗堜笂鍐岋級銆嶏紝
 * deriveDataDir 浜庢槸绠楀嚭涓€涓牴鏈笉瀛樺湪鐨勭洰褰曪紝鍘嗗彶杩涘害鍏ㄨ惤鍦ㄦ棫鐩綍閲屻€? * 杩欓噷鍦?<cwd>/projects 涓嬫寜褰掍竴鍖栬棰樻壘**宸插瓨鍦?*鐨勮鐩綍锛屽懡涓氨娌跨敤瀹冪殑 03-浜у嚭銆? * 杩斿洖 '' 琛ㄧず娌℃湁鍙部鐢ㄧ殑鍊欓€夈€? */
export function suggestDataDir(cwd, subject) {
  const want = normSubject(subject);
  if (!cwd || !want) return '';
  let names = [];
  try {
    names = fs.readdirSync(path.join(cwd, 'projects'), { withFileTypes: true })
      .filter((d) => d.isDirectory()).map((d) => d.name);
  } catch { return ''; }
  const hit = names.find((n) => normSubject(n) === want);
  if (!hit) return '';
  const dir = path.join(cwd, 'projects', hit, '03-浜у嚭');
  return fs.existsSync(dir) ? dir : '';
}

// 鈹€鈹€ 灏忚妭 / 绔犲悕鍒ゅ畾 鈹€鈹€

/** 涓や釜灏忚妭鍚嶆槸鍚︽寚鍚屼竴鑺傦紙2026-10-18 鍔狅級銆? *  涓嶈兘鍙瘮瀛楃涓诧細鐪熷疄鏁版嵁閲屽悓涓€鑺傦紝褰撳墠灏忚妭鍐欍€岀涓€鑺?if 璇彞锛氱▼搴忕殑绗竴涓矓璺彛锛圓.05.01锛夈€嶏紝
 *  宸茶瀹屾竻鍗曞啓銆岀涓€鑺?if 璇彞涓庝唬鐮佸潡锛圓.05.01锛屽井鐐?1.1~1.4锛夈€嶁€斺€旀ā鍨嬫瘡娆″杩扮殑璇︾暐涓嶅悓锛? *  鍏ㄧ瓑姣旇緝浼氳闄堟棫妫€娴嬫案杩滃け鏁堛€傝繖閲屾寜"缂栧彿 / 鏁欐潗缂栫爜 / 鍖呭惈鍏崇郴"鍒ゅ畾銆?*/
function sameSection(a, b) {
  const na = String(a ?? '').trim();
  const nb = String(b ?? '').trim();
  if (!na || !nb) return false;
  if (na === nb) return true;
  const code = (s) => (s.match(/[A-Z]\.\d+\.\d+/i) || [''])[0].toUpperCase();
  const ca = code(na);
  const cb = code(nb);
  if (ca && cb && ca === cb) return true;
  const part = (s) => (s.match(/绗琜涓€浜屼笁鍥涗簲鍏竷鍏節鍗佺櫨闆禱d]+[鑺傜珷]/) || [''])[0];
  const pa = part(na);
  const pb = part(nb);
  if (pa && pb && pa === pb) return true;
  const [shorter, longer] = na.length <= nb.length ? [na, nb] : [nb, na];
  return shorter.length >= 4 && longer.includes(shorter);
}

/** 闄堟棫鑷剤锛氬凡缁忚瀹岀殑灏忚妭涓嶈鍐嶅嚭鐜板湪銆屽綋鍓嶅皬鑺?/ 涓嬩竴灏忚妭銆嶉噷銆? *  涓ら棬璇剧殑鐪熷疄鑴忔暟鎹氨鏄繖涔堟潵鐨勶紙鏌愰棬璇剧殑 learnedSections 閲屾贩鐫€ 1.2/1.3/1.4锛宯extSection 杩樻槸 1.3锛? *  鏌愰棬璇?9 鑺傞兘璁插畬浜嗭紝currentSection 杩樻寕鐫€绗竴鑺傦級銆傝繑鍥炴槸鍚︽敼鍔ㄣ€?*/
function healState(st) {
  if (!st || typeof st !== 'object') return false;
  let changed = false;
  if (!Array.isArray(st.learnedSections)) { st.learnedSections = []; changed = true; }
  const secs = st.learnedSections;
  const stale = (v) => !!v && secs.some((s) => sameSection(s, v));
  if (stale(st.nextSection)) { st.nextSection = ''; changed = true; }
  if (stale(st.currentSection)) { st.currentSection = ''; changed = true; }
  return changed;
}

/** 浠?s 鐨?pos 澶勶紙涓€涓乏鎷彿锛夋壘鍒伴厤瀵圭殑鍙虫嫭鍙蜂綅缃紱鎵句笉鍒拌繑鍥?-1 */
function matchParen(s, pos) {
  let depth = 0;
  for (let i = pos; i < s.length; i++) {
    const c = s[i];
    if (c === '锛? || c === '(') depth++;
    else if (c === '锛? || c === ')') {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/** 鎶婅秴闀跨殑 chapter 鍒囨垚銆岀煭绔犲悕 + 绔犺妭澶囨敞銆嶃€? *  渚嬶細銆岀2绔?Unit 2 Hobbies 寮€璁诧紙鍏ㄩ潰瀛︿範妯″紡锛氣€︹€︼級銆嶁啋 chapter="绗?绔?Unit 2 Hobbies 寮€璁?锛? *  chapterNote="鍏ㄩ潰瀛︿範妯″紡锛氣€︹€?銆傚彧鍔ㄨ秴闄愮殑锛屾甯哥殑鍘熸牱涓嶅姩銆傝繑鍥炴槸鍚︽敼鍔ㄣ€?*/
function splitChapter(st) {
  if (!st || typeof st.chapter !== 'string') return false;
  if (st.chapter.length <= LIMITS.chapter) return false;
  const raw = st.chapter.trim();
  const m = raw.search(/[锛?锛?]/);
  if (m <= 0) {
    st.chapter = raw.slice(0, LIMITS.chapter).trim();
    st.chapterNote = raw.slice(LIMITS.chapter, 300 + LIMITS.chapter).trim();
    return true;
  }
  const head = raw.slice(0, m).trim();
  let tail = raw.slice(m + 1).trim();
  // 鍒囩偣鎶婂乏鎷彿鍚冩帀浜嗭細鍘绘帀涓庡畠閰嶅鐨勯偅涓彸鎷彿锛屽惁鍒欏娉ㄩ噷浼氬墿涓闆堕浂鐨勩€岋級銆?  const close = matchParen(raw, m);
  if (close > m) {
    const offsetInTail = close - (m + 1);
    if (offsetInTail >= 0 && offsetInTail < tail.length) {
      tail = (tail.slice(0, offsetInTail) + tail.slice(offsetInTail + 1)).trim();
    }
  }
  st.chapter = head || raw.slice(0, LIMITS.chapter).trim();
  st.chapterNote = tail.slice(0, 300);
  return true;
}
// 鈹€鈹€ 璺ㄤ細璇濊绋嬪悎骞讹紙2026-10-18 鍔狅級鈹€鈹€
// 涓€闂ㄨ鐨勭姸鎬佸彧搴旇鏈変竴浠姐€備互鍓嶇姸鎬佹寜浼氳瘽瀛橈紝鍚屼竴闂ㄨ寮€鍦ㄤ袱涓細璇濋噷灏卞彉鎴愪袱鏈处
// 锛堜竴涓鐫€绗?绔犲瀹岋紝鍙︿竴涓湪璁茬2绔狅級銆傝繖閲屾妸"鏁欎粈涔堛€佽鍒板摢"鐨勫瓧娈靛綊涓轰竴缁勶紝
// 寮€鍚屼竴闂ㄨ鐨勪細璇濅箣闂磋嚜鍔ㄥ悎骞讹紱`on` / `cwd` 鏄細璇濊嚜宸辩殑锛屼笉鍙備笌鍚堝苟銆?const COURSE_SCALARS = ['subject', 'material', 'chapter', 'chapterNote', 'currentSection', 'nextSection',
  'nextChapter', 'dataDir', 'examDate', 'examTypes', 'examScope', 'examPapers'];
const COURSE_ARRAYS = ['learnedSections', 'finished', 'debts', 'generatedChapters', 'learnedChapters'];
const COURSE_FIELDS = [...COURSE_SCALARS, ...COURSE_ARRAYS];

/** 璇鹃鍚嶅綊涓€鍖栵細鍘绘帀锛堚€︼級娉ㄩ噴銆?涓婂唽/涓嬪唽"銆佺増娆＄瓑鍚庣紑锛岀敤浜庡鏉捐瘑鍒?鍚屼竴闂ㄨ"锛?026-11-03锛?*/
export function normSubject(s) {
  return String(s || '')
    .replace(/[锛?][^锛?]*[锛?]/g, '')
    .replace(/(涓妡涓?鍐寍绗琜涓€浜屼笁鍥涗簲鍏竷鍏節鍗?-9]+鐗坾鏁欐潗|璇剧▼/g, '')
    .replace(/[\s_路銆侊紝,.\-鈥擼+/g, '')
    .toLowerCase();
}

/** 璇剧▼閿細浼樺厛銆屽綊涓€鍖栬棰樸€嶏紙鍚屼竴闂ㄨ鎹釜鍙硶涔熻寰楀嚭锛夛紝璇鹃涓虹┖鎵嶉€€鍖栦负璧勬枡鐩綍 */
function courseKeyOf(st) {
  if (!st) return '';
  const sub = normSubject(st.subject);
  if (sub) return 'sub:' + sub;
  const dir = String(st.dataDir || '').trim();
  if (dir) return 'dir:' + path.resolve(dir).toLowerCase();
  return '';
}

/**
 * 璇剧▼鍒嗙粍锛?026-11-03 鎺ュ姏淇锛夛細
 * 鍙湅璇鹃鍚嶄細鎶婁袱闂ㄧ湡鏈夊悓鍚嶈棰樸€佷笉鍚岃祫鏂欑洰褰曠殑璇鹃敊璇悎骞讹紱鍙湅鐩綍璺緞鍙堜細璁? * 銆屾ā鍨嬫妸鐩綍鍚嶅啓閿欍€嶇殑鎺ュ姏浼氳瘽鍙樻垚鍙︿竴闂ㄨ銆傛姌涓細
 *   - 璧勬枡鐩綍纭疄瀛樺湪鐨勮 鈫?浠ョ洰褰曚负閿氾紝褰掍竴鍖栬棰樺悕鍋氬埆鍚嶏紱
 *   - 璧勬枡鐩綍涓嶅瓨鍦ㄧ殑浼氳瘽锛堟ā鍨嬪～閿欒矾寰勶級鈫?鎸夊綊涓€鍖栬棰樻寕鍒伴敋涓娿€? */
function courseGroups(store) {
  const entries = [];
  for (const [id, st] of Object.entries(store.sessions || {})) {
    if (!st || typeof st !== 'object') continue;
    if (!courseKeyOf(st)) continue;
    entries.push({ id, st });
  }
  const alias = new Map(); // 'sub:xxx' -> 'dir:xxx'锛堣祫鏂欑洰褰曠‘瀹炲瓨鍦ㄧ殑璇撅級
  for (const { st } of entries) {
    const dir = String(st.dataDir || '').trim();
    if (!dir) continue;
    let ok = false;
    try { ok = fs.existsSync(dir); } catch { ok = false; }
    if (ok) alias.set('sub:' + normSubject(st.subject), 'dir:' + path.resolve(dir).toLowerCase());
  }
  const groups = new Map();
  for (const { id, st } of entries) {
    let key = courseKeyOf(st);
    if (key.startsWith('sub:')) key = alias.get(key) || key;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push({ id, st });
  }
  return groups;
}

/**
 * 娆犺处鍚堝苟锛?026-11-03 琛ワ級锛氬悓涓€鏉℃瑺璐﹀湪澶氫釜浼氳瘽閲屾槸**涓嶅悓寮曠敤**鐨勫璞★紝
 * 涓嶈兘鐢?includes 鍘婚噸锛屽惁鍒欐瘡娆?sync 閮界炕涓€鍊嶏紙14鈫?8鈫?6锛夈€傛寜 id+text 璁ゅ悓涓€鏉★紝
 * 宸查攢浼樺厛銆佸叾娆″彇 resolvedAt 鏇存櫄鐨勯偅浠姐€? */
function mergeDebts(list) {
  const byKey = new Map();
  for (const s of list) {
    for (const d of (Array.isArray(s.debts) ? s.debts : [])) {
      if (!d || typeof d !== 'object') continue;
      const key = `${String(d.id || '')}|${String(d.text || '')}`;
      const prev = byKey.get(key);
      const better = !prev
        || (d.status === 'resolved' && prev.status !== 'resolved')
        || (d.status === prev.status && String(d.resolvedAt || '') > String(prev.resolvedAt || ''));
      if (better) byKey.set(key, d);
    }
  }
  return [...byKey.values()];
}

/** 鎶婂悓涓€闂ㄨ鐨勫嚑涓細璇濆悎骞讹細鏍囬噺鍙?updatedAt 鏈€鏂扮殑闈炵┖鍊硷紝鏁扮粍鎸夊唴瀹瑰幓閲嶏紙鏃р啋鏂帮紝淇濇寔鑷劧椤哄簭锛?*/
function mergeCourseSessions(list) {
  const sorted = [...list].sort((a, b) => String(a.updatedAt || '').localeCompare(String(b.updatedAt || '')));
  const out = {};
  for (const f of COURSE_SCALARS) {
    out[f] = '';
    for (const s of sorted) if (s[f] !== undefined && s[f] !== null && String(s[f]).trim()) out[f] = s[f];
  }
  for (const f of COURSE_ARRAYS) {
    if (f === 'debts') { out[f] = mergeDebts(sorted); continue; }
    const seen = new Set();
    const arr = [];
    for (const s of sorted) {
      const v = Array.isArray(s[f]) ? s[f] : [];
      for (const item of v) {
        // 瀛楃涓茬洿鎺ユ瘮锛涘璞★紙杩欓噷涓嶅簲鏈夛紝浣嗛槻涓€鎵嬶級鎸夊唴瀹?JSON 姣旓紝缁濅笉鑳介€€鍥炲紩鐢ㄦ瘮杈?        const key = item && typeof item === 'object' ? JSON.stringify(item) : String(item);
        if (seen.has(key)) continue;
        seen.add(key);
        arr.push(item);
      }
    }
    out[f] = arr;
  }
  return out;
}

/** 鎶婃墍鏈?鍚屼竴闂ㄨ"鐨勪細璇濆苟鎴愪竴浠借处銆傝繑鍥炶鏀瑰姩杩囩殑浼氳瘽鏁般€傚箓绛夛細宸茬粡涓€鑷存椂杩斿洖 0銆?*/
function syncCourses(store) {
  let changed = 0;
  for (const list of courseGroups(store).values()) {
    if (list.length < 2) continue;
    const merged = mergeCourseSessions(list.map((x) => x.st));
    for (const { st } of list) {
      let touched = false;
      for (const f of COURSE_FIELDS) {
        const a = JSON.stringify(st[f] === undefined ? null : st[f]);
        const b = JSON.stringify(merged[f] === undefined ? null : merged[f]);
        if (a !== b) { st[f] = merged[f]; touched = true; }
      }
      if (touched) changed++;
    }
  }
  return changed;
}

/** 鍚屼竴闂ㄨ鐨勫叾瀹冧細璇濓紙缁欐敞鍏ュご涓?status 鐢級 */
function peersOf(store, sessionId) {
  const me = store.sessions?.[sessionId];
  if (!me || !courseKeyOf(me)) return [];
  for (const list of courseGroups(store).values()) {
    if (list.some((x) => x.id === sessionId)) {
      return list.filter((x) => x.id !== sessionId).map((x) => ({ id: x.id, on: !!x.st.on }));
    }
  }
  return [];
}

/**
 * 鎺ュ姏绾跨储锛?026-11-03锛夛細浼氳瘽杩樻病寮€璇俱€佹垨杩樻病璁拌棰樻椂锛屾妸杩欎釜宸ヤ綔鍖洪噷宸叉湁鐨勮
 * 涓€琛屼竴闂ㄥ垪缁欐ā鍨嬨€傚惁鍒欐ā鍨嬪彧浼氬幓璇?README 鎵嬪伐缁繘搴︼紝璐﹀叏钀藉湪鎻掍欢涔嬪銆? */
/** 鐘舵€佸簱閿悕褰㈠ session-<uuid>锛岀洿鎺?slice(0, 8) 鍙細寰楀埌 'session-'锛屾鏃犲尯鍒嗗害銆?*/
export function shortId(id, n = 8) {
  const s = String(id == null ? '' : id).replace(/^session-/, '');
  return s.slice(0, n) || '-';
}

function courseHintText(store, sessionId) {
  const me = store.sessions?.[sessionId];
  if (me && me.subject) return '';               // 鏈細璇濆凡璁拌棰橈紝涓嶉渶瑕佺嚎绱?  const cwd = me?.cwd || '';
  const lines = [];
  for (const [id, st] of Object.entries(store.sessions || {})) {
    if (id === sessionId || !st || !st.subject) continue;
    if (cwd && st.cwd && String(st.cwd) !== String(cwd)) continue;
    const n = Array.isArray(st.learnedSections) ? st.learnedSections.length : 0;
    // 鏈攢鍙ｅ緞蹇呴』涓?openDebts 涓€鑷达紙status === 'open'锛夛紱鏃╁厛杩欓噷鐢?!d.resolved锛?    // 鑰屾瑺璐﹀璞℃棭宸叉敼鎴?status 瀛楁锛屽鑷?鍏ㄥ凡閿€"鐨勮鍦ㄦ帴鍔涚嚎绱㈤噷鏄剧ず鎴?N 绗旀湭閿€锛?026-11-03 淇級
    const open = Array.isArray(st.debts) ? st.debts.filter((d) => d && (d.status ? d.status === 'open' : !d.resolved)).length : 0;
    if (!st.chapter && !n) continue;
    lines.push(`- 銆?{st.subject}銆嶏細${st.chapter || '鏈褰撳墠绔?}锛屽凡璁?${n} 鑺?{open ? `锛?{open} 绗旀瑺璐︽湭閿€` : ''}锛堜細璇?${shortId(id)}锛塦);
  }
  if (!lines.length) return '';
  return '\n\n### 鏈伐浣滃尯宸叉湁鐨勮锛堟帴鍔涚嚎绱級\n'
    + '瀛︾敓杩欐鍙兘鏄湪**缁х画**涓嬮潰鏌愪竴闂ㄨ銆傝嫢濡傛锛氬厛璋?teaching_setup锛岃棰樺悕鐓ф妱鎴栨崲涓彨娉曢兘琛岋紙鎻掍欢鎸夊綊涓€鍖栬棰樿鍚屼竴闂ㄨ锛夛紝'
    + '璧勬枡鐩綍浼氳嚜鍔ㄦ部鐢ㄥ凡瀛樺湪鐨勯偅涓紝鍘嗗彶杩涘害浼氳嚜鍔ㄦ帴涓婏紱涓嶈浠庨浂寮€璇俱€佷笉瑕佸彟寤鸿祫鏂欑洰褰曘€佷笉瑕佸彧璇?README 鎵嬪伐缁处銆俓n'
    + lines.slice(0, 3).join('\n');
}

// 鈹€鈹€ 鐘舵€佸簱 鈹€鈹€

/** 榛樿鐘舵€佹枃浠惰矾寰?*/
function defaultStatePath() {
  const home = process.env.DSH_HOME || process.env.USERPROFILE || process.env.HOME || process.cwd();
  return path.join(home, '.dsh', 'teaching-mode', 'state.json');
}

function normalizeState(raw) {
  const base = EMPTY_STATE();
  if (!raw || typeof raw !== 'object') return base;
  for (const [k, v] of Object.entries(raw)) {
    if (v === undefined || v === null) continue;
    base[k] = v;
  }
  for (const f of ['learnedSections', 'finished', 'debts', 'generatedChapters', 'learnedChapters', 'recentMistakes']) {
    if (!Array.isArray(base[f])) base[f] = [];
  }
  base.on = base.on === true;
  // 澶囪闂搁棬锛氬彧璁や袱涓悎娉曞€硷紝鏃х姸鎬佹病鏈夎繖涓瓧娈靛氨鏄?''锛堢敱 prepStateOf 鎺ㄥ锛?  base.prep = base.prep === 'pending' || base.prep === 'confirmed' ? base.prep : '';

  // v0.8.0锛氭瑺璐︿粠瀛楃涓插崌绾т负鍙攢璐︽潯鐩€傛棫鏁版嵁鍘熷湴杩佺Щ锛屽箓绛夛紙閲嶅鍔犺浇缁撴灉涓嶅彉锛?  const debts = [];
  for (const d of base.debts) {
    if (typeof d === 'string') {
      debts.push({ id: '', text: d, status: 'open', addedAt: base.updatedAt || '', resolvedAt: '', note: '' });
    } else if (d && typeof d === 'object' && typeof d.text === 'string') {
      debts.push({
        id: String(d.id ?? ''),
        text: d.text,
        status: d.status === 'resolved' || d.status === 'dropped' ? d.status : 'open',
        addedAt: String(d.addedAt ?? ''),
        resolvedAt: String(d.resolvedAt ?? ''),
        note: String(d.note ?? ''),
      });
    }
  }
  let seq = Number(base.debtSeq) || 0;
  for (const d of debts) {
    const n = Number(d.id);
    if (!n) { seq += 1; d.id = String(seq); } else if (n > seq) seq = n;
  }
  base.debts = debts;
  base.debtSeq = seq;

  if (!base.mistakeStats || typeof base.mistakeStats !== 'object') base.mistakeStats = { total: 0, byLayer: {} };
  base.mistakeStats.total = Number(base.mistakeStats.total) || 0;
  if (!base.mistakeStats.byLayer || typeof base.mistakeStats.byLayer !== 'object') base.mistakeStats.byLayer = {};

  // v0.10 寮€璇剧姸鎬佹満銆俻hase 鍙鍥涗釜鍚堟硶鍊硷紝'' 琛ㄧず"鏃х姸鎬併€佹寜杩涘害鎺ㄥ"锛堣€佽涓嶈兘琚崌绾ф墦鍥烇級
  base.phase = PHASES.includes(String(base.phase || '')) ? String(base.phase) : '';
  base.materialMode = base.materialMode === 'textbook' || base.materialMode === 'outline' ? base.materialMode : '';
  base.requirements = String(base.requirements || '');
  base.receipt = String(base.receipt || '');
  base.startedAt = String(base.startedAt || '');
  const sy = base.syllabus;
  if (sy && typeof sy === 'object') {
    base.syllabus = {
      mode: sy.mode === 'chapter' || sy.mode === 'L' || sy.mode === 'custom' ? sy.mode : '',
      path: String(sy.path || ''),
      microCount: Number(sy.microCount) || 0,
      lineCount: Number(sy.lineCount) || 0,
      confirmedAt: String(sy.confirmedAt || ''),
      forced: sy.forced === true,
    };
  } else base.syllabus = null;
  return base;
}

/** 浠庛€岀5绔?鍒嗘敮缁撴瀯銆嶉噷鍙栧嚭绔犲彿 5锛涘彇涓嶅埌杩斿洖绌轰覆 */
function chapterNo(label) {
  const m = String(label || '').match(/绗琝s*(\d+)\s*绔?);
  return m ? m[1] : '';
}

/**
 * 绔犳湯鎬诲涔犳枃浠舵槸鍚﹀瓨鍦ㄣ€? * 杩斿洖 true=鏈夈€乫alse=娌℃湁銆乶ull=娌℃湁璧勬枡钀界洏鐩綍锛堟棤娉曟牎楠岋紝涓嶆嫤锛夈€? */
function hasChapterReview(st, chapter) {
  if (!st || !st.dataDir) return null;
  const no = chapterNo(chapter) || chapterNo(st.chapter);
  let names = [];
  try { names = fs.readdirSync(st.dataDir); } catch { return false; }
  return names.some((n) => {
    const low = n.toLowerCase();
    if (!low.endsWith('.md')) return false;
    if (!n.includes('鎬诲涔?)) return false;
    if (no) return n.includes(`绗?{no}绔燻);
    return n.includes(String(chapter).slice(0, 8));
  });
}

/** 閲嶅缓璧勬枡鐩綍鐨勩€岃绋嬬储寮?md銆嶏紙鎸夌N绔犲垎缁勶級锛岃繑鍥炴枃浠惰矾寰勶紱娌℃湁鐩綍杩斿洖绌轰覆 */
function rebuildIndex(st) {
  if (!st || !st.dataDir) return '';
  const dir = st.dataDir;
  let names = [];
  try { names = fs.readdirSync(dir); } catch { return ''; }
  const exts = new Set(['.md', '.docx', '.pdf']);
  const files = names.filter((n) => exts.has(path.extname(n).toLowerCase()) && n !== '璇剧▼绱㈠紩.md');
  if (!files.length) return '';
  const typeOf = (n) => {
    if (n.includes('鎬诲涔?)) return '绔犳€诲涔?;
    if (n.includes('澶嶄範璧勬枡')) return '灏忚妭澶嶄範';
    if (n.includes('璁蹭箟')) return '璁蹭箟';
    if (n.includes('閿欓鏈?)) return '閿欓鏈?;
    if (n.includes('璇曞嵎') || n.includes('鍗?)) return '璇曞嵎';
    return '鍏跺畠';
  };
  const groups = new Map();
  for (const n of files) {
    const m = n.match(/绗琝s*(\d+)\s*绔?);
    const key = m ? `绗?{m[1]}绔燻 : '鏈垎绔?;
    if (!groups.has(key)) groups.set(key, []);
    let mt = '';
    try { mt = fs.statSync(path.join(dir, n)).mtime.toISOString().slice(0, 10); } catch { /* 蹇界暐 */ }
    groups.get(key).push({ n, mt, type: typeOf(n) });
  }
  const order = [...groups.keys()].sort((a, b) => {
    const na = Number((a.match(/\d+/) || [])[0] || 999);
    const nb = Number((b.match(/\d+/) || [])[0] || 999);
    return na - nb;
  });
  const lines = [
    '# 璇剧▼绱㈠紩',
    '',
    `> 鐢?dsh-teaching-mode 鑷姩鐢熸垚锛?{new Date().toISOString().slice(0, 16).replace('T', ' ')}锛夈€傛寜銆岀N绔犮€嶅垎缁勶紱鏂板鏂囦欢鍚庝細鑷姩閲嶅缓銆俙,
    '',
  ];
  for (const k of order) {
    const list = groups.get(k).sort((a, b) => a.n.localeCompare(b.n, 'zh'));
    lines.push(`## ${k}锛?{list.length} 涓級`, '', '| 鏂囦欢 | 绫诲瀷 | 鏇存柊鏃ユ湡 |', '|---|---|---|');
    for (const f of list) lines.push(`| ${f.n} | ${f.type} | ${f.mt} |`);
    lines.push('');
  }
  const file = path.join(dir, '璇剧▼绱㈠紩.md');
  try { fs.writeFileSync(file, lines.join('\n'), 'utf8'); return file; } catch { return ''; }
}

// 鈹€鈹€ 娆犺处 / 閿欓锛坴0.8.0 澶嶄範闂幆锛?鈹€鈹€

const DEBT_STATUS_TEXT = { open: '鏈攢', resolved: '宸查攢', dropped: '浣滃簾' };
const MISTAKE_LAYERS = ['姒傚康', '鎺ㄧ悊', '璁版硶', '璁＄畻', '绮楀績'];

/** 鏈攢娆犺处 */
function openDebts(st) {
  return (Array.isArray(st.debts) ? st.debts : []).filter((d) => d && d.status === 'open');
}

/** 鏂板涓€鏉℃瑺璐︼紝杩斿洖鏉＄洰 */
function pushDebt(st, text) {
  if (!Array.isArray(st.debts)) st.debts = [];
  st.debtSeq = (Number(st.debtSeq) || 0) + 1;
  const item = { id: String(st.debtSeq), text, status: 'open', addedAt: new Date().toISOString(), resolvedAt: '', note: '' };
  st.debts.push(item);
  return item;
}

/** 鎸夌紪鍙锋垨鍏抽敭璇嶆壘娆犺处锛堝厛缂栧彿锛屽啀鏈攢鏉＄洰閲屾寜鍐呭鍖归厤锛?*/
function findDebt(st, key) {
  const k = String(key || '').trim();
  if (!k) return null;
  const all = Array.isArray(st.debts) ? st.debts : [];
  const byId = all.find((d) => d && String(d.id) === k);
  if (byId) return byId;
  return openDebts(st).find((d) => d.text.includes(k)) || null;
}

/** 閿€璐?/ 浣滃簾锛涘凡閿€鐨勫彧鐣欐渶杩?N 鏉★紝闃叉鐘舵€佹枃浠舵棤闄愰暱 */
function closeDebt(st, item, status, note) {
  item.status = status;
  item.resolvedAt = new Date().toISOString();
  if (note) item.note = note;
  const closed = st.debts.filter((d) => d && d.status !== 'open');
  if (closed.length > LIMITS.debtsResolved) {
    const keep = new Set(closed.slice(-LIMITS.debtsResolved).map((d) => d.id));
    st.debts = st.debts.filter((d) => d.status === 'open' || keep.has(d.id));
  }
}

/** 璁颁竴鏉￠敊棰橈細state 鍙瓨璁℃暟涓庢憳瑕?*/
function addMistake(st, m) {
  if (!Array.isArray(st.recentMistakes)) st.recentMistakes = [];
  if (!st.mistakeStats || typeof st.mistakeStats !== 'object') st.mistakeStats = { total: 0, byLayer: {} };
  const layer = MISTAKE_LAYERS.includes(m.layer) ? m.layer : '鏈垎灞?;
  st.mistakeStats.total = (Number(st.mistakeStats.total) || 0) + 1;
  st.mistakeStats.byLayer[layer] = (Number(st.mistakeStats.byLayer[layer]) || 0) + 1;
  const item = {
    topic: String(m.topic || '').slice(0, 40),
    layer,
    question: String(m.question || '').replace(/\s+/g, ' ').slice(0, 60),
    at: new Date().toISOString(),
  };
  st.recentMistakes.unshift(item);
  if (st.recentMistakes.length > 10) st.recentMistakes = st.recentMistakes.slice(0, 10);
  return item;
}

/** 閿欓鏄庣粏杩藉姞鍒?<璧勬枡钀界洏鐩綍>/閿欓鏈?md锛岃繑鍥炴枃浠惰矾寰勶紙鍐欎笉浜嗗氨杩斿洖绌猴級 */
function writeMistakeNote(st, m) {
  if (!st.dataDir) return '';
  const file = path.join(st.dataDir, '閿欓鏈?md');
  const head = '# 閿欓鏈琝n\n> 鐢?dsh-teaching-mode 鑷姩杩藉姞銆傞敊灞?= 姒傚康 / 鎺ㄧ悊 / 璁版硶 / 璁＄畻 / 绮楀績 鈥斺€?閿欏湪鍝竴灞傦紝姣旈敊鍑犻亾鏇撮噸瑕併€俓n\n| 鏃堕棿 | 鐭ヨ瘑鐐?| 棰樼洰 | 鎴戠殑绛旀 | 姝ｇ‘绛旀 | 閿欏洜 | 閿欏眰 |\n|---|---|---|---|---|---|---|\n';
  const esc = (s) => String(s ?? '').replace(/\|/g, '锝?).replace(/\r?\n/g, ' ').slice(0, 120);
  try {
    fs.mkdirSync(st.dataDir, { recursive: true });
    if (!fs.existsSync(file)) fs.writeFileSync(file, head, 'utf8');
    else {
      // v0.10锛氭ā鍨嬫墜宸?write 瑕嗙洊鏁翠唤閿欓鏈悗锛岃〃澶翠細涓⑩€斺€斾笅娆¤拷鍔犳椂琛ュ洖鏉ュ苟鐣欑棔
      const cur = fs.readFileSync(file, 'utf8');
      if (!cur.includes('| 鏃堕棿 |')) {
        fs.appendFileSync(file, '\n' + head + '\n> 鈿?妫€娴嬪埌琛ㄥご缂哄け锛屽凡鑷姩琛ュ洖锛堟枃浠跺彲鑳借鏁翠唤瑕嗙洊杩囷紝璇峰彧鐢?teaching_mistake 杩藉姞锛夈€俓n', 'utf8');
      }
    }
    const at = new Date().toISOString().slice(0, 16).replace('T', ' ');
    fs.appendFileSync(file, `| ${at} | ${esc(m.topic)} | ${esc(m.question)} | ${esc(m.myAnswer)} | ${esc(m.correct)} | ${esc(m.cause)} | ${esc(m.layer)} |\n`, 'utf8');
    return file;
  } catch {
    return '';
  }
}

function loadStore(statePath) {
  let raw = null;
  try { raw = JSON.parse(fs.readFileSync(statePath, 'utf8')); } catch { raw = null; }
  const store = { version: 1, sessions: {}, migrated: false };
  if (raw && typeof raw === 'object') {
    store.version = 1;
    const sessions = raw.sessions && typeof raw.sessions === 'object' ? raw.sessions : {};
    for (const [id, st] of Object.entries(sessions)) {
      const norm = normalizeState(st);
      store.sessions[id] = norm;
      // v0.8.0锛氭棫缁撴瀯锛堟瑺璐︽槸瀛楃涓诧級浼氬湪 normalizeState 閲屽崌绾э紱鍙戠幇缁撴瀯鍙樹簡灏辨爣璁帮紝apply 鏃惰惤鐩樹竴娆?      try { if (JSON.stringify(st) !== JSON.stringify(norm)) store.migrated = true; } catch { store.migrated = true; }
    }
  }
  return store;
}

function writeAtomic(file, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.tmp-' + process.pid;
  fs.writeFileSync(tmp, text, 'utf8');
  fs.renameSync(tmp, file);
}

export function apply(ctx, config = {}) {
  const cfg = config && typeof config === 'object' ? config : {};
  const statePath = String(cfg.statePath || '').trim() || defaultStatePath();
  const defaultOn = cfg.defaultOn === true;
  const logFile = path.join(path.dirname(statePath), 'dsh-teaching-mode.log');
  const diag = (msg) => {
    try {
      fs.mkdirSync(path.dirname(logFile), { recursive: true });
      fs.appendFileSync(logFile, `${new Date().toISOString()} v${VERSION} pid=${process.pid} ${msg}\n`, 'utf8');
    } catch { /* 璇婃柇鏃ュ織澶辫触涓嶅奖鍝嶅姛鑳?*/ }
    try { ctx.logger?.info?.(`[teaching-mode] ${msg}`); } catch { /* 蹇界暐 */ }
  };

  const store = loadStore(statePath);
  const stateOf = (id) => (id ? store.sessions[id] : undefined);
  // 绱㈠紩閲嶅缓鍘婚噸锛?026-10-22锛夛細浠ュ墠姣忔钀界洏閮芥妸**鎵€鏈?*浼氳瘽鐨勮祫鏂欑洰褰曞叏閲忔壂涓€閬嶏紝
  // 鐩綍閲屾枃浠朵竴澶氾紙璁蹭箟銆侀敊棰樻湰銆佺湡棰橈級锛屾瘡娆″伐鍏疯皟鐢ㄩ兘鍦?statSync 鎵洏 鈫?鐢ㄦ埛鎰熻銆屾暣鐞嗘參銆佸弽搴旀參銆嶃€?  // 鐜板湪鎸夈€屾枃浠舵竻鍗曠鍚嶃€嶅垽鏂細娓呭崟娌″彉灏变笉閲嶅缓锛堝彧澶氫竴娆?readdirSync锛屽緢渚垮疁锛夛紱
  // 鏂板/鍒犻櫎璁蹭箟鍚庣鍚嶅繀鍙橈紝绱㈠紩鐓ф牱绔嬪嵆鏇存柊锛屼笉浼氭紡銆?  const lastIndexSig = new Map();
  // 鈹€鈹€ 鍑洪闂ㄧ鎵€闇€鐨勮瑙ｈ褰曪紙v0.10锛氭寜瀛︾敓娑堟伅杞疮璁★紝璺?assistant 娑堟伅锛夆攢鈹€
  // 鏃х増鍙銆屽寘鍚?tool call 閭ｄ竴姝ョ殑鏂囨湰銆嶏細妯″瀷鎶婃鏂囧彂涓€鏉°€侀鐩崱鐗囧彂涓嬩竴鏉℃椂璇诲埌 0 瀛楋紝
  // 鐪熸満涓婅繛鎷?8 娆★紙鏃ュ織 chars=0锛夈€傜幇鍦ㄦ鏂囦竴寰嬪線 lessonBuf 閲岀疮鍔狅紝瀛︾敓鍙戞柊娑堟伅鎵嶆竻绌恒€?  const LESSON_MIN_CHARS = 150;
  // 璁叉巿缁撴瀯妫€鏌ワ紙2026-11-03 v0.9.4 鍔狅級銆?  // 鐪熸満鏁欒锛歅ython 绗?绔犵浜岃妭璁插埌寰偣 4 鏃讹紝妯″瀷鎶娿€岀瓟瀵逛簡鈥︺€嶇殑鎵规敼鍐欏畬灏辩洿鎺ュ嚭涓嬩竴棰橈紝
  // 姝ｆ枃鏃╁凡瓒呰繃 150 瀛楋紝鍏夌湅瀛楁暟鏍规湰鎸′笉浣忋€傛墍浠ラ櫎瀛楁暟澶栬繕瑕佹眰姝ｆ枃閲屽悓鏃跺嚭鐜?  // 銆屾槸浠€涔堢被銆嶄笌銆屼负浠€涔堢被銆嶇殑琛ㄨ堪鈥斺€旀壒鏀规钀介€氬父鍙湁"鍥犱负閿欏湪鍝?锛屾病鏈夊畾涔変笌鎺ㄥ銆?  // LESSON_WHAT / LESSON_WHY 瀹氫箟鍦ㄦā鍧楃骇锛坙ectureSignal 鏄ā鍧楃骇鍑芥暟锛屽紩鐢ㄤ笉鍒拌繖閲岀殑闂寘鍙橀噺锛?  const lessonBuf = new Map();   // sessionId -> { seq, text } 鏈瀛︾敓娑堟伅涔嬪悗鐨勫叏閮ㄦ鏂?  // 鎬濊€冩祦涔熻涓€浠斤紙2026-12-08 璁＄畻鏈虹綉缁滆浜嬫晠锛夛細妯″瀷甯告妸鏁存璁茶В鍐欒繘 reasoning銆佹鏂囩暀绌猴紝
  // 闂ㄧ鍒ゃ€屾鏂?0 瀛椼€嶆嫆缁濆悗瀹冨彧浼氶噸鍙戝崱鐗囷紝瀛︾敓涓€寮犻兘鏀朵笉鍒般€傛嫆缁濇椂鎶婃€濊€冨師鏂囧洖浼狅紝
  // 璁╁畠鐩存帴澶嶅埗杩涙鏂団€斺€旇繖鏄粰瀹冧竴鏉¤兘璧伴€氱殑璺紝涓嶆斁琛屻€佷笉鏀瑰垽瀹氥€?  const thinkBuf = new Map();    // sessionId -> { seq, text } 鏈瀛︾敓娑堟伅涔嬪悗鐨勬€濊€冨師鏂?  // 鏈潯 assistant 娑堟伅鑷繁鐨勬鏂囷紙2026-12-08锛氱敤鎴疯姹傛鏂囦笌鍗＄墖蹇呴』鍚屼竴鏉★紝鍒嗕袱鏉″彂绠楁病璁诧級
  const turnText = new Map();    // sessionId -> 鏈€杩戜竴鏉?assistant 娑堟伅鐨勬枃鏈?  const turnNo = new Map();      // sessionId -> 鏈潯娑堟伅缂栧彿锛坒rame.start 鏃?+1锛夛紝鐢ㄤ簬绛旈鍚庡垽瀹氭槸鍚︽崲浜嗘柊娑堟伅
  const turnCards = new Map();   // sessionId -> 鏈潯娑堟伅閲岃皟浜嗗嚑娆″崱鐗?  // 涓婁竴鏉?assistant 娑堟伅鐨勬鏂囦笌銆屾湁娌℃湁璋冨崱鐗囥€嶏細鐢ㄦ潵鎶撱€屽彧鍐欐鏂囥€佷笉璋冨崱鐗囥€?  // 锛?026-12-08 璁＄畻鏈虹綉缁滆锛氳鎷掑悗妯″瀷鏀规垚鍙啓 696 瀛楁鏂囥€佷笉鍐嶈皟鍗★紝瀛︾敓鐓ф牱鎷夸笉鍒伴锛夈€?  const prevTurn = new Map();    // sessionId -> { text, hadCard }
  const lessonSeq = new Map();   // sessionId -> 搴忓彿锛屽鐢熸瘡鍙戜竴鏉℃秷鎭?+1
  const attemptTurn = new Map(); // attemptId -> { sid } 娴佸紡鐗囨鐨勫綊灞?  const gatePassed = new Map();  // sessionId -> seq   璇ヨ娆″凡鏀捐杩囧嚭棰?  // 瀛︾敓绛斿畬涓€閬撳崱鐗囬鍚庤涓€绗旓細{ seq, len } = 绛旈鏃舵鏂囨墍鍦ㄧ殑璁叉涓庨暱搴︺€?  // 鐪熸満浜嬫晠锛?026-11-12 姹囩紪璇撅級锛氬鐢熺敤鍗＄墖浣滅瓟锛岀瓟妗堣蛋 tool/result 鍥炴潵锛屼笉浜х敓 inbox 娑堟伅锛?  // clearLesson 涓嶈Е鍙戯紝lessonBuf 閲岃繕鐣欑潃涓婁竴杞鏂団€斺€旀ā鍨嬩笉鍐欐柊璁茶В鐩存帴鍑轰笅涓€棰橈紝闂ㄧ鐓ф牱鏀捐銆?  const answeredAt = new Map();
  const ANSWERED_MIN_CHARS = 120; // 绛旈鍚庤嚦灏戣鏂板杩欎箞澶氳瑙ｏ紝鎵嶅厑璁稿嚭涓嬩竴棰?  // 鍚屼竴璁叉杩炵画琚€屾鏂囦笉瓒炽€嶆嫆缁濈殑娆℃暟锛?026-12-04 UML 浜嬫晠锛氳繛缁?12 娆?chars=0锛?  // 妯″瀷鍙細閲嶅彂鍗＄墖銆佸鐢熶竴寮犻兘鏀朵笉鍒帮級銆傝繛鎷?3 娆″氨鏀捐涓€娆★紝閬垮厤姝诲惊鐜€?  const denyStreak = new Map(); // sessionId -> { seq, count }
  const bufOf = (sid) => {
    let b = lessonBuf.get(sid);
    if (!b) { b = { seq: lessonSeq.get(sid) || 0, text: '' }; lessonBuf.set(sid, b); }
    return b;
  };
  const thinkOf = (sid) => {
    let b = thinkBuf.get(sid);
    if (!b) { b = { seq: lessonSeq.get(sid) || 0, text: '' }; thinkBuf.set(sid, b); }
    return b;
  };
  /** 瀛︾敓鍙戞柊娑堟伅锛氫笂涓€杞殑璁茶В浣滃簾锛屽嚭棰橀棬绂侀噸鏂拌鏁帮紙2026-11-11 v0.10锛?*/
  const clearLesson = (sid) => {
    if (!sid) return;
    const seq = (lessonSeq.get(sid) || 0) + 1;
    lessonSeq.set(sid, seq);
    lessonBuf.set(sid, { seq, text: '' });
    thinkBuf.set(sid, { seq, text: '' });
    turnText.delete(sid);
    gatePassed.delete(sid);
    answeredAt.delete(sid);
    denyStreak.delete(sid);
  };
  /** 鎷掔粷鏃舵妸鎬濊€冮噷鐨勫師鏂囪繕缁欐ā鍨嬶細瀹冨父鎶婅瑙ｅ啓鍦ㄦ€濊€冮噷锛屾鏂囩┖鐫€灏卞嚭棰?*/
  const thinkHint = (sid, max) => {
    const th = thinkOf(sid);
    const t = String(th.text || '').trim();
    if (!t) return '';
    const cut = t.length > max ? t.slice(0, max) + '鈥? : t;
    return '\n\n銆愪綘鍒氭墠鍐欏湪鎬濊€冮噷銆佺敤鎴风湅涓嶅埌鐨勫師鏂囷紙' + Math.min(t.length, max) + ' 瀛楋級銆慭n'
      + '銆? + cut + '銆峔n'
      + '鎶婁笂闈㈣繖娈靛師鏍峰鍒惰繘姝ｆ枃锛堜繚鐣欏潗鏍囪涓?### 娈碉級锛屽啀鍦ㄥ悓涓€鏉″洖澶嶇殑鏈熬璋冪敤鍗＄墖锛?
      + '涓嶈閲嶅啓銆佷笉瑕佸彧鍙戝崱鐗囥€佷笉瑕佹妸杩欐鏀惧洖鎬濊€冮噷銆?;
  };
  // 鈹€鈹€ 绾枃鏈嚭棰樼殑浜嬪悗绾犲亸锛?026-11-04 v0.9.6锛夆攢鈹€
  // 鐪熸満鏁欒锛氳嫳璇鐨勫崟鍏冨嵎銆丄BCD 閫夋嫨棰樸€侀粯鍐欓兘鏄ā鍨嬬洿鎺ュ啓鍦ㄥ洖澶嶆鏂囬噷鐨勶紝
  // 涓嶇粡杩囦换浣曞伐鍏疯皟鐢紝examGate锛堝彧鎷?ask_user_question锛夋案杩滆Е鍙戜笉鍒帮紱
  // 瀹夸富涔熸病鏈夈€屽彂閫佸墠鎷︽埅鍥炲銆嶇殑閽╁瓙锛屾墍浠ュ彧鑳戒簨鍚庡垽瀹?+ 涓嬩竴杞己鍒惰ˉ璁层€?  const QUIZ_OPTION_RE = /(?:^|[\s锛?])[A-D锛?锛[.銆侊紟)锛塢/g;
  const QUIZ_ITEM_RE = /(?:^|\n)[ \t]*\d{1,2}[.銆侊紟)锛塢[ \t]*\S/g;
  const QUIZ_MIN_CHARS = 220;   // 澶煭涓嶅垽锛岄槻璇潃闂茶亰
  /** 鏈疆姝ｆ枃鍍忎笉鍍忋€屽彧鍑洪娌¤銆嶏紱杩斿洖 null 琛ㄧず姝ｅ父 */
  const looksLikeQuizDump = (text) => {
    const t = String(text || '');
    if (t.length < QUIZ_MIN_CHARS) return null;
    if (LESSON_WHAT.test(t) && LESSON_WHY.test(t)) return null; // 鏈夊畾涔?鎺ㄥ锛岀畻璁蹭簡
    const options = (t.match(QUIZ_OPTION_RE) || []).length;
    const items = (t.match(QUIZ_ITEM_RE) || []).length;
    if (options >= 4 || items >= 3) return { options, items };
    return null;
  };
  /** 涓€杞祦缁撴潫鍚庡垽瀹氾細鍛戒腑灏辫璐︼紝绛変笅涓€杞ˉ璁?*/
  const judgeTurn = (owner) => {
    if (!owner || !owner.sid) return;
    const st = stateOf(owner.sid);
    if (!st || st.on !== true || !st.subject) return;
    const buf = bufOf(owner.sid);
    const seq = buf.seq;
    const hit = looksLikeQuizDump(buf.text);
    if (!hit) return;
    if (st.quizDump && st.quizDump.seq === seq) return; // 鍚屼竴娆¤瑙ｉ噷鍙涓€娆?    st.quizDump = { seq, at: Date.now(), options: hit.options, items: hit.items };
    try { persist(); } catch { /* 钀界洏澶辫触涔熻鍦ㄦ湰杩涚▼鍐呯敓鏁?*/ }
    diag('quiz-dump seq=' + seq + ' opt=' + hit.options + ' items=' + hit.items);
  };
  const watchStream = (payload) => {
    try {
      const frame = payload?.frame;
      const sid = payload?.agent?.id;
      if (!frame || !sid) return;
      if (frame.type === 'start') {
        attemptTurn.set(frame.attemptId, { sid });
        prevTurn.set(sid, { text: turnText.get(sid) || '', at: turnNo.get(sid) || 0, hadCard: (turnCards.get(sid) || 0) > 0 });
        turnText.set(sid, ''); // 鏂扮殑涓€鏉?assistant 娑堟伅锛氭湰鏉℃鏂囦粠闆惰
        turnCards.set(sid, 0);
        turnNo.set(sid, (turnNo.get(sid) || 0) + 1);
        return;
      }
      if (frame.type === 'end') {
        const owner = attemptTurn.get(frame.attemptId);
        attemptTurn.delete(frame.attemptId);
        try { judgeTurn(owner); } catch { /* 鍒ゅ畾澶辫触涓嶅奖鍝嶄富娴佺▼ */ }
        return;
      }
      if (frame.type !== 'chunk') return;
      const chunk = frame.chunk;
      if (!chunk) return;
      const a = attemptTurn.get(frame.attemptId);
      if (!a) return;
      const cur = bufOf(a.sid);
      const th = thinkOf(a.sid);
      // 姝ｈ矾锛氭祦寮忓閲?      if (chunk.type === 'text-delta' && chunk.text) {
        if (cur.text.length < 60000) cur.text += chunk.text; // 闃插尽锛氬崟璁叉姝ｆ枃涓嶈鍐呭瓨鏃犻檺娑?        turnText.set(a.sid, ((turnText.get(a.sid) || '') + chunk.text).slice(0, 60000));
        return;
      }
      if (chunk.type === 'reasoning-delta' && chunk.text) {
        if (th.text.length < 60000) th.text += chunk.text;
        return;
      }
      // 鍏滃簳锛氫竾涓€ provider 鎴栬浆鎺ュ眰涓嶈蛋娴佸紡澧為噺锛屽彧鍦?block-end 缁欐暣鍧楁枃鏈紝
      // 杩欓噷鍙栥€屾洿闀跨殑閭ｄ釜銆嶏紝閬垮厤鎶娿€屾病鏀跺埌 delta銆嶈鍒ゆ垚銆屾病璁层€嶈€屾嫤姝绘墍鏈夊嚭棰樸€?      if (chunk.type === 'block-end') {
        const b = chunk.block;
        if (b && b.type === 'text' && typeof b.text === 'string') {
          const curTurn = turnText.get(a.sid) || '';
          if (b.text.length > curTurn.length) turnText.set(a.sid, b.text);
          if (b.text.length > cur.text.length) cur.text = b.text;
        }
        if (b && b.type === 'reasoning' && typeof b.text === 'string' && b.text.length > th.text.length) th.text = b.text;
      }
    } catch { /* 鐩戝惉寮傚父缁濅笉褰卞搷涓绘祦绋?*/ }
  };
  /** 鍑洪闂ㄧ锛氭暀甯堟ā寮忓紑鍚椂锛屾湰杞病鏈夎冻澶熻瑙ｅ氨涓嶈鍑洪鍗＄墖 */
  const examGate = (exec) => {
    try {
      if (!exec || exec.name !== 'ask_user_question') return undefined;
      const sid = exec.agent?.id;
      if (!sid) return undefined;
      turnCards.set(sid, (turnCards.get(sid) || 0) + 1);
      const st = store.sessions[sid];
      if (!st || !st.on) return undefined;
      const args = exec.args || exec.arguments || exec.input || {};
      // 1) 纭鍨嬪崱鐗囷紙瑕佷笉瑕佺户缁?/ 閫夌洰褰曟牸寮?/ 淇℃伅瀵逛笉瀵癸級锛氫笉瑕佹眰鍏堣瑙ｏ紝涔熶笉鏌ラ骞?      //    鍏堜簬棰樺共妫€鏌ワ紝閬垮厤銆屾彃浠跺紑鍙?/ 绠＄悊瀵硅瘽銆嶉噷鐨勬櫘閫氶棶璇㈠崱琚綋鎴愭暀瀛﹂璇激锛?026-11-12 瀹炴祴锛夈€?      if (isConfirmCard(args)) {
        // teaching 闃舵纭鍗′篃瑕佹湁姝ｆ枃鍨簳锛屽惁鍒欏畠灏辨槸缁曡繃璁茶В闂ㄧ鐨勯€冪敓闂紙2026-12-08 鐪熸満锛氭ā鍨嬭鎷掑悗鏀瑰彂纭鍗★級銆?        const bodyNow = (turnText.get(sid) || '') + ((prevTurn.get(sid) || {}).text || '');
        if (phaseOf(st) !== 'teaching' || bodyNow.length >= 120) {
          diag('gate-pass-confirm ' + shortId(sid));
          return undefined;
        }
      }
      // 2) 闃舵闂搁棬锛氬璇?/ 寰呯‘璁ゅぇ绾?/ 寰呭紑璇鹃樁娈碉紝涓嶈鍑烘暀瀛﹀唴瀹归锛涢棶璇㈠崱鐗囨斁琛?      const phaseBad = phaseGateReason(st, args);
      if (phaseBad) { diag('gate-deny-phase ' + shortId(sid)); return phaseBad; }
      // 3) 鏃犺棰橈紳寮€璇惧墠闂锛氫笉鏌ラ骞层€佷笉鏌ヨ瑙ｏ紙2026-11-12 寮€鍙戝璇濊 auto-on 璇激锛?      if (!st.subject) return undefined;
      // 4) 棰樺共妫€鏌ワ細浠ｇ爜蹇呴』鍦ㄦ鏂囷紝棰樺共鍙啓涓枃锛岄€夐」涓嶈鏆楃ず
      const cardBad = checkCardPayload(args);
      if (cardBad) {
        diag('gate-deny-card ' + shortId(sid) + ' ' + cardBad);
        return '銆愭暀甯堟ā寮忛棬绂伮峰嚭棰樿鎷掔粷銆? + cardBad + '銆俓n'
          + '姝ｇ‘鍋氭硶锛氭妸杩欐浠ｇ爜鏀捐繘姝ｆ枃鐨勪唬鐮佹锛堜笁涓弽寮曞彿锛夛紝棰樺共鍙敤涓枃璇淬€屼笂闈㈢殑浠ｇ爜鈥︹€︺€嶏紝鐒跺悗閲嶈瘯銆?;
      }
      // 5) 璁茶В淇″彿锛氭湰鏉℃秷鎭紭鍏堬紱鏈潯娌℃湁姝ｆ枃鏃跺彇涓婁竴鏉?assistant 娑堟伅鐨勬鏂?      //    锛堣瑙ｄ竴鏉°€佸崱鐗囦竴鏉℃槸甯歌涓斿悎娉曠殑褰㈡€侊紝2026-12-08 鐪熸満鍙嶅鍑虹幇锛夈€?      const buf = bufOf(sid);
      const cur = turnText.get(sid) || '';
      // 鍙湁銆屼笂涓€鏉℃槸绾瑙ｃ€佹病鏈夎皟鍗＄墖銆嶆椂鎵嶅洖閫€鍙栧畠鐨勬鏂囷紱杩炵画琚嫆鐨勯噸澶嶅皾璇曚笉绠楄瑙ｃ€?      const pv0 = prevTurn.get(sid);
      const prevLecture = pv0 && !pv0.hadCard ? (pv0.text || '') : '';
      const body = cur.length ? cur : prevLecture;
      // 6) 涓婁竴棰樺垰绛斿畬锛氭湰鏉℃秷鎭繀椤诲啓鍑烘柊鐨勮瑙ｆ墠鍏佽鍑轰笅涓€棰橈紙鍚﹀垯灏辨槸銆屽彧鍙戦涓嶅彂姝ｆ枃銆嶏級
      const ans = answeredAt.get(sid);
      const sameTurnAsAnswer = !!(ans && ans.seq === buf.seq && (turnNo.get(sid) || 0) === ans.at);
      const pv = prevTurn.get(sid);
      // 绛旈鍚庢柊鍐欑殑璁茶В鍙兘钀藉湪涓婁竴鏉℃秷鎭噷锛堣瑙ｄ竴鏉°€佸崱鐗囦竴鏉★級锛屽彧瑕佸畠鏅氫簬绛旈杞氨璁ゃ€?      const afterAnswer = !!(ans && ans.seq === buf.seq && pv && !pv.hadCard && pv.at > ans.at);
      const added = sameTurnAsAnswer ? 0 : (cur.length || (afterAnswer ? (pv.text || '').length : 0));
      if (ans && ans.seq === buf.seq && added < ANSWERED_MIN_CHARS) {
        diag('gate-deny-answered ' + shortId(sid) + ' added=' + added);
        return '銆愭暀甯堟ā寮忛棬绂伮峰嚭棰樿鎷掔粷銆戜笂涓€棰樺鐢熷凡缁忎綔绛旓紝浣嗕綘鍦ㄨ繖涔嬪悗鍙啓浜?' + added + ' 瀛楋紝娌℃湁鍐嶈瑙ｅ氨鍑轰簡涓嬩竴棰樸€?
          + '鎵规敼锛堛€岀瓟瀵逛簡 / 浣犻敊鍦ㄢ€︺€嶏級涓嶇畻璁茶В锛涜繘鍏ヤ笅涓€涓井鐐瑰繀椤婚噸鏂拌捣涓€娈靛畬鏁磋瑙ｏ紝'
          + '鍗充娇鏄湪鍚屼竴涓煡璇嗙偣閲岃拷鍔犵 2銆? 閬撻锛屼篃瑕佸厛鎶婅繖娆＄殑鑰冪偣璁叉竻妤氥€俓n'
          + '姝ｇ‘鍋氭硶锛氬厛鎸夋ā鏉垮啓銆?## 鏄粈涔?/ ### 涓轰粈涔?/ ### 渚嬪瓙銆嶈瀹岃繖涓井鐐癸紝鍐嶉噸璇曞嚭棰樸€俓n'
          + '銆愬仠姝㈤噸璇曘€戜笅涓€杞彧鍐欒瑙ｆ鏂囷紝涓嶈璋冪敤鍗＄墖鈥斺€旇繛缁噸璇曞彧浼氳瀛︾敓骞茬瓑锛屽厛鎶婅瑙ｈˉ涓娿€?
          + thinkHint(sid, 200);
      }
      const sig = lectureSignal(body);
      if (sig.ok) {
        diag('gate-pass ' + shortId(sid) + ' chars=' + body.length + ' hit=' + sig.hit);
        return undefined;
      }
      const ds = denyStreak.get(sid);
      const streak = ds && ds.seq === buf.seq ? ds.count + 1 : 1;
      denyStreak.set(sid, { seq: buf.seq, count: streak });
      // 2026-12-04 鐪熸満锛?b1fa9c5锛夛細鍘熴€岃繛鎷?3 娆℃斁琛屻€嶅厹搴曡绌烘鏂囩 3 娆＄洿鎺ュ嚭棰橈紝宸叉挙閿€锛?      // 杩炵画鎷掔粷鍙崌绾ф枃妗堬紝姘镐笉鏀捐銆?      diag('gate-deny ' + shortId(sid) + ' chars=' + cur.length + ' streak=' + streak + ' hit=' + sig.hit + ' h=' + sig.headings + ' code=' + (sig.hasCode ? 1 : 0));
      const skeleton = streak >= 2
        ? '\n\n銆愮 ' + streak + ' 娆¤鎷掞細鐓т笅闈㈠叚娈甸鏋跺～绌猴紝鍒啀璇曠┖姝ｆ枃銆慭n'
          + '鈻嶇X绔?路 绗琘鑺?路 寰偣N/M 路 鈽呪槄鈽匼n'
          + '### 鏄粈涔圽n锛堜竴鍙ヨ瘽瀹氫箟锛岃娓呯鍙凤級\n'
          + '### 涓轰粈涔圽n锛堟垚绔嬬悊鐢憋紝2~3 鍙ワ級\n'
          + '### 渚嬪瓙\n锛堜唬鐮佹锛氫竴缁勬爣鍑嗘暟鎹?+ 涓€缁勮竟鐣岋級\n'
          + '### 鏄撻敊鐐筡n锛?~2 鏉★級\n'
          + '### 鏍囧噯鍥炵瓟\n锛堝緱鍒嗙偣锛屾瘡鏉′竴鍙ワ級\n'
          + '### 妫€楠孿n锛堣繖棰樿€冧粈涔堬級'
        : '';
      return '銆愭暀甯堟ā寮忛棬绂伮峰嚭棰樿鎷掔粷銆戣繖娆″鐢熸彁闂箣鍚庯紝浣犺繕娌℃湁璁茬煡璇嗙偣灏卞嚭浜嗛銆?
        + '锛堟湰鏉℃秷鎭鏂?' + cur.length + ' 瀛楋紱鍒ゅ畾淇″彿锛氬潗鏍囪銆佽嚦灏?2 涓?### 娈垫爣棰樸€佷唬鐮佸潡+120瀛椼€?00瀛椾互涓婃鏂囥€佹槸浠€涔?涓轰粈涔堝悇涓€娈碘€斺€斾竴涓兘娌″懡涓€傦級\n'
        + '杩欎笉鏄彁閱掞紝鏄‖鎬ф嫆缁濄€傝鍦ㄥ悓涓€鏉″洖澶嶉噷鎸夐『搴忚ˉ瀹屽啀閲嶈瘯锛歕n'
        + '0) 濡傛灉浣犲垰鎵嶅凡缁忓湪鎬濊€冿紙reasoning锛夐噷鎶婅瑙ｅ啓濂戒簡锛屽埆鍐嶉噸鏂版兂鈥斺€旀妸閭ｆ鍐呭鍘熸牱澶嶅埗鍒版鏂囷紝鍐嶉噸璇曪紱\n'
        + '1) 寮€澶村啓鍧愭爣琛岋細銆屸枍绗琗绔?路 绗琘鑺?路 寰偣N/M 路 鈽呪槄鈽呫€嶏紱\n'
        + '2) 鐢?### 鍒嗘锛岃嚦灏戝啓銆屾槸浠€涔堛€嶃€屼负浠€涔堟垚绔嬨€嶃€屼緥瀛愩€嶄笁娈碉紱\n'
        + '3) 渚嬪瓙瑕佽繘浠ｇ爜妗嗭紙Python 浠ｇ爜鍧楋級锛岄骞插彧鑰冨垰璁茬殑杩欎釜寰偣銆俓n'
        + '娉ㄦ剰锛氬彧鍐欐壒鏀癸紙銆岀瓟瀵逛簡 / 浣犻敊鍦ㄢ€︺€嶏級涓嶇畻璁茶В锛屾壒鏀瑰畬瑕佽繘鍏ヤ笅涓€涓井鐐瑰繀椤婚噸鏂拌捣涓€娈佃瀹冦€俓n'
        + '鍙啓姝ｆ枃銆佷笉璋冪敤鍗＄墖鍚屾牱绠楁病瀹屾垚鈥斺€旀鏂囦笌鍗＄墖蹇呴』鍦ㄥ悓涓€鏉″洖澶嶉噷锛屾鏂囧湪鍓嶃€佸崱鐗囩揣璺熴€俓n'
        + '銆愬仠姝㈤噸璇曘€戣鎷掑悗涓嶈鍦ㄤ笅涓€杞啀璋冨崱鐗囷細鍏堟妸璁茶В姝ｆ枃鍐欏畬锛屽啓瀹屼簡鍐嶅嚭棰樸€傝繛缁噸璇曞彧浼氳瀛︾敓骞茬瓑銆俓n'
        + '濡傛灉杩欐璋冪敤涓嶆槸鍑洪鑰屾槸璇惧墠闂锛堥棶璇鹃銆佹暀鏉愩€佽€冭瘯鑼冨洿銆佽涓嶈缁х画锛夛紝璇锋敼鐢?鈮? 涓€夐」銆佷笉甯﹀井鐐圭紪鍙风殑闂鍗＄墖銆?
        + thinkHint(sid, 200)
        + skeleton;
    } catch (e) {
      // 闂ㄧ鑷韩鍑洪敊涓嶈兘闈欓粯鏀捐鈥斺€旇嚦灏戠暀涓€鏉℃棩蹇楋紝渚夸簬鎺掓煡锛?026-11-11锛?      diag('gate-error ' + (e && e.message ? e.message : String(e)));
      return undefined;
    }
  };
  const persist = () => {
    try { syncCourses(store); } catch { /* 鍚堝苟澶辫触涔熺収甯歌惤鐩橈紝涓嶈兘鍥犳涓㈡暟鎹?*/ }
    try { writeAtomic(statePath, JSON.stringify({ version: 1, sessions: store.sessions }, null, 2)); } catch (e) {
      diag('persist-failed ' + (e && e.message ? e.message : String(e)));
    }
    // 褰掓。绱㈠紩锛氬厹搴曢噸寤猴紙骞傜瓑銆佸彧鎵祫鏂欑洰褰曢《灞傦級
    try {
      for (const st of Object.values(store.sessions)) {
        if (!st || !st.dataDir) continue;
        let sig = '';
        try {
          sig = fs.readdirSync(st.dataDir).filter((n) => n !== '璇剧▼绱㈠紩.md').sort().join('|');
        } catch { continue; }
        if (!sig) continue;
        if (sig === lastIndexSig.get(st.dataDir)) continue;
        lastIndexSig.set(st.dataDir, sig);
        rebuildIndex(st);
      }
    } catch (e) {
      diag('index-failed ' + (e && e.message ? e.message : String(e)));
    }
  };

  // 鍚姩鑷剤锛氭妸鍘嗗彶涓婃敀涓嬫潵鐨勮剰鏁版嵁淇帀锛堝箓绛夛級
  try {
    let repaired = 0;
    for (const st of Object.values(store.sessions)) {
      let touched = false;
      if (healState(st)) touched = true;
      if (splitChapter(st)) touched = true;
      // 钀界洏鐩綍鎸囧埌涓嶅瓨鍦ㄧ殑鐩綍锛堟帴鍔涙椂鏀逛簡璇鹃鍚嶇殑鍚庨仐鐥囷級鈫?鎸夎棰橀噸绠?/ 鎵惧凡瀛樺湪鐨勫悓鍚嶈锛?026-11-03锛?      if (ensureDataDir(st, st.cwd || '')) touched = true;
      if (touched) { st.updatedAt = new Date().toISOString(); repaired++; }
    }
    if (repaired) { persist(); diag('apply:repaired ' + repaired); }
    const synced = syncCourses(store);
    if (synced) { persist(); diag('apply:courses-synced ' + synced); }
    if (store.migrated) { persist(); diag('apply:state-migrated'); }
  } catch (e) {
    diag('apply:repair-failed ' + (e && e.message ? e.message : String(e)));
  }
  diag('apply:enter state=' + statePath);

  // 鈹€鈹€ 娉ㄥ叆锛氭寜 context 閲岀殑浼氳瘽韬唤鍙栨湰浼氳瘽鐘舵€侊紙涓嶄覆鍙帮級鈹€鈹€
  const pickSessionId = (context) => {
    const cands = [context?.scope?.id, context?.agent?.id, context?.session?.id, context?.sessionId];
    for (const c of cands) if (typeof c === 'string' && c) return c;
    return '';
  };

  try {
    if (ctx.systemPrompt && typeof ctx.systemPrompt.section === 'function') {
      // 鈹€鈹€ 鏂颁細璇濇暀绋嬶紙2026-11-03 v0.9.5锛夆攢鈹€
      // 瀹㈡埛绔崐鍦ㄨ繖鍙版満鍣ㄤ笂鍔犺浇鍗冲崱姝?boot锛堣 04-鏃ュ織/2026-11-03-v0.9.5-鏂版墜寮曞鏉?md锛夛紝
      // 鎵€浠ユ暀绋嬪彧鑳借蛋瀵硅瘽锛氭妸銆屽師璇濊緭鍑鸿繖涓夊彞銆嶄綔涓轰换鍔″杩涙敞鍏ユ渶鏈熬锛屾瘡涓細璇濅竴娆°€?      const welcomed = new Set();
      const welcomeOnce = (id, st) => {
        if (!id || welcomed.has(id)) return '';
        if (st && st.welcomeSeen) return '';
        welcomed.add(id);
        if (st) {
          st.welcomeSeen = true;
          try { persist(); } catch { /* 钀界洏澶辫触灏卞彧鍦ㄦ湰杩涚▼鍐呰浣忥紝涓嶉噸澶嶆墦鎵?*/ }
        }
        return WELCOME_INSTRUCTION;
      };
      const QUIZ_FIX_INSTRUCTION = [
        '',
        '---',
        '銆愭暀甯堟ā寮徛蜂笂涓€杞繚瑙勶紝鏈疆蹇呴』绾犳銆?,
        '浣犱笂涓€杞洿鎺ュ啓浜?{N} 閬撻锛屽嵈娌℃湁鍏堣瀵瑰簲鐨勭煡璇嗙偣銆傞偅鎵归鐩叏閮ㄤ綔搴燂細',
        '瀛︾敓绛斾簡涔熶笉绠楄繘搴︼紝閿欓涓嶈璁拌处锛岃瑙ｈ繘搴︿笉瑕佸線鍓嶆帹銆?,
        '鏈疆蹇呴』鍏堟妸閭ｄ竴涓煡璇嗙偣琛ヨ瀹屸€斺€斿畠鏄粈涔堛€佷负浠€涔堟垚绔嬨€佸畬鏁磋蛋涓€涓緥瀛愶紱',
        '璁插畬鍐嶉棶瀛︾敓鎳備笉鎳傦紝鐒跺悗鎵嶅彲浠ラ噸鏂板嚭棰樸€備笉璁歌烦杩囪瑙ｇ洿鎺ョ户缁嚭棰樻垨璺充笅涓€鑺傘€?,
      ].join('\n');
      /** 涓婁竴杞繚瑙勫嚭棰樺氨鍦ㄦ湰杞紑澶村己鍒惰ˉ璁诧紱娉ㄥ叆涓€娆″嵆娓呯┖ */
      const quizFix = (st) => {
        if (!st || !st.quizDump) return '';
        const n = st.quizDump.items || st.quizDump.options || 0;
        try { delete st.quizDump; persist(); } catch { /* 蹇界暐 */ }
        diag('quiz-fix-injected n=' + n);
        return '\n\n' + QUIZ_FIX_INSTRUCTION.replace('{N}', String(n));
      };
      const register = () => {
        ctx.systemPrompt.section({
          name: TEACHING_SECTION,
          order: 950,
          text: (context) => {
            try {
              const id = pickSessionId(context);
              let st = id ? stateOf(id) : undefined;
              if (!st) {
                // 娌℃湁鏈細璇濈姸鎬侊細鍙粰璇嗗埆鎻愮ず + 鎺ュ姏绾跨储銆?                // 涓嶅啀"鎭板ソ涓€闂ㄨ寮€鐫€灏卞€熷畠鐨勭姸鎬?鈥斺€旈偅鏄覆鍙帮紝浼氳鏂颁細璇濆啋鍏呮棫璇撅紙2026-11-03锛夈€?                return composeRules(null, cfg) + courseHintText(store, id) + welcomeOnce(id, st);
              }
              const cwd = st.cwd || context?.scope?.cwd || context?.cwd || '';
              if (ensureDataDir(st, cwd)) persist();
              const merged = healState(st) ? (persist(), st) : st;
              if (merged.on !== true) return composeRules(merged, cfg) + courseHintText(store, id) + welcomeOnce(id, merged);
              return composeRules(merged, cfg, peersOf(store, id || '')) + welcomeOnce(id, merged) + quizFix(merged);
            } catch (e) {
              diag('section-text-failed ' + (e && e.message ? e.message : String(e)));
              return composeRules(null, cfg);
            }
          },
        });
        diag('apply:section-ok');
      };
      if (typeof ctx.effect === 'function') ctx.effect(register, 'teaching-mode:section');
      else register();
    }
  } catch (e) {
    diag('apply:section-failed ' + (e && e.message ? e.message : String(e)));
  }

  // 鈹€鈹€ 鍛戒护 鈹€鈹€
  const handler = makeTeachingHandler({ store, persist, stateOf, cfg, diag, peersOf, defaultOn });
  try {
    if (typeof ctx.inject === 'function') {
      ctx.inject(['commands'], (services) => {
        try {
          services.commands.register({
            name: 'teaching',
            description: '鏁欏笀妯″紡锛歰n 寮€鍚?/ off 鍏抽棴 / status 鏌ョ湅 / setup 璁剧疆璇鹃涓庢暀鏉?/ courses 鍒楄 / link 鎺ュ姏 / repair 淇姸鎬?/ prune 娓呯┖澹?,
            handler,
          });
          diag('apply:command-ok');
        } catch (e) {
          diag('apply:command-failed ' + (e && e.message ? e.message : String(e)));
        }
      });
    }
  } catch (e) {
    diag('apply:command-inject-failed ' + (e && e.message ? e.message : String(e)));
  }

  // 鈹€鈹€ 妯″瀷宸ュ叿锛堣 AI 鑷繁璁扮姸鎬侊紝瀛︾敓涓嶇敤鏁插懡浠わ級鈹€鈹€
  try {
    if (typeof ctx.inject === 'function') {
      ctx.inject(['tools'], (services) => {
        try {
          const tools = buildTools({ store, persist, stateOf, cfg, diag, peersOf, deriveDataDir, tooLong, LIMITS, ensureDataDir });
          let ok = 0;
          for (const t of tools) {
            try { services.tools.register(t); ok++; } catch (e) { diag('tool-register-failed ' + t.name + ' ' + (e && e.message ? e.message : String(e))); }
          }
          diag('apply:tools-ok ' + ok);
          // 鈹€鈹€ 鍑洪纭棬绂侊紙2026-10-23 v0.9.1锛夆攢鈹€
          // guard 鍦?tools/pre-execute 涔嬪悗鎵ц锛岃繑鍥炲瓧绗︿覆鍗虫嫆缁濊娆¤皟鐢ㄣ€?          try {
            if (typeof services.tools.guard === 'function') {
              const registerGuard = () => services.tools.guard(examGate);
              if (typeof ctx.effect === 'function') ctx.effect(registerGuard, 'teaching-mode:exam-gate');
              else registerGuard();
              diag('apply:exam-gate-ok');
            } else diag('apply:exam-gate-skip no-guard-api');
          } catch (e) {
            diag('apply:exam-gate-failed ' + (e && e.message ? e.message : String(e)));
          }
        } catch (e) {
          diag('apply:tools-failed ' + (e && e.message ? e.message : String(e)));
        }
      });
    }
  } catch (e) {
    diag('apply:tools-inject-failed ' + (e && e.message ? e.message : String(e)));
  }

  // 鈹€鈹€ 浜嬩欢锛氭柊浼氳瘽 / 鐢ㄦ埛娑堟伅鑷姩璇嗗埆寮€鍦轰笌涓嬭 鈹€鈹€
  try {
    if (typeof ctx.on === 'function') {
      ctx.on('session/created', (session) => {
        try {
          const id = session?.id;
          if (!id) return;
          const cwd = session?.header?.cwd || '';
          const existed = !!store.sessions[id];
          const st = existed ? store.sessions[id] : normalizeState({ on: defaultOn, cwd, updatedAt: new Date().toISOString() });
          if (!existed) store.sessions[id] = st;
          if (cwd) st.cwd = cwd;
          if (!existed) { persist(); diag('session-created-ok ' + shortId(id)); }
          else diag('session-seen ' + shortId(id));
        } catch (e) {
          diag('session-created-failed ' + (e && e.message ? e.message : String(e)));
        }
      }, 'teaching-mode:session-created');

      ctx.on('agent/inbox/claimed', (payload) => {
        try {
          const id = payload?.agent?.id;
          if (!id) return;
          const text = messageText(payload?.message);
          if (!text) return;
          clearLesson(id); // 瀛︾敓鍙戞柊娑堟伅锛氫笂涓€杞瑙ｄ綔搴燂紝鍑洪闂ㄧ閲嶆柊璁℃暟锛坴0.10锛?          if (OFF_RE.test(text) && !OFF_NEG.test(text)) { toggle(id, false); diag('auto-off ' + shortId(id)); }
          else if (ON_RE.test(text) && !ON_NEG.test(text)) { toggle(id, true); diag('auto-on ' + shortId(id)); }
        } catch (e) {
          diag('auto-detect-failed ' + (e && e.message ? e.message : String(e)));
        }
      }, 'teaching-mode:auto-detect');

      // 瀛︾敓绛斿畬鍗＄墖棰橈細绛旀璧?tool/result 鍥炴潵锛屼笉浼氳Е鍙?inbox 娑堟伅锛?026-11-12 姹囩紪璇句簨鏁咃級銆?      // 璁颁笅绛旈鏃剁殑璁叉涓庢鏂囬暱搴︼紝闂ㄧ鎹瑕佹眰銆屽嚭涓嬩竴棰樹箣鍓嶅繀椤绘柊澧炶瑙ｃ€嶃€?      ctx.on('tools/result', (exec, result) => {
        try {
          if (!exec || exec.name !== 'ask_user_question') return;
          const sid = exec.agent?.id || exec.session?.id || exec.sessionId;
          if (!sid) return;
          const raw = JSON.stringify(result ?? '');
          if (raw.includes('銆愭暀甯堟ā寮忛棬绂?)) return; // 琚棬绂佹嫆缁濈殑璋冪敤涓嶇畻瀛︾敓浣滅瓟
          const buf = bufOf(sid);
          answeredAt.set(sid, { seq: buf.seq, at: turnNo.get(sid) || 0, len: buf.text.length });
          diag('answered ' + shortId(sid) + ' seq=' + buf.seq + ' len=' + buf.text.length);
        } catch (e) {
          diag('answered-failed ' + (e && e.message ? e.message : String(e)));
        }
      }, 'teaching-mode:answered');
      diag('apply:events-ok');
    }
  } catch (e) {
    diag('apply:events-failed ' + (e && e.message ? e.message : String(e)));
  }

  // 鈹€鈹€ 鐩戝惉鏈疆姝ｆ枃娴侊細缁欍€屾病璁插氨鍑洪銆嶉棬绂佹彁渚涘垽瀹氫緷鎹紙2026-10-23 v0.9.1锛夆攢鈹€
  try {
    ctx.on('agent/assistant-stream', watchStream, 'teaching-mode:lesson-watch');
    diag('apply:lesson-watch-ok');
  } catch (e) {
    diag('apply:lesson-watch-failed ' + (e && e.message ? e.message : String(e)));
  }

  function toggle(id, on) {
    const st = store.sessions[id] || normalizeState({ on: false, updatedAt: new Date().toISOString() });
    store.sessions[id] = st;
    st.on = on;
    st.updatedAt = new Date().toISOString();
    persist();
  }

  diag('apply:done');
}
const TEACHING_SECTION = 'teaching-mode:rules';

/** 寮€鍦?/ 涓嬭 瑙﹀彂璇嶏紙鍙鏄庣‘琛ㄨ揪锛屾棩甯告彁闂笉寰楄瑙﹀彂锛?*/
// 2026-11-11 v0.10锛氬幓鎺夎８銆屼笂璇俱€嶃€屾暀鎴戙€嶁€斺€旂湡鏈轰笂銆岃繕娌″紑鍚暀甯堟ā寮忔槸鍚с€嶈璇垽鎴愬紑鍚紱
// 鍐嶅姞涓€閬撳惁瀹氭帓闄わ細銆屼笉鐢?鍒?杩樻病銆嶅悗闈㈣窡寮€鍚姩浣滀笉绠楀紑鍚€?const ON_RE = /(寮€鍚瘄鎵撳紑|杩涘叆|鐢▅鍚敤)\s*鏁欏笀妯″紡|鏁欏笀妯″紡[锛?]?\s*(寮€鍚瘄寮€涓€涓媩鎵撳紑)/;
const ON_NEG = /(涓嶇敤|涓嶈|鍒珅涓嶉渶瑕亅灏氭湭|杩樻病|娌℃湁|娌?\S{0,6}(寮€鍚瘄鎵撳紑|杩涘叆|鐢?\s*鏁欏笀妯″紡|鏁欏笀妯″紡\s*(杩樻病|娌℃湁|娌涓嶇敤|涓嶈)\s*(寮€鍚瘄鎵撳紑)/;
const OFF_RE = /(鍏抽棴|閫€鍑簗缁撴潫|鍏虫帀)\s*鏁欏笀妯″紡|涓嬭/;
const OFF_NEG = /(涓峾鍒珅鍏堜笉|鏆備笉)\S{0,4}(鍏抽棴|閫€鍑簗缁撴潫|鍏虫帀)\s*鏁欏笀妯″紡|涓嶄笅璇?;

function messageText(msg) {
  const c = msg?.content;
  if (typeof c === 'string') return c;
  if (Array.isArray(c)) {
    return c.filter((p) => p && p.type === 'text' && typeof p.text === 'string').map((p) => p.text).join('\n');
  }
  return '';
}

/** 寮€璇惧洖鎵х爜锛歍M- 鍔?4 浣嶏紝鍘绘帀瀹规槗鐪嬫贩鐨?O/0/I/1 */
const RECEIPT_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function newReceipt() {
  let s = '';
  for (let i = 0; i < 4; i++) s += RECEIPT_ALPHABET[Math.floor(Math.random() * RECEIPT_ALPHABET.length)];
  return 'TM-' + s;
}

/** 鏁欏澶х翰浣撴锛坴0.10锛夛細杩斿洖闂娓呭崟锛岀┖鏁扮粍鎵嶇畻鍚堟牸 */
function checkSyllabusText(text) {
  const t = String(text || '');
  const issues = [];
  const lines = t.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  const micro = (t.match(/寰偣/g) || []).length;
  // v0.10.2锛氶棬妲涚敱 8 琛?/ 6 寰偣涓嬭皟鍒?5 琛?/ 4 寰偣銆傜湡鏈哄璁★紙2026-12-02锛夊彂鐜扮煭璇?  // 锛堟ā寮忚瘑鍒?7 琛?5 寰偣锛夊彧鑳介潬 force 寮烘帹锛岀瓑浜庝綋妫€褰㈠悓铏氳锛涚煭璇炬湰韬悎鐞嗭紝涓嶈閫间汉杩濊銆?  if (lines.length < 5) issues.push(`鍏ㄦ枃鍙湁 ${lines.length} 琛岋紝澶煭锛屼笉瓒充互瑕嗙洊涓€闂ㄨ锛堣嚦灏?5 琛岋級`);
  if (micro < 4) issues.push(`鍙嚭鐜?${micro} 澶勩€屽井鐐广€嶏紱鏈€浣庝竴绾у繀椤诲彨寰偣锛屾寜绱犳潗鍒楀叏锛岃嚦灏?4 涓井鐐筦);
  const levels = [
    /绗琜涓€浜屼笁鍥涗簲鍏竷鍏節鍗佺櫨闆禱d]+绔?,
    /绗琜涓€浜屼笁鍥涗簲鍏竷鍏節鍗佺櫨闆禱d]+鑺?,
    /^#{2,4}\s/m,
    /^[A-Z]\d{2}\b/m,
    /^[-*]\s/m,
    /^\d+[.銆乚/m,
  ].filter((re) => re.test(t)).length;
  if (levels < 2) issues.push('鐪嬩笉鍑轰袱绾т互涓婄粨鏋勶紙绔?/ 鑺?/ 寰偣锛屾垨 L01 / 寰偣锛?);
  return { issues, lines: lines.length, micro };
}

// 璁叉巿缁撴瀯璇嶏紙v0.10 鎻愬埌妯″潡绾э細lectureSignal 鍦ㄦā鍧椾綔鐢ㄥ煙锛屽紩鐢ㄤ笉鍒?apply 閲岀殑闂寘鍙橀噺锛?const LESSON_WHAT = /鏄粈涔坾浠€涔堟槸|瀹氫箟|鍚箟|鎸囩殑鏄瘄瑙勫垯|鍐欐硶|姒傚康/;
const LESSON_WHY = /涓轰粈涔坾鍥犱负|鍘熺悊|鎺ㄥ|閬撶悊|鍘熷洜/;

/** 棰樺共/閫夐」妫€鏌ワ紙v0.10锛夛細浠ｇ爜蹇呴』鏀炬鏂囷紝棰樺共鍙啓涓枃锛涢€夐」涓嶈娉勯 */
const CARD_CODE_LINE = /^\s*(print\s*\(|def\s+\w|class\s+\w|import\s+\w|from\s+\w+\s+import|for\s+.+\s+in\s+|while\s+.+|if\s+.+:|elif\s+.+:|else\s*:|return\s+|>>>|```)/;
function checkCardPayload(args) {
  const qs = args && args.questions;
  if (!Array.isArray(qs)) return '';
  for (const q of qs) {
    const text = String(q?.question || '');
    if (text.includes('```')) return '棰樺共閲屽嚭鐜颁簡浠ｇ爜鍧楋紙涓変釜鍙嶅紩鍙凤級鈥斺€斾唬鐮佸繀椤绘斁鍦ㄦ鏂囦唬鐮佹閲岋紝棰樺共鍙啓涓枃';
    if (/\r?\n/.test(text)) {
      const lines = text.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      const codeLines = lines.filter((l) => CARD_CODE_LINE.test(l) || (/\w+\s*=\s*[^=]/.test(l) && !/^[涓€浜屼笁鍥涗簲鍏竷鍏節鍗乗d]+[.銆乚/.test(l)));
      if (codeLines.length) return `棰樺共閲屽浜嗗琛屼唬鐮侊紙渚嬪銆?{codeLines[0].slice(0, 30)}銆嶏級鈥斺€斾唬鐮佹斁姝ｆ枃浠ｇ爜妗嗭紝棰樺共鐢ㄤ腑鏂囨寚浠;
    }
    if (text.length > 800) return `棰樺共鏈?${text.length} 瀛楋紝澶暱浜嗭紝鎶婃潗鏂欐斁姝ｆ枃銆侀骞插彧闂竴鍙;
    const opts = Array.isArray(q?.options) ? q.options : [];
    // 鍙湪銆屽儚閫夋嫨棰樸€嶇殑鍗＄墖涓婃煡鏆楃ず锛氶€夐」 鈮? 鎴栭骞叉槸鍏稿瀷棰樺共鎺緸锛?    // 鍚﹀垯绠＄悊 / 闂鍗＄墖锛堝銆岃涓嶈鍐嶆敹绱э紵銆嶏級浼氳璇激锛?026-11-12 瀹炴祴锛夈€?    const quizLike = opts.length >= 3 || /涓嬪垪|浠ヤ笅|鍝竴|鍝釜|鍝」|杈撳嚭|缁撴灉|绛変簬|姝ｇ‘鐨勬槸|閫夊嚭|璁＄畻/.test(text);
    if (quizLike) {
      for (const o of opts) {
        const label = String(o?.label || '') + ' ' + String(o?.description || '');
        if (/鎺ㄨ崘|棣栭€墊鏈€浣硘鏈€鍚堥€?.test(label)) return '閫夐」閲屽啓浜嗐€屾帹鑽?棣栭€?鏈€浣炽€嶈繖绫绘殫绀猴紝绛変簬娉勯';
      }
    }
  }
  return '';
}

/** 闂/纭鍨嬪崱鐗囷細澶囪闂銆佽涓嶈寮€涓嬩竴绔犮€侀€夌洰褰曟牸寮忊€斺€旇繖浜涗笉璇ヨ璁茶В闂ㄧ璇激 */
function isConfirmCard(args) {
  const qs = args && args.questions;
  if (!Array.isArray(qs) || qs.length !== 1) return false;
  const q = qs[0];
  const text = String(q?.question || '');
  const opts = Array.isArray(q?.options) ? q.options : [];
  if (!opts.length || opts.length > 3) return false;
  if (/寰偣\s*\d|绗琝s*\d+\s*棰榺涓嬪垪璇存硶|姝ｇ‘鐨勬槸|杈撳嚭浠€涔坾绛変簬澶氬皯/.test(text)) return false;
  return /瑕佷笉瑕亅鏄惁|纭|鍙互鍚梶琛屽悧|瀵瑰悧|濂戒笉濂絴鍙互寮€濮媩寮€濮嬪悧|缁х画鍚梶鍑嗗濂戒簡鍚梶鍚屾剰|閫夊摢绉峾鍝釜鏍煎紡/.test(text);
}

/** 璁茶В淇″彿锛坴0.10 淇″彿鍒讹級锛氫换涓€寮轰俊鍙锋垚绔嬪氨绠?璁茶繃浜? */
function lectureSignal(text) {
  const t = String(text || '');
  const len = t.length;
  const coord = /寰偣\s*\d+|鈻嶇/.test(t);
  const headings = (t.match(/^###\s+\S/gm) || []).length;
  const hasCode = t.includes('```');
  const hasWhat = LESSON_WHAT.test(t);
  const hasWhy = LESSON_WHY.test(t);
  if (coord) return { ok: true, hit: '鍧愭爣琛? };
  if (headings >= 2) return { ok: true, hit: `${headings} 涓鏍囬` };
  if (hasCode && len >= 120) return { ok: true, hit: '浠ｇ爜鍧?120瀛? };
  if (len >= 300) return { ok: true, hit: '300瀛楁鏂? };
  if (len >= 150 && hasWhat && hasWhy) return { ok: true, hit: '鏄粈涔?涓轰粈涔? };
  return { ok: false, hit: '鏃?, len, headings, hasCode, hasWhat, hasWhy };
}

/** 闃舵闂搁棬锛坴0.10锛夛細澶囪/澶х翰闃舵涓嶈鍑烘暀瀛﹀唴瀹归锛涢棶璇㈠崱鐗囨斁琛?*/
function phaseGateReason(st, args) {
  if (!st) return '';
  const phase = phaseOf(st);
  if (phase === 'teaching' || phase === 'ready') return '';
  const qs = (args && Array.isArray(args.questions)) ? args.questions : [];
  const looksLesson = qs.some((q) => /寰偣\s*\d|涓嬪垪璇存硶|姝ｇ‘鐨勬槸|杈撳嚭浠€涔坾绛変簬澶氬皯|绗琝s*\d+\s*棰?.test(String(q?.question || '')));
  if (!looksLesson) return '';
  const why = phase === 'syllabus' ? '鏁欏澶х翰杩樻病璁╁鐢熺‘璁?
    : phase === 'ready' ? '杩樻病璋?teaching_start 姝ｅ紡寮€璇?
    : '澶囪杩樻病瀹屾垚锛堣绋?鏁欐潗褰㈡€?绱犳潗/瑕佹眰娌￠棶榻愶級';
  return `銆愭暀甯堟ā寮忛棬绂伮峰嚭棰樿鎷掔粷銆戝綋鍓嶉樁娈垫槸銆?{PHASE_TEXT[phase] || phase}銆嶏紝${why}銆俓n`
    + '杩欎竴杞笉璁稿嚭鏁欏鍐呭棰樸€傚厛鎶婂紑璇炬祦绋嬭蛋瀹岋細teaching_prepare 鈫?鍐欏ぇ绾插苟 teaching_syllabus 鈫?瀛︾敓纭鍚?teaching_start銆俓n'
    + '濡傛灉鍙槸闂鐢熴€岃涓嶈缁х画銆嶃€岄€夊摢绉嶇洰褰曟牸寮忋€嶃€屼俊鎭涓嶅銆嶏紝璇风敤闂鍨嬪崱鐗囷紙閫夐」涓嶈秴杩?3 涓€佷笉鍐欏井鐐圭紪鍙凤級銆?;
}

/** 璺濊€冭瘯杩樻湁鍑犲ぉ锛涙棩鏈熶笉鍙В鏋愭椂杩斿洖 null锛堜笉鐚溿€佷笉鎶ラ敊锛?*/
function daysUntil(dateStr) {
  const t = Date.parse(String(dateStr || '').trim());
  if (Number.isNaN(t)) return null;
  return Math.ceil((t - Date.now()) / 86400000);
}

/** 鏋勯€?/teaching 鍛戒护鐨勫鐞嗗櫒銆傜姸鎬併€佽矾寰勩€侀粯璁ゅ€煎叏閮ㄧ粡鍙傛暟浼犲叆锛屼笉渚濊禆澶栭儴浣滅敤鍩熴€?*/
function makeTeachingHandler({ store, persist, stateOf, cfg, diag, peersOf, defaultOn }) {
  const ensure = (id) => {
    if (!store.sessions[id]) store.sessions[id] = normalizeState({ on: defaultOn, updatedAt: new Date().toISOString() });
    return store.sessions[id];
  };
  const touch = (st) => { st.updatedAt = new Date().toISOString(); };

  const statusLines = (id, st) => {
    const lines = [`鏁欏笀妯″紡锛?{st.on ? '宸插紑鍚? : '宸插叧闂?}锛堟湰浼氳瘽锛塦];
    const ph = phaseOf(st);
    lines.push(`- 闃舵锛?{PHASE_TEXT[ph] || ph}${ph === 'teaching' ? '' : '锛堝紑璇炬祦绋嬭繕娌¤蛋瀹岋級'}`);
    if (ph === 'ready' && st.receipt) lines.push(`- 寮€璇惧洖鎵э細${st.receipt}锛堢瓑瀛︾敓纭鍚庤皟 teaching_start锛塦);
    if (st.syllabus) {
      const q = st.syllabus.confirmedAt ? '锛堝鐢熷凡纭锛? : '锛堝緟瀛︾敓纭锛?;
      const f = st.syllabus.forced ? '锛屾湭杩囦綋妫€锛坒orce 寮烘帹锛? : '';
      lines.push(`- 鏁欏澶х翰锛?{st.syllabus.microCount || '?'} 涓井鐐?{q}${f}`);
    }
    lines.push(`- 璇鹃锛?{st.subject || '鏈缃?}`);
    lines.push(`- 鏁欐潗锛?{st.material || '鏈缃?}`);
    lines.push(`- 褰撳墠绔狅細${st.chapter || '鏈缃?}`);
    if (st.chapterNote) lines.push(`- 绔犺妭澶囨敞锛?{st.chapterNote}`);
    lines.push(`- 褰撳墠灏忚妭锛?{st.currentSection || '鏈缃?}`);
    lines.push(`- 涓嬩竴灏忚妭锛?{st.nextSection || '鏈缃?}`);
    lines.push(`- 宸茶瀹岀殑灏忚妭锛?{st.learnedSections.length ? st.learnedSections.join('銆?) : '鏃?}`);
    lines.push(`- 宸茬敓鎴愭暀鏉愶細${st.generatedChapters.length ? st.generatedChapters.join('銆?) : '鏈缃?}`);
    lines.push(`- 宸插瀹岀殑绔狅細${st.learnedChapters.length ? st.learnedChapters.join('銆?) : '鏈缃?}`);
    lines.push(`- 涓嬩竴绔狅細${st.nextChapter || '鏈缃?}`);
    if (st.examDate || st.examTypes || st.examScope || st.examPapers) {
      const d = daysUntil(st.examDate);
      lines.push(`- 鑰冭瘯锛?{st.examDate || '鏃ユ湡鏈缃?}${d === null ? '' : `锛堣繕鏈?${d} 澶╋級`}`);
      lines.push(`  棰樺瀷鍒嗗€硷細${st.examTypes || '鏈缃?}`);
      lines.push(`  鑼冨洿/閲嶇偣锛?{st.examScope || '鏈缃?}`);
      lines.push(`  鐪熼锛?{st.examPapers || '鏈缃?}`);
    } else {
      lines.push('- 鑰冭瘯锛氭湭璁剧疆');
    }
    const openN = openDebts(st).length;
    lines.push(`- 娆犺处锛?{openN} 鏉℃湭閿€锛堝凡閿€ ${st.debts.filter((d) => d && d.status === 'resolved').length} 鏉★級`);
    lines.push(`- 閿欓锛?{st.mistakeStats.total} 閬?{Object.keys(st.mistakeStats.byLayer).length ? `锛?{Object.entries(st.mistakeStats.byLayer).map(([k, v]) => `${k}${v}`).join(' / ')}锛塦 : ''}`);
    lines.push(`- 璧勬枡钀界洏鐩綍锛?{st.dataDir || '鏈‘瀹氾紙璁剧疆璇鹃鍚庤嚜鍔ㄧ敓鎴愶級'}`);
    const peers = peersOf(store, id);
    if (peers.length) lines.push(`- 鍚岃棰樺叾瀹冧細璇濓細${peers.map((p) => shortId(p.id)).join('銆?)}`);
    return lines;
  };

  return async function handler(invocation) {
    try {
      const id = invocation?.agent?.id || invocation?.session?.id || '';
      if (!id) return { kind: 'error', text: '鎷夸笉鍒板綋鍓嶄細璇?id锛屾棤娉曡褰曟暀瀛︾姸鎬併€? };
      const raw = String(invocation?.rawInput || '').trim();
      const argsText = typeof invocation?.args === 'string'
        ? invocation.args
        : Array.isArray(invocation?.args) ? invocation.args.join(' ') : '';
      let rest = raw.replace(/^\s*\/?\s*teaching\b/i, '').trim();
      if (!rest) rest = argsText.trim();
      const verbMatch = rest.match(/^(\S+)/);
      const verb = verbMatch ? verbMatch[1].toLowerCase() : '';
      const tail = rest.slice(verbMatch ? verbMatch[0].length : 0).trim();
      const st = ensure(id);

      const err = (text) => ({ kind: 'error', text });
      const ok = (text) => { touch(st); persist(); return { kind: 'success', text }; };

      switch (verb) {
        case 'on': {
          st.on = true;
          return ok(`鏁欏笀妯″紡宸插紑鍚紙鏈細璇濓級锛?{st.subject ? `璇鹃銆?{st.subject}銆峘 : '灏氭湭璁剧疆璇鹃锛堢敤 /teaching setup 璁剧疆锛?}\n瑙勭▼宸叉敞鍏ワ細澶囪鍏堥棶 鈫?灏忕煡璇嗙偣鍚勯厤 1 閬撳崱鐗囦緥棰?鈫?鐭ヨ瘑鐐规敹鍙ｅ啀鍔?2 閬?鈫?灏忚妭鍑哄涔犺祫鏂欍€俓n鍏抽棴锛?teaching off`);
        }
        case 'off': {
          st.on = false;
          return ok('鏁欏笀妯″紡宸插叧闂紙鏈細璇濓級銆傚悗缁寜鏅€氬璇濊繘琛岋紝瑙勭▼涓嶅啀娉ㄥ叆銆?);
        }
        case 'reset': {
          store.sessions[id] = normalizeState({ on: false, cwd: st.cwd, updatedAt: new Date().toISOString() });
          persist();
          return { kind: 'success', text: '鏈細璇濈殑鏁欏鐘舵€佸凡娓呯┖锛堣棰樸€佽繘搴︺€佹瑺璐﹀叏閮ㄩ噸缃級銆? };
        }
        case 'setup': {
          if (!tail) return err('鐢ㄦ硶锛?teaching setup <璇鹃> | <鏁欐潗>\n渚嬶細/teaching setup 姹囩紪璇█ | 鐜嬬埥銆婃眹缂栬瑷€銆嬬鍥涚増');
          const [subject, material] = tail.split('|').map((s) => s.trim());
          const bad = tooLong('璇鹃', subject, LIMITS.subject) || (material ? tooLong('鏁欐潗', material, LIMITS.material) : null);
          if (bad) return err(bad);
          st.subject = subject || '';
          st.material = material || '';
          const dir = deriveDataDir(st.cwd, st.subject);
          if (dir) st.dataDir = dir;
          return ok(`宸茶褰曪細璇鹃銆?{st.subject || '-'}銆嶏綔鏁欐潗銆?{st.material || '-'}銆峔n璧勬枡钀界洏鐩綍锛?{st.dataDir || '锛堟湭鍙栧埌鏈璇濆伐浣滅洰褰曪紝钀界洏鐩綍寰呭畾锛?}`);
        }
        case 'progress': {
          if (!tail) return err('鐢ㄦ硶锛?teaching progress <褰撳墠绔?\n渚嬶細/teaching progress 绗?绔?8.5 鏁版嵁鏈夊闀?);
          const bad = tooLong('褰撳墠绔?, tail, LIMITS.chapter);
          if (bad) return err(bad);
          st.chapter = tail;
          return ok(`褰撳墠绔犲凡璁句负銆?{tail}銆嶃€俙);
        }
        case 'debt': {
          if (!tail) return err('鐢ㄦ硶锛?teaching debt <娆犺处鍐呭>');
          if (openDebts(st).length >= LIMITS.debtsMax) return err(`鏈攢娆犺处宸叉弧锛?{LIMITS.debtsMax} 鏉★級锛氬厛澶嶆祴閿€璐︼紝鎴栨妸涓嶉噸瑕佺殑浣滃簾锛屽啀璁版柊鐨勩€俙);
          const bad = tooLong('娆犺处', tail, LIMITS.debt);
          if (bad) return err(bad);
          const item = pushDebt(st, tail);
          return ok(`娆犺处宸茶 #${item.id}锛堟湭閿€ ${openDebts(st).length} 鏉★級锛?{tail}\n鎸夌害瀹氾細鎾炲埌鍐嶈ˉ锛涘娴嬬瓟瀵瑰悗鐢?debt_resolved 閿€璐︼紝鍒瀹冧竴鐩磋汉鐫€銆俙);
        }
        case 'debts': {
          const open = openDebts(st);
          const resolved = st.debts.filter((d) => d && d.status === 'resolved').length;
          const dropped = st.debts.filter((d) => d && d.status === 'dropped').length;
          const head = `鏈攢 ${open.length} 鏉★綔宸查攢 ${resolved} 鏉★綔浣滃簾 ${dropped} 鏉★綔閿欓 ${st.mistakeStats.total} 閬揱;
          if (!open.length) return { kind: 'success', text: `${head}\n娌℃湁鏈攢娆犺处銆俙 };
          return {
            kind: 'success',
            text: `${head}\n${open.map((d) => `  #${d.id} ${d.text}`).join('\n')}\n閿€璐︼細/teaching resolve <缂栧彿|鍏抽敭璇?锛涗綔搴燂細/teaching drop <缂栧彿|鍏抽敭璇?`,
          };
        }
        case 'resolve': {
          if (!tail) return err('鐢ㄦ硶锛?teaching resolve <缂栧彿|鍏抽敭璇? [| 澶囨敞]');
          const [key, note] = tail.split('|').map((s) => s.trim());
          const d = findDebt(st, key);
          if (!d) return err(`娌℃壘鍒版瑺璐︺€?{key}銆嶃€傜敤 /teaching debts 鐪嬬紪鍙蜂笌鍐呭銆俙);
          if (d.status !== 'open') return err(`娆犺处 #${d.id} 宸叉槸銆?{DEBT_STATUS_TEXT[d.status] || d.status}銆嶏紝涓嶇敤鍐嶉攢銆俙);
          closeDebt(st, d, 'resolved', note);
          return ok(`宸查攢璐?#${d.id}锛?{d.text}${note ? `锛堝娉細${note}锛塦 : ''}\n鏈攢杩樺墿 ${openDebts(st).length} 鏉°€俙);
        }
        case 'drop': {
          if (!tail) return err('鐢ㄦ硶锛?teaching drop <缂栧彿|鍏抽敭璇? [| 鍘熷洜]');
          const [key, note] = tail.split('|').map((s) => s.trim());
          const d = findDebt(st, key);
          if (!d) return err(`娌℃壘鍒版瑺璐︺€?{key}銆嶃€傜敤 /teaching debts 鐪嬬紪鍙蜂笌鍐呭銆俙);
          if (d.status !== 'open') return err(`娆犺处 #${d.id} 宸叉槸銆?{DEBT_STATUS_TEXT[d.status] || d.status}銆嶃€俙);
          closeDebt(st, d, 'dropped', note);
          return ok(`宸蹭綔搴?#${d.id}锛?{d.text}${note ? `锛堝師鍥狅細${note}锛塦 : ''}`);
        }
        case 'mistakes': {
          const n = Math.max(1, Math.min(10, Number(tail) || 5));
          if (!st.mistakeStats.total) return { kind: 'success', text: '杩樻病鏈夐敊棰樿褰曪紙瀛︾敓绛旈敊鏃惰皟鐢?teaching_mistake 璁颁笅锛屾槑缁嗕細鑷姩鍐欒繘閿欓鏈?md锛夈€? };
          const layers = Object.entries(st.mistakeStats.byLayer).map(([k, v]) => `${k} ${v}`).join(' / ') || '鏈垎灞?;
          const rows = st.recentMistakes.slice(0, n).map((m) => `  - ${m.topic || '-'}锛?{m.layer}锛夛細${m.question || ''}`);
          return { kind: 'success', text: `閿欓鍏?${st.mistakeStats.total} 閬擄綔鍒嗗眰锛?{layers}\n鏈€杩?${Math.min(n, st.recentMistakes.length)} 鏉★細\n${rows.join('\n')}` };
        }
        case 'review': {
          const open = openDebts(st);
          if (!open.length && !st.mistakeStats.total) return { kind: 'success', text: '娌℃湁寰呭涔犲唴瀹癸細鏃㈡病鏈夋湭閿€娆犺处锛屼篃娌℃湁閿欓銆? };
          const bits = [`### 澶嶄範璇锋眰${tail ? `锛堜富棰橈細${tail}锛塦 : ''}`];
          if (open.length) bits.push(`鏈攢娆犺处 ${open.length} 鏉★細\n${open.map((d) => `  #${d.id} ${d.text}`).join('\n')}`);
          if (st.recentMistakes.length) bits.push(`鏈€杩戦敊棰橈細\n${st.recentMistakes.slice(0, 5).map((m) => `  - ${m.topic || '-'}锛?{m.layer}锛夛細${m.question || ''}`).join('\n')}`);
          bits.push('鍑洪瑕佹眰锛氬厛澶嶆祴娆犺处瀵瑰簲鐨勫皬鐭ヨ瘑鐐癸紙鎹㈤鍨嬶紝涓嶈鐓ф妱鍘熼锛夛紱鍐嶆寜鏈€杩戦敊棰樿ˉ 3 閬撳悓绫婚锛涚瓟瀵瑰悗璋?teaching_update 鐨?debt_resolved 閿€璐︼紝绛旈敊璋?teaching_mistake 璁颁竴鏉°€?);
          return { kind: 'success', text: bits.join('\n') };
        }
        case 'done': {
          if (!tail) return err('鐢ㄦ硶锛?teaching done <宸茶瀹屽唴瀹?');
          if (!st.finished.includes(tail)) st.finished.push(tail);
          return ok(`宸茶褰曡瀹岋細銆?{tail}銆嶏紙鍏?${st.finished.length} 椤癸級銆俙);
        }
        case 'section': {
          if (!tail) return err('鐢ㄦ硶锛?teaching section <褰撳墠灏忚妭>\n渚嬶細/teaching section 1.2 浠嬬粛鑷繁');
          const bad = tooLong('褰撳墠灏忚妭', tail, LIMITS.section);
          if (bad) return err(bad);
          st.currentSection = tail;
          return ok(`褰撳墠灏忚妭宸茶涓恒€?{tail}銆嶃€俙);
        }
        case 'next-section': {
          if (!tail) return err('鐢ㄦ硶锛?teaching next-section <涓嬩竴灏忚妭>');
          const bad = tooLong('涓嬩竴灏忚妭', tail, LIMITS.section);
          if (bad) return err(bad);
          st.nextSection = tail;
          if (!st.currentSection) st.currentSection = tail;
          healState(st);
          return ok(`涓嬩竴灏忚妭宸茶涓恒€?{tail}銆嶃€俙);
        }
        case 'learn-section': {
          if (!tail) return err('鐢ㄦ硶锛?teaching learn-section <鍒氳瀹岀殑灏忚妭>');
          if (!st.learnedSections.includes(tail)) st.learnedSections.push(tail);
          if (st.currentSection === tail) st.currentSection = '';
          healState(st);
          return ok(`宸叉爣璁拌瀹屻€?{tail}銆嶃€傜疮璁?${st.learnedSections.length} 涓皬鑺傦細${st.learnedSections.join('銆?)}`);
        }
        case 'finish-section': {
          const [finished, next] = tail.split('|').map((s) => s.trim());
          if (!finished) return err('鐢ㄦ硶锛?teaching finish-section <鍒氳瀹岀殑灏忚妭> | <涓嬩竴灏忚妭>\n渚嬶細/teaching finish-section 2.4 s鍜宔s鐨勮闊?| 2.5 鍐欎綔');
          const bad = tooLong('灏忚妭', finished, LIMITS.section) || (next ? tooLong('涓嬩竴灏忚妭', next, LIMITS.section) : null);
          if (bad) return err(bad);
          if (!st.learnedSections.includes(finished)) st.learnedSections.push(finished);
          const target = next || st.nextSection || '';
          st.currentSection = target && !sameSection(target, finished) ? target : '';
          st.nextSection = '';
          const lines = [`宸叉爣璁拌瀹屻€?{finished}銆嶏紙绱 ${st.learnedSections.length} 灏忚妭锛夈€俙];
          if (st.currentSection) lines.push(`褰撳墠灏忚妭宸茶嚜鍔ㄥ垏鍒般€?{st.currentSection}銆嶏紝鍙互鐩存帴寮€璁层€俙);
          else lines.push('褰撳墠灏忚妭宸叉竻绌猴細涓嬩竴鑺傜‘瀹氬悗锛岀敤 finished_section + next_section 涓€璧蜂紶杩囨潵銆?);
          return ok(lines.join('\n'));
        }
        case 'finish-chapter': {
          let force = false;
          let restCh = tail;
          if (/(^|\s)--force\b/i.test(restCh)) { force = true; restCh = restCh.replace(/(^|\s)--force\b/gi, ' ').trim(); }
          const [chapter, next] = restCh.split('|').map((s) => s.trim());
          if (!chapter) return err('鐢ㄦ硶锛?teaching finish-chapter <鏁寸珷瀛﹀畬> | <涓嬩竴绔? [--force]\n渚嬶細/teaching finish-chapter 绗?绔?| 绗?绔?);
          const bad = tooLong('绔犲悕', chapter, LIMITS.chapter) || (next ? tooLong('涓嬩竴绔?, next, LIMITS.chapter) : null);
          if (bad) return err(bad);
          const review = hasChapterReview(st, chapter);
          if (review === false && !force) {
            return err(`鍏堝埆鏀剁珷锛氳祫鏂欑洰褰曢噷娌℃湁銆?{chapterNo(chapter) ? `绗?{chapterNo(chapter)}绔燻 : chapter}-鎬诲涔?md銆嶃€俓n`
              + '鎸夎鐭╋紝鏁寸珷璁插畬瑕佹妸鍚勫皬鑺傚涔犺祫鏂欏悎骞舵垚鏁寸珷鎬诲涔犲啀鏀剁珷銆俓n'
              + '鍐欏ソ鍚庨噸璇曪紱纭疄涓嶈鎬诲涔狅紝鐢?/teaching finish-chapter ' + chapter + ' --force');
          }
          if (!st.learnedChapters.includes(chapter)) st.learnedChapters.push(chapter);
          st.currentSection = '';
          st.nextSection = '';
          if (next) st.nextChapter = next;
          const text = `宸叉爣璁板瀹屻€?{chapter}銆嶏紙绱 ${st.learnedChapters.length} 绔狅級锛屽皬鑺傝繘搴﹀凡娓呯┖銆俙
            + (review ? '\n宸茬‘璁ゆ€诲涔犳枃浠跺瓨鍦ㄣ€? : '\n锛堟病鏈夎祫鏂欒惤鐩樼洰褰曪紝鏃犳硶鏍￠獙鎬诲涔犳枃浠讹紝璇疯嚜琛岀‘璁ゃ€傦級')
            + (review === false ? '\n锛坒orce锛氳烦杩囦簡鎬诲涔犳鏌ャ€傦級' : '')
            + (st.nextChapter
              ? `\n涓嬩竴绔狅細銆?{st.nextChapter}銆嶁€斺€旀寜瑙勭煩鍏堝彧鐢熸垚杩欎竴绔狅紝鍐嶉棶瀛︾敓瑕佷笉瑕佸紑璁层€俙
              : '\n杩樻病鏈変笅涓€绔犺褰曪細鍏堢‘璁や笅涓€绔犳槸浠€涔堬紝鍐嶇敓鎴愶紙涓€娆″彧鐢熸垚涓€绔狅級銆?);
          return ok(text);
        }
        case 'index': {
          const file = rebuildIndex(st);
          if (!file) return err('杩樻病鏈夎祫鏂欒惤鐩樼洰褰曪紙鍏?/teaching setup 璁剧疆璇鹃锛夛紝鏃犳硶寤虹储寮曘€?);
          return ok(`璇剧▼绱㈠紩宸查噸寤猴細${file}`);
        }
        case 'gen': {
          if (!tail) return err('鐢ㄦ硶锛?teaching gen <宸茬敓鎴愭暀鏉愮殑绔?\n渚嬶細/teaching gen 绗?绔?);
          const bad = tooLong('绔犲悕', tail, LIMITS.chapter);
          if (bad) return err(bad);
          if (!st.generatedChapters.includes(tail)) st.generatedChapters.push(tail);
          return ok(`宸茶褰曘€?{tail}銆嶆暀鏉愬凡鐢熸垚銆傚叡 ${st.generatedChapters.length} 绔狅細${st.generatedChapters.join('銆?)}`);
        }
        case 'learn': {
          if (!tail) return err('鐢ㄦ硶锛?teaching learn <宸插瀹岀殑绔?\n渚嬶細/teaching learn 绗?绔?);
          const bad = tooLong('绔犲悕', tail, LIMITS.chapter);
          if (bad) return err(bad);
          if (!st.learnedChapters.includes(tail)) st.learnedChapters.push(tail);
          return ok(`宸叉爣璁板瀹屻€?{tail}銆嶃€傚叡 ${st.learnedChapters.length} 绔狅細${st.learnedChapters.join('銆?)}\n璇ュ涓嬩竴绔犱簡锛氳璇淬€岀户缁€嶏紝鎴戜細鍏堝彧鐢熸垚涓嬩竴绔犮€俙);
        }
        case 'next': {
          if (!tail) return err('鐢ㄦ硶锛?teaching next <涓嬩竴绔?');
          const bad = tooLong('涓嬩竴绔?, tail, LIMITS.chapter);
          if (bad) return err(bad);
          st.nextChapter = tail;
          return ok(`涓嬩竴绔犲凡璁句负銆?{tail}銆嶃€傚鍒板綋鍓嶇珷鏈熬鏃朵細鍏堝彧鐢熸垚杩欎竴绔狅紝涓嶈秺鍒版洿鍚庨潰銆俙);
        }
        case 'exam': {
          if (!tail) {
            const d = daysUntil(st.examDate);
            const lines = [
              '褰撳墠鑰冭瘯淇℃伅锛?,
              `  鏃ユ湡锛?{st.examDate || '鏈缃?}${d === null ? '' : `锛堣繕鏈?${d} 澶╋級`}`,
              `  棰樺瀷鍒嗗€硷細${st.examTypes || '鏈缃?}`,
              `  鑼冨洿/閲嶇偣锛?{st.examScope || '鏈缃?}`,
              `  鐪熼锛?{st.examPapers || '鏈缃?}`,
              '鐢ㄦ硶锛?teaching exam <鏃ユ湡> | <棰樺瀷鍒嗗€? | <鑼冨洿> | <鐪熼>',
              '渚嬶細/teaching exam 2026-01-10 | 閫夋嫨20+绠€绛?0+璁＄畻50 | 绗?-5绔狅紝绗?绔犳渶閲?| 鍘嗗勾5濂楋紝2濂楀甫绛旀',
            ];
            return { kind: 'success', text: lines.join('\n') };
          }
          const parts = tail.split('|').map((s) => s.trim());
          if (parts[0]) st.examDate = parts[0];
          if (parts[1]) st.examTypes = parts[1];
          if (parts[2]) st.examScope = parts[2];
          if (parts[3]) st.examPapers = parts[3];
          const d = daysUntil(st.examDate);
          return ok(`宸茶褰曡€冭瘯淇℃伅锛氭棩鏈熴€?{st.examDate || '-'}銆?{d === null ? '' : `锛堣繕鏈?${d} 澶╋級`}锝滈鍨嬨€?{st.examTypes || '-'}銆嶏綔鑼冨洿銆?{st.examScope || '-'}銆嶏綔鐪熼銆?{st.examPapers || '-'}銆峘);
        }
        case 'repair': {
          const fixed = [];
          for (const [sid, s] of Object.entries(store.sessions)) {
            const bits = [];
            if (healState(s)) bits.push('娓呮帀闄堟棫鐨勫綋鍓?涓嬩竴灏忚妭');
            if (splitChapter(s)) bits.push('绔犲悕鎷嗘垚鐭悕+澶囨敞');
            if (bits.length) { s.updatedAt = new Date().toISOString(); fixed.push(`${shortId(sid)}锛?{bits.join('锛?)}`); }
          }
          if (!fixed.length) return { kind: 'success', text: '娌℃湁闇€瑕佷慨澶嶇殑浼氳瘽锛堢姸鎬佸凡缁忔槸骞插噣鐨勶級銆? };
          persist();
          return { kind: 'success', text: `宸蹭慨澶?${fixed.length} 涓細璇濓細\n${fixed.join('\n')}` };
        }
        case 'courses': {
          const groups = courseGroups(store);
          if (!groups.size) return { kind: 'success', text: '杩樻病鏈変换浣曡绋嬭褰曪紙鐢?/teaching setup 鎴栫洿鎺ュ紑濮嬩笂璇撅級銆? };
          const lines = [];
          for (const [, list] of groups) {
            const withSubject = list.find((x) => x.st.subject);
            const withChapter = [...list].reverse().find((x) => x.st.chapter);
            const ids = list.map((x) => `${shortId(x.id)}${x.st.on ? '*' : ''}`).join('銆?);
            lines.push(`- 銆?{withSubject ? withSubject.st.subject : '锛堟湭鍛藉悕锛?}銆嶏細${withChapter ? withChapter.st.chapter : '锛堟湭璁剧疆杩涘害锛?}\n  浼氳瘽锛?{ids}`);
          }
          return { kind: 'success', text: ['璇剧▼鍒楄〃锛? = 璇ヤ細璇濆紑鐫€鏁欏笀妯″紡锛岃繘搴﹀凡鑷姩鍚堝苟锛夛細', ...lines].join('\n') };
        }
        case 'prune': {
          // 娓呯悊绌哄３浼氳瘽璁板綍锛?026-11-03锛夛細鏃㈡病璇鹃銆佷篃娌¤祫鏂欑洰褰曘€佷篃娌′换浣曡繘搴?娆犺处/閿欓锛?          // 鍗翠竴鐩村崰鐫€ /teaching courses 涓庨潰鏉跨殑琛屸€斺€?0 澶氭潯鍨冨溇璁板綍灏辨槸杩欎箞鏀掑嚭鏉ョ殑銆?          const gone = [];
          for (const [sid, s] of Object.entries(store.sessions)) {
            if (!s || typeof s !== 'object') { gone.push(sid); continue; }
            if (s.subject || s.dataDir) continue;
            const empty = !(Array.isArray(s.learnedSections) && s.learnedSections.length)
              && !(Array.isArray(s.debts) && s.debts.length)
              && !(Array.isArray(s.recentMistakes) && s.recentMistakes.length)
              && !(Array.isArray(s.finished) && s.finished.length)
              && !(Array.isArray(s.learnedChapters) && s.learnedChapters.length);
            if (empty) gone.push(sid);
          }
          if (!gone.length) return { kind: 'success', text: '娌℃湁绌哄３浼氳瘽璁板綍锛岀姸鎬佸簱鏄共鍑€鐨勩€? };
          if (!/^\s*(-f|--force|yes|纭)\s*$/.test(tail || '')) {
            return { kind: 'success', text: [`灏嗘竻鐞?${gone.length} 鏉＄┖澹充細璇濓紙璇鹃/鐩綍/杩涘害/娆犺处/閿欓鍏ㄧ┖锛夛細`, gone.map((x) => '  ' + shortId(x)).join('\n'), '', '纭鏃犺鍚庢墽琛岋細/teaching prune -f'].join('\n') };
          }
          for (const sid of gone) delete store.sessions[sid];
          persist();
          return { kind: 'success', text: `宸叉竻鐞?${gone.length} 鏉＄┖澹充細璇濊褰曘€傚墿浣?${Object.keys(store.sessions).length} 鏉°€俙 };
        }
        case 'link': {
          if (!tail) return err('鐢ㄦ硶锛?teaching link <鍏跺畠浼氳瘽 id 鐨勫墠 8 浣?锛堝厛 /teaching courses 鏌ョ湅锛?);
          const bare = (s) => String(s == null ? '' : s).replace(/^session-/, '');
          const hit = Object.entries(store.sessions).find(([sid]) => sid === tail || bare(sid) === tail || bare(sid).startsWith(tail));
          if (!hit) return err(`娌℃壘鍒颁互銆?{tail}銆嶅紑澶寸殑浼氳瘽銆俙);
          const [otherId, other] = hit;
          if (otherId === id) return err('涓嶈兘 link 鑷繁銆?);
          for (const f of COURSE_FIELDS) {
            if (other[f] !== undefined) st[f] = Array.isArray(other[f]) ? [...other[f]] : other[f];
          }
          touch(st);
          persist();
          return { kind: 'success', text: `宸叉寕鍒颁細璇?${shortId(otherId)} 鐨勮绋嬶細銆?{st.subject || '-'}銆嶏細杩涘害銆?{st.chapter || '-'}銆嶏紝宸茶瀹?${(st.learnedSections || []).length} 涓皬鑺傦紝娆犺处 ${(st.debts || []).length} 鏉°€備互鍚庝袱杈硅繘搴﹁嚜鍔ㄥ悎骞躲€俙 };
        }
        case 'status':
        case 'help':
        case '':
          return { kind: 'success', text: statusLines(id, st).join('\n') };
        default:
          return { kind: 'success', text: statusLines(id, st).join('\n') };
      }
    } catch (e) {
      diag('command-failed ' + (e && e.stack ? e.stack : String(e)));
      return { kind: 'error', text: '鎵ц澶辫触锛? + (e && e.message ? e.message : String(e)) };
    }
  };
}

// 鈹€鈹€ 妯″瀷宸ュ叿锛氳 AI 鑷繁璁扮姸鎬侊紝瀛︾敓涓嶇敤鏁插懡浠?鈹€鈹€

/** 鎷间竴涓?DSH 宸ュ叿瀹氫箟锛氬弬鏁扮敤"瀛楁琛?鍐欙紝浜у嚭鏍囧噯 JSON Schema */
function makeTool({ name: toolName, description, fields = {}, run }) {
  const properties = {};
  const required = [];
  for (const [key, f] of Object.entries(fields)) {
    properties[key] = { type: f.type === 'boolean' ? 'boolean' : f.type === 'number' ? 'number' : 'string', description: f.description };
    if (f.required) required.push(key);
  }
  return {
    name: toolName,
    description,
    parameters: { type: 'object', properties, required, additionalProperties: false },
    // render 蹇呴』杩斿洖 content 鍧楁暟缁勶紝涓旂涓€涓弬鏁版槸宸ュ叿鍏ュ弬銆佺浜屼釜鎵嶆槸鎵ц缁撴灉锛?    // 瀹夸富 dsh-tools/lib/index.js 璋?render(exec.arguments, value)锛屽苟浼氬杩斿洖鐨?content 璋?.some()銆?    output: { schema: { type: 'string' }, render: (_args, v) => [{ type: 'text', text: String(v) }] },
    isConcurrencySafe: () => false,
    execute: async (args, execCtx) => run(args && typeof args === 'object' ? args : {}, execCtx || {}),
  };
}

function buildTools({ store, persist, stateOf, cfg, diag, peersOf, deriveDataDir: derive, tooLong: bad, LIMITS: lim, ensureDataDir: ensureDir }) {
  const ensure = (id) => {
    if (!store.sessions[id]) store.sessions[id] = normalizeState({ on: false, updatedAt: new Date().toISOString() });
    return store.sessions[id];
  };
  const touch = (st) => { st.updatedAt = new Date().toISOString(); };
  const idOf = (execCtx) => execCtx?.agent?.id || execCtx?.session?.id || '';

  return [
    makeTool({
      name: 'teaching_setup',
      description: '璁板綍杩欓棬璇剧殑璇鹃涓庢暀鏉愶紙瀛︾敓璇翠簡瀛︿粈涔堛€佺敤浠€涔堟潗鏂欐椂璋冪敤锛夛紝骞惰嚜鍔ㄧ‘瀹氳涔夎惤鐩樼洰褰曘€?,
      fields: {
        subject: { required: true, description: '璇鹃锛屽銆屾ā寮忚瘑鍒€嶃€屾眹缂栬瑷€銆? },
        material: { description: '鏁欐潗/鏉愭枡璇存槑锛屽銆屽惔淇濅繆 9绔燩PT銆嶃€岀帇鐖姐€婃眹缂栬瑷€銆嬬鍥涚増銆? },
        material_mode: { description: '鏁欐潗褰㈡€侊細textbook=鏈夌幇鎴?宸茬紪濂界殑鎴愪綋绯绘暀鏉愶紱outline=鍙湁绱犳潗銆佸彧鍑烘暀瀛﹀ぇ绾诧紙瀛︾敓鏇寸渷鏃堕棿鏃朵紭鍏?outline锛? },
        requirements: { description: '瀛︾敓瀵硅繖闂ㄨ鐨勮姹傦紙鑰冭瘯鐩爣銆佽繘搴︺€佽娉曞亸濂斤級锛屸墹300 瀛? },
      },
      run: (args, execCtx) => {
        const id = idOf(execCtx);
        if (!id) return '鎷夸笉鍒颁細璇?id锛屾湭鍋氫慨鏀广€?;
        const subject = String(args.subject || '').trim();
        const material = String(args.material || '').trim();
        const e = bad('璇鹃', subject, lim.subject) || (material ? bad('鏁欐潗', material, lim.material) : null);
        if (e) return e;
        if (!subject) return '鏈彁渚涜棰橈紝鏈仛浠讳綍淇敼銆?;
        const st = ensure(id);
        const prevSubject = st.subject || '';
        const subjectChanged = prevSubject !== subject;
        st.subject = subject;
        if (material) st.material = material;
        const mode = String(args.material_mode || '').trim();
        if (mode) {
          if (mode !== 'textbook' && mode !== 'outline') return 'material_mode 鍙兘鏄?textbook 鎴?outline銆?;
          st.materialMode = mode;
        }
        const req = String(args.requirements || '').trim();
        if (req) {
          const e2 = bad('瀛︾敓瑕佹眰', req, lim.requirements);
          if (e2) return e2;
          st.requirements = req;
        }
        const cwd = st.cwd || execCtx?.header?.cwd || '';
        const dir = derive(cwd, subject);
        let reused = '';
        if (dir) {
          // 鎺ュ姏淇濇姢锛氳棰樺悕琚敼鍐欙紙涓婂唽鈫掍笅鍐屻€佸鍔犱簡鎷彿娉ㄩ噴锛夋椂锛屽埆鍙﹀缓绌虹洰褰曟妸鍘嗗彶杩涘害鐢╂帀
          const guess = suggestDataDir(cwd, subject);
          if (guess && path.resolve(guess) !== path.resolve(dir)) {
            st.dataDir = guess;
            reused = `\n\n鈾?鏈伐浣滃尯宸叉湁鍚屼竴闂ㄨ鐨勮祫鏂欑洰褰曪紝宸茶嚜鍔ㄦ部鐢ㄣ€佷笉鍙﹀缓鏂扮洰褰曪細${guess}`;
          } else {
            st.dataDir = dir;
          }
        }
        // 鏂拌 / 鎹簡璇鹃 鈫?澶囪闂搁棬鍏充笂锛涗絾銆屽悓涓€闂ㄨ鎹釜鍙硶銆嶄笉绠楁崲璇撅紝涓嶉噸缃璇剧粨璁?        if (subjectChanged && normSubject(prevSubject) !== normSubject(subject)) st.prep = 'pending';
        // v0.10锛氭柊璇炬樉寮忚繘 briefing 闃舵锛坧hase='' 鐨勬棫鐘舵€佷粛鎸夎繘搴︽帹瀵硷紝鑰佽涓嶅彈褰卞搷锛?        if (!st.phase && (subjectChanged || !st.startedAt)) st.phase = 'briefing';
        touch(st);
        persist();
        const gate = st.prep === 'pending'
          ? '\n\n鉀?澶囪闂搁棬宸插叧涓婏細鍏堥棶娓呭洓椤瑰啀寮€璁测€斺€斺憼 鏁欐潗鍒版墜娌℃湁銆佺洰褰曢〉鐮侀綈涓嶉綈銆佺己鍝簺锛涒憽 鏈夋病鏈夊巻骞寸湡棰?璇曞嵎銆佸嚑濂椼€佸甫涓嶅甫绛旀锛涒憿 杩欓棬璇炬寜浠€涔堣矾绾胯蛋锛堢珷鈫掕妭鈫掔煡璇嗙偣澶х翰锛岀瓑瀛︾敓纭锛夛紱鈶?鑰冭瘯鏃ユ湡/棰樺瀷鍒嗗€?鑼冨洿銆傝惤瀹炲悗璋冪敤 teaching_prepare锛坈onfirmed: true锛夈€?
          : '';
        const modeText = st.materialMode === 'textbook' ? '鐜版垚鏁欐潗' : st.materialMode === 'outline' ? '鍙湁绱犳潗锛堝彧鍑哄ぇ绾诧級' : '鏈棶';
        const next = st.phase === 'briefing'
          ? '\n\n涓嬩竴姝ワ紙寮€璇炬祦绋嬶紝涓嶈璺筹級锛氬厛闂鐢熶笁浠朵簨鈥斺€斺憼 鏁欐潗褰㈡€侊細鏈夌幇鎴?宸茬紪濂界殑鎴愪綋绯绘暀鏉愶紙textbook锛夛紝杩樻槸鍙湁绱犳潗銆佸彧鍑烘暀瀛﹀ぇ绾诧紙outline锛夛紵鈶?鍏蜂綋瑕佹眰锛氳€冭瘯鐩爣銆佽繘搴︺€佽娉曞亸濂斤紱鈶?鐩綍鏍煎紡閫夊摢绉嶏紙绗琗绔?绗琘鑺?寰偣N 涓夌骇銆丩01 璁叉/寰偣 涓ょ骇銆佹垨鑷畾涔夛級銆傞棶瀹岀敤 teaching_prepare 纭澶囪銆?
          : '';
        return `宸茶褰曡棰樸€?{st.subject}銆?{st.material ? `锝滄暀鏉愩€?{st.material}銆峘 : ''}锝滄暀鏉愬舰鎬侊細${modeText}${st.requirements ? `锝滆姹傦細${st.requirements}` : ''}\n璧勬枡钀界洏鐩綍锛?{st.dataDir || '锛堟湭鍙栧埌鏈璇濆伐浣滅洰褰曪紝钀界洏鐩綍寰呭畾锛?}${reused}${gate}${next}`;
      },
    }),
    makeTool({
      name: 'teaching_prepare',
      description: '澶囪闂搁棬锛氭暀鏉愭暣鐞嗭紙鐩綍/椤电爜/缂洪〉锛夈€佹暀瀛﹁矾绾匡紙绔犺妭澶х翰锛夈€佺湡棰樿瘯鍗锋儏鍐点€佽€冭瘯淇℃伅鍥涢」閮借惤瀹炲悗璋冪敤锛宑onfirmed=true 鎵嶅厑璁稿紑濮嬭瑙ｃ€傚紑璇惧墠娌″瀹岃浼氫竴鐩存嫤鐫€锛屼笉璁歌鐭ヨ瘑鐐广€佷笉璁稿嚭棰樸€?,
      fields: {
        confirmed: { type: 'boolean', required: true, description: '澶囪鏄惁宸插畬鎴愶紙鍥涢」閮借惤瀹烇細鏁欐潗榻愪笉榻?/ 鐪熼鍑犲甯︿笉甯︾瓟妗?/ 绔犺妭鐩綍澶х翰 / 鑰冭瘯鏃ユ湡棰樺瀷鑼冨洿锛? },
        note: { description: '澶囪缁撹鎽樿锛堥€夊～锛屽銆屾暀鏉愰綈鍏紱鐪熼3濂楀惈绛旀锛涜矾绾垮凡纭锛涜€冭瘯1鏈?0鏃ワ紝閫夋嫨20+绠€绛?0+璁＄畻50銆嶏級锛屼細鍐欒繘璧勬枡鐩綍鐨?澶囪璁板綍.md' },
      },
      run: (args, execCtx) => {
        const id = idOf(execCtx);
        if (!id) return '鎷夸笉鍒颁細璇?id锛屾湭鍋氫慨鏀广€?;
        const st = ensure(id);
        if (!st.subject) return '杩樻病璁拌棰橈細鍏堣皟鐢?teaching_setup 璁颁笅璇鹃涓庢暀鏉愶紝鍐嶆潵澶囪銆?;
        const note = String(args.note || '').trim();
        if (args.confirmed === true) {
          const gaps = briefGapsOf(st);
          if (gaps.length) {
            return '澶囪杩樹笉鑳界‘璁わ紝鍏堣ˉ榻愶細' + gaps.join('锛?) + '銆俓n'
              + '锛堟暀鏉愬舰鎬佸繀椤婚棶娓咃細textbook=鏈夌幇鎴?宸茬紪濂界殑鎴愪綋绯绘暀鏉愶紱outline=鍙湁绱犳潗銆佸彧鍑烘暀瀛﹀ぇ绾层€備袱绉嶉兘绠楀璇撅紝浣嗕笉鑳界┖鐫€銆傦級';
          }
          st.prep = 'confirmed';
          st.phase = st.syllabus ? 'ready' : 'syllabus';
          touch(st);
          persist();
          if (note && st.dataDir) {
            try { fs.writeFileSync(path.join(st.dataDir, '澶囪璁板綍.md'), `# 澶囪璁板綍\n\n鏇存柊鏃堕棿锛?{new Date().toISOString()}\n\n${note}\n`, 'utf8'); } catch { /* 钀界洏澶辫触涓嶅奖鍝嶇姸鎬?*/ }
          }
          return `鉁?澶囪宸插畬鎴愶紝闂搁棬鎵撳紑銆備笅涓€姝ヤ笉鏄璇撅紝鏄啓鏁欏澶х翰锛歕n1) 鎸夊鐢熼€夌殑鏍煎紡缂栧啓澶х翰鍏ㄦ枃锛堟渶浣庝竴绾у繀椤诲彨銆屽井鐐广€嶏紝鎸夌礌鏉愬垪鍏級锛沑n2) 璋?teaching_syllabus锛坈ontent + mode锛変氦浣撴锛沑n3) 瀛︾敓鏄庣‘鍚屾剰鍚庡啀璋?teaching_syllabus锛坈onfirmed: true锛夌敓鎴愬紑璇惧洖鎵х爜銆?{note ? `\n澶囪缁撹锛?{note}` : ''}`;
        }
        st.prep = 'pending';
        touch(st);
        persist();
        return `鉀?澶囪鏈畬鎴愶紝闂搁棬鍏抽棴锛氳繖涓€杞笉璁歌鐭ヨ瘑鐐广€佷笉璁稿嚭棰樸€傛妸鍥涢」闂竻鈥斺€斺憼 鏁欐潗鐩綍/椤电爜/缂洪〉锛涒憽 鐪熼鍑犲甯︿笉甯︾瓟妗堬紱鈶?绔犫啋鑺傗啋鐭ヨ瘑鐐硅矾绾匡紱鈶?鑰冭瘯鏃ユ湡/棰樺瀷鍒嗗€?鑼冨洿銆俙;
      },
    }),
    makeTool({
      name: 'teaching_syllabus',
      description: '鎻愪氦鏁欏澶х翰锛氬厛鎸夊鐢熼€夌殑鏍煎紡鎶婂ぇ绾插叏鏂囧啓杩?content锛堟渶浣庝竴绾у繀椤诲彨銆屽井鐐广€嶏紝鎸夌礌鏉愬垪鍏級锛屾彃浠朵細浣撴锛涘鐢熸槑纭悓鎰忓悗鍐嶈皟涓€娆″苟甯?confirmed=true锛岀敓鎴愬紑璇惧洖鎵х爜銆傛病纭鍓嶄笉瑕佸甫 confirmed銆?,
      fields: {
        content: { required: true, description: '鏁欏澶х翰鍏ㄦ枃锛圡arkdown锛夛紝鎸夊鐢熼€夌殑鏍煎紡鍒嗙骇锛屾渶浣庝竴绾у彨寰偣' },
        mode: { description: '鐩綍鏍煎紡锛歝hapter=绗琗绔?绗琘鑺?寰偣N锛汱=L01 璁叉/寰偣锛沜ustom=鑷畾涔夛紙瀛︾敓鎸囧畾鐨勬牸寮忥級' },
        confirmed: { type: 'boolean', description: '瀛︾敓鏄惁宸茬粡鏄庣‘鍚屾剰杩欎唤澶х翰锛堝悓鎰忔墠 true锛? },
        force: { type: 'boolean', description: '浣撴涓嶉€氳繃銆佷絾瀛︾敓鍧氭寔瑕佽繖浠藉ぇ绾叉椂鎵嶅甫 true' },
      },
      run: (args, execCtx) => {
        const id = idOf(execCtx);
        if (!id) return '鎷夸笉鍒颁細璇?id锛屾湭鍋氫慨鏀广€?;
        const st = ensure(id);
        if (!st.subject) return '杩樻病璁拌棰橈細鍏?teaching_setup銆?;
        const content = String(args.content || '').trim();
        if (!content) return 'content 涓虹┖锛屾湭鍋氫慨鏀广€?;
        const e = bad('鏁欏澶х翰', content, lim.syllabusText);
        if (e) return e;
        const mode = String(args.mode || '').trim();
        if (mode && !['chapter', 'L', 'custom'].includes(mode)) return 'mode 鍙兘鏄?chapter / L / custom銆?;
        const check = checkSyllabusText(content);
        const failed = check.issues.length > 0;
        const phBefore = phaseOf(st);
        const wasConfirmed = !!(st.syllabus && st.syllabus.confirmedAt);
        // v0.10.2锛氬凡寮€璇剧殑璇鹃噸鎻愬ぇ绾茶淇濈暀纭鐘舵€佷笌鍥炴墽鐮併€傚師瀹炵幇姣忔鎻愪氦閮芥妸 confirmedAt 娓呯┖銆?        // 鍗翠笉鍥為€€ phase/receipt锛岀姸鎬佸ご鍥犳鏄剧ず銆屽緟瀛︾敓纭銆嶏紙鐪熸満锛歅ython d744c671锛宲hase=teaching銆?        // receipt=TM-WAX2锛宑onfirmedAt 鍗存槸绌猴級锛屽鐢熷拰妯″瀷閮戒互涓鸿繖闂ㄨ娌＄‘璁よ繃銆?        const keepConfirmed = wasConfirmed && phBefore === 'teaching';
        const revoked = !keepConfirmed && phBefore !== 'teaching' && wasConfirmed;
        if (failed && !args.force) {
          return '澶х翰浣撴娌¤繃锛屽厛鏀癸細\n- ' + check.issues.join('\n- ') + '\n锛堢‘瀹炶鎻愪氦锛屽甫 force: true锛?;
        }
        let file = st.syllabus && st.syllabus.path ? st.syllabus.path : '';
        if (st.dataDir) {
          try {
            fs.mkdirSync(st.dataDir, { recursive: true });
            file = path.join(st.dataDir, '鏁欏澶х翰.md');
            writeAtomic(file, content + '\n');
          } catch (err) { return '鍐欐暀瀛﹀ぇ绾插け璐ワ細' + (err && err.message ? err.message : String(err)); }
        }
        st.syllabus = {
          mode: mode || (st.syllabus && st.syllabus.mode) || 'chapter',
          path: file,
          microCount: check.micro,
          lineCount: check.lines,
          confirmedAt: keepConfirmed ? st.syllabus.confirmedAt : '',
          forced: failed && !!args.force,
        };
        if (!keepConfirmed && phBefore !== 'teaching') {
          // 澶х翰鏀逛簡銆佽杩樻病寮€锛氭棫鍥炴墽鐮佷綔搴燂紝鍥炲埌銆屽緟纭澶х翰銆嶏紝蹇呴』閲嶆柊纭锛坴0.10.2锛?          st.receipt = '';
          // 鍙湁鏈潵灏辫蛋鍦ㄥぇ绾查樁娈电殑璇炬墠鍥為€€锛涜繕鍦ㄥ璇撅紙briefing锛夌殑璇句粛鐢变笅闈㈢殑闃舵妫€鏌ユ嫤浣?          if (phBefore === 'syllabus' || phBefore === 'ready') st.phase = 'syllabus';
        }
        touch(st);
        persist();
        const head = `宸叉敹涓嬫暀瀛﹀ぇ绾诧紙${check.lines} 琛屻€?{check.micro} 澶勩€屽井鐐广€嶏級${file ? `锛屽凡鍐欏埌锛?{file}锛堝悓涓€闂ㄨ鍏辩敤杩欎竴浠斤紝鍚庢彁浜ょ殑瑕嗙洊锛塦 : ''}${st.syllabus.forced ? '锛涒殸锔?鏈繃浣撴锛屾槸鎸?force 寮烘帹鐨? : ''}${revoked ? '锛涒殸锔?澶х翰宸叉敼锛屼箣鍓嶇殑鍥炴墽鐮佷綔搴燂紝闇€瑕佸鐢熼噸鏂扮‘璁? : ''}銆俙;
        if (keepConfirmed) {
          return head + '鏈宸插紑璇撅紝澶х翰宸叉洿鏂帮紝纭鐘舵€佷笌鍥炴墽鐮佷繚鐣欍€?;
        }
        if (args.confirmed !== true) {
          return head + '\n浣撴閫氳繃銆傝鎶婂ぇ绾查噸鐐瑰垪缁欏鐢熺湅锛堝垎鍑犵骇銆佸叡鍑犱釜寰偣銆佹€庝箞鎺掞級锛屾槑纭棶涓€鍙ャ€岃繖浠藉ぇ绾插彲浠ュ悧锛熻涓嶈鏀规牸寮?澧炲垹鍐呭銆嶏紝绛夊鐢熻鍚屾剰鍐嶈皟 teaching_syllabus锛坈onfirmed: true锛夈€?;
        }
        if (phaseOf(st) !== 'syllabus') {
          return head + `\n浣嗗綋鍓嶉樁娈垫槸銆?{PHASE_TEXT[phaseOf(st)] || phaseOf(st)}銆嶏紝涓嶅湪寰呯‘璁ゅぇ绾诧紝鍏堣蛋瀹?teaching_prepare銆俙;
        }
        st.syllabus.confirmedAt = new Date().toISOString();
        st.receipt = newReceipt();
        st.phase = 'ready';
        touch(st);
        persist();
        return head + `\n鉁?瀛︾敓宸茬‘璁ゅぇ绾层€傚紑璇惧洖鎵х爜锛?{st.receipt}\n涓嬩竴姝ュ繀椤昏皟 teaching_start锛坮eceipt: ${st.receipt}锛夋墠绠楁寮忓紑璇俱€傛病璧板畬杩欎竴姝ワ紝涓嶈璁茶銆佷笉璁稿嚭棰樸€俙;
      },
    }),
    makeTool({
      name: 'teaching_start',
      description: '姝ｅ紡寮€璇撅細瀛︾敓鎶婂洖鎵х爜蹇电粰浣犱箣鍚庤皟鐢紝receipt 蹇呴』涓庣姸鎬侀噷鐨勪竴鑷淬€傚紑璇炬垚鍔熷悗闃舵鍙?teaching锛屾墠鍏佽璁茶涓庡嚭棰樸€?,
      fields: { receipt: { required: true, description: '瀛︾敓纭澶х翰鍚庢敹鍒扮殑鍥炴墽鐮侊紝褰㈠ TM-AB12' } },
      run: (args, execCtx) => {
        const id = idOf(execCtx);
        if (!id) return '鎷夸笉鍒颁細璇?id锛屾湭鍋氫慨鏀广€?;
        const st = ensure(id);
        const got = String(args.receipt || '').trim().toUpperCase();
        if (!st.receipt) return '杩樻病鏈夊洖鎵х爜锛氬厛 teaching_syllabus 浜ゅぇ绾层€佸鐢熺‘璁ゅ悗甯?confirmed: true 鐢熸垚鍥炴墽銆?;
        if (!got) return 'receipt 涓嶈兘涓虹┖銆?;
        if (got !== st.receipt) return `鍥炴墽鐮佷笉瀵癸紙鏀跺埌 ${got}锛屽簲涓?${st.receipt}锛夈€傝璁╁鐢熸牳瀵瑰悗閲嶈瘯锛涗笉瑕佺寽銆佷笉瑕佺粫杩囥€俙;
        st.phase = 'teaching';
        st.startedAt = st.startedAt || new Date().toISOString();
        st.on = true;
        touch(st);
        persist();
        return `鉁?姝ｅ紡寮€璇撅細${st.subject}銆傞樁娈?teaching锛屽彲浠ユ寜澶х翰璁茬涓€涓井鐐逛簡銆俓n姣忚瀹屼竴涓井鐐癸細鍏堝嚭 1 閬撳崱鐗囬€夋嫨棰橈紙棰樺共鍙啓涓枃銆佷唬鐮佹斁姝ｆ枃浠ｇ爜妗嗭級锛屽啀缁欑簿绠€鐗堟爣鍑嗗洖绛斻€俙;
      },
    }),
    makeTool({
      name: 'teaching_update',
      description: '鏇存柊鏁欏杩涘害锛氳瀹屼竴涓皬鑺備紶 finished_section + next_section锛堝綋鍓嶅皬鑺備細鑷姩鍒囧埌涓嬩竴鑺傦紝涓嶇敤鍐嶅崟鐙皟涓€娆★級锛涙暣绔犺瀹屼紶 finished_chapter + next_chapter锛涚敓鎴愪簡鏁欐潗浼?generated_chapter锛涘鐢熻鈥滆繖涓垜娌℃噦鈥濅紶 debt锛涘娴嬬瓟瀵逛紶 debt_resolved 閿€璐︼紙缂栧彿鎴栧叧閿瘝锛夛紱璁伴敊浜嗚浣滃簾浼?debt_dropped銆傝瀹屼竴灏忚妭銆佸瀹屼竴绔犮€侀攢璐︺€佸鐢熺粰鍑鸿繘搴︽椂閮借璋冪敤銆?,
      fields: {
        finished_section: { description: '鍒氳瀹岀殑灏忚妭锛堜細璁板叆宸插娓呭崟锛屽苟鎶婂綋鍓嶅皬鑺傝嚜鍔ㄥ垏鍒?next_section锛? },
        next_section: { description: '涓嬩竴灏忚妭锛堣瀹屽綋鍓嶅皬鑺傚悗鎺ュ畠锛? },
        current_section: { description: '褰撳墠姝ｅ湪璁茬殑灏忚妭' },
        learned_section: { description: '鍒氳瀹岀殑灏忚妭锛堟棫鍙傛暟鍚嶏紝绛変环浜?finished_section锛? },
        progress: { description: '褰撳墠绔犲悕锛屽銆岀2绔?Unit 2 Hobbies銆嶁€斺€斿彧鍐欑珷鍚嶏紝涓嶈濉炲彊杩? },
        finished_chapter: { description: '鏁寸珷瀛﹀畬鐨勭珷锛屽銆岀5绔犮€嶏紙浼氭竻绌哄綋鍓?涓嬩竴灏忚妭骞惰鍏ュ瀹屾竻鍗曪級' },
        generated_chapter: { description: '宸茬敓鎴愭暀鏉愮殑绔狅紝濡傘€岀2绔犮€? },
        next_chapter: { description: '涓嬩竴绔狅紝濡傘€岀6绔犮€? },
        debt: { description: '瑕佽涓嬫潵鐨勪竴鏉℃瑺璐︼紙瀛︾敓娌″惉鎳傘€侀渶瑕佷箣鍚庤ˉ鐨勭偣锛? },
        debt_resolved: { description: '宸茶ˉ涓婄殑娆犺处锛氫紶缂栧彿锛堝 3锛夋垨鍏抽敭璇嶏紝绛斿澶嶆祴鍚庨攢璐? },
        debt_dropped: { description: '浣滃簾鐨勬瑺璐︼細浼犵紪鍙锋垨鍏抽敭璇嶏紙姣斿鍙戠幇璁伴敊浜嗐€佹垨杩欐潯宸茬粡涓嶉渶瑕侊級' },
        debt_note: { description: '閿€璐?浣滃簾鐨勫娉紙閫夊～锛屽銆屽娴嬬瓟瀵癸紝鍙ュ瓙鏀瑰浜嗐€嶏級' },
        force: { type: 'boolean', description: '鏀剁珷鏃跺己鍒惰烦杩囥€岀珷鏈€诲涔犳枃浠跺繀椤诲瓨鍦ㄣ€嶇殑妫€鏌ワ紙纭疄涓嶉渶瑕佹€诲涔犳椂鎵嶇敤锛? },
      },
      run: (args, execCtx) => {
        const id = idOf(execCtx);
        if (!id) return '鎷夸笉鍒颁細璇?id锛屾湭鍋氫慨鏀广€?;
        const st = ensure(id);
        const out = [];
        const finished = String(args.finished_section || args.learned_section || '').trim();
        const nextSec = String(args.next_section || '').trim();
        const curSec = String(args.current_section || '').trim();
        const progress = String(args.progress || '').trim();
        const finCh = String(args.finished_chapter || '').trim();
        const genCh = String(args.generated_chapter || '').trim();
        const nextCh = String(args.next_chapter || '').trim();
        const debt = String(args.debt || '').trim();

        if (curSec) {
          const e = bad('褰撳墠灏忚妭', curSec, lim.section);
          if (e) return e;
          st.currentSection = curSec;
          out.push(`褰撳墠灏忚妭锛?{curSec}`);
        }
        if (finished) {
          const e = bad('灏忚妭', finished, lim.section);
          if (e) return e;
          // v0.10锛氬皬鑺傝瀹屽繀椤绘湁璇ヨ妭澶嶄範璧勬枡钀界洏锛屽惁鍒欎笉璁歌銆岃瀹屻€?          if (st.dataDir && !args.force) {
            const safe = String(finished).replace(/[\\/:*?"<>|]/g, '-').replace(/\s+/g, ' ').trim().slice(0, 80);
            const file = path.join(st.dataDir, `${safe}-澶嶄範璧勬枡.md`);
            if (!fs.existsSync(file)) {
              return `鍏堝埆璁般€岃瀹屻€嶏細璧勬枡鐩綍閲屾病鏈夈€?{safe}-澶嶄範璧勬枡.md銆嶃€俓n`
                + '涓€涓皬鑺傝瀹岋紝瑕佹妸璇ヨ妭鐭ヨ瘑鐐规€荤粨/渚嬮/鏄撻敊鐐瑰啓鎴愬涔犺祫鏂欏啀璁拌处锛涘啓濂介噸璇曘€傜‘瀹炰笉闇€瑕侊紝灏卞啀璋冧竴娆″苟甯?force: true銆?;
            }
          }
          if (!st.learnedSections.includes(finished)) st.learnedSections.push(finished);
          out.push(`璁插畬锛?{finished}`);
          if (!args.learned_section || args.finished_section) {
            // 鏂拌涔夛細璁插畬涓€鑺傝嚜鍔ㄦ帹杩涘埌涓嬩竴鑺?            st.currentSection = nextSec && !sameSection(nextSec, finished) ? nextSec : '';
            st.nextSection = '';
            if (st.currentSection) out.push(`褰撳墠灏忚妭鑷姩鍒囧埌锛?{st.currentSection}`);
          }
        }
        if (nextSec && args.finished_section) {
          // 宸插湪涓婇潰澶勭悊锛堜綔涓鸿嚜鍔ㄦ帹杩涚洰鏍囷級
        } else if (nextSec) {
          const e = bad('涓嬩竴灏忚妭', nextSec, lim.section);
          if (e) return e;
          st.nextSection = nextSec;
          if (!st.currentSection) st.currentSection = nextSec;
          out.push(`涓嬩竴灏忚妭锛?{nextSec}`);
        }
        if (progress) {
          const e = bad('褰撳墠绔?, progress, lim.chapter);
          if (e) return e;
          st.chapter = progress;
          out.push(`褰撳墠绔狅細${progress}`);
        }
        if (finCh) {
          const e = bad('绔犲悕', finCh, lim.chapter);
          if (e) return e;
          const review = hasChapterReview(st, finCh);
          if (review === false && !args.force) {
            return `鍏堝埆鏀剁珷锛氳祫鏂欑洰褰曢噷娌℃湁銆?{chapterNo(finCh) ? `绗?{chapterNo(finCh)}绔燻 : finCh}-鎬诲涔?md銆嶃€俓n`
              + '鏁寸珷璁插畬瑕佸厛鎶婂悇灏忚妭澶嶄範璧勬枡鍚堝苟鎴愭暣绔犳€诲涔犲啀鏀剁珷锛涘啓濂藉悗閲嶈瘯銆傜‘瀹炰笉瑕佹€诲涔狅紝灏卞啀璋冧竴娆″苟甯?force: true銆?;
          }
          if (!st.learnedChapters.includes(finCh)) st.learnedChapters.push(finCh);
          st.currentSection = '';
          st.nextSection = '';
          out.push(`瀛﹀畬涓€绔狅細${finCh}锛堝皬鑺傝繘搴﹀凡娓呯┖锛塦);
          if (review) out.push('宸茬‘璁ょ珷鏈€诲涔犳枃浠跺瓨鍦?);
          else if (review === false) out.push('force锛氳烦杩囦簡绔犳湯鎬诲涔犳鏌?);
          else out.push('娌℃湁璧勬枡钀界洏鐩綍锛屾棤娉曟牎楠屾€诲涔犳枃浠?);
        }
        if (genCh) {
          const e = bad('绔犲悕', genCh, lim.chapter);
          if (e) return e;
          if (!st.generatedChapters.includes(genCh)) st.generatedChapters.push(genCh);
          out.push(`宸茬敓鎴愭暀鏉愶細${genCh}`);
        }
        if (nextCh) {
          const e = bad('涓嬩竴绔?, nextCh, lim.chapter);
          if (e) return e;
          st.nextChapter = nextCh;
          out.push(`涓嬩竴绔狅細${nextCh}`);
        }
        if (debt) {
          if (openDebts(st).length >= lim.debtsMax) return `鏈攢娆犺处宸叉弧锛?{lim.debtsMax} 鏉★級锛氬厛澶嶆祴閿€璐︼紝鎴栦綔搴熶笉閲嶈鐨勫啀璁般€俙;
          const e = bad('娆犺处', debt, lim.debt);
          if (e) return e;
          const item = pushDebt(st, debt);
          out.push(`娆犺处 #${item.id}锛?{debt}`);
        }
        const resKey = String(args.debt_resolved || '').trim();
        if (resKey) {
          const d = findDebt(st, resKey);
          if (!d) return `娌℃壘鍒版瑺璐︺€?{resKey}銆嶏紝鏈仛淇敼銆俙;
          if (d.status !== 'open') return `娆犺处 #${d.id} 宸叉槸銆?{DEBT_STATUS_TEXT[d.status] || d.status}銆嶏紝鏈仛淇敼銆俙;
          closeDebt(st, d, 'resolved', String(args.debt_note || '').trim());
          out.push(`宸查攢璐?#${d.id}锛?{d.text}`);
        }
        const dropKey = String(args.debt_dropped || '').trim();
        if (dropKey) {
          const d = findDebt(st, dropKey);
          if (!d) return `娌℃壘鍒版瑺璐︺€?{dropKey}銆嶏紝鏈仛淇敼銆俙;
          if (d.status !== 'open') return `娆犺处 #${d.id} 宸叉槸銆?{DEBT_STATUS_TEXT[d.status] || d.status}銆嶏紝鏈仛淇敼銆俙;
          closeDebt(st, d, 'dropped', String(args.debt_note || '').trim());
          out.push(`宸蹭綔搴?#${d.id}锛?{d.text}`);
        }
        healState(st);
        if (!out.length) return '娌℃湁闇€瑕佹洿鏂扮殑瀛楁銆?;
        touch(st);
        persist();
        // 澶囪娌″畬鎴愬氨璁拌繘搴?= 杈硅杈规瑺璐︺€備笉鎷︼紙鐢ㄦ埛鍙兘涓€旀墠寮€鍚級锛屼絾姣忔璁拌处閮芥彁閱掍竴娆?        const gateWarn = prepStateOf(st) === 'pending'
          ? '\n\n鈿狅笍 杩欓棬璇捐繕娌″畬鎴愬璇撅紙鏁欐潗鏁寸悊 / 鏁欏璺嚎 / 璇曞嵎鎯呭喌锛夈€傚紑璁插墠鍏堣ˉ榻愶紝琛ュ畬璋?teaching_prepare锛坈onfirmed: true锛夈€?
          : '';
        return out.join('\n') + gateWarn;
      },
    }),
    makeTool({
      name: 'teaching_exam',
      description: '璁板綍鑰冭瘯淇℃伅锛氳€冭瘯鏃ユ湡銆侀鍨嬩笌鍒嗗€笺€佽€冭瘯鑼冨洿銆佹墜涓婃湁鍑犲鐪熼銆傚璇炬椂闂埌杩欏洓椤规椂璋冪敤銆?,
      fields: {
        date: { description: '鑰冭瘯鏃ユ湡锛屽 2026-01-10' },
        types: { description: '棰樺瀷涓庡垎鍊硷紝濡傘€岄€夋嫨20+绠€绛?0+璁＄畻50銆? },
        scope: { description: '鑰冭瘯鑼冨洿/鑰佸笀鍒掔殑閲嶇偣' },
        papers: { description: '鐪熼鎯呭喌锛屽銆屽巻骞?濂楋紝2濂楀甫绛旀銆? },
      },
      run: (args, execCtx) => {
        const id = idOf(execCtx);
        if (!id) return '鎷夸笉鍒颁細璇?id锛屾湭鍋氫慨鏀广€?;
        const st = ensure(id);
        const parts = [args.date, args.types, args.scope, args.papers].map((v) => String(v || '').trim());
        if (!parts.some(Boolean)) return '娌℃湁鎻愪緵浠讳綍鑰冭瘯淇℃伅銆?;
        if (parts[0]) st.examDate = parts[0];
        if (parts[1]) st.examTypes = parts[1];
        if (parts[2]) st.examScope = parts[2];
        if (parts[3]) st.examPapers = parts[3];
        touch(st);
        persist();
        const d = daysUntil(st.examDate);
        return `宸茶褰曡€冭瘯淇℃伅锛氭棩鏈熴€?{st.examDate || '-'}銆?{d === null ? '' : `锛堣繕鏈?${d} 澶╋級`}锝滈鍨嬨€?{st.examTypes || '-'}銆嶏綔鑼冨洿銆?{st.examScope || '-'}銆嶏綔鐪熼銆?{st.examPapers || '-'}銆峘;
      },
    }),
    makeTool({
      name: 'teaching_mistake',
      description: '璁颁竴鏉￠敊棰橈細瀛︾敓绛旈敊鏃惰皟鐢ㄣ€俵ayer 瑕佹寚鍑洪敊鍦ㄥ摢涓€灞傦紙姒傚康/鎺ㄧ悊/璁版硶/璁＄畻/绮楀績锛夆€斺€旈敊灞傛瘮閿欓鏁版洿閲嶈銆傛槑缁嗚嚜鍔ㄨ拷鍔犲埌璧勬枡钀界洏鐩綍鐨?閿欓鏈?md銆?,
      fields: {
        topic: { description: '鐭ヨ瘑鐐癸紝濡傘€岀涓変汉绉板崟鏁?-es銆嶆垨銆宨f 宓屽鍒嗘敮銆? },
        question: { description: '棰樼洰鍘熸枃锛堢畝鐭級' },
        my_answer: { description: '瀛︾敓鐨勭瓟妗? },
        correct: { description: '姝ｇ‘绛旀' },
        cause: { description: '閿欏洜锛堜竴鍙ヨ瘽锛屽銆屾妸鐗规畩鐤戦棶鍙ュ綋涓€鑸枒闂彞銆嶏級' },
        layer: { description: '閿欏湪鍝竴灞傦細姒傚康 / 鎺ㄧ悊 / 璁版硶 / 璁＄畻 / 绮楀績' },
      },
      run: (args, execCtx) => {
        const id = idOf(execCtx);
        if (!id) return '鎷夸笉鍒颁細璇?id锛屾湭璁板綍銆?;
        const st = ensure(id);
        const topic = String(args.topic || '').trim();
        const question = String(args.question || '').trim();
        if (!topic && !question) return '鑷冲皯鎻愪緵 topic 鎴?question锛屽惁鍒欒涓嶄笅鏉ャ€?;
        const m = {
          topic: topic.slice(0, 40),
          question,
          myAnswer: String(args.my_answer || '').trim(),
          correct: String(args.correct || '').trim(),
          cause: String(args.cause || '').trim(),
          layer: String(args.layer || '').trim(),
        };
        addMistake(st, m);
        const file = writeMistakeNote(st, m);
        touch(st);
        persist();
        const layerText = m.layer && MISTAKE_LAYERS.includes(m.layer) ? m.layer : '鏈垎灞?;
        let warn = '';
        if (file) {
          try {
            const rows = (fs.readFileSync(file, 'utf8').match(/^\| \d{4}-/gm) || []).length;
            if (rows < st.mistakeStats.total) {
              warn = `\n鈿狅笍 閿欓鏈彧鎵惧埌 ${rows} 琛岋紝鐘舵€侀噷璁扮潃 ${st.mistakeStats.total} 鏉♀€斺€旀枃浠跺彲鑳借鏁翠唤瑕嗙洊杩囥€備互鍚庡彧鍑嗙敤 teaching_mistake 杩藉姞锛屼笉瑕佹墜鍐欒鐩栨暣浠介敊棰樻湰銆俙;
            }
          } catch { /* 璇讳笉浜嗗氨绠椾簡 */ }
        }
        return `宸茶閿欓锛?{layerText}锛夛細${m.topic || m.question}${file ? `\n鏄庣粏宸茶拷鍔狅細${file}` : '\n锛堣繕娌℃湁璧勬枡钀界洏鐩綍锛屾殏鍙鍦ㄧ姸鎬侀噷锛?}${warn}`;
      },
    }),
    makeTool({
      name: 'teaching_note_path',
      description: '鏌ヨ鏈細璇濈殑璧勬枡钀界洏鐩綍锛堣涔変笌澶嶄範璧勬枡鍐欏埌鍝噷锛夈€傚噯澶囧啓璁蹭箟鍓嶈皟鐢ㄤ竴娆★紝鎷垮埌纭垏璺緞銆?,
      fields: {},
      run: (_args, execCtx) => {
        const id = idOf(execCtx);
        if (!id) return '鎷夸笉鍒颁細璇?id銆?;
        const st = store.sessions[id];
        if (!st) return '鏈細璇濊繕娌℃湁鏁欏鐘舵€侊細鍏堣皟鐢?teaching_setup 璁板綍璇鹃銆?;
        const cwd = st.cwd || execCtx?.header?.cwd || '';
        if (ensureDir(st, cwd)) persist();
        if (!st.dataDir) return '杩樻病鏈夎祫鏂欒惤鐩樼洰褰曪細鍏堣缃棰橈紙teaching_setup锛夛紝鎴栧憡璇夋垜鏈璇濈殑宸ヤ綔鐩綍銆?;
        // v0.10锛氱洰褰曞彲鑳藉彧瀛樺湪浜庣姸鎬侀噷锛坋nsureDataDir 鍙?閲囩敤宸插瓨鍦ㄧ洰褰?锛夛紝杩欓噷鐪熷缓鍑烘潵
        try { fs.mkdirSync(st.dataDir, { recursive: true }); } catch (err) {
          return '璧勬枡鐩綍瀛樺湪浣嗕笉鍙啓锛? + st.dataDir + '锛? + (err && err.message ? err.message : String(err)) + '锛?;
        }
        return st.dataDir;
      },
    }),
    makeTool({
      name: 'teaching_toggle',
      description: '寮€鍚?鍏抽棴鏁欏笀妯″紡銆傚鐢熻姹傚紑鍚椂蹇呴』璋冪敤鏈伐鍏凤紝涓嶈兘鍙ｅご瀹ｇО宸插紑鍚紱杩斿洖鍊煎氨鏄瀵瑰鐢熻鐨勫洖鎵с€?,
      fields: { on: { type: 'boolean', required: true, description: 'true=寮€鍚紝false=鍏抽棴' } },
      run: (args, execCtx) => {
        const id = idOf(execCtx);
        if (!id) return '鎷夸笉鍒颁細璇?id锛屾湭鍋氫慨鏀广€?;
        const st = ensure(id);
        st.on = args.on === true;
        if (st.on) {
          if (!st.phase && st.subject) st.phase = 'briefing';
          touch(st);
          persist();
          return `鉁?鏁欏笀妯″紡宸插紑鍚紙state: on=true锛屼細璇?${shortId(id)}锛夈€俙
            + `${st.subject ? `璇鹃銆?{st.subject}銆嶏紝褰撳墠闃舵銆?{PHASE_TEXT[phaseOf(st)] || phaseOf(st)}銆峘 : '杩樻病鏈夎棰橈細鍏堥棶瀛︾敓瀛︿粈涔堣銆佺敤浠€涔堟暀鏉?绱犳潗'}銆俓n`
            + '璇锋妸杩欐鍘熸牱杞堪缁欏鐢燂紝涓嶈鑷鍔犳垙锛涙病璧板埌 teaching 闃舵涓嶈璁茶銆佷笉璁稿嚭棰樸€?;
        }
        touch(st);
        persist();
        return '鉁?鏁欏笀妯″紡宸插叧闂紙state: on=false锛夈€傚彲浠ユ甯稿洖绛旓紝涓嶅啀鎸夋暀瀛﹁绋嬭蛋銆?;
      },
    }),
  ];
}



