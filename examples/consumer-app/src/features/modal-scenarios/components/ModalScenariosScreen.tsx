import React from 'react';

import { Button, Container, Content, Item, Label, Modal, type ModalProps } from '@tansuk/rott-ui';

/**
 * Device check for the Modal sheet options: sheetRadius, showHandle, handleVariant and
 * sheetAnimation ('slide-fade'). Each case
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

export default function ModalScenariosScreen() {
  return (
    <Container>
      <Content flex={1} scrollEnabled paddingHorizontal={16}>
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
        <Item marginBottom={48} />
      </Content>
    </Container>
  );
}
