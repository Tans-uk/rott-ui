import React from 'react';

import {
  CommonItemGroup,
  Input,
  Item,
  Label,
  ToggleRow,
} from '@tansuk/rott-ui';

import { useText } from '../../../i18n/LanguageProvider';
import { FIELD_BORDER, fieldLabel } from '../../../ui/fieldLabel';
import { PersonAvatar } from '../../../ui/PersonAvatar';
import {
  bornProblem,
  dayOf,
  latestAdultBirthday,
  nameProblem,
  today,
} from '../../../data/person';
import { StepTitle } from './StepTitle';
import type { StepProps } from './stepProps';

/** The earliest day the date field offers. */
const EARLIEST = new Date(1900, 0, 1);

/** The library shows a field's error only once it was left; these errors show at once. */
const shownAtOnce = { touched: true, onBlur: () => undefined };

/**
 * Step 3: the person. Their initials stand in for a photo, the name needs a letter, the date of
 * birth is a calendar day of someone 18 or older, and product news is up to them.
 */
export function ProfileStep({ draft, update }: StepProps) {
  const t = useText().signIn;
  const now = today();
  const name = nameProblem(draft.name);
  const born = bornProblem(draft.born, now);
  const bornError =
    born === 'future'
      ? t.future
      : born === 'young'
        ? t.young
        : born === 'invalid'
          ? t.invalid
          : undefined;
  // The library opens an empty date field at today (DateInput.tsx:35,167) and cannot be told
  // another day; it shows the latest day it allows instead, so the picker opens 18 years back
  // and no day of someone younger can be picked.
  const [year, month, day] = latestAdultBirthday(now)
    .split('-')
    .map(Number) as [number, number, number];

  return (
    <>
      <StepTitle title={t.profileTitle} />
      <Item flex={0} row alignItemsCenter gap={16}>
        <PersonAvatar name={draft.name} size={84} />
        {/* The view takes the row's space and the text wraps inside it. */}
        <Item flex={1}>
          <Label flex={0} variant="grey-900" fontSize={14}>
            {t.initialsHint}
          </Label>
        </Item>
      </Item>
      <Input
        name="name"
        type="default"
        label={fieldLabel(t.name)}
        placeholder={t.namePlaceholder}
        accessibilityLabel={t.name}
        autoCapitalize="words"
        autoComplete="off"
        maxLength={60}
        leftIcon={{ name: 'user' }}
        border={FIELD_BORDER}
        value={draft.name}
        onChangeText={text => update({ name: text })}
        // Nothing typed yet is not an error; spaces or no letter at all are.
        errorMessage={
          draft.name.length > 0 && name !== null ? t.noName : undefined
        }
        {...shownAtOnce}
      />
      <Input
        name="born"
        type="date"
        mode="date"
        label={fieldLabel(t.born)}
        placeholder={t.bornPlaceholder}
        accessibilityLabel={t.born}
        border={FIELD_BORDER}
        // A calendar day, "YYYY-MM-DD", which the library reads on the phone's own clock.
        value={draft.born ?? undefined}
        minimumDate={EARLIEST}
        maximumDate={new Date(year, month - 1, day)}
        onDateChange={date =>
          update({ born: date instanceof Date ? dayOf(date) : null })
        }
        errorMessage={bornError}
        {...shownAtOnce}
      />
      <CommonItemGroup inset>
        <ToggleRow
          title={t.news}
          description={t.newsHint}
          checked={draft.news}
          onToggle={news => update({ news })}
        />
      </CommonItemGroup>
    </>
  );
}
