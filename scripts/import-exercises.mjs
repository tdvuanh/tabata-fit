// Nhập thư viện bài tập từ bryllim/workout-guide (ảnh CC BY-SA 4.0, code MIT).
// Cách dùng: git clone --depth 1 https://github.com/bryllim/workout-guide /tmp/wg
//            node scripts/import-exercises.mjs /tmp/wg
// Ra: src/lib/exercises.json + public/exercises/<slug>/{1,2,3}.svg
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { optimize } from 'svgo';

const src = process.argv[2];
if (!src) throw new Error('Thiếu đường dẫn tới repo workout-guide');
const pkg = join(src, 'packages/workout-guide');
const manifest = JSON.parse(readFileSync(join(pkg, 'manifest.json'), 'utf8'));

// Tên gốc trùng tên quen dùng cho bài không tạ ("Squat" trong set là squat tay không), nên bài tạ đòn mang tên riêng.
const RENAME = { squat: 'Barbell Squat', 'hip-thrust': 'Barbell Hip Thrust', 'skull-crusher': 'Barbell Skull Crusher' };
const all = manifest.map((e) => (RENAME[e.slug] ? { ...e, slug: `barbell-${e.slug}`, name: RENAME[e.slug] } : e));

// Bỏ bánh tạ rời, bài giãn cơ, bài tính quãng đường. "Leg Curl" của nguồn trùng cả hình lẫn cách tập với "Lying Leg Curl".
const SKIP_EQUIP = new Set(['Plate']), SKIP = new Set(['leg-curl']);
const CARDIO_OK = new Set(['jump-rope', 'battle-ropes']);
const keep = (e) => !e.isStretch && e.exerciseType !== 'distance_duration' && !SKIP_EQUIP.has(e.equipment) && !SKIP.has(e.slug)
  && (e.equipment !== 'Cardio' || CARDIO_OK.has(e.slug));

// Nguồn ghi "Bodyweight" (hoặc gộp chung) cho những bài thật ra phải có đồ, để vậy thì lọc "Không dụng cụ" ra cả kéo xà.
const EQUIP = {
  'Pull-up Bar': ['pull-up', 'chin-up', 'neutral-grip-pull-up', 'weighted-pull-up', 'weighted-chin-up', 'hanging-leg-raise', 'inverted-row', 'towel-pull-up'],
  'Dip Bars': ['dip', 'chest-dip', 'weighted-dip', 'l-sit-hold'],
  Bench: ['back-extension', 'glute-focused-back-extension', 'dragon-flag'],
  'Ab Wheel': ['ab-wheel'], Plate: ['weighted-push-up'], 'Jump Rope': ['jump-rope'], 'Battle Ropes': ['battle-ropes'],
};
const equipFix = Object.fromEntries(Object.entries(EQUIP).flatMap(([k, slugs]) => slugs.map((s) => [s, k])));

// Bài đốt mỡ / toàn thân, xếp vào nhóm "Toàn thân" dù cơ chính ghi là chân hay bụng
const FULLBODY = new Set(['burpee', 'half-burpee', 'squat-thrust', 'sprawl', 'high-knees', 'jumping-jack', 'seal-jack', 'skater-hop',
  'lateral-shuffle', 'fast-feet', 'mountain-climber', 'plank-jack', 'bear-crawl', 'crab-walk', 'inchworm', 'jump-rope', 'battle-ropes', 'kettlebell-swing']);
const CORE = new Set(['Core', 'Lower Back', 'Mobility']);
const LEGS = new Set(['Glutes', 'Quads', 'Hamstrings', 'Legs', 'Calves', 'Adductors', 'Hips']);
const group = (e) => FULLBODY.has(e.slug) || e.primaryMuscle === 'Posterior Chain' ? 'fullbody'
  : CORE.has(e.primaryMuscle) ? 'core' : LEGS.has(e.primaryMuscle) ? 'legs' : 'upper';

// Ảnh hiện tối đa ~300px trên khung 512 nên toạ độ làm tròn tới số nguyên vẫn không thấy khác, file nhỏ còn khoảng 1/4.
const shrink = (svg) => optimize(svg, { floatPrecision: 0, multipass: true }).data;

const out = join('public/exercises');
rmSync(out, { recursive: true, force: true });
const list = all.filter(keep).sort((a, b) => a.name.localeCompare(b.name));
let bytes = 0;
for (const e of list) {
  mkdirSync(join(out, e.slug), { recursive: true });
  for (const f of e.frames) {
    const svg = shrink(readFileSync(join(pkg, f.path), 'utf8'));
    bytes += svg.length;
    writeFileSync(join(out, e.slug, `${f.index}.svg`), svg);
  }
}
copyFileSync(join(src, 'LICENSE-ASSETS'), join(out, 'LICENSE-ASSETS.txt'));

const json = list.map((e) => ({ slug: e.slug, name: e.name, group: group(e), muscle: e.primaryMuscle, secondary: e.secondaryMuscles, equipment: equipFix[e.slug] ?? e.equipment, timed: e.exerciseType === 'duration' }));
writeFileSync('src/lib/exercises.json', JSON.stringify(json) + '\n');
console.log(`${list.length} bài tập, ${(bytes / 1024 / 1024).toFixed(1)} MB ảnh`);
