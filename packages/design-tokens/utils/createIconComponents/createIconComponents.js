const { transform } = require('@svgr/core');
const fs = require('fs');
const path = require('path');
const babel = require('@babel/core');
const pascalCase = require('../pascalCase/pascalCase');
const createFileHeader = require('../createFileHeader/createFileHeader');
const indentLine = require('../indentLine/indentLine');
const writeDualPackage = require('../writeDualPackage/writeDualPackage');

const BABEL_OPTIONS = {
  plugins: [
    '@babel/plugin-transform-react-jsx',
    '@babel/plugin-transform-modules-commonjs',
  ],
};

// ESM output for bundlers. Object spread avoids repeating Babel's helpers in
// every icon file.
const ESM_BABEL_OPTIONS = {
  plugins: [['@babel/plugin-transform-react-jsx', { useSpread: true }]],
};

const ICON_TYPES = `import type {
  ForwardRefExoticComponent,
  RefAttributes,
  SVGProps,
} from 'react';
import type { IconName } from '../../../types';

export type IconComponent = ForwardRefExoticComponent<
  Omit<SVGProps<SVGSVGElement>, 'ref'> & RefAttributes<SVGSVGElement>
>;

declare const icons: Record<IconName, IconComponent>;

export default icons;

`;

async function createIconComponents() {
  const icons = {};

  const sourceIconsDir = path.join(__dirname, '..', '..', 'assets/icons/');
  const buildIconsDir = path.join(
    __dirname,
    '..',
    '..',
    'build/assets/icons/react/',
  );
  const esmIconsDir = path.join(buildIconsDir, 'esm/');

  const svgFiles = fs
    .readdirSync(sourceIconsDir)
    .filter(fileName => path.extname(fileName).toLowerCase() === '.svg');

  svgFiles.forEach(function (filename) {
    const fileContent = fs.readFileSync(sourceIconsDir + filename, 'utf-8');
    icons[filename.substr(0, filename.lastIndexOf('.'))] = fileContent;
  });

  for (let i = 0; i < Object.keys(icons).length; i++) {
    const iconName = Object.keys(icons)[i];
    const componentName = pascalCase(iconName);

    const reactComponent = await transform(
      icons[iconName],
      { icon: true, ref: true, plugins: ['@svgr/plugin-jsx'] },
      { componentName },
    );

    fs.mkdirSync(esmIconsDir, { recursive: true });

    const compiledComponent = babel.transformSync(
      reactComponent,
      BABEL_OPTIONS,
    );

    fs.writeFileSync(
      buildIconsDir + `${componentName}.js`,
      compiledComponent.code,
    );

    // Vite keeps an unused icon unless its forwardRef call is marked pure.
    const pureComponent = reactComponent.replace(
      '= forwardRef(',
      '= /*#__PURE__*/forwardRef(',
    );
    fs.writeFileSync(
      esmIconsDir + `${componentName}.js`,
      babel.transformSync(pureComponent, ESM_BABEL_OPTIONS).code,
    );
  }

  let iconComponentsIndexFile = '';
  let iconComponentsImports = '';
  let iconComponentsExport = `const icons = {\n`;
  let iconNamedExports = '';
  let iconTypes = ICON_TYPES;
  iconComponentsIndexFile = createFileHeader(iconComponentsIndexFile);

  for (let i = 0; i < Object.keys(icons).length; i++) {
    const iconName = Object.keys(icons)[i];
    const componentName = pascalCase(iconName);
    iconComponentsImports = iconComponentsImports.concat(
      `import ${componentName} from './${componentName}';\n`,
    );
    iconComponentsExport = iconComponentsExport.concat(
      indentLine(`'${iconName}': ${componentName},\n`, 2),
    );
    // The suffix keeps names such as Link, Map and Infinity free for apps.
    iconNamedExports += `export { ${componentName} as ${componentName}Icon };\n`;
    iconTypes += `export declare const ${componentName}Icon: IconComponent;\n`;
  }

  iconComponentsExport = iconComponentsExport.concat(
    '};\n\n export default icons;\n',
  );
  iconComponentsIndexFile = iconComponentsIndexFile.concat(
    iconComponentsImports,
  );
  iconComponentsIndexFile = iconComponentsIndexFile.concat('\n');
  iconComponentsIndexFile =
    iconComponentsIndexFile.concat(iconComponentsExport, '\n', iconNamedExports);

  const compiledIndex = babel.transformSync(
    iconComponentsIndexFile,
    BABEL_OPTIONS,
  );
  fs.writeFileSync(buildIconsDir + 'index.js', compiledIndex.code);
  fs.writeFileSync(esmIconsDir + 'index.js', iconComponentsIndexFile);
  fs.writeFileSync(buildIconsDir + 'index.d.ts', iconTypes);
  writeDualPackage(buildIconsDir);
}

module.exports = createIconComponents;
