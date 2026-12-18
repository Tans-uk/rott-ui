import React, { useState } from 'react';

import { Item, Label, Toggle } from '@tansuk/rott-ui';

import type { ComponentPage } from '../types';

interface ToggleState {
  size: 'sm' | 'md';
  disabled: boolean;
}

/** The track is 32 points tall; this makes the target 44. */
const SLOP = { top: 6, bottom: 6 };

/** The switch the code describes, prop for prop. It keeps whether it is on, as a screen would. */
function TogglePreview({ size, disabled }: ToggleState) {
  const [on, setOn] = useState(true);

  return (
    <Toggle
      size={size}
      isOn={on}
      disabled={disabled}
      onToggleChange={setOn}
      accessibilityLabel="Notifications"
      hitSlop={SLOP}
    />
  );
}

/** Two switches that work, one on and one off, and the same two disabled. */
function OnOffDisabled() {
  const [first, setFirst] = useState(true);
  const [second, setSecond] = useState(false);

  return (
    <Item flex={0} row justifyContentSpaceBetween alignItemsCenter>
      <Toggle
        size="sm"
        isOn={first}
        onToggleChange={setFirst}
        accessibilityLabel="First switch"
        hitSlop={SLOP}
      />
      <Toggle
        size="sm"
        isOn={second}
        onToggleChange={setSecond}
        accessibilityLabel="Second switch"
        hitSlop={SLOP}
      />
      <Toggle size="sm" isOn disabled accessibilityLabel="Disabled, on" />
      <Toggle
        size="sm"
        isOn={false}
        disabled
        accessibilityLabel="Disabled, off"
      />
    </Item>
  );
}

/** A title beside the switch; the switch is named by it for screen readers. */
function WithATitle() {
  const [on, setOn] = useState(true);

  return (
    <Item flex={0} gap={12}>
      <Item flex={0} row alignItemsCenter justifyContentSpaceBetween gap={12}>
        <Label flex={1} variant="grey-900" fontSize={16} fontFamily="semiBold">
          Payment alerts
        </Label>
        <Toggle
          size="sm"
          isOn={on}
          onToggleChange={setOn}
          accessibilityLabel="Payment alerts"
          hitSlop={SLOP}
        />
      </Item>
      <Label flex={0} variant="grey-900" fontSize={15}>
        For a settings list, use ToggleRow. The whole row becomes the switch.
      </Label>
    </Item>
  );
}

export const togglePage: ComponentPage<ToggleState> = {
  name: 'Toggle',
  category: 'Input',
  docs: 'toggle',
  summary: 'A switch for a setting that applies at once.',
  keywords: ['switch'],
  tile: {
    span: 1,
    tone: 'secondary',
    render: () => (
      <Item flex={0} row gap={12}>
        <Toggle size="sm" isOn />
        <Toggle size="sm" isOn={false} />
      </Item>
    ),
  },
  initial: { size: 'md', disabled: false },
  controls: [
    { label: 'size', key: 'size', values: ['sm', 'md'] },
    {
      label: 'disabled',
      key: 'disabled',
      values: [false, true],
      name: on => (on ? 'on' : 'off'),
    },
  ],
  preview: state => <TogglePreview {...state} />,
  code: ({ size, disabled }) =>
    [
      '<Toggle',
      `  size="${size}"`,
      '  isOn={on}',
      ...(disabled ? ['  disabled'] : []),
      '  onToggleChange={setOn}',
      '  accessibilityLabel="Notifications"',
      `  hitSlop={{top: ${SLOP.top}, bottom: ${SLOP.bottom}}}`,
      '/>',
    ].join('\n'),
  setup: [
    'declare const on: boolean;',
    'declare function setOn(on: boolean): void;',
  ].join('\n'),
  examples: [
    { title: 'On, off and disabled', render: () => <OnOffDisabled /> },
    {
      title: 'With a title',
      render: () => <WithATitle />,
      open: {
        label: 'Open ToggleRow',
        screen: 'Component',
        params: { page: 'ToggleRow' },
      },
    },
  ],
};
