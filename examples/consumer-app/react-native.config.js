const path = require('path')

// The library is the repository root, not a package in node_modules, so autolinking and codegen
// cannot find its native code by name. An app that installs the library from npm needs none of this.
module.exports = {
  dependencies: {
    '@tansuk/rott-ui': {
      root: path.resolve(__dirname, '../..'),
    },
  },
}
