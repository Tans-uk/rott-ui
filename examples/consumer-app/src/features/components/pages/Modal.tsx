import React from 'react';

import { Button, Item, Label, Modal } from '@tansuk/rott-ui';

import type { ComponentPage } from '../types';

interface ModalState {
  height: 'auto' | 50 | 90;
  sheetRadius: 0 | 12 | 24;
  showHandle: boolean;
}

/** The ids of the sheets this page opens. */
const ALERTS_SHEET = 7101;
const FILTERS_SHEET = 7102;

const hide = (id: number) => () => Modal.hideModal(id);

/** The sheet the preview opens: a question and two answers, each of which closes it from code. */
function AlertsSheet() {
  return (
    <Item flex={0} paddingHorizontal={24} paddingVertical={24} gap={12}>
      <Label
        flex={0}
        variant="grey-900"
        fontFamily="display"
        fontSize={24}
        accessibilityRole="header"
      >
        Turn on alerts?
      </Label>
      <Label flex={0} variant="neutral-alpha-900" fontSize={15}>
        We will only message you about payments and sign-ins.
      </Label>
      <Item flex={0} gap={8} marginTop={8}>
        <Button
          variant="primary"
          size={{ height: 'md' }}
          onPress={hide(ALERTS_SHEET)}
        >
          Turn on
        </Button>
        <Button
          variant="white"
          size={{ height: 'md' }}
          onPress={hide(ALERTS_SHEET)}
        >
          Not now
        </Button>
      </Item>
    </Item>
  );
}

const open = ({ height, sheetRadius, showHandle }: ModalState) =>
  Modal.showModal({
    id: ALERTS_SHEET,
    visible: true,
    height,
    sheetRadius,
    showHandle,
    slideToClose: true,
    backgroundColor: 'white',
    onClose: hide(ALERTS_SHEET),
    children: <AlertsSheet />,
  });

const openFilters = () =>
  Modal.showModal({
    id: FILTERS_SHEET,
    visible: true,
    height: 'auto',
    backgroundColor: 'white',
    header: { title: 'Filters' },
    closeButton: true,
    onClose: hide(FILTERS_SHEET),
    children: (
      <Item flex={0} paddingHorizontal={24} paddingVertical={24}>
        <Label flex={0} variant="grey-900" fontSize={15}>
          Price, size and colour go here.
        </Label>
      </Item>
    ),
  });

export const modalPage: ComponentPage<ModalState> = {
  name: 'Modal',
  category: 'Feedback',
  docs: 'modal',
  summary:
    'A sheet or a full screen on top. Opens from anywhere with Modal.showModal.',
  keywords: ['sheet', 'popup', 'dialog'],
  tile: {
    span: 1,
    tone: 'secondary',
    // A sheet cannot open inside a tile; this is a small one drawn from library parts.
    render: () => (
      <Item
        flex={0}
        width={76}
        height={88}
        borderRadius={10}
        backgroundColor="grey-900"
        overflowHidden
        justifyContentFlexEnd
      >
        <Item
          flex={0}
          height={52}
          backgroundColor="white"
          borderTopStartRadius={12}
          borderTopEndRadius={12}
          alignItemsCenter
          paddingTop={6}
          gap={6}
        >
          <Item
            flex={0}
            width={20}
            height={4}
            borderRadius={2}
            backgroundColor="grey-200"
          />
          <Item
            flex={0}
            width={44}
            height={7}
            borderRadius={4}
            backgroundColor="grey-900"
          />
          <Item
            flex={0}
            width={44}
            height={12}
            borderRadius={6}
            backgroundColor="primary"
          />
        </Item>
      </Item>
    ),
  },
  initial: { height: 'auto', sheetRadius: 24, showHandle: true },
  controls: [
    { label: 'height', key: 'height', values: ['auto', 50, 90] },
    { label: 'sheetRadius', key: 'sheetRadius', values: [0, 12, 24] },
    {
      label: 'showHandle',
      key: 'showHandle',
      values: [true, false],
      name: on => (on ? 'on' : 'off'),
    },
  ],
  preview: state => (
    <Button
      variant="primary"
      size={{ width: 'full', height: 'md' }}
      onPress={() => open(state)}
    >
      Open the sheet
    </Button>
  ),
  code: ({ height, sheetRadius, showHandle }) =>
    [
      'Modal.showModal({',
      `  id: ${ALERTS_SHEET},`,
      '  visible: true,',
      `  height: ${height === 'auto' ? "'auto'" : height},`,
      `  sheetRadius: ${sheetRadius},`,
      `  showHandle: ${showHandle},`,
      '  slideToClose: true,',
      "  backgroundColor: 'white',",
      `  onClose: () => Modal.hideModal(${ALERTS_SHEET}),`,
      '  children: <AlertsSheet />,',
      '});',
    ].join('\n'),
  setup: 'declare function AlertsSheet(): React.JSX.Element;',
  examples: [
    {
      title: 'With a header',
      render: () => (
        <Button
          variant="primary-outline"
          size={{ width: 'full', height: 'md' }}
          onPress={openFilters}
        >
          Open the filters
        </Button>
      ),
    },
    {
      title: 'Close it from code',
      render: () => (
        <Item flex={0} gap={12}>
          <Label flex={0} variant="grey-900" fontSize={15}>
            {`Each answer in the sheet calls Modal.hideModal(${ALERTS_SHEET}), the id it was opened with.`}
          </Label>
          <Button
            variant="primary-outline"
            size={{ width: 'full', height: 'md' }}
            onPress={() => open(modalPage.initial)}
          >
            Ask about alerts
          </Button>
        </Item>
      ),
    },
  ],
};
