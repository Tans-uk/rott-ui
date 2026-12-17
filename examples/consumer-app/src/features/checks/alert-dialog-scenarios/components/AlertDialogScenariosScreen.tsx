import React, { useRef, useState } from 'react';

import {
  ActionMenu,
  AlertDialog,
  Button,
  Container,
  Content,
  Item,
  Label,
  Modal,
} from '@tansuk/rott-ui';

/**
 * Device check for what AlertDialog.show() resolves to when a modal is closed in the same tick,
 * and for how Modal hides in one tick stack up. Each button runs one scenario and states the
 * expected result below it; the log at the top shows what each Promise resolved to.
 */

const now = () => new Date().toISOString().slice(17, 23);

export default function AlertDialogScenariosScreen() {
  const [log, setLog] = useState<{ id: number; text: string }[]>([]);
  // Numbers the lines, so each keeps its row as newer ones arrive above it.
  const lines = useRef(0);
  const add = (line: string) => {
    // eslint-disable-next-line no-console
    console.log(`[scenario] ${line}`);
    const id = lines.current++;
    setLog(prev => [{ id, text: `${now()} ${line}` }, ...prev].slice(0, 12));
  };
  const watch = (label: string, promise: Promise<unknown>) => {
    add(`${label}: pending`);
    promise.then(value => add(`${label}: resolved ${String(value)}`));
  };

  const buttons = () => ({
    cancelButton: { text: 'COMMON.CANCEL' as const },
    confirmButton: { text: 'COMMON.OK' as const, closeOnPress: true },
  });

  const scenarios: {
    key: string;
    title: string;
    expect: string;
    run: () => void;
  }[] = [
    {
      key: 'A1',
      title: 'A1 show + AlertDialog.hide()',
      expect: 'No dialog. A1 resolves false.',
      run: () => {
        watch('A1', AlertDialog.show({ title: 'A1', buttons: buttons() }));
        AlertDialog.hide();
      },
    },
    {
      key: 'A2',
      title: 'A2 show + Modal.hideModal()',
      expect: 'No dialog. A2 resolves false.',
      run: () => {
        watch('A2', AlertDialog.show({ title: 'A2', buttons: buttons() }));
        Modal.hideModal();
      },
    },
    {
      key: 'A3',
      title: 'A3 show + hideAllModal(() => false)',
      expect: 'No dialog. A3 resolves false.',
      run: () => {
        watch('A3', AlertDialog.show({ title: 'A3', buttons: buttons() }));
        Modal.hideAllModal(() => false);
      },
    },
    {
      key: 'A6',
      title: 'A6 dialog A, then (1 s later) show B + hide()',
      expect: 'A stays open. B resolves false. Close A with a button.',
      run: () => {
        watch(
          'A6-A',
          AlertDialog.show({ title: 'A6 — dialog A', buttons: buttons() }),
        );
        setTimeout(() => {
          watch(
            'A6-B',
            AlertDialog.show({ title: 'A6 — dialog B', buttons: buttons() }),
          );
          AlertDialog.hide();
        }, 1000);
      },
    },
    {
      key: 'B1',
      title: 'B1 Cancel onPress opens a second dialog',
      expect: 'Press Cancel: first resolves false, second dialog appears.',
      run: () => {
        watch(
          'B1-first',
          AlertDialog.show({
            title: 'B1 — press Cancel',
            buttons: {
              cancelButton: {
                text: 'COMMON.CANCEL',
                onPress: () =>
                  watch(
                    'B1-second',
                    AlertDialog.show({
                      title: 'B1 — second dialog',
                      buttons: buttons(),
                    }),
                  ),
              },
            },
          }),
        );
      },
    },
    {
      key: 'B2',
      title: 'B2 await first, then show second',
      expect: 'Press Cancel: second dialog appears.',
      run: () => {
        const first = AlertDialog.show({
          title: 'B2 — press Cancel',
          buttons: { cancelButton: { text: 'COMMON.CANCEL' } },
        });
        watch('B2-first', first);
        first.then(() =>
          watch(
            'B2-second',
            AlertDialog.show({
              title: 'B2 — second dialog',
              buttons: buttons(),
            }),
          ),
        );
      },
    },
    {
      key: 'B3',
      title: 'B3 modal 900: show dialog + hideModal(900)',
      expect: 'In the modal press the button: modal closes, dialog appears.',
      run: () => {
        Modal.showModal({
          id: 900,
          visible: true,
          height: 40,
          backgroundColor: 'grey-900',
          children: (
            <Item paddingHorizontal={24} paddingVertical={24} gap={12}>
              <Label variant="white">Modal 900</Label>
              <Button
                variant="primary"
                flex={0}
                onPress={() => {
                  watch(
                    'B3',
                    AlertDialog.show({
                      title: 'B3 — dialog',
                      buttons: buttons(),
                    }),
                  );
                  Modal.hideModal(900);
                }}
              >
                Show dialog + hideModal(900)
              </Button>
            </Item>
          ),
        });
      },
    },
    {
      key: 'C1',
      title: 'C1 ActionMenu: show dialog, then hideActionMenu()',
      expect: 'Documented: menu stays open, dialog closes at once (C1 false).',
      run: () => {
        ActionMenu.showActionMenu({
          title: 'C1',
          data: [
            {
              name: 'delete',
              title: 'Delete (show, then hide menu)',
              action: () => {
                watch(
                  'C1',
                  AlertDialog.show({ title: 'C1 — sure?', buttons: buttons() }),
                );
                ActionMenu.hideActionMenu();
              },
            },
          ],
        });
      },
    },
    {
      key: 'C2',
      title: 'C2 ActionMenu: hideActionMenu(), then show dialog',
      expect: 'Menu closes, dialog appears.',
      run: () => {
        ActionMenu.showActionMenu({
          title: 'C2',
          data: [
            {
              name: 'delete',
              title: 'Delete (hide menu, then show)',
              action: () => {
                ActionMenu.hideActionMenu();
                watch(
                  'C2',
                  AlertDialog.show({ title: 'C2 — sure?', buttons: buttons() }),
                );
              },
            },
          ],
        });
      },
    },
    {
      key: 'D2',
      title: 'D2 two modals, hideModal() twice in one tick',
      expect: 'In the top modal press the button: both modals close.',
      run: () => {
        Modal.showModal({
          id: 901,
          visible: true,
          height: 60,
          backgroundColor: 'grey-900',
          children: (
            <Item paddingHorizontal={24} paddingVertical={24}>
              <Label variant="white">Modal 901 (bottom)</Label>
            </Item>
          ),
        });
        Modal.showModal({
          id: 902,
          visible: true,
          height: 35,
          backgroundColor: 'grey-800',
          children: (
            <Item paddingHorizontal={24} paddingVertical={24} gap={12}>
              <Label variant="white">Modal 902 (top)</Label>
              <Button
                variant="primary"
                flex={0}
                onPress={() => {
                  add('D2: hideModal() x2');
                  Modal.hideModal();
                  Modal.hideModal();
                }}
              >
                hideModal() twice
              </Button>
            </Item>
          ),
        });
      },
    },
    {
      key: 'E1',
      title: "E1 sheet with sheetAnimation 'slide-fade', dismissible",
      expect:
        'The sheet slides up while the scrim fades in (about 250 ms, no first-frame flash). Cancel, OK, a backdrop tap and Android back play the exit (sheet slides down, scrim fades out) Cancel and OK resolve E1 at the press (false / true); a backdrop tap and back resolve false only after the exit ends. Swiping the sheet down slides the card out first, then the scrim fades.',
      run: () => {
        watch(
          'E1',
          AlertDialog.show({
            title: 'E1 — slide and fade',
            text: 'Close it any way you like and watch the log.',
            presentation: 'sheet',
            sheetAnimation: 'slide-fade',
            dismissible: true,
            buttonLayout: 'vertical',
            buttons: buttons(),
          }),
        );
      },
    },
    {
      key: 'T1',
      title: 'T1 translate: false',
      expect:
        'Buttons read "Keep it" and "Delete" exactly as given (no translation lookup). T1 resolves true on Delete, false on Keep it.',
      run: () => {
        watch(
          'T1',
          AlertDialog.show({
            title: 'T1',
            text: 'Button texts are not translation keys.',
            translate: false,
            buttons: {
              cancelButton: { text: 'Keep it' },
              confirmButton: { text: 'Delete', variant: 'danger', closeOnPress: true },
            },
          }),
        );
      },
    },
    {
      key: 'D1',
      title: 'D1 onDismiss',
      expect:
        'Close it with a backdrop tap, Android back, or wait for autoClose (6 s): the log shows "D1 onDismiss" once, then "D1: resolved false". Pressing OK or Cancel logs no onDismiss.',
      run: () => {
        watch(
          'D1',
          AlertDialog.show({
            title: 'D1',
            text: 'Tap outside, press back, or wait.',
            dismissible: true,
            autoClose: 6000,
            onDismiss: () => add('D1 onDismiss'),
            buttons: buttons(),
          }),
        );
      },
    },
  ];

  return (
    <Container>
      <Content flex={1} scrollEnabled paddingHorizontal={16}>
        <Item
          marginTop={16}
          marginBottom={8}
          paddingHorizontal={12}
          paddingVertical={12}
          backgroundColor="grey-900"
        >
          <Label variant="white" fontSize="sm">
            Log (newest first)
          </Label>
          {log.length === 0 ? (
            <Label variant="grey-200" fontSize="xs">
              —
            </Label>
          ) : (
            log.map((line, index) => (
              <Label
                key={line.id}
                variant="white"
                fontSize="xs"
                testID={`log-${index}`}
              >
                {line.text}
              </Label>
            ))
          )}
        </Item>
        <Button variant="transparent" color="white" onPress={() => setLog([])}>
          Clear log
        </Button>

        {scenarios.map(scenario => (
          <Item key={scenario.key} marginTop={12}>
            <Button
              variant="primary"
              testID={`run-${scenario.key}`}
              onPress={scenario.run}
            >
              {scenario.title}
            </Button>
            <Label variant="grey-200" fontSize="xs">
              {scenario.expect}
            </Label>
          </Item>
        ))}
        <Item height={60} />
      </Content>
    </Container>
  );
}
