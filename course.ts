import chapters from "./chapters.json" with { type: "json" };
export { chapters };
export function extensionCode(i: number) {
  const includes = [
    "iostream",
    "vector",
    "string",
    "algorithm",
    "functional",
    "queue",
    "stack",
    "unordered_map",
    "utility",
  ];
  return (
    includes.map((h) => "#include <" + h + ">").join("\n") +
    "\nusing namespace std;\n\nint main() {\n" +
    chapters[i].extension.code
      .split("\n")
      .map((s) => "    " + s)
      .join("\n") +
    "\n}\n"
  );
}
