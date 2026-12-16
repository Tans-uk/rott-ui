import React from 'react'

import {render} from '../../../__tests__/utils/testUtils'
import {themeConfig} from '../../../providers'
import {Image} from '../components'
import type {ImageTypes} from '../models'

describe('Image -> Custom Component', () => {
  const testId = {
    imageTestId: 'image-test-id',
  }
  const testIconName: ImageTypes = 'rott-happy'

  it('matches the image element snapshot', async () => {
    const {imageTestId} = testId
    const renderedIcon = await render(
      <Image testID={imageTestId} name={testIconName} width={50} height={50} />
    )

    expect(renderedIcon).toMatchSnapshot()
  })

  it('shows the image element once rendered', async () => {
    const {imageTestId} = testId
    const {getByTestId} = await render(
      <Image testID={imageTestId} name={testIconName} width={50} />
    )

    const imageElement = getByTestId(imageTestId)

    expect(imageElement).toBeOnTheScreen()
  })

  it('renders the image element with the given width', async () => {
    const {imageTestId} = testId
    const {getByTestId} = await render(
      <Image testID={imageTestId} name={testIconName} width={50} />
    )

    const imageElement = getByTestId(imageTestId)

    expect(imageElement).toHaveProp('width', 50)
  })

  it('renders the image element with the given height', async () => {
    const {imageTestId} = testId
    const {getByTestId} = await render(
      <Image testID={imageTestId} name={testIconName} height={50} />
    )

    const imageElement = getByTestId(imageTestId)

    expect(imageElement).toHaveProp('height', 50)
  })

  it('passes a local require() source through unchanged', async () => {
    const {imageTestId} = testId
    const {getByTestId} = await render(<Image testID={imageTestId} source={42} />)

    expect(getByTestId(imageTestId)).toHaveProp('source', 42)
  })

  it('passes an array of sources through unchanged', async () => {
    const {imageTestId} = testId
    const sources = [{uri: 'https://example.com/logo.png', width: 10, height: 10}]
    const {getByTestId} = await render(<Image testID={imageTestId} source={sources} />)

    expect(getByTestId(imageTestId)).toHaveProp('source', sources)
  })

  it('still asks a remote image to reload', async () => {
    const {imageTestId} = testId
    const {getByTestId} = await render(
      <Image testID={imageTestId} source={{uri: 'https://example.com/logo.png'}} />
    )

    expect(getByTestId(imageTestId)).toHaveProp('source', {
      uri: 'https://example.com/logo.png',
      cache: 'reload',
    })
  })

  it('keeps the cache policy a remote image sets', async () => {
    const {imageTestId} = testId
    const source = {uri: 'https://example.com/logo.png', cache: 'force-cache' as const}
    const {getByTestId} = await render(<Image testID={imageTestId} source={source} />)

    expect(getByTestId(imageTestId)).toHaveProp('source', source)
  })

  it('passes a local file uri through unchanged', async () => {
    const {imageTestId} = testId
    const source = {uri: 'file:///tmp/photo.jpg'}
    const {getByTestId} = await render(<Image testID={imageTestId} source={source} />)

    expect(getByTestId(imageTestId)).toHaveProp('source', source)
  })

  describe('an image name nothing is registered under', () => {
    let warn: jest.SpyInstance

    beforeEach(() => {
      warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
    })

    afterEach(() => {
      warn.mockRestore()
      delete (themeConfig.images as Record<string, unknown>)['registered-in-config']
      delete (themeConfig.images as Record<string, unknown>)['general-check']
    })

    it('renders without throwing and warns once, naming the image and rott.config', async () => {
      const {imageTestId} = testId
      const {getByTestId, rerenderAsync} = await render(
        <Image testID={imageTestId} name={'not-registered' as ImageTypes} />
      )

      expect(getByTestId(imageTestId)).toBeOnTheScreen()
      expect(warn).toHaveBeenCalledTimes(1)
      expect(warn.mock.calls[0][0]).toContain('not-registered')
      expect(warn.mock.calls[0][0]).toContain('rott.config')

      await rerenderAsync(<Image testID={imageTestId} name={'not-registered' as ImageTypes} />)

      expect(warn).toHaveBeenCalledTimes(1)
    })

    it('warns once for a missing name that is written in different cases', async () => {
      const {imageTestId} = testId
      const {rerenderAsync} = await render(
        <Image testID={imageTestId} name={'Case-Ghost' as ImageTypes} />
      )

      await rerenderAsync(<Image testID={imageTestId} name={'case-ghost' as ImageTypes} />)
      await rerenderAsync(<Image testID={imageTestId} name={'CASE-GHOST' as ImageTypes} />)

      expect(warn).toHaveBeenCalledTimes(1)
    })

    it('does not warn for an image registered through rott.config images', async () => {
      const {imageTestId} = testId
      ;(themeConfig.images as Record<string, unknown>)['registered-in-config'] = 7
      const {getByTestId} = await render(
        <Image testID={imageTestId} name={'registered-in-config' as ImageTypes} />
      )

      expect(getByTestId(imageTestId)).toHaveProp('source', 7)
      expect(warn).not.toHaveBeenCalled()
    })

    it('warns once for a name that used to be built in and is no longer bundled', async () => {
      const {imageTestId} = testId
      const {getByTestId} = await render(
        <Image testID={imageTestId} name={'general-check' as ImageTypes} />
      )

      expect(getByTestId(imageTestId)).toBeOnTheScreen()
      expect(warn).toHaveBeenCalledTimes(1)
      expect(warn.mock.calls[0][0]).toContain('general-check')
    })

    it('renders a former built-in name without a warning once rott.config registers it', async () => {
      const {imageTestId} = testId
      ;(themeConfig.images as Record<string, unknown>)['general-check'] = 11
      const {getByTestId} = await render(
        <Image testID={imageTestId} name={'general-check' as ImageTypes} />
      )

      expect(getByTestId(imageTestId)).toHaveProp('source', 11)
      expect(warn).not.toHaveBeenCalled()
    })

    it('does not warn when a source is given', async () => {
      const {imageTestId} = testId
      await render(
        <Image testID={imageTestId} name={'also-not-registered' as ImageTypes} source={3} />
      )

      expect(warn).not.toHaveBeenCalled()
    })
  })
})
