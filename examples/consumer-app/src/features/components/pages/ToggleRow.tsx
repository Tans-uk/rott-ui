import React, { useState } from 'react';

import { Item, ToggleRow } from '@tansuk/rott-ui';

import type { ComponentPage } from '../types';

interface ToggleRowState {
  description: boolean;
  leftIcon: boolean;
  locked: boolean;
}

const TITLE = 'Security alerts';
const DESCRIPTION = 'Sign-ins from a new device';
const ICON = 'notification';
const LOCKED_LABEL = 'Required';

/** The row the code describes, prop for prop, on a white card. It keeps whether it is on. */
function ToggleRowPreview({ description, leftIcon, locked }: ToggleRowState) {
  const [alerts, setAlerts] = useState(true);

  return (
    <Item flex={0} width="100%" borderRadius={12} backgroundColor="white">
      <ToggleRow
        title={TITLE}
        description={description ? DESCRIPTION : undefined}
        leftIcon={leftIcon ? { name: ICON } : undefined}
        checked={alerts}
        onToggle={setAlerts}
        locked={locked}
        lockedLabel={locked ? LOCKED_LABEL : undefined}
      />
    </Item>
  );
}

/** Three settings: one the person cannot turn off, two they can. */
function SettingsList() {
  const [delivery, setDelivery] = useState(true);
  const [offers, setOffers] = useState(false);

  return (
    <Item flex={0}>
      <ToggleRow
        title="Order updates"
        checked
        locked
        lockedLabel="Required"
        paddingHorizontal={0}
        bottomSeparator
      />
      <ToggleRow
        title="Delivery texts"
        description="When the courier is close"
        checked={delivery}
        onToggle={setDelivery}
        paddingHorizontal={0}
        bottomSeparator
      />
      <ToggleRow
        title="Offers"
        checked={offers}
        onToggle={setOffers}
        paddingHorizontal={0}
      />
    </Item>
  );
}

export const toggleRowPage: ComponentPage<ToggleRowState> = {
  name: 'ToggleRow',
  category: 'Input',
  docs: 'toggle-row',
  summary:
    'A settings row where the title, description and switch act as one control.',
  keywords: ['switch', 'settings'],
  tile: {
    span: 1,
    tone: 'grey-100',
    render: () => (
      <Item flex={0} width={150} borderRadius={12} backgroundColor="white">
        <ToggleRow title="Alerts" checked paddingHorizontal={12} />
      </Item>
    ),
  },
  initial: { description: true, leftIcon: true, locked: false },
  controls: [
    {
      label: 'description',
      key: 'description',
      values: [true, false],
      name: on => (on ? 'on' : 'off'),
    },
    {
      label: 'leftIcon',
      key: 'leftIcon',
      values: [true, false],
      name: on => (on ? 'on' : 'off'),
    },
    {
      label: 'locked',
      key: 'locked',
      values: [false, true],
      name: on => (on ? 'on' : 'off'),
    },
  ],
  preview: state => <ToggleRowPreview {...state} />,
  code: ({ description, leftIcon, locked }) =>
    [
      '<ToggleRow',
      `  title="${TITLE}"`,
      ...(description ? [`  description="${DESCRIPTION}"`] : []),
      ...(leftIcon ? [`  leftIcon={{name: '${ICON}'}}`] : []),
      '  checked={alerts}',
      '  onToggle={setAlerts}',
      ...(locked ? ['  locked', `  lockedLabel="${LOCKED_LABEL}"`] : []),
      '/>',
    ].join('\n'),
  setup: [
    'declare const alerts: boolean;',
    'declare function setAlerts(on: boolean): void;',
  ].join('\n'),
  examples: [{ title: 'Settings list', render: () => <SettingsList /> }],
};
