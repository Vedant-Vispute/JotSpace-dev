import React, { useState, useEffect, useRef } from "react";
import {
  Download,
  RefreshCw,
  X,
  ArrowUpRight,
  CheckCircle2,
} from "lucide-react";
import "./updates.css";
const bridge = (window as any).jotDesktop;
export function DesktopUpdates({ inline = false }) {
  const [s, S] = useState<any>({ phase: "idle" }),
    dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!bridge) return;
    let live = true;
    const stop = bridge.subscribe(S);
    bridge.status().then((v) => {
      if (live) S(v);
    });
    return () => {
      live = false;
      stop();
    };
  }, []);
  if (!bridge) return null;
  const { phase, current, version, message, percent } = s;
  const busy = ["checking", "downloading", "installing", "dev"].includes(phase);
  const available = phase === "available";
  const label = available
    ? "Update and install"
    : phase === "checking"
      ? "Checking…"
      : phase === "downloading"
        ? "Downloading " + percent + "%"
        : phase === "installing"
          ? "Restarting…"
          : "Check for updates";
  const panel = (
    <>
      <div className="updateHeading">
        <div className="grow">
          <h2>JotSpace for Windows</h2>
          <small>Installed version {current}</small>
        </div>
        {!inline && (
          <button
            aria-label="Close updates"
            onClick={() => dialog.current.close()}
          >
            <X />
          </button>
        )}
      </div>
      <div role="status" className="updateState">
        {phase === "current" ? (
          <>
            <CheckCircle2 /> You’re up to date.
          </>
        ) : phase === "error" ? (
          message
        ) : available ? (
          "Version " +
          version +
          " is ready. Save any edits first. JotSpace will restart after installation."
        ) : phase === "installing" ? (
          "Installing " + version + "…"
        ) : phase === "downloading" ? (
          <progress aria-label="Download progress" max={100} value={percent} />
        ) : phase === "dev" ? (
          "Update checks are available in the installed app."
        ) : (
          "Check GitHub Releases for the latest stable version."
        )}
      </div>
      <div className="wrap">
        <button
          className="primary"
          disabled={busy}
          onClick={() => {
            (available ? bridge.install() : bridge.check()).catch(() =>
              S({
                ...s,
                phase: "error",
                message:
                  "Update service unavailable. Restart JotSpace and try again.",
              }),
            );
          }}
        >
          {available ? <Download /> : <RefreshCw />}
          {label}
        </button>
        <a
          href="https://github.com/Vedant-Vispute/JotSpace-dev/releases/latest"
          target="_blank"
        >
          Release notes <ArrowUpRight />
        </a>
      </div>
    </>
  );
  if (inline) return <section className="updateBox">{panel}</section>;
  return (
    <>
      <button
        className="topUpdate"
        aria-label="App updates"
        title="Check for updates"
        onClick={() => dialog.current.showModal()}
      >
        <Download />
        {available && <i />}
      </button>
      <dialog ref={dialog} aria-label="JotSpace updates" className="updateBox">
        {panel}
      </dialog>
    </>
  );
}
