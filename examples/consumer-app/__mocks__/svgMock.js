/**
 * An SVG file as react-native-svg-transformer turns it into a module: a component as the default
 * export. The library's Icon renders `module.default`, so a bare string would not do.
 */
const React = require('react');

const SvgMock = props => React.createElement('SvgMock', props);

module.exports = { __esModule: true, default: SvgMock };
