/* eslint-disable no-undef */
const path = require('path')

const rottUiRoot = path.resolve(__dirname, '../..')

module.exports = {
  preset: 'react-native',

  /**
   * Mirrors the `resolveRequest` hook in metro.config.js: the app consumes
   * @tansuk/rott-ui from source, not from the built lib/. Without this, Jest falls
   * back to Node resolution, finds no workspace symlink, and the suite cannot even
   * import the library.
   *
   * react / react-native are pinned to the app's own copies for the same reason the
   * babel module-resolver aliases them — the library resolves them from the repo
   * root otherwise, and two React copies in one renderer break hooks.
   */
  moduleNameMapper: {
    '^@tansuk/rott-ui$': path.join(rottUiRoot, 'src/index.tsx'),
    // The library exports its package.json; the Components tab reads the version from it.
    '^@tansuk/rott-ui/package.json$': path.join(rottUiRoot, 'package.json'),
    '^rott.config$': path.join(__dirname, 'rott.config.ts'),
    '^react$': path.join(__dirname, 'node_modules/react'),
    '^react-native$': path.join(__dirname, 'node_modules/react-native'),
    // The library imports the date picker too; the repo root has its own copy.
    '^@react-native-community/datetimepicker$': path.join(
      __dirname,
      'node_modules/@react-native-community/datetimepicker'
    ),
    '\\.svg': path.join(__dirname, '__mocks__/svgMock.js'),
  },

  // The sample code of the component pages is written here for the type check, not for Jest.
  testPathIgnorePatterns: ['/node_modules/', '<rootDir>/.snippets/'],
  modulePathIgnorePatterns: ['<rootDir>/.snippets/'],

  setupFilesAfterEnv: [path.join(__dirname, 'jest.setup.js')],

  // Before each test, every mock forgets the calls it recorded. React Native's own mocks record what
  // each view was given, and with it every screen drawn so far: the 442 tests of pages.test.tsx
  // filled 1.8 GB that way and ran out of memory on CI. Without the records they stay below 300 MB.
  clearMocks: true,

  transformIgnorePatterns: [
    'node_modules/(?!(' +
      'react-native|' +
      '@react-native|' +
      'react-native-\\w*|' +
      '@react-navigation/\\w*|' +
      '@react-native-community/\\w*|' +
      '@shopify/flash-list|' +
      'react-intl|' +
      'react-test-renderer|' +
      '@testing-library/react-native' +
      '))',
  ],
}
