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
export const description = "Roll groups of dice, count hits, set goals to reach, load dice with weights, and protect players from bad luck with pity. Uses your Advanced Random object automatically, so a seed gives the same rolls every time.";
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
  Pool_Setup: "Pools",
  Rolling: "Rolling",
  State: "Results",
  Probability: "Chance",
  Threshold: "Goal",
  Pity: "Pity",
  Weights: "Weights",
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
    id: "defaultTargetValue",
    name: "Default target value",
    desc: "The face that counts as a hit when a script creates a pool without giving a target value",
    options: {
      initialValue: 6,
      minValue: 1,
    },
  },
  {
    type: PROPERTY_TYPE.COMBO,
    id: "thresholdMode",
    name: "Goal type",
    desc: "How the hit dice in a roll are compared with the goal",
    options: {
      initialValue: "escalating_tier",
      items: [
        { escalating_tier: "Reach the goal (6, then 12, then 18...)" },
        { cumulative_multiples: "Any multiple (exactly 6, 12, 18...)" },
      ],
    },
  },
  {
    type: PROPERTY_TYPE.INTEGER,
    id: "thresholdBase",
    name: "Goal",
    desc: "The total that hit dice must add up to. 'Raise goal' adds this amount again.",
    options: {
      initialValue: 6,
      minValue: 1,
    },
  },
  {
    type: PROPERTY_TYPE.INTEGER,
    id: "defaultHardPityCap",
    name: "Pity guarantee after",
    desc: "Number of misses in a row before a hit is guaranteed, for new pools with pity on",
    options: {
      initialValue: 10,
      minValue: 1,
    },
  },
  {
    type: PROPERTY_TYPE.INTEGER,
    id: "defaultSoftPityStart",
    name: "Pity boost after",
    desc: "Number of misses in a row before hits start to become more likely, for new pools with pity on",
    options: {
      initialValue: 7,
      minValue: 0,
    },
  },
  {
    type: PROPERTY_TYPE.CHECK,
    id: "debugMode",
    name: "Debug mode",
    desc: "Log rolls and problems, such as a wrong pool name, to the browser console",
    options: {
      initialValue: false,
    },
  },
];
