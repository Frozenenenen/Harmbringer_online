// Access to the browser version, the reference for all rules. HB_BROWSER: its folder, if this project lives somewhere else.
const path = require('path'), ROOT = path.join(__dirname, '..'), BROWSER = path.resolve(process.env.HB_BROWSER || path.join(ROOT, '..'));
module.exports = { ...require(path.join(BROWSER, 'tools/test/harness')), BROWSER, ROOT };
