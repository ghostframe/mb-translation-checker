const glob = require("glob");
const { getMsgIdsFromPoFile } = require("./po");
const fs = require("fs");
const { getTranslationDetailsFromFile } = require("./ts");

const mbDir = process.argv[2];
const locale = process.argv[3];

if (!mbDir || !locale) {
  console.error("usage: node index.js <metabase-dir> <locale>");
  process.exit(1);
}

const msgIds = getMsgIdsFromPoFile(`${mbDir}/locales/${locale}.po`);

const tsFiles = glob.sync(`${mbDir}/frontend/src/**/*.{ts,tsx}`, {
  ignore: ["**/*.spec.ts", "**/test/**"],
});

const translations = tsFiles.flatMap((file) =>
  getTranslationDetailsFromFile(file)
);

const missingTranslations = translations.filter(
  (call) =>
    !msgIds.includes(call.translationText) &&
    !msgIds.includes(call.translationTextTrimmedWithoutExpressions)
);

console.log(
  "Found",
  missingTranslations.length,
  "missing translations. Writing them to missing-translations.txt"
);

fs.writeFileSync(
  "missing-translations.txt",
  missingTranslations
    .map(
      (translation) =>
        `${translation.filepathAndPosition.replace(mbDir + "/", "")}: ${
          translation.translationTextTrimmedWithoutExpressions
        }`
    )
    .join("\n")
);

console.log("Done");
