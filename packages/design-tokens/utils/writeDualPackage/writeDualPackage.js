const fs = require('fs');
const path = require('path');

/**
 * Lets one import path serve both module formats. Bundlers read `module` and get
 * tree-shakable ESM. Node and Jest read `main` and get CommonJS.
 *
 * This keeps existing deep imports working, which an `exports` map in the root
 * package.json would not.
 * @param {string} directory - folder that holds index.js, index.d.ts and esm/index.js
 */
const writeDualPackage = (directory) => {
  const manifest = {
    main: './index.js',
    module: './esm/index.js',
    types: './index.d.ts',
    sideEffects: false,
  };

  fs.writeFileSync(
    path.join(directory, 'package.json'),
    `${JSON.stringify(manifest, null, 2)}\n`,
  );
};

module.exports = writeDualPackage;
