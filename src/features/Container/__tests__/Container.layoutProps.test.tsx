import React from 'react'

import {StyleSheet} from 'react-native'

import {render} from '../../../__tests__/utils/testUtils'
import {display} from '../../../utils'
import {Container} from '../components'

type ContainerProps = React.ComponentProps<typeof Container>

/** What the scroll view and the content container in it are given. */
const views = async (props: ContainerProps) => {
  const {getByTestId} = await render(<Container testID='container' {...props} />)
  const {contentContainerStyle, ...scrollView} = getByTestId('container').props

  return {
    scrollView: scrollView as Record<string, unknown>,
    place: StyleSheet.flatten(scrollView.style) as Record<string, unknown> | undefined,
    content: StyleSheet.flatten(contentContainerStyle) as Record<string, unknown>,
  }
}

const scaled = display.normalize(24)

describe('Container layout props', () => {
  it('gives the scroll view no style without a prop that places the Container', async () => {
    const {scrollView} = await views({backgroundColor: 'white', paddingTop: 24, center: true})

    expect(scrollView).not.toHaveProperty('style')
  })

  it.each([
    ['paddingTop', scaled],
    ['paddingBottom', scaled],
    ['paddingLeft', scaled],
    ['paddingRight', scaled],
    ['paddingVertical', scaled],
    // The one padding that is not scaled.
    ['paddingHorizontal', 24],
    ['borderWidth', 24],
  ])('puts %s on the content only, inside of the background', async (name, value) => {
    const {scrollView, content} = await views({[name]: 24})

    expect(content[name]).toBe(value)
    expect(scrollView).not.toHaveProperty(name)
    expect(scrollView).not.toHaveProperty('style')
  })

  it.each([
    'marginTop',
    'marginBottom',
    'marginLeft',
    'marginRight',
    'marginVertical',
    'marginHorizontal',
    'width',
    'minWidth',
    'maxWidth',
    'minHeight',
    'maxHeight',
    'left',
    'right',
    'top',
    'bottom',
  ])('puts %s on the scroll view only, scaled', async (name) => {
    const {scrollView, place, content} = await views({[name]: 24})

    expect(place).toEqual({[name]: scaled})
    expect(scrollView).not.toHaveProperty(name)
    expect(content).not.toHaveProperty(name)
  })

  it('counts a percentage once', async () => {
    const {place, content} = await views({width: '50%', maxHeight: '40%'})

    expect(place).toEqual({width: '50%', maxHeight: '40%'})
    expect(content).not.toHaveProperty('width')
    expect(content).not.toHaveProperty('maxHeight')
  })

  it('counts the opacity once', async () => {
    const {scrollView, place, content} = await views({opacity: 0.5})

    expect(place).toEqual({opacity: 0.5})
    expect(scrollView).not.toHaveProperty('opacity')
    expect(content).not.toHaveProperty('opacity')
  })

  it.each([
    ['position', {position: 'absolute'}],
    ['absolute', {absolute: true}],
  ] as [string, ContainerProps][])(
    'takes the whole Container out of the page with %s, not its content',
    async (_, props) => {
      const {scrollView, place, content} = await views({...props, top: 0, left: 0, right: 0})

      expect(place).toEqual({position: 'absolute', top: 0, left: 0, right: 0})
      expect(scrollView).not.toHaveProperty('position')
      expect(scrollView).not.toHaveProperty('absolute')
      expect(content).not.toHaveProperty('position')
    }
  )

  it('scales what places the Container by the height when asked to', async () => {
    const {place} = await views({marginTop: 24, heightNormalizeBased: true})

    expect(place).toEqual({marginTop: display.normalize(24, 'height')})
  })

  it('leaves out what is undefined', async () => {
    const {scrollView} = await views({marginTop: undefined, absolute: false, width: undefined})

    expect(scrollView).not.toHaveProperty('style')
  })

  it('keeps every other layout prop on both', async () => {
    const both = {
      backgroundColor: '#123456',
      borderRadius: 40,
      flex: 2,
      gap: 16,
      zIndex: 5,
    }
    const {scrollView, content} = await views(both)

    expect(scrollView).toMatchObject(both)
    expect(content).toMatchObject(both)
  })

  it('keeps what only the scroll view draws', async () => {
    const drawn = {
      borderTopWidth: 1,
      borderTopColor: '#123456',
      elevation: 8,
      shadowColor: '#123456',
      shadowOpacity: 1,
    }

    expect((await views(drawn)).scrollView).toMatchObject(drawn)
  })

  it('gives the style of the app to the content', async () => {
    const {scrollView, content} = await views({style: {marginTop: 7, paddingHorizontal: 9}})

    expect(content).toMatchObject({marginTop: 7, paddingHorizontal: 9})
    expect(scrollView).not.toHaveProperty('style')
  })
})

describe('Container noPadding', () => {
  it('leaves nothing of a paddingHorizontal given with it', async () => {
    const {scrollView, content} = await views({noPadding: true, paddingHorizontal: 24})

    expect(content.paddingHorizontal).toBe(0)
    expect(scrollView).not.toHaveProperty('paddingHorizontal')
  })

  it('leaves the other paddings', async () => {
    const {content} = await views({noPadding: true, paddingLeft: 24, paddingTop: 24})

    expect(content).toMatchObject({paddingLeft: scaled, paddingTop: scaled})
  })
})
