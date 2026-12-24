import { add } from "./engine.ts";
export function download(name, body) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([body], {
      type: name.endsWith("ics") ? "text/calendar" : "application/json",
    }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
export function calendar(days) {
  let lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Traverse//Study//EN",
  ];
  for (let d of days)
    if (d.items.length)
      lines.push(
        "BEGIN:VEVENT",
        "UID:" + d.date + "@traverse.local",
        "DTSTAMP:" +
          new Date().toISOString().replace(/[-:]/g, "").split(".")[0] +
          "Z",
        "DTSTART;VALUE=DATE:" + d.date.replaceAll("-", ""),
        "DTEND;VALUE=DATE:" + add(d.date, 1).replaceAll("-", ""),
        "SUMMARY:Traverse · " + d.items.length + " study tasks",
        "DESCRIPTION:" +
          d.items.map((x) => x.title.replace(/[\\,;]/g, "\\$&")).join(" / "),
        "BEGIN:VALARM",
        "TRIGGER:PT9H",
        "ACTION:DISPLAY",
        "DESCRIPTION:Open Traverse",
        "END:VALARM",
        "END:VEVENT",
      );
  return lines.join("\r\n") + "\r\nEND:VCALENDAR\r\n";
}
