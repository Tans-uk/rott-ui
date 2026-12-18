import React, { useState } from 'react';

import { AlertDialog, Button, Icon, Item, Label } from '@tansuk/rott-ui';

import type { ComponentPage } from '../types';

interface AlertDialogState {
  presentation: 'dialog' | 'sheet';
}

/** The question the preview asks, in the call and in the code. */
const QUESTION = {
  title: 'Delete this card?',
  text: 'You can add it again later.',
  keep: 'Keep',
  remove: 'Delete',
} as const;

/** A sheet stacks its two answers full width; a dialog keeps them side by side. */
const stacked = (presentation: AlertDialogState['presentation']) =>
  presentation === 'sheet';

/** The call the preview's button makes; `codeOf` writes the same one out. */
const ask = (presentation: AlertDialogState['presentation']) =>
  AlertDialog.show({
    title: QUESTION.title,
    text: QUESTION.text,
    presentation,
    ...(stacked(presentation) ? { buttonLayout: 'vertical' as const } : null),
    dismissible: true,
    translate: false,
    buttons: {
      cancelButton: { text: QUESTION.keep, variant: 'primary' },
      confirmButton: {
        text: QUESTION.remove,
        variant: 'danger',
        closeOnPress: true,
      },
    },
  });

function codeOf({ presentation }: AlertDialogState): string {
  return [
    'const deleteCard = async () => {',
    '  const confirmed = await AlertDialog.show({',
    `    title: '${QUESTION.title}',`,
    `    text: '${QUESTION.text}',`,
    `    presentation: '${presentation}',`,
    ...(stacked(presentation) ? ["    buttonLayout: 'vertical',"] : []),
    '    dismissible: true,',
    '    translate: false,',
    '    buttons: {',
    `      cancelButton: {text: '${QUESTION.keep}', variant: 'primary'},`,
    '      confirmButton: {',
    `        text: '${QUESTION.remove}',`,
    "        variant: 'danger',",
    '        closeOnPress: true,',
    '      },',
    '    },',
    '  });',
    '  setAnswer(confirmed);',
    '};',
  ].join('\n');
}

/** The button that asks, and the answer that came back once the question closed. */
function AlertDialogPreview({ presentation }: AlertDialogState) {
  const [answer, setAnswer] = useState<boolean>();

  const deleteCard = async () => {
    const confirmed = await ask(presentation);
    setAnswer(confirmed);
  };

  return (
    <Item flex={0} width="100%" gap={12} alignItemsCenter>
      <Button
        variant="danger"
        size={{ width: 'full', height: 'md' }}
        onPress={deleteCard}
      >
        Delete card
      </Button>
      <Label
        testID="alert-dialog-answer"
        flex={0}
        variant="grey-900"
        fontSize={15}
        accessibilityLiveRegion="polite"
      >
        {answer === undefined
          ? 'No answer yet'
          : `The answer was ${String(answer)}`}
      </Label>
    </Item>
  );
}

const saved = () =>
  AlertDialog.show({
    title: 'Your changes are saved',
    icon: { name: 'check-circle', variant: 'success', width: 48, height: 48 },
    translate: false,
    buttons: [{ text: 'OK', variant: 'primary' }],
  });

export const alertDialogPage: ComponentPage<AlertDialogState> = {
  name: 'AlertDialog',
  category: 'Feedback',
  docs: 'alert-dialog',
  summary: 'Stops for a decision. Await it to get the answer.',
  keywords: ['confirm', 'question'],
  tile: {
    span: 1,
    tone: 'grey-900',
    // A dialog cannot open inside a tile; this is a small one drawn from library parts.
    render: () => (
      <Item
        flex={0}
        width={96}
        borderRadius={12}
        backgroundColor="white"
        paddingHorizontal={10}
        paddingVertical={10}
        gap={8}
        alignItemsCenter
      >
        <Icon name="warning-circle" variant="danger" width={20} height={20} />
        <Item
          flex={0}
          width={60}
          height={7}
          borderRadius={4}
          backgroundColor="grey-900"
        />
        <Item flex={0} row gap={6}>
          <Item
            flex={0}
            width={34}
            height={14}
            borderRadius={7}
            backgroundColor="primary"
          />
          <Item
            flex={0}
            width={34}
            height={14}
            borderRadius={7}
            backgroundColor="danger"
          />
        </Item>
      </Item>
    ),
  },
  initial: { presentation: 'dialog' },
  controls: [
    {
      label: 'presentation',
      key: 'presentation',
      values: ['dialog', 'sheet'],
    },
  ],
  preview: state => <AlertDialogPreview {...state} />,
  code: codeOf,
  setup: 'declare function setAnswer(confirmed: boolean): void;',
  examples: [
    {
      title: 'With an icon',
      render: () => (
        <Button
          variant="primary-outline"
          size={{ width: 'full', height: 'md' }}
          onPress={saved}
        >
          Save the changes
        </Button>
      ),
    },
    {
      title: 'In a real screen',
      render: () => (
        <Label flex={0} variant="grey-900" fontSize={15}>
          Freezing a card in Wallet asks first.
        </Label>
      ),
      open: { label: 'Open Cards', screen: 'Cards' },
    },
  ],
};
