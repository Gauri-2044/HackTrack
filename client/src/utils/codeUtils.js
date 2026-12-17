export const SUPPORTED_LANGUAGES = [
  { id: "python", label: "Python", ext: "py" },
  { id: "javascript", label: "JavaScript", ext: "js" },
  { id: "typescript", label: "TypeScript", ext: "ts" },
  { id: "jsx", label: "React JSX", ext: "jsx" },
  { id: "tsx", label: "React TSX", ext: "tsx" },
  { id: "json", label: "JSON", ext: "json" },
  { id: "html", label: "HTML", ext: "html" },
  { id: "css", label: "CSS", ext: "css" },
  { id: "sql", label: "SQL", ext: "sql" },
  { id: "go", label: "Go", ext: "go" },
  { id: "rust", label: "Rust", ext: "rs" },
  { id: "java", label: "Java", ext: "java" },
  { id: "cpp", label: "C++", ext: "cpp" },
  { id: "bash", label: "Bash", ext: "sh" },
  { id: "plaintext", label: "Plain Text", ext: "txt" }
];

const EXT_TO_LANG = {
  py: "python",
  js: "javascript",
  mjs: "javascript",
  cjs: "javascript",
  ts: "typescript",
  jsx: "jsx",
  tsx: "tsx",
  json: "json",
  html: "html",
  htm: "html",
  css: "css",
  scss: "css",
  sql: "sql",
  go: "go",
  rs: "rust",
  java: "java",
  cpp: "cpp",
  cc: "cpp",
  c: "cpp",
  h: "cpp",
  hpp: "cpp",
  sh: "bash",
  bash: "bash",
  zsh: "bash",
  txt: "plaintext"
};

export function getLanguageMeta(langId) {
  return (
    SUPPORTED_LANGUAGES.find((lang) => lang.id === langId) ||
    SUPPORTED_LANGUAGES[SUPPORTED_LANGUAGES.length - 1]
  );
}

/**
 * Automatically detect language from filename extension or code heuristics.
 */
export function detectLanguage(code = "", filename = "") {
  const cleanName = filename.trim().toLowerCase();
  if (cleanName.includes(".")) {
    const ext = cleanName.split(".").pop();
    if (ext && EXT_TO_LANG[ext]) {
      return {
        ...getLanguageMeta(EXT_TO_LANG[ext]),
        source: "filename"
      };
    }
  }

  const trimmed = code.trim();
  if (!trimmed) {
    return { ...getLanguageMeta("plaintext"), source: "default" };
  }

  // JSON check
  if (
    (trimmed.startsWith("{") && trimmed.endsWith("}")) ||
    (trimmed.startsWith("[") && trimmed.endsWith("]"))
  ) {
    try {
      JSON.parse(trimmed);
      return { ...getLanguageMeta("json"), source: "detected" };
    } catch {
      // Not valid JSON; continue heuristics
    }
  }

  const scores = {
    python: 0,
    javascript: 0,
    typescript: 0,
    jsx: 0,
    tsx: 0,
    html: 0,
    css: 0,
    sql: 0,
    go: 0,
    rust: 0,
    java: 0,
    cpp: 0,
    bash: 0
  };

  // Python signals
  if (/^\s*@\w+(\.\w+)*\(/m.test(code)) scores.python += 4;
  if (/^\s*def\s+\w+\s*\(/m.test(code)) scores.python += 5;
  if (/^\s*(elif|except|finally)\b/m.test(code)) scores.python += 4;
  if (/\braise\s+\w+/.test(code)) scores.python += 4;
  if (/\bfrom\s+[\w.]+\s+import\s+/.test(code)) scores.python += 4;
  if (/\b(None|True|False|self)\b/.test(code)) scores.python += 2;
  if (/:\s*($|#)/m.test(code) && !/[{};]/.test(code)) scores.python += 2;

  // TypeScript & TSX signals
  if (/\b(interface|type)\s+[A-Z]\w*/.test(code)) scores.typescript += 4;
  if (/:\s*(string|number|boolean|unknown|never|React\.\w+)\b/.test(code)) {
    scores.typescript += 4;
  }
  if (/\bas\s+(const|string|number|any)\b/.test(code)) scores.typescript += 3;

  // JSX / React signals
  if (/<[A-Z][A-Za-z0-9]*(\s|>|\/)/.test(code) || /\bclassName=/.test(code)) {
    scores.jsx += 5;
  }
  if (/\buse(State|Effect|Ref|Memo|Callback|Context)\s*\(/.test(code)) {
    scores.jsx += 4;
    scores.javascript += 2;
  }

  // JavaScript signals
  if (/\b(const|let|var)\s+\w+\s*=/.test(code)) scores.javascript += 3;
  if (/=>\s*[{(]?/.test(code)) scores.javascript += 3;
  if (/\b(async\s+function|await\s+|export\s+default|import\s+.*from)\b/.test(code)) {
    scores.javascript += 3;
  }
  if (/console\.(log|error|warn)\(/.test(code)) scores.javascript += 3;

  // Combine JSX + TS -> TSX
  if (scores.jsx >= 4 && scores.typescript >= 3) {
    scores.tsx = scores.jsx + scores.typescript + 2;
  }

  // HTML signals
  if (/<!DOCTYPE\s+html>/i.test(code)) scores.html += 8;
  if (/<(html|head|body|div|span|section|button|form|input|h[1-6])\b/i.test(code) && !/className=/.test(code)) {
    scores.html += 4;
  }

  // CSS signals
  if (/@(media|keyframes|import)\b/.test(code)) scores.css += 4;
  if (/[.#a-zA-Z0-9_-]+\s*\{[^}]*:\s*[^;]+;[^}]*\}/s.test(code) && !/\b(const|let|function|return)\b/.test(code)) {
    scores.css += 5;
  }
  if (/var\(--[a-zA-Z0-9-]+\)/.test(code)) scores.css += 3;

  // SQL signals
  if (/\b(SELECT|INSERT\s+INTO|UPDATE\s+\w+\s+SET|DELETE\s+FROM|CREATE\s+TABLE|ALTER\s+TABLE)\b/i.test(code)) {
    scores.sql += 6;
  }
  if (/\b(FROM|WHERE|JOIN|GROUP\s+BY|ORDER\s+BY|VALUES)\b/i.test(code)) {
    scores.sql += 2;
  }

  // Go signals
  if (/^\s*package\s+\w+/m.test(code)) scores.go += 5;
  if (/^\s*func\s+(\(\w+\s+\*?\w+\)\s+)?\w+\(/m.test(code)) scores.go += 5;
  if (/\bfmt\.Print/.test(code) || /:=\s*/.test(code)) scores.go += 3;

  // Rust signals
  if (/^\s*(pub\s+)?fn\s+\w+\s*\(/m.test(code)) scores.rust += 5;
  if (/\blet\s+mut\b/.test(code) || /println!\(/.test(code)) scores.rust += 4;

  // Java signals
  if (/\bpublic\s+(class|interface|static\s+void\s+main)\b/.test(code)) scores.java += 6;
  if (/System\.out\.println\(/.test(code)) scores.java += 5;

  // C++ signals
  if (/^\s*#include\s*<[^>]+>/m.test(code)) scores.cpp += 5;
  if (/\bstd::\w+/.test(code) || /\bcout\s*<</.test(code)) scores.cpp += 5;

  // Bash signals
  if (/^#!\/bin\/(ba)?sh/m.test(code)) scores.bash += 8;
  if (/^\s*(npm|pnpm|yarn|npx|git|docker|curl|mkdir|export)\s+/m.test(code)) {
    scores.bash += 4;
  }

  let bestLang = "plaintext";
  let bestScore = 0;
  for (const [lang, score] of Object.entries(scores)) {
    if (score > bestScore) {
      bestScore = score;
      bestLang = lang;
    }
  }

  return {
    ...getLanguageMeta(bestScore >= 2 ? bestLang : "plaintext"),
    source: bestScore >= 2 ? "detected" : "default"
  };
}

/**
 * Derive a clean filename with matching extension when user omits extension.
 */
export function resolveFilename(filename, title, langId) {
  const meta = getLanguageMeta(langId);
  const rawName = (filename || "").trim();
  if (rawName) {
    if (rawName.includes(".")) return rawName;
    return `${rawName}.${meta.ext}`;
  }

  const slug = (title || "snippet")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "") || "snippet";
  return `${slug}.${meta.ext}`;
}

/**
 * Format code cleanly on the client without external dependencies.
 */
export function formatCode(code = "", langId = "plaintext") {
  if (!code.trim()) return code;
  const normalized = code.replace(/\r\n/g, "\n").replace(/\t/g, "  ");

  if (langId === "json") {
    try {
      return JSON.stringify(JSON.parse(normalized), null, 2);
    } catch {
      return normalized.trimEnd();
    }
  }

  if (langId === "python") {
    return formatPython(normalized);
  }

  if (langId === "sql") {
    return formatSQL(normalized);
  }

  if (langId === "html") {
    return formatHTML(normalized);
  }

  if (
    ["javascript", "typescript", "jsx", "tsx", "css", "go", "rust", "java", "cpp"].includes(
      langId
    )
  ) {
    return formatBraceLanguage(normalized);
  }

  // Plain text / bash: trim trailing whitespace & collapse excess blank lines
  return normalized
    .split("\n")
    .map((line) => line.replace(/\s+$/, ""))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function formatPython(source) {
  const rawLines = source.replace(/\t/g, "    ").split("\n");
  const lines = rawLines.map((line) => {
    const match = line.match(/^(\s*)(.*)$/);
    const leading = match ? match[1] : "";
    const content = match ? match[2].replace(/\s+$/, "") : "";
    // Snap indentation to nearest multiple of 4 if odd spaces were pasted
    const spaceCount = leading.length;
    const normalizedIndent =
      spaceCount > 0 ? " ".repeat(Math.max(4, Math.round(spaceCount / 4) * 4)) : "";
    return content ? `${normalizedIndent}${content}` : "";
  });

  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

function formatBraceLanguage(source) {
  // Expand compressed single-line blocks cautiously while keeping strings intact
  const lines = source
    .split("\n")
    .map((line) => line.trim())
    .filter((line, idx, arr) => !(line === "" && arr[idx - 1] === ""));

  let indent = 0;
  const formatted = [];

  for (const line of lines) {
    if (!line) {
      formatted.push("");
      continue;
    }

    const startsWithClosing = /^[}\])]/.test(line);
    if (startsWithClosing) {
      indent = Math.max(0, indent - 1);
    }

    formatted.push(`${"  ".repeat(indent)}${line}`);

    // Count net brace delta ignoring quoted strings
    const stripped = line
      .replace(/(["'`])(?:\\.|(?!\1).)*\1/g, "")
      .replace(/\/\/.*$/, "");
    const opens = (stripped.match(/[{([]/g) || []).length;
    const closes = (stripped.match(/[})\]]/g) || []).length;
    const delta = opens - closes;

    if (startsWithClosing) {
      indent = Math.max(0, indent + Math.max(0, delta + 1));
    } else {
      indent = Math.max(0, indent + delta);
    }
  }

  return formatted.join("\n").trim();
}

function formatSQL(source) {
  const keywords = [
    "SELECT",
    "FROM",
    "WHERE",
    "INNER JOIN",
    "LEFT JOIN",
    "RIGHT JOIN",
    "JOIN",
    "ON",
    "GROUP BY",
    "ORDER BY",
    "HAVING",
    "LIMIT",
    "INSERT INTO",
    "VALUES",
    "UPDATE",
    "SET",
    "DELETE FROM",
    "CREATE TABLE",
    "AND",
    "OR",
    "AS",
    "NOT NULL",
    "PRIMARY KEY"
  ];

  let out = source.replace(/\s+/g, " ").trim();
  const clauseBreaks = [
    "SELECT",
    "FROM",
    "WHERE",
    "INNER JOIN",
    "LEFT JOIN",
    "RIGHT JOIN",
    "JOIN",
    "GROUP BY",
    "ORDER BY",
    "HAVING",
    "LIMIT",
    "VALUES",
    "SET"
  ];

  for (const kw of keywords) {
    const regex = new RegExp(`\\b${kw.replace(/\s+/g, "\\s+")}\\b`, "gi");
    out = out.replace(regex, kw);
  }

  for (const clause of clauseBreaks) {
    const regex = new RegExp(`\\s+(${clause})\\b`, "g");
    out = out.replace(regex, `\n$1`);
  }

  return out.trim();
}

function formatHTML(source) {
  const tokens = source
    .replace(/>\s+</g, ">\n<")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  let indent = 0;
  const out = [];
  const voidTags = /^<(area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr|!DOCTYPE)\b/i;

  for (const line of tokens) {
    const isClosing = /^<\/[^>]+>/.test(line);
    if (isClosing) {
      indent = Math.max(0, indent - 1);
    }

    out.push(`${"  ".repeat(indent)}${line}`);

    const isOpening = /^<[^/!][^>]*>$/.test(line) && !/\/>$/.test(line) && !voidTags.test(line);
    const hasInlineClose = /^<([a-zA-Z0-9-]+)[^>]*>.*<\/\1>$/.test(line);
    if (isOpening && !hasInlineClose) {
      indent += 1;
    }
  }

  return out.join("\n");
}

/**
 * Trigger browser file download for a snippet.
 */
export function downloadSnippetFile(filename, code, langId) {
  const finalName = resolveFilename(filename, "hackdrop_snippet", langId);
  const blob = new Blob([code || ""], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = finalName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return finalName;
}

const KEYWORD_SETS = {
  python: new Set([
    "def", "return", "if", "elif", "else", "for", "while", "in", "not", "and", "or",
    "raise", "try", "except", "finally", "import", "from", "as", "class", "with",
    "async", "await", "pass", "break", "continue", "None", "True", "False", "lambda", "yield"
  ]),
  javascript: new Set([
    "const", "let", "var", "function", "return", "if", "else", "for", "while", "switch",
    "case", "break", "continue", "import", "export", "default", "from", "async", "await",
    "try", "catch", "throw", "new", "typeof", "null", "undefined", "true", "false", "class", "extends"
  ]),
  sql: new Set([
    "SELECT", "FROM", "WHERE", "JOIN", "INNER", "LEFT", "RIGHT", "ON", "GROUP", "BY",
    "ORDER", "HAVING", "LIMIT", "INSERT", "INTO", "VALUES", "UPDATE", "SET", "DELETE",
    "CREATE", "TABLE", "ALTER", "DROP", "AS", "AND", "OR", "NOT", "NULL", "PRIMARY", "KEY",
    "select", "from", "where", "join", "on", "group", "by", "order", "limit", "insert",
    "into", "values", "update", "set", "delete", "create", "table", "as", "and", "or", "not", "null"
  ]),
  go: new Set([
    "package", "import", "func", "return", "if", "else", "for", "range", "type", "struct",
    "interface", "var", "const", "defer", "go", "chan", "select", "nil", "true", "false", "err"
  ]),
  rust: new Set([
    "fn", "let", "mut", "pub", "struct", "enum", "impl", "trait", "match", "if", "else",
    "for", "in", "while", "loop", "return", "use", "mod", "crate", "Some", "None", "Ok", "Err", "true", "false"
  ]),
  java: new Set([
    "public", "private", "protected", "class", "interface", "static", "void", "return",
    "if", "else", "for", "while", "new", "import", "package", "try", "catch", "throw", "null", "true", "false"
  ]),
  cpp: new Set([
    "int", "float", "double", "char", "bool", "void", "auto", "const", "return", "if", "else",
    "for", "while", "class", "struct", "public", "private", "namespace", "using", "include", "nullptr", "true", "false"
  ]),
  bash: new Set([
    "if", "then", "else", "fi", "for", "do", "done", "export", "echo", "cd", "npm", "npx", "git", "docker", "curl"
  ])
};

function getKeywordsForLang(langId) {
  if (["typescript", "jsx", "tsx"].includes(langId)) {
    return new Set([
      ...KEYWORD_SETS.javascript,
      "interface", "type", "enum", "implements", "readonly", "public", "private", "keyof"
    ]);
  }
  return KEYWORD_SETS[langId] || KEYWORD_SETS.javascript;
}

/**
 * Pure-JS safe syntax highlighter returning line/token arrays for React rendering.
 */
export function tokenizeCode(code = "", langId = "plaintext") {
  const lines = code.replace(/\r\n/g, "\n").split("\n");
  const keywords = getKeywordsForLang(langId);

  return lines.map((line) => {
    if (langId === "plaintext") {
      return [{ type: "plain", text: line }];
    }

    const tokens = [];
    let i = 0;

    while (i < line.length) {
      const rest = line.slice(i);

      // Line comments
      if (
        ((langId === "python" || langId === "bash") && rest.startsWith("#")) ||
        ((langId === "sql") && rest.startsWith("--")) ||
        (!["python", "bash", "sql", "html"].includes(langId) && rest.startsWith("//"))
      ) {
        tokens.push({ type: "comment", text: rest });
        break;
      }

      // HTML / CSS inline comments
      const blockComment = rest.match(/^(\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->)/);
      if (blockComment) {
        tokens.push({ type: "comment", text: blockComment[0] });
        i += blockComment[0].length;
        continue;
      }

      // Python / TS decorators
      if (rest.startsWith("@") && /^@[A-Za-z_][\w.]*/.test(rest)) {
        const decMatch = rest.match(/^@[A-Za-z_][\w.]*/)[0];
        tokens.push({ type: "decorator", text: decMatch });
        i += decMatch.length;
        continue;
      }

      // Strings (single, double, backtick)
      if (rest[0] === '"' || rest[0] === "'" || rest[0] === "`") {
        const quote = rest[0];
        let j = 1;
        while (j < rest.length) {
          if (rest[j] === "\\") {
            j += 2;
            continue;
          }
          if (rest[j] === quote) {
            j += 1;
            break;
          }
          j += 1;
        }
        const strText = rest.slice(0, j);
        // JSON property key distinction
        if (langId === "json" && /^\s*:/.test(rest.slice(j))) {
          tokens.push({ type: "attr", text: strText });
        } else {
          tokens.push({ type: "string", text: strText });
        }
        i += j;
        continue;
      }

      // HTML / JSX Tags
      if ((langId === "html" || langId === "jsx" || langId === "tsx") && /^<\/?[A-Za-z][\w.-]*/.test(rest)) {
        const tagMatch = rest.match(/^<\/?[A-Za-z][\w.-]*/)[0];
        tokens.push({ type: "tag", text: tagMatch });
        i += tagMatch.length;
        continue;
      }

      // CSS properties & hex colors
      if (langId === "css") {
        const hexMatch = rest.match(/^#[0-9a-fA-F]{3,8}\b/);
        if (hexMatch) {
          tokens.push({ type: "number", text: hexMatch[0] });
          i += hexMatch[0].length;
          continue;
        }
        const cssVar = rest.match(/^--[A-Za-z0-9-]+/);
        if (cssVar) {
          tokens.push({ type: "attr", text: cssVar[0] });
          i += cssVar[0].length;
          continue;
        }
      }

      // Numbers
      const numMatch = rest.match(/^\b\d+(\.\d+)?\b/);
      if (numMatch) {
        tokens.push({ type: "number", text: numMatch[0] });
        i += numMatch[0].length;
        continue;
      }

      // Identifiers / keywords / types / functions
      const wordMatch = rest.match(/^[A-Za-z_][A-Za-z0-9_]*/);
      if (wordMatch) {
        const word = wordMatch[0];
        const afterWord = rest.slice(word.length);

        if (keywords.has(word)) {
          tokens.push({ type: "keyword", text: word });
        } else if (/^\s*\(/.test(afterWord)) {
          tokens.push({ type: "function", text: word });
        } else if (/^[A-Z][A-Za-z0-9_]*$/.test(word)) {
          tokens.push({ type: "type", text: word });
        } else if (langId === "css" && /^\s*:/.test(afterWord)) {
          tokens.push({ type: "attr", text: word });
        } else {
          tokens.push({ type: "plain", text: word });
        }

        i += word.length;
        continue;
      }

      // Operators / punctuation
      const opMatch = rest.match(/^[=<>!+\-*/%&|^~?:;.,{}()[\]]+/);
      if (opMatch) {
        tokens.push({ type: "operator", text: opMatch[0] });
        i += opMatch[0].length;
        continue;
      }

      // Whitespace or any other character
      const wsMatch = rest.match(/^\s+/);
      if (wsMatch) {
        tokens.push({ type: "plain", text: wsMatch[0] });
        i += wsMatch[0].length;
        continue;
      }

      tokens.push({ type: "plain", text: rest[0] });
      i += 1;
    }

    return tokens.length > 0 ? tokens : [{ type: "plain", text: "" }];
  });
}
