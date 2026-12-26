// Mức độ của từng bài, khoá theo slug trong exercises.json. Để riêng vì nhập lại thư viện sẽ ghi đè exercises.json.
export type Level = 'beginner' | 'intermediate' | 'expert';

export const LEVELS: Record<Level, string> = { beginner: 'Người mới', intermediate: 'Trung cấp', expert: 'Nâng cao' };

/** Giữ nguyên trường "level" của https://github.com/yuhonas/free-exercise-db (The Unlicense), ghép từng bài theo động tác. */
const SOURCE: Record<Level, string> = {
  beginner: `back-extension band-pull-apart banded-glute-bridge banded-monster-walk banded-squat barbell-row shrug battle-ropes bench-dip bench-press bicep-curl
    bicycle-crunch bodyweight-squat cable-crunch cable-curl cable-fly cable-front-raise cable-lateral-raise cable-pull-through cable-rear-delt-fly
    cable-standing-hip-adduction cable-woodchop captains-chair-knee-raise close-grip-bench-press close-grip-lat-pulldown concentration-curl crunch
    dead-bug decline-bench-press decline-dumbbell-press donkey-kick dumbbell-bench-press dumbbell-bent-over-row dumbbell-fly
    dumbbell-overhead-tricep-extension seated-dumbbell-press dumbbell-shrug dumbbell-side-bend dumbbell-sumo-squat ez-bar-curl flutter-kick front-raise
    glute-bridge goblet-squat hack-squat hammer-curl heel-tap high-knees hip-abduction-machine hip-adduction-machine incline-bench-press
    incline-dumbbell-curl incline-dumbbell-press incline-push-up inverted-row jumping-jack lateral-raise leg-extension leg-press leg-press-calf-raise
    lying-leg-curl machine-chest-press machine-row machine-shoulder-press mountain-climber one-arm-dumbbell-row overhead-press overhead-tricep-extension
    pallof-press pec-deck plank preacher-curl push-up reverse-crunch reverse-curl reverse-pec-deck rope-hammer-curl rope-tricep-pushdown scapular-pull-up
    seated-row seated-calf-raise seated-knee-tuck seated-leg-curl side-plank single-arm-dumbbell-tricep-extension single-leg-glute-bridge
    smith-machine-bench-press smith-machine-squat spider-curl stability-ball-hamstring-curl standing-calf-raise standing-dumbbell-press
    straight-arm-pulldown superman t-bar-row toe-touch trap-bar-deadlift tricep-kickback tricep-pushdown upright-row wide-push-up wide-grip-lat-pulldown
    wrist-curl wrist-extension`,
  intermediate: `ab-wheel arnold-press barbell-glute-bridge barbell-hip-thrust barbell-squat burpee cable-kickback chest-dip deadlift diamond-push-up donkey-calf-raise
    drag-curl face-pull front-squat good-morning incline-cable-fly jump-rope jump-squat rack-pull reverse-hyperextension reverse-lunge romanian-deadlift
    russian-twist step-up sumo-deadlift dumbbell-skull-crusher weighted-pull-up`,
  expert: `handstand-push-up hanging-leg-raise push-press`,
};

/** Nguồn có xếp nhưng app nâng lên một mức: nguồn để kéo xà, chống xà kép là "beginner", quá sức người mới tập ở nhà. */
const CHANGED: Record<Level, string> = {
  beginner: '',
  intermediate: `pull-up chin-up neutral-grip-pull-up dip decline-push-up explosive-push-up v-up bulgarian-split-squat smith-machine-bulgarian-split-squat`,
  expert: `nordic-hamstring-curl`,
};

/** Nguồn không có bài tương ứng, app tự xếp theo bài gần nhất và sức cần để giữ đúng động tác. Chưa có chuyên gia duyệt. */
const OWN: Record<Level, string> = {
  beginner: `active-hang assisted-chin-up assisted-dip assisted-pull-up banded-clamshell banded-dead-bug banded-donkey-kick banded-face-pull banded-fire-hydrant
    banded-frog-pump banded-hip-thrust banded-kickback banded-lat-pulldown banded-lateral-walk banded-pallof-press banded-row banded-seated-hip-abduction
    banded-standing-hip-abduction banded-woodchop bear-crawl bear-plank belt-squat bent-over-rear-delt-raise bird-dog cable-pallof-hold
    cable-standing-hip-abduction calf-raise chair-dip chest-supported-row clamshell crab-walk curtsy-lunge dead-hang doorway-row dumbbell-glute-bridge
    dumbbell-hip-thrust dumbbell-romanian-deadlift dumbbell-sumo-deadlift fast-feet fire-hydrant forward-lunge frog-pump glute-bridge-march
    glute-focused-back-extension half-burpee half-kneeling-pallof-press heel-elevated-goblet-squat inchworm kettlebell-romanian-deadlift knee-push-up
    landmine-squat lat-pulldown lateral-lunge lateral-shuffle lying-leg-raise machine-glute-kickback machine-lateral-raise prone-t-raise prone-y-raise
    rear-delt-fly reverse-snow-angel scapular-push-up seal-jack side-lying-hip-abduction side-lying-leg-raise single-arm-cable-row
    smith-machine-hip-thrust smith-machine-romanian-deadlift smith-machine-split-squat split-squat squat-thrust superman-hold towel-row wall-push-up
    wall-sit`,
  intermediate: `assisted-pistol-squat barbell-skull-crusher copenhagen-plank cossack-squat decline-sit-up deficit-reverse-lunge dumbbell-curtsy-lunge
    dumbbell-lateral-lunge front-foot-elevated-split-squat hanging-knee-raise hindu-push-up hip-airplane hollow-body-hold hollow-rock kettlebell-swing
    landmine-press landmine-romanian-deadlift lying-hamstring-walkout meadows-row negative-pull-up pendlay-row pike-push-up plank-jack plank-shoulder-tap
    push-up-shoulder-tap side-plank-hip-dip single-dumbbell-skullcrusher single-leg-box-squat single-leg-calf-raise single-leg-romanian-deadlift
    skater-hop smith-machine-reverse-lunge sprawl step-down towel-hamstring-curl walking-lunge weighted-chin-up weighted-dip weighted-push-up
    weighted-russian-twist`,
  expert: `archer-push-up commando-pull-up dragon-flag feet-elevated-pike-push-up l-sit-hold l-sit-pull-up pistol-squat shrimp-squat sissy-squat skater-squat
    towel-pull-up typewriter-push-up wall-handstand-push-up wall-walk`,
};

/** Cặp [slug, mức] của mọi danh sách ở trên. */
export const LISTED = [SOURCE, CHANGED, OWN].flatMap((o) => (Object.keys(LEVELS) as Level[]).flatMap((l) => o[l].split(/\s+/).filter(Boolean).map((slug) => [slug, l] as const)));
const LEVEL = new Map(LISTED);

export const levelOf = (slug: string) => LEVEL.get(slug)!;

const ORDER = Object.keys(LEVELS) as Level[];
export const isAbove = (a: Level, b: Level) => ORDER.indexOf(a) > ORDER.indexOf(b);
export const nextLevel = (l: Level): Level | undefined => ORDER[ORDER.indexOf(l) + 1];
