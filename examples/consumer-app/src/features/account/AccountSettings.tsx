import React from 'react';

import { Linking } from 'react-native';

import {
  Button,
  CommonItem,
  CommonItemGroup,
  Modal,
  Notification,
  ToggleRow,
} from '@tansuk/rott-ui';

import { useDemo } from '../../data/store';
import { useLanguage, useText } from '../../i18n/LanguageProvider';
import { useOpen } from '../../navigation/useOpen';
import { GroupTitle } from '../../ui/GroupTitle';
import { SpokenRow } from '../../ui/SpokenRow';
import { LanguageSheet } from './LanguageSheet';

/** The library's docs. */
export const DOCS = 'https://docs-rottui.tansuk.dev';
/** The id of the language sheet in the library's modal stack. */
const LANGUAGE_SHEET = 6402;

interface LinkRowProps {
  title: string;
  /** What a screen reader says, when it is more than the title. */
  label?: string;
  icon: 'location' | 'credit-card' | 'help';
  trailing?: string;
  onPress(): void;
}

/** A row that leads somewhere: one button for screen readers, the row itself for a tap. */
function LinkRow({ title, label, icon, trailing, onPress }: LinkRowProps) {
  return (
    <SpokenRow
      label={label ?? (trailing ? `${title}, ${trailing}` : title)}
      onActivate={onPress}
    >
      <CommonItem
        minHeight={56}
        leftIcon={{
          name: icon,
          variant: 'grey-900',
          // Help is drawn with strokes only: filled, its circle hides the question mark.
          ...(icon === 'help'
            ? { mode: 'stroke' as const, strokeWidth: 2 }
            : null),
        }}
        title={{ text: title, fontSize: 'md', fontWeight: 600 }}
        trailingText={
          trailing
            ? { text: trailing, fontSize: 'md', fontWeight: 600 }
            : undefined
        }
        showChevron
        onPress={onPress}
      />
    </SpokenRow>
  );
}

/**
 * The second half of Account: the alerts, kept in the store; the language, Cards and the docs;
 * and signing out, which the screen asks about first.
 */
export function AccountSettings({ onSignOut }: { onSignOut(): void }) {
  const t = useText().account;
  const { language, setLanguage } = useLanguage();
  const { state, dispatch } = useDemo();
  const open = useOpen();
  const { alerts } = state;

  const openLanguages = () => {
    const close = () => Modal.hideModal(LANGUAGE_SHEET);
    Modal.showModal({
      id: LANGUAGE_SHEET,
      height: 'auto',
      backgroundColor: 'white',
      onClose: close,
      children: (
        <LanguageSheet
          chosen={language}
          onPick={picked => {
            close();
            // The library remounts in the new language; the screen and its place are kept.
            setLanguage(picked);
          }}
          onClose={close}
        />
      ),
    });
  };

  const openDocs = () => {
    Linking.openURL(DOCS).catch(() =>
      Notification.warning(
        t.helpFailed,
        t.helpFailedText(DOCS.replace(/^https:\/\//, '')),
      ),
    );
  };

  return (
    <>
      <GroupTitle>{t.alerts}</GroupTitle>
      <CommonItemGroup inset>
        <ToggleRow
          title={t.payments}
          description={t.paymentsHint}
          leftIcon={{ name: 'notification' }}
          checked={alerts.payments}
          onToggle={on => dispatch({ type: 'setAlert', key: 'payments', on })}
        />
        <ToggleRow
          title={t.haptics}
          leftIcon={{ name: 'vibrate-mode' }}
          checked={alerts.haptics}
          onToggle={on => dispatch({ type: 'setAlert', key: 'haptics', on })}
        />
        <ToggleRow
          title={t.signInAlerts}
          leftIcon={{ name: 'lock' }}
          checked
          locked
          lockedLabel={t.required}
        />
      </CommonItemGroup>
      <GroupTitle>{t.general}</GroupTitle>
      <CommonItemGroup inset>
        <LinkRow
          title={t.language}
          icon="location"
          trailing={t.languageName[language]}
          onPress={openLanguages}
        />
        <LinkRow
          title={t.cards}
          icon="credit-card"
          onPress={() => open('Cards')}
        />
        <LinkRow
          title={t.help}
          label={t.helpSpoken}
          icon="help"
          onPress={openDocs}
        />
      </CommonItemGroup>
      <Button variant="primary-outline" size="full" onPress={onSignOut}>
        {t.signOut}
      </Button>
    </>
  );
}
