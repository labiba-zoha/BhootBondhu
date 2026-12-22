import fs from "node:fs";
let files = fs.readdirSync("dist/assets");
let read = (ext) =>
  fs.readFileSync("dist/assets/" + files.find((f) => f.endsWith(ext)), "utf8");
fs.writeFileSync(
  "../BhootBondhu-Lantern-City.html",
  '<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>BhootBondhu • Lantern City</title><style>' +
    read(".css") +
    "</style><body><div id=root></div><script>" +
    read(".js").replace(/<\/script/gi, "<\\/script") +
    "</script></body></html>",
);
