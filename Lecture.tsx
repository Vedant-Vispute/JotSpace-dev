import React from "react";
import { lesson } from "./languages";
import { ArrowUpRight, ListVideo } from "lucide-react";
export function Lecture({ i, c, subject = "DSA", material = null }) {
  const data = lesson(i, c, subject);
  const custom = material?.lectures?.[0];
  const id = custom ? new URL(custom.url).searchParams.get("v") : data.id;
  const curated = custom && /^[\w-]{11}$/.test(id);
  const current = curated ? id : data.id;
  const query = curated
    ? ""
    : "&list=" + data.playlist + "&index=" + data.position;
  return (
    <div className="videoLesson">
      <iframe
        key={current}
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
            : data.series + " · " + data.label + " · #" + data.position}
        </b>
        <a
          target="_blank"
          href={"https://www.youtube.com/watch?v=" + current + query}
        >
          YouTube <ArrowUpRight />
        </a>
      </div>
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
