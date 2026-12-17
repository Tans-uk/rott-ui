import React from 'react';

import {
  Avatar,
  CommonItem,
  CommonItemGroup,
  EmptyState,
  Icon,
  Input,
  Item,
  Label,
  TabWidget,
} from '@tansuk/rott-ui';

import type { Contact } from '../../../data/seed';
import { useDemo } from '../../../data/store';
import { useText } from '../../../i18n/LanguageProvider';
import { fieldLabel } from '../../../ui/fieldLabel';
import { matches } from '../../../ui/search';
import { SpokenRow } from '../../../ui/SpokenRow';
import { FIELD_BORDER } from './fields';
import type { StepProps } from './stepProps';

const ways = ['contacts', 'iban'] as const;

function ContactRow({
  contact,
  chosen,
  onChoose,
}: {
  contact: Contact;
  chosen: boolean;
  onChoose(): void;
}) {
  const texts = useText();
  const note = texts.seed.contactNote[contact.note];
  // The star is seen; screen readers hear "Favourite" after the name.
  const label = [
    contact.name,
    contact.favourite ? texts.send.favouriteMark : null,
    note,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <SpokenRow label={label} checked={chosen} onActivate={onChoose}>
      <CommonItem
        paddingVertical={12}
        leftIcon={<Avatar name={contact.name} tone={contact.tone} size="md" />}
        title={
          <Item flex={0} row flexWrap="wrap" alignItemsCenter gap={6}>
            <Label flex={0} variant="grey-900" fontSize="md" fontWeight={600}>
              {contact.name}
            </Label>
            {contact.favourite && (
              <Icon
                testID="favourite-star"
                name="star-fill"
                width={16}
                height={16}
                variant="primary"
              />
            )}
          </Item>
        }
        subTitle={{
          text: note,
          fontSize: 'sm',
          fontWeight: 400,
          fontFamily: 'regular',
          marginTop: 2,
          variant: 'neutral-alpha-900',
        }}
        showSelected
        selectedPosition="right"
        selectedIconType="radio"
        selected={chosen}
        onPress={onChoose}
      />
    </SpokenRow>
  );
}

/**
 * The contacts, searched by any part of the name; a contact is chosen with one tap. Favourites
 * come first, each group in the order the contacts were added.
 */
function Contacts({ draft, update }: StepProps) {
  const t = useText().send;
  const { contacts } = useDemo().state;
  const found = contacts.filter(c => matches(c.name, draft.query));
  const shown = [
    ...found.filter(c => c.favourite),
    ...found.filter(c => !c.favourite),
  ];

  return (
    <>
      <Input
        name="search"
        type="default"
        placeholder={t.search}
        accessibilityLabel={t.search}
        leftIcon={{ name: 'search' }}
        border={FIELD_BORDER}
        value={draft.query}
        onChangeText={query => update({ query })}
      />
      {shown.length > 0 ? (
        <CommonItemGroup inset>
          {shown.map(contact => (
            <ContactRow
              key={contact.name}
              contact={contact}
              chosen={draft.contact === contact.name}
              onChoose={() => update({ contact: contact.name })}
            />
          ))}
        </CommonItemGroup>
      ) : (
        <EmptyState
          size="inline"
          icon="search"
          paddingVertical={24}
          title={
            <Label
              flex={0}
              variant="grey-900"
              fontSize={16}
              fontFamily="bold"
              textCenter
            >
              {t.noMatch}
            </Label>
          }
        />
      )}
    </>
  );
}

/** An IBAN in the library's field, and the name of the account holder. */
function Iban({ draft, update }: StepProps) {
  const t = useText().send;

  return (
    <Item flex={0} gap={4}>
      <Input
        name="iban"
        type="iban"
        label={fieldLabel(t.iban)}
        accessibilityLabel={t.iban}
        leftIcon={{ name: 'banking' }}
        border={FIELD_BORDER}
        value={draft.iban}
        onChangeText={iban => update({ iban })}
      />
      <Label flex={0} variant="neutral-alpha-900" fontSize={14} marginTop={4}>
        {t.ibanHint}
      </Label>
      <Input
        name="holder"
        type="default"
        label={fieldLabel(t.holder)}
        placeholder={t.holderPlaceholder}
        accessibilityLabel={t.holder}
        autoCapitalize="words"
        autoComplete="off"
        maxLength={60}
        leftIcon={{ name: 'user' }}
        border={FIELD_BORDER}
        value={draft.holder}
        onChangeText={holder => update({ holder })}
      />
    </Item>
  );
}

/** Step 1: who gets the money, a contact or an IBAN with its account holder. */
export function RecipientStep(props: StepProps) {
  const t = useText().send;
  const { draft, update } = props;

  return (
    <>
      <TabWidget
        flex={0}
        variant="segmented"
        titles={[t.contacts, t.iban]}
        index={ways.indexOf(draft.how)}
        onTabChange={index => update({ how: ways[index] })}
      />
      {draft.how === 'contacts' ? <Contacts {...props} /> : <Iban {...props} />}
    </>
  );
}
