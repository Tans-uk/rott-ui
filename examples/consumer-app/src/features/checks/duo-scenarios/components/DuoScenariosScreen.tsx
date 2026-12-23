import React, { useState } from 'react';

import { useIsFocused, useNavigation } from '@react-navigation/native';
import {
  ActionMenu,
  AlertDialog,
  BottomMenu,
  Button,
  CommonItem,
  CommonItemGroup,
  Container,
  Content,
  Header,
  Input,
  Item,
  Label,
  Modal,
  Notification,
  TwoPane,
  type IconKeys,
  type SelectProps,
} from '@tansuk/rott-ui';

/**
 * Device check for a screen on an iPhone Duo: a Header, a BottomMenu and a TwoPane in one Container,
 * and every overlay opened from the second pane. Fold, turn and split the phone on each step. Each
 * case states the expected result under its heading. On any other phone this is an ordinary screen.
 */

const SHEET_ID = 9201;
const FULL_SCREEN_ID = 9202;

interface Order {
  id: number;
  title: string;
}

/** Enough rows for the list to scroll in every posture. */
const ORDERS: Order[] = Array.from({ length: 20 }, (_, index) => ({
  id: index + 1,
  title: `Order ${index + 1}`,
}));

const DELIVERIES: SelectProps[] = [
  { label: 'Courier', value: 'courier' },
  { label: 'Pick up', value: 'pick-up' },
  { label: 'Locker', value: 'locker' },
];

/**
 * Five items. With the two Header buttons above them, the side bar of a closed phone has room for
 * all five upright, and for four sideways, where the last two go behind "More".
 */
const MENU: { title: string; icon: IconKeys }[] = [
  { title: 'Wallet', icon: 'menu-wallet' },
  { title: 'Cards', icon: 'credit-card' },
  { title: 'Scan', icon: 'qr' },
  { title: 'Inbox', icon: 'notification' },
  { title: 'Account', icon: 'user' },
];

const Case = ({ title, expected }: { title: string; expected: string }) => (
  <Item marginTop={24} marginBottom={8}>
    <Label variant="white" fontSize="md" fontFamily="medium">
      {title}
    </Label>
    <Label variant="grey-200" fontSize="xs">
      {`Expected: ${expected}`}
    </Label>
  </Item>
);

const Card = ({ children }: { children: React.ReactNode }) => (
  <Item
    borderRadius={12}
    backgroundColor="white"
    overflowHidden
    paddingHorizontal={16}
    paddingVertical={16}
  >
    {children}
  </Item>
);

const openSheet = () =>
  Modal.showModal({
    id: SHEET_ID,
    height: 'auto',
    sticksToKeyboard: true,
    backgroundColor: 'white',
    sheetAnimation: 'slide-fade',
    slideToClose: true,
    handleVariant: 'pill',
    header: { title: 'Change the address' },
    onClose: () => Modal.hideModal(SHEET_ID),
    children: (
      <Item paddingHorizontal={24} paddingVertical={24}>
        <Input name="address" type="default" placeholder="Address" />
        <Item marginTop={16} />
        <Button
          variant="primary"
          size="full"
          onPress={() => Modal.hideModal(SHEET_ID)}
        >
          Close
        </Button>
      </Item>
    ),
  });

const openFullScreen = () =>
  Modal.showModal({
    id: FULL_SCREEN_ID,
    fullScreen: true,
    closeButton: true,
    header: { title: 'Delivery notes' },
    children: (
      <Item paddingHorizontal={24} paddingVertical={24}>
        <Input name="delivery-notes" type="default" placeholder="Notes" />
        <Item marginTop={16} />
        <Button
          testID="duo-close-full-screen"
          variant="primary"
          size="full"
          onPress={() => Modal.hideModal(FULL_SCREEN_ID)}
        >
          Close
        </Button>
      </Item>
    ),
  });

const openDialog = () =>
  AlertDialog.show({
    title: 'Cancel this order?',
    text: 'You can order again later.',
    dismissible: true,
    translate: false,
    buttons: {
      cancelButton: { text: 'Keep it', variant: 'primary' },
      confirmButton: {
        text: 'Cancel it',
        variant: 'danger',
        closeOnPress: true,
      },
    },
  });

const openMenu = (onChoose: (title: string) => void) =>
  ActionMenu.showActionMenu({
    title: 'Order options',
    data: ['Print the receipt', 'Report a problem'].map(title => ({
      name: title.toLowerCase().replace(/ /g, '-'),
      title,
      action: () => {
        ActionMenu.hideActionMenu();
        onChoose(title);
      },
    })),
  });

const showToast = () =>
  Notification.success('Order saved', 'The kitchen has it now.');

interface OrderListProps {
  chosen: Order | undefined;
  lastPressed: string;
  onChoose: (order: Order) => void;
}

function OrderList({ chosen, lastPressed, onChoose }: OrderListProps) {
  return (
    <Content flex={1} scrollEnabled paddingHorizontal={16}>
      <Item marginTop={16}>
        <Label variant="white" fontSize="md" testID="duo-last-pressed">
          {`Last pressed: ${lastPressed}`}
        </Label>
      </Item>

      <Case
        title="1. The bars"
        expected="Closed, open sideways and in Split View, the buttons of the header and the menu are in one bar at the side; closed and sideways, Inbox and Account are behind More. Open and upright, and on any other phone, the buttons are at the top and the menu at the bottom."
      />
      <Case
        title="2. The two parts"
        expected="Open, the list and the order show together and meet at the fold. Closed, in Split View and on any other phone, a row opens the order alone; Back returns to the list, and Back on the list leaves the screen."
      />

      <CommonItemGroup inset>
        {ORDERS.map(order => (
          <CommonItem
            key={order.id}
            testID={`duo-row-${order.id}`}
            title={order.title}
            showSelected
            selectedPosition="right"
            selected={order.id === chosen?.id}
            onPress={() => onChoose(order)}
          />
        ))}
      </CommonItemGroup>
      {/* Room to scroll the last row above the menu. Not `hasBottomMenu`: where the parts are
          stacked, this one ends at the fold and not at the menu. */}
      <Item flex={0} height={112} />
    </Content>
  );
}

interface OrderDetailProps {
  order: Order;
  onAction: (title: string) => void;
}

function OrderDetail({ order, onAction }: OrderDetailProps) {
  return (
    <>
      <Item marginTop={16}>
        <Label
          testID="duo-detail-title"
          accessibilityRole="header"
          variant="white"
          fontSize="lg"
          fontFamily="bold"
        >
          {order.title}
        </Label>
      </Item>

      <Case
        title="3. A field"
        expected="The text stays while the phone folds and turns. Back closes the keyboard."
      />
      <Card>
        <Input name="note" type="default" placeholder="Note for the kitchen" />
      </Card>

      <Case
        title="4. A sheet with a field"
        expected="As high as its content. Open sideways it is on the half beside the bar, upright on the lower half; closed it is beside the bar. It stays above the keyboard, and stays open with its text when the phone folds."
      />
      <Card>
        <Button
          testID="duo-open-sheet"
          variant="primary"
          size="full"
          onPress={openSheet}
        >
          Open the sheet
        </Button>
      </Card>

      <Case
        title="5. A dialog"
        expected="In the middle of the same half, not across the fold."
      />
      <Card>
        <Button
          testID="duo-open-dialog"
          variant="primary"
          size="full"
          onPress={openDialog}
        >
          Open the dialog
        </Button>
      </Card>

      <Case
        title="6. An action menu"
        expected="At the bottom of the same half, with Cancel in reach. The chosen action shows as last pressed above the list."
      />
      <Card>
        <Button
          testID="duo-open-menu"
          variant="primary"
          size="full"
          onPress={() => openMenu(onAction)}
        >
          Open the menu
        </Button>
      </Card>

      <Case
        title="7. A select sheet"
        expected="Three options on the same half, beside the bar and not under it."
      />
      <Card>
        <Input
          testID="duo-delivery"
          name="delivery"
          type="select"
          placeholder="Choose a delivery"
          list={DELIVERIES}
        />
      </Card>

      <Case
        title="8. A toast"
        expected="At the top of the same half, beside the bar and not under it."
      />
      <Card>
        <Button
          testID="duo-show-toast"
          variant="primary"
          size="full"
          onPress={showToast}
        >
          Show the toast
        </Button>
      </Card>

      <Case
        title="9. A full-screen modal"
        expected="Fills the screen. The title, the close button and the field keep clear of the clock and the camera in every posture."
      />
      <Card>
        <Button
          testID="duo-open-full-screen"
          variant="primary"
          size="full"
          onPress={openFullScreen}
        >
          Open the full screen
        </Button>
      </Card>
      <Item marginBottom={24} />
    </>
  );
}

export default function DuoScenariosScreen() {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const [chosen, setChosen] = useState<Order>();
  const [lastPressed, setLastPressed] = useState('none');

  return (
    <Container>
      <Header
        title="iPhone Duo"
        back
        goBackFunction={() => navigation.goBack()}
        rightIcon={{
          name: 'search',
          accessibilityLabel: 'Search',
          onPress: () => setLastPressed('Search'),
        }}
      />
      <TwoPane
        showSecond={chosen !== undefined}
        // Android's back button is not this screen's while another one is on top.
        onBack={isFocused ? () => setChosen(undefined) : undefined}
        first={
          <OrderList
            chosen={chosen}
            lastPressed={lastPressed}
            onChoose={setChosen}
          />
        }
        second={
          <Content
            flex={1}
            scrollEnabled
            hasBottomMenu
            paddingHorizontal={16}
            backgroundColor="grey-900"
          >
            {chosen ? (
              <OrderDetail
                key={chosen.id}
                order={chosen}
                onAction={setLastPressed}
              />
            ) : (
              <Item marginTop={16}>
                <Label variant="grey-200" fontSize="md">
                  Choose an order from the list.
                </Label>
              </Item>
            )}
          </Content>
        }
      />
      <BottomMenu
        menuItems={MENU.map(({ title, icon }) => ({
          title,
          icon: { name: icon },
          onPress: () => setLastPressed(title),
        }))}
      />
    </Container>
  );
}
