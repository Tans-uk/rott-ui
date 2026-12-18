import React, { useState } from 'react';

import { Button, Footer, Item, Label } from '@tansuk/rott-ui';

import type { ComponentPage } from '../types';

interface FooterState {
  buttons: 'one' | 'two';
  gap: 8 | 16 | 24;
}

const codeOf = ({ buttons, gap }: FooterState) =>
  [
    `<Footer gap={${gap}} useBottomInset={false}>`,
    "  <Button size=\"full\" onPress={() => setLastPressed('Continue')}>",
    '    Continue',
    '  </Button>',
    ...(buttons === 'two'
      ? [
          '  <Button',
          '    variant="transparent"',
          '    size="full"',
          "    onPress={() => setLastPressed('Save for later')}",
          '  >',
          '    Save for later',
          '  </Button>',
        ]
      : []),
    '</Footer>',
  ].join('\n');

/**
 * The bottom of a small screen. Footer leaves room for the home indicator by itself; inside a page
 * that room is not needed, so `useBottomInset` is off, in the code too.
 */
function FooterPreview({ buttons, gap }: FooterState) {
  const [lastPressed, setLastPressed] = useState('nothing yet');

  return (
    <Item width="100%" borderRadius={16} backgroundColor="white" overflowHidden>
      <Label
        flex={0}
        variant="grey-900"
        fontSize={15}
        paddingHorizontal={24}
        paddingTop={16}
      >
        {`Last pressed: ${lastPressed}`}
      </Label>
      <Footer gap={gap} useBottomInset={false}>
        <Button size="full" onPress={() => setLastPressed('Continue')}>
          Continue
        </Button>
        {buttons === 'two' && (
          <Button
            variant="transparent"
            size="full"
            onPress={() => setLastPressed('Save for later')}
          >
            Save for later
          </Button>
        )}
      </Footer>
    </Item>
  );
}

export const footerPage: ComponentPage<FooterState> = {
  name: 'Footer',
  category: 'Layout',
  docs: 'footer',
  summary: 'Keeps the main action at the bottom, clear of the home indicator.',
  keywords: ['actions', 'bottom bar', 'safe area'],
  tile: {
    span: 1,
    tone: 'grey-100',
    render: () => (
      <Item
        width={112}
        height={72}
        borderWidth={1}
        borderColor="grey-200"
        borderRadius={8}
        justifyContentFlexEnd
        overflowHidden
      >
        <Footer
          minHeight={0}
          paddingTop={6}
          paddingBottom={6}
          paddingHorizontal={6}
          useBottomInset={false}
        >
          <Item height={22} borderRadius={4} backgroundColor="primary" />
        </Footer>
      </Item>
    ),
  },
  initial: { buttons: 'two', gap: 16 },
  controls: [
    { label: 'buttons', key: 'buttons', values: ['one', 'two'] },
    { label: 'gap', key: 'gap', values: [8, 16, 24] },
  ],
  preview: state => <FooterPreview {...state} />,
  code: codeOf,
  setup: 'declare function setLastPressed(pressed: string): void;',
  examples: [
    {
      title: 'With a total',
      render: () => (
        <Footer minHeight={0} gap={12} useBottomInset={false}>
          <Item row alignItemsCenter justifyContentSpaceBetween>
            <Label flex={0} variant="grey-900" fontSize={14}>
              Total
            </Label>
            <Label flex={0} variant="grey-900" fontSize={18} fontFamily="bold">
              $56.00
            </Label>
          </Item>
          <Button size="full">Place order</Button>
        </Footer>
      ),
    },
  ],
};
