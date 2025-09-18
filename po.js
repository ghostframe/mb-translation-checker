const gettextParser = require("gettext-parser");
const fs = require("fs");

const removePlaceholdersFromMessageId = (messageId) => {
  return messageId.replace(/\{[0-9]+\}/g, "{}").trim();
};

function getPoContents(poFilePath) {
  return gettextParser.po.parse(fs.readFileSync(poFilePath, "utf8"))
    .translations;
}

function getMsgIds(poTranslations) {
  const poTranslationsWithoutContext = poTranslations[""];

  return Object.values(poTranslationsWithoutContext).map((msg) =>
    removePlaceholdersFromMessageId(msg.msgid)
  );
}

function getMsgIdsFromPoFile(poFilePath) {
  return getMsgIds(getPoContents(poFilePath));
}

module.exports = {
  getMsgIdsFromPoFile,
};
