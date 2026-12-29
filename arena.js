(() => {
  "use strict";

  // Explicit logical canvas dimensions (16:9 widescreen arena)
  const CANVAS_WIDTH = 1280;
  const CANVAS_HEIGHT = 720;

  const ARENA_CONFIGS = {
    0: {
      id: 0,
      isTutorial: true,
      name: "Breeze Cove",
      subtitle: "BEGINNER ARENA · CURRENT TUTORIAL",
      modeLabel: "TUTORIAL",
      timeLimit: 120,
      laps: 2,
      trackWidth: 132,
      par: { gold: "50s", silver: "65s", bronze: "90s" },
      theme: {
        isNight: false,
        deepWater: "#0a6b8c",
        midWater: "#1399ba",
        shallowWater: "#42d4db",
        raceLane: "#19a8c9",
        raceLaneEdge: "#8ff2f2",
        foam: "rgba(244, 254, 255, 0.8)",
        caustic: "rgba(205, 252, 255, 0.16)",
        sand: "#f0d8a3",
        sandShadow: "#ccb078",
        grass: "#49a864",
        grassLight: "#69c47c",
        concrete: "#e2e8f0",
        concreteDark: "#94a3b8",
        dock: "#9e6e46",
        dockDark: "#6e4a2d",
        accent: "#4cff9f",
        accentWarm: "#ffd166",
        buoyA: "#22d3ee",
        buoyB: "#ffffff",
        cloudTint: "rgba(6, 44, 62, 0.08)",
        racers: [{ name: "ROOKIE-01", color: "#4cff9f", trim: "#ffffff" }],
      },
      // Wide, gentle, forgiving oval lagoon loop
      points: [
        [430, 165],
        [660, 152],
        [890, 168],
        [1060, 252],
        [1082, 392],
        [980, 540],
        [770, 582],
        [520, 580],
        [300, 540],
        [196, 405],
        [232, 245],
      ],
      startU: 0.02,
      playerStart: { u: 0.002, laneOffset: 0, slot: 0 },
      checkpoints: [0.16, 0.37, 0.62, 0.86],
      chargePads: [0.14, 0.44, 0.91],
      liveLane: { start: 0.19, end: 0.35 },
      arcGates: [],
      currents: {
        ambient: { strength: 20, pulseAmp: 0.08, pulseFreq: 0.45 },
        globalTide: { amp: 0.05, freq: 0.25, phase: 0 },
        zones: [
          {
            id: "l0-tailwind",
            name: "TAILWIND",
            type: "tailwind",
            start: 0.17,
            end: 0.37,
            latMin: -0.9,
            latMax: 0.9,
            angleOffset: 0,
            strength: 92,
            pulseAmp: 0.08,
            pulseFreq: 0.65,
            pulsePhase: 0.2,
          },
          {
            id: "l0-cross",
            name: "CROSSFLOW",
            type: "cross",
            start: 0.45,
            end: 0.61,
            latMin: -0.9,
            latMax: 0.9,
            angleOffset: -1.12,
            strength: 62,
            pulseAmp: 0.1,
            pulseFreq: 0.6,
            pulsePhase: 1.0,
          },
          {
            id: "l0-backflow",
            name: "BACKFLOW",
            type: "headwind",
            start: 0.68,
            end: 0.88,
            latMin: -0.95,
            latMax: 0.05,
            angleOffset: Math.PI,
            strength: 68,
            pulseAmp: 0.08,
            pulseFreq: 0.55,
            pulsePhase: 1.8,
          },
        ],
      },
      tutorialGuides: [
        { u: 0.08, lat: 0, stepId: "drive", text: "HOLD W / ↑ TO DRIVE", color: "#00e5ff" },
        { u: 0.26, lat: 0, stepId: "tailwind", text: "RIDE GREEN TAILWIND →", color: "#4cff9f" },
        { u: 0.39, lat: 0, stepId: "drift", text: "SHIFT + STEER TO DRIFT", color: "#7cf9ff" },
        { u: 0.53, lat: 0, stepId: "crossflow", text: "STEER INTO CROSSFLOW", color: "#ffb300" },
        { u: 0.78, lat: 0.5, stepId: "backflow", text: "OUTER LANE · DODGE RED", color: "#ffd56b" },
        { u: 0.94, lat: 0, stepId: "boost", text: "SPACE TO BOOST!", color: "#ffd56b" },
      ],
      islands: [
        {
          points: [
            [400, 298],
            [565, 276],
            [750, 278],
            [892, 314],
            [912, 390],
            [838, 452],
            [670, 464],
            [475, 450],
            [365, 400],
          ],
          type: "tropical",
        },
      ],
      palms: [
        [455, 355, 1.0],
        [520, 326, 0.9],
        [752, 344, 1.02],
        [828, 376, 1.06],
        [74, 92, 1.02],
        [124, 62, 0.88],
        [70, 608, 1.04],
        [1216, 224, 0.96],
        [1190, 634, 1.04],
        [980, 62, 0.85],
      ],
      rocks: [
        [82, 215, 20],
        [1210, 145, 22],
        [1212, 480, 18],
        [360, 668, 18],
      ],
      grandstands: [
        { x: 525, y: 24, w: 260, h: 42, angle: 0, awnings: ["#4cff9f", "#ffffff", "#00b4d8"] },
      ],
      docks: [
        { x: 318, y: 34, w: 120, h: 42, angle: 0, boats: true },
      ],
      lighthouse: null,
      solarPlaza: { x: 638, y: 368, r: 38 },
      floodlights: [],
      containers: [],
      turbines: [
        [240, 74],
        [1050, 668],
      ],
    },
    1: {
      id: 1,
      name: "Capacitor Lagoon",
      subtitle: "SOLAR HYDRO-ARENA · TIME TRIAL",
      modeLabel: "TIME TRIAL",
      timeLimit: 90,
      laps: 3,
      trackWidth: 104,
      par: { gold: "65s", silver: "75s", bronze: "90s" },
      theme: {
        isNight: false,
        deepWater: "#06496e",
        midWater: "#0a7ea6",
        shallowWater: "#28b8c9",
        raceLane: "#0e8db5",
        raceLaneEdge: "#4ad6df",
        foam: "rgba(235, 252, 255, 0.72)",
        caustic: "rgba(180, 248, 255, 0.14)",
        sand: "#e6cd93",
        sandShadow: "#bfa267",
        grass: "#3b8f54",
        grassLight: "#55ab67",
        concrete: "#cbd5e1",
        concreteDark: "#8fa0b5",
        dock: "#8b603c",
        dockDark: "#634127",
        accent: "#00e5ff",
        accentWarm: "#ffb300",
        buoyA: "#ff5a5f",
        buoyB: "#ffffff",
        cloudTint: "rgba(4, 34, 52, 0.11)",
        racers: [
          { name: "VOLT-01", color: "#00e5ff", trim: "#ffffff" },
          { name: "SOLAR-02", color: "#ffd166", trim: "#1a2b3c" },
        ],
      },
      // Normalized-feeling explicit 1280x720 closed-loop spline points
      points: [
        [430, 168],
        [660, 158],
        [890, 174],
        [1055, 248],
        [1088, 412],
        [975, 558],
        [755, 586],
        [520, 576],
        [305, 556],
        [188, 442],
        [228, 268],
      ],
      startU: 0.02,
      playerStart: { u: 0.002, laneOffset: -18, slot: 0 },
      chargePads: [0.16, 0.56, 0.85],
      liveLane: { start: 0.34, end: 0.49 },
      arcGates: [],
      movingHazards: [
        { id: "l1-sw1", type: "sweeper", u: 0.26, amp: 34, speed: 1.05, phase: 0, pattern: "sine", length: 30, thickness: 9, drain: 12 },
        { id: "l1-pt1", type: "patrol", u: 0.72, amp: 28, speed: 1.15, phase: 1.2, pattern: "orbit", radius: 10, drain: 14 },
      ],
      currents: {
        ambient: { strength: 22, pulseAmp: 0.2, pulseFreq: 0.65 },
        globalTide: { amp: 0.16, freq: 0.36, phase: 0 },
        zones: [
          {
            id: "l1-backflow",
            name: "BACKFLOW",
            type: "headwind",
            start: 0.06,
            end: 0.22,
            latMin: -0.95,
            latMax: 0.15,
            angleOffset: Math.PI,
            strength: 68,
            pulseAmp: 0.18,
            pulseFreq: 1.05,
            pulsePhase: 0.3,
          },
          {
            id: "l1-turbo",
            name: "JETSTREAM",
            type: "surge",
            start: 0.33,
            end: 0.50,
            latMin: 0.0,
            latMax: 0.95,
            angleOffset: 0,
            strength: 115,
            pulseAmp: 0.18,
            pulseFreq: 1.25,
            pulsePhase: 1.1,
          },
          {
            id: "l1-cross",
            name: "CROSSFLOW",
            type: "cross",
            start: 0.56,
            end: 0.72,
            latMin: -0.95,
            latMax: 0.95,
            angleOffset: -1.16,
            strength: 62,
            pulseAmp: 0.2,
            pulseFreq: 0.9,
            pulsePhase: 2.2,
          },
          {
            id: "l1-apex",
            name: "APEX SLIP",
            type: "diagonal",
            start: 0.76,
            end: 0.93,
            latMin: -0.95,
            latMax: 0.32,
            angleOffset: 0.32,
            strength: 92,
            pulseAmp: 0.2,
            pulseFreq: 1.05,
            pulsePhase: 3.1,
          },
        ],
      },
      islands: [
        {
          points: [
            [385, 290],
            [560, 268],
            [760, 272],
            [900, 310],
            [925, 392],
            [845, 456],
            [670, 466],
            [475, 452],
            [350, 404],
          ],
          type: "tropical",
        },
      ],
      palms: [
        // Central island palms
        [435, 355, 1.05],
        [490, 322, 0.88],
        [548, 398, 0.96],
        [740, 336, 1.0],
        [818, 368, 1.12],
        [855, 324, 0.82],
        [776, 418, 0.85],
        // Outer perimeter palms
        [68, 92, 1.08],
        [124, 62, 0.92],
        [64, 598, 1.1],
        [114, 650, 0.9],
        [192, 672, 0.8],
        [1218, 224, 1.04],
        [1224, 495, 1.0],
        [1188, 636, 1.12],
        [1112, 674, 0.88],
        [980, 62, 0.88],
      ],
      rocks: [
        [96, 200, 24],
        [66, 245, 18],
        [62, 488, 26],
        [1190, 128, 32],
        [1215, 162, 20],
        [1152, 82, 22],
        [1205, 356, 22],
        [1222, 402, 16],
        [1150, 560, 26],
        [360, 668, 18],
        [916, 672, 22],
        // Inner island shoreline rocks
        [362, 342, 15],
        [916, 362, 14],
        [628, 466, 16],
      ],
      grandstands: [
        { x: 525, y: 26, w: 280, h: 48, angle: 0, awnings: ["#00b4d8", "#ffffff", "#ffb300"] },
        { x: 655, y: 654, w: 240, h: 46, angle: Math.PI, awnings: ["#ff5a5f", "#ffffff", "#00b4d8"] },
      ],
      docks: [
        { x: 318, y: 36, w: 120, h: 46, angle: 0, boats: true },
        { x: 74, y: 345, w: 46, h: 118, angle: 0, boats: false },
      ],
      lighthouse: { x: 1178, y: 84 },
      solarPlaza: { x: 640, y: 366, r: 44 },
      floodlights: [],
      containers: [],
      turbines: [
        [240, 74],
        [1050, 668],
      ],
    },
    2: {
      id: 2,
      name: "Volt Foundry Basin",
      subtitle: "INDUSTRIAL HARBOR · 4-RACER GRID",
      modeLabel: "4-RACER GRID",
      timeLimit: 105,
      laps: 3,
      trackWidth: 92,
      par: { gold: "78s", silver: "90s", bronze: "105s" },
      theme: {
        isNight: true,
        deepWater: "#061b30",
        midWater: "#0b3552",
        shallowWater: "#115173",
        raceLane: "#0e4463",
        raceLaneEdge: "#ffb300",
        foam: "rgba(170, 228, 255, 0.42)",
        caustic: "rgba(0, 229, 255, 0.10)",
        sand: "#364457",
        sandShadow: "#232e3d",
        grass: "#2a3547",
        grassLight: "#3b4961",
        concrete: "#475569",
        concreteDark: "#2c3645",
        dock: "#5b6472",
        dockDark: "#39414d",
        accent: "#ffb300",
        accentWarm: "#00e5ff",
        buoyA: "#ffb300",
        buoyB: "#00e5ff",
        cloudTint: "rgba(2, 8, 18, 0.22)",
        racers: [
          { name: "APEX-01", color: "#ffb300", trim: "#101824" },
          { name: "ARC-02", color: "#00e5ff", trim: "#061826" },
          { name: "PULSE-03", color: "#ff4d6d", trim: "#ffffff" },
          { name: "GRID-04", color: "#4cff9f", trim: "#082018" },
        ],
      },
      points: [
        [435, 162],
        [668, 158],
        [895, 190],
        [1062, 260],
        [1036, 405],
        [1090, 524],
        [930, 594],
        [720, 518],
        [515, 592],
        [292, 558],
        [188, 420],
        [236, 248],
      ],
      startU: 0.02,
      playerStart: { u: 0.002, laneOffset: -20, slot: 0 },
      chargePads: [0.18, 0.56, 0.87],
      liveLane: { start: 0.30, end: 0.43 },
      arcGates: [0.09, 0.48, 0.72],
      movingHazards: [
        { id: "l2-sw1", type: "sweeper", u: 0.24, amp: 32, speed: 1.35, phase: 0, pattern: "pulse", length: 30, thickness: 10, drain: 14 },
        { id: "l2-tb1", type: "turbine", u: 0.40, lat: 0.0, speed: 1.45, phase: 0.5, length: 42, thickness: 9, spinDir: 1, drain: 16 },
        { id: "l2-sw2", type: "sweeper", u: 0.62, amp: 32, speed: 1.4, phase: Math.PI, pattern: "pulse", length: 30, thickness: 10, drain: 14 },
        { id: "l2-pt1", type: "patrol", u: 0.82, amp: 26, speed: 1.5, phase: 0.8, pattern: "figure8", radius: 11, drain: 18 },
      ],
      currents: {
        ambient: { strength: 28, pulseAmp: 0.24, pulseFreq: 0.78 },
        globalTide: { amp: 0.2, freq: 0.44, phase: 0.8 },
        zones: [
          {
            id: "l2-counter",
            name: "COUNTER-TIDE",
            type: "headwind",
            start: 0.05,
            end: 0.22,
            latMin: -0.05,
            latMax: 0.95,
            angleOffset: Math.PI,
            strength: 78,
            pulseAmp: 0.2,
            pulseFreq: 1.15,
            pulsePhase: 0.2,
          },
          {
            id: "l2-sluice",
            name: "TURBO SLUICE",
            type: "surge",
            start: 0.29,
            end: 0.44,
            latMin: 0.0,
            latMax: 0.95,
            angleOffset: 0,
            strength: 128,
            pulseAmp: 0.2,
            pulseFreq: 1.35,
            pulsePhase: 1.4,
          },
          {
            id: "l2-cross",
            name: "CROSS-WASH",
            type: "cross",
            start: 0.49,
            end: 0.65,
            latMin: -0.95,
            latMax: 0.95,
            angleOffset: 1.15,
            strength: 74,
            pulseAmp: 0.22,
            pulseFreq: 1.0,
            pulsePhase: 2.0,
          },
          {
            id: "l2-eddy",
            name: "EDDY",
            type: "eddy",
            u: 0.72,
            lat: -0.34,
            radius: 58,
            spin: 1,
            inward: 0.14,
            strength: 88,
            pulseAmp: 0.2,
            pulseFreq: 1.2,
            pulsePhase: 2.8,
          },
          {
            id: "l2-jet",
            name: "FOUNDRY JET",
            type: "tailwind",
            start: 0.80,
            end: 0.95,
            latMin: -0.95,
            latMax: 0.18,
            angleOffset: 0,
            strength: 118,
            pulseAmp: 0.2,
            pulseFreq: 1.15,
            pulsePhase: 3.6,
          },
        ],
      },
      islands: [
        {
          points: [
            [360, 290],
            [525, 268],
            [610, 315],
            [595, 412],
            [470, 446],
            [350, 404],
          ],
          type: "industrial",
        },
        {
          points: [
            [690, 292],
            [825, 272],
            [925, 318],
            [915, 405],
            [795, 425],
            [680, 385],
          ],
          type: "industrial",
        },
      ],
      catwalk: { x1: 590, y1: 356, x2: 696, y2: 348 },
      palms: [],
      rocks: [
        [78, 185, 22],
        [66, 520, 24],
        [1198, 118, 26],
        [1215, 355, 20],
        [1175, 640, 26],
        [718, 668, 22],
      ],
      grandstands: [
        { x: 520, y: 24, w: 286, h: 46, angle: 0, awnings: ["#ffb300", "#1e293b", "#00e5ff"] },
      ],
      docks: [
        { x: 300, y: 34, w: 130, h: 44, angle: 0, boats: true },
        { x: 64, y: 340, w: 46, h: 120, angle: 0, boats: false },
      ],
      lighthouse: null,
      solarPlaza: { x: 482, y: 356, r: 34 },
      radarTower: { x: 808, y: 348 },
      floodlights: [
        [130, 82],
        [1156, 86],
        [1168, 622],
        [138, 636],
        [640, 660],
        [930, 64],
      ],
      containers: [
        { x: 1170, y: 222, w: 56, h: 24, color: "#d97706", angle: 0.12 },
        { x: 1176, y: 256, w: 56, h: 24, color: "#0284c7", angle: -0.04 },
        { x: 1172, y: 454, w: 52, h: 22, color: "#b91c1c", angle: 0.08 },
        { x: 266, y: 656, w: 58, h: 24, color: "#0f766e", angle: 0 },
        { x: 334, y: 656, w: 58, h: 24, color: "#d97706", angle: 0 },
        { x: 966, y: 656, w: 62, h: 24, color: "#0284c7", angle: 0 },
        { x: 1038, y: 656, w: 52, h: 24, color: "#e11d48", angle: 0 },
      ],
      turbines: [],
    },
    3: {
      id: 3,
      name: "Maelstrom Spillway",
      subtitle: "EXTREME DAM BASIN · 5-RACER GAUNTLET",
      modeLabel: "EXPERT",
      timeLimit: 115,
      laps: 4,
      trackWidth: 80,
      par: { gold: "88s", silver: "100s", bronze: "115s" },
      theme: {
        isNight: true,
        deepWater: "#070f24",
        midWater: "#102145",
        shallowWater: "#183766",
        raceLane: "#112b54",
        raceLaneEdge: "#ff4d6d",
        foam: "rgba(255, 196, 214, 0.36)",
        caustic: "rgba(192, 132, 252, 0.12)",
        sand: "#2c3347",
        sandShadow: "#1b202e",
        grass: "#232a3d",
        grassLight: "#313a54",
        concrete: "#3f475c",
        concreteDark: "#242938",
        dock: "#4e5568",
        dockDark: "#2f3442",
        accent: "#ff4d6d",
        accentWarm: "#c084fc",
        buoyA: "#ff4d6d",
        buoyB: "#c084fc",
        cloudTint: "rgba(6, 2, 18, 0.28)",
        racers: [
          { name: "APEX-X", color: "#ff4d6d", trim: "#ffffff" },
          { name: "STORM-02", color: "#00f0ff", trim: "#071426" },
          { name: "RIPTIDE-03", color: "#ffb300", trim: "#101824" },
          { name: "VORTEX-04", color: "#c084fc", trim: "#0f0724" },
          { name: "SURGE-05", color: "#4cff9f", trim: "#062018" },
        ],
      },
      // Technical S-curves, tight hairpins & narrow spillway
      points: [
        [430, 152],
        [635, 188],
        [845, 138],
        [1058, 195],
        [1092, 345],
        [942, 412],
        [1074, 540],
        [880, 608],
        [680, 505],
        [490, 605],
        [278, 560],
        [192, 405],
        [278, 285],
        [218, 190],
      ],
      startU: 0.02,
      playerStart: { u: 0.002, laneOffset: -16, slot: 0 },
      checkpoints: [0.14, 0.28, 0.43, 0.58, 0.72, 0.87],
      chargePads: [0.19, 0.51, 0.81],
      liveLane: { start: 0.23, end: 0.36 },
      arcGates: [0.09, 0.39, 0.64, 0.89],
      movingHazards: [
        { id: "l3-sw1", type: "sweeper", u: 0.16, amp: 26, speed: 1.45, phase: 0, pattern: "pulse", length: 26, thickness: 10, drain: 12 },
        { id: "l3-tb1", type: "turbine", u: 0.31, lat: -0.1, speed: 1.55, phase: 0.4, length: 38, thickness: 9, spinDir: 1, drain: 14 },
        { id: "l3-sw2", type: "sweeper", u: 0.47, amp: 26, speed: 1.5, phase: Math.PI * 0.6, pattern: "pulse", length: 26, thickness: 10, drain: 12 },
        { id: "l3-tb2", type: "turbine", u: 0.58, lat: 0.1, speed: 1.6, phase: 1.1, length: 38, thickness: 9, spinDir: -1, drain: 14 },
        { id: "l3-sw3", type: "sweeper", u: 0.75, amp: 26, speed: 1.6, phase: Math.PI, pattern: "sine", length: 26, thickness: 10, drain: 12 },
        { id: "l3-pt1", type: "patrol", u: 0.85, amp: 22, speed: 1.65, phase: 0.2, pattern: "figure8", radius: 10, drain: 16 },
      ],
      currents: {
        ambient: { strength: 30, pulseAmp: 0.22, pulseFreq: 0.9 },
        globalTide: { amp: 0.2, freq: 0.5, phase: 0.4 },
        zones: [
          {
            id: "l3-rip",
            name: "RIP BACKFLOW",
            type: "headwind",
            start: 0.04,
            end: 0.18,
            latMin: -0.95,
            latMax: 0.2,
            angleOffset: Math.PI,
            strength: 98,
            pulseAmp: 0.22,
            pulseFreq: 1.3,
            pulsePhase: 0.1,
          },
          {
            id: "l3-spill",
            name: "SPILLWAY SURGE",
            type: "surge",
            start: 0.22,
            end: 0.36,
            latMin: 0.05,
            latMax: 0.95,
            angleOffset: 0,
            strength: 145,
            pulseAmp: 0.22,
            pulseFreq: 1.5,
            pulsePhase: 0.9,
          },
          {
            id: "l3-nshear",
            name: "NORTH SHEAR",
            type: "cross",
            start: 0.40,
            end: 0.51,
            latMin: -0.95,
            latMax: 0.95,
            angleOffset: -1.28,
            strength: 94,
            pulseAmp: 0.24,
            pulseFreq: 1.2,
            pulsePhase: 1.5,
          },
          {
            id: "l3-sshear",
            name: "SOUTH SHEAR",
            type: "cross",
            start: 0.52,
            end: 0.63,
            latMin: -0.95,
            latMax: 0.95,
            angleOffset: 1.28,
            strength: 94,
            pulseAmp: 0.24,
            pulseFreq: 1.25,
            pulsePhase: 2.3,
          },
          {
            id: "l3-eddy-cw",
            name: "MAELSTROM CW",
            type: "eddy",
            u: 0.67,
            lat: -0.25,
            radius: 64,
            spin: 1,
            inward: 0.16,
            strength: 112,
            pulseAmp: 0.22,
            pulseFreq: 1.4,
            pulsePhase: 2.9,
          },
          {
            id: "l3-diag",
            name: "DIAG SLIP",
            type: "diagonal",
            start: 0.74,
            end: 0.87,
            latMin: -0.95,
            latMax: 0.95,
            angleOffset: -0.45,
            strength: 116,
            pulseAmp: 0.2,
            pulseFreq: 1.3,
            pulsePhase: 3.4,
          },
          {
            id: "l3-eddy-ccw",
            name: "COUNTER-VORTEX",
            type: "eddy",
            u: 0.92,
            lat: 0.25,
            radius: 56,
            spin: -1,
            inward: 0.14,
            strength: 106,
            pulseAmp: 0.22,
            pulseFreq: 1.35,
            pulsePhase: 4.1,
          },
        ],
      },
      islands: [
        {
          points: [
            [385, 290],
            [525, 275],
            [600, 325],
            [580, 412],
            [455, 442],
            [365, 395],
          ],
          type: "industrial",
        },
        {
          points: [
            [700, 295],
            [820, 280],
            [895, 325],
            [880, 398],
            [785, 420],
            [690, 385],
          ],
          type: "industrial",
        },
      ],
      catwalk: { x1: 582, y1: 356, x2: 696, y2: 348 },
      palms: [],
      rocks: [
        [82, 180, 24],
        [68, 520, 24],
        [1198, 118, 26],
        [1215, 355, 22],
        [1182, 640, 26],
        [715, 668, 24],
      ],
      grandstands: [
        { x: 520, y: 24, w: 286, h: 42, angle: 0, awnings: ["#ff4d6d", "#1e293b", "#c084fc"] },
      ],
      docks: [
        { x: 300, y: 34, w: 120, h: 40, angle: 0, boats: true },
      ],
      lighthouse: null,
      solarPlaza: { x: 482, y: 356, r: 32 },
      radarTower: { x: 798, y: 350 },
      floodlights: [
        [130, 82],
        [1156, 86],
        [1168, 622],
        [138, 636],
        [640, 660],
        [930, 64],
      ],
      containers: [
        { x: 1170, y: 222, w: 56, h: 24, color: "#9333ea", angle: 0.12 },
        { x: 1176, y: 256, w: 56, h: 24, color: "#e11d48", angle: -0.04 },
        { x: 266, y: 656, w: 58, h: 24, color: "#be123c", angle: 0 },
        { x: 966, y: 656, w: 62, h: 24, color: "#7e22ce", angle: 0 },
      ],
      turbines: [],
    },
  };

  // Internal state
  let canvas = null;
  let ctx = null;
  let dpr = 1;
  let activeLevelId = 1;
  let rafId = null;
  let running = false;
  let paused = false;
  let gameState = "start"; // start | playing | paused | won | lost
  let elapsed = 0;
  let lastTimestamp = 0;

  // Cached geometry & ambient actors
  let trackSamples = [];
  let trackLength = 0;
  let buoys = [];
  let waveLines = [];
  let caustics = [];
  let clouds = [];
  let seagulls = [];
  let onStateChange = null;
  let onHudUpdate = null;
  let onGameEvent = null;
  let player = null;
  let hudEmitTimer = 0;
  let currentField = null;
  let optimalRoute = null;
  let routeRecalcTimer = 0;
  let showCurrentVectors = true;
  let showOptimalRoute = true;
  let obstacles = null;
  let collisionsFx = null;
  let checkpointSystem = null;
  let tutorialCoach = null;
  let hazardSystem = null;
  let rivals = [];

  // ==========================================================
  // Math & Spline Helpers
  // ==========================================================
  function catmullRom(p0, p1, p2, p3, t) {
    const t2 = t * t;
    const t3 = t2 * t;
    return [
      0.5 *
        (2 * p1[0] +
          (-p0[0] + p2[0]) * t +
          (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
          (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
      0.5 *
        (2 * p1[1] +
          (-p0[1] + p2[1]) * t +
          (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
          (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
    ];
  }

  function buildTrackSamples(points, stepsPerSeg = 26) {
    const n = points.length;
    const pts = [];
    for (let i = 0; i < n; i++) {
      const p0 = points[(i - 1 + n) % n];
      const p1 = points[i];
      const p2 = points[(i + 1) % n];
      const p3 = points[(i + 2) % n];
      for (let s = 0; s < stepsPerSeg; s++) {
        const p = catmullRom(p0, p1, p2, p3, s / stepsPerSeg);
        pts.push({ x: p[0], y: p[1], s: 0 });
      }
    }
    let total = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      a.s = total;
      total += Math.hypot(b.x - a.x, b.y - a.y);
    }
    trackLength = total;
    return pts;
  }

  function sampleTrack(u) {
    const len = trackSamples.length;
    if (!len) return { x: 0, y: 0, angle: 0, nx: 0, ny: -1 };
    const norm = ((u % 1) + 1) % 1;
    const targetDist = norm * trackLength;
    // Linear search is fast enough for ~300 samples, binary search is cleaner
    let lo = 0;
    let hi = len - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (trackSamples[mid].s <= targetDist) lo = mid;
      else hi = mid - 1;
    }
    const i0 = lo;
    const i1 = (i0 + 1) % len;
    const a = trackSamples[i0];
    const b = trackSamples[i1];
    const segLen = i1 === 0 ? trackLength - a.s : b.s - a.s;
    const frac = segLen > 0 ? (targetDist - a.s) / segLen : 0;
    const x = a.x + (b.x - a.x) * frac;
    const y = a.y + (b.y - a.y) * frac;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const mag = Math.hypot(dx, dy) || 1;
    return {
      x,
      y,
      angle: Math.atan2(dy, dx),
      tx: dx / mag,
      ty: dy / mag,
      nx: -dy / mag,
      ny: dx / mag,
    };
  }

  function seedRand(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function traceClosedSmooth(points, expand = 0) {
    const n = points.length;
    let cx = 0;
    let cy = 0;
    if (expand !== 0) {
      points.forEach((p) => {
        cx += p[0];
        cy += p[1];
      });
      cx /= n;
      cy /= n;
    }
    const pts = points.map((p) => {
      if (expand === 0) return p;
      const dx = p[0] - cx;
      const dy = p[1] - cy;
      const d = Math.hypot(dx, dy) || 1;
      return [p[0] + (dx / d) * expand, p[1] + (dy / d) * expand];
    });

    ctx.beginPath();
    const firstMidX = (pts[n - 1][0] + pts[0][0]) / 2;
    const firstMidY = (pts[n - 1][1] + pts[0][1]) / 2;
    ctx.moveTo(firstMidX, firstMidY);
    for (let i = 0; i < n; i++) {
      const curr = pts[i];
      const next = pts[(i + 1) % n];
      ctx.quadraticCurveTo(curr[0], curr[1], (curr[0] + next[0]) / 2, (curr[1] + next[1]) / 2);
    }
    ctx.closePath();
  }

  // ==========================================================
  // Procedural Arena Population
  // ==========================================================
  function rebuildArena(levelId) {
    activeLevelId = ARENA_CONFIGS[levelId] ? levelId : 1;
    const cfg = ARENA_CONFIGS[activeLevelId];
    trackSamples = buildTrackSamples(cfg.points, 28);

    // Floating buoys along outer & inner track boundaries
    const buoyCount = 62;
    buoys = [];
    const halfW = cfg.trackWidth * 0.5 + 8;
    for (let i = 0; i < buoyCount; i++) {
      const u = i / buoyCount;
      // Leave clean opening right at the start/finish gantry
      const distToStart = Math.min(Math.abs(u - cfg.startU), 1 - Math.abs(u - cfg.startU));
      if (distToStart < 0.018) continue;
      const s = sampleTrack(u);
      buoys.push({
        u,
        ox: s.x + s.nx * halfW,
        oy: s.y + s.ny * halfW,
        ix: s.x - s.nx * halfW,
        iy: s.y - s.ny * halfW,
        phase: i * 0.55,
        color: i % 2 === 0 ? cfg.theme.buoyA : cfg.theme.buoyB,
      });
    }

    const rand = seedRand(activeLevelId * 9137 + 42);

    // Subtle animated wave crests across basin
    waveLines = [];
    for (let i = 0; i < 68; i++) {
      waveLines.push({
        x: rand() * CANVAS_WIDTH,
        y: rand() * CANVAS_HEIGHT,
        len: 28 + rand() * 44,
        amp: 2.2 + rand() * 2.5,
        speed: 14 + rand() * 18,
        phase: rand() * Math.PI * 2,
        alpha: 0.12 + rand() * 0.16,
      });
    }

    // Soft caustic light cells
    caustics = [];
    for (let i = 0; i < 42; i++) {
      caustics.push({
        x: rand() * CANVAS_WIDTH,
        y: rand() * CANVAS_HEIGHT,
        r: 22 + rand() * 46,
        phase: rand() * Math.PI * 2,
        speed: 0.6 + rand() * 0.7,
      });
    }

    // Drifting ambient cloud shadows
    clouds = [];
    for (let i = 0; i < 4; i++) {
      clouds.push({
        x: rand() * CANVAS_WIDTH,
        y: 80 + rand() * (CANVAS_HEIGHT - 160),
        rx: 120 + rand() * 90,
        ry: 55 + rand() * 42,
        speed: 8 + rand() * 8,
      });
    }

    // Gliding coastal seagulls (mostly daytime arena)
    seagulls = [];
    const birdCount = cfg.theme.isNight ? 0 : 6;
    for (let i = 0; i < birdCount; i++) {
      seagulls.push({
        x: rand() * CANVAS_WIDTH,
        y: 60 + rand() * (CANVAS_HEIGHT - 120),
        vx: 26 + rand() * 24,
        vy: (rand() - 0.5) * 14,
        span: 8 + rand() * 5,
        phase: rand() * Math.PI * 2,
      });
    }

    // Build water current vector field & compute initial optimal racing route
    if (window.WaterCurrents) {
      currentField = window.WaterCurrents.createField(cfg, trackSamples, trackLength, sampleTrack);
      optimalRoute = currentField.computeOptimalRoute(0, {
        boatSpeed: window.PlayerBoat ? window.PlayerBoat.PHYSICS.maxSpeed : 295,
      });
      routeRecalcTimer = 0;
    } else {
      currentField = null;
      optimalRoute = null;
    }

    // Create/re-theme player racing boat and place it at the starting position
    if (window.PlayerBoat) {
      if (!player) {
        player = window.PlayerBoat.createPlayer(cfg);
      } else {
        window.PlayerBoat.applyLevelTheme(player, cfg);
      }
      window.PlayerBoat.setStartPosition(player, cfg, sampleTrack, 0);
    }

    // Build dynamic rival hydro-craft sprites for live racing & sprite-to-sprite collisions
    const tw = cfg.trackWidth;
    rivals = [];
    cfg.theme.racers.forEach((racer, idx) => {
      if (idx === 0) return; // slot 0 is the player
      const row = Math.floor(idx / 2);
      const col = idx % 2 === 0 ? -1 : 1;
      const startSlotU = (cfg.startU - 0.018 - row * 0.018 + 1) % 1;
      const s = sampleTrack(startSlotU);
      const laneOffset = col * (tw * 0.22);
      rivals.push({
        id: `rival-${idx}`,
        name: racer.name,
        color: racer.color,
        trim: racer.trim,
        u: startSlotU,
        baseLane: laneOffset,
        laneOffset,
        speed: 195 + (idx % 3) * 16,
        x: s.x + s.nx * laneOffset,
        y: s.y + s.ny * laneOffset,
        vx: 0,
        vy: 0,
        angle: s.angle,
        width: 34,
        height: 18,
        hitboxRadius: 12,
        hitFlash: 0,
        knockOffset: 0,
        phase: idx * 1.35,
      });
    });

    // Build arena collision obstacles & VFX manager
    if (window.Collisions) {
      obstacles = window.Collisions.buildObstacles(cfg, sampleTrack, buoys);
      collisionsFx = window.Collisions.createEffects();
    } else {
      obstacles = null;
      collisionsFx = null;
    }

    // Build checkpoint gates & race progress tracker (restoring persisted latest checkpoint if present)
    if (window.Checkpoints) {
      checkpointSystem = window.Checkpoints.createSystem(cfg, sampleTrack, optimalRoute, {
        restoreSaved: true,
      });
    } else {
      checkpointSystem = null;
    }

    // Build interactive tutorial coach (active on beginner Breeze Cove arena)
    if (window.TutorialCoach) {
      tutorialCoach = window.TutorialCoach.createCoach(cfg, sampleTrack);
    } else {
      tutorialCoach = null;
    }

    // Build moving obstacles & computed hazard patterns
    if (window.MovingHazards) {
      hazardSystem = window.MovingHazards.createSystem(cfg, sampleTrack);
      hazardSystem.update(0, 0);
    } else {
      hazardSystem = null;
    }
  }

  // ==========================================================
  // Layered Rendering
  // ==========================================================
  function drawWaterBase(cfg, t) {
    const { theme } = cfg;

    // Deep-to-mid basin radial gradient
    const bg = ctx.createRadialGradient(
      CANVAS_WIDTH * 0.5,
      CANVAS_HEIGHT * 0.5,
      80,
      CANVAS_WIDTH * 0.5,
      CANVAS_HEIGHT * 0.5,
      CANVAS_WIDTH * 0.65
    );
    bg.addColorStop(0, theme.shallowWater);
    bg.addColorStop(0.55, theme.midWater);
    bg.addColorStop(1, theme.deepWater);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Subtle sunlit directional glow in top-left for daytime depth
    if (!theme.isNight) {
      const sun = ctx.createRadialGradient(180, 90, 20, 180, 90, 700);
      sun.addColorStop(0, "rgba(255, 252, 224, 0.22)");
      sun.addColorStop(1, "rgba(255, 252, 224, 0)");
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }

    // Animated caustic shimmer rings
    ctx.save();
    for (const c of caustics) {
      const pulse = 0.5 + 0.5 * Math.sin(t * c.speed + c.phase);
      const r = c.r * (0.85 + pulse * 0.28);
      ctx.strokeStyle = theme.caustic;
      ctx.globalAlpha = 0.35 + pulse * 0.45;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(c.x + Math.sin(t * 0.4 + c.phase) * 8, c.y, r, r * 0.62, c.phase * 0.2, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Gently drifting wave crests
    ctx.save();
    ctx.strokeStyle = theme.isNight ? "rgba(120, 210, 255, 0.28)" : "rgba(230, 253, 255, 0.48)";
    ctx.lineCap = "round";
    for (const w of waveLines) {
      const wx = ((w.x + t * w.speed) % (CANVAS_WIDTH + 120)) - 60;
      const wy = w.y + Math.sin(t * 1.4 + w.phase) * 3;
      ctx.globalAlpha = w.alpha;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.quadraticCurveTo(wx + w.len * 0.25, wy - w.amp, wx + w.len * 0.5, wy);
      ctx.quadraticCurveTo(wx + w.len * 0.75, wy + w.amp, wx + w.len, wy);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawOuterBreakwater(cfg, t) {
    const { theme } = cfg;
    const foamWave = Math.sin(t * 2.2) * 3;

    // Lapping foam along perimeter basin frame
    ctx.save();
    ctx.strokeStyle = theme.foam;
    ctx.lineWidth = 10;
    ctx.globalAlpha = 0.36;
    ctx.strokeRect(30 - foamWave * 0.5, 30 - foamWave * 0.5, CANVAS_WIDTH - 60 + foamWave, CANVAS_HEIGHT - 60 + foamWave);
    ctx.restore();

    // Top, bottom, left, right concrete seawall / harbor promenade frame
    ctx.save();
    // Outer drop shadow onto water
    ctx.strokeStyle = "rgba(2, 16, 28, 0.35)";
    ctx.lineWidth = 52;
    ctx.strokeRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Concrete deck border
    ctx.strokeStyle = theme.concrete;
    ctx.lineWidth = 38;
    ctx.strokeRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Inner stone lip
    ctx.strokeStyle = theme.concreteDark;
    ctx.lineWidth = 4;
    ctx.strokeRect(19, 19, CANVAS_WIDTH - 38, CANVAS_HEIGHT - 38);

    // Corner beach / industrial pads to soften corners into natural harbor bays
    const corners = [
      { cx: 0, cy: 0, r: 175 },
      { cx: CANVAS_WIDTH, cy: 0, r: 190 },
      { cx: CANVAS_WIDTH, cy: CANVAS_HEIGHT, r: 190 },
      { cx: 0, cy: CANVAS_HEIGHT, r: 175 },
    ];
    corners.forEach((c) => {
      // Shallow water shelf around corner shoal
      ctx.fillStyle = theme.isNight ? "rgba(18, 86, 122, 0.38)" : "rgba(74, 214, 216, 0.34)";
      ctx.beginPath();
      ctx.arc(c.cx, c.cy, c.r + 22 + foamWave * 0.6, 0, Math.PI * 2);
      ctx.fill();

      // Animated white foam rim
      ctx.strokeStyle = theme.foam;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(c.cx, c.cy, c.r + 5 + foamWave * 0.5, 0, Math.PI * 2);
      ctx.stroke();

      // Sand / industrial corner apron
      ctx.fillStyle = theme.sandShadow;
      ctx.beginPath();
      ctx.arc(c.cx, c.cy, c.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = theme.sand;
      ctx.beginPath();
      ctx.arc(c.cx, c.cy, c.r - 8, 0, Math.PI * 2);
      ctx.fill();

      // Corner hazard stripes (Level 2) or lush grass patch (Level 1)
      if (theme.isNight) {
        ctx.strokeStyle = "rgba(255, 179, 0, 0.45)";
        ctx.lineWidth = 4;
        ctx.setLineDash([14, 12]);
        ctx.beginPath();
        ctx.arc(c.cx, c.cy, c.r - 12, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        ctx.fillStyle = theme.grass;
        ctx.beginPath();
        ctx.arc(c.cx, c.cy, c.r - 36, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Concrete deck paving joints along top/bottom promenade
    ctx.strokeStyle = theme.isNight ? "rgba(255,255,255,0.08)" : "rgba(30,41,59,0.14)";
    ctx.lineWidth = 1.5;
    for (let x = 200; x < CANVAS_WIDTH - 200; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 19);
      ctx.moveTo(x, CANVAS_HEIGHT - 19);
      ctx.lineTo(x, CANVAS_HEIGHT);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawIslands(cfg, t) {
    const { theme } = cfg;
    const foamPulse = Math.sin(t * 2.1) * 3.5;

    // Optional steel catwalk bridge between twin industrial islands (Level 2)
    if (cfg.catwalk) {
      const { x1, y1, x2, y2 } = cfg.catwalk;
      ctx.save();
      ctx.strokeStyle = "rgba(0,0,0,0.4)";
      ctx.lineWidth = 28;
      ctx.beginPath();
      ctx.moveTo(x1, y1 + 5);
      ctx.lineTo(x2, y2 + 5);
      ctx.stroke();

      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      ctx.strokeStyle = "#ffb300";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
    }

    cfg.islands.forEach((isl, idx) => {
      const pulse = Math.sin(t * 2.1 + idx) * 3;

      // Shallow turquoise water shelf
      ctx.save();
      traceClosedSmooth(isl.points, 28 + pulse * 0.5);
      ctx.fillStyle = theme.isNight ? "rgba(18, 92, 128, 0.35)" : "rgba(68, 214, 218, 0.42)";
      ctx.fill();

      // Animated white foam shoreline
      traceClosedSmooth(isl.points, 12 + foamPulse * 0.6);
      ctx.strokeStyle = theme.foam;
      ctx.lineWidth = 4;
      ctx.stroke();

      // Sand / steel base shadow
      traceClosedSmooth(isl.points, 5);
      ctx.fillStyle = theme.sandShadow;
      ctx.fill();

      // Beach sand or concrete deck
      traceClosedSmooth(isl.points, 0);
      ctx.fillStyle = theme.sand;
      ctx.fill();

      // Inner turf / platform core
      traceClosedSmooth(isl.points, -18);
      ctx.fillStyle = theme.grass;
      ctx.fill();

      traceClosedSmooth(isl.points, -34);
      ctx.fillStyle = theme.grassLight;
      ctx.fill();

      if (isl.type === "industrial") {
        // Hazard perimeter ring on industrial platforms
        traceClosedSmooth(isl.points, -8);
        ctx.strokeStyle = "rgba(255, 179, 0, 0.5)";
        ctx.lineWidth = 3;
        ctx.setLineDash([12, 10]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    });

    // Solar / Hydro plaza centerpiece
    if (cfg.solarPlaza) {
      const { x, y, r } = cfg.solarPlaza;
      const glow = 0.5 + 0.5 * Math.sin(t * 3.0);
      ctx.save();
      ctx.translate(x, y);

      // Base deck pad
      ctx.fillStyle = theme.isNight ? "#1e293b" : "#dce6ef";
      ctx.strokeStyle = theme.isNight ? "#64748b" : "#94a3b8";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, r + 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glowing hydro-energy ring
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 4;
      ctx.shadowColor = theme.accent;
      ctx.shadowBlur = 14 + glow * 8;
      ctx.beginPath();
      ctx.arc(0, 0, r - 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Rotating inner turbine blades / solar symbol
      ctx.rotate(t * (theme.isNight ? 0.9 : 0.45));
      ctx.fillStyle = theme.isNight ? "#0f172a" : "#0b4f6c";
      ctx.beginPath();
      ctx.arc(0, 0, r - 14, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 3;
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(6, 0);
        ctx.lineTo(r - 18, 0);
        ctx.stroke();
      }
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Level 2 radar cooling tower
    if (cfg.radarTower) {
      const { x, y } = cfg.radarTower;
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Rotating radar sweep beam
      ctx.rotate(t * 1.6);
      const beam = ctx.createLinearGradient(0, 0, 56, 0);
      beam.addColorStop(0, "rgba(0, 229, 255, 0.38)");
      beam.addColorStop(1, "rgba(0, 229, 255, 0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 56, -0.35, 0.35);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(14, 0);
      ctx.stroke();
      ctx.fillStyle = "#ffb300";
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function traceTrackPath() {
    if (!trackSamples.length) return;
    ctx.beginPath();
    ctx.moveTo(trackSamples[0].x, trackSamples[0].y);
    for (let i = 1; i < trackSamples.length; i++) {
      ctx.lineTo(trackSamples[i].x, trackSamples[i].y);
    }
    ctx.closePath();
  }

  function drawRaceway(cfg, t) {
    const tw = cfg.trackWidth;
    const { theme } = cfg;

    // Outer water disturbance wash
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    traceTrackPath();
    ctx.strokeStyle = theme.isNight ? "rgba(0, 229, 255, 0.14)" : "rgba(255, 255, 255, 0.16)";
    ctx.lineWidth = tw + 30;
    ctx.stroke();

    // Slightly clearer/deeper dedicated race channel
    traceTrackPath();
    ctx.strokeStyle = theme.raceLane;
    ctx.lineWidth = tw;
    ctx.stroke();

    // Subtle glowing lane edge ribbons
    traceTrackPath();
    ctx.strokeStyle = theme.raceLaneEdge;
    ctx.globalAlpha = theme.isNight ? 0.42 : 0.32;
    ctx.lineWidth = tw + 4;
    ctx.stroke();

    traceTrackPath();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = theme.raceLane;
    ctx.lineWidth = tw - 6;
    ctx.stroke();

    // Flowing directional water current dashes along centerline
    traceTrackPath();
    ctx.strokeStyle = theme.isNight ? "rgba(255, 255, 255, 0.2)" : "rgba(225, 252, 255, 0.34)";
    ctx.lineWidth = 3;
    ctx.setLineDash([18, 28]);
    ctx.lineDashOffset = -t * 54;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Subtle directional chevron arrows embedded in water surface
    const chevronCount = 12;
    ctx.save();
    for (let i = 0; i < chevronCount; i++) {
      const u = (i / chevronCount + (t * 0.02) % 1) % 1;
      const s = sampleTrack(u);
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);
      ctx.strokeStyle = theme.isNight ? "rgba(255, 179, 0, 0.22)" : "rgba(255, 255, 255, 0.26)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-7, -14);
      ctx.lineTo(7, 0);
      ctx.lineTo(-7, 14);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // Live Current Lane (high-speed turbo stream strip)
    if (cfg.liveLane) {
      const steps = 38;
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const u = cfg.liveLane.start + (cfg.liveLane.end - cfg.liveLane.start) * (i / steps);
        const s = sampleTrack(u);
        const lx = s.x + s.nx * (tw * 0.24);
        const ly = s.y + s.ny * (tw * 0.24);
        if (i === 0) ctx.moveTo(lx, ly);
        else ctx.lineTo(lx, ly);
      }
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 24;
      ctx.lineCap = "round";
      ctx.globalAlpha = 0.26 + Math.sin(t * 4.5) * 0.08;
      ctx.shadowColor = theme.accent;
      ctx.shadowBlur = 18;
      ctx.stroke();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 5;
      ctx.globalAlpha = 0.65;
      ctx.setLineDash([16, 18]);
      ctx.lineDashOffset = -t * 140;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Floating tensioned rope segments linking buoys
    ctx.save();
    ctx.strokeStyle = theme.isNight ? "rgba(255, 179, 0, 0.48)" : "rgba(255, 255, 255, 0.58)";
    ctx.lineWidth = 2;
    for (let i = 0; i < buoys.length - 1; i++) {
      const a = buoys[i];
      const b = buoys[i + 1];
      if (Math.hypot(b.ox - a.ox, b.oy - a.oy) > 120) continue;
      ctx.beginPath();
      ctx.moveTo(a.ox, a.oy);
      ctx.lineTo(b.ox, b.oy);
      ctx.moveTo(a.ix, a.iy);
      ctx.lineTo(b.ix, b.iy);
      ctx.stroke();
    }
    ctx.restore();

    // Floating Charge Pads (anchored hydro-solar pads)
    cfg.chargePads.forEach((u, idx) => {
      const s = sampleTrack(u);
      const pulse = 0.5 + 0.5 * Math.sin(t * 4.2 + idx * 1.4);
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);

      // Soft water ripple around pad
      ctx.strokeStyle = "rgba(0, 229, 255, 0.45)";
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.4 + pulse * 0.4;
      ctx.beginPath();
      ctx.roundRect(-24 - pulse * 5, -tw * 0.36 - pulse * 3, 48 + pulse * 10, tw * 0.72 + pulse * 6, 10);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Floating pad body
      ctx.fillStyle = `rgba(0, 229, 255, ${0.26 + pulse * 0.24})`;
      ctx.strokeStyle = "#9efaff";
      ctx.lineWidth = 2.5;
      ctx.shadowColor = "#00e5ff";
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.roundRect(-20, -tw * 0.32, 40, tw * 0.64, 8);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Dual chevrons
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      [-7, 5].forEach((offsetX) => {
        ctx.beginPath();
        ctx.moveTo(offsetX - 5, -11);
        ctx.lineTo(offsetX + 5, 0);
        ctx.lineTo(offsetX - 5, 11);
        ctx.stroke();
      });
      ctx.restore();
    });

    // Floating bobbing buoys (with springy bump displacement from collisions)
    for (const b of buoys) {
      const bob = Math.sin(t * 2.8 + b.phase) * 1.4;
      [
        [b.ox + (b.pushOX || 0), b.oy + (b.pushOY || 0)],
        [b.ix + (b.pushIX || 0), b.iy + (b.pushIY || 0)],
      ].forEach(([bx, by]) => {
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.24)";
        ctx.beginPath();
        ctx.arc(bx + 2, by + 3, 5.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(bx, by + bob, 4.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "rgba(255,255,255,0.65)";
        ctx.beginPath();
        ctx.arc(bx - 1.5, by + bob - 1.5, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }
  }

  function drawArcGates(cfg, t) {
    if (!cfg.arcGates.length) return;
    const halfW = cfg.trackWidth * 0.5 + 12;

    cfg.arcGates.forEach((u, idx) => {
      const s = sampleTrack(u);
      const cycle = (t * 0.85 + idx * 0.72) % 2.6;
      const isHot = cycle > 1.45;
      const isWarning = cycle > 0.9 && cycle <= 1.45;

      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);

      if (isHot || isWarning) {
        ctx.beginPath();
        ctx.moveTo(0, -halfW + 6);
        if (isHot) {
          for (let y = -halfW + 18; y < halfW - 10; y += 11) {
            ctx.lineTo((Math.sin(t * 48 + y) * 7), y);
          }
        }
        ctx.lineTo(0, halfW - 6);
        ctx.strokeStyle = isHot ? "#ff4d6d" : "rgba(255, 179, 0, 0.78)";
        ctx.lineWidth = isHot ? 4 : 2.2;
        ctx.shadowColor = isHot ? "#ff4d6d" : "#ffb300";
        ctx.shadowBlur = isHot ? 18 : 10;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // Twin floating steel arc pylons
      [-halfW, halfW].forEach((py) => {
        ctx.fillStyle = "#1e293b";
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, py, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isHot ? "#ff4d6d" : isWarning ? "#ffb300" : "#00e5ff";
        ctx.beginPath();
        ctx.arc(0, py, 4.2, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.restore();
    });
  }

  function drawStartFinishGate(cfg, t) {
    const sf = sampleTrack(cfg.startU);
    const tw = cfg.trackWidth;

    ctx.save();
    ctx.translate(sf.x, sf.y);
    ctx.rotate(sf.angle);

    // Floating checkered line strip on water
    const cols = 2;
    const rows = 10;
    const cellH = tw / rows;
    const cellW = 10;
    for (let r = 0; r < cols; r++) {
      for (let c = 0; c < rows; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? "rgba(255,255,255,0.92)" : "rgba(12, 24, 38, 0.88)";
        ctx.fillRect(-cellW + r * cellW, -tw / 2 + c * cellH, cellW, cellH);
      }
    }

    // Twin side floating pontoons
    [-tw / 2 - 14, tw / 2 + 14].forEach((py) => {
      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.fillRect(-16, py - 10 + 4, 32, 20);

      ctx.fillStyle = cfg.theme.isNight ? "#334155" : "#f1f5f9";
      ctx.strokeStyle = cfg.theme.isNight ? "#94a3b8" : "#64748b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-16, py - 10, 32, 20, 4);
      ctx.fill();
      ctx.stroke();
    });

    // Overhead gantry arch shadow
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.fillRect(-4 + 6, -tw / 2 - 14, 14, tw + 28);

    // Overhead gantry beam
    ctx.fillStyle = cfg.theme.isNight ? "#1e293b" : "#0f172a";
    ctx.strokeStyle = cfg.theme.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-7, -tw / 2 - 16, 14, tw + 32, 4);
    ctx.fill();
    ctx.stroke();

    // Animated race gantry signal lights
    const phase = Math.floor(t * 2) % 3;
    [-26, 0, 26].forEach((ly, i) => {
      ctx.fillStyle = i <= phase ? "#4cff9f" : "rgba(255,255,255,0.22)";
      ctx.shadowColor = i <= phase ? "#4cff9f" : "transparent";
      ctx.shadowBlur = i <= phase ? 10 : 0;
      ctx.beginPath();
      ctx.arc(0, ly, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.shadowBlur = 0;

    ctx.restore();
  }

  function updateRivals(dt, cfg, t) {
    if (!rivals.length || trackLength <= 0) return;
    const racing = Boolean(player && player.hasMoved);
    const maxLat = cfg.trackWidth * 0.32;

    for (const r of rivals) {
      r.hitFlash = Math.max(0, (r.hitFlash || 0) - dt * 3.2);
      r.knockOffset *= Math.exp(-3.5 * dt);

      if (racing) {
        // Sample water current influence on rival craft
        const cur = currentField ? currentField.sample(r.x, r.y, t) : { alongTrack: 0 };
        const effSpeed = Math.max(95, r.speed + (cur.alongTrack || 0) * 0.55);
        r.u = (r.u + (effSpeed * dt) / trackLength) % 1;
      }

      const weave = racing ? Math.sin(t * 0.75 + r.phase) * 11 : 0;
      const targetLane = Math.max(-maxLat, Math.min(maxLat, r.baseLane + weave + r.knockOffset));
      r.laneOffset += (targetLane - r.laneOffset) * Math.min(1, dt * 4);

      const s = sampleTrack(r.u);
      const tx = s.x + s.nx * r.laneOffset;
      const ty = s.y + s.ny * r.laneOffset;
      if (dt > 0) {
        r.vx = (tx - r.x) / dt;
        r.vy = (ty - r.y) / dt;
      }
      r.x = tx;
      r.y = ty;
      r.angle = s.angle;
    }
  }

  function updateBuoySprings(dt) {
    const decay = Math.exp(-6 * dt);
    for (const b of buoys) {
      if (b.pushOX) b.pushOX *= decay;
      if (b.pushOY) b.pushOY *= decay;
      if (b.pushIX) b.pushIX *= decay;
      if (b.pushIY) b.pushIY *= decay;
    }
  }

  function drawStagedRacers(cfg, t) {
    rivals.forEach((r, idx) => {
      const bob = Math.sin(t * 2.6 + idx * 1.1) * 1.4;
      const x = r.x;
      const y = r.y + bob;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(r.angle);

      // Gentle water ripple wake ring
      const rip = 0.5 + 0.5 * Math.sin(t * 3.2 + idx);
      ctx.strokeStyle = cfg.theme.foam;
      ctx.globalAlpha = 0.28 + rip * 0.22;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(-6, 0, 20 + rip * 6, 11 + rip * 3, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Shadow under hydro-craft
      ctx.fillStyle = "rgba(0,0,0,0.32)";
      ctx.beginPath();
      ctx.moveTo(19, 3);
      ctx.lineTo(-13, -8);
      ctx.lineTo(-8, 3);
      ctx.lineTo(-13, 14);
      ctx.closePath();
      ctx.fill();

      // Hydro-craft hull
      ctx.shadowColor = r.color;
      ctx.shadowBlur = cfg.theme.isNight ? 14 : 6;
      ctx.fillStyle = r.color;
      ctx.beginPath();
      ctx.moveTo(18, 0);
      ctx.quadraticCurveTo(6, -10, -14, -9);
      ctx.lineTo(-9, 0);
      ctx.lineTo(-14, 9);
      ctx.quadraticCurveTo(6, 10, 18, 0);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;

      // Cockpit canopy
      ctx.fillStyle = r.trim;
      ctx.beginPath();
      ctx.ellipse(2, 0, 7, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Collision hit flash ring
      if (r.hitFlash > 0.05) {
        ctx.strokeStyle = "#ffd166";
        ctx.globalAlpha = Math.min(1, r.hitFlash);
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(0, 0, 21, 13, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();
    });
  }

  function drawDocks(cfg, t) {
    const { theme } = cfg;
    cfg.docks.forEach((d) => {
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(d.angle);

      // Dock shadow
      ctx.fillStyle = "rgba(0,0,0,0.28)";
      ctx.fillRect(4, 6, d.w, d.h);

      // Main timber/steel pier deck
      ctx.fillStyle = theme.dock;
      ctx.strokeStyle = theme.dockDark;
      ctx.lineWidth = 2.5;
      ctx.fillRect(0, 0, d.w, d.h);
      ctx.strokeRect(0, 0, d.w, d.h);

      // Plank lines
      ctx.strokeStyle = theme.dockDark;
      ctx.lineWidth = 1.2;
      if (d.w > d.h) {
        for (let px = 10; px < d.w; px += 10) {
          ctx.beginPath();
          ctx.moveTo(px, 0);
          ctx.lineTo(px, d.h);
          ctx.stroke();
        }
      } else {
        for (let py = 10; py < d.h; py += 10) {
          ctx.beginPath();
          ctx.moveTo(0, py);
          ctx.lineTo(d.w, py);
          ctx.stroke();
        }
      }

      // Small moored safety boat
      if (d.boats) {
        const bx = d.w - 30;
        const by = d.h + 15 + Math.sin(t * 2.1) * 1.4;
        ctx.fillStyle = "rgba(0,0,0,0.25)";
        ctx.beginPath();
        ctx.ellipse(bx + 2, by + 3, 18, 7, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#f8fafc";
        ctx.strokeStyle = "#ff5a5f";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bx + 18, by);
        ctx.quadraticCurveTo(bx + 6, by - 8, bx - 16, by - 6);
        ctx.lineTo(bx - 16, by + 6);
        ctx.quadraticCurveTo(bx + 6, by + 8, bx + 18, by);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    });
  }

  function drawGrandstands(cfg) {
    cfg.grandstands.forEach((g) => {
      ctx.save();
      ctx.translate(g.x + g.w / 2, g.y + g.h / 2);
      ctx.rotate(g.angle);

      // Shadow
      ctx.fillStyle = "rgba(0,0,0,0.32)";
      ctx.fillRect(-g.w / 2 + 5, -g.h / 2 + 6, g.w, g.h);

      // Base deck
      ctx.fillStyle = cfg.theme.isNight ? "#1e293b" : "#e2e8f0";
      ctx.strokeStyle = cfg.theme.concreteDark;
      ctx.lineWidth = 2;
      ctx.fillRect(-g.w / 2, -g.h / 2, g.w, g.h);
      ctx.strokeRect(-g.w / 2, -g.h / 2, g.w, g.h);

      // Tiered striped spectator awnings
      const segs = 9;
      const segW = g.w / segs;
      for (let i = 0; i < segs; i++) {
        ctx.fillStyle = g.awnings[i % g.awnings.length];
        ctx.fillRect(-g.w / 2 + i * segW + 1, -g.h / 2 + 2, segW - 2, g.h * 0.6);
      }

      // Seating front rows
      ctx.fillStyle = cfg.theme.isNight ? "#334155" : "#475569";
      for (let row = 0; row < 2; row++) {
        ctx.fillRect(-g.w / 2 + 6, g.h * 0.16 + row * 7, g.w - 12, 3);
      }
      ctx.restore();
    });
  }

  function drawContainers(cfg) {
    cfg.containers.forEach((c) => {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.angle);

      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.fillRect(-c.w / 2 + 4, -c.h / 2 + 5, c.w, c.h);

      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);

      ctx.strokeStyle = "rgba(0,0,0,0.28)";
      ctx.lineWidth = 2;
      for (let x = -c.w / 2 + 8; x < c.w / 2; x += 8) {
        ctx.beginPath();
        ctx.moveTo(x, -c.h / 2 + 2);
        ctx.lineTo(x, c.h / 2 - 2);
        ctx.stroke();
      }
      ctx.restore();
    });
  }

  function drawRocks(cfg) {
    cfg.rocks.forEach(([x, y, r]) => {
      ctx.save();
      ctx.translate(x, y);
      // Water shadow
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      ctx.beginPath();
      ctx.ellipse(3, 4, r, r * 0.78, 0.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = cfg.theme.isNight ? "#475569" : "#94a3b8";
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.94, r * 0.74, -0.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = cfg.theme.isNight ? "#64748b" : "#cbd5e1";
      ctx.beginPath();
      ctx.ellipse(-r * 0.22, -r * 0.2, r * 0.52, r * 0.36, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function drawPalmTree(x, y, scale, t, idx) {
    const sway = Math.sin(t * 1.45 + idx * 0.9) * 0.08;
    ctx.save();
    ctx.translate(x, y);

    // Soft cast shadow on island/sand
    ctx.fillStyle = "rgba(4, 28, 22, 0.24)";
    ctx.beginPath();
    ctx.ellipse(8 * scale, 9 * scale, 21 * scale, 17 * scale, 0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(sway);
    const fronds = 7;
    for (let i = 0; i < fronds; i++) {
      const a = (i / fronds) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = i % 2 === 0 ? "#1f7a4c" : "#2fa161";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(13 * scale, -7 * scale, 25 * scale, 0);
      ctx.quadraticCurveTo(13 * scale, 7 * scale, 0, 0);
      ctx.fill();
      ctx.restore();
    }

    // Center coconuts / crown
    ctx.fillStyle = "#5c3d22";
    ctx.beginPath();
    ctx.arc(0, 0, 4.2 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawLighthouse(lh, t) {
    if (!lh) return;
    ctx.save();
    ctx.translate(lh.x, lh.y);

    // Rotating light beam across water
    ctx.save();
    ctx.rotate(t * 0.75);
    const beam = ctx.createLinearGradient(0, 0, 260, 0);
    beam.addColorStop(0, "rgba(255, 248, 196, 0.36)");
    beam.addColorStop(1, "rgba(255, 248, 196, 0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 260, -0.18, 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Base shadow
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.beginPath();
    ctx.arc(5, 6, 26, 0, Math.PI * 2);
    ctx.fill();

    // Striped tower top-down
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#e11d48";
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fef08a";
    ctx.shadowColor = "#fef08a";
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawTurbines(cfg, t) {
    cfg.turbines.forEach(([x, y], idx) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = "rgba(0,0,0,0.24)";
      ctx.beginPath();
      ctx.arc(3, 5, 11, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(t * 1.15 + idx * 1.2);
      ctx.fillStyle = "#f8fafc";
      for (let i = 0; i < 3; i++) {
        ctx.rotate((Math.PI * 2) / 3);
        ctx.beginPath();
        ctx.ellipse(11, 0, 12, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#00e5ff";
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function drawFloodlights(cfg, t) {
    cfg.floodlights.forEach(([x, y], idx) => {
      const flicker = 0.92 + 0.08 * Math.sin(t * 5 + idx);
      ctx.save();
      // Warm radial pool on harbor/water
      const pool = ctx.createRadialGradient(x, y, 4, x, y, 120);
      pool.addColorStop(0, `rgba(255, 210, 115, ${0.28 * flicker})`);
      pool.addColorStop(1, "rgba(255, 210, 115, 0)");
      ctx.fillStyle = pool;
      ctx.beginPath();
      ctx.arc(x, y, 120, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#334155";
      ctx.beginPath();
      ctx.arc(x, y, 9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffe596";
      ctx.shadowColor = "#ffb300";
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function drawCloudsAndBirds(cfg, dt, t) {
    // Drifting translucent cloud shadows
    ctx.save();
    ctx.fillStyle = cfg.theme.cloudTint;
    for (const c of clouds) {
      if (!paused) {
        c.x += c.speed * dt;
        if (c.x - c.rx > CANVAS_WIDTH + 60) c.x = -c.rx - 40;
      }
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, c.rx, c.ry, -0.08, 0, Math.PI * 2);
      ctx.ellipse(c.x + c.rx * 0.42, c.y - c.ry * 0.2, c.rx * 0.65, c.ry * 0.7, 0.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Gliding white seagull silhouettes
    if (seagulls.length) {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.88)";
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      for (const b of seagulls) {
        if (!paused) {
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          if (b.x > CANVAS_WIDTH + 40) b.x = -40;
          if (b.y < 30 || b.y > CANVAS_HEIGHT - 30) b.vy *= -1;
        }
        const flap = Math.sin(t * 6.5 + b.phase) * 3.5;
        ctx.beginPath();
        ctx.moveTo(b.x - b.span, b.y + flap);
        ctx.quadraticCurveTo(b.x - b.span * 0.4, b.y - 4, b.x, b.y);
        ctx.quadraticCurveTo(b.x + b.span * 0.4, b.y - 4, b.x + b.span, b.y + flap);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function render(dt) {
    const cfg = ARENA_CONFIGS[activeLevelId];
    const t = elapsed;

    ctx.save();
    if (collisionsFx && (collisionsFx.shakeX || collisionsFx.shakeY)) {
      ctx.translate(collisionsFx.shakeX, collisionsFx.shakeY);
    }

    drawWaterBase(cfg, t);
    drawOuterBreakwater(cfg, t);
    drawDocks(cfg, t);
    drawIslands(cfg, t);
    drawRaceway(cfg, t);
    if (currentField) {
      currentField.renderCurrents(ctx, t, showCurrentVectors);
      if (showOptimalRoute && optimalRoute) {
        currentField.renderOptimalRoute(ctx, optimalRoute, t, player ? { x: player.x, y: player.y } : null);
      }
    }
    if (checkpointSystem) {
      checkpointSystem.renderGates(ctx, t);
    }
    if (tutorialCoach) {
      tutorialCoach.renderWaterGuides(ctx, t);
    }
    if (hazardSystem) {
      hazardSystem.render(ctx, t);
    }
    drawArcGates(cfg, t);
    if (player && window.PlayerBoat) {
      window.PlayerBoat.drawStartBox(ctx, player, t);
    }
    drawStagedRacers(cfg, t);
    if (player && window.PlayerBoat) {
      window.PlayerBoat.render(ctx, player, cfg, t);
    }
    if (collisionsFx) {
      collisionsFx.renderWorld(ctx);
    }
    drawStartFinishGate(cfg, t);
    drawRocks(cfg);
    drawGrandstands(cfg);
    drawContainers(cfg);
    drawTurbines(cfg, t);
    drawLighthouse(cfg.lighthouse, t);
    cfg.palms.forEach(([px, py, ps], idx) => drawPalmTree(px, py, ps, t, idx));
    drawFloodlights(cfg, t);
    drawCloudsAndBirds(cfg, dt, t);
    ctx.restore();

    if (collisionsFx) {
      collisionsFx.renderOverlay(ctx, CANVAS_WIDTH, CANVAS_HEIGHT);
    }
    if (checkpointSystem) {
      checkpointSystem.renderGuideAndBanner(ctx, t, player, CANVAS_WIDTH);
    }
  }

  function loop(now) {
    if (!running) return;
    const dt = Math.min(0.05, Math.max(0, (now - lastTimestamp) / 1000));
    lastTimestamp = now;
    const cfg = ARENA_CONFIGS[activeLevelId];

    // Keep water ambient animation alive even on start/end screens
    if (gameState !== "paused" && currentField) {
      currentField.updateStreamlines(dt, elapsed);
    }

    if (!paused && gameState === "playing") {
      elapsed += dt;
      if (currentField) {
        routeRecalcTimer += dt;
        if (routeRecalcTimer >= 0.35) {
          routeRecalcTimer = 0;
          optimalRoute = currentField.computeOptimalRoute(elapsed, {
            boatSpeed: window.PlayerBoat ? window.PlayerBoat.PHYSICS.maxSpeed : 295,
          });
        }
      }
      updateRivals(dt, cfg, elapsed);
      updateBuoySprings(dt);
      if (hazardSystem) {
        hazardSystem.update(dt, elapsed);
      }
      if (player && window.PlayerBoat) {
        window.PlayerBoat.update(player, dt, {
          cfg,
          trackSamples,
          sampleTrackFn: sampleTrack,
          currentField,
          optimalRoute,
          time: elapsed,
          collisionsFx,
          obstacles,
          rivals,
          movingHazards: hazardSystem ? hazardSystem.hazards : [],
          onEvent: (evt) => {
            if (evt && evt.type === "collision" && checkpointSystem && typeof checkpointSystem.recordCollision === "function") {
              checkpointSystem.recordCollision(evt.kind);
            }
            if (onGameEvent) onGameEvent(evt);
          },
        });
      }
      if (checkpointSystem && player) {
        checkpointSystem.update(dt, player, elapsed, currentField, optimalRoute, collisionsFx, (evt) => {
          if (evt && evt.type === "finish") {
            gameState = "won";
            if (collisionsFx && player) {
              collisionsFx.spawnBurst(player.x, player.y, { count: 28, color: "#ffd56b", colorAlt: "#4cff9f", speedMin: 90, speedMax: 260, kind: "spark" });
              collisionsFx.spawnBurst(player.x, player.y, { count: 20, color: "#00f0ff", colorAlt: "#ffffff", speedMin: 70, speedMax: 220, kind: "splash" });
              collisionsFx.spawnRing(player.x, player.y, "#ffd56b", 120, 4.0);
              collisionsFx.addFlash("#4cff9f", 0.28);
            }
            if (player) player.input = { up: false, down: false, left: false, right: false, drift: false, boost: false };
            if (onStateChange) onStateChange({ running, paused, gameState, level: cfg });
          }
          if (onGameEvent) onGameEvent(evt);
        });
      }
      if (tutorialCoach && player) {
        tutorialCoach.update(dt, player, elapsed, currentField, checkpointSystem, collisionsFx, onGameEvent);
      }
      if (collisionsFx) {
        collisionsFx.update(dt);
      }

      // Check lose condition: countdown timer expired before finishing all laps
      const limit = cfg.timeLimit || 90;
      if (gameState === "playing" && elapsed >= limit) {
        elapsed = limit;
        gameState = "lost";
        if (collisionsFx && player) {
          collisionsFx.spawnBurst(player.x, player.y, { count: 24, color: "#ff4d6d", colorAlt: "#ffb300", speedMin: 80, speedMax: 230, kind: "electric" });
          collisionsFx.spawnRing(player.x, player.y, "#ff4d6d", 110, 4.0);
          collisionsFx.addShake(10, 0.45);
          collisionsFx.addFlash("#ff4d6d", 0.42);
        }
        if (player) player.input = { up: false, down: false, left: false, right: false, drift: false, boost: false };
        if (onGameEvent) {
          onGameEvent({
            type: "lose",
            reason: "TIME EXPIRED",
            levelId: activeLevelId,
            levelName: cfg.name,
            progress: checkpointSystem ? checkpointSystem.getSnapshot() : null,
          });
        }
        if (onStateChange) onStateChange({ running, paused, gameState, level: cfg });
        if (onHudUpdate) onHudUpdate(getTelemetrySnapshot());
      }

      hudEmitTimer += dt;
      if (onHudUpdate && hudEmitTimer >= 0.06) {
        hudEmitTimer = 0;
        onHudUpdate(getTelemetrySnapshot());
      }
    }

    render(dt);
    rafId = requestAnimationFrame(loop);
  }

  function getTelemetrySnapshot() {
    const boat = player && window.PlayerBoat ? window.PlayerBoat.getHudTelemetry(player) : null;
    const route = optimalRoute
      ? {
          optimalTime: Number(optimalRoute.optimalTime.toFixed(1)),
          centerlineTime: Number(optimalRoute.centerlineTime.toFixed(1)),
          timeSaved: Number(optimalRoute.timeSaved.toFixed(1)),
          avgSpeedKnots: Math.round((optimalRoute.avgSpeed / 295) * 72),
          alignment:
            currentField && player
              ? currentField.getRouteAlignment(optimalRoute, player.x, player.y)
              : null,
        }
      : null;
    const progress = checkpointSystem ? checkpointSystem.getSnapshot() : null;
    const tutorial = tutorialCoach ? tutorialCoach.getSnapshot() : null;
    return {
      elapsed,
      paused,
      gameState,
      levelId: activeLevelId,
      boat,
      route,
      progress,
      tutorial,
      showCurrentVectors,
      showOptimalRoute,
    };
  }

  function configureCanvasDimensions() {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    // Keep explicit logical attributes 1280x720 while backing buffer scales for HiDPI
    canvas.setAttribute("width", String(CANVAS_WIDTH));
    canvas.setAttribute("height", String(CANVAS_HEIGHT));
    canvas.width = Math.round(CANVAS_WIDTH * dpr);
    canvas.height = Math.round(CANVAS_HEIGHT * dpr);
    ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // Public API
  const WaterArena = {
    WIDTH: CANVAS_WIDTH,
    HEIGHT: CANVAS_HEIGHT,
    CONFIGS: ARENA_CONFIGS,

    init(canvasEl, options = {}) {
      canvas = canvasEl;
      onStateChange = options.onStateChange || null;
      onHudUpdate = options.onHudUpdate || null;
      onGameEvent = options.onEvent || null;
      configureCanvasDimensions();
      rebuildArena(options.levelId !== undefined && options.levelId !== null ? options.levelId : 0);
      window.addEventListener("resize", () => {
        if (!canvas) return;
        configureCanvasDimensions();
        render(0);
      });
      render(0);
    },

    start(levelId) {
      if (levelId !== undefined && levelId !== null) rebuildArena(levelId);
      elapsed = 0;
      hudEmitTimer = 0;
      paused = false;
      gameState = "start";
      running = true;
      lastTimestamp = performance.now();
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(loop);
      if (onHudUpdate) onHudUpdate(getTelemetrySnapshot());
      if (onStateChange) onStateChange({ running, paused, gameState, level: ARENA_CONFIGS[activeLevelId] });
    },

    beginRace() {
      if (gameState !== "start") return;
      gameState = "playing";
      paused = false;
      lastTimestamp = performance.now();
      if (onStateChange) onStateChange({ running, paused, gameState, level: ARENA_CONFIGS[activeLevelId] });
      if (onHudUpdate) onHudUpdate(getTelemetrySnapshot());
    },

    getGameState() {
      return gameState;
    },

    stop() {
      running = false;
      paused = false;
      gameState = "start";
      if (player) {
        player.input = { up: false, down: false, left: false, right: false, drift: false, boost: false };
      }
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (onStateChange) onStateChange({ running, paused, gameState, level: ARENA_CONFIGS[activeLevelId] });
    },

    setLevel(levelId) {
      rebuildArena(levelId);
      elapsed = 0;
      paused = false;
      gameState = "start";
      if (onHudUpdate) onHudUpdate(getTelemetrySnapshot());
      if (!running) render(0);
      if (onStateChange) onStateChange({ running, paused, gameState, level: ARENA_CONFIGS[activeLevelId] });
    },

    togglePause() {
      if (!running || (gameState !== "playing" && gameState !== "paused")) return false;
      paused = !paused;
      gameState = paused ? "paused" : "playing";
      if (paused && player) {
        player.input = { up: false, down: false, left: false, right: false, drift: false, boost: false };
      }
      if (onStateChange) onStateChange({ running, paused, gameState, level: ARENA_CONFIGS[activeLevelId] });
      return paused;
    },

    setPlayerInput(action, active) {
      if (!player || !player.input || !(action in player.input)) return;
      player.input[action] = Boolean(active);
    },

    clearPlayerInput() {
      if (!player) return;
      player.input = { up: false, down: false, left: false, right: false, drift: false, boost: false };
    },

    resetPlayer() {
      if (!player || !window.PlayerBoat) return;
      if (checkpointSystem) {
        checkpointSystem.respawnPlayer(player, player.spawn, collisionsFx, onGameEvent);
      } else {
        window.PlayerBoat.setStartPosition(player, ARENA_CONFIGS[activeLevelId], sampleTrack, 0);
      }
      if (onHudUpdate) onHudUpdate(getTelemetrySnapshot());
      if (!running || paused) render(0);
    },

    fullRestart() {
      rebuildArena(activeLevelId);
      if (checkpointSystem) checkpointSystem.resetRace(true);
      if (tutorialCoach) tutorialCoach.reset();
      if (collisionsFx) collisionsFx.clear();
      elapsed = 0;
      paused = false;
      gameState = "playing";
      if (onStateChange) onStateChange({ running, paused, gameState, level: ARENA_CONFIGS[activeLevelId] });
      if (onHudUpdate) onHudUpdate(getTelemetrySnapshot());
      if (!running || paused) render(0);
    },

    toggleTutorial() {
      if (!tutorialCoach) return false;
      const v = tutorialCoach.toggleVisible();
      if (onHudUpdate) onHudUpdate(getTelemetrySnapshot());
      return v;
    },

    skipTutorial() {
      if (!tutorialCoach) return;
      tutorialCoach.skip();
      if (onHudUpdate) onHudUpdate(getTelemetrySnapshot());
    },

    getTutorialCoach() {
      return tutorialCoach;
    },

    getHazardSystem() {
      return hazardSystem;
    },

    getObstacles() {
      return obstacles;
    },

    getRivals() {
      return rivals;
    },

    getCheckpointSystem() {
      return checkpointSystem;
    },

    getCollisionsFx() {
      return collisionsFx;
    },

    getPlayer() {
      return player;
    },

    configurePlayerSprite(updates) {
      if (!player || !window.PlayerBoat) return null;
      const sprite = window.PlayerBoat.configureSprite(player, updates);
      if (!running || paused) render(0);
      return sprite;
    },

    getPlayerTelemetry() {
      return getTelemetrySnapshot();
    },

    toggleCurrentVectors() {
      showCurrentVectors = !showCurrentVectors;
      if (onHudUpdate) onHudUpdate(getTelemetrySnapshot());
      if (!running || paused) render(0);
      return showCurrentVectors;
    },

    toggleOptimalRoute() {
      showOptimalRoute = !showOptimalRoute;
      if (onHudUpdate) onHudUpdate(getTelemetrySnapshot());
      if (!running || paused) render(0);
      return showOptimalRoute;
    },

    getOptimalRoute() {
      return optimalRoute;
    },

    getCurrentField() {
      return currentField;
    },

    isCurrentVectorsVisible() {
      return showCurrentVectors;
    },

    isOptimalRouteVisible() {
      return showOptimalRoute;
    },

    isRunning() {
      return running;
    },

    isPaused() {
      return paused;
    },

    getActiveConfig() {
      return ARENA_CONFIGS[activeLevelId];
    },
  };

  window.WaterArena = WaterArena;
})();
