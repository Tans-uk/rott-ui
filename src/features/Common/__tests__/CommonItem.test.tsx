import React from 'react'

import {StyleSheet, Text} from 'react-native'

import {fitLabel, setFontScale} from '../../../__tests__/utils/fontScale'
import {fireEvent, render, waitFor} from '../../../__tests__/utils/testUtils'
import {formatMessage} from '../../../libs'
import {themeConfig} from '../../../providers'
import {IconProps} from '../../Icon'
import {CommonItem} from '../components'
import type {CommonItemProps} from '../models'

describe('Common -> Common Item', () => {
  const onPressMock = jest.fn()
  const leftIconOnPressMock = jest.fn()
  const rightIconOnPressMock = jest.fn()

  const dummyData: CommonItemProps = {
    title: formatMessage('TEST.WITH.PARAM', {testText: 'TITLE'}),
    subTitle: formatMessage('TEST.WITH.PARAM', {testText: 'SUBTITLE'}),
    description: formatMessage('TEST.WITH.PARAM', {testText: 'DESCRIPTION'}),
    leftIcon: {
      name: 'star',
      width: 24,
      height: 24,
      color: themeConfig.colors.primary,
    },
    rightIcon: {
      name: 'plus',
      width: 24,
      height: 24,
      color: themeConfig.colors.primary,
    },
  }

  const testId = {
    titleTestId: 'title-test-id',
    subTitleTestId: 'subtitle-test-id',
    descriptionTestId: 'description-test-id',
    leftIconTestId: 'left-icon-test-id',
    rightIconTestId: 'right-icon-test-id',
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it("matches the snapshot on the common item's first render", async () => {
    const commonItem = await render(<CommonItem title={dummyData.title} />)

    expect(commonItem).toMatchSnapshot()
  })

  it("renders the title on the common item's first render", async () => {
    const {titleTestId} = testId
    const {title} = dummyData
    const {getByTestId} = await render(<CommonItem title={title} />)

    const titleElement = getByTestId(titleTestId)

    expect(titleElement).toBeOnTheScreen()
  })

  it("renders the subTitle on the common item's first render", async () => {
    const {subTitleTestId} = testId
    const {title, subTitle} = dummyData
    const {getByTestId} = await render(<CommonItem title={title} subTitle={subTitle} />)

    const subTitleElement = getByTestId(subTitleTestId)

    expect(subTitleElement).toBeOnTheScreen()
  })

  it("renders the description on the common item's first render", async () => {
    const {descriptionTestId} = testId
    const {title, subTitle, description} = dummyData
    const {getByTestId} = await render(
      <CommonItem title={title} subTitle={subTitle} description={description} />
    )

    const descriptionElement = getByTestId(descriptionTestId)

    expect(descriptionElement).toBeOnTheScreen()
  })

  it('renders the leftIcon', async () => {
    const {leftIconTestId} = testId
    const {title, subTitle, description, leftIcon} = dummyData
    const {queryByTestId} = await render(
      <CommonItem title={title} subTitle={subTitle} description={description} leftIcon={leftIcon} />
    )

    const leftIconElement = queryByTestId(leftIconTestId)

    expect(leftIconElement).toBeOnTheScreen()
  })

  it('does not render the leftIcon when it is not given', async () => {
    const {leftIconTestId} = testId
    const {title, subTitle, description} = dummyData
    const {queryByTestId} = await render(
      <CommonItem title={title} subTitle={subTitle} description={description} />
    )

    const leftIconElement = queryByTestId(leftIconTestId)

    expect(leftIconElement).toBeNull()
  })

  it("triggers CommonItem's onPress when the leftIcon has no onPress of its own.", async () => {
    const {leftIconTestId} = testId
    const {title, subTitle, description, leftIcon} = dummyData
    const {getByTestId} = await render(
      <CommonItem
        title={title}
        subTitle={subTitle}
        description={description}
        leftIcon={leftIcon}
        onPress={onPressMock}
      />
    )

    const leftIconElement = getByTestId(leftIconTestId)
    await waitFor(() => fireEvent.press(leftIconElement))

    expect(onPressMock).toHaveBeenCalled()
  })

  it("does not trigger CommonItem's onPress when the leftIcon has its own onPress.", async () => {
    const {leftIconTestId} = testId
    const {title, subTitle, description, leftIcon} = dummyData
    const {getByTestId} = await render(
      <CommonItem
        title={title}
        subTitle={subTitle}
        description={description}
        leftIcon={{onPress: leftIconOnPressMock, ...(leftIcon as IconProps)} as IconProps}
        onPress={onPressMock}
      />
    )

    const leftIconElement = getByTestId(leftIconTestId)
    await waitFor(() => fireEvent.press(leftIconElement))

    expect(leftIconOnPressMock).toHaveBeenCalled()
    expect(onPressMock).not.toHaveBeenCalled()
  })

  it('renders the rightIcon', async () => {
    const {rightIconTestId} = testId
    const {title, subTitle, description, rightIcon} = dummyData
    const {getByTestId} = await render(
      <CommonItem
        title={title}
        subTitle={subTitle}
        description={description}
        rightIcon={rightIcon}
      />
    )

    const rightIconElement = getByTestId(rightIconTestId)

    expect(rightIconElement).toBeOnTheScreen()
  })

  it('does not render the rightIcon when it is not given', async () => {
    const {rightIconTestId} = testId
    const {title, subTitle, description} = dummyData
    const {queryByTestId} = await render(
      <CommonItem title={title} subTitle={subTitle} description={description} />
    )

    const rightIconElement = queryByTestId(rightIconTestId)

    expect(rightIconElement).toBeNull()
  })

  it("triggers CommonItem's onPress when the rightIcon has no onPress of its own.", async () => {
    const {rightIconTestId} = testId
    const {title, subTitle, description, rightIcon} = dummyData
    const {getByTestId} = await render(
      <CommonItem
        title={title}
        subTitle={subTitle}
        description={description}
        rightIcon={rightIcon}
        onPress={onPressMock}
      />
    )

    const rightIconElement = getByTestId(rightIconTestId)
    await waitFor(() => fireEvent.press(rightIconElement))

    expect(onPressMock).toHaveBeenCalled()
  })

  it("does not trigger CommonItem's onPress when the rightIcon has its own onPress.", async () => {
    const {rightIconTestId} = testId
    const {title, subTitle, description, rightIcon} = dummyData
    const {getByTestId} = await render(
      <CommonItem
        title={title}
        subTitle={subTitle}
        description={description}
        rightIcon={{onPress: rightIconOnPressMock, ...(rightIcon as IconProps)} as IconProps}
        onPress={onPressMock}
      />
    )

    const rightIconElement = getByTestId(rightIconTestId)
    await waitFor(() => fireEvent.press(rightIconElement))

    expect(rightIconOnPressMock).toHaveBeenCalled()
    expect(onPressMock).not.toHaveBeenCalled()
  })

  it('renders both the left and right icons on the common item first render', async () => {
    const {rightIconTestId, leftIconTestId} = testId
    const {title, subTitle, description, rightIcon, leftIcon} = dummyData
    const {getByTestId} = await render(
      <CommonItem
        title={title}
        subTitle={subTitle}
        description={description}
        rightIcon={rightIcon}
        leftIcon={leftIcon}
      />
    )

    const rightIconElement = getByTestId(rightIconTestId)
    const leftIconElement = getByTestId(leftIconTestId)

    expect(rightIconElement).toBeOnTheScreen()
    expect(leftIconElement).toBeOnTheScreen()
  })

  it('renders neither the left nor the right icon on the common item first render', async () => {
    const {rightIconTestId, leftIconTestId} = testId
    const {title, subTitle, description} = dummyData
    const {queryByTestId} = await render(
      <CommonItem title={title} subTitle={subTitle} description={description} />
    )

    const rightIconElement = queryByTestId(rightIconTestId)
    const leftIconElement = queryByTestId(leftIconTestId)

    expect(rightIconElement).toBeNull()
    expect(leftIconElement).toBeNull()
  })

  describe('right side', () => {
    const flat = (el: any) => StyleSheet.flatten(el.props.style)

    it('keeps grey-200 and no chevron outside a group', async () => {
      const {getByTestId, queryByTestId} = await render(
        <CommonItem testID='row' title='x' onPress={jest.fn()} />
      )

      expect(flat(getByTestId('row')).backgroundColor).toBe(themeConfig.colors['grey-200'])
      expect(queryByTestId('right-icon-test-id')).toBeNull()
    })

    it('shows a chevron when asked', async () => {
      const {UNSAFE_getByProps} = await render(<CommonItem title='x' showChevron />)
      expect(UNSAFE_getByProps({name: 'chevron-right'})).toBeTruthy()
    })

    it('draws the default chevron in neutral-alpha-400', async () => {
      const {UNSAFE_getByProps} = await render(<CommonItem title='x' showChevron />)
      expect(UNSAFE_getByProps({name: 'chevron-right'}).props.variant).toBe('neutral-alpha-400')
    })

    it('lets an explicit rightIcon win over the chevron', async () => {
      const {UNSAFE_getByProps, UNSAFE_queryByProps} = await render(
        <CommonItem title='x' showChevron rightIcon='plus' />
      )
      expect(UNSAFE_getByProps({name: 'plus'})).toBeTruthy()
      expect(UNSAFE_queryByProps({name: 'chevron-right'})).toBeNull()
    })

    it('draws no chevron next to a right selection indicator', async () => {
      const {queryByTestId, UNSAFE_queryByProps} = await render(
        <CommonItem title='x' showChevron showSelected selectedPosition='right' />
      )
      expect(queryByTestId('right-icon-test-id')).toBeNull()
      expect(UNSAFE_queryByProps({name: 'chevron-right'})).toBeNull()
    })

    it('keeps the chevron next to a left selection indicator', async () => {
      const {getByTestId, UNSAFE_getByProps} = await render(
        <CommonItem title='x' showChevron showSelected selectedPosition='left' />
      )
      expect(getByTestId('right-icon-test-id')).toBeTruthy()
      expect(UNSAFE_getByProps({name: 'chevron-right'})).toBeTruthy()
    })

    it('passes value when the chevron is pressed', async () => {
      const fn = jest.fn()
      const {getByTestId} = await render(
        <CommonItem title='x' showChevron value={7} onPress={fn} />
      )
      fireEvent.press(getByTestId('right-icon-test-id'))

      expect(fn).toHaveBeenCalledWith(7)
    })

    it('renders a string trailing text', async () => {
      const {getByTestId} = await render(<CommonItem title='x' trailingText='₺120' />)
      const text = getByTestId('trailing-text-test-id')
      expect(text).toHaveTextContent('₺120')
      expect(text.props.numberOfLines).toBe(1)
    })

    it.each([
      ['', ''],
      ['object', {text: ''}],
    ])('renders nothing for an empty trailing text (%s)', async (_name, trailingText) => {
      const {queryByTestId} = await render(
        <CommonItem title='x' trailingText={trailingText as any} />
      )
      expect(queryByTestId('trailing-text-test-id')).toBeNull()
    })

    it('lets trailing text shrink inside a container capped at half the row', async () => {
      const {getByTestId} = await render(<CommonItem title='x' trailingText='long' />)
      const text = StyleSheet.flatten(getByTestId('trailing-text-test-id').props.style)
      const box = StyleSheet.flatten(getByTestId('trailing-container-test-id').props.style)
      expect(text.flexShrink).toBe(1)
      expect(box.maxWidth).toBe('50%')
    })

    it('renders LabelProps children as trailing text', async () => {
      const {getByTestId} = await render(
        <CommonItem title='x' trailingText={{children: '₺120'} as any} />
      )
      expect(getByTestId('trailing-text-test-id')).toHaveTextContent('₺120')
    })

    it('gives the right-hand checkbox a definite width so it stays inside the row', async () => {
      // Without a width the checkbox pressable is sized by a flex: 1 cell and collapses to zero
      // width in Yoga, which pushes the 24pt box past the row's right padding.
      const {getByTestId} = await render(
        <CommonItem title='x' showSelected selectedPosition='right' selectedIconType='check' />
      )
      const style = flat(getByTestId('checkbox-input-test-id'))
      expect(typeof style.width).toBe('number')
      expect(style.width).toBeGreaterThan(0)
      expect(style.flex).toBe(0)
    })

    it('gives the left-hand checkbox a definite width so it does not overlap the title', async () => {
      const {getByTestId} = await render(
        <CommonItem title='x' showSelected selectedPosition='left' selectedIconType='check' />
      )
      const style = flat(getByTestId('checkbox-input-test-id'))
      expect(typeof style.width).toBe('number')
      expect(style.width).toBeGreaterThan(0)
      expect(style.flex).toBe(0)
    })

    it('sizes only the chevron icon to 20, not the pressable', async () => {
      const {getByTestId, UNSAFE_getAllByProps} = await render(<CommonItem title='x' showChevron />)
      expect(
        StyleSheet.flatten(getByTestId('right-icon-test-id').props.style).width
      ).toBeUndefined()
      const icons = UNSAFE_getAllByProps({name: 'chevron-right'})
      expect(icons.some((i) => i.props.width === 20 && i.props.height === 20)).toBe(true)
    })

    it('resets the group context for nested items', async () => {
      const {CommonItemGroup} = require('../components')
      const {getByTestId} = await render(
        <CommonItemGroup>
          <CommonItem
            testID='outer'
            title='x'
            description={<CommonItem testID='inner' title='y' />}
          />
        </CommonItemGroup>
      )
      expect(StyleSheet.flatten(getByTestId('outer').props.style).backgroundColor).toBe(
        themeConfig.colors.transparent
      )
      expect(StyleSheet.flatten(getByTestId('inner').props.style).backgroundColor).toBe(
        themeConfig.colors['grey-200']
      )
    })

    it('renders a LabelProps trailing text with its variant', async () => {
      const {getByTestId} = await render(
        <CommonItem title='x' trailingText={{text: '₺120', variant: 'success'}} />
      )
      const text = getByTestId('trailing-text-test-id')
      expect(text).toHaveTextContent('₺120')
      expect(StyleSheet.flatten(text.props.style).color).toBe(themeConfig.colors.success)
    })

    it('renders one badge below by default', async () => {
      const {getByTestId} = await render(<CommonItem title='x' badge={{label: 'A'}} />)
      expect(getByTestId('badges-below-test-id').children).toHaveLength(1)
    })

    it('renders an array of badges below', async () => {
      const {getByTestId} = await render(
        <CommonItem title='x' badge={[{label: 'A'}, {label: 'B'}]} />
      )
      expect(getByTestId('badges-below-test-id').children).toHaveLength(2)
    })

    it('renders no badge row for an empty array', async () => {
      const {queryByTestId} = await render(<CommonItem title='x' badge={[]} />)
      expect(queryByTestId('badges-below-test-id')).toBeNull()
    })

    it('renders right badges before trailing text', async () => {
      const {toJSON, queryByTestId} = await render(
        <CommonItem title='x' badge={{label: 'A'}} badgePosition='right' trailingText='₺1' />
      )
      // Document order of the testIDs in the rendered tree
      const ids: string[] = []
      const walk = (node: any) => {
        if (!node || typeof node === 'string') return
        if (Array.isArray(node)) return node.forEach(walk)
        if (node.props?.testID) ids.push(node.props.testID)
        node.children?.forEach(walk)
      }
      walk(toJSON())

      expect(queryByTestId('badges-below-test-id')).toBeNull()
      expect(ids.indexOf('badges-right-test-id')).toBeGreaterThanOrEqual(0)
      expect(ids.indexOf('trailing-text-test-id')).toBeGreaterThan(
        ids.indexOf('badges-right-test-id')
      )
    })
  })

  describe('skeleton placeholder', () => {
    it('does not draw a skeleton under a string title', async () => {
      const {queryByTestId} = await render(<CommonItem title='x' />)
      expect(queryByTestId('title-skeleton-test-id')).toBeNull()
    })

    it('draws a skeleton for an empty string title', async () => {
      const {getByTestId} = await render(<CommonItem title='' />)
      expect(getByTestId('title-skeleton-test-id')).toBeTruthy()
    })

    it('draws a skeleton for a title object without text', async () => {
      const {getByTestId} = await render(<CommonItem title={{text: ''}} />)
      expect(getByTestId('title-skeleton-test-id')).toBeTruthy()
    })

    it('renders a number title as text without a skeleton', async () => {
      const {getByTestId, queryByTestId} = await render(<CommonItem title={42 as any} />)
      expect(getByTestId('title-test-id')).toHaveTextContent('42')
      expect(queryByTestId('title-skeleton-test-id')).toBeNull()
    })

    it('renders an array title as elements without a skeleton', async () => {
      const {getByText, queryByTestId} = await render(
        <CommonItem title={[<Text key='a'>A</Text>, <Text key='b'>B</Text>] as any} />
      )
      expect(getByText('A')).toBeTruthy()
      expect(getByText('B')).toBeTruthy()
      expect(queryByTestId('title-skeleton-test-id')).toBeNull()
    })

    it('does not draw a skeleton under a string subTitle', async () => {
      const {queryByTestId} = await render(<CommonItem title='x' subTitle='y' />)
      expect(queryByTestId('subtitle-skeleton-test-id')).toBeNull()
    })

    it('draws a skeleton for a subTitle object without text', async () => {
      const {getByTestId} = await render(<CommonItem title='x' subTitle={{text: ''}} />)
      expect(getByTestId('subtitle-skeleton-test-id')).toBeTruthy()
    })
  })

  describe('row height', () => {
    // A flex: 1 box has flexBasis 0, so inside a content-sized parent it collapses to zero.
    // Every box between the row and its parent must therefore be content-sized (basis auto).
    const contentRowOf = (node: any) => {
      let current = node
      while (current) {
        if (
          typeof current.type === 'string' &&
          StyleSheet.flatten(current.props.style)?.flexDirection === 'row'
        ) {
          return current
        }
        current = current.parent
      }

      return undefined
    }

    // The outer CommonItemContainer is the first host view above the root pressable
    const containerOf = (pressable: any) => {
      let current = pressable.parent
      while (current && typeof current.type !== 'string') current = current.parent

      return current
    }

    it('keeps the root pressable inflexible but growable (flex 0, flexGrow 1)', async () => {
      const {getByTestId} = await render(<CommonItem testID='row' title='x' />)
      const style = StyleSheet.flatten(getByTestId('row').props.style)
      expect(style.flex).toBe(0)
      expect(style.flexGrow).toBe(1)
    })

    it('grows the content row with flexGrow instead of flex: 1 (flexBasis 0)', async () => {
      const {getByTestId} = await render(<CommonItem testID='row' title='x' />)
      const style = StyleSheet.flatten(contentRowOf(getByTestId('title-test-id')).props.style)
      expect(style.flex).toBeUndefined()
      expect(style.flexGrow).toBe(1)
    })

    it('leaves the container without flex by default', async () => {
      const {getByTestId} = await render(<CommonItem testID='row' title='x' />)
      const container = containerOf(getByTestId('row'))
      expect(StyleSheet.flatten(container.props.style).flex).toBeUndefined()
    })

    it('applies an explicit flex to the container and keeps the pressable at flex 0', async () => {
      const {getByTestId} = await render(<CommonItem testID='row' title='x' flex={1} />)
      const container = containerOf(getByTestId('row'))
      expect(StyleSheet.flatten(container.props.style).flex).toBe(1)
      const pressable = StyleSheet.flatten(getByTestId('row').props.style)
      expect(pressable.flex).toBe(0)
      expect(pressable.flexGrow).toBe(1)
    })
  })
})

describe('Common -> Common Item with a larger system text size', () => {
  afterEach(async () => {
    await setFontScale(1)
  })

  it('keeps the plain one-line trailing text at the default size', async () => {
    const {getByTestId} = await render(<CommonItem title='Rent' trailingText='Due tomorrow' />)
    const text = getByTestId('trailing-text-test-id')

    expect(text.props.numberOfLines).toBe(1)
    expect(text.props.adjustsFontSizeToFit).toBeUndefined()
    expect(text.props.minimumFontScale).toBeUndefined()
  })

  it('shrinks trailing text that fits its half of the row at the normal text size', async () => {
    await setFontScale(2)
    const view = await render(<CommonItem title='Rent' trailingText='Due tomorrow' />)
    const text = fitLabel(view, 'Due tomorrow', {natural: 94, drawn: 155})

    expect(text.props.testID).toBe('trailing-text-test-id')
    expect(text.props.numberOfLines).toBe(1)
    expect(text.props.adjustsFontSizeToFit).toBe(true)
    expect(text.props.minimumFontScale).toBe(0.5)
  })

  it('keeps the "..." of trailing text too wide even at the normal text size', async () => {
    await setFontScale(2)
    const view = await render(<CommonItem title='Rent' trailingText='Due tomorrow' />)
    const text = fitLabel(view, 'Due tomorrow', {natural: 160, drawn: 155})

    expect(text.props.numberOfLines).toBe(1)
    expect(text.props.adjustsFontSizeToFit).toBeUndefined()
  })

  it('lets the text props of a trailingText object win', async () => {
    await setFontScale(2)
    const {getByTestId} = await render(
      <CommonItem
        title='Rent'
        trailingText={{text: 'Due tomorrow', numberOfLines: 2, adjustsFontSizeToFit: false}}
      />
    )
    const text = getByTestId('trailing-text-test-id')

    expect(text.props.numberOfLines).toBe(2)
    expect(text.props.adjustsFontSizeToFit).toBe(false)
  })

  it('leaves the title, subtitle and description free to wrap', async () => {
    await setFontScale(2)
    const {getByTestId} = await render(
      <CommonItem title='Rent' subTitle='Flat 4' description='Paid on the first' />
    )

    for (const id of ['title-test-id', 'subtitle-test-id', 'description-test-id']) {
      expect(getByTestId(id).props.numberOfLines).toBeUndefined()
      expect(getByTestId(id).props.adjustsFontSizeToFit).toBeUndefined()
    }
  })
})
