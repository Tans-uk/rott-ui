import React from 'react'

import {StyleSheet} from 'react-native'

import {defaultThemeConfig} from '../../../providers/defaultThemeConfig'

// The global mocks swap in the default palette; this file needs an app palette from rott.config.
jest.unmock('../../../providers')
jest.unmock('../../../theme')
jest.mock('@rott-consumer-assets', () => ({images: {}, icons: {}}), {virtual: true})

const mockBars: {style?: unknown}[] = []

jest.mock('react-native-edge-to-edge', () => ({
  SystemBars: (props: {style?: unknown}) => {
    mockBars.push(props)

    return null
  },
}))

/**
 * Renders a Container inside RottProvider, both loaded in an isolated registry whose rott.config
 * has its own palette without grey-800, and returns its background and status bar icons.
 */
const renderWithOwnPalette = (props: object = {}) => {
  let result: {background?: unknown; icons?: unknown} = {}

  jest.isolateModules(() => {
    jest.doMock('rott.config', () => ({config: {colors: {primary: '#AA0000'}}}), {virtual: true})
    const {RottProvider, themeConfig} = require('../../../providers')
    const {Container} = require('../components')
    const {render} = require('@testing-library/react-native/pure')

    const {getByTestId, unmount} = render(
      <RottProvider>
        <Container testID='container' {...props} />
      </RottProvider>
    )
    try {
      // The palette really lacks grey-800, or this test would prove nothing.
      expect(themeConfig.colors['grey-800']).toBeUndefined()
      result = {
        background: StyleSheet.flatten(getByTestId('container').props.contentContainerStyle)
          ?.backgroundColor,
        icons: mockBars[mockBars.length - 1]?.style,
      }
    } finally {
      unmount()
    }
  })

  return result
}

beforeEach(() => {
  mockBars.length = 0
})

describe('Container with an app palette that has no grey-800', () => {
  it("paints the library's default grey-800 and uses light icons", () => {
    const {background, icons} = renderWithOwnPalette()

    expect(background).toBe(defaultThemeConfig.colors['grey-800'])
    expect(icons).toBe('light')
  })

  it('does the same when null is given', () => {
    const {background, icons} = renderWithOwnPalette({backgroundColor: null})

    expect(background).toBe(defaultThemeConfig.colors['grey-800'])
    expect(icons).toBe('light')
  })
})
