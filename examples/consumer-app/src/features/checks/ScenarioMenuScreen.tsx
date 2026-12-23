import React, { useState, type ComponentType } from 'react';

import { Pressable, StyleSheet, Text, View } from 'react-native';

import { usePreventRemove } from '@react-navigation/native';
import {
  Button,
  Container,
  Content,
  Header,
  Item,
  Label,
} from '@tansuk/rott-ui';

import { BackButton } from '../../ui/BackButton';
import { ScreenStatusBar } from '../../ui/ScreenStatusBar';

import { AvatarScenariosScreen } from './avatar-scenarios';
import { AlertScenariosScreen } from './alert-scenarios';
import { AlertDialogScenariosScreen } from './alert-dialog-scenarios';
import EntryScreen from './auth/components/EntryScreen';
import { ButtonContractScreen } from './button-contract';
import { ChipScenariosScreen } from './chip-scenarios';
import { CommonItemScenariosScreen } from './common-item-scenarios';
import { DuoScenariosScreen } from './duo-scenarios';
import { ModalScenariosScreen } from './modal-scenarios';
import { OtpInputScenariosScreen } from './otp-input-scenarios';
import { TextAreaScenariosScreen } from './text-area-scenarios';
import { TabWidgetScenariosScreen } from './tab-widget-scenarios';
import { ToggleRowScenariosScreen } from './toggle-row-scenarios';

/**
 * Manual device checks. Each screen puts the cases of one change on screen, with the expected
 * result next to each case, so they can be checked by eye on a simulator or a phone. The unit
 * tests stay the gate; run the screens that cover the components a change touched.
 *
 * To add a screen: create it under src/features/checks/<name>, then add an entry below.
 */
interface Scenario {
  key: string;
  title: string;
  description: string;
  Screen: ComponentType;
  /** The screen has a way back of its own, so the floating button, which covers its bars, is left out. */
  hasOwnBack?: boolean;
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  back: {
    position: 'absolute',
    right: 16,
    bottom: 40,
    // A touch target of at least 44 points; the label grows it with large text.
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  backText: { color: 'white', fontSize: 15 },
});

const scenarios: Scenario[] = [
  {
    key: 'entry',
    title: 'Entry screen',
    description: 'A sample screen built from the library components.',
    Screen: EntryScreen,
  },
  {
    key: 'button-contract',
    title: 'Button contract',
    description:
      'Border and colour props on Button variants (issues #8 and #9).',
    Screen: ButtonContractScreen,
  },
  {
    key: 'alert-dialog-scenarios',
    title: 'AlertDialog and Modal: same-tick show and hide',
    description:
      'What AlertDialog.show() resolves to when a modal is closed in the same tick, and how hides stack.',
    Screen: AlertDialogScenariosScreen,
  },
  {
    key: 'otp-input',
    title: 'OTP input',
    description:
      'Input type="otp": length, characters, masking, error, sizing, disabled and blurOnComplete.',
    Screen: OtpInputScenariosScreen,
  },
  {
    key: 'text-area',
    title: 'Text area and label inset',
    description:
      'Input multiline (rows, growth, maxHeight, icons), label inset, and Content scrollViewProps.',
    Screen: TextAreaScenariosScreen,
  },
  {
    key: 'chip',
    title: 'Chip and ChipGroup',
    description:
      'Single and multiple selection, appearances, sizes, counts, remove, disabled, wrapping and scrolling to the selected chip.',
    Screen: ChipScenariosScreen,
  },
  {
    key: 'tab-widget',
    title: 'TabWidget',
    description:
      'Segmented variant in each appearance and tone, scrolling bar, controlled index filter, pager and plain modes.',
    Screen: TabWidgetScenariosScreen,
  },
  {
    key: 'alert',
    title: 'Alert',
    description:
      'Legacy bar, soft and solid tones, title, action, close button, auto-dismiss and screen reader announcement.',
    Screen: AlertScenariosScreen,
  },
  {
    key: 'toggle-row',
    title: 'ToggleRow',
    description:
      'Plain, description, locked with and without a label, disabled, switch-only press, grouped settings list and ToggleInput.',
    Screen: ToggleRowScenariosScreen,
  },
  {
    key: 'modal',
    title: 'Modal sheet options',
    description:
      'Default sheet, sheetRadius with a decorative pill handle, pill with slideToClose, and slideToClose with the handle hidden.',
    Screen: ModalScenariosScreen,
  },
  {
    key: 'common-item',
    title: 'CommonItem and CommonItemGroup',
    description:
      'Title only, subtitle and description, left icon and avatar, trailing text, chevron, badges below and on the right, radio and check selection, selectionDisabled and grouped lists.',
    Screen: CommonItemScenariosScreen,
  },
  {
    key: 'avatar',
    title: 'Avatar',
    description:
      'Initials (one, two and Turkish names), sizes, tones, placeholder icon, photo, failed photo fallback and colour overrides.',
    Screen: AvatarScenariosScreen,
  },
  {
    key: 'iphone-duo',
    title: 'iPhone Duo',
    description:
      'Header, BottomMenu and TwoPane on one screen, with a sheet, a dialog, an action menu, a select sheet and a toast. For every posture of the phone, and an ordinary screen on any other.',
    Screen: DuoScenariosScreen,
    hasOwnBack: true,
  },
];

export default function ScenarioMenuScreen() {
  const [selected, setSelected] = useState<Scenario | null>(null);

  // The Android back button and the back swipe close an open scenario before they leave the menu.
  usePreventRemove(selected !== null, () => setSelected(null));

  if (selected) {
    const { Screen, hasOwnBack } = selected;

    return (
      <View style={styles.fill}>
        <Screen />
        {/* After the scenario, so it mounts after the scenario's own Container. */}
        <ScreenStatusBar key={selected.key} over="dark" />
        {!hasOwnBack && (
          <Pressable
            testID="scenario-back-button"
            accessibilityRole="button"
            accessibilityLabel="Back to scenarios"
            style={styles.back}
            onPress={() => setSelected(null)}
          >
            <Text style={styles.backText}>‹ Scenarios</Text>
          </Pressable>
        )}
      </View>
    );
  }

  return (
    <Container>
      <Header title="Library checks" leftElement={<BackButton />} />
      <Content flex={1} scrollEnabled paddingHorizontal={16}>
        <Item marginTop={16} marginBottom={8}>
          <Label variant="white" fontSize="lg" fontFamily="medium">
            Scenarios
          </Label>
        </Item>

        {scenarios.map(scenario => (
          <Item key={scenario.key} marginTop={12}>
            <Button
              variant="primary"
              testID={`scenario-${scenario.key}`}
              onPress={() => setSelected(scenario)}
            >
              {scenario.title}
            </Button>
            <Label variant="grey-200" fontSize="xs">
              {scenario.description}
            </Label>
          </Item>
        ))}
      </Content>
      <ScreenStatusBar over="dark" />
    </Container>
  );
}
