/* eslint-disable no-undef */
/* eslint-disable quotes */
const { getDefaultConfig, mergeConfig } = require("@react-native/metro-config")
const path = require('path')
const { withRottAssets } = require('../../src/metro/withRottAssets')

const defaultConfig = getDefaultConfig(__dirname)
const { assetExts, sourceExts } = defaultConfig.resolver


const rottUiPath = path.resolve(__dirname, '../../')

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('metro-config').MetroConfig}
 */
const config = {
  watchFolders: [rottUiPath],
  transformer: {
    babelTransformerPath: require.resolve('react-native-svg-transformer'),

  },
  resolver: {
    assetExts: assetExts.filter((ext) => ext !== 'svg'),
    sourceExts: [...sourceExts, 'svg'],
    resolveRequest: (context, moduleName, platform) => {
      if (moduleName === 'rott.config') {
        return {
          type: 'sourceFile',
          filePath: path.resolve(__dirname, 'rott.config.ts'),
        }
      }

      // The library sits next to the example, so two copies of react-native exist: the root one
      // (used by the library's own assets) and this app's. Metro's asset transformer adds a
      // require of the registry itself and the alias does not reach it, so library images would
      // register in one registry while Image reads the other and render nothing. Pin both
      // registry modules to this app's copy.
      if (
        moduleName === 'react-native/Libraries/Image/AssetRegistry' ||
        moduleName === '@react-native/assets-registry/registry'
      ) {
        return {
          type: 'sourceFile',
          filePath: require.resolve(moduleName, { paths: [__dirname] }),
        }
      }

      // The library exports its package.json, as an installed copy would; the Components tab
      // reads the version from it.
      if (moduleName === '@tansuk/rott-ui/package.json') {
        return {
          type: 'sourceFile',
          filePath: path.resolve(rottUiPath, 'package.json'),
        }
      }

      if (moduleName === '@tansuk/rott-ui') {
        return {
          type: 'sourceFile',
          filePath: path.resolve(rottUiPath, 'src/index.tsx'),
        }
      }

      return context.resolveRequest(context, moduleName, platform)
    },
    nodeModulesPaths: [
      path.resolve(__dirname, 'node_modules'),
      path.resolve(rottUiPath, 'node_modules'),
    ],
  }
}

module.exports = withRottAssets(mergeConfig(defaultConfig, config), {projectRoot: __dirname})