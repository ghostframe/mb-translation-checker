const fs = require("fs");
const ts = require("typescript");

function getTranslationCallNodes(filepath) {
  const results = [];
  const fileContent = fs.readFileSync(filepath, "utf8");
  const sourceFile = ts.createSourceFile(
    filepath,
    fileContent,
    ts.ScriptTarget.Latest
  );

  function visit(node) {
    if (ts.isTaggedTemplateExpression(node) && ["t"].includes(node.tag.text)) {
      results.push({
        node,
        sourceFile,
      });
    }

    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
  return results;
}

function getTranslationDetails(translationInFile) {
  const { node, sourceFile } = translationInFile;
  if (!node.template) {
    throw new Error("No template found for node" + node);
  }
  const translationText = node.template
    .getText(sourceFile)
    .replaceAll(/[`\\]/g, "")
    .replaceAll("\\n", "\n");
  const filepathAndPosition = `${sourceFile.fileName}:${
    sourceFile.getLineAndCharacterOfPosition(node.pos).line + 1
  }`;
  return {
    translationText,
    filepathAndPosition,
    translationTextTrimmedWithoutExpressions:
      translationTextTrimmedWithoutExpressions(translationText),
  };
}

function translationTextTrimmedWithoutExpressions(text) {
  return text
    .split("\n")
    .map((line) => line.trimStart())
    .join("\n")
    .trim()
    .replace(/\${[^}]*}/g, "{}");
}

function getTranslationDetailsFromFile(filepath) {
  return getTranslationCallNodes(filepath).map((nodeWithFile) =>
    getTranslationDetails(nodeWithFile)
  );
}

module.exports = {
  getTranslationDetailsFromFile,
};
