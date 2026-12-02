import React from 'react'

import {StyleSheet} from 'react-native'

import {render} from '../../../__tests__/utils/testUtils'
import type {ThemeConfig} from '../../../models'
import {RottProvider, themeConfig} from '../../../providers'
import {Label} from '../../Label'
import {ModalComponent} from '../components'
import type {ModalProps} from '../models'

// The global jest.setup mock of providers hands components a themeConfig the provider cannot
// change, so use the real one to exercise the config path.
jest.unmock('../../../providers')

const BAND_ID = 'slide-to-close-button-test-id'

const base: ModalProps = {
  header: {title: 'Title'},
  visible: true,
  height: 50,
  onClose: jest.fn(),
}

const renderModal = (props: ModalProps = {}, config?: ThemeConfig) =>
  render(
    <ModalComponent {...base} {...props}>
      <Label>content</Label>
    </ModalComponent>,
    config
      ? {wrapper: ({children}: any) => <RottProvider config={config}>{children}</RottProvider>}
      : undefined
  )

/** Collects borderTopStartRadius / borderTopEndRadius of every node in the rendered tree. */
const collectRadii = (node: any, out: number[] = []): number[] => {
  if (!node || typeof node !== 'object') return out
  if (Array.isArray(node)) {
    node.forEach((n) => collectRadii(n, out))

    return out
  }
  const style = StyleSheet.flatten(node.props?.style) as any
  if (style?.borderTopStartRadius !== undefined) out.push(style.borderTopStartRadius)
  if (style?.borderTopEndRadius !== undefined) out.push(style.borderTopEndRadius)
  collectRadii(node.children, out)

  return out
}

const hasPanHandlers = (el: any) =>
  !!el.props.onResponderGrant || !!el.props.onStartShouldSetResponder

/** The strip Item: the nearest ancestor of the icon that carries the top radius. */
const stripBand = (icon: any) => {
  let node = icon.parent
  while (node && StyleSheet.flatten(node.props?.style)?.borderTopStartRadius === undefined) {
    node = node.parent
  }
  if (!node) throw new Error('strip band not found')

  return node
}

describe('Modal sheet options', () => {
  describe('radius', () => {
    it('keeps 24 everywhere by default', async () => {
      const r = await renderModal({slideToClose: true})
      const radii = collectRadii(r.toJSON())
      expect(radii.length).toBeGreaterThanOrEqual(4)
      expect(radii.every((x) => x === 24)).toBe(true)
    })

    it('applies sheetRadius to the container, header area and strip', async () => {
      const def = collectRadii((await renderModal({slideToClose: true})).toJSON())
      const r = await renderModal({slideToClose: true, sheetRadius: 16})
      const radii = collectRadii(r.toJSON())
      expect(radii).toHaveLength(def.length)
      expect(radii.every((x) => x === 16)).toBe(true)
    })

    it('accepts sheetRadius 0', async () => {
      const radii = collectRadii((await renderModal({slideToClose: true, sheetRadius: 0})).toJSON())
      expect(radii.every((x) => x === 0)).toBe(true)
    })

    const containerStyle = (r: any) =>
      StyleSheet.flatten(r.getByTestId('pressable-test-id').props.style)

    it('shows the 24 radius on the container style, also without a header', async () => {
      for (const header of [{title: 'Title'}, undefined]) {
        const style = containerStyle(await renderModal({header}))
        expect(style.borderTopStartRadius).toBe(24)
        expect(style.borderTopEndRadius).toBe(24)
      }
    })

    it('shows sheetRadius and the config radius on the container style', async () => {
      const prop = containerStyle(await renderModal({header: undefined, sheetRadius: 16}))
      expect(prop.borderTopStartRadius).toBe(16)
      expect(prop.borderTopEndRadius).toBe(16)
      const cfg = containerStyle(
        await renderModal({header: undefined}, {modal: {sheetRadius: 16}} as ThemeConfig)
      )
      expect(cfg.borderTopStartRadius).toBe(16)
      expect(cfg.borderTopEndRadius).toBe(16)
    })

    it('fullScreen is square everywhere: container and header are 0', async () => {
      const r = await renderModal({fullScreen: true})
      const style = containerStyle(r)
      expect(style.borderTopStartRadius).toBe(0)
      expect(style.borderTopEndRadius).toBe(0)
      const radii = collectRadii(r.toJSON())
      expect(radii.length).toBeGreaterThan(0)
      expect(radii.every((x) => x === 0)).toBe(true)
    })

    it('fullScreen ignores sheetRadius: container and header stay 0', async () => {
      const r = await renderModal({fullScreen: true, sheetRadius: 16})
      expect(containerStyle(r).borderTopStartRadius).toBe(0)
      expect(collectRadii(r.toJSON()).every((x) => x === 0)).toBe(true)
    })

    it('reads the rott.config default, and the prop beats it', async () => {
      const config = {modal: {sheetRadius: 16}} as ThemeConfig
      const fromConfig = collectRadii((await renderModal({}, config)).toJSON())
      expect(fromConfig.length).toBeGreaterThan(0)
      expect(fromConfig.every((x) => x === 16)).toBe(true)
      const fromProp = collectRadii((await renderModal({sheetRadius: 8}, config)).toJSON())
      expect(fromProp.every((x) => x === 8)).toBe(true)
    })
  })

  describe('handle', () => {
    it('pill without slideToClose: visual only, 24pt band with a 40x4 pill', async () => {
      const {getByTestId} = await renderModal({
        handleVariant: 'pill',
        showHandle: true,
      })
      const band = getByTestId(BAND_ID)
      expect(hasPanHandlers(band)).toBe(false)
      expect(band.props.accessible).toBe(false)
      expect(StyleSheet.flatten(band.props.style).height).toBe(24)
      // no `line` icon: the band holds only the pill
      expect(band.children).toHaveLength(1)
      expect((band.children[0] as any).props.name).not.toBe('line')
      const pill = getByTestId(`${BAND_ID}-pill`)
      const style = StyleSheet.flatten(pill.props.style)
      expect(style.width).toBe(40)
      expect(style.height).toBe(4)
      expect(style.borderRadius).toBe(2)
      expect(style.backgroundColor).toBe(themeConfig.colors['neutral-alpha-200'])
    })

    it('pill with slideToClose: pan handlers and a hitSlop that extends the band', async () => {
      const {getByTestId} = await renderModal({handleVariant: 'pill', slideToClose: true})
      const band = getByTestId(BAND_ID)
      expect(hasPanHandlers(band)).toBe(true)
      const slop = band.props.hitSlop
      expect(slop.top).toBeGreaterThan(0)
      expect(slop.bottom).toBeGreaterThan(0)
    })

    it.each(['strip', 'pill'] as const)(
      'slideToClose with showHandle false keeps an invisible drag band (%s)',
      async (variant) => {
        const {getByTestId, queryByTestId} = await renderModal({
          slideToClose: true,
          showHandle: false,
          handleVariant: variant,
        })
        const band = getByTestId(BAND_ID)
        expect(hasPanHandlers(band)).toBe(true)
        expect(queryByTestId(`${BAND_ID}-pill`)).toBeNull()
        expect(band.children.length).toBe(0)
      }
    )

    it('strip with showHandle but no slideToClose: icon, no pan handlers', async () => {
      const {getByTestId} = await renderModal({showHandle: true})
      expect(hasPanHandlers(stripBand(getByTestId(BAND_ID)))).toBe(false)
    })

    it('strip with slideToClose: the strip band carries the pan handlers', async () => {
      const {getByTestId} = await renderModal({slideToClose: true})
      expect(hasPanHandlers(stripBand(getByTestId(BAND_ID)))).toBe(true)
    })

    it.each(['strip', 'pill'] as const)(
      'header-less sheet with an explicit showHandle draws the %s handle',
      async (variant) => {
        const {getByTestId} = await renderModal({
          header: undefined,
          showHandle: true,
          handleVariant: variant,
        })
        expect(getByTestId(BAND_ID)).toBeOnTheScreen()
      }
    )

    it('header-less showHandle with slideToClose is draggable', async () => {
      const {getByTestId} = await renderModal({
        header: undefined,
        showHandle: true,
        slideToClose: true,
        handleVariant: 'pill',
      })
      expect(hasPanHandlers(getByTestId(BAND_ID))).toBe(true)
    })

    describe('strip band background', () => {
      const bg = (r: any) => StyleSheet.flatten(stripBand(r.getByTestId(BAND_ID)).props.style)

      it('header-less strip band is transparent by default', async () => {
        const r = await renderModal({header: undefined, showHandle: true})
        expect(bg(r).backgroundColor).toBeUndefined()
      })

      it('header-less strip band takes an explicit panResponderBackgroundColor', async () => {
        const r = await renderModal({
          header: undefined,
          showHandle: true,
          panResponderBackgroundColor: '#123456',
        })
        expect(bg(r).backgroundColor).toBe('#123456')
      })

      it('strip band in a header keeps the grey-800 default', async () => {
        const r = await renderModal({slideToClose: true})
        expect(bg(r).backgroundColor).toBe(themeConfig.colors['grey-800'])
      })
    })

    it('header-less slideToClose alone draws no handle (unchanged)', async () => {
      const {queryByTestId} = await renderModal({header: undefined, slideToClose: true})
      expect(queryByTestId(BAND_ID)).toBeNull()
    })

    it('draws no handle for fullScreen', async () => {
      const {queryByTestId} = await renderModal({fullScreen: true, showHandle: true})
      expect(queryByTestId(BAND_ID)).toBeNull()
    })

    it('reads handleVariant from rott.config', async () => {
      const {getByTestId} = await renderModal({showHandle: true}, {
        modal: {handleVariant: 'pill'},
      } as ThemeConfig)
      expect(getByTestId(`${BAND_ID}-pill`)).toBeOnTheScreen()
    })
  })
})
