import React from 'react'

import {commonUiTestExtension} from '../../../__tests__/utils/commonUiTestExtension'
import {fireEvent, render} from '../../../__tests__/utils/testUtils'
import {themeConfig} from '../../../providers'
import {display} from '../../../utils'
import {Label} from '../../Label'
import {Tab} from '../Tab'

const testId = {
  tabTestId: (name: string) => `${name}-test-id`,
}

describe('Tab -> Custom Component', () => {
  it('matches the Tab snapshot', async () => {
    const {tabTestId} = testId
    const rendered = await render(
      <Tab testID={tabTestId('tab')} isSelected={false} onLayout={jest.fn()}>
        <Label>Test</Label>
      </Tab>
    )

    expect(rendered).toMatchSnapshot()
  })

  it('calls the Tab onPress', async () => {
    const {tabTestId} = testId
    const onPressMock = jest.fn()

    const {getByTestId} = await render(
      <Tab testID={tabTestId('tab')} onPress={onPressMock}>
        <Label>Test-1</Label>
      </Tab>
    )

    let tabElement = getByTestId(tabTestId('tab'))
    fireEvent.press(tabElement)

    expect(onPressMock).toHaveBeenCalled()
  })

  it('exposes whether the Tab is selected through its accessibility state', async () => {
    const {tabTestId} = testId
    const returnsTrueMock = jest.fn(() => true)

    const {getByTestId} = await render(
      <Tab testID={tabTestId('tab')} isSelected={returnsTrueMock()}>
        <Label>Test-1</Label>
      </Tab>
    )

    let tabElement = getByTestId(tabTestId('tab'))

    expect(tabElement).toHaveAccessibilityState({selected: true})
  })

  it('updates the selected value in AccessibilityState when the Tab selection changes', async () => {
    const {tabTestId} = testId
    let isSelectedMock = true

    const {getByTestId, rerenderAsync} = await render(
      <Tab
        testID={tabTestId('tab')}
        isSelected={isSelectedMock}
        onPress={() => {
          isSelectedMock = !isSelectedMock
        }}>
        <Label>Test-1</Label>
      </Tab>
    )

    let tabElement = getByTestId(tabTestId('tab'))
    expect(tabElement).toHaveAccessibilityState({selected: true})

    fireEvent.press(tabElement)

    await rerenderAsync(
      <Tab
        testID={tabTestId('tab')}
        isSelected={isSelectedMock}
        onPress={() => {
          isSelectedMock = !isSelectedMock
        }}>
        <Label>Test-1</Label>
      </Tab>
    )

    tabElement = getByTestId(tabTestId('tab'))

    expect(tabElement).toHaveAccessibilityState({selected: false})
  })

  it('takes the width it is given, and keeps its own width without one', async () => {
    const {getByTestId} = await render(
      <>
        <Tab testID='narrow' title='Day' width={100} />
        <Tab testID='half' title='Week' width='50%' />
        <Tab testID='default' title='Month' />
      </>
    )

    expect(getByTestId('narrow')).toHaveStyle({width: display.normalize(100)})
    expect(getByTestId('half')).toHaveStyle({width: '50%'})
    expect(getByTestId('default')).toHaveStyle({width: display.px(159.5)})
  })

  it('rounds its corners with borderRadius', async () => {
    const {getByTestId} = await render(
      <Tab testID='tab' title='Day' isSelected borderRadius={8} backgroundColor='secondary' />
    )

    expect(getByTestId('tab')).toHaveStyle({borderRadius: 8})
  })
})

describe('Tab -> title colours', () => {
  it('keeps the colours of today without the two props', async () => {
    const {getByText} = await render(
      <>
        <Tab title='Selected' isSelected />
        <Tab title='Unselected' isSelected={false} />
      </>
    )

    expect(getByText('Selected')).toHaveStyle({color: themeConfig.colors['grey-900']})
    expect(getByText('Unselected')).toHaveStyle({color: themeConfig.colors['grey-100']})
  })

  it('draws an unselected title in titleVariant', async () => {
    const {getByText} = await render(
      <>
        <Tab title='Selected' isSelected titleVariant='primary' />
        <Tab title='Unselected' titleVariant='primary' />
      </>
    )

    expect(getByText('Unselected')).toHaveStyle({color: themeConfig.colors.primary})
    expect(getByText('Selected')).toHaveStyle({color: themeConfig.colors['grey-900']})
  })

  it('draws the selected title in selectedTitleVariant', async () => {
    const {getByText} = await render(
      <>
        <Tab title='Selected' isSelected selectedTitleVariant='white' />
        <Tab title='Unselected' selectedTitleVariant='white' />
      </>
    )

    expect(getByText('Selected')).toHaveStyle({color: themeConfig.colors.white})
    expect(getByText('Unselected')).toHaveStyle({color: themeConfig.colors['grey-100']})
  })
})

commonUiTestExtension(<Tab testID={testId.tabTestId('tab')} />, testId.tabTestId('tab'))
