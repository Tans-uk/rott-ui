/**
 * The component pages: every page in every state of its controls, the code that follows them, and
 * the template's header, copy button and examples.
 *
 * @format
 */

import React from 'react';
import { Linking, ScrollView } from 'react-native';
import {
  act,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react-native';
import { StackActions } from '@react-navigation/native';
import Clipboard from '@react-native-clipboard/clipboard';
import {
  ActionMenu,
  AlertDialog,
  defaultThemeConfig,
  Label,
  Modal,
  Notification,
  FavoriteSwipeComponent,
  Pressable,
  Skeleton,
  themeConfig,
  type IconKeys,
} from '@tansuk/rott-ui';

import { AppContent, AppProviders } from '../App';
import { navigationRef } from '../src/navigation';
import { iconPage } from '../src/features/components/pages/Icon';
import { registry } from '../src/features/components/registry';
import {
  states,
  type ComponentPage,
  type OpenScreen,
} from '../src/features/components/types';
import { useCoat } from '../src/theme/CoatProvider';
import { coatNames } from '../src/theme/coats';
import { styleOf } from '../test-utils/edges';
import { textPairs } from '../test-utils/pairs';

let coat: ReturnType<typeof useCoat> | undefined;
const Probe = () => {
  coat = useCoat();

  return null;
};

const top = () => {
  const state = navigationRef.getRootState();

  return state?.routes[state.index];
};

/** Lets the tab view and the stack tidy up after a mount or a push. */
const settle = () => act(() => new Promise<void>(done => setTimeout(done, 50)));

/** The app on a component page, with its controls set to `state`. */
const openPage = async (page: string, state?: object) => {
  render(
    <AppProviders>
      <Probe />
      <AppContent />
    </AppProviders>,
  );
  act(() =>
    navigationRef.dispatch(StackActions.push('Component', { page, state })),
  );
  await settle();
};

/** The page's own code half; an example may show a code block of its own. */
const pageCode = () => within(screen.getByTestId('page-code'));

const shownCode = () =>
  [pageCode().getByTestId('code-block-text').props.children].flat().join('');

/** A page of any state, as the registry holds them. */
type AnyPage = ComponentPage<Record<string, unknown>>;

/** Picks a value of a control by the words on its chip. */
const pick = (control: string, chip: string) =>
  fireEvent.press(
    within(screen.getByTestId(`control-${control}`)).getByRole('radio', {
      name: chip,
    }),
  );

const chipName = (page: AnyPage, key: string, value: unknown) => {
  const control = page.controls.find(c => String(c.key) === key)!;

  return control.name ? control.name(value) : String(value);
};

let errors: jest.SpyInstance;
let warnings: jest.SpyInstance;
beforeEach(() => {
  errors = jest.spyOn(console, 'error').mockImplementation(() => {});
  warnings = jest.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
  jest.restoreAllMocks();
  act(() => Modal.hideAllModal(() => true));
});

const pages = registry as AnyPage[];

describe.each(pages.map(page => [page.name, page] as const))(
  'the %s page',
  (_name, page) => {
    it.each(states(page).map(s => [s.title, s.state] as const))(
      'renders its preview and its code in %s, without warnings',
      async (_title, state) => {
        await openPage(page.name, state);

        const preview = screen.getByTestId('component-preview');
        expect(preview.children.length).toBeGreaterThan(0);
        expect(shownCode()).toBe(page.code(state));
        expect(errors).not.toHaveBeenCalled();
        expect(warnings).not.toHaveBeenCalled();
      },
    );

    it('changes the code with each control, and copies exactly the code shown', async () => {
      await openPage(page.name);

      let expected = page.initial;
      for (const control of page.controls) {
        const key = String(control.key);
        const values = control.values;
        const other = values.find(value => value !== expected[key])!;

        pick(key, chipName(page, key, other));
        expected = { ...expected, [key]: other };

        expect(shownCode()).toBe(page.code(expected));
        // After the first copy the button says "Copied" for a moment.
        fireEvent.press(
          pageCode().getByRole('button', { name: /^Cop(y|ied)$/ }),
        );
        expect(Clipboard.setString).toHaveBeenLastCalledWith(
          page.code(expected),
        );
      }
      expect(page.code(expected)).not.toBe(page.code(page.initial));
    });

    it('keeps what the controls are set to when the coat changes', async () => {
      await openPage(page.name);
      const control = page.controls[0];
      const key = String(control.key);
      const other = control.values.find(value => value !== page.initial[key]);

      pick(key, chipName(page, key, other));
      act(() => coat?.setCoat('Husky'));
      await settle();

      expect(shownCode()).toBe(page.code({ ...page.initial, [key]: other }));
    });

    it('opens its page on the docs site', async () => {
      await openPage(page.name);
      const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);

      fireEvent.press(
        screen.getByRole('link', {
          name: `${page.name} docs, opens in your browser`,
        }),
      );

      expect(open).toHaveBeenCalledWith(
        `https://docs-rottui.tansuk.dev/docs/components/${page.docs}`,
      );
    });

    it('keeps its name on one line, smaller when it does not fit', async () => {
      await openPage(page.name);
      const title = within(screen.getByTestId('page-header')).getByRole(
        'header',
        { name: page.name },
      );

      // A name is one word: it shrinks rather than break; a short one keeps its size.
      expect(title.props.numberOfLines).toBe(1);
      expect(title.props.adjustsFontSizeToFit).toBe(true);
      expect(title.props.minimumFontScale).toBeGreaterThan(0);
      expect(title.props.minimumFontScale).toBeLessThanOrEqual(0.5);
    });
  },
);

describe('the template', () => {
  it('has a header with the name and its sentence, and goes back to the components', async () => {
    await openPage('Button');

    expect(screen.getByRole('header', { name: 'Button' })).toBeTruthy();
    expect(
      screen.getByText(
        'Starts an action. Any theme colour, seven heights, icons on either side.',
      ),
    ).toBeTruthy();
    expect(screen.getByRole('header', { name: 'Examples' })).toBeTruthy();

    fireEvent.press(screen.getByRole('button', { name: 'Back to components' }));
    await settle();

    expect(top()?.name).toBe('Tabs');
  });

  it('gives the Docs link a touch target of at least 44 points on any phone', async () => {
    await openPage('Button');
    const link = screen.getByRole('link', {
      name: 'Button docs, opens in your browser',
    });

    // Not a size prop: the library scales those to the phone, under 44 on a narrow one.
    const style = styleOf(link);
    expect(style.minHeight).toBe(44);
    expect(style.height).toBeUndefined();
  });

  it('says so when the docs cannot be opened', async () => {
    await openPage('Modal');
    jest.spyOn(Linking, 'openURL').mockRejectedValue(new Error('no browser'));

    await act(async () => {
      fireEvent.press(
        screen.getByRole('link', { name: 'Modal docs, opens in your browser' }),
      );
    });
    await settle();

    expect(screen.getByText('The docs did not open')).toBeTruthy();
  });

  it('gives every control a name for screen readers', async () => {
    await openPage('Button');

    for (const label of ['variant', 'size.height', 'state', 'icon']) {
      expect(screen.getByLabelText(label)).toBeTruthy();
    }
    await openPage('Input');
    expect(screen.getByLabelText('state')).toBeTruthy();
  });
});

describe('the colour pairs of the template', () => {
  /**
   * The template's own text: the header, the controls, the code with its copy button, the
   * "Examples" heading, the titles of the examples and their buttons to a real screen. The preview
   * and the examples themselves show the library's own colours on purpose, so they are left out.
   */
  const templateText = () =>
    [
      screen.getByTestId('page-header'),
      screen.getByTestId('page-controls'),
      screen.getByTestId('page-code'),
      screen.getByTestId('examples-heading'),
      ...screen.getAllByTestId('example-title'),
      ...screen.getAllByTestId('example-open'),
    ].flatMap(part => textPairs(part));

  it.each(coatNames)('keeps to the pairs of the spec in %s', async name => {
    // BottomMenu has a button to a real screen under an example, and chips with words on them.
    await openPage('BottomMenu');
    act(() => coat?.setCoat(name));
    await settle();

    const pairs = templateText();
    // The name, its sentence, "Docs", two control labels and their four chips, the code and
    // "Copy", "Examples", two example titles and the button under one of them.
    expect(pairs.map(p => p.text)).toEqual(
      expect.arrayContaining([
        'BottomMenu',
        'Docs',
        'items',
        'raised item',
        'Copy',
        'Examples',
        'Three items',
        'In a real screen',
        'Open Wallet',
      ]),
    );
    expect(pairs.filter(p => !p.allowed)).toEqual([]);
  });
});

describe('pages of components no example app uses', () => {
  it.each(['List', 'FormContainer', 'ImageBackground'])(
    '%s opens no screen as if one did',
    name => {
      const page = pages.find(p => p.name === name)!;

      expect(page.examples?.filter(example => example.open)).toEqual([]);
    },
  );
});

describe('an example that opens a real screen', () => {
  const sample: ComponentPage<{ size: 'small' | 'large' }> = {
    name: 'Sample',
    category: 'Display',
    docs: 'sample',
    summary: 'Only for this test.',
    tile: { span: 1, tone: 'grey-100', render: () => null },
    initial: { size: 'small' },
    controls: [{ label: 'size', key: 'size', values: ['small', 'large'] }],
    preview: ({ size }) => <Label>{size}</Label>,
    code: ({ size }) => `<Sample size="${size}" />`,
    examples: [
      {
        title: 'In a real screen',
        render: () => <Label>Cards are listed in Wallet.</Label>,
        open: { label: 'Open Cards in Wallet', screen: 'Cards' },
      },
      {
        title: 'A product',
        render: () => <Label>The lead.</Label>,
        open: {
          label: 'Open the lead',
          screen: 'Product',
          params: { id: 'lead' },
        },
      },
    ],
  };

  beforeAll(() => registry.push(sample));
  afterAll(() => registry.pop());

  it('opens the screen it names, with its params', async () => {
    await openPage('Sample');

    fireEvent.press(
      screen.getByRole('button', { name: 'Open Cards in Wallet' }),
    );
    await settle();
    expect(top()?.name).toBe('Cards');

    act(() => navigationRef.goBack());
    await settle();
    fireEvent.press(screen.getByRole('button', { name: 'Open the lead' }));
    await settle();
    expect(top()?.name).toBe('Product');
    expect(top()?.params).toEqual({ id: 'lead' });
  });

  it('takes only the params of the screen it names', () => {
    // @ts-expect-error A product page needs its id.
    const noId: OpenScreen = { label: 'x', screen: 'Product' };
    // @ts-expect-error Shop has no such param.
    const wrong: OpenScreen = { label: 'x', screen: 'Shop', params: { id: 1 } };

    expect([noId, wrong]).toHaveLength(2);
  });
});

describe('the preview box', () => {
  it('puts every preview in a row as tall as itself, so no preview takes the spare height', async () => {
    await openPage('Button');

    const style = styleOf(screen.getByTestId('component-preview-stage'));
    expect(style.flexDirection).toBe('row');
    // Neither grows nor has a height of its own: it is as tall as the preview in it.
    expect(style.flex ?? 0).toBe(0);
    expect(style.flexGrow ?? 0).toBe(0);
    expect(style.height).toBeUndefined();
  });

  it('leaves the preview to screen readers as its own controls, with no name the box cannot carry', async () => {
    await openPage('Button');

    // A label on a view that is not one element is never read; making it one would hide the
    // preview's own controls.
    const box = screen.getByTestId('component-preview');
    expect(box.props.accessible).toBeFalsy();
    expect(box.props.accessibilityLabel).toBeUndefined();
    expect(
      within(box).getByRole('button', { name: 'Send money' }),
    ).toBeTruthy();
  });

  it('passes each size.height of the Button page to the Button, each taller than the one before', async () => {
    const heights: number[] = [];
    for (const height of ['xs', 'sm', 'md', 'lg', 'xl']) {
      await openPage('Button', { height });
      const button = within(
        screen.getByTestId('component-preview-stage'),
      ).getByRole('button', { name: 'Send money' });
      const style = styleOf(button);
      expect(typeof style.height).toBe('number');
      heights.push(style.height as number);
      screen.unmount();
    }

    expect([...heights].sort((a, b) => a - b)).toEqual(heights);
    expect(new Set(heights).size).toBe(5);
  });
});

describe('quiet text on the pages', () => {
  /** The spec's quiet text on light: neutral-alpha-900, not grey-800, which pairs with nothing light. */
  it.each([
    ['Pressable', 'Open the map', undefined],
    ['Avatar', 'Shared a bill', undefined],
    ['Skeleton', 'Paid you back', { show: false }],
    ['Label', 'xxxl', undefined],
  ] as const)(
    'the %s page draws "%s" in neutral-alpha-900',
    async (page, text, state) => {
      await openPage(page, state);

      // Not the chips of a control, which may carry the same word.
      const inControls = (node: { parent: unknown }) => {
        for (let up = node.parent as typeof node | null; up; ) {
          if (
            (up as { props?: { testID?: string } }).props?.testID ===
            'page-controls'
          ) {
            return true;
          }
          up = up.parent as typeof node | null;
        }

        return false;
      };
      const found = screen.getAllByText(text).filter(node => !inControls(node));
      expect(found.length).toBeGreaterThan(0);
      for (const node of found) {
        expect(styleOf(node).color).toBe(
          themeConfig.colors['neutral-alpha-900'],
        );
      }
    },
  );

  it('writes the quiet line of the Skeleton page in neutral-alpha-900', () => {
    const skeleton = pages.find(page => page.name === 'Skeleton')!;

    expect(skeleton.code({ ...skeleton.initial, show: false })).toContain(
      '<Label flex={0} variant="neutral-alpha-900" fontSize={14}>',
    );
    expect(skeleton.code(skeleton.initial)).not.toContain('grey-800');
  });
});

describe('the Alert page', () => {
  it('shows the banner again when a control changes after it was closed', async () => {
    await openPage('Alert');
    const stage = () => within(screen.getByTestId('component-preview-stage'));

    fireEvent.press(stage().getByRole('button', { name: 'Close' }));
    expect(stage().queryByText('Low balance')).toBeNull();
    expect(stage().getByRole('button', { name: 'Show it again' })).toBeTruthy();

    pick('tone', 'danger');

    expect(stage().getByText('Low balance')).toBeTruthy();
    expect(stage().queryByRole('button', { name: 'Show it again' })).toBeNull();
  });
});

describe('the Image page', () => {
  it('names each bundled image once for a screen reader, by its caption', async () => {
    await openPage('Image');

    for (const name of [
      'rott-happy',
      'rott-curious',
      'rott-sad',
      'rott-asleep',
    ]) {
      expect(screen.queryAllByLabelText(name)).toHaveLength(0);
      expect(screen.getAllByText(name)).toHaveLength(1);
    }
  });
});

describe('the Modal page', () => {
  it('opens the real sheet with what the controls say, and closes it from code', async () => {
    await openPage('Modal');
    const show = jest.spyOn(Modal, 'showModal');

    pick('height', '50');
    pick('showHandle', 'off');
    fireEvent.press(screen.getByRole('button', { name: 'Open the sheet' }));
    await settle();

    expect(show).toHaveBeenLastCalledWith(
      expect.objectContaining({
        id: 7101,
        height: 50,
        sheetRadius: 24,
        showHandle: false,
      }),
    );
    expect(screen.getByText('Turn on alerts?')).toBeTruthy();

    fireEvent.press(screen.getByRole('button', { name: 'Not now' }));
    await settle();
    expect(screen.queryByText('Turn on alerts?')).toBeNull();
  });
});

describe('the Icon page', () => {
  it('draws only the icons near the screen, and puts the one picked in the preview and the code', async () => {
    await openPage('Icon', { size: 32 });

    // Every built-in icon is in the list, but only the columns near the screen are drawn.
    const drawn = screen
      .UNSAFE_getAllByType(Pressable)
      .filter(cell => String(cell.props.testID).startsWith('icon-pick-'));
    expect(drawn.length).toBeGreaterThan(0);
    expect(drawn.length).toBeLessThan(
      Object.keys(defaultThemeConfig.icons).length,
    );

    // Until the list has measured itself, which never happens here, it keeps its cells hidden
    // from touches; the cell's own press is called instead.
    const cell = drawn[1];
    const name = cell.props.accessibilityLabel as IconKeys;
    expect(cell.props.accessibilityState).toEqual({ checked: false });
    act(() => cell.props.onPress());
    await settle();

    expect(shownCode()).toBe(
      iconPage.code({ name, size: 32, variant: 'primary' }),
    );
    expect(
      screen
        .UNSAFE_getAllByType(Pressable)
        .find(other => other.props.testID === `icon-pick-${name}`)!.props
        .accessibilityState,
    ).toEqual({ checked: true });
  });
});

describe('the AlertDialog page', () => {
  it('opens the real dialog the code describes, and shows which answer came back', async () => {
    await openPage('AlertDialog');
    const show = jest.spyOn(AlertDialog, 'show');
    const answer = () =>
      screen.getByTestId('alert-dialog-answer').props.children as string;
    expect(answer()).toBe('No answer yet');

    fireEvent.press(screen.getByRole('button', { name: 'Delete card' }));
    await settle();
    expect(show).toHaveBeenLastCalledWith(
      expect.objectContaining({
        title: 'Delete this card?',
        presentation: 'dialog',
        dismissible: true,
      }),
    );
    expect(show.mock.lastCall?.[0]).not.toHaveProperty('buttonLayout');
    expect(screen.getByText('Delete this card?')).toBeTruthy();

    fireEvent.press(screen.getByRole('button', { name: 'Delete' }));
    await settle();
    expect(screen.queryByText('Delete this card?')).toBeNull();
    expect(answer()).toBe('The answer was true');

    pick('presentation', 'sheet');
    fireEvent.press(screen.getByRole('button', { name: 'Delete card' }));
    await settle();
    expect(show).toHaveBeenLastCalledWith(
      expect.objectContaining({
        presentation: 'sheet',
        buttonLayout: 'vertical',
      }),
    );

    fireEvent.press(screen.getByRole('button', { name: 'Keep' }));
    await settle();
    expect(screen.queryByText('Delete this card?')).toBeNull();
    expect(answer()).toBe('The answer was false');
  });
});

describe('the ActionMenu page', () => {
  /** The library lists the actions in a FlashList, which draws them once it knows its size. */
  const layOut = async () => {
    fireEvent(screen.getByTestId('action-menu-test-id'), 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width: 342, height: 200 } },
    });
    await settle();
  };

  it('opens the real menu the code describes, and an action closes it', async () => {
    await openPage('ActionMenu');
    const show = jest.spyOn(ActionMenu, 'showActionMenu');

    fireEvent.press(screen.getByRole('button', { name: 'Photo options' }));
    await settle();
    await layOut();
    expect(show).toHaveBeenLastCalledWith(
      expect.objectContaining({ title: 'Profile photo' }),
    );
    expect(show.mock.lastCall?.[0].data?.map(item => item.title)).toEqual([
      'Take a photo',
      'Choose from library',
      'Remove photo',
    ]);
    expect(screen.getByText('Profile photo')).toBeTruthy();

    fireEvent.press(
      screen.getByRole('button', { name: 'Choose from library' }),
    );
    await settle();
    expect(screen.queryByText('Take a photo')).toBeNull();
    expect(screen.getByTestId('action-menu-chosen').props.children).toBe(
      'Chosen: Choose from library',
    );

    pick('title', 'off');
    fireEvent.press(screen.getByRole('button', { name: 'Photo options' }));
    await settle();
    await layOut();
    expect(show.mock.lastCall?.[0]).not.toHaveProperty('title');
    expect(screen.queryByText('Profile photo')).toBeNull();
    expect(screen.getByText('Take a photo')).toBeTruthy();
  });
});

const toastTitle = () =>
  screen.queryByTestId('notification-title-test-id')?.props.children;

/**
 * Lets a hidden toast fade out, after which it is gone: 300 ms. Not waitFor, whose second can run out
 * on a slow machine: each check that fails prints the whole tree of the element it got.
 */
const gone = () => act(() => new Promise<void>(done => setTimeout(done, 350)));

describe('the Notification page', () => {
  afterEach(() => act(() => Notification.hideAll()));

  it('shows the real toast the code describes, with and without its description', async () => {
    await openPage('Notification');
    const danger = jest.spyOn(Notification, 'danger');

    pick('method', 'danger');
    fireEvent.press(screen.getByRole('button', { name: 'Show the toast' }));
    await settle();
    expect(danger).toHaveBeenLastCalledWith(
      'Payment failed',
      'Your bank declined it.',
    );
    // The toast itself: the "All four" example has a button with the same words.
    expect(
      screen.getByTestId('notification-title-test-id').props.children,
    ).toBe('Payment failed');
    expect(screen.getByText('Your bank declined it.')).toBeTruthy();

    act(() => Notification.hideAll());
    await gone();
    expect(toastTitle()).toBeUndefined();
    pick('description', 'off');
    fireEvent.press(screen.getByRole('button', { name: 'Show the toast' }));
    await settle();
    expect(danger).toHaveBeenLastCalledWith('Payment failed');
    expect(screen.getByTestId('notification-title-test-id')).toBeTruthy();
    expect(screen.queryByTestId('notification-desc-test-id')).toBeNull();
  });
});

describe('a page that shows toasts', () => {
  afterEach(() => act(() => Notification.hideAll()));

  it('hides the toasts it showed when the page goes, and only then', async () => {
    await openPage('Notification');
    const success = jest.spyOn(Notification, 'success');
    const hide = jest.spyOn(Notification, 'hide');

    fireEvent.press(screen.getByRole('button', { name: 'Show the toast' }));
    await settle();
    const id = success.mock.results[0].value as string;
    expect(id).toBeTruthy();
    expect(toastTitle()).toBe('Money sent');

    // A real screen on top leaves the page, and its toast, where they are.
    fireEvent.press(screen.getByRole('button', { name: 'Open a product' }));
    await settle();
    expect(top()?.name).toBe('Product');
    expect(hide).not.toHaveBeenCalled();
    expect(toastTitle()).toBe('Money sent');

    act(() => navigationRef.goBack());
    await settle();
    expect(top()?.name).toBe('Component');
    expect(hide).not.toHaveBeenCalled();

    // Back to the components: the page goes, and its toast with it.
    act(() => navigationRef.goBack());
    await settle();
    expect(top()?.name).toBe('Tabs');
    expect(hide).toHaveBeenCalledWith(id);
    expect(hide).toHaveBeenCalledTimes(1);
    await gone();
    expect(toastTitle()).toBeUndefined();
  });
});

describe('the Result page', () => {
  it("shows the library's own screen with the params the code passes", async () => {
    await openPage('Result', { state: 'rott-sad' });

    const frame = within(screen.getByTestId('result-preview-frame'));
    expect(frame.getByTestId('result-container-test-id')).toBeTruthy();
    expect(frame.getByText('Waiting for your bank')).toBeTruthy();
    expect(frame.getByText('This can take an hour.')).toBeTruthy();
    expect(frame.getByRole('button', { name: 'Done' })).toBeTruthy();
  });
});

describe('the Timer page', () => {
  /** Waits for real time to pass, so the timer's ticks land inside act. */
  const wait = (ms: number) =>
    act(() => new Promise<void>(done => setTimeout(done, ms)));
  const shownTime = () =>
    within(screen.getByTestId('component-preview-stage')).getByTestId(
      'timerTestId',
    ).props.children as string;

  it('waits for Start, counts down from the time it is given, and stops when the page goes', async () => {
    await openPage('Timer', { from: 30 });
    expect(shownTime()).toBe('0:30');

    await wait(1100);
    expect(shownTime()).toBe('0:30');

    fireEvent.press(screen.getByRole('button', { name: 'Start' }));
    await wait(1100);
    expect(shownTime()).toBe('0:29');

    fireEvent.press(screen.getByRole('button', { name: 'Pause' }));
    await wait(1100);
    expect(shownTime()).toBe('0:29');

    fireEvent.press(screen.getByRole('button', { name: 'Start' }));
    screen.unmount();
    await wait(1100);
    expect(errors).not.toHaveBeenCalled();
    expect(warnings).not.toHaveBeenCalled();
    // The waits alone take 4.4 of the 5 seconds a test has by default.
  }, 20_000);

  it.each([30, 90, 180])(
    'shows in its code the card, the timer and the three buttons the preview draws, from %i',
    async from => {
      await openPage('Timer', { from });
      const code = shownCode();

      expect(code).toContain(`useTimer(${from})`);
      expect(code).toMatch(
        /<Item\n\s+flex=\{0\}\n\s+width="100%"\n\s+backgroundColor="white"/,
      );
      expect(code).toMatch(/<TimerComponent\n\s+flex=\{0\}/);
      expect(code).toMatch(/<Item flex=\{0\} row width="100%" gap=\{8\}>/);
      expect(
        code.match(/<Button variant="primary" size=\{\{height: 'md'\}\}/g),
      ).toHaveLength(1);
      expect(
        code.match(
          /<Button\s+variant="primary-outline"\s+size=\{\{height: 'md'\}\}/g,
        ),
      ).toHaveLength(2);
      expect(code).not.toContain('<>');
    },
  );
});

describe('the Skeleton page', () => {
  it('draws the shapes of a product card as wide as their column, whatever the phone', async () => {
    await openPage('Skeleton');
    const column = screen.getAllByTestId('product-card-column')[0];
    act(() =>
      fireEvent(column, 'layout', {
        nativeEvent: { layout: { x: 0, y: 0, width: 150, height: 120 } },
      }),
    );

    const widths = within(column)
      .UNSAFE_getAllByType(Skeleton)
      .map(
        shape =>
          styleOf(
            shape.findAll(
              (node: { type: unknown }) => typeof node.type === 'string',
            )[0],
          ).width as number,
      );
    // The library scales numeric widths to the phone; the measured width is in points already.
    expect(widths).toHaveLength(3);
    [150, 120, 60].forEach((points, index) =>
      expect(Math.abs(widths[index] - points)).toBeLessThanOrEqual(1),
    );
  });
});

describe('the List page', () => {
  const stage = () => within(screen.getByTestId('component-preview-stage'));

  /** The library lists in a FlashList, which draws its rows once it knows its size. */
  const layOut = async () => {
    for (const scroll of stage().UNSAFE_getAllByType(ScrollView)) {
      fireEvent(scroll, 'layout', {
        nativeEvent: { layout: { x: 0, y: 0, width: 342, height: 183 } },
      });
    }
    await settle();
  };

  it('draws the contacts, loading rows, or its own empty state, as the code says', async () => {
    await openPage('List', { state: 'data' });
    await layOut();
    expect(stage().getByText('Jonas Okafor')).toBeTruthy();
    expect(stage().queryByText('No contacts yet')).toBeNull();
    screen.unmount();

    await openPage('List', { state: 'loading' });
    await layOut();
    expect(stage().queryByText('Jonas Okafor')).toBeNull();
    expect(stage().UNSAFE_getAllByType(Skeleton).length).toBeGreaterThan(0);
    screen.unmount();

    await openPage('List', { state: 'empty' });
    await layOut();
    expect(stage().queryByText('Jonas Okafor')).toBeNull();
    expect(stage().getByText('No contacts yet')).toBeTruthy();
  });

  it('draws the empty state title in a dark colour on the white list, and writes it so', async () => {
    await openPage('List', { state: 'empty' });
    await layOut();

    expect(styleOf(stage().getByText('No contacts yet')).color).toBe(
      themeConfig.colors['grey-900'],
    );
    expect(shownCode()).toContain(
      "emptyState={{title: {text: 'No contacts yet', variant: 'grey-900'}}}",
    );
  });

  it("shows the list's own empty state, the sleeping dog, and says so in the code", async () => {
    await openPage('List', { state: 'empty' });
    await layOut();

    expect(stage().getByTestId('list-empty-test-id')).toBeTruthy();
    expect(
      JSON.stringify(
        stage().getByTestId('empty-state-image-test-id').props.source,
      ),
    ).toContain('rott-asleep');
    expect(shownCode()).not.toContain('<EmptyState');
  });

  it('swipes a row open to the favourite action, which a screen reader reaches as an action', async () => {
    await openPage('List');
    const example = () => within(screen.getByTestId('swipe-to-favourite'));
    // The list draws its rows once it knows its size; then each row learns its own width.
    for (let round = 0; round < 2; round += 1) {
      for (const scroll of example().UNSAFE_getAllByType(ScrollView)) {
        fireEvent(scroll, 'layout', {
          nativeEvent: { layout: { x: 0, y: 0, width: 310, height: 183 } },
        });
      }
      await settle();
    }

    const row = () => example().getByTestId('swipe-row-0');
    // The row is a sideways scroll view with the library's action after the contact.
    const swipe = within(row()).UNSAFE_getByType(ScrollView);
    expect(swipe.props.horizontal).toBe(true);
    expect(swipe.props.snapToOffsets[0]).toBe(0);
    expect(swipe.props.snapToOffsets[1]).toBeGreaterThan(0);
    expect(
      within(row()).UNSAFE_getAllByType(FavoriteSwipeComponent),
    ).toHaveLength(1);

    expect(row().props.accessibilityLabel).toBe('Jonas Okafor');
    expect(row().props.accessibilityActions).toEqual([
      { name: 'action', label: 'Add to favourites' },
    ]);
    expect(within(row()).queryByTestId('favourite-star')).toBeNull();

    // A screen reader runs the action without a swipe.
    fireEvent(row(), 'accessibilityAction', {
      nativeEvent: { actionName: 'action' },
    });
    await settle();
    expect(row().props.accessibilityLabel).toBe('Jonas Okafor, favourite');
    expect(row().props.accessibilityActions).toEqual([
      { name: 'action', label: 'Remove from favourites' },
    ]);
    expect(within(row()).getByTestId('favourite-star')).toBeTruthy();

    // A finger presses the action the swipe uncovered.
    fireEvent.press(within(row()).getByText('Remove from Favorites'));
    await settle();
    expect(row().props.accessibilityLabel).toBe('Jonas Okafor');
    expect(errors).not.toHaveBeenCalled();
    expect(warnings).not.toHaveBeenCalled();
  });
});
