import React from 'react';

import {
  CommonItemGroup,
  Icon,
  Input,
  Item,
  Label,
  Modal,
  Pressable,
  ToggleRow,
} from '@tansuk/rott-ui';

import { useText } from '../../../i18n/LanguageProvider';
import { FIELD_BORDER, fieldLabel } from '../../../ui/fieldLabel';
import { SlotSheet } from './SlotSheet';
import type { StepProps } from './stepProps';

/** The id of the delivery-time sheet in the library's modal stack. */
const SLOT_SHEET = 6301;

/**
 * The delivery time, shaped as a field: it shows the slot and opens the sheet that picks one. The
 * library's select field brings a picker of its own, not the sheet of the canvas.
 */
function SlotField({ draft, update }: StepProps) {
  const texts = useText();
  const t = texts.checkout;
  const slot = texts.seed.slot[draft.slot];

  const openSheet = () => {
    const close = () => Modal.hideModal(SLOT_SHEET);
    Modal.showModal({
      id: SLOT_SHEET,
      height: 'auto',
      backgroundColor: 'white',
      onClose: close,
      children: (
        <SlotSheet
          chosen={draft.slot}
          onPick={picked => update({ slot: picked })}
          onClose={close}
        />
      ),
    });
  };

  return (
    <Item flex={0} gap={6}>
      <Label flex={0} variant="grey-900" fontSize={12} fontFamily="bold" letterSpacing={0.5}>
        {t.time}
      </Label>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${t.time}, ${slot}`}
        flex={0}
        row
        alignItemsCenter
        gap={8}
        height={48}
        paddingHorizontal={16}
        borderWidth={FIELD_BORDER.width}
        borderColor={FIELD_BORDER.variant}
        borderRadius={FIELD_BORDER.radius}
        backgroundColor="white"
        onPress={openSheet}
      >
        <Icon name="calendar" width={24} height={24} variant="grey-900" />
        <Label flex={1} variant="grey-900" fontSize={16}>
          {slot}
        </Label>
        <Icon name="arrow-down" width={20} height={20} variant="grey-900" />
      </Pressable>
    </Item>
  );
}

/**
 * Step 2, the delivery: name, address, the time in a sheet, a note, and "Leave it at the door".
 * The form half of Checkout: it draws from the draft alone.
 */
export function DeliveryStep(props: StepProps) {
  const t = useText().checkout;
  const { draft, update } = props;

  return (
    <>
      <Input
        name="name"
        type="default"
        label={fieldLabel(t.name)}
        accessibilityLabel={t.name}
        autoCapitalize="words"
        autoComplete="off"
        maxLength={60}
        leftIcon={{ name: 'user' }}
        border={FIELD_BORDER}
        value={draft.name}
        onChangeText={name => update({ name })}
      />
      <Input
        name="address"
        type="default"
        label={fieldLabel(t.address)}
        placeholder={t.addressPlaceholder}
        accessibilityLabel={t.address}
        autoComplete="off"
        maxLength={80}
        leftIcon={{ name: 'location' }}
        border={FIELD_BORDER}
        value={draft.address}
        onChangeText={address => update({ address })}
      />
      <SlotField {...props} />
      <Input
        name="note"
        type="default"
        label={fieldLabel(t.note)}
        placeholder={t.notePlaceholder}
        accessibilityLabel={t.note}
        multiline
        rows={2}
        maxLength={80}
        border={FIELD_BORDER}
        value={draft.note}
        onChangeText={note => update({ note })}
      />
      <CommonItemGroup inset>
        <ToggleRow
          title={t.door}
          description={t.doorHint}
          checked={draft.door}
          onToggle={door => update({ door })}
        />
      </CommonItemGroup>
    </>
  );
}
