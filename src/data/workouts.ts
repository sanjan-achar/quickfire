import type {
  ExerciseDef,
  LevelConfig,
  LevelNumber,
  Modifiers,
  ResolvedExercise,
  RoadmapPhase,
  WarmupMove,
  WorkoutDayDef,
} from '../types';

export const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

export const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
export const WEEKDAYS_LETTER = ['S', 'M', 'T', 'W', 'T', 'F', 'S'] as const;

export const LEVELS: Record<LevelNumber, LevelConfig> = {
  1: { level: 1, label: 'Light', mult: 0.8, calPerMin: 5.5, description: 'Habit builder · joint-friendly pace' },
  2: { level: 2, label: 'Easy', mult: 1.0, calPerMin: 6.5, description: 'Baseline volume · clean steady reps' },
  3: { level: 3, label: 'Normal', mult: 1.25, calPerMin: 7.8, description: 'Moderate challenge · rhythmic flow' },
  4: { level: 4, label: 'Hard', mult: 1.5, calPerMin: 9.0, description: 'High density · strong conditioning' },
  5: { level: 5, label: 'Advanced', mult: 1.8, calPerMin: 10.5, description: 'Peak output · athletic intensity' },
};

export const REST_PRESETS = [
  { value: 0, label: 'Open', shortLabel: 'Open' },
  { value: 60, label: '60s', shortLabel: '60s' },
  { value: 45, label: '45s', shortLabel: '45s' },
  { value: 30, label: '30s', shortLabel: '30s' },
] as const;

/**
 * Curated 7-Day DAREBEE Quickfire-inspired bodyweight split.
 * Friday (Day 5) is deliberately distinct from Monday (Day 1).
 * All pushups/pullups/hard planks carry beginner-friendly `noPushups` alternatives.
 */
export const WORKOUTS: WorkoutDayDef[] = [
  {
    dayNum: 1,
    title: 'Full Body Strength',
    short: 'Strength A',
    focusTag: 'Strength',
    subtitle: 'Balanced push, legs & posture. Aim for 3 smooth sets before 15:00.',
    fallbackTitle: 'Minimum-Effort Strength',
    fallback: '1 slow set of Wall Chest Presses + 1 set of Bodyweight Squats to keep the daily chain unbroken.',
    fallbackDuration: '~3 min',
    exercises: [
      {
        id: 'd1-squat',
        name: 'Bodyweight Squats',
        type: 'reps',
        base: 12,
        posture: 'Chest tall, feet shoulder-width, knees track in line with toes.',
        breathing: 'Inhale on the descent, exhale as you drive through mid-foot.',
        targets: 'Quads, glutes, core stability',
        swaps: [
          {
            name: 'Chair / Box Squats',
            type: 'reps',
            base: 14,
            posture: 'Tap hips lightly to a sturdy chair and stand tall without rocking.',
            breathing: 'Inhale lowering down, exhale driving up.',
            targets: 'Quads, glutes',
          },
          {
            name: 'Split Squats',
            type: 'reps',
            base: 12,
            posture: 'Staggered stance, drop back knee softly with torso upright.',
            breathing: 'Exhale pressing back to standing.',
            targets: 'Quads, glutes, balance',
          },
        ],
      },
      {
        id: 'd1-push',
        name: 'Classic Push-Ups',
        type: 'reps',
        base: 10,
        posture: 'Straight line head to heels, hands under shoulders, elbows at 45°.',
        breathing: 'Inhale lowering chest, exhale pressing away from the floor.',
        targets: 'Chest, triceps, anterior shoulders',
        noPushups: {
          name: 'Wall Chest Presses',
          base: 14,
          posture: 'Hands on wall at chest height, body straight, slow 2-second press.',
          breathing: 'Inhale toward wall, exhale pushing tall.',
          targets: 'Chest, shoulders, triceps',
        },
        standing: {
          name: 'Wall Chest Presses',
          base: 14,
          posture: 'Hands on wall at chest height, body straight, controlled tempo.',
          breathing: 'Inhale toward wall, exhale pushing tall.',
          targets: 'Chest, shoulders',
        },
        swaps: [
          {
            name: 'Incline Counter Presses',
            type: 'reps',
            base: 12,
            posture: 'Hands on a sturdy counter or desk, ribs tucked, core braced.',
            breathing: 'Exhale as you press back up.',
            targets: 'Chest, triceps, core',
          },
          {
            name: 'Isometric Palm Press',
            type: 'secs',
            base: 30,
            posture: 'Press palms together firmly at sternum height, shoulders down.',
            breathing: 'Steady rhythmic breaths—never hold your breath.',
            targets: 'Chest, front delts',
          },
        ],
      },
      {
        id: 'd1-bridge',
        name: 'Glute Bridges',
        type: 'reps',
        base: 14,
        posture: 'Lie flat with feet hip-width, drive hips up and squeeze glutes 1s.',
        breathing: 'Exhale on lift, inhale slowly lowering down.',
        targets: 'Glutes, hamstrings, low back',
        standing: {
          name: 'Standing Hip Hinges',
          base: 14,
          posture: 'Soft knees, flat back, push hips back then squeeze glutes upright.',
          breathing: 'Inhale hinging back, exhale standing tall.',
          targets: 'Hamstrings, glutes',
        },
        swaps: [
          {
            name: 'Good Mornings (Hands Behind Head)',
            type: 'reps',
            base: 14,
            posture: 'Elbows wide, hinge at the hips until you feel a hamstring stretch.',
            breathing: 'Inhale down, exhale returning tall.',
            targets: 'Posterior chain, posture',
          },
        ],
      },
      {
        id: 'd1-squeeze',
        name: 'Isometric Chest Squeeze',
        type: 'secs',
        base: 25,
        posture: 'Elbows lifted out wide, push palms hard together at chest level.',
        breathing: 'Smooth, continuous nose inhales and mouth exhales.',
        targets: 'Chest, forearms, shoulders',
        swaps: [
          {
            name: 'Standing Y-T Arm Raises',
            type: 'reps',
            base: 12,
            posture: 'Lift arms into a Y then T, gently pinching shoulder blades.',
            breathing: 'Exhale on each raise.',
            targets: 'Upper back, rear delts, posture',
          },
        ],
      },
      {
        id: 'd1-lunge',
        name: 'Reverse Lunges',
        type: 'reps',
        base: 12,
        posture: 'Step back softly, keep front knee stacked over ankle, torso upright.',
        breathing: 'Inhale stepping back, exhale pushing back to start.',
        targets: 'Glutes, quads, hip stability',
        swaps: [
          {
            name: 'High Marches (Balance Pause)',
            type: 'reps',
            base: 16,
            posture: 'Drive one knee to hip height, hold 1s with braced core.',
            breathing: 'Exhale as each knee lifts.',
            targets: 'Quads, hip flexors, balance',
          },
        ],
      },
      {
        id: 'd1-posture',
        name: 'Arm Circles & Posture Hold',
        type: 'secs',
        base: 30,
        posture: 'Shoulders dropped away from ears, brisk small controlled circles.',
        breathing: 'Relaxed steady breathing throughout.',
        targets: 'Deltoids, rotator cuff, upper back',
        swaps: [
          {
            name: 'Overhead Reach & Pull-Down',
            type: 'reps',
            base: 14,
            posture: 'Reach tall overhead, pull elbows down toward ribs squeezing lats.',
            breathing: 'Inhale reaching up, exhale pulling down.',
            targets: 'Lats, shoulders, upper back',
          },
        ],
      },
    ],
  },
  {
    dayNum: 2,
    title: 'Cardio',
    short: 'Cardio',
    focusTag: 'Cardio',
    subtitle: 'Steady breathing. Keep moving smoothly for the full 15 minutes.',
    fallbackTitle: 'Cardio Minimum Fallback',
    fallback: '15-minute easy march in place (or brisk living-room walk) while swinging your arms.',
    fallbackDuration: '5–15 min',
    exercises: [
      {
        id: 'd2-jacks',
        name: 'Jumping Jacks',
        type: 'reps',
        base: 24,
        posture: 'Light on the balls of your feet, full overhead arc with relaxed neck.',
        breathing: 'Inhale arms up, exhale arms down in a smooth rhythm.',
        targets: 'Full-body heart rate, calves, shoulders',
        silent: {
          name: 'Step Jacks',
          base: 24,
          posture: 'Step one foot out at a time while raising arms overhead. Zero impact.',
          breathing: 'Steady rhythmic breaths matching your step.',
          targets: 'Full-body cardio, low impact',
        },
        swaps: [
          {
            name: 'Seal Jacks (Step or Hop)',
            type: 'reps',
            base: 22,
            posture: 'Open arms wide across your chest as feet step or hop out.',
            breathing: 'Exhale closing arms, inhale opening wide.',
            targets: 'Cardio, upper back, chest',
          },
        ],
      },
      {
        id: 'd2-knees',
        name: 'High Knees',
        type: 'secs',
        base: 30,
        posture: 'Tall torso, pump bent elbows, drive knees toward hip height.',
        breathing: 'Quick, controlled exhales every couple of steps.',
        targets: 'Heart rate, hip flexors, core',
        silent: {
          name: 'Brisk High-Knee March',
          base: 35,
          posture: 'Power-march in place lifting knees high with strong arm swing.',
          breathing: 'Steady rhythmic breaths.',
          targets: 'Cardio, hip flexors, zero jump',
        },
        swaps: [
          {
            name: 'Fast Toe Taps',
            type: 'secs',
            base: 30,
            posture: 'Alternate quick light taps in front of you, soft knees.',
            breathing: 'Short, even breaths throughout.',
            targets: 'Calves, agility, heart rate',
          },
        ],
      },
      {
        id: 'd2-elbow',
        name: 'Standing Knee-to-Elbow',
        type: 'reps',
        base: 20,
        posture: 'Lift knee and twist ribcage gently toward opposite elbow—avoid pulling neck.',
        breathing: 'Exhale sharply as knee and elbow meet.',
        targets: 'Obliques, core, steady cardio',
        swaps: [
          {
            name: 'Standing Side Crunches',
            type: 'reps',
            base: 20,
            posture: 'Draw same-side elbow toward lifted knee with tall posture.',
            breathing: 'Exhale on the crunch.',
            targets: 'Obliques, hip mobility',
          },
        ],
      },
      {
        id: 'd2-buttkicks',
        name: 'Butt Kicks',
        type: 'secs',
        base: 30,
        posture: 'Stay tall, quickly flick heels toward glutes, keep elbows pumping.',
        breathing: 'Even cadence breathing.',
        targets: 'Hamstrings, calves, heart rate',
        silent: {
          name: 'Standing Hamstring Curls',
          base: 30,
          posture: 'Step side to side pulling heel to glute with strong arm pulls.',
          breathing: 'Steady smooth breaths.',
          targets: 'Hamstrings, cardio, silent',
        },
        swaps: [
          {
            name: 'Boxer Shuffle / Weight Shift',
            type: 'secs',
            base: 30,
            posture: 'Light relaxed rhythm shifting weight foot to foot with guard up.',
            breathing: 'Easy nose-in, mouth-out rhythm.',
            targets: 'Calves, active recovery cardio',
          },
        ],
      },
      {
        id: 'd2-fastfeet',
        name: 'Fast Feet',
        type: 'secs',
        base: 25,
        posture: 'Athletic mini-squat, quick quiet foot taps underneath your hips.',
        breathing: 'Light continuous breathing—keep shoulders loose.',
        targets: 'Calves, agility, cardio finish',
        silent: {
          name: 'Quick Side Steps',
          base: 30,
          posture: 'Smooth low lateral steps left and right with no stomp.',
          breathing: 'Steady, rhythmic breaths.',
          targets: 'Hips, calves, silent cardio',
        },
        swaps: [
          {
            name: 'Shadow Jump Rope (Silent)',
            type: 'secs',
            base: 30,
            posture: 'Brisk calf lifts while circling wrists like holding a rope.',
            breathing: 'Relaxed steady cadence.',
            targets: 'Calves, coordination, cardio',
          },
        ],
      },
    ],
  },
  {
    dayNum: 3,
    title: 'Core',
    short: 'Core',
    focusTag: 'Core',
    subtitle: 'Slow and controlled. Focus on trunk stability and smooth breathing.',
    fallbackTitle: 'Core Minimum Fallback',
    fallback: '1 comfortable Plank Hold (wall or floor) + 1 set of gentle Crunches or Standing Knee Drives.',
    fallbackDuration: '~3 min',
    exercises: [
      {
        id: 'd3-plank',
        name: 'Forearm Plank Hold',
        type: 'secs',
        base: 30,
        posture: 'Elbows under shoulders, straight line head to heels, ribs tucked gently.',
        breathing: 'Steady controlled breaths—never hold your breath.',
        targets: 'Deep abs, transverse core, shoulders',
        noPushups: {
          name: 'Wall / Incline Plank',
          base: 35,
          posture: 'Hands on wall or sturdy counter, lean in and brace abs firmly.',
          breathing: 'Slow nasal inhales, tight core exhales.',
          targets: 'Deep core, zero wrist strain',
        },
        standing: {
          name: 'Wall Plank Hold',
          base: 35,
          posture: 'Hands on wall at shoulder height, step back and brace trunk tight.',
          breathing: 'Steady rhythmic breaths.',
          targets: 'Core, posture',
        },
        swaps: [
          {
            name: 'Standing Ab Brace March',
            type: 'secs',
            base: 35,
            posture: 'Brace abs as if bracing for a gentle tap while marching slowly.',
            breathing: 'Short smooth breaths while keeping ribs down.',
            targets: 'Deep core, hip flexors',
          },
        ],
      },
      {
        id: 'd3-birddog',
        name: 'Bird-Dogs',
        type: 'reps',
        base: 12,
        posture: 'All fours, extend opposite arm and leg slowly without arching low back.',
        breathing: 'Exhale as you reach long, inhale returning to center.',
        targets: 'Core stability, glutes, spine',
        standing: {
          name: 'Standing Opposite Reach',
          base: 14,
          posture: 'Stand tall, reach opposite arm overhead and leg straight back.',
          breathing: 'Exhale extending, inhale resetting.',
          targets: 'Core, balance, upper back',
        },
        swaps: [
          {
            name: 'Wall Dead-Bug Reach',
            type: 'reps',
            base: 14,
            posture: 'Stand with back against wall, slowly lift opposite knee and arm.',
            breathing: 'Exhale keeping low back softly pressed to wall.',
            targets: 'Abs, coordination',
          },
        ],
      },
      {
        id: 'd3-deadbug',
        name: 'Dead Bugs',
        type: 'reps',
        base: 12,
        posture: 'Lie supine, keep lower back gently glued to floor as limbs extend.',
        breathing: 'Exhale extending leg and opposite arm, inhale back.',
        targets: 'Lower abs, anterior core',
        standing: {
          name: 'Standing Cross-Body Drives',
          base: 16,
          posture: 'Crunch ribcage diagonally toward opposite lifted knee.',
          breathing: 'Exhale on each crunch.',
          targets: 'Obliques, abs',
        },
        swaps: [
          {
            name: 'Standing Knee Tucks',
            type: 'reps',
            base: 14,
            posture: 'Hands at ears, draw knees cleanly up while keeping spine tall.',
            breathing: 'Exhale lifting each knee.',
            targets: 'Lower abs, hip flexors',
          },
        ],
      },
      {
        id: 'd3-sidebend',
        name: 'Standing Side Bends',
        type: 'reps',
        base: 16,
        posture: 'Slide hand straight down outer thigh without leaning forward.',
        breathing: 'Exhale bending to the side, inhale pulling back up.',
        targets: 'Obliques, waist stability',
        swaps: [
          {
            name: 'Standing Woodchops',
            type: 'reps',
            base: 16,
            posture: 'Clasp hands, rotate diagonally from high shoulder to opposite hip.',
            breathing: 'Exhale on the downward chop.',
            targets: 'Obliques, rotational core',
          },
        ],
      },
      {
        id: 'd3-flutter',
        name: 'Flutter Kicks',
        type: 'secs',
        base: 25,
        posture: 'Small controlled alternating kicks, hands tucked beneath hips.',
        breathing: 'Even, calm breathing with abs engaged.',
        targets: 'Lower abs, hip flexors',
        noPushups: {
          name: 'Supine Heel Taps',
          base: 14,
          posture: 'Knees bent at 90°, gently tap one heel to floor at a time.',
          breathing: 'Exhale tapping down, keep low back grounded.',
          targets: 'Lower abs, gentle spine load',
        },
        standing: {
          name: 'Standing Torso Twists',
          base: 20,
          posture: 'Hips squared forward, rotate shoulders crisply with braced abs.',
          breathing: 'Short exhale on each twist.',
          targets: 'Obliques, spine mobility',
        },
        swaps: [
          {
            name: 'Standing Front Leg Raises',
            type: 'reps',
            base: 14,
            posture: 'Lift straight leg smoothly to hip height without leaning back.',
            breathing: 'Exhale on the lift.',
            targets: 'Lower abs, quads, hip flexors',
          },
        ],
      },
    ],
  },
  {
    dayNum: 4,
    title: 'Combat',
    short: 'Combat',
    focusTag: 'Combat',
    subtitle: 'Fast and sharp. Shadowboxing punches, kicks, and fluid footwork.',
    fallbackTitle: 'Combat Minimum Fallback',
    fallback: 'Punching-only session: 3 relaxed rounds of 30 seconds Jab-Cross shadowboxing.',
    fallbackDuration: '~3 min',
    exercises: [
      {
        id: 'd4-jabcross',
        name: 'Jab + Cross Combo',
        type: 'reps',
        base: 20,
        posture: 'Guard up by cheekbones, pivot back hip and foot on the cross.',
        breathing: 'Sharp exhale on every punch thrown.',
        targets: 'Shoulders, obliques, conditioning',
        swaps: [
          {
            name: 'Double Jab + Cross',
            type: 'reps',
            base: 18,
            posture: 'Snap-snap lead jab followed by a tight rotating cross.',
            breathing: 'Crisp exhales: "tss-tss-hah".',
            targets: 'Speed, shoulders, core',
          },
        ],
      },
      {
        id: 'd4-frontkick',
        name: 'Front Snap Kicks',
        type: 'reps',
        base: 16,
        posture: 'Chamber knee first, extend heel forward at waist height, retract fast.',
        breathing: 'Exhale firmly on extension.',
        targets: 'Quads, hip flexors, balance',
        swaps: [
          {
            name: 'Low Knee Strikes',
            type: 'reps',
            base: 18,
            posture: 'Pull hands down toward hips while driving knee upward cleanly.',
            breathing: 'Sharp exhale on knee drive.',
            targets: 'Core, legs, heart rate',
          },
        ],
      },
      {
        id: 'd4-hook',
        name: 'Hook + Uppercut Combo',
        type: 'reps',
        base: 20,
        posture: 'Keep elbow at 90° on hooks, rotate hips into every strike.',
        breathing: 'Short rhythmic exhales per punch.',
        targets: 'Obliques, arms, upper back',
        swaps: [
          {
            name: 'Body Hooks',
            type: 'reps',
            base: 20,
            posture: 'Slight knee bend, crisp horizontal body-level hooks.',
            breathing: 'Exhale with torso rotation.',
            targets: 'Core, shoulders, legs',
          },
        ],
      },
      {
        id: 'd4-sidekick',
        name: 'Alternating Side Kicks',
        type: 'reps',
        base: 14,
        posture: 'Push outward with the heel/edge of foot, lean torso slightly for balance.',
        breathing: 'Exhale on kick, inhale resetting stance.',
        targets: 'Outer glutes, obliques, balance',
        swaps: [
          {
            name: 'Controlled Side Leg Lifts',
            type: 'reps',
            base: 16,
            posture: 'Toes facing forward, lift leg laterally without tipping torso.',
            breathing: 'Exhale lifting leg.',
            targets: 'Hip abductors, glutes',
          },
        ],
      },
      {
        id: 'd4-speed',
        name: 'Speed Punches',
        type: 'secs',
        base: 30,
        posture: 'Fast straight flurries at eye level, keep shoulders relaxed down.',
        breathing: 'Short rapid breaths—stay loose.',
        targets: 'Shoulders, arms, cardio surge',
        swaps: [
          {
            name: 'Overhead Speed Punches',
            type: 'secs',
            base: 25,
            posture: 'Punch briskly upward toward the ceiling with tight core.',
            breathing: 'Quick steady exhales.',
            targets: 'Delts, heart rate',
          },
        ],
      },
      {
        id: 'd4-weave',
        name: 'Bob & Weave Duck-Outs',
        type: 'reps',
        base: 14,
        posture: 'Mini-squat dipping in a smooth U-shape under an imaginary hook.',
        breathing: 'Inhale dipping low, exhale rising back into guard.',
        targets: 'Quads, glutes, agility',
        swaps: [
          {
            name: 'Slip Left / Slip Right',
            type: 'reps',
            base: 18,
            posture: 'Quick head-and-shoulder slips keeping both fists near cheekbones.',
            breathing: 'Sharp exhale on each slip.',
            targets: 'Obliques, reflexes',
          },
        ],
      },
    ],
  },
  {
    dayNum: 5,
    title: 'Full Body Strength B',
    short: 'Strength B',
    focusTag: 'Strength',
    subtitle: 'Fresh movement angles distinct from Monday for balanced total strength.',
    fallbackTitle: 'Friday Flexible Fallback',
    fallback: 'Take today as rest and slide Strength B to Saturday in place of HIIT—or do 1 set of Sumo Squats + Wall Sit.',
    fallbackDuration: '~3 min',
    exercises: [
      {
        id: 'd5-sumo',
        name: 'Sumo Squats',
        type: 'reps',
        base: 14,
        posture: 'Wide stance, toes out 45°, sink hips straight down between ankles.',
        breathing: 'Inhale lowering, exhale squeezing inner thighs up.',
        targets: 'Inner thighs, glutes, quads',
        swaps: [
          {
            name: 'Pulse Squats',
            type: 'reps',
            base: 14,
            posture: 'Small controlled pulses near the bottom quarter of your squat.',
            breathing: 'Steady rhythmic breaths.',
            targets: 'Quads, glute endurance',
          },
        ],
      },
      {
        id: 'd5-pike',
        name: 'Pike Push-Ups',
        type: 'reps',
        base: 8,
        posture: 'Hips high in an inverted V, lower crown of head smoothly toward hands.',
        breathing: 'Inhale down, exhale pressing tall.',
        targets: 'Shoulders, triceps, upper chest',
        noPushups: {
          name: 'Overhead Y-W-T Raises',
          base: 12,
          posture: 'Stand tall, raise arms into Y, pull elbows to W, open wide to T.',
          breathing: 'Exhale squeezing shoulder blades.',
          targets: 'Shoulders, upper back, posture',
        },
        standing: {
          name: 'Overhead Y-W-T Raises',
          base: 12,
          posture: 'Raise arms in Y, pull to W, squeeze to T with relaxed neck.',
          breathing: 'Exhale on each squeeze.',
          targets: 'Shoulders, upper back',
        },
        swaps: [
          {
            name: 'Wall Angels',
            type: 'reps',
            base: 12,
            posture: 'Back against wall, slide elbows and wrists overhead smoothly.',
            breathing: 'Slow exhales keeping ribs tucked.',
            targets: 'Shoulder mobility, posture',
          },
        ],
      },
      {
        id: 'd5-calf',
        name: 'Calf Raises',
        type: 'reps',
        base: 20,
        posture: 'Rise onto balls of feet, pause 1s at peak height, lower slowly.',
        breathing: 'Exhale rising up, inhale lowering down.',
        targets: 'Calves, ankle stability',
        swaps: [
          {
            name: 'Single-Leg Calf Raises (Wall Support)',
            type: 'reps',
            base: 14,
            posture: '7 controlled reps per leg with fingertips lightly on wall.',
            breathing: 'Exhale lifting heel.',
            targets: 'Calves, balance',
          },
        ],
      },
      {
        id: 'd5-wallsit',
        name: 'Wall Sit Hold',
        type: 'secs',
        base: 30,
        posture: 'Lower back flat on wall, knees bent above ankles at comfortable depth.',
        breathing: 'Calm deep breaths to ease tension.',
        targets: 'Quads, isometric leg strength',
        swaps: [
          {
            name: 'Isometric Mid-Squat Hold',
            type: 'secs',
            base: 25,
            posture: 'Hold mid-squat away from wall with weight evenly on heels.',
            breathing: 'Slow steady breaths.',
            targets: 'Quads, glutes, core',
          },
        ],
      },
      {
        id: 'd5-superman',
        name: 'Superman Back Extensions',
        type: 'reps',
        base: 12,
        posture: 'Lie face down, gently lift chest and hands while keeping neck neutral.',
        breathing: 'Exhale on lift, pause 1s, inhale lowering softly.',
        targets: 'Upper & lower back, posterior chain',
        standing: {
          name: 'Bent-Over W-Squeezes',
          base: 14,
          posture: 'Slight hip hinge, pull elbows back to ribs pinching shoulder blades.',
          breathing: 'Exhale squeezing back.',
          targets: 'Rhomboids, rear delts, low back',
        },
        swaps: [
          {
            name: 'Standing Scapular Retractions',
            type: 'reps',
            base: 16,
            posture: 'Stand tall, pull shoulders back and down, hold 2s every rep.',
            breathing: 'Exhale as shoulder blades retract.',
            targets: 'Upper back, desk-posture reset',
          },
        ],
      },
      {
        id: 'd5-latlunge',
        name: 'Lateral Lunges',
        type: 'reps',
        base: 12,
        posture: 'Step wide, sit hips back into bent leg, keep trailing leg straight.',
        breathing: 'Inhale stepping out, exhale driving back to center.',
        targets: 'Glutes, adductors, hip mobility',
        swaps: [
          {
            name: 'Curtsy Lunges',
            type: 'reps',
            base: 12,
            posture: 'Step back and slightly across behind front heel, chest upright.',
            breathing: 'Exhale returning tall.',
            targets: 'Outer glutes, quads',
          },
        ],
      },
    ],
  },
  {
    dayNum: 6,
    title: 'HIIT',
    short: 'HIIT',
    focusTag: 'HIIT',
    subtitle: 'Short, punchy bursts paired with crisp active recovery between sets.',
    fallbackTitle: 'HIIT Low-Intensity Fallback',
    fallback: '30s brisk march + 30s easy walk for 5–10 minutes to still trigger a conditioning boost.',
    fallbackDuration: '5–10 min',
    exercises: [
      {
        id: 'd6-sqjump',
        name: 'Squat Jumps',
        type: 'reps',
        base: 10,
        posture: 'Squat softly, spring upward, absorb landing quietly with bent knees.',
        breathing: 'Inhale lowering, exhale exploding upward.',
        targets: 'Explosive legs, power, cardio',
        silent: {
          name: 'Power Squats to Calf Raise',
          base: 12,
          posture: 'Drive briskly onto tiptoes with overhead reach—zero air time.',
          breathing: 'Exhale driving tall.',
          targets: 'Legs, calves, silent power',
        },
        swaps: [
          {
            name: 'Fast Bodyweight Squats',
            type: 'reps',
            base: 14,
            posture: 'Brisk controlled tempo keeping full depth and chest upright.',
            breathing: 'Rhythmic fast inhales/exhales.',
            targets: 'Quads, glutes, cardio',
          },
        ],
      },
      {
        id: 'd6-climber',
        name: 'Mountain Climbers',
        type: 'secs',
        base: 25,
        posture: 'Hands stacked beneath shoulders, hips steady, drive knees briskly.',
        breathing: 'Quick steady rhythmic exhales.',
        targets: 'Core, shoulders, cardio burst',
        noPushups: {
          name: 'Wall Mountain Climbers',
          base: 30,
          posture: 'Hands on wall at chest height, drive knees up smoothly at speed.',
          breathing: 'Rhythmic exhales per knee drive.',
          targets: 'Cardio, abs, wrist-friendly',
        },
        standing: {
          name: 'Standing Sprint Knee Drives',
          base: 30,
          posture: 'Fast alternating knee drives paired with strong bent-arm pump.',
          breathing: 'Crisp short breaths.',
          targets: 'Heart rate, hip flexors',
        },
        swaps: [
          {
            name: 'Incline Mountain Climbers',
            type: 'secs',
            base: 30,
            posture: 'Hands on sturdy desk or chair edge, drive knees cleanly.',
            breathing: 'Continuous even breathing.',
            targets: 'Core, cardio',
          },
        ],
      },
      {
        id: 'd6-burpee',
        name: 'Burpees (No Pushup)',
        type: 'reps',
        base: 8,
        posture: 'Hinge hands to floor, step or hop to plank, stand and reach tall.',
        breathing: 'Exhale standing up and reaching overhead.',
        targets: 'Total-body conditioning',
        noPushups: {
          name: 'Squat to Overhead Reach',
          base: 10,
          posture: 'Squat, tap shins, stand briskly and reach tall to the ceiling.',
          breathing: 'Exhale on the upward reach.',
          targets: 'Full body, cardio, no floor drop',
        },
        silent: {
          name: 'Walk-Out Squat to Reach',
          base: 10,
          posture: 'Smooth squat to tall overhead reach—quiet landing every rep.',
          breathing: 'Rhythmic breath per rep.',
          targets: 'Cardio, legs, silent',
        },
        standing: {
          name: 'Squat to Overhead Reach',
          base: 12,
          posture: 'Fluid squat straight into an energetic tall overhead reach.',
          breathing: 'Exhale driving up.',
          targets: 'Legs, shoulders, cardio',
        },
        swaps: [
          {
            name: 'Step-Back Thrusters',
            type: 'reps',
            base: 10,
            posture: 'Hands down, step feet back one by one, step up and reach.',
            breathing: 'Exhale standing tall.',
            targets: 'Full-body conditioning',
          },
        ],
      },
      {
        id: 'd6-skater',
        name: 'Skater Hops',
        type: 'reps',
        base: 16,
        posture: 'Bound softly side to side, sweep trailing foot behind without twisting knee.',
        breathing: 'Exhale on each lateral landing.',
        targets: 'Lateral power, glutes, balance',
        silent: {
          name: 'Speed Skater Steps',
          base: 18,
          posture: 'Wide silent step side to side tapping opposite foot lightly behind.',
          breathing: 'Smooth steady cadence.',
          targets: 'Glutes, agility, silent',
        },
        swaps: [
          {
            name: 'Lateral Shuffle Taps',
            type: 'reps',
            base: 16,
            posture: 'Two crisp steps sideways, lightly tap opposite knee.',
            breathing: 'Even cadence breathing.',
            targets: 'Legs, agility',
          },
        ],
      },
      {
        id: 'd6-flurry',
        name: 'Shadowbox Flurry',
        type: 'secs',
        base: 25,
        posture: 'Athletic stance, nonstop fast straight punches to empty the tank.',
        breathing: 'Sharp rhythmic exhales—keep jaw relaxed.',
        targets: 'Arms, shoulders, peak heart rate',
        swaps: [
          {
            name: 'Fast Overhead Claps',
            type: 'secs',
            base: 25,
            posture: 'Brisk arms sweeping overhead and back down at high tempo.',
            breathing: 'Quick steady breaths.',
            targets: 'Shoulders, cardio finish',
          },
        ],
      },
    ],
  },
  {
    dayNum: 7,
    title: 'Stretching',
    short: 'Stretching',
    focusTag: 'Recovery',
    subtitle: 'Active recovery. Unwind stiffness, breathe deeply, and reset for Monday.',
    fallbackTitle: 'Sunday Tight-Spot Fallback',
    fallback: '5-minute gentle stretch focusing only on neck rolls, chest opener, and hamstrings.',
    fallbackDuration: '5 min',
    exercises: [
      {
        id: 'd7-neck',
        name: 'Neck & Shoulder Rolls',
        type: 'secs',
        base: 30,
        posture: 'Slow, spacious circles; unclench jaw and melt shoulders down.',
        breathing: 'Long slow inhales through nose, sigh out gently.',
        targets: 'Neck, upper traps, shoulders',
        swaps: [
          {
            name: 'Ear-to-Shoulder Neck Stretch',
            type: 'secs',
            base: 30,
            posture: 'Hold 15s gently per side—never force or yank the head.',
            breathing: 'Deep slow nasal breaths.',
            targets: 'Neck tension relief',
          },
        ],
      },
      {
        id: 'd7-chest',
        name: 'Chest & Doorway Opener',
        type: 'secs',
        base: 30,
        posture: 'Rest forearms on a doorway or clasp hands behind back to open sternum.',
        breathing: 'Expand chest wide on inhale, soften shoulders on exhale.',
        targets: 'Pecs, front shoulders, posture',
        swaps: [
          {
            name: 'Overhead Side Reach',
            type: 'secs',
            base: 30,
            posture: '15s each side—reach tall and gently crescent sideways.',
            breathing: 'Breathe into the open ribcage.',
            targets: 'Lats, obliques, torso length',
          },
        ],
      },
      {
        id: 'd7-catcow',
        name: 'Cat-Cow Mobility',
        type: 'reps',
        base: 10,
        posture: 'Hands under shoulders, gently alternate arching and rounding spine.',
        breathing: 'Inhale looking softly up (cow), exhale rounding (cat).',
        targets: 'Spine mobility, lower back',
        standing: {
          name: 'Standing Cat-Cow',
          base: 10,
          posture: 'Hands rested just above knees, smoothly wave spine up and down.',
          breathing: 'Inhale open chest, exhale tuck chin.',
          targets: 'Thoracic & lumbar spine',
        },
        swaps: [
          {
            name: 'Standing Thoracic Twists',
            type: 'reps',
            base: 12,
            posture: 'Slow open-arm rotations sweeping smoothly left and right.',
            breathing: 'Exhale gently into each twist.',
            targets: 'Mid-back, ribcage mobility',
          },
        ],
      },
      {
        id: 'd7-hamstring',
        name: 'Standing Hamstring Fold',
        type: 'secs',
        base: 35,
        posture: 'Soft bent knees, hinge at hips and let head and arms hang heavy.',
        breathing: 'Release a little further with every slow exhale.',
        targets: 'Hamstrings, calves, lower back',
        swaps: [
          {
            name: 'Heel-Forward Hamstring Stretch',
            type: 'secs',
            base: 35,
            posture: 'Extend one heel ahead, hinge hips back with a long flat spine.',
            breathing: 'Steady calm breathing (split sides evenly).',
            targets: 'Hamstrings, calves',
          },
        ],
      },
      {
        id: 'd7-hip',
        name: 'Figure-4 Hip Stretch',
        type: 'secs',
        base: 35,
        posture: 'Cross ankle over opposite knee (seated or standing near wall), sit back lightly.',
        breathing: 'Slow exhales into hip tightness.',
        targets: 'Glutes, piriformis, outer hips',
        swaps: [
          {
            name: 'Standing Quad Stretch',
            type: 'secs',
            base: 35,
            posture: 'Hold wall for balance, draw heel gently toward glute (split sides).',
            breathing: 'Relaxed slow breaths.',
            targets: 'Quads, hip flexors',
          },
        ],
      },
      {
        id: 'd7-breath',
        name: 'Deep Belly Breathing',
        type: 'secs',
        base: 30,
        posture: 'Tall seated or standing posture, one hand on belly, eyes soft.',
        breathing: 'Inhale 4 seconds through nose, exhale 6 seconds slowly.',
        targets: 'Nervous system recovery',
        swaps: [
          {
            name: 'Box Breathing (4-4-4-4)',
            type: 'secs',
            base: 30,
            posture: 'Relaxed jaw and shoulders, steady even cadence.',
            breathing: 'Inhale 4s, hold 4s, exhale 4s, hold 4s.',
            targets: 'Calm focus, recovery',
          },
        ],
      },
    ],
  },
];

export const WARMUP_MOVES: WarmupMove[] = [
  { name: 'Arm Circles', durationSecs: 30, cue: 'Big smooth circles forward for 15s, then reverse to wake up the shoulders.' },
  { name: 'Torso Twists', durationSecs: 30, cue: 'Loose arms, pivot your back heel smoothly, and gently warm the spine.' },
  { name: 'High Knees / March', durationSecs: 30, cue: 'Lift knees rhythmically and pump bent elbows to raise your pulse.' },
  { name: 'Hip Openers', durationSecs: 30, cue: 'Draw one knee up and circle outward to unlock hips before Set 1.' },
];

export const ROADMAP_PHASES: RoadmapPhase[] = [
  {
    id: 'w1-2',
    weeks: [1, 2],
    badge: 'Weeks 1–2',
    title: 'Build the Habit',
    restGuide: 'Open Rest · Level 1–2',
    desc: 'Focus on showing up for 15 minutes with crisp form. Keep Set 1 at half speed as your built-in warm-up.',
  },
  {
    id: 'w3-4',
    weeks: [3, 4],
    badge: 'Weeks 3–4',
    title: 'Structured Rest',
    restGuide: '60s Rest · Deload Week 4',
    desc: 'Lock rest to 60 seconds between sets. Aim to finish 3 complete sets cleanly before the 15:00 buzzer. Take Week 4 lighter if fatigued.',
  },
  {
    id: 'w5-6',
    weeks: [5, 6],
    badge: 'Weeks 5–6',
    title: 'Turn Up Density',
    restGuide: '30–45s Rest or +1 Level',
    desc: 'Shorten rest to 30–45s OR step up 1 difficulty level. If time remains on the clock, earn a Bonus Set 4.',
  },
  {
    id: 'w7-8',
    weeks: [7, 8],
    badge: 'Weeks 7–8',
    title: 'New Movements & Progression',
    restGuide: 'Swap Variations · Deload Week 8',
    desc: 'Try toggling off No Pushups, cycling in harder exercise swaps, or advancing to Level 3–4. Deload during Week 8 to stay fresh.',
    highlight: true,
  },
];

export const QUICKFIRE_RULES = [
  {
    title: 'Never Double Up Missed Days',
    badge: 'Missed-Day Policy',
    accent: 'coral' as const,
    body: 'If you miss a day, skip it and resume today’s scheduled workout. Never stack two sessions into 30 minutes—consistency beats catch-up fatigue.',
  },
  {
    title: 'Split Into 3 × 5-Minute Blocks',
    badge: 'Busy Schedule Hack',
    accent: 'indigo' as const,
    body: 'Short on time? Toggle 5-Min Micro and knock out Set 1 in the morning, Set 2 at lunch, and Set 3 after work. The stimulus still counts.',
  },
  {
    title: 'The 15:00 Hard Stop Is Sacred',
    badge: 'Time Cap Rule',
    accent: 'amber' as const,
    body: 'When the ring hits 00:00, stop—even mid-set. Stopping with energy in the tank keeps Quickfire sustainable week after week.',
  },
  {
    title: 'Respect Recovery & Deload Weeks',
    badge: 'Recovery Protocol',
    accent: 'emerald' as const,
    body: 'Sunday is active recovery, not bonus cardio. Every 4th week, drop 1 level or switch to Open Rest so joints and tendons adapt.',
  },
];

export function scaleExerciseValue(base: number, type: 'reps' | 'secs', level: LevelNumber): number {
  const mult = LEVELS[level].mult;
  const raw = base * mult;
  if (type === 'secs') {
    return Math.max(15, Math.round(raw / 5) * 5);
  }
  return Math.max(4, Math.round(raw));
}

export function resolveExercise(
  ex: ExerciseDef,
  swapIndex: number,
  level: LevelNumber,
  modifiers: Modifiers
): ResolvedExercise {
  const totalOptions = 1 + ex.swaps.length;
  const safeSwapIdx = swapIndex % totalOptions;

  let chosenName = ex.name;
  let chosenType = ex.type;
  let chosenBase = ex.base;
  let posture = ex.posture;
  let breathing = ex.breathing;
  let targets = ex.targets;
  let badge: string | null = null;
  let isSwapped = false;

  if (safeSwapIdx > 0) {
    const swap = ex.swaps[safeSwapIdx - 1];
    chosenName = swap.name;
    chosenType = swap.type;
    chosenBase = swap.base;
    posture = swap.posture;
    breathing = swap.breathing;
    targets = swap.targets;
    badge = 'Swapped';
    isSwapped = true;
  } else {
    // Priority: Standing > Silent > No Pushups
    if (modifiers.standing && ex.standing) {
      chosenName = ex.standing.name;
      chosenType = ex.standing.type ?? ex.type;
      chosenBase = ex.standing.base;
      posture = ex.standing.posture;
      breathing = ex.standing.breathing;
      targets = ex.standing.targets;
      badge = 'Standing';
    } else if (modifiers.silent && ex.silent) {
      chosenName = ex.silent.name;
      chosenType = ex.silent.type ?? ex.type;
      chosenBase = ex.silent.base;
      posture = ex.silent.posture;
      breathing = ex.silent.breathing;
      targets = ex.silent.targets;
      badge = 'Silent';
    } else if (modifiers.noPushups && ex.noPushups) {
      chosenName = ex.noPushups.name;
      chosenType = ex.noPushups.type ?? ex.type;
      chosenBase = ex.noPushups.base;
      posture = ex.noPushups.posture;
      breathing = ex.noPushups.breathing;
      targets = ex.noPushups.targets;
      badge = 'No Pushups';
    }
  }

  const scaledAmount = scaleExerciseValue(chosenBase, chosenType, level);
  const unitLabel = chosenType === 'secs' ? `${scaledAmount}s` : `${scaledAmount} reps`;

  return {
    id: ex.id,
    name: chosenName,
    type: chosenType,
    scaledAmount,
    unitLabel,
    posture,
    breathing,
    targets,
    badge,
    swapIndex: safeSwapIdx,
    totalOptions,
    isSwapped,
  };
}
