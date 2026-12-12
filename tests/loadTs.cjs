const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
module.exports = function loader(overrides = {}) {
  const cache = new Map();
  function load(file) {
    file = path.resolve(__dirname, '..', file);
    if (cache.has(file)) return cache.get(file).exports;
    if (file.endsWith('.json')) return JSON.parse(fs.readFileSync(file, 'utf8'));
    const module = { exports: {} }; cache.set(file, module);
    const compiled = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true }
    }).outputText;
    const resolve = name => {
      if (name in overrides) return overrides[name];
      if (!name.startsWith('.')) return require(name);
      const target = path.resolve(path.dirname(file), name);
      return load(target.endsWith('.json') ? target : `${target}.ts`);
    };
    new Function('require', 'module', 'exports', compiled)(resolve, module, module.exports);
    return module.exports;
  }
  return load;
};
