/**
 * The iPhone Duo check: the list and the order on a phone and on a Duo, the way back, the bars, and
 * each overlay the order opens.
 *
 * @format
 */

import React from 'react';
import { BackHandler } from 'react-native';
import {
  act,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react-native';
import { StackActions } from '@react-navigation/native';
import { Modal, Notification } from '@tansuk/rott-ui';

import {
  resetPosture,
  setPosture,
} from '../../../../../../../src/layout/__fixtures__/postures';
import App from '../../../../../App';
import { navigationRef } from '../../../../navigation';

type PostureName = Parameters<typeof setPosture>[0];

const HEADER_BACK = 'header-left-pressable-test-id';
const FIRST = 'two-pane-first';
const SECOND = 'two-pane-second';

/** Lets the stack and the overlays finish what they do with timers. */
const settle = () => act(() => new Promise<void>(done => setTimeout(done, 50)));

/** The app on the check, opened from the list of checks. */
const openCheck = async (posture: PostureName) => {
  render(<App />);
  act(() => setPosture(posture));
  act(() => navigationRef.dispatch(StackActions.push('Checks')));
  await settle();
  fireEvent.press(screen.getByRole('button', { name: 'iPhone Duo' }));
  await settle();
};

/** A FlashList draws its rows once it knows its size. */
const layOut = async (testID: string) => {
  fireEvent(screen.getByTestId(testID), 'layout', {
    nativeEvent: { layout: { x: 0, y: 0, width: 342, height: 220 } },
  });
  await settle();
};

const press = async (testID: string) => {
  fireEvent.press(screen.getByTestId(testID));
  await settle();
};

/** The panes that can be seen: the other one is hidden, and queries leave it out. */
const shownPanes = () =>
  [FIRST, SECOND].filter(testID => screen.queryByTestId(testID));

const detailTitle = () => screen.getByTestId('duo-detail-title').props.children;

const barButtons = () =>
  within(screen.getByTestId('side-bar'))
    .getAllByRole('button')
    .map(button => button.props.accessibilityLabel);

let errors: jest.SpyInstance;
let warnings: jest.SpyInstance;
beforeEach(() => {
  errors = jest.spyOn(console, 'error').mockImplementation(() => {});
  warnings = jest.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(async () => {
  await act(async () => {
    Modal.hideAllModal(() => false);
    Notification.hideAll();
    resetPosture();
  });
  const printed = [...errors.mock.calls, ...warnings.mock.calls];
  jest.restoreAllMocks();
  expect(printed).toEqual([]);
});

describe('on an ordinary phone', () => {
  beforeEach(() => openCheck('plainPhone'));

  it('opens from the list of checks with the list alone, and its Header is the only way back', () => {
    expect(screen.getByText('iPhone Duo')).toBeTruthy();
    expect(shownPanes()).toEqual([FIRST]);
    expect(screen.getByTestId('duo-row-1')).toBeTruthy();
    expect(screen.getByTestId('bottom-menu-container')).toBeTruthy();
    expect(screen.queryByTestId('side-bar')).toBeNull();
    expect(screen.queryByTestId('scenario-back-button')).toBeNull();
    expect(screen.getAllByRole('button', { name: 'Back' })).toHaveLength(1);
  });

  it('shows the order of the chosen row alone, and Back returns the list, then the checks', async () => {
    await press('duo-row-3');
    expect(shownPanes()).toEqual([SECOND]);
    expect(detailTitle()).toBe('Order 3');
    expect(screen.getAllByRole('button', { name: 'Back' })).toHaveLength(1);

    await press(HEADER_BACK);
    expect(shownPanes()).toEqual([FIRST]);

    await press('duo-row-5');
    expect(detailTitle()).toBe('Order 5');
    await press(HEADER_BACK);

    await press(HEADER_BACK);
    expect(screen.queryByTestId('two-pane')).toBeNull();
    expect(screen.getByTestId('scenario-iphone-duo')).toBeTruthy();
  });

  it("shows which of the bars' buttons was pressed", () => {
    for (const name of ['Search', 'Inbox']) {
      fireEvent.press(screen.getByRole('button', { name }));
      expect(screen.getByText(`Last pressed: ${name}`)).toBeTruthy();
    }
  });
});

describe("Android's back button", () => {
  it('closes the order only while the screen is focused', async () => {
    const listeners = new Set<() => boolean | null | undefined>();
    jest
      .spyOn(BackHandler, 'addEventListener')
      .mockImplementation((_event, listener) => {
        listeners.add(listener);

        return { remove: () => listeners.delete(listener) };
      });
    await openCheck('plainPhone');
    const before = new Set(listeners);
    await press('duo-row-3');
    const added = () => [...listeners].filter(x => !before.has(x));
    expect(added()).toHaveLength(1);

    act(() => navigationRef.dispatch(StackActions.push('Wallet')));
    await settle();
    expect(added()).toHaveLength(0);

    act(() => navigationRef.goBack());
    await settle();
    expect(added()).toHaveLength(1);
    act(() => {
      expect(added()[0]()).toBe(true);
    });
    expect(shownPanes()).toEqual([FIRST]);
  });
});

describe('what the order opens', () => {
  beforeEach(async () => {
    await openCheck('plainPhone');
    await press('duo-row-1');
  });

  it('a sheet with a field, which stays above the keyboard', async () => {
    expect(screen.queryByPlaceholderText('Address')).toBeNull();
    const showModal = jest.spyOn(Modal, 'showModal');
    await press('duo-open-sheet');

    // Only a Duo does this without being asked.
    expect(showModal).toHaveBeenCalledWith(
      expect.objectContaining({ height: 'auto', sticksToKeyboard: true }),
    );

    expect(screen.getByText('Change the address')).toBeTruthy();
    fireEvent.changeText(screen.getByPlaceholderText('Address'), 'Elm Street');
    expect(screen.getByDisplayValue('Elm Street')).toBeTruthy();
  });

  it('a dialog', async () => {
    await press('duo-open-dialog');

    expect(screen.getByText('Cancel this order?')).toBeTruthy();
    expect(screen.getByText('Keep it')).toBeTruthy();
    expect(screen.getByText('Cancel it')).toBeTruthy();
  });

  it('an action menu, whose action is then the last pressed', async () => {
    await press('duo-open-menu');
    await layOut('action-menu-test-id');
    expect(screen.getByText('Order options')).toBeTruthy();

    fireEvent.press(screen.getByRole('button', { name: 'Report a problem' }));
    await settle();
    expect(screen.queryByText('Order options')).toBeNull();

    await press(HEADER_BACK);
    expect(screen.getByText('Last pressed: Report a problem')).toBeTruthy();
  });

  it('a select sheet, whose option is then in the field', async () => {
    await press('select-input-selection-test-id');
    await layOut('select-list-test-id');
    for (const option of ['Courier', 'Pick up', 'Locker']) {
      expect(screen.getByText(option)).toBeTruthy();
    }

    fireEvent.press(screen.getByText('Pick up'));
    await settle();
    expect(screen.queryByText('Courier')).toBeNull();
    expect(
      within(screen.getByTestId('duo-delivery')).getByText('Pick up'),
    ).toBeTruthy();
  });

  it('a toast', async () => {
    await press('duo-show-toast');

    expect(screen.getByText('Order saved')).toBeTruthy();
    expect(screen.getByText('The kitchen has it now.')).toBeTruthy();
  });

  it.each([
    ['the close button of its header', 'header-right-pressable-test-id'],
    ['its Close button', 'duo-close-full-screen'],
  ])('a full-screen modal, which closes with %s', async (_, closeWith) => {
    expect(screen.queryByText('Delivery notes')).toBeNull();
    await press('duo-open-full-screen');

    expect(screen.getByText('Delivery notes')).toBeTruthy();
    fireEvent.changeText(screen.getByPlaceholderText('Notes'), 'Ring twice');
    expect(screen.getByDisplayValue('Ring twice')).toBeTruthy();

    // The page behind has a Header with a button of its own; the modal's comes last.
    fireEvent.press(screen.getAllByTestId(closeWith).at(-1)!);
    await settle();
    expect(screen.queryByText('Delivery notes')).toBeNull();
  });
});

describe('on an iPhone Duo', () => {
  const HEADER = ['Back', 'Search'];

  it('closed, has all buttons in the side bar and one part at a time', async () => {
    await openCheck('closed');
    expect(barButtons()).toEqual([
      ...HEADER,
      'Wallet',
      'Cards',
      'Scan',
      'Inbox',
      'Account',
    ]);
    expect(screen.queryByTestId('bottom-menu-container')).toBeNull();
    expect(shownPanes()).toEqual([FIRST]);

    await press('duo-row-2');
    expect(shownPanes()).toEqual([SECOND]);
    await press(HEADER_BACK);
    expect(shownPanes()).toEqual([FIRST]);
  });

  it.each(['closedLandscapeLeft', 'closedLandscapeRight'] as const)(
    'has the last two items behind More: %s',
    async posture => {
      await openCheck(posture);
      expect(barButtons()).toEqual([
        ...HEADER,
        'Wallet',
        'Cards',
        'Scan',
        'More',
      ]);

      await press('side-bar-more-test-id');
      await layOut('action-menu-test-id');
      fireEvent.press(screen.getByRole('button', { name: 'Account' }));
      await settle();
      expect(screen.getByText('Last pressed: Account')).toBeTruthy();
    },
  );

  it('open, shows both parts, and keeps the order and its text when it is closed', async () => {
    await openCheck('openLeft');
    expect(shownPanes()).toEqual([FIRST, SECOND]);
    expect(screen.getByText('Choose an order from the list.')).toBeTruthy();

    await press('duo-row-4');
    expect(shownPanes()).toEqual([FIRST, SECOND]);
    expect(detailTitle()).toBe('Order 4');
    fireEvent.changeText(
      screen.getByPlaceholderText('Note for the kitchen'),
      'No onions',
    );

    act(() => setPosture('closed'));
    await settle();
    expect(shownPanes()).toEqual([SECOND]);
    expect(detailTitle()).toBe('Order 4');
    expect(screen.getByDisplayValue('No onions')).toBeTruthy();
  });

  it('keeps a full-screen modal and its text open, clear of the strip, when it is closed', async () => {
    await openCheck('upright');
    await press('duo-row-1');
    await press('duo-open-full-screen');
    fireEvent.changeText(screen.getByPlaceholderText('Notes'), 'Ring twice');

    act(() => setPosture('closed'));
    await settle();
    expect(screen.getByDisplayValue('Ring twice')).toBeTruthy();
    expect(screen.getByTestId('modal-full-screen-header-test-id')).toHaveStyle({
      paddingTop: 0,
      paddingEnd: 84,
    });
    expect(screen.getByTestId('modal-full-screen-content-test-id')).toHaveStyle(
      { marginEnd: 84 },
    );
  });
});
