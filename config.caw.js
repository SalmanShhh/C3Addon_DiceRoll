import {
  ADDON_CATEGORY,
  ADDON_TYPE,
  PLUGIN_TYPE,
  PROPERTY_TYPE,
} from "./template/enums.js";
import _version from "./version.js";
export const addonType = ADDON_TYPE.PLUGIN;
export const type = PLUGIN_TYPE.OBJECT;
export const id = "salmanshh_diceroll";
export const name = "DiceRoll";
export const version = _version;
export const minConstructVersion = undefined;
export const author = "SalmanShh";
export const website = "https://www.construct.net";
export const documentation = "https://www.construct.net";
export const description = "Dice pool engine supporting named pools of mixed-face dice, per-face weighting, target-value hit tracking, escalating or cumulative threshold evaluation, and hard/soft pity systems. Exposes live probability expressions (hit chance, exact/at-least distributions, pity-adjusted rates), selective rerolls (misses, hits, single die), forced results for scripted sequences, and full save/load state persistence.";
export const category = ADDON_CATEGORY.GENERAL;

export const hasDomside = false;
export const files = {
  extensionScript: {
    enabled: false, // set to false to disable the extension script
    watch: true, // set to true to enable live reload on changes during development
    targets: ["x86", "x64"],
    // you don't need to change this, the build step will rename the dll for you. Only change this if you change the name of the dll exported by Visual Studio
    name: "MyExtension",
  },
  fileDependencies: [],
  remoteFileDependencies: [
    // {
    //   src: "https://example.com/api.js", // Must use https:// or same-protocol // URLs. http:// is not allowed.
    //   type: "" // Optional: "" or "module". Empty string or omit for classic script.
    // }
  ],
  cordovaPluginReferences: [],
  cordovaResourceFiles: [],
};

// categories that are not filled will use the folder name
export const aceCategories = {
  Pool_Setup: "Pool Setup",
  Rolling: "Rolling",
  Weights: "Weights",
  Threshold: "Threshold",
  Pity: "Pity",
  State: "State",
  Probability: "Probability",
};

export const info = {
  // icon: "icon.svg",
  // PLUGIN world only
  // defaultImageUrl: "default-image.png",
  Set: {
    // COMMON to all
    CanBeBundled: true,
    IsDeprecated: false,
    GooglePlayServicesEnabled: false,

    // BEHAVIOR only
    IsOnlyOneAllowed: false,

    // PLUGIN world only
    IsResizable: false,
    IsRotatable: false,
    Is3D: false,
    HasImage: false,
    IsTiled: false,
    SupportsZElevation: false,
    SupportsColor: false,
    SupportsEffects: false,
    MustPreDraw: false,

    // PLUGIN object only
    IsSingleGlobal: true,
  },
  // PLUGIN only
  AddCommonACEs: {
    Position: false,
    SceneGraph: false,
    Size: false,
    Angle: false,
    Appearance: false,
    ZOrder: false,
  },
};

export const properties = [
  {
    type: PROPERTY_TYPE.INTEGER,
    id: "defaultDieFaces",
    name: "Default Die Faces",
    desc: "Face count used when creating pools without specifying per-die faces",
    options: {
      initialValue: 6,
      minValue: 1,
    },
  },
  {
    type: PROPERTY_TYPE.INTEGER,
    id: "defaultTargetValue",
    name: "Default Target Value",
    desc: "Target face value applied to newly created pools",
    options: {
      initialValue: 6,
      minValue: 1,
    },
  },
  {
    type: PROPERTY_TYPE.COMBO,
    id: "thresholdMode",
    name: "Threshold Mode",
    desc: "How the threshold system evaluates a roll",
    options: {
      initialValue: "escalating_tier",
      items: [
        { escalating_tier: "Escalating Tier (6, 12, 18...)" },
        { cumulative_multiples: "Cumulative Multiples" },
      ],
    },
  },
  {
    type: PROPERTY_TYPE.INTEGER,
    id: "thresholdBase",
    name: "Threshold Base",
    desc: "Base value for threshold calculations",
    options: {
      initialValue: 6,
      minValue: 1,
    },
  },
  {
    type: PROPERTY_TYPE.INTEGER,
    id: "defaultHardPityCap",
    name: "Default Hard Pity Cap",
    desc: "Consecutive misses at which hard pity guarantees a hit",
    options: {
      initialValue: 10,
      minValue: 1,
    },
  },
  {
    type: PROPERTY_TYPE.INTEGER,
    id: "defaultSoftPityStart",
    name: "Default Soft Pity Start",
    desc: "Consecutive misses at which soft pity probability boost begins",
    options: {
      initialValue: 7,
      minValue: 0,
    },
  },
  {
    type: PROPERTY_TYPE.CHECK,
    id: "debugMode",
    name: "Debug Mode",
    desc: "Logs roll results and pity state to console",
    options: {
      initialValue: false,
    },
  },
];
