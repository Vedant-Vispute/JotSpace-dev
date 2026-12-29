import React, { useState, useEffect } from "react";
import { lesson } from "./languages";
import { ArrowUpRight, ListVideo } from "lucide-react";
export function Lecture({
  i,
  c,
  subject = "DSA",
  material = null,
  part = 0,
  chaptersOverride = null,
}) {
  const data = lesson(i, c, subject);
  const chapters = chaptersOverride || data.chapters || [
    { position: data.position, id: data.id, title: "Lecture" },
  ];
  const [active, setActive] = useState(
    Math.min(Math.max(0, part), chapters.length - 1),
  );
  useEffect(() => {
    setActive(Math.min(Math.max(0, part), chapters.length - 1));
  }, [i, subject, part, c.spoken, chapters.length]);
  const chosen = chapters[Math.min(active, chapters.length - 1)] || chapters[0];
  const custom = material?.lectures?.[0];
  const id = custom ? new URL(custom.url).searchParams.get("v") : chosen.id;
  const curated = custom && /^[\w-]{11}$/.test(id);
  const current = curated ? id : chosen.id;
  const pos = curated ? data.position : chosen.position;
  const query = curated ? "" : "&list=" + data.playlist + "&index=" + pos;
  return (
    <div className="videoLesson">
      <iframe
        key={current + "-" + pos}
        allow="encrypted-media; fullscreen; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin"
        title="Lecture"
        src={
          "https://www.youtube-nocookie.com/embed/" + current + "?rel=0" + query
        }
        allowFullScreen
      />
      <div className="wrap">
        <b className="grow">
          {curated
            ? "AI selection · " + custom.title
            : data.series +
              " · #" +
              pos +
              (chosen.title ? " · " + chosen.title : "")}
        </b>
        <a
          target="_blank"
          href={"https://www.youtube.com/watch?v=" + current + query}
        >
          YouTube <ArrowUpRight />
        </a>
      </div>
      {!curated && chapters.length > 1 && (
        <div className="wrap" role="group" aria-label="Chapter lectures">
          {chapters.map((ch, idx) => (
            <button
              type="button"
              key={ch.id + "-" + ch.position}
              aria-pressed={active === idx}
              onClick={() => setActive(idx)}
            >
              Part {idx + 1} · #{ch.position} {ch.title}
            </button>
          ))}
        </div>
      )}
      {!curated && (
        <a
          target="_blank"
          href={"https://www.youtube.com/playlist?list=" + data.playlist}
        >
          <ListVideo />
          Full playlist
        </a>
      )}
      {curated && (
        <div className="wrap">
          <a href={material.lectures[1].url} target="_blank">
            Alternate lecture
          </a>
          <a href={material.references[0].url} target="_blank">
            {material.references[0].title}
          </a>
        </div>
      )}
    </div>
  );
}
