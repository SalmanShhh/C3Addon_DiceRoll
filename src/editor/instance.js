export default function (instanceClass) {
  return class extends instanceClass {
    constructor(sdkType, inst) {
      super(sdkType, inst);
    }

    Release() {}

    OnCreate() {}

    OnPlacedInLayout() {}

    OnPropertyChanged(id, value) {
      if (id === "defaultSoftPityStart" || id === "defaultHardPityCap") {
        const soft =
          id === "defaultSoftPityStart"
            ? value
            : this._inst.GetPropertyValue("defaultSoftPityStart");
        const hard =
          id === "defaultHardPityCap"
            ? value
            : this._inst.GetPropertyValue("defaultHardPityCap");

        if (soft >= hard) {
          this._inst.SetPropertyValue(
            "defaultSoftPityStart",
            Math.max(1, hard - 1)
          );
        }
      }
    }
  };
}
