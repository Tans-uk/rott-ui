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
    'maxWidth',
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

  it('lets the content fill a scroll view with a maxHeight', async () => {
    const {scrollView, place, content} = await views({maxHeight: 24})

    expect(place).toEqual({maxHeight: scaled})
    expect(scrollView).not.toHaveProperty('maxHeight')
    expect(content.maxHeight).toBe('100%')
  })

  // The content can be smaller than the scroll view, by a `height`, a `size` or `flex` 0.
  it.each(['minWidth', 'minHeight'])('puts %s on both, scaled the same', async (name) => {
    const {scrollView, place, content} = await views({[name]: 24})

    expect(place).toEqual({[name]: scaled})
    expect(scrollView).not.toHaveProperty(name)
    expect(content[name]).toBe(scaled)
  })

  it('counts a percentage once', async () => {
    const {place, content} = await views({width: '50%', maxHeight: '40%'})

    expect(place).toEqual({width: '50%', maxHeight: '40%'})
    expect(content).not.toHaveProperty('width')
    expect(content.maxHeight).toBe('100%')
  })

  it.each([0, 0.5])('counts an opacity of %s once', async (opacity) => {
    const {scrollView, place, content} = await views({opacity})

    expect(place).toEqual({opacity})
    expect(scrollView).not.toHaveProperty('opacity')
    expect(content).not.toHaveProperty('opacity')
  })

  it('gives a height to the content only, which it also caps', async () => {
    const {scrollView, content} = await views({height: 24})

    expect(content).toMatchObject({height: scaled, maxHeight: scaled})
    expect(scrollView).not.toHaveProperty('height')
    expect(scrollView).not.toHaveProperty('style')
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

  it('gives relative to the scroll view only', async () => {
    const {scrollView, place, content} = await views({relative: true, top: 24})

    expect(place).toEqual({position: 'relative', top: scaled})
    expect(scrollView).not.toHaveProperty('relative')
    expect(content).not.toHaveProperty('position')
  })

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

/**
 * The style builder takes a missing width from `size` and a missing maxHeight from `height`. What
 * the scroll view has must not count as missing in the content, or the content fills a part of it.
 */
describe('Container props that go together', () => {
  it('fills a width that is given beside a size', async () => {
    const {place, content} = await views({width: 200, size: 'md'})

    expect(place).toEqual({width: display.normalize(200)})
    expect(content).not.toHaveProperty('width')
  })

  it('keeps a size without a usable width', async () => {
    expect((await views({size: 'md'})).content.width).toBe('50%')
    expect((await views({size: 'md', width: 'auto'})).content.width).toBe('50%')
  })

  it.each([300, '50%'])('fills a maxHeight of %s beside a height', async (maxHeight) => {
    const {place, content} = await views({height: 200, maxHeight})

    expect(place).toEqual({
      maxHeight: typeof maxHeight === 'number' ? display.normalize(maxHeight) : maxHeight,
    })
    expect(content).toMatchObject({height: display.normalize(200), maxHeight: '100%'})
  })

  it('reaches a minHeight above its height', async () => {
    const {place, content} = await views({height: 200, minHeight: 400})

    expect(place).toEqual({minHeight: display.normalize(400)})
    expect(content).toMatchObject({
      height: display.normalize(200),
      maxHeight: display.normalize(200),
      minHeight: display.normalize(400),
    })
  })

  it('reaches a minWidth above its size', async () => {
    const {place, content} = await views({size: 'md', minWidth: 300})

    expect(place).toEqual({minWidth: display.normalize(300)})
    expect(content).toMatchObject({width: '50%', minWidth: display.normalize(300)})
  })

  it('takes position over absolute, as every component does', async () => {
    const {place} = await views({position: 'relative', absolute: true})

    expect(place).toEqual({position: 'relative'})
  })

  it('scales both views by the height when asked to', async () => {
    const {place, content} = await views({
      heightNormalizeBased: true,
      height: 200,
      minHeight: 400,
    })

    expect(place).toEqual({minHeight: display.normalize(400, 'height')})
    expect(content).toMatchObject({
      height: display.normalize(200, 'height'),
      minHeight: display.normalize(400, 'height'),
    })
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
