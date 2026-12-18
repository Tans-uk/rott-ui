import React from 'react';

import {
  CheckBoxInput,
  Input,
  Item,
  Label,
  Modal,
  Pressable,
} from '@tansuk/rott-ui';

import { useText } from '../../../i18n/LanguageProvider';
import { FIELD_BORDER, fieldLabel } from '../../../ui/fieldLabel';
import { PHONE_DIGITS, phoneMissing } from '../../../data/person';
import { StepTitle } from './StepTitle';
import type { StepProps } from './stepProps';
import { TermsSheet } from './TermsSheet';

/** The id of the terms sheet in the library's modal stack. */
const TERMS_SHEET = 6401;

/**
 * The library's phone field writes Turkish numbers: a fixed 0, then ten digits as
 * 0(555) 010 20 30. It hands over "0" and the digits after it, which never start with another 0,
 * and drops a +90, 0090, 90 or 0 in front of a number pasted or autofilled whole; a 90 typed by
 * hand goes once the number runs past ten digits. The draft keeps the digits after the 0.
 */
const digitsOf = (text: string) =>
  text.replace(/\D/g, '').slice(1, PHONE_DIGITS + 1);

/** Step 1: the phone number, the terms, and a way to read them. */
export function NumberStep({ draft, update }: StepProps) {
  const t = useText().signIn;
  const missing = phoneMissing(draft.phone);

  const openTerms = () => {
    const close = () => Modal.hideModal(TERMS_SHEET);
    Modal.showModal({
      id: TERMS_SHEET,
      height: 'auto',
      backgroundColor: 'white',
      onClose: close,
      children: <TermsSheet onClose={close} />,
    });
  };

  return (
    <>
      <StepTitle title={t.numberTitle} text={t.numberText} />
      <Item flex={0} gap={6}>
        <Input
          name="phone"
          type="phone"
          // The contacts button would open the phone's real address book.
          selectContacts={false}
          label={fieldLabel(t.phone)}
          accessibilityLabel={t.phone}
          leftIcon={{ name: 'about-phone' }}
          border={FIELD_BORDER}
          value={draft.phone ? `0${draft.phone}` : ''}
          onChangeText={text => update({ phone: digitsOf(text) })}
        />
        {/* What is still missing, as the field cannot say it. */}
        <Label
          flex={0}
          variant="neutral-alpha-900"
          fontSize={14}
          accessibilityLiveRegion="polite"
        >
          {draft.phone.length > 0 && missing > 0
            ? t.phoneMissing(missing)
            : t.phoneHint}
        </Label>
      </Item>
      {/*
        The checkbox on its own, as in Send money: through `Input` it would sit on a white strip.
        The library gives it no role and no state, so they are passed here.
      */}
      <CheckBoxInput
        name="terms"
        theme="light"
        size="md"
        minHeight={44}
        justifyContentCenter
        description={t.terms}
        accessibilityRole="checkbox"
        accessibilityLabel={t.terms}
        accessibilityState={{ checked: draft.terms }}
        checked={draft.terms}
        onCheckChange={terms => update({ terms })}
      />
      {/* In a row, so the link is as wide as its words. */}
      <Item flex={0} row marginTop={-12}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.readTerms}
          flex={0}
          minHeight={44}
          justifyContentCenter
          onPress={openTerms}
        >
          <Label flex={0} variant="primary" fontSize={14} fontFamily="bold">
            {t.readTerms}
          </Label>
        </Pressable>
      </Item>
    </>
  );
}
