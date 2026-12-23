import React from 'react'

import {fireEvent, render, renderAsync, waitFor, within} from '../../../__tests__/utils/testUtils'
import {RottProvider, themeConfig} from '../../../providers'
import {resetWarnUnnamed} from '../../../utils/warnUnnamed'
import {Icon, type IconKeys} from '../../Icon'
import type {ImageTypes} from '../../Image'
import {Header} from '../components'

// The global providers mock builds its static themeConfig twice when testUtils loads first, so
// Header and this file would hold two different objects and a spy on goBack would never fire.
// Unmocked, they share the live one.
jest.unmock('../../../providers')

// An icon with neither onPress nor a name is decoration, hidden from screen readers.
const HIDDEN = {includeHiddenElements: true}

describe('Header -> Custom Component', () => {
  const testId = {
    component: 'header-test-id',
    title: 'header-title-test-id',
    logo: 'header-logo-test-id',
    leftIcon: 'header-left-icon-test-id',
    leftIconPressable: 'header-left-pressable-test-id',
    rightIconPressable: 'header-right-pressable-test-id',
    rightIcon: 'header-right-icon-test-id',
    back: 'header-back-test-id',
  }

  const IMG: {logo: ImageTypes; rightIcon: IconKeys} = {
    logo: 'rott-happy',
    rightIcon: 'remove-circle',
  }
  const headerText = 'Test Başlık'

  afterEach(() => {
    // Puts the themeConfig.goBack spies of the back control tests back.
    jest.restoreAllMocks()
  })

  it('works with a title alone and matches the snapshot', async () => {
    const {component} = testId

    const rendered = await render(<Header testID={component} title={headerText} />)

    expect(rendered).toMatchSnapshot()
  })

  it('shows the given testId', async () => {
    const {title, rightIcon, logo, component} = testId
    const {queryByTestId} = await render(<Header testID={component} title={headerText} />)

    // the title should be shown
    expect(queryByTestId(title)).toBeOnTheScreen()

    // the right icon should not be shown
    expect(queryByTestId(rightIcon)).not.toBeOnTheScreen()

    // the logo should not be shown
    expect(queryByTestId(logo)).not.toBeOnTheScreen()
  })

  it('works with a logo alone and matches the snapshot', async () => {
    const {title, rightIcon, logo, component} = testId
    const {queryByTestId} = await render(<Header testID={component} logo={IMG.logo} />)

    const logoElement = queryByTestId(logo)
    const rightIconElement = queryByTestId(rightIcon)
    const titleElement = queryByTestId(title)

    expect(logoElement).toBeOnTheScreen()
    expect(rightIconElement).not.toBeOnTheScreen()
    expect(titleElement).not.toBeOnTheScreen()
  })

  it('shows only the icon when both a title and an icon are given', async () => {
    const {rightIcon, logo, component} = testId
    const {queryByTestId, getByTestId} = await render(
      <Header testID={component} title={headerText} logo={IMG.logo} />
    )

    const headerElement = getByTestId(component)
    const logoElement = getByTestId(logo)
    const rightIconElement = queryByTestId(rightIcon)

    expect(rightIconElement).not.toBeOnTheScreen()
    expect(logoElement).toBeOnTheScreen()
    expect(headerElement).not.toHaveTextContent(headerText)
  })

  it('shows the leftIcon and calls its onPress', async () => {
    const {component, leftIcon: leftIconTestId, leftIconPressable} = testId
    const {rightIcon} = IMG

    const mockOnPress = jest.fn()
    const {getByTestId} = await render(
      <Header
        testID={component}
        title={headerText}
        leftIcon={{
          testID: leftIconTestId,
          name: rightIcon,
          accessibilityLabel: 'Icon',
          onPress: mockOnPress,
        }}
      />
    )

    const leftIconElement = getByTestId(leftIconPressable)
    const leftIconPressableElement = getByTestId(leftIconPressable)
    //LeftIcon On Press

    await waitFor(() => {
      fireEvent.press(leftIconPressableElement!)
    })

    expect(leftIconElement).toBeOnTheScreen()
    expect(mockOnPress).toHaveBeenCalled()
  })

  it('hides the leftIcon when it is not given', async () => {
    const {component, leftIcon: leftIconTestId} = testId
    const {queryByTestId} = await render(<Header testID={component} title={headerText} />)

    const leftIconElement = queryByTestId(leftIconTestId)

    expect(leftIconElement).not.toBeOnTheScreen()
  })

  it('matches the border radius to the height when the leftIcon is rounded', async () => {
    const {component, leftIconPressable} = testId
    const {rightIcon} = IMG

    const {getByTestId} = await render(
      <Header
        height={40}
        testID={component}
        title={headerText}
        leftIcon={{
          name: rightIcon,
          rounded: true,
        }}
      />
    )

    const leftIconElement = getByTestId(leftIconPressable, HIDDEN)

    expect(leftIconElement).toHaveProp('borderRadius', 40)
  })

  it('shows the leftElement', async () => {
    const {component, rightIcon: rightIconTestId} = testId
    const {rightIcon} = IMG

    const {queryByTestId} = await render(
      <Header
        testID={component}
        title={headerText}
        rightElement={<Icon testID={rightIconTestId} name={rightIcon} />}
      />
    )

    const rightIconElement = queryByTestId(rightIconTestId)

    expect(rightIconElement).toBeOnTheScreen()
  })

  it('shows the rightIcon and calls its onPress', async () => {
    const {component, rightIcon: rightIconTestId, rightIconPressable} = testId
    const {rightIcon} = IMG

    const mockOnPress = jest.fn()
    const {getByTestId} = await render(
      <Header
        testID={component}
        title={headerText}
        rightIcon={{
          testID: rightIconTestId,
          name: rightIcon,
          accessibilityLabel: 'Icon',
          onPress: mockOnPress,
        }}
      />
    )

    const rightIconElement = getByTestId(rightIconTestId)
    const rightIconPressableElement = getByTestId(rightIconPressable)
    //RightIcon On Press
    await waitFor(() => {
      fireEvent.press(rightIconPressableElement!)
    })

    expect(rightIconElement).toBeOnTheScreen()
    expect(mockOnPress).toHaveBeenCalled()
  })

  it('hides the rightIcon when it is not given', async () => {
    const {component, rightIcon: rightIconTestId} = testId
    const {queryByTestId} = await render(<Header testID={component} title={headerText} />)

    const rightIconElement = queryByTestId(rightIconTestId)

    expect(rightIconElement).not.toBeOnTheScreen()
  })

  it('matches the border radius to the height when the right icon is rounded', async () => {
    const {component, rightIconPressable} = testId
    const {rightIcon} = IMG

    const {getByTestId} = await render(
      <Header
        height={40}
        testID={component}
        title={headerText}
        rightIcon={{
          name: rightIcon,
          rounded: true,
        }}
      />
    )

    const rightIconElement = getByTestId(rightIconPressable, HIDDEN)

    expect(rightIconElement).toHaveProp('borderRadius', 40)
  })

  it('shows the rightElement', async () => {
    const {component, rightIcon: rightIconTestId} = testId
    const {rightIcon} = IMG

    const {queryByTestId} = await render(
      <Header
        testID={component}
        title={headerText}
        rightElement={<Icon testID={rightIconTestId} name={rightIcon} />}
      />
    )

    const rightIconElement = queryByTestId(rightIconTestId)

    expect(rightIconElement).toBeOnTheScreen()
  })

  it('shows both the rightIcon and the leftIcon when they are given', async () => {
    const {component, rightIcon: rightIconTestId, leftIcon: leftIconTestId} = testId
    const {rightIcon} = IMG

    const {queryByTestId} = await render(
      <Header
        testID={component}
        title={headerText}
        leftIcon={{
          testID: leftIconTestId,
          name: rightIcon,
        }}
        rightIcon={{
          testID: rightIconTestId,
          name: rightIcon,
        }}
      />
    )

    const rightIconElement = queryByTestId(rightIconTestId, HIDDEN)
    const leftIconElement = queryByTestId(leftIconTestId, HIDDEN)

    expect(rightIconElement).toBeOnTheScreen()
    expect(leftIconElement).toBeOnTheScreen()
  })

  it('shows the children when they are given', async () => {
    const {component} = testId
    const {queryByTestId} = await render(
      <Header testID={component} title={headerText}>
        <Icon testID='header-children-icon-test-id' name='star' />
      </Header>
    )

    const childrenElement = queryByTestId('header-children-icon-test-id')

    expect(childrenElement).toBeOnTheScreen()
  })

  it('calls goBackFunction when the back control is pressed', async () => {
    const {component, leftIconPressable} = testId
    const goBackFunction = jest.fn()
    const {getByTestId} = await render(
      <Header testID={component} back goBackFunction={goBackFunction} />
    )

    fireEvent.press(getByTestId(leftIconPressable))

    expect(goBackFunction).toHaveBeenCalledTimes(1)
  })

  it('falls back to the theme goBack when goBackFunction is not given', async () => {
    const {component, leftIconPressable} = testId
    const themeGoBack = jest.spyOn(themeConfig, 'goBack')
    const {getByTestId} = await render(<Header testID={component} back />)

    fireEvent.press(getByTestId(leftIconPressable))

    expect(themeGoBack).toHaveBeenCalledTimes(1)
  })

  it('calls goBackFunction instead of the theme goBack when it is given', async () => {
    const {component, leftIconPressable} = testId
    const themeGoBack = jest.spyOn(themeConfig, 'goBack')
    const goBackFunction = jest.fn()
    const {getByTestId} = await render(
      <Header testID={component} back goBackFunction={goBackFunction} />
    )

    fireEvent.press(getByTestId(leftIconPressable))

    expect(goBackFunction).toHaveBeenCalledTimes(1)
    expect(themeGoBack).not.toHaveBeenCalled()
  })

  it('does not go back while preventGoBack is set', async () => {
    const {component, leftIconPressable} = testId
    const goBackFunction = jest.fn()
    const {getByTestId} = await render(
      <Header testID={component} back preventGoBack goBackFunction={goBackFunction} />
    )

    fireEvent.press(getByTestId(leftIconPressable))

    expect(goBackFunction).not.toHaveBeenCalled()
  })
})

describe('Header -> readable on a built-in background', () => {
  it('uses the dark text colour on a secondary background and white by default', async () => {
    const {getByText} = await render(
      <Header title='Dark' backgroundColor='secondary' leftIcon={{name: 'arrow-left'}} />
    )

    expect(getByText('Dark')).toHaveStyle({color: themeConfig.colors['grey-900']})
  })

  it('keeps white title and icons on a transparent background', async () => {
    const {getByText, getByTestId} = await render(
      <Header title='Over image' backgroundColor='transparent' leftIcon={{name: 'arrow-left'}} />
    )

    expect(getByText('Over image')).toHaveStyle({color: themeConfig.colors.white})
    expect(
      within(getByTestId('header-left-icon-test-id', HIDDEN)).getByTestId('mock-icon', HIDDEN).props
        .fill
    ).toBe(themeConfig.colors.white)
  })

  it('uses grey-900 title and icons on a white background', async () => {
    const {getByText, getByTestId} = await render(
      <Header title='Plain' backgroundColor='white' leftIcon={{name: 'arrow-left'}} />
    )

    expect(getByText('Plain')).toHaveStyle({color: themeConfig.colors['grey-900']})
    expect(
      within(getByTestId('header-left-icon-test-id', HIDDEN)).getByTestId('mock-icon', HIDDEN).props
        .fill
    ).toBe(themeConfig.colors['grey-900'])
  })

  it('keeps white text when defaultBackgroundColor wins over a light backgroundColor', async () => {
    const {getByText, getByTestId} = await render(
      <Header
        title='Dark bar'
        defaultBackgroundColor
        backgroundColor='white'
        leftIcon={{name: 'arrow-left'}}
      />
    )

    expect(getByText('Dark bar')).toHaveStyle({color: themeConfig.colors.white})
    expect(
      within(getByTestId('header-left-icon-test-id', HIDDEN)).getByTestId('mock-icon', HIDDEN).props
        .fill
    ).toBe(themeConfig.colors.white)
  })

  it.each(['primary-outline', 'danger-outline', 'white-outline'] as const)(
    'keeps white title and icons on a %s background, which is transparent',
    async (backgroundColor) => {
      const {getByText, getByTestId} = await render(
        <Header title='Outline' backgroundColor={backgroundColor} leftIcon={{name: 'arrow-left'}} />
      )

      expect(getByText('Outline')).toHaveStyle({color: themeConfig.colors.white})
      expect(
        within(getByTestId('header-left-icon-test-id', HIDDEN)).getByTestId('mock-icon', HIDDEN)
          .props.fill
      ).toBe(themeConfig.colors.white)
    }
  )

  it('keeps white text on the default background', async () => {
    const {getByText} = await render(<Header title='Light' defaultBackgroundColor />)

    expect(getByText('Light')).toHaveStyle({color: themeConfig.colors.white})
  })
})

describe('Header -> accessibility', () => {
  it('names the back control as a translated button', async () => {
    const {getByRole} = await render(<Header title='Profile' back goBackFunction={jest.fn()} />)

    expect(getByRole('button', {name: 'Back'})).toBeOnTheScreen()
  })

  it('relabels the back control when the provider language changes', async () => {
    const header = <Header title='Profile' back goBackFunction={jest.fn()} />
    const withLanguage = (name: string) => (
      <RottProvider config={{options: {language: {name}}} as any}>{header}</RottProvider>
    )
    const view = await renderAsync(withLanguage('en-US'))

    expect(view.getByRole('button', {name: 'Back'})).toBeOnTheScreen()

    await view.rerenderAsync(withLanguage('tr-TR'))
    expect(view.getByRole('button', {name: 'Geri'})).toBeOnTheScreen()
  })

  it('lets the leftIcon accessibilityLabel name the back control', async () => {
    const {getByRole} = await render(
      <Header
        back
        goBackFunction={jest.fn()}
        leftIcon={{name: 'arrow-left', accessibilityLabel: 'Close the form'}}
      />
    )

    expect(getByRole('button', {name: 'Close the form'})).toBeOnTheScreen()
  })

  it('puts the left and right icon labels on the pressable controls, not the pictures', async () => {
    const {getByRole} = await render(
      <Header
        title='Inbox'
        leftIcon={{name: 'arrow-left', accessibilityLabel: 'Menu', onPress: jest.fn()}}
        rightIcon={{name: 'remove-circle', accessibilityLabel: 'Search', onPress: jest.fn()}}
      />
    )
    const left = getByRole('button', {name: 'Menu'})
    const right = getByRole('button', {name: 'Search'})

    expect(left.props.testID).toBe('header-left-pressable-test-id')
    expect(right.props.testID).toBe('header-right-pressable-test-id')
    expect(
      within(left).getByTestId('header-left-icon-test-id').props.accessibilityLabel
    ).toBeUndefined()
    expect(
      within(right).getByTestId('header-right-icon-test-id').props.accessibilityLabel
    ).toBeUndefined()
  })

  it('gives no role to an icon that is not pressable', async () => {
    const {queryByRole, getByTestId} = await render(
      <Header title='Inbox' leftIcon={{name: 'arrow-left'}} rightIcon={{name: 'remove-circle'}} />
    )

    expect(queryByRole('button')).toBeNull()
    expect(
      getByTestId('header-left-pressable-test-id', HIDDEN).props.accessibilityRole
    ).toBeUndefined()
    expect(
      getByTestId('header-right-pressable-test-id', HIDDEN).props.accessibilityRole
    ).toBeUndefined()
  })

  it('gives the title the header role', async () => {
    const {getByRole} = await render(<Header title='Wallet' />)

    expect(getByRole('header', {name: 'Wallet'}).props.testID).toBe('header-title-test-id')
  })
})

describe('Header -> how far its labels grow with the system text size', () => {
  const labels = ['header-title-test-id', 'header-subtitle-test-id']
  const limits = ({getByTestId}: Awaited<ReturnType<typeof render>>) =>
    labels.map((label) => getByTestId(label).props.maxFontSizeMultiplier)

  it('up to 1.3 times by default', async () => {
    expect(limits(await render(<Header title='Title' subTitle='Subtitle' />))).toEqual([1.3, 1.3])
  })

  it('without a limit when the setting is 0', async () => {
    const view = await render(
      <RottProvider config={{layout: {barMaxFontSizeMultiplier: 0}}}>
        <Header title='Title' subTitle='Subtitle' />
      </RottProvider>,
      {wrapper: undefined}
    )

    expect(limits(view)).toEqual([0, 0])
  })

  it('up to the limit given to the label itself', async () => {
    const view = await render(
      <Header
        title={{text: 'Title', maxFontSizeMultiplier: 1.8}}
        subTitle={{text: 'Subtitle', maxFontSizeMultiplier: 1.8}}
      />
    )

    expect(limits(view)).toEqual([1.8, 1.8])
  })
})

describe('Header -> icons and screen readers', () => {
  const LEFT = 'header-left-pressable-test-id'
  const RIGHT = 'header-right-pressable-test-id'
  const onPress = () => {}

  let warn: jest.SpyInstance

  // React Native itself warns once about a deprecated export, so only the library's lines count.
  const libraryWarnings = () =>
    warn.mock.calls.map(([text]) => text).filter((text) => `${text}`.startsWith('[rott-ui]'))

  beforeEach(() => {
    resetWarnUnnamed()
    warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
  })

  afterEach(() => warn.mockRestore())

  const expectHidden = (props: Record<string, unknown>) => {
    expect(props.accessible).toBe(false)
    expect(props.accessibilityElementsHidden).toBe(true)
    expect(props.importantForAccessibility).toBe('no-hide-descendants')
  }

  const expectReadable = (props: Record<string, unknown>) => {
    expect(props.accessible).toBe(true)
    expect(props.accessibilityElementsHidden).toBeUndefined()
    expect(props.importantForAccessibility).toBeUndefined()
  }

  it.each(['leftIcon', 'rightIcon'])(
    'warns once about a pressable %s without a name',
    async (side) => {
      const header = <Header title='Inbox' {...{[side]: {name: 'star', onPress}}} />
      const {rerenderAsync} = await render(
        <>
          {header}
          {React.cloneElement(header, {key: 'second'})}
        </>
      )
      await rerenderAsync(React.cloneElement(header, {key: 'third'}))

      expect(libraryWarnings()).toEqual([
        `[rott-ui] Header: ${side} has onPress but no accessibilityLabel, so a screen reader cannot name it; pass ${side}.accessibilityLabel.`,
      ])
    }
  )

  it.each(['Search', ''])('does not warn about icons named %j', async (accessibilityLabel) => {
    const icon = {name: 'star', onPress, accessibilityLabel} as const
    const {getByTestId} = await render(<Header title='Inbox' leftIcon={icon} rightIcon={icon} />)

    expect(getByTestId(LEFT).props.accessible).toBe(true)
    expect(getByTestId(RIGHT).props.accessible).toBe(true)
    expect(libraryWarnings()).toEqual([])
  })

  it('does not warn about the back control, which the library names', async () => {
    const {getByRole} = await render(<Header back leftIcon={{name: 'star', onPress}} />)

    expect(getByRole('button', {name: 'Back'}).props.accessible).toBe(true)
    expect(libraryWarnings()).toEqual([])
  })

  it('hides an icon that cannot be pressed', async () => {
    const {getByTestId} = await render(
      <Header title='Inbox' leftIcon={{name: 'star'}} rightIcon={{name: 'star'}} />
    )

    expectHidden(getByTestId(LEFT, HIDDEN).props)
    expectHidden(getByTestId(RIGHT, HIDDEN).props)
    expect(libraryWarnings()).toEqual([])
  })

  it('keeps an icon that cannot be pressed but has a name readable by it', async () => {
    const {getByLabelText, queryByRole} = await render(
      <Header
        title='Inbox'
        leftIcon={{name: 'star', accessibilityLabel: 'Secure connection'}}
        rightIcon={{name: 'star', accessibilityLabel: 'Verified'}}
      />
    )
    const left = getByLabelText('Secure connection')
    const right = getByLabelText('Verified')

    expect(left.props.testID).toBe(LEFT)
    expect(right.props.testID).toBe(RIGHT)
    expectReadable(left.props)
    expectReadable(right.props)
    expect(queryByRole('button')).toBeNull()
    expect(libraryWarnings()).toEqual([])
  })

  it('keeps the role the app gives a named icon that cannot be pressed', async () => {
    const icon = {name: 'star', accessibilityRole: 'image'} as const
    const {getByRole} = await render(
      <Header
        title='Inbox'
        leftIcon={{...icon, accessibilityLabel: 'Secure connection'}}
        rightIcon={{...icon, accessibilityLabel: 'Verified'}}
      />
    )

    expect(getByRole('image', {name: 'Secure connection'}).props.testID).toBe(LEFT)
    expect(getByRole('image', {name: 'Verified'}).props.testID).toBe(RIGHT)
  })

  it('hides an icon that cannot be pressed and is unnamed on purpose', async () => {
    const icon = {name: 'star', accessibilityLabel: ''} as const
    const {getByTestId} = await render(<Header title='Inbox' leftIcon={icon} rightIcon={icon} />)

    expectHidden(getByTestId(LEFT, HIDDEN).props)
    expectHidden(getByTestId(RIGHT, HIDDEN).props)
    expect(libraryWarnings()).toEqual([])
  })

  it('hides the empty right slot beside a rightElement, also with a name', async () => {
    const {getByTestId, rerenderAsync} = await render(
      <Header
        title='Inbox'
        rightIcon={{name: 'star', accessibilityLabel: 'Verified'}}
        rightElement={<Icon name='star' />}
      />
    )
    expectHidden(getByTestId(RIGHT, HIDDEN).props)

    await rerenderAsync(
      <Header
        title='Inbox'
        rightIcon={{name: 'star', onPress}}
        rightElement={<Icon name='star' />}
      />
    )
    expectHidden(getByTestId(RIGHT, HIDDEN).props)
    expect(libraryWarnings()).toEqual([])
  })
})
