import React from 'react'

import {StyleSheet, Text} from 'react-native'

import {fireEvent, render} from '../../../__tests__/utils/testUtils'
import {themeConfig} from '../../../providers'
import {display} from '../../../utils'
import {resetWarnUnnamed} from '../../../utils/warnUnnamed'
import {ToggleRow} from '../components'

// An icon without onPress is decoration, hidden from screen readers.
const HIDDEN = {includeHiddenElements: true}

const flat = (node: any) => StyleSheet.flatten(node.props.style)

describe('ToggleRow content', () => {
  it('renders the title and the description', async () => {
    const {getByText, getByTestId} = await render(<ToggleRow title='E-mail' description='Hints' />)
    expect(getByText('E-mail')).toBeOnTheScreen()
    expect(getByText('Hints')).toBeOnTheScreen()
    expect(getByTestId('toggle-row-description')).toBeOnTheScreen()
  })

  it('shows the badge only when locked with a lockedLabel', async () => {
    const {queryByTestId, queryByText, rerenderAsync} = await render(
      <ToggleRow title='SMS' lockedLabel='Required' />
    )
    expect(queryByTestId('toggle-row-badge')).toBeNull()
    expect(queryByTestId('toggle-row-lock')).toBeNull()

    await rerenderAsync(<ToggleRow title='SMS' locked lockedLabel='Required' />)
    expect(queryByTestId('toggle-row-badge')).toBeOnTheScreen()
    expect(queryByText('Required')).toBeOnTheScreen()
    expect(queryByTestId('toggle-row-lock')).toBeOnTheScreen()
  })

  it('shows the lock without a badge when locked has no lockedLabel', async () => {
    const {queryByTestId} = await render(<ToggleRow title='SMS' locked />)
    expect(queryByTestId('toggle-row-lock')).toBeOnTheScreen()
    expect(queryByTestId('toggle-row-badge')).toBeNull()
  })

  it('renders a LabelProps title', async () => {
    const {getByText} = await render(<ToggleRow title={{text: 'Push'}} />)
    expect(getByText('Push')).toBeOnTheScreen()
  })

  it('renders the bottom separator only when asked', async () => {
    const {queryByTestId, rerenderAsync} = await render(<ToggleRow title='A' />)
    expect(queryByTestId('toggle-row-separator')).toBeNull()
    await rerenderAsync(<ToggleRow title='A' bottomSeparator />)
    expect(queryByTestId('toggle-row-separator')).toBeOnTheScreen()
  })

  it('uses a custom testID as the prefix', async () => {
    const {getByTestId} = await render(<ToggleRow testID='mail' title='A' bottomSeparator />)
    expect(getByTestId('mail')).toBeOnTheScreen()
    expect(getByTestId('mail-toggle')).toBeOnTheScreen()
    expect(getByTestId('mail-separator')).toBeOnTheScreen()
  })

  it('lets the toggleTestID override the switch testID', async () => {
    const {getByTestId} = await render(<ToggleRow title='A' toggleTestID='x-toggle-test-id' />)
    expect(getByTestId('x-toggle-test-id')).toBeOnTheScreen()
  })

  it('has a 52 minimum height and 16/12 padding', async () => {
    const {getByTestId} = await render(<ToggleRow title='A' />)
    const style = flat(getByTestId('toggle-row'))
    expect(style.minHeight).toBe(display.normalize(52, 'width'))
    expect(style.paddingHorizontal).toBe(display.normalize(16, 'width'))
    expect(style.paddingVertical).toBe(display.normalize(12, 'width'))
  })
})

describe('ToggleRow pressing', () => {
  it('toggles on a row press', async () => {
    const onToggle = jest.fn()
    const {getByTestId} = await render(<ToggleRow title='A' checked={false} onToggle={onToggle} />)
    fireEvent.press(getByTestId('toggle-row'))
    expect(onToggle).toHaveBeenCalledTimes(1)
    expect(onToggle).toHaveBeenCalledWith(true)
  })

  it('calls onToggle(false) from checked', async () => {
    const onToggle = jest.fn()
    const {getByTestId} = await render(<ToggleRow title='A' checked onToggle={onToggle} />)
    fireEvent.press(getByTestId('toggle-row'))
    expect(onToggle).toHaveBeenCalledWith(false)
  })

  it('calls onToggle once when the switch inside the row is pressed', async () => {
    const onToggle = jest.fn()
    const {getByTestId} = await render(<ToggleRow title='A' onToggle={onToggle} />)
    fireEvent.press(getByTestId('toggle-row-toggle'))
    expect(onToggle).toHaveBeenCalledTimes(1)
    expect(onToggle).toHaveBeenCalledWith(true)
  })

  it('only the switch toggles with pressableRow false', async () => {
    const onToggle = jest.fn()
    const {getByTestId} = await render(
      <ToggleRow title='A' pressableRow={false} onToggle={onToggle} />
    )
    fireEvent.press(getByTestId('toggle-row'))
    expect(onToggle).not.toHaveBeenCalled()
    fireEvent.press(getByTestId('toggle-container-test-id'))
    expect(onToggle).toHaveBeenCalledTimes(1)
    expect(onToggle).toHaveBeenCalledWith(true)
  })

  it('ignores presses when disabled', async () => {
    const onToggle = jest.fn()
    const {getByTestId} = await render(<ToggleRow title='A' disabled onToggle={onToggle} />)
    fireEvent.press(getByTestId('toggle-row'))
    fireEvent.press(getByTestId('toggle-row-toggle'))
    expect(onToggle).not.toHaveBeenCalled()
  })

  it('ignores presses when locked', async () => {
    const onToggle = jest.fn()
    const {getByTestId} = await render(<ToggleRow title='A' locked onToggle={onToggle} />)
    fireEvent.press(getByTestId('toggle-row'))
    fireEvent.press(getByTestId('toggle-row-toggle'))
    expect(onToggle).not.toHaveBeenCalled()
  })

  it('ignores switch presses when locked with pressableRow false', async () => {
    const onToggle = jest.fn()
    const {getByTestId} = await render(
      <ToggleRow title='A' locked pressableRow={false} onToggle={onToggle} />
    )
    fireEvent.press(getByTestId('toggle-container-test-id'))
    expect(onToggle).not.toHaveBeenCalled()
  })

  it('keeps a rightIcon press away from onToggle', async () => {
    const onToggle = jest.fn()
    const onPress = jest.fn()
    const {getByTestId} = await render(
      <ToggleRow
        title='A'
        onToggle={onToggle}
        rightIcon={{name: 'information', accessibilityLabel: 'Info', onPress}}
      />
    )
    fireEvent.press(getByTestId('input-field-right-icon'))
    expect(onPress).toHaveBeenCalledTimes(1)
    expect(onToggle).not.toHaveBeenCalled()
  })

  it('renders a leftIcon', async () => {
    const {getByTestId} = await render(<ToggleRow title='A' leftIcon={{name: 'lock'}} />)
    expect(getByTestId('input-field-left-icon', HIDDEN)).toBeOnTheScreen()
  })

  it('hides an icon with neither onPress nor a name, and reads a named one', async () => {
    const {getByLabelText, getByTestId, queryByTestId} = await render(
      <ToggleRow
        title='A'
        pressableRow={false}
        leftIcon={{name: 'lock'}}
        rightIcon={{name: 'information', accessibilityLabel: 'Set by your bank'}}
      />
    )

    expect(queryByTestId('input-field-left-icon')).toBeNull()
    expect(getByLabelText('Set by your bank').props.testID).toBe('input-field-right-icon')
    expect(getByLabelText('Set by your bank').props.accessible).toBe(true)
    expect(getByTestId('toggle-row').props.accessibilityActions).toBeUndefined()
  })
})

describe('ToggleRow accessibility', () => {
  it('makes the row one switch element', async () => {
    const {getByTestId} = await render(<ToggleRow title='SMS' description='Texts' />)
    const row = getByTestId('toggle-row')
    expect(row.props.accessibilityRole).toBe('switch')
    expect(row.props.accessibilityState).toEqual({checked: false, disabled: false})
    expect(row.props.accessibilityLabel).toBe('SMS')
    expect(row.props.accessibilityHint).toBe('Texts')
  })

  it('adds the lockedLabel to the label and marks the row disabled', async () => {
    const {getByTestId} = await render(<ToggleRow title='SMS' locked lockedLabel='Required' />)
    const row = getByTestId('toggle-row')
    expect(row.props.accessibilityLabel).toBe('SMS, Required')
    expect(row.props.accessibilityState).toEqual({checked: false, disabled: true})
  })

  it('reads the text of a LabelProps title and description', async () => {
    const {getByTestId} = await render(
      <ToggleRow title={{text: 'Push'}} description={{children: 'Alerts'}} />
    )
    const row = getByTestId('toggle-row')
    expect(row.props.accessibilityLabel).toBe('Push')
    expect(row.props.accessibilityHint).toBe('Alerts')
  })

  it('lets accessibilityLabel win', async () => {
    const {getByTestId} = await render(
      <ToggleRow title='SMS' locked lockedLabel='Required' accessibilityLabel='X' />
    )
    expect(getByTestId('toggle-row').props.accessibilityLabel).toBe('X')
  })

  it('puts role, state and label on the switch with pressableRow false', async () => {
    const {getByTestId} = await render(
      <ToggleRow title='SMS' checked pressableRow={false} locked lockedLabel='Required' />
    )
    const switchNode = getByTestId('toggle-container-test-id')
    expect(switchNode.props.accessibilityRole).toBe('switch')
    expect(switchNode.props.accessibilityState).toEqual({checked: true, disabled: true})
    expect(switchNode.props.accessibilityLabel).toBe('SMS, Required')
    expect(getByTestId('toggle-row').props.accessibilityRole).toBeUndefined()
  })

  it('gives a standalone switch the description hint and a 44pt target', async () => {
    const {getByTestId} = await render(
      <ToggleRow title='SMS' description='Texts' pressableRow={false} />
    )
    const node = getByTestId('toggle-container-test-id')
    expect(node.props.accessibilityHint).toBe('Texts')
    const slop = node.props.hitSlop
    expect(32 + slop.top + slop.bottom).toBeGreaterThanOrEqual(44)
  })

  it('follows the checked prop without internal state', async () => {
    const {getByTestId, rerenderAsync} = await render(<ToggleRow title='A' checked={false} />)
    expect(getByTestId('toggle-row').props.accessibilityState.checked).toBe(false)
    await rerenderAsync(<ToggleRow title='A' checked />)
    expect(getByTestId('toggle-row').props.accessibilityState.checked).toBe(true)
  })
})

describe('ToggleRow padding and icon spacing', () => {
  it('applies padding to the pressable row; defaults stay 16/12', async () => {
    const {getByRole, rerenderAsync} = await render(<ToggleRow title='A' />)
    expect(flat(getByRole('switch'))).toMatchObject({
      paddingHorizontal: display.normalize(16, 'width'),
      paddingVertical: display.normalize(12, 'width'),
    })

    await rerenderAsync(<ToggleRow title='A' paddingVertical={16} />)
    expect(flat(getByRole('switch'))).toMatchObject({
      paddingHorizontal: display.normalize(16, 'width'),
      paddingVertical: display.normalize(16, 'width'),
    })
  })

  it('keeps the rightIcon gap toward the switch and puts no margin on the switch', async () => {
    const {getByTestId} = await render(
      <ToggleRow title='A' size='md' rightIcon={{name: 'information'}} />
    )
    expect(flat(getByTestId('input-field-right-icon', HIDDEN)).marginRight).toBeGreaterThan(0)
    expect(flat(getByTestId('input-field-right-icon', HIDDEN)).marginLeft).toBeUndefined()
    expect(flat(getByTestId('toggle-row-toggle')).marginLeft).toBeUndefined()
  })
})

describe('ToggleRow accessibility actions for pressable icons', () => {
  const act = (node: any, actionName: string) =>
    fireEvent(node, 'accessibilityAction', {nativeEvent: {actionName}})

  it('exposes one action per pressable icon only', async () => {
    const {getByTestId, rerenderAsync} = await render(
      <ToggleRow
        title='A'
        leftIcon={{name: 'information'}}
        rightIcon={{name: 'information', onPress: jest.fn(), accessibilityLabel: 'Info'}}
      />
    )
    expect(getByTestId('toggle-row').props.accessibilityActions).toEqual([
      {name: 'Info', label: 'Info'},
    ])

    await rerenderAsync(
      <ToggleRow
        title='A'
        leftIcon={{name: 'information', onPress: jest.fn(), accessibilityLabel: 'Help'}}
        rightIcon={{name: 'information', onPress: jest.fn(), accessibilityLabel: 'Info'}}
      />
    )
    expect(getByTestId('toggle-row').props.accessibilityActions).toEqual([
      {name: 'Help', label: 'Help'},
      {name: 'Info', label: 'Info'},
    ])

    await rerenderAsync(<ToggleRow title='A' rightIcon={{name: 'information'}} />)
    expect(getByTestId('toggle-row').props.accessibilityActions).toBeUndefined()
  })

  it('runs the icon onPress from the action and does not toggle', async () => {
    const onToggle = jest.fn()
    const left = jest.fn()
    const right = jest.fn()
    const {getByTestId} = await render(
      <ToggleRow
        title='A'
        onToggle={onToggle}
        leftIcon={{name: 'information', accessibilityLabel: 'Help', onPress: left}}
        rightIcon={{name: 'information', accessibilityLabel: 'Info', onPress: right}}
      />
    )
    act(getByTestId('toggle-row'), 'Info')
    expect(right).toHaveBeenCalledTimes(1)
    expect(left).not.toHaveBeenCalled()
    act(getByTestId('toggle-row'), 'Help')
    expect(left).toHaveBeenCalledTimes(1)
    expect(onToggle).not.toHaveBeenCalled()
  })

  it('gives an unnamed icon no name, and does not offer it', async () => {
    resetWarnUnnamed()
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
    const {getByTestId} = await render(
      <ToggleRow
        title='A'
        leftIcon={{name: 'information', onPress: jest.fn()}}
        rightIcon={{name: 'information', onPress: jest.fn()}}
      />
    )

    expect(getByTestId('toggle-row').props.accessibilityActions).toBeUndefined()
    expect(getByTestId('input-field-left-icon').props.accessibilityLabel).toBeUndefined()
    expect(getByTestId('input-field-right-icon').props.accessibilityLabel).toBeUndefined()
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('[rott-ui] ToggleRow: a pressable icon has no accessibilityLabel')
    )
    warn.mockRestore()
  })

  it('exposes no actions with pressableRow={false}', async () => {
    const {getByTestId} = await render(
      <ToggleRow
        title='A'
        pressableRow={false}
        rightIcon={{name: 'information', accessibilityLabel: 'Info', onPress: jest.fn()}}
      />
    )
    expect(getByTestId('toggle-row').props.accessibilityActions).toBeUndefined()
  })
})

describe('ToggleRow trailingGap, title shapes and icon labels', () => {
  it('puts a 12pt gap before the trailing cluster by default and honours trailingGap', async () => {
    const {getByTestId, rerenderAsync} = await render(<ToggleRow title='A' />)
    const cluster = () => {
      let node: any = getByTestId('toggle-row-toggle').parent
      while (node && flat(node)?.marginLeft === undefined) node = node.parent

      return node
    }
    expect(flat(cluster()).marginLeft).toBe(display.normalize(12, 'width'))
    await rerenderAsync(<ToggleRow title='A' trailingGap={0} />)
    expect(cluster() === null || flat(cluster()).marginLeft === 0).toBe(true)
  })

  it('does not treat an array as LabelProps and renders numbers as text', async () => {
    const {getByText, rerenderAsync} = await render(<ToggleRow title={42 as any} />)
    expect(getByText('42')).toBeOnTheScreen()
    await rerenderAsync(
      <ToggleRow title={[<Text key='a'>A</Text>, <Text key='b'>B</Text>]} accessibilityLabel='x' />
    )
    expect(getByText('A')).toBeOnTheScreen()
    expect(getByText('B')).toBeOnTheScreen()
  })

  it('labels a pressable right icon as the right one', async () => {
    const {getByTestId} = await render(
      <ToggleRow
        title='A'
        rightIcon={{name: 'information', accessibilityLabel: 'Info', onPress: jest.fn()}}
      />
    )
    expect(getByTestId('input-field-right-icon').props.accessibilityLabel).toBe('Info')
  })

  it('uses grey-800 for the lock icon', async () => {
    const {toJSON} = await render(<ToggleRow title='A' locked />)
    const json = JSON.stringify(toJSON())
    expect(json).toContain(themeConfig.colors['grey-800'])
    expect(json).not.toContain(`"fill":"${themeConfig.colors['grey-200']}"`)
  })
})

describe('ToggleRow icon colour', () => {
  const grey = `"fill":"${themeConfig.colors['grey-800']}"`
  const white = `"fill":"${themeConfig.colors.white}"`

  it('defaults a row icon without variant or color to grey-800', async () => {
    const {toJSON, rerenderAsync} = await render(
      <ToggleRow title='A' leftIcon={{name: 'information'}} />
    )
    expect(JSON.stringify(toJSON())).toContain(grey)
    expect(JSON.stringify(toJSON())).not.toContain(white)

    await rerenderAsync(<ToggleRow title='A' rightIcon={{name: 'information'}} />)
    expect(JSON.stringify(toJSON())).toContain(grey)
    expect(JSON.stringify(toJSON())).not.toContain(white)
  })

  it('lets an explicit variant or color win', async () => {
    const {toJSON, rerenderAsync} = await render(
      <ToggleRow title='A' leftIcon={{name: 'information', variant: 'primary'}} />
    )
    expect(JSON.stringify(toJSON())).not.toContain(grey)
    expect(JSON.stringify(toJSON())).toContain(`"fill":"${themeConfig.colors.primary}"`)

    await rerenderAsync(<ToggleRow title='A' rightIcon={{name: 'information', color: '#123456'}} />)
    expect(JSON.stringify(toJSON())).toContain('"fill":"#123456"')
    expect(JSON.stringify(toJSON())).not.toContain(grey)
  })
})
