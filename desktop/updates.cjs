function makeUpdates(updater, current, emit, packaged) {
  updater.autoDownload = false;
  updater.autoInstallOnAppQuit = false;
  updater.allowDowngrade = false;
  updater.allowPrerelease = false;
  updater.disableDifferentialDownload = true;
  let state = { current, phase: "idle" };
  function set(phase, info = {}) {
    state = { current, phase, ...info };
    emit(state);
  }
  updater.on("error", () => {
    if (state.phase === "installing")
      set("error", {
        message:
          "Windows could not start the installer. Check again or download the latest release.",
      });
  });
  updater.on("download-progress", (info) => {
    if (state.phase === "downloading")
      set("downloading", {
        version: state.version,
        percent: Math.min(100, Math.round(info.percent || 0)),
      });
  });
  return async function handle(op) {
    if (!packaged) return { current, phase: "dev" };
    if (
      op === "check" &&
      !["checking", "downloading", "installing"].includes(state.phase)
    ) {
      set("checking");
      try {
        const result = await updater.checkForUpdates();
        if (!result) throw Error();
        if (result.isUpdateAvailable)
          set("available", { version: result.updateInfo.version });
        else set("current");
      } catch {
        set("error", {
          message:
            "Couldn’t reach a valid release. Check your connection and try again.",
        });
      }
    } else if (op === "install" && state.phase === "available") {
      const version = state.version;
      set("downloading", { version, percent: 0 });
      try {
        const files = await updater.downloadUpdate();
        if (!files.length) throw Error();
        set("installing", { version });
        setImmediate(() => updater.quitAndInstall(false, true));
      } catch {
        set("error", {
          message:
            "The update could not be downloaded or verified. Your installed version is unchanged.",
        });
      }
    }
    return state;
  };
}
module.exports = { makeUpdates };
