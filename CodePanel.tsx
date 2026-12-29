import React, { useState, useEffect } from "react";
import hljs from "highlight.js/lib/core";
import cpp from "highlight.js/lib/languages/cpp";
import java from "highlight.js/lib/languages/java";
import python from "highlight.js/lib/languages/python";
import javascript from "highlight.js/lib/languages/javascript";
import { Copy, Check, CodeXml } from "lucide-react";
for (const [name, lang] of Object.entries({ cpp, java, python, javascript }))
  hljs.registerLanguage(name, lang);
const key = "traverse-code-theme";
export function CodePanel({ lang = "", children }) {
  const [theme, T] = useState(
      () =>
        localStorage.getItem(key) ||
        (document.documentElement.dataset.theme === "Dark"
          ? "Graphite"
          : "Paper"),
    ),
    [message, M] = useState("");
  useEffect(() => {
    const update = () =>
      T(
        localStorage.getItem(key) ||
          (document.documentElement.dataset.theme === "Dark"
            ? "Graphite"
            : "Paper"),
      );
    window.addEventListener(key, update);
    return () => window.removeEventListener(key, update);
  }, []);
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => M(""), 2000);
      return () => clearTimeout(timer);
    }
  }, [message]);
  const html = React.useMemo(
    () =>
      lang
        ? hljs.highlight(children, {
            language: lang === "C++" ? "cpp" : lang.toLowerCase(),
          }).value
        : "",
    [children, lang],
  );
  return (
    <div className="snippet" data-palette={theme}>
      <div className="snippetTop">
        <CodeXml />
        <strong>{lang || "Hint"}</strong>
        <select
          aria-label="Code theme"
          value={theme}
          onChange={(e) => {
            localStorage.setItem(key, e.target.value);
            window.dispatchEvent(new Event(key));
          }}
        >
          {["Paper", "Graphite", "Sand"].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <button
          aria-label="Copy snippet"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(children);
              M("Copied");
            } catch {
              M("Select text");
            }
          }}
        >
          {message === "Copied" ? <Check /> : <Copy />}
          <span aria-live="polite">{message || "Copy"}</span>
        </button>
      </div>
      <pre tabIndex={0}>
        {lang ? <code dangerouslySetInnerHTML={{ __html: html }} /> : children}
      </pre>
    </div>
  );
}
