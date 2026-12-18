/**
 * The two languages: the texts, the language the app starts in, and the library's own words.
 *
 * @format
 */

import React, { useEffect } from 'react';
import { I18nManager, Platform, Settings } from 'react-native';
import { act, render, screen } from '@testing-library/react-native';
import { List } from '@tansuk/rott-ui';

import { AppContent, AppProviders, AppTheme } from '../App';
import { navigationRef } from '../src/navigation';
import { en } from '../src/i18n/en';
import { tr } from '../src/i18n/tr';
import { useLanguage, type Language } from '../src/i18n/LanguageProvider';

type Tree = { [key: string]: string | ((...args: never[]) => string) | Tree };

/** Every key path of a text tree, functions included. */
const paths = (tree: Tree, prefix = ''): string[] =>
  Object.entries(tree).flatMap(([key, value]) =>
    typeof value === 'object'
      ? paths(value, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  );

const leaves = (tree: Tree): (string | ((...args: never[]) => string))[] =>
  Object.values(tree).flatMap(value =>
    typeof value === 'object' ? leaves(value) : [value],
  );

describe('texts', () => {
  it('has exactly the keys of English in Turkish', () => {
    expect(paths(tr as Tree).sort()).toEqual(paths(en as Tree).sort());
  });

  it('leaves no Turkish text empty', () => {
    for (const value of leaves(tr as Tree)) {
      if (typeof value === 'string') {
        expect(value.trim()).not.toBe('');
      } else {
        expect(typeof value).toBe('function');
      }
    }
  });
});

describe('the order message', () => {
  it.each([
    ['en', en],
    ['tr', tr],
  ])('in %s writes the delivery slot as it is, without lowering a letter', (_, texts) => {
    for (const slot of Object.values(texts.seed.slot)) {
      expect(texts.seed.message.order.body('$56.00', slot)).toContain(slot);
    }
  });
});

describe('the language the app starts in', () => {
  let shown: Language | undefined;
  const Probe = () => {
    const { language } = useLanguage();
    useEffect(() => {
      shown = language;
    }, [language]);

    return null;
  };

  const startWith = (os: 'ios' | 'android', phone: string) => {
    jest.replaceProperty(Platform, 'OS', os);
    if (os === 'ios') {
      jest
        .spyOn(Settings, 'get')
        .mockImplementation(key =>
          key === 'AppleLanguages' ? [phone, 'en-US'] : undefined,
        );
    } else {
      jest.spyOn(I18nManager, 'getConstants').mockReturnValue({
        isRTL: false,
        doLeftAndRightSwapInRTL: true,
        localeIdentifier: phone,
      });
    }
    render(
      <AppProviders>
        <Probe />
      </AppProviders>,
    );

    return shown;
  };

  afterEach(() => {
    jest.restoreAllMocks();
    shown = undefined;
  });

  it.each([
    ['ios', 'tr-TR', 'tr'],
    ['ios', 'tr', 'tr'],
    ['ios', 'en-GB', 'en'],
    ['ios', 'fr-FR', 'en'],
    ['android', 'tr_TR', 'tr'],
    ['android', 'de_DE', 'en'],
    ['android', 'en_US', 'en'],
  ] as const)(
    'on %s with the phone in %s, starts in %s',
    (os, phone, expected) => {
      expect(startWith(os, phone)).toBe(expected);
    },
  );
});

describe('the language when the phone does not say', () => {
  let shown: Language | undefined;
  const Probe = () => {
    const { language } = useLanguage();
    useEffect(() => {
      shown = language;
    }, [language]);

    return null;
  };
  const start = () => {
    render(
      <AppProviders>
        <Probe />
      </AppProviders>,
    );

    return shown;
  };

  afterEach(() => {
    jest.restoreAllMocks();
    shown = undefined;
  });

  it.each([
    ['nothing', () => undefined],
    ['an empty list', () => []],
    ['no list', (key: string) => (key === 'AppleLocale' ? undefined : 'tr')],
  ])('on ios, given %s, starts in English', (_, get) => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    jest.spyOn(Settings, 'get').mockImplementation(get);

    expect(start()).toBe('en');
  });

  it('on ios, when the settings throw, starts in English', () => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    jest.spyOn(Settings, 'get').mockImplementation(() => {
      throw new Error('no settings module');
    });

    expect(start()).toBe('en');
  });

  it('on android, without a locale, starts in English', () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    jest.spyOn(I18nManager, 'getConstants').mockReturnValue({
      isRTL: false,
      doLeftAndRightSwapInRTL: true,
    });

    expect(start()).toBe('en');
  });

  it('on android, when the module throws, starts in English', () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    jest.spyOn(I18nManager, 'getConstants').mockImplementation(() => {
      throw new Error('no i18n module');
    });

    expect(start()).toBe('en');
  });
});

describe('the library in the chosen language', () => {
  let setLanguage: ((language: Language) => void) | undefined;
  const Probe = () => {
    const language = useLanguage();
    useEffect(() => {
      setLanguage = language.setLanguage;
    }, [language]);

    return null;
  };

  it('shows the Turkish text of an empty List after Türkçe is chosen', () => {
    render(
      <AppProviders>
        <Probe />
        <AppTheme>
          <List data={[]} renderItem={() => null} />
        </AppTheme>
      </AppProviders>,
    );
    expect(screen.getByText('No data found!')).toBeTruthy();

    act(() => setLanguage!('tr'));

    expect(screen.getByText('Liste boş')).toBeTruthy();
    expect(screen.queryByText('No data found!')).toBeNull();
  });

  it('titles the screens of the apps in Turkish, and keeps the tabs in English', () => {
    render(
      <AppProviders>
        <Probe />
        <AppContent />
      </AppProviders>,
    );
    act(() => navigationRef.navigate('Wallet'));
    expect(screen.getByText('Total balance')).toBeTruthy();

    act(() => setLanguage!('tr'));

    // The title in the header and the place in the menu.
    expect(screen.getAllByText('Cüzdan')).toHaveLength(2);
    expect(screen.getByText('Toplam bakiye')).toBeTruthy();
    // Still on the same screen after the remount.
    expect(navigationRef.getRootState()?.routes.map(r => r.name)).toEqual([
      'Tabs',
      'Wallet',
    ]);
    act(() => navigationRef.goBack());
    expect(screen.getByRole('tab', { name: 'Theme' })).toBeTruthy();
  });
});
