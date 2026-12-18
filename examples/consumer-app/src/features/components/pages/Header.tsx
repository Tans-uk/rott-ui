import React, { useState } from 'react';

import { Header, Item, Label } from '@tansuk/rott-ui';

import type { ComponentPage } from '../types';

type RightIcon = 'settings' | 'search' | 'none';

interface HeaderState {
  back: boolean;
  subTitle: boolean;
  rightIcon: RightIcon;
}

const TITLE = 'Accounts';
const SUB_TITLE = 'Personal';

/** What a screen reader calls each icon; an icon has no words of its own. */
const ICON_LABEL = { settings: 'Settings', search: 'Search' } as const;

const codeOf = ({ back, subTitle, rightIcon }: HeaderState) =>
  [
    '<Header',
    `  title="${TITLE}"`,
    ...(subTitle ? [`  subTitle="${SUB_TITLE}"`] : []),
    ...(back
      ? ['  back', "  goBackFunction={() => setLastPressed('Back')}"]
      : []),
    ...(rightIcon === 'none'
      ? []
      : [
          '  rightIcon={{',
          `    name: '${rightIcon}',`,
          `    accessibilityLabel: '${ICON_LABEL[rightIcon]}',`,
          `    onPress: () => setLastPressed('${ICON_LABEL[rightIcon]}'),`,
          '  }}',
        ]),
    '  defaultBackgroundColor',
    '/>',
  ].join('\n');

/**
 * The header at the top of a small screen, with a line that says what was pressed last. The back
 * control would leave this page, so `goBackFunction` is given, in the code too.
 */
function HeaderPreview({ back, subTitle, rightIcon }: HeaderState) {
  const [lastPressed, setLastPressed] = useState('nothing yet');

  return (
    <Item width="100%" borderRadius={16} backgroundColor="white" overflowHidden>
      <Header
        title={TITLE}
        subTitle={subTitle ? SUB_TITLE : undefined}
        back={back || undefined}
        goBackFunction={back ? () => setLastPressed('Back') : undefined}
        rightIcon={
          rightIcon === 'none'
            ? undefined
            : {
                name: rightIcon,
                accessibilityLabel: ICON_LABEL[rightIcon],
                onPress: () => setLastPressed(ICON_LABEL[rightIcon]),
              }
        }
        defaultBackgroundColor
      />
      <Label
        flex={0}
        variant="grey-900"
        fontSize={15}
        paddingHorizontal={16}
        paddingVertical={16}
      >
        {`Last pressed: ${lastPressed}`}
      </Label>
    </Item>
  );
}

/** A white header on a white screen: the title and the icons turn dark by themselves. */
function OnALightScreen() {
  const [lastPressed, setLastPressed] = useState('nothing yet');

  return (
    <Item
      borderRadius={12}
      borderWidth={1}
      borderColor="grey-200"
      overflowHidden
    >
      <Header
        title="Shop"
        back
        goBackFunction={() => setLastPressed('Back')}
        rightIcon={{
          name: 'search',
          accessibilityLabel: 'Search',
          onPress: () => setLastPressed('Search'),
        }}
        backgroundColor="white"
      />
      <Label
        flex={0}
        variant="grey-900"
        fontSize={15}
        paddingHorizontal={16}
        paddingVertical={12}
      >
        {`Last pressed: ${lastPressed}`}
      </Label>
    </Item>
  );
}

export const headerPage: ComponentPage<HeaderState> = {
  name: 'Header',
  category: 'Layout',
  docs: 'header',
  summary: 'Top bar with a title or logo and one action on each side.',
  keywords: ['navigation bar', 'title bar', 'top bar'],
  tile: {
    span: 2,
    tone: 'primary-100',
    render: () => (
      <Header
        width={248}
        height={48}
        paddingHorizontal={12}
        borderRadius={10}
        title="Title"
        back
        rightIcon={{ name: 'settings' }}
        defaultBackgroundColor
      />
    ),
  },
  initial: { back: true, subTitle: false, rightIcon: 'settings' },
  controls: [
    {
      label: 'back',
      key: 'back',
      values: [true, false],
      name: on => (on ? 'on' : 'off'),
    },
    {
      label: 'subTitle',
      key: 'subTitle',
      values: [true, false],
      name: on => (on ? 'on' : 'off'),
    },
    {
      label: 'rightIcon',
      key: 'rightIcon',
      values: ['settings', 'search', 'none'],
    },
  ],
  preview: state => <HeaderPreview {...state} />,
  code: codeOf,
  setup: 'declare function setLastPressed(pressed: string): void;',
  examples: [{ title: 'On a light screen', render: () => <OnALightScreen /> }],
};
