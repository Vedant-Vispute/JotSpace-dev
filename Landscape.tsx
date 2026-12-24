import React from "react";
export function Landscape() {
  let seed = 42;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function edge(x, y, X, Y, h) {
    if (X - x < 3) return "L" + X + " " + Y;
    let a = (x + X) / 2,
      b = (y + Y) / 2 + (rand() - 0.5) * h;
    return edge(x, y, a, b, h * 0.6) + edge(a, b, X, Y, h * 0.6);
  }
  function ridge(a) {
    let d = "M0 " + a[0];
    for (let i = 1; i < a.length; i++)
      d += edge((i - 1) * 50, a[i - 1], i * 50, a[i], 28);
    return d + "V420H0Z";
  }
  return (
    <svg
      aria-hidden="true"
      className="land"
      viewBox="0 0 500 420"
      preserveAspectRatio="xMidYMax slice"
    >
      <defs>
        <path id="pine" d="M0 0l-3 10 2-1-5 10 3-1-6 12H9L3 18l3 1L1 9l2 1Z" />
      </defs>
      <circle cx="348" cy="116" r="54" fill="#ffcb68" />
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={
            "M" + (114 + i * 26) + " " + (86 - i * 14) + "q7 -2 11 5q4 -7 11 -6"
          }
          stroke="#364583"
          strokeWidth="1.7"
          fill="none"
        />
      ))}
      <path
        fill="#b0c8da"
        d={ridge([145, 177, 155, 149, 180, 163, 142, 185, 151, 129, 98])}
      />
      <path
        fill="#738fb6"
        d={ridge([207, 188, 169, 128, 98, 156, 210, 231, 173, 191, 169])}
      />
      <path
        fill="#eaf2fa"
        d="M118 153L200 98L282 189L220 141L225 162L193 123L157 150L170 130Z"
      />
      <path
        fill="#405d92"
        d={ridge([182, 203, 217, 248, 253, 273, 246, 211, 197, 159, 151])}
      />
      <path
        fill="#253e74"
        d={ridge([233, 250, 278, 290, 302, 311, 296, 283, 266, 242, 218])}
      />
      <path fill="#597f95" d="M0 327Q255 257 500 328V420H0Z" />
      <path
        d="M198 420C395 350 99 354 272 309C312 299 267 295 257 292C376 306 178 324 273 342Q416 392 310 420"
        fill="#f6deb0"
      />
      {[0, 1].map((k) => (
        <g key={k} fill={k ? "#142653" : "#243f67"}>
          {Array.from({ length: 140 }, (_, i) => {
            let x = rand() * 500;
            if (x > 180 && x < 337) x = x < 250 ? x - 105 : x + 110;
            let dummy = 0,
              y = 226 + Math.min(x, 500 - x) * 0.53 + rand() * 72 + k * 50,
              h = rand() * 2 + 0.4;
            return (
              <use
                key={i}
                href="#pine"
                transform={
                  "translate(" + x + " " + (y - h * 30) + ") scale(" + h + ")"
                }
              />
            );
          })}
          <path
            d={
              "M0 " +
              (250 + 55 * k) +
              "L205 " +
              (374 + 60 * k) +
              "V430H0ZM500 " +
              (245 + 55 * k) +
              "L320 " +
              (367 + 60 * k) +
              "V430H500Z"
            }
          />
        </g>
      ))}
    </svg>
  );
}
