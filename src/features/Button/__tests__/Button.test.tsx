import React from 'react'

import {StyleSheet} from 'react-native'

import {commonUiTestExtension} from '../../../__tests__/utils/commonUiTestExtension'
import {contrast} from '../../../__tests__/utils/contrast'
import {setFontScale} from '../../../__tests__/utils/fontScale'
import {fireEvent, render} from '../../../__tests__/utils/testUtils'
import {colorFromVariant, display} from '../../../utils'
import {resetWarnUnnamed} from '../../../utils/warnUnnamed'
import {Label} from '../../Label'
import {Button} from '../components'

import {within} from '@testing-library/react-native'

const testId = {
  buttonTestId: 'button-test-id',
  buttonLoadingIndicatiorTestId: 'button-loading-indicator-test-id',
  buttonLoadingTextTestId: 'button-loading-text-test-id',
  buttonLeftIconTestId: 'button-left-icon-test-id',
  buttonLeftImageTestId: 'button-left-image-test-id',
  buttonRightIconTestId: 'button-right-icon-test-id',
  buttonRightImageTestId: 'button-right-image-test-id',
  buttonText: 'Test Button',
}

describe('Button -> Custom Component', () => {
  it('matches the button snapshot', async () => {
    const {buttonTestId, buttonText} = testId
    const rendered = await render(<Button testID={buttonTestId}>{buttonText}</Button>)

    expect(rendered).toMatchSnapshot()
  })

  it('shows the button but not the loading icon', async () => {
    const {buttonTestId, buttonText, buttonLoadingIndicatiorTestId} = testId
    const {getByTestId, queryByTestId} = await render(
      <Button testID={buttonTestId}>{buttonText}</Button>
    )

    const buttonElement = getByTestId(buttonTestId)
    const loadingIndicator = queryByTestId(buttonLoadingIndicatiorTestId)

    expect(buttonElement).toBeOnTheScreen()
    expect(loadingIndicator).not.toBeOnTheScreen()
  })

  it('renders the button with loading text and a loading icon', async () => {
    const {buttonTestId, buttonText, buttonLoadingTextTestId, buttonLoadingIndicatiorTestId} =
      testId
    // Render the loading state directly instead of re-rendering: flipping disabled on a mounted TouchableOpacity starts an opacity animation that loads React Native's legacy renderer, which rejects react 19.2.4 in this Jest setup.
    const {getByTestId} = await render(
      <Button testID={buttonTestId} isLoading loadingText='Loading'>
        {buttonText}
      </Button>
    )
    const buttonElement = getByTestId(buttonTestId)
    const loadingIndicator = getByTestId(buttonLoadingIndicatiorTestId)
    const loadingText = getByTestId(buttonLoadingTextTestId)

    expect(buttonElement).toBeOnTheScreen()
    expect(loadingIndicator).toBeOnTheScreen()
    expect(loadingText).toBeOnTheScreen()
  })

  it('cannot be pressed while the button is disabled', async () => {
    const {buttonTestId, buttonText} = testId
    const onPressMock = jest.fn()
    const {getByTestId} = await render(
      <Button testID={buttonTestId} disabled onPress={onPressMock}>
        {buttonText}
      </Button>
    )

    const buttonElemet = getByTestId(buttonTestId)
    fireEvent.press(buttonElemet)

    expect(onPressMock).not.toHaveBeenCalled()
  })

  it('renders the correct icon when the left icon prop is given', async () => {
    const {buttonTestId, buttonText, buttonLeftIconTestId} = testId
    const {getByTestId} = await render(
      <Button testID={buttonTestId} leftIcon={{name: 'remove-circle'}}>
        {buttonText}
      </Button>
    )

    const leftIconElement = getByTestId(buttonLeftIconTestId)

    expect(leftIconElement).toBeOnTheScreen()
  })

  it('renders the correct image when the left image prop is given', async () => {
    const {buttonTestId, buttonText, buttonLeftImageTestId} = testId
    const {getByTestId} = await render(
      <Button testID={buttonTestId} leftImage={{name: 'rott-happy', absolute: true}}>
        {buttonText}
      </Button>
    )

    const leftIconElement = getByTestId(buttonLeftImageTestId)

    expect(leftIconElement).toBeOnTheScreen()
    expect(leftIconElement).toHaveProp('source')
  })

  it('hides the given left icon while the button is loading', async () => {
    const {buttonText, buttonLeftIconTestId} = testId
    const {queryByTestId} = await render(
      <Button leftIcon={{name: 'remove-circle'}} isLoading>
        {buttonText}
      </Button>
    )

    const leftIcon = queryByTestId(buttonLeftIconTestId)

    expect(leftIcon).not.toBeOnTheScreen()
  })

  it('shows the button rendered with the outline variant', async () => {
    const {buttonTestId, buttonText} = testId
    const {getByTestId} = await render(
      <Button variant='primary-outline' testID={buttonTestId}>
        {buttonText}
      </Button>
    )

    const buttonElement = getByTestId(buttonTestId)

    expect(buttonElement).toBeOnTheScreen()
    expect(buttonElement).toHaveStyle({
      backgroundColor: 'transparent',
      borderColor: colorFromVariant('primary'),
    })
  })

  it('renders the correct icon when the right icon prop is given', async () => {
    const {buttonTestId, buttonText, buttonRightIconTestId} = testId
    const {getByTestId} = await render(
      <Button testID={buttonTestId} rightIcon={{name: 'remove-circle'}}>
        {buttonText}
      </Button>
    )

    const rightIconElement = getByTestId(buttonRightIconTestId)

    expect(rightIconElement).toBeOnTheScreen()
  })

  it('renders the correct image when the right image prop is given', async () => {
    const {buttonTestId, buttonText, buttonRightImageTestId} = testId
    const {getByTestId} = await render(
      <Button testID={buttonTestId} rightImage={{name: 'rott-happy', absolute: true}}>
        {buttonText}
      </Button>
    )

    const rightImageElement = getByTestId(buttonRightImageTestId)

    expect(rightImageElement).toBeOnTheScreen()
    expect(rightImageElement).toHaveProp('source')
  })

  it('hides the given right icon while the button is loading', async () => {
    const {buttonText, buttonRightIconTestId} = testId
    const {queryByTestId} = await render(
      <Button rightIcon={{name: 'remove-circle'}} isLoading>
        {buttonText}
      </Button>
    )

    const rightIcon = queryByTestId(buttonRightIconTestId)

    expect(rightIcon).not.toBeOnTheScreen()
  })

  it('applies the given borderWidth and borderColor on a non-outline variant', async () => {
    const {buttonTestId, buttonText} = testId
    const {getByTestId} = await render(
      <Button testID={buttonTestId} variant='primary' borderWidth={1} borderColor='#747775'>
        {buttonText}
      </Button>
    )

    expect(getByTestId(buttonTestId)).toHaveStyle({
      borderWidth: 1,
      borderColor: '#747775',
    })
  })

  it("keeps the outline variant's own border behaviour when no border props are given", async () => {
    const {buttonTestId, buttonText} = testId
    const {getByTestId} = await render(
      <Button testID={buttonTestId} variant='primary-outline'>
        {buttonText}
      </Button>
    )

    expect(getByTestId(buttonTestId)).toHaveStyle({
      borderWidth: 2,
      borderColor: colorFromVariant('primary'),
    })
  })

  it('prefers an explicit borderColor over the variant colour on the outline variant', async () => {
    const {buttonTestId, buttonText} = testId
    const {getByTestId} = await render(
      <Button testID={buttonTestId} variant='primary-outline' borderColor='#747775'>
        {buttonText}
      </Button>
    )

    expect(getByTestId(buttonTestId)).toHaveStyle({
      borderWidth: 2,
      borderColor: '#747775',
    })
  })

  it('leaves borderColor unset on a non-outline variant with no border props', async () => {
    const {buttonTestId, buttonText} = testId
    const {getByTestId} = await render(
      <Button testID={buttonTestId} variant='primary'>
        {buttonText}
      </Button>
    )

    expect(getByTestId(buttonTestId)).toHaveStyle({
      borderWidth: undefined,
      borderColor: undefined,
    })
  })

  it('makes the width relative to the container rather than a fixed pixel value when size is full', async () => {
    const {buttonTestId, buttonText} = testId
    const {getByTestId} = await render(
      <Button testID={buttonTestId} size='full'>
        {buttonText}
      </Button>
    )

    expect(getByTestId(buttonTestId)).toHaveStyle({width: '100%'})
  })

  it('makes the default button width relative to the container when no size is given', async () => {
    const {buttonTestId, buttonText} = testId
    const {getByTestId} = await render(<Button testID={buttonTestId}>{buttonText}</Button>)

    expect(getByTestId(buttonTestId)).toHaveStyle({width: '100%'})
  })

  it('gives the xl size its own width and height', async () => {
    const {buttonTestId, buttonText} = testId
    const {getByTestId} = await render(
      <Button testID={buttonTestId} size='xl'>
        {buttonText}
      </Button>
    )

    expect(getByTestId(buttonTestId)).toHaveStyle({
      width: '85%',
      height: display.px(64),
    })
  })

  it('gives the xxl size its own width and height', async () => {
    const {buttonTestId, buttonText} = testId
    const {getByTestId} = await render(
      <Button testID={buttonTestId} size='xxl'>
        {buttonText}
      </Button>
    )

    expect(getByTestId(buttonTestId)).toHaveStyle({
      width: '92.5%',
      height: display.px(72),
    })
  })

  it('uses the fontFamily it is given', async () => {
    const {buttonText} = testId
    const {getByText} = await render(<Button fontFamily='Inter-Light'>{buttonText}</Button>)

    expect(getByText(buttonText)).toHaveStyle({fontFamily: 'Inter-Light'})
  })

  it('keeps the bold font when neither fontFamily nor fontWeight is given', async () => {
    const {buttonText} = testId
    const {getByText} = await render(<Button>{buttonText}</Button>)

    expect(getByText(buttonText)).toHaveStyle({fontFamily: 'PublicSans-Bold'})
  })

  it('ignores presses while loading', async () => {
    const {buttonTestId, buttonText} = testId
    const onPressMock = jest.fn()
    const {getByTestId} = await render(
      <Button testID={buttonTestId} isLoading onPress={onPressMock}>
        {buttonText}
      </Button>
    )

    fireEvent.press(getByTestId(buttonTestId))

    expect(onPressMock).not.toHaveBeenCalled()
  })

  it('resolves theme color names in backgroundColor and borderColor', async () => {
    const {buttonTestId, buttonText} = testId
    const {getByTestId} = await render(
      <Button
        testID={buttonTestId}
        variant='primary'
        backgroundColor='danger'
        borderWidth={1}
        borderColor='success'>
        {buttonText}
      </Button>
    )

    expect(getByTestId(buttonTestId)).toHaveStyle({
      backgroundColor: colorFromVariant('danger'),
      borderColor: colorFromVariant('success'),
    })
  })

  it('keeps a literal backgroundColor', async () => {
    const {buttonTestId, buttonText} = testId
    const {getByTestId} = await render(
      <Button testID={buttonTestId} variant='primary' backgroundColor='#FFFFFF'>
        {buttonText}
      </Button>
    )

    expect(getByTestId(buttonTestId)).toHaveStyle({backgroundColor: '#FFFFFF'})
  })
})

describe('Button -> content colour follows the label', () => {
  const iconFill = (getByTestId: any, id: string) =>
    within(getByTestId(id)).getByTestId('mock-icon').props.fill

  it.each(['primary', 'secondary', 'warning', 'info', 'white', 'primary-outline'] as const)(
    '%s: icons and spinner use the label colour',
    async (variant) => {
      const {getByTestId, getByText} = await render(
        <Button
          variant={variant}
          leftIcon={{name: 'remove-circle'}}
          rightIcon={{name: 'remove-circle'}}>
          Label
        </Button>
      )
      const label = StyleSheet.flatten(getByText('Label').props.style).color

      expect(iconFill(getByTestId, 'button-left-icon-test-id')).toBe(label)
      expect(iconFill(getByTestId, 'button-right-icon-test-id')).toBe(label)

      const loading = await render(
        <Button variant={variant} isLoading loadingText='Wait'>
          Label
        </Button>
      )

      expect(loading.getByTestId('button-loading-indicator-test-id').props.color).toBe(
        StyleSheet.flatten(loading.getByText('Wait').props.style).color
      )
      expect(loading.getByTestId('button-loading-indicator-test-id').props.color).toBe(label)
    }
  )

  it.each(['secondary', 'warning'] as const)('%s icons reach 4.5:1 on the button', async (v) => {
    const {getByTestId} = await render(
      <Button testID='b' variant={v} leftIcon={{name: 'remove-circle'}}>
        Label
      </Button>
    )
    const background = StyleSheet.flatten(getByTestId('b').props.style).backgroundColor

    expect(
      contrast(background, iconFill(getByTestId, 'button-left-icon-test-id'))
    ).toBeGreaterThanOrEqual(4.5)
  })

  it('follows an explicit label colour', async () => {
    const {getByTestId, getByText} = await render(
      <Button color='danger' leftIcon={{name: 'remove-circle'}}>
        Label
      </Button>
    )

    expect(iconFill(getByTestId, 'button-left-icon-test-id')).toBe(
      StyleSheet.flatten(getByText('Label').props.style).color
    )
  })

  it('lets an explicit icon variant win', async () => {
    const {getByTestId} = await render(
      <Button variant='secondary' leftIcon={{name: 'remove-circle', variant: 'primary'}}>
        Label
      </Button>
    )

    expect(iconFill(getByTestId, 'button-left-icon-test-id')).toBe('rgba(163, 60, 8, 1)')
  })
})

describe('Button -> content colour follows a built-in backgroundColor', () => {
  const iconFill = (getByTestId: any, id: string) =>
    within(getByTestId(id)).getByTestId('mock-icon').props.fill

  const contentColours = async (props: Record<string, unknown>) => {
    const {getByTestId, getByText} = await render(
      <Button leftIcon={{name: 'remove-circle'}} {...props}>
        Label
      </Button>
    )
    const label = StyleSheet.flatten(getByText('Label').props.style).color

    expect(iconFill(getByTestId, 'button-left-icon-test-id')).toBe(label)

    const loading = await render(
      <Button isLoading loadingText='Wait' {...props}>
        Label
      </Button>
    )

    expect(loading.getByTestId('button-loading-indicator-test-id').props.color).toBe(label)
    expect(StyleSheet.flatten(loading.getByText('Wait').props.style).color).toBe(label)

    return label
  }

  it('gives a warning background grey-900 content on the default variant', async () => {
    expect(await contentColours({backgroundColor: 'warning'})).toBe(colorFromVariant('grey-900'))
  })

  it('gives a primary background white content on the white variant', async () => {
    expect(await contentColours({variant: 'white', backgroundColor: 'primary'})).toBe(
      colorFromVariant('white')
    )
  })

  it('keeps the outline colour when the variant is an outline', async () => {
    expect(await contentColours({variant: 'primary-outline', backgroundColor: 'white'})).toBe(
      colorFromVariant('primary')
    )
  })

  it('leaves transparent and literal backgrounds on the variant colour', async () => {
    expect(await contentColours({variant: 'warning', backgroundColor: 'transparent'})).toBe(
      colorFromVariant('grey-900')
    )
    expect(await contentColours({variant: 'secondary', backgroundColor: '#112233'})).toBe(
      colorFromVariant('grey-900')
    )
    expect(await contentColours({variant: 'primary', backgroundColor: 'grey-100'})).toBe(
      colorFromVariant('white')
    )
  })

  it('lets an explicit colour win', async () => {
    expect(await contentColours({backgroundColor: 'warning', color: 'danger'})).toBe(
      colorFromVariant('danger')
    )
  })

  it('lets an explicit icon variant win', async () => {
    const {getByTestId} = await render(
      <Button backgroundColor='warning' leftIcon={{name: 'remove-circle', variant: 'primary'}}>
        Label
      </Button>
    )

    expect(iconFill(getByTestId, 'button-left-icon-test-id')).toBe(colorFromVariant('primary'))
  })
})

commonUiTestExtension(
  <Button testID={testId.buttonTestId} accessibilityLabel='Button' />,
  testId.buttonTestId
)

describe('Button -> size object accepts sizes only', () => {
  it('rejects a height or width that is not a size or a number', () => {
    // Checked by the compiler: an unused directive fails the type check.
    // @ts-expect-error 'huge' is not a size
    const huge = <Button size={{height: 'huge'}}>{testId.buttonText}</Button>
    // @ts-expect-error 'wide' is not a size
    const wide = <Button size={{width: 'wide'}}>{testId.buttonText}</Button>

    expect([huge, wide]).toHaveLength(2)
  })

  it('sizes the button with xl and xxl', async () => {
    const {buttonTestId, buttonText} = testId
    const {getByTestId} = await render(
      <Button testID={buttonTestId} size={{width: 'xxl', height: 'xl'}}>
        {buttonText}
      </Button>
    )

    expect(getByTestId(buttonTestId)).toHaveStyle({width: '92.5%', height: display.px(64)})
  })

  it('sizes the button with numbers', async () => {
    const {buttonTestId, buttonText} = testId
    const {getByTestId} = await render(
      <Button testID={buttonTestId} size={{width: 120, height: 48}}>
        {buttonText}
      </Button>
    )

    expect(getByTestId(buttonTestId)).toHaveStyle({width: display.px(120), height: display.px(48)})
  })
})

describe('Button -> accessibility', () => {
  it('is announced as a button named by its text', async () => {
    const {getByRole} = await render(<Button text='Save' />)

    expect(getByRole('button', {name: 'Save'})).toBeOnTheScreen()
  })

  it('is announced as a button named by its children', async () => {
    const {getByRole} = await render(<Button>Save</Button>)

    expect(getByRole('button', {name: 'Save'})).toBeOnTheScreen()
  })

  it('reports disabled when it is disabled', async () => {
    const {getByRole} = await render(<Button text='Save' disabled />)

    expect(getByRole('button', {name: 'Save'})).toBeDisabled()
    expect(getByRole('button', {name: 'Save'})).toHaveAccessibilityState({disabled: true})
  })

  it('is not disabled by default', async () => {
    const {getByRole} = await render(<Button text='Save' />)

    expect(getByRole('button', {name: 'Save'})).toBeEnabled()
    expect(getByRole('button', {name: 'Save'}).props.accessibilityState?.busy).toBeUndefined()
  })

  it('reports busy and disabled while loading', async () => {
    const {getByRole} = await render(
      <Button text='Save' accessibilityLabel='Save' isLoading loadingText='Saving' />
    )
    const button = getByRole('button', {name: 'Save'})

    expect(button).toHaveAccessibilityState({busy: true, disabled: true})
  })

  it('merges the app accessibilityState with its own', async () => {
    const {getByRole} = await render(
      <Button
        text='Save'
        accessibilityLabel='Save'
        isLoading
        accessibilityState={{expanded: true}}
      />
    )

    expect(getByRole('button', {name: 'Save'})).toHaveAccessibilityState({
      busy: true,
      disabled: true,
      expanded: true,
    })
  })

  it('lets the app accessibilityState win', async () => {
    const {getByRole} = await render(
      <Button text='Save' isLoading accessibilityLabel='Save' accessibilityState={{busy: false}} />
    )

    expect(getByRole('button', {name: 'Save'}).props.accessibilityState.busy).toBe(false)
  })

  // React Native replaces accessibilityState.disabled with the disabled it receives only when that
  // is set; Button passes `disabled || isLoading`, which is undefined when neither is given.
  it("keeps the app's disabled state when neither disabled nor isLoading is given", async () => {
    const {getByRole} = await render(
      <Button text='Save' accessibilityLabel='Save' accessibilityState={{disabled: true}} />
    )

    expect(getByRole('button', {name: 'Save'}).props.accessibilityState.disabled).toBe(true)
  })

  it("lets React Native override the app's disabled state once isLoading is set", async () => {
    const {getByRole} = await render(
      <Button
        text='Save'
        accessibilityLabel='Save'
        isLoading={false}
        accessibilityState={{disabled: true}}
      />
    )

    expect(getByRole('button', {name: 'Save'}).props.accessibilityState.disabled).toBe(false)
  })

  it('lets the app accessibilityRole and accessibilityLabel win', async () => {
    const {getByRole, queryByRole} = await render(
      <Button text='Docs' accessibilityRole='link' accessibilityLabel='Open the docs' />
    )

    expect(getByRole('link', {name: 'Open the docs'})).toBeOnTheScreen()
    expect(queryByRole('button')).toBeNull()
  })

  it('names an icon-only button with the app accessibilityLabel', async () => {
    const {getByRole} = await render(
      <Button leftIcon={{name: 'remove-circle'}} accessibilityLabel='Remove' />
    )

    expect(getByRole('button', {name: 'Remove'})).toBeOnTheScreen()
  })
})

const FIXED_HEIGHT = {height: 40}
const MIN_HEIGHT = {minHeight: 30}
const MAX_HEIGHT = {maxHeight: 60}

describe('Button -> larger system text size', () => {
  const {buttonTestId} = testId
  const styleOf = (element: any) => StyleSheet.flatten(element.props.style)

  afterEach(async () => {
    await setFontScale(1)
  })

  it('keeps the fixed height and the plain one-line label at the default size', async () => {
    const {getByTestId, getByText} = await render(<Button testID={buttonTestId}>Send money</Button>)

    expect(styleOf(getByTestId(buttonTestId)).height).toBe(display.px(56))
    expect(styleOf(getByTestId(buttonTestId)).minHeight).toBeUndefined()
    expect(getByText('Send money').props.numberOfLines).toBe(1)
    expect(getByText('Send money').props.adjustsFontSizeToFit).toBeUndefined()
    expect(getByText('Send money').props.minimumFontScale).toBeUndefined()
  })

  it('grows with its label: the height becomes a minimum', async () => {
    await setFontScale(1.5)
    const {getByTestId} = await render(
      <>
        <Button testID={buttonTestId}>Send money</Button>
        <Button testID='xs' size='xs' text='Pay now' />
      </>
    )

    expect(styleOf(getByTestId(buttonTestId)).minHeight).toBe(display.px(56))
    expect(styleOf(getByTestId(buttonTestId)).height).toBeUndefined()
    expect(styleOf(getByTestId('xs')).minHeight).toBe(display.px(36))
    expect(styleOf(getByTestId('xs')).height).toBeUndefined()
  })

  it('never gets shorter than a minHeight the app gave: the larger of the two wins', async () => {
    await setFontScale(2)
    const {getByTestId} = await render(
      <>
        <Button testID='tall' text='Pay' minHeight={70} />
        <Button testID='short' text='Pay' minHeight={30} />
      </>
    )

    expect(styleOf(getByTestId('tall')).minHeight).toBe(display.normalize(70))
    expect(styleOf(getByTestId('tall')).height).toBeUndefined()
    expect(styleOf(getByTestId('short')).minHeight).toBe(display.px(56))
    expect(styleOf(getByTestId('short')).height).toBeUndefined()
  })

  it('keeps the box of the default size with an app maxHeight or % minHeight prop', async () => {
    const ids = ['max', 'percent']
    const buttons = (
      <>
        <Button testID='max' text='Pay' maxHeight={80} />
        <Button testID='percent' text='Pay' minHeight='50%' />
      </>
    )
    const atDefault = await render(buttons)
    const before = ids.map((id) => styleOf(atDefault.getByTestId(id)))
    await atDefault.unmountAsync()
    await setFontScale(2)
    const atLarge = await render(buttons)

    expect(ids.map((id) => styleOf(atLarge.getByTestId(id)))).toEqual(before)
    expect(before[0]).toMatchObject({height: display.px(56), maxHeight: display.normalize(80)})
  })

  it('draws the same label as at the default size: nothing shrinks', async () => {
    const labelProps = async () => {
      const view = await render(
        <Button size='xs' text='Pay now' leftIcon={{name: 'remove-circle'}} />
      )
      const labels = view.getAllByText('Pay now', {includeHiddenElements: true})
      expect(labels).toHaveLength(1)
      const props = labels[0].props
      await view.unmountAsync()

      return props
    }
    const atDefault = await labelProps()
    await setFontScale(2)
    const atLarge = await labelProps()

    expect(atLarge).toEqual(atDefault)
    expect(atLarge.numberOfLines).toBe(1)
    expect(atLarge.adjustsFontSizeToFit).toBeUndefined()
    expect(atLarge.minimumFontScale).toBeUndefined()
    expect(atLarge.onLayout).toBeUndefined()
  })

  it('leaves the height to an app style that sets minHeight or maxHeight', async () => {
    await setFontScale(2)
    const {getByTestId} = await render(
      <>
        <Button testID='min' text='Send' style={MIN_HEIGHT} />
        <Button testID='max' text='Send' style={MAX_HEIGHT} />
      </>
    )

    expect(styleOf(getByTestId('min'))).toMatchObject({height: display.px(56), minHeight: 30})
    expect(styleOf(getByTestId('max'))).toMatchObject({height: display.px(56), maxHeight: 60})
    expect(styleOf(getByTestId('max')).minHeight).toBeUndefined()
  })

  it('does not grow from a height that is not a number', async () => {
    await setFontScale(2)
    // A numeric `height` (outside the types) beside the default `size` gives the button a height
    // of NaN and a maxHeight of 40 today.
    const untyped = {height: 40} as any
    const {getByTestId} = await render(<Button testID='nan' text='Send' {...untyped} />)

    expect(styleOf(getByTestId('nan')).height).toBeNaN()
    expect(styleOf(getByTestId('nan')).maxHeight).toBe(display.normalize(40))
    expect(styleOf(getByTestId('nan')).minHeight).toBeUndefined()
  })

  it('keeps the height of a button without a label, of a circle and of an app style', async () => {
    await setFontScale(2)
    const {getByTestId} = await render(
      <>
        <Button testID='icon' leftIcon={{name: 'remove-circle'}} accessibilityLabel='Remove' />
        <Button testID='circle' circle size={{width: 48, height: 48}} text='+' />
        <Button testID='styled' text='Send' style={FIXED_HEIGHT} />
      </>
    )

    expect(styleOf(getByTestId('icon')).height).toBe(display.px(56))
    expect(styleOf(getByTestId('icon')).minHeight).toBeUndefined()
    expect(styleOf(getByTestId('circle')).height).toBe(display.px(48))
    expect(styleOf(getByTestId('circle')).minHeight).toBeUndefined()
    expect(styleOf(getByTestId('styled')).height).toBe(40)
    expect(styleOf(getByTestId('styled')).minHeight).toBeUndefined()
  })
})

const STYLE_HEIGHT = {height: 40}
const STYLE_LIMITS = {minHeight: 20, maxHeight: 30}
const STYLE_PERCENTAGE = {height: '50%'} as const

/**
 * `flex: 1` alone is a flex basis of 0. A column that has no height of its own adds up the bases of
 * its children, so a button without one of its own vanished there. Jest does no layout: the frames
 * were measured on devices, and these are the styles that give them.
 */
describe('Button -> the height a column counts for it', () => {
  const styleOf = (element: any) => StyleSheet.flatten(element.props.style)
  const basisOf = async (props: React.ComponentProps<typeof Button>) => {
    const {getByTestId} = await render(<Button testID='basis' text='Save' {...props} />)
    const {flex, flexBasis, flexShrink} = styleOf(getByTestId('basis'))

    return {flex, flexBasis, flexShrink}
  }
  const counted = (flexBasis: number) => ({flex: 1, flexBasis, flexShrink: 1})

  afterEach(async () => {
    await setFontScale(1)
  })

  it('is its own height when it flexes by default', async () => {
    expect(await basisOf({})).toEqual(counted(display.px(56)))
  })

  it.each([
    ['a size', {size: {height: 'sm'}}, display.px(40)],
    ['a number', {size: {height: 44}}, display.px(44)],
    ['a larger minHeight', {minHeight: 80}, display.normalize(80)],
    ['a smaller minHeight', {minHeight: 30}, display.px(56)],
    ['a smaller maxHeight', {maxHeight: 40}, display.normalize(40)],
    ['a larger maxHeight', {maxHeight: 80}, display.px(56)],
    ['the height of the app style', {style: STYLE_HEIGHT}, 40],
    ['the limits of the app style', {style: STYLE_LIMITS}, 30],
    ['a percentage minHeight, which counts for nothing', {minHeight: '50%'}, display.px(56)],
    ['a circle without a width', {circle: true}, display.px(56)],
    ['no label', {text: undefined, accessibilityLabel: 'Add'}, display.px(56)],
  ] as [string, React.ComponentProps<typeof Button>, number][])(
    'follows %s',
    async (_, props, height) => {
      expect(await basisOf(props)).toEqual(counted(height))
    }
  )

  it('stays with larger text, where the height is a minimum', async () => {
    await setFontScale(2)

    expect(await basisOf({})).toEqual(counted(display.px(56)))
    expect(await basisOf({minHeight: 80})).toEqual(counted(display.normalize(80)))
    expect(await basisOf({size: {height: 'xs'}})).toEqual(counted(display.px(36)))
  })

  it("gives way to the app's own flexShrink", async () => {
    expect(await basisOf({flexShrink: 2})).toEqual({...counted(display.px(56)), flexShrink: 2})
    expect(await basisOf({flexShrink: 0})).toEqual({...counted(display.px(56)), flexShrink: 0})
    expect(await basisOf({style: {flexShrink: 0}})).toEqual({
      ...counted(display.px(56)),
      flexShrink: 0,
    })
  })

  it.each([
    ['flex 1', {flex: 1}],
    ['flex 0', {flex: 0}],
    ['flexGrow', {flexGrow: 2}],
    ["size 'full'", {size: 'full'}],
    ["size 'sm'", {size: 'sm'}],
    ['a width beside the height', {size: {width: 'md', height: 'lg'}}],
    ['a circle with a width', {circle: true, size: {width: 48, height: 48}}],
    ['a flex in the app style', {style: {flex: 0}}],
    ['a flexGrow in the app style', {style: {flexGrow: 0}}],
    ['a percentage height in the app style', {style: STYLE_PERCENTAGE}],
  ] as [string, React.ComponentProps<typeof Button>][])(
    'is left alone with %s',
    async (_, props) => {
      const {flexBasis, flexShrink} = await basisOf(props)

      expect({flexBasis, flexShrink}).toEqual({flexBasis: undefined, flexShrink: undefined})
    }
  )

  it('is the one of the app style when that has a flexBasis', async () => {
    const {flexBasis, flexShrink} = await basisOf({style: {flexBasis: 100}})

    expect({flexBasis, flexShrink}).toEqual({flexBasis: 100, flexShrink: undefined})
  })

  it('is left out when the height is not a number', async () => {
    // A numeric `height`, outside the types, gives the default button a height of NaN.
    const untyped = {height: 40} as any

    expect(await basisOf(untyped)).toEqual({flex: 1, flexBasis: undefined, flexShrink: undefined})
  })
})

describe('Button -> its name for screen readers', () => {
  const UNNAMED =
    '[rott-ui] Button: it has no text and no accessibilityLabel, so a screen reader cannot name it; pass text or accessibilityLabel.'

  let warn: jest.SpyInstance

  // React Native itself warns once about a deprecated export, so only the library's lines count.
  const libraryWarnings = () =>
    warn.mock.calls.map(([text]) => text).filter((text) => `${text}`.startsWith('[rott-ui]'))

  beforeEach(() => {
    resetWarnUnnamed()
    warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
  })

  afterEach(() => warn.mockRestore())

  it('warns once about a button with only a picture', async () => {
    await render(
      <>
        <Button leftIcon={{name: 'star'}} />
        <Button leftIcon={{name: 'star'}} text='' />
        <Button leftIcon={{name: 'star'}}>{null}</Button>
        <Button leftIcon={{name: 'star'}}>{''}</Button>
      </>
    )

    expect(libraryWarnings()).toEqual([UNNAMED])
  })

  it.each([
    {text: 'Save'},
    {children: 'Save'},
    {children: 0},
    {children: ['Save ', 3]},
    {children: [<Label key='star'>*</Label>, 'Save']},
    // A screen reader reads the text in the element, which the library cannot see.
    {children: <Label>Save</Label>},
    {children: <Label>Save</Label>, text: 'Save'},
    {children: <Label>Save</Label>, accessibilityLabel: 'Save'},
    {accessibilityLabel: 'Save'},
    {accessibilityLabel: ''},
  ])('does not warn about a button that has or may have a name, case %#', async (props) => {
    await render(<Button {...props} />)

    expect(libraryWarnings()).toEqual([])
  })

  it.each([
    [{text: 'Save'}, 'Save'],
    [{children: 'Save'}, 'Save'],
    [{children: ['Save ', 3]}, 'Save 3'],
    [{children: 'Save', text: 'Other'}, 'Save'],
    [{children: <Label>Save</Label>, text: 'Save it'}, 'Save it'],
    [{text: 'Save', accessibilityLabel: 'Save the form'}, 'Save the form'],
    [{text: 'Save', accessibilityLabel: ''}, ''],
  ])('keeps the name of its label behind the spinner, case %#', async (props, name) => {
    const {getByTestId} = await render(<Button testID='b' isLoading {...props} />)

    expect(getByTestId('b').props.accessibilityLabel).toBe(name)
    expect(libraryWarnings()).toEqual([])
  })

  it('gives no name behind the spinner when it cannot see one', async () => {
    const {getByTestId} = await render(
      <Button testID='b' isLoading>
        <Label>Save</Label>
      </Button>
    )

    expect(getByTestId('b').props.accessibilityLabel).toBeUndefined()
  })

  it('leaves the name to the visible text otherwise', async () => {
    const {getByTestId} = await render(
      <>
        <Button testID='idle' text='Save' />
        <Button testID='loading' text='Save' isLoading loadingText='Saving' />
      </>
    )

    expect(getByTestId('idle').props.accessibilityLabel).toBeUndefined()
    expect(getByTestId('loading').props.accessibilityLabel).toBeUndefined()
  })
})
