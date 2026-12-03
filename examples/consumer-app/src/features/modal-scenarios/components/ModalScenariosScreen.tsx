import React, { useState } from 'react';

import { Button, Container, Content, Input, Item, Label, Modal, type ModalProps } from '@tansuk/rott-ui';

/**
 * Device check for the Modal sheet options: sheetRadius, showHandle, handleVariant and
 * sheetAnimation ('slide-fade'), updateModal close settings, onDismissed and height 'auto'. Each case
 * states the expected result under its heading. Tap a button to open the sheet; the sheets close
 * with their own button or a backdrop tap.
 */

const Case = ({ title, expected }: { title: string; expected: string }) => (
  <Item marginTop={24} marginBottom={8}>
    <Label variant="white" fontSize="md" fontFamily="Markpro-Medium">
      {title}
    </Label>
    <Label variant="grey-200" fontSize="xs">
      {`Expected: ${expected}`}
    </Label>
  </Item>
);

const Card = ({ children }: { children: React.ReactNode }) => (
  <Item borderRadius={12} backgroundColor="white" overflowHidden paddingHorizontal={16} paddingVertical={16}>
    {children}
  </Item>
);

const SheetBody = ({ id, text }: { id: number; text: string }) => (
  <Item paddingHorizontal={24} paddingVertical={24}>
    <Label variant="grey-900" fontSize="md" marginBottom={16}>
      {text}
    </Label>
    <Button variant="primary" size="full" onPress={() => Modal.hideModal(id)}>
      Close
    </Button>
  </Item>
);

const open = (id: number, text: string, props: Partial<ModalProps>) =>
  Modal.showModal({
    id,
    height: 40,
    backgroundColor: 'white',
    visible: true,
    onClose: () => Modal.hideModal(id),
    children: <SheetBody id={id} text={text} />,
    ...props,
  });

const SUBMIT_ID = 9107;

export default function ModalScenariosScreen() {
  const [log, setLog] = useState<string[]>([]);
  const add = (line: string) =>
    setLog(prev => [`${new Date().toISOString().slice(17, 23)} ${line}`, ...prev].slice(0, 8));

  // The sheet content is captured when it opens, so the flag lives outside React state.
  let submitting = false;
  const toggleSubmitting = () => {
    submitting = !submitting;
    Modal.updateModal(
      {
        slideToClose: !submitting,
        disableOutsideClick: submitting,
        onClose: submitting ? undefined : () => Modal.hideModal(SUBMIT_ID),
      },
      SUBMIT_ID,
    );
    add(`submitting = ${submitting}`);
  };

  return (
    <Container>
      <Content flex={1} scrollEnabled paddingHorizontal={16}>
        <Item marginTop={16} paddingHorizontal={12} paddingVertical={12} backgroundColor="grey-900">
          <Label variant="white" fontSize="sm">
            Log (newest first)
          </Label>
          {log.length === 0 ? (
            <Label variant="grey-200" fontSize="xs">
              -
            </Label>
          ) : (
            log.map((line, index) => (
              // eslint-disable-next-line react/no-array-index-key
              <Label key={index} variant="white" fontSize="xs" testID={`modal-log-${index}`}>
                {line}
              </Label>
            ))
          )}
        </Item>
        <Case
          title="1. Default sheet"
          expected="24pt top corners. No handle at all, because slideToClose is off."
        />
        <Card>
          <Button
            testID="modal-case-1"
            variant="primary"
            size="full"
            onPress={() => open(9101, 'Default sheet.', {})}
          >
            Open
          </Button>
        </Card>

        <Case
          title="2. sheetRadius 16, pill, showHandle (no drag)"
          expected="16pt top corners and a thin 40x4 pill near the top. Dragging the pill does not close the sheet; tapping the backdrop or Close does."
        />
        <Card>
          <Button
            testID="modal-case-2"
            variant="primary"
            size="full"
            onPress={() =>
              open(9102, 'Decorative pill handle.', {
                sheetRadius: 16,
                handleVariant: 'pill',
                showHandle: true,
              })
            }
          >
            Open
          </Button>
        </Card>

        <Case
          title="3. Pill with slideToClose"
          expected="Same pill, now draggable: dragging the sheet down from the pill area closes it. The touch target around the pill is generous (44pt)."
        />
        <Card>
          <Button
            testID="modal-case-3"
            variant="primary"
            size="full"
            onPress={() =>
              open(9103, 'Drag the pill down to close.', {
                handleVariant: 'pill',
                slideToClose: true,
                header: { title: 'Pill with drag' },
              })
            }
          >
            Open
          </Button>
        </Card>

        <Case
          title="4. slideToClose with showHandle={false}"
          expected="No handle is drawn, but dragging down from the invisible band at the top of the header (40pt for the strip, 24pt for the pill) still closes the sheet."
        />
        <Card>
          <Button
            testID="modal-case-4"
            variant="primary"
            size="full"
            onPress={() =>
              open(9104, 'Invisible drag area at the top.', {
                slideToClose: true,
                showHandle: false,
                header: { title: 'Hidden handle' },
              })
            }
          >
            Open
          </Button>
        </Card>
        <Case
          title="5. sheetAnimation 'slide-fade' with slideToClose"
          expected="Opening: the sheet slides up while the dark scrim fades in, together, about 250 ms, with no flash on the first frame. Dragging the sheet down fades the scrim along with it; releasing past the threshold closes it, releasing short springs back and the scrim returns. Backdrop tap and Android back slide the sheet down while the scrim fades out. onClose runs when the close starts."
        />
        <Card>
          <Button
            testID="modal-case-5"
            variant="primary"
            size="full"
            onPress={() =>
              open(9105, 'Drag down: the scrim fades with the sheet.', {
                sheetAnimation: 'slide-fade',
                slideToClose: true,
                handleVariant: 'pill',
                header: { title: 'Slide and fade' },
              })
            }
          >
            Open
          </Button>
        </Card>

        <Case
          title="6. sheetAnimation 'slide-fade', closed by a button (Modal.hideModal)"
          expected="Same entrance as case 5. Pressing Close inside the sheet (Modal.hideModal(id)) plays the exit: the sheet slides down while the scrim fades out, then the screen is touchable again. Without sheetAnimation the same call removes the sheet at once."
        />
        <Card>
          <Button
            testID="modal-case-6"
            variant="primary"
            size="full"
            onPress={() =>
              open(9106, 'Press Close: the exit still animates.', {
                sheetAnimation: 'slide-fade',
              })
            }
          >
            Open
          </Button>
        </Card>

        <Case
          title="7. updateModal toggles dismissibility (submitting)"
          expected="Starts dismissible: backdrop tap, Android back and a drag on the handle close the sheet. Press 'Toggle submitting': the log shows submitting = true and the backdrop tap, back and drag no longer close it (onClose is cleared). Press it again: dismissing works as before. No new children are passed on the update."
        />
        <Card>
          <Button
            testID="modal-case-7"
            variant="primary"
            size="full"
            onPress={() =>
              open(SUBMIT_ID, 'Toggle submitting to lock or unlock dismissing.', {
                slideToClose: true,
                handleVariant: 'pill',
                header: { title: 'Submitting' },
                children: (
                  <Item paddingHorizontal={24} paddingVertical={24}>
                    <Button testID="modal-case-7-toggle" variant="secondary-outline" size="full" onPress={toggleSubmitting}>
                      Toggle submitting
                    </Button>
                    <Item marginTop={12} />
                    <Button variant="primary" size="full" onPress={() => Modal.hideModal(SUBMIT_ID)}>
                      Close
                    </Button>
                  </Item>
                ),
              })
            }
          >
            Open
          </Button>
        </Card>

        <Case
          title="8. onDismissed"
          expected="Close the sheet by Close, a backdrop tap, Android back or a drag. The log gets exactly one 'dismissed' line per close, after the sheet has left the stack (after the exit animation). Opening it again while it is still closing logs nothing for the replaced sheet."
        />
        <Card>
          <Button
            testID="modal-case-8"
            variant="primary"
            size="full"
            onPress={() =>
              open(9108, 'Close it any way you like.', {
                sheetAnimation: 'slide-fade',
                slideToClose: true,
                handleVariant: 'pill',
                header: { title: 'onDismissed' },
                onDismissed: () => add('onDismissed (9108)'),
              })
            }
          >
            Open
          </Button>
        </Card>

        <Case
          title="9. height 'auto' with an input and sticksToKeyboard"
          expected="The sheet is only as tall as its content, not the 40% of the other cases. Focusing the input lifts the sheet above the keyboard and it stays below the top safe area; closing the keyboard puts it back. Needs a device check on iOS and Android."
        />
        <Card>
          <Button
            testID="modal-case-9"
            variant="primary"
            size="full"
            onPress={() =>
              open(9109, '', {
                height: 'auto',
                sticksToKeyboard: true,
                sheetAnimation: 'slide-fade',
                handleVariant: 'pill',
                slideToClose: true,
                header: { title: 'Add a note' },
                children: (
                  <Item paddingHorizontal={24} paddingVertical={24}>
                    <Input name="note" type="default" placeholder="Note" />
                    <Item marginTop={16} />
                    <Button variant="primary" size="full" onPress={() => Modal.hideModal(9109)}>
                      Close
                    </Button>
                  </Item>
                ),
              })
            }
          >
            Open
          </Button>
        </Card>
        <Item marginBottom={48} />
      </Content>
    </Container>
  );
}
