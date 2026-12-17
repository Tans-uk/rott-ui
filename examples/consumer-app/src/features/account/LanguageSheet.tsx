import React from 'react';

import { CommonItem, Icon, Item, Label, Pressable } from '@tansuk/rott-ui';

import { useText } from '../../i18n/LanguageProvider';
import type { Language } from '../../i18n/LanguageProvider';
import { SpokenRow } from '../../ui/SpokenRow';

const languages: Language[] = ['en', 'tr'];

interface LanguageSheetProps {
  chosen: Language;
  /** Called with the language picked; the sheet goes with the remount that follows. */
  onPick(language: Language): void;
  onClose(): void;
}

/** The sheet of languages, each written in its own words, one chosen. */
export function LanguageSheet({ chosen, onPick, onClose }: LanguageSheetProps) {
  const t = useText().account;

  return (
    <Item flex={0} paddingHorizontal={16} paddingTop={12} paddingBottom={24}>
      <Item flex={0} row alignItemsCenter justifyContentSpaceBetween>
        <Label
          flex={0}
          variant="grey-900"
          fontSize={18}
          fontFamily="bold"
          accessibilityRole="header"
        >
          {t.language}
        </Label>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.close}
          flex={0}
          width={44}
          height={44}
          justifyContentCenter
          alignItemsCenter
          onPress={onClose}
        >
          <Icon name="remove-big" width={20} height={20} variant="grey-900" />
        </Pressable>
      </Item>
      {languages.map(language => {
        const label = t.languageName[language];

        return (
          <SpokenRow
            key={language}
            label={label}
            checked={language === chosen}
            onActivate={() => onPick(language)}
          >
            <CommonItem
              // Outside a group a row is grey-200 by default; here it is part of the white sheet.
              backgroundColor="transparent"
              minHeight={56}
              paddingHorizontal={0}
              title={{ text: label, fontSize: 'md', fontWeight: 400 }}
              showSelected
              selectedPosition="right"
              selectedIconType="radio"
              selected={language === chosen}
              onPress={() => onPick(language)}
            />
          </SpokenRow>
        );
      })}
    </Item>
  );
}
