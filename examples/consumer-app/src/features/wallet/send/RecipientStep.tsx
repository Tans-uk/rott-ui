import React from 'react';

import {
  Avatar,
  CommonItem,
  CommonItemGroup,
  EmptyState,
  Input,
  Item,
  Label,
  TabWidget,
} from '@tansuk/rott-ui';

import type { Contact } from '../../../data/seed';
import { useDemo } from '../../../data/store';
import { useText } from '../../../i18n/LanguageProvider';
import { fieldLabel } from '../../../ui/fieldLabel';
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
  const note = useText().seed.contactNote[contact.note];

  return (
    <SpokenRow
      label={`${contact.name}, ${note}`}
      checked={chosen}
      onActivate={onChoose}
    >
      <CommonItem
        paddingVertical={12}
        leftIcon={<Avatar name={contact.name} tone={contact.tone} size="md" />}
        title={{ text: contact.name, fontSize: 'md', fontWeight: 600 }}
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

/** The contacts, searched by any part of the name; a contact is chosen with one tap. */
function Contacts({ draft, update }: StepProps) {
  const t = useText().send;
  const { contacts } = useDemo().state;
  const query = draft.query.trim().toLocaleLowerCase();
  const shown = contacts.filter(c =>
    c.name.toLocaleLowerCase().includes(query),
  );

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
