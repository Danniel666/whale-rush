// 用 Node.js 生成可直接转发的离线单文件。
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const read = (name, encoding = "utf8") => fs.readFileSync(path.join(root, name), encoding);
const audio = "data:audio/mpeg;base64," + read("assets/tide.mp3", "base64");
const result = read("index.html")
  .replace(
    /<link[^>]+href="src\/style.css"[^>]*>/,
    () => "<style>" + read("src/style.css") + "</style>",
  )
  .replace(
    /<script src="(src\/\w+\.js)(?:\?v=[\d.]+)?"><\/script>/g,
    (_, name) => "<script>" + read(name).replace("assets/tide.mp3", audio) + "</script>",
  );
if (result.includes("<script src=") || !result.includes(audio)) throw Error("Incomplete bundle");
fs.mkdirSync(path.join(root, "dist"), { recursive: true });
fs.writeFileSync(
  path.join(root, "dist/WhaleRush.html"),
  result + "\n<!--\n" + read("LICENSE") + "-->",
);
