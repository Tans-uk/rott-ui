import React from 'react'

import {render} from '../../../__tests__/utils/testUtils'
import {Container} from '../components'

const mockBars: {style?: unknown; hidden?: unknown}[] = []

jest.mock('react-native-edge-to-edge', () => ({
  SystemBars: (props: {style?: unknown; hidden?: unknown}) => {
    mockBars.push(props)

    return null
  },
}))

/** The props of the SystemBars the last render gave. */
const lastBars = () => mockBars[mockBars.length - 1]

beforeEach(() => {
  mockBars.length = 0
})

describe('Container status bar icons follow the background', () => {
  it('uses light icons over the default background, grey-800', async () => {
    await render(<Container />)

    expect(lastBars()?.style).toBe('light')
  })

  it.each([
    ['grey-800', 'light'],
    ['grey-900', 'light'],
    ['primary', 'light'],
    ['grey-100', 'dark'],
    ['white', 'dark'],
    ['secondary', 'dark'],
    // Whatever shows through is unknown; dark icons, as before and as the system default.
    ['transparent', 'dark'],
  ])('uses %s -> %s icons', async (backgroundColor, style) => {
    await render(<Container backgroundColor={backgroundColor} />)

    expect(lastBars()?.style).toBe(style)
  })

  it('keeps dark icons over a literal colour, as before', async () => {
    await render(<Container backgroundColor='#101010' />)

    expect(lastBars()?.style).toBe('dark')
  })

  it('keeps the status bar hidden unless showStatusBar is set', async () => {
    await render(<Container />)
    expect(lastBars()?.hidden).toEqual({statusBar: true})

    await render(<Container showStatusBar />)
    expect(lastBars()?.hidden).toEqual({statusBar: false})
  })

  it('uses light icons when null is given, as over the default background', async () => {
    await render(<Container backgroundColor={null as unknown as string} />)

    expect(lastBars()?.style).toBe('light')
  })
})
