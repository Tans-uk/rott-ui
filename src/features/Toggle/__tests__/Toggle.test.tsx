import React from 'react'

import {Pressable} from 'react-native'

import {fireEvent, render, waitFor} from '../../../__tests__/utils/testUtils'
import {themeConfig} from '../../../providers'
import {display} from '../../../utils'
import {Toggle} from '../components'

import {useAnimatedStyle, withTiming} from 'react-native-reanimated'

describe('Toggle -> Custom Component', () => {
  const toggleContainerTestId = 'toggle-container-test-id'
  const toggleTestId = 'toggle-test-id'

  it('toggle matches the snapshot on first render', async () => {
    const renderedToggle = await render(<Toggle isOn={false} />)

    expect(renderedToggle).toMatchSnapshot()
  })

  it('renders the toggle with its default props', async () => {
    const {getByTestId} = await render(<Toggle isOn={false} />)

    const toggleContainer = getByTestId(toggleContainerTestId)
    expect(toggleContainer).toBeDefined()

    const toggleWheel = getByTestId(toggleTestId)
    expect(toggleWheel).toBeDefined()
  })

  it('calls onToggleChange when tapped', async () => {
    const onToggleMock = jest.fn()
    const {getByTestId} = await render(<Toggle onToggleChange={onToggleMock} isOn={false} />)

    const toggleContainer = getByTestId(toggleContainerTestId)
    fireEvent.press(toggleContainer)

    await waitFor(() => expect(onToggleMock).toHaveBeenCalled())
  })

  it('has the switch role and state', async () => {
    const {getByTestId} = await render(<Toggle isOn disabled />)

    const node = getByTestId(toggleContainerTestId)
    expect(node.props.accessibilityRole).toBe('switch')
    expect(node.props.accessibilityState).toEqual({checked: true, disabled: true})
  })

  it('passes accessibilityLabel', async () => {
    const {getByTestId} = await render(<Toggle isOn accessibilityLabel='Wi-Fi' />)

    expect(getByTestId(toggleContainerTestId).props.accessibilityLabel).toBe('Wi-Fi')
  })

  it('dims when disabled', async () => {
    const disabled = await render(<Toggle isOn={false} disabled />)
    expect(disabled.getByTestId(toggleTestId)).toHaveStyle({opacity: 0.4})

    const enabled = await render(<Toggle isOn={false} />)
    expect(enabled.getByTestId(toggleTestId)).not.toHaveStyle({opacity: 0.4})
  })

  it('sizes the track by the size prop', async () => {
    const sm = await render(<Toggle isOn={false} size='sm' />)
    expect(sm.getByTestId(toggleTestId)).toHaveStyle({
      width: display.px(52),
      height: display.px(32),
    })

    const md = await render(<Toggle isOn={false} />)
    expect(md.getByTestId(toggleTestId)).toHaveStyle({
      width: display.px(64),
      height: display.px(32),
    })
  })

  it('does nothing on press when disabled', async () => {
    const onToggleMock = jest.fn()
    const {getByTestId} = await render(
      <Toggle disabled onToggleChange={onToggleMock} isOn={false} />
    )

    fireEvent.press(getByTestId(toggleContainerTestId))

    expect(onToggleMock).not.toHaveBeenCalled()
  })

  it('does not respond and exposes no role when non-interactive', async () => {
    const onToggleMock = jest.fn()
    const {getByTestId} = await render(
      <Toggle interactive={false} onToggleChange={onToggleMock} isOn={false} />
    )

    const node = getByTestId(toggleContainerTestId)
    fireEvent.press(node)

    expect(onToggleMock).not.toHaveBeenCalled()
    expect(node.props.accessible).toBe(false)
    expect(node.props.accessibilityRole).toBeUndefined()
  })

  it('lets touches pass through to the owner when non-interactive', async () => {
    const {getByTestId} = await render(
      <Pressable testID='owner'>
        <Toggle interactive={false} isOn={false} />
      </Pressable>
    )

    const node = getByTestId(toggleContainerTestId)
    expect(node.props.pointerEvents).toBe('none')
    expect(node.props.onResponderGrant).toBeUndefined()
    expect(node.props.onStartShouldSetResponder).toBeUndefined()
  })

  describe('changes the style when the isOn prop changes', () => {
    const onToggleMock = jest.fn()

    it('when inactive', async () => {
      const {getByTestId} = await render(<Toggle onToggleChange={onToggleMock} isOn={false} />)

      const toggleContainer = getByTestId(toggleTestId)

      expect(toggleContainer).toHaveStyle({
        backgroundColor: themeConfig.colors['grey-200'],
      })
    })

    it('when active', async () => {
      const {getByTestId} = await render(<Toggle onToggleChange={onToggleMock} isOn={true} />)

      const toggleContainer = getByTestId(toggleTestId)

      expect(toggleContainer).toHaveStyle({
        backgroundColor: themeConfig.colors.primary,
      })
    })
  })

  it('passes accessibilityHint and hitSlop to the interactive switch', async () => {
    const {getByTestId} = await render(
      <Toggle isOn={false} accessibilityHint='Hint' hitSlop={{top: 6, bottom: 6}} />
    )
    const node = getByTestId('toggle-container-test-id')
    expect(node.props.accessibilityHint).toBe('Hint')
    expect(node.props.hitSlop).toEqual({top: 6, bottom: 6})
  })

  describe('controlled vs uncontrolled animation', () => {
    const calls = () => (withTiming as jest.Mock).mock.calls.map((c) => c[0])

    it('does not animate on press when controlled; the isOn change animates', async () => {
      const {getByTestId, rerenderAsync} = await render(
        <Toggle isOn={false} onToggleChange={jest.fn()} />
      )
      ;(withTiming as jest.Mock).mockClear()

      fireEvent.press(getByTestId(toggleContainerTestId))
      expect(calls()).toEqual([])

      await rerenderAsync(<Toggle isOn onToggleChange={jest.fn()} />)
      expect(calls()).toEqual([1])
    })

    it('still animates on press when uncontrolled', async () => {
      const onToggleMock = jest.fn()
      const {getByTestId} = await render(<Toggle onToggleChange={onToggleMock} />)
      ;(withTiming as jest.Mock).mockClear()

      fireEvent.press(getByTestId(toggleContainerTestId))
      expect(calls()).toEqual([1])
      expect(onToggleMock).toHaveBeenCalledWith(true)
    })

    it('flips an uncontrolled Toggle on every press: true, false, true', async () => {
      const onToggleMock = jest.fn()
      const {getByTestId} = await render(<Toggle onToggleChange={onToggleMock} />)
      ;(withTiming as jest.Mock).mockClear()

      fireEvent.press(getByTestId(toggleContainerTestId))
      fireEvent.press(getByTestId(toggleContainerTestId))
      fireEvent.press(getByTestId(toggleContainerTestId))

      expect(onToggleMock.mock.calls.map((c) => c[0])).toEqual([true, false, true])
      expect(calls()).toEqual([1, 0, 1])
    })

    it('keeps reporting !isOn when a controlled parent ignores the change', async () => {
      const onToggleMock = jest.fn()
      const {getByTestId} = await render(<Toggle isOn={false} onToggleChange={onToggleMock} />)
      ;(withTiming as jest.Mock).mockClear()

      fireEvent.press(getByTestId(toggleContainerTestId))
      fireEvent.press(getByTestId(toggleContainerTestId))

      expect(onToggleMock.mock.calls.map((c) => c[0])).toEqual([true, true])
      expect(calls()).toEqual([])
    })

    it('still reports the new value when controlled', async () => {
      const onToggleMock = jest.fn()
      const {getByTestId} = await render(<Toggle isOn onToggleChange={onToggleMock} />)
      fireEvent.press(getByTestId(toggleContainerTestId))
      expect(onToggleMock).toHaveBeenCalledWith(false)
    })
  })

  it('recomputes the animated thumb style when size changes', async () => {
    const depsOf = () => {
      const mock = useAnimatedStyle as jest.Mock

      return mock.mock.calls
        .filter((c) => Array.isArray(c[1]) && c[1].length > 0)
        .map((c) => c[1])
        .pop()
    }
    const {rerenderAsync} = await render(<Toggle isOn={false} size='sm' />)
    const sm = depsOf()
    await rerenderAsync(<Toggle isOn={false} size='md' />)
    expect(depsOf()).not.toEqual(sm)
  })
})

describe('Toggle -> controlled to uncontrolled', () => {
  it('seeds the uncontrolled state from the last defined isOn', async () => {
    const onToggleChange = jest.fn()
    const {getByTestId, rerenderAsync} = await render(
      <Toggle isOn onToggleChange={onToggleChange} />
    )
    await rerenderAsync(<Toggle isOn={undefined} onToggleChange={onToggleChange} />)
    fireEvent.press(getByTestId('toggle-container-test-id'))
    expect(onToggleChange).toHaveBeenCalledWith(false)
  })
})
