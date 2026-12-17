import React, { useState } from 'react';

import { StyleSheet } from 'react-native';

import {
  Alert,
  AlertDialog,
  Badge,
  CommonItem,
  CommonItemGroup,
  Container,
  Content,
  Header,
  Item,
  Label,
  Modal,
  ToggleRow,
} from '@tansuk/rott-ui';

import { CardMarkings } from '../../art/CardMarkings';
import { formatShort } from '../../data/money';
import { everyday } from '../../data/seed';
import { useDemo } from '../../data/store';
import { useText } from '../../i18n/LanguageProvider';
import { BackButton } from '../../ui/BackButton';
import { GroupTitle } from '../../ui/GroupTitle';
import { Halves } from '../../ui/Halves';
import { ScreenStatusBar } from '../../ui/ScreenStatusBar';
import { SpokenRow } from '../../ui/SpokenRow';
import { TitleValue } from '../../ui/TitleValue';
import { useCopy } from '../../ui/useCopy';
import { AddCardSheet } from './AddCardSheet';
import { useWalletMenuSpace, WalletMenu } from './WalletMenu';

/** The id of the add-card sheet in the library's modal stack. */
const ADD_CARD_SHEET = 6201;
const styles = StyleSheet.create({
  /** A frozen card fades. */
  frozen: { opacity: 0.65 },
  /** The markings lie across the card's lower right corner. */
  markings: { transform: [{ rotate: '-12deg' }] },
});

/**
 * How far the words printed on the card grow with the system text. It is a picture of a card, the
 * size of one; screen readers hear it as one sentence, whatever the text size.
 */
const CARD_TEXT_LIMIT = 1.3;

/**
 * The Everyday card with the dog's markings; frozen, it fades and the dog sleeps. It carries the
 * name of the person signed in; while nobody is, the demo's own holder.
 */
function EverydayCard({ frozen }: { frozen: boolean }) {
  const t = useText().cards;
  const holder = useDemo().state.user.name || everyday.holder;
  const label = t.cardLabel(everyday.last4, holder, everyday.expires);

  return (
    <Item
      testID="card"
      flex={0}
      height={214}
      borderRadius={22}
      overflowHidden
      backgroundColor="grey-900"
      style={frozen ? styles.frozen : undefined}
      accessible
      accessibilityRole="image"
      accessibilityLabel={frozen ? `${label}, ${t.frozen}` : label}
    >
      <Item absolute right={-34} bottom={-58} style={styles.markings}>
        <CardMarkings size={230} asleep={frozen} />
      </Item>
      <Item
        absolute
        top={0}
        left={0}
        right={0}
        bottom={0}
        paddingHorizontal={20}
        paddingVertical={20}
        justifyContentSpaceBetween
      >
        <Item flex={0} row justifyContentSpaceBetween alignItemsFlexStart>
          <Label
            flex={0}
            variant="white"
            fontSize={16}
            fontFamily="bold"
            maxFontSizeMultiplier={CARD_TEXT_LIMIT}
          >
            {t.cardName}
          </Label>
          {frozen && (
            <Badge label={t.frozen} tone="info" size="md" icon="lock" />
          )}
        </Item>
        <Label
          flex={0}
          variant="white"
          fontSize={22}
          fontFamily="bold"
          letterSpacing={1}
          maxFontSizeMultiplier={CARD_TEXT_LIMIT}
        >
          {`•••• ${everyday.last4}`}
        </Label>
        <Item flex={0} row flexWrap="wrap" gap={14}>
          <Label
            flex={0}
            variant="white"
            fontSize={14}
            fontFamily="bold"
            maxFontSizeMultiplier={CARD_TEXT_LIMIT}
          >
            {holder}
          </Label>
          <Label
            flex={0}
            variant="white"
            fontSize={14}
            fontFamily="bold"
            maxFontSizeMultiplier={CARD_TEXT_LIMIT}
          >
            {everyday.expires}
          </Label>
        </Item>
      </Item>
    </Item>
  );
}

/**
 * The card's settings. Freezing asks first; unfreezing does not. While the card is frozen, online
 * payments and contactless cannot be changed. Payment alerts are always on.
 */
function CardSettings() {
  const t = useText().cards;
  const { state, dispatch } = useDemo();
  const { card } = state;
  const [copied, copy] = useCopy();

  const setCard = (change: Partial<typeof card>) =>
    dispatch({ type: 'setCard', change });

  const toggleFreeze = async () => {
    if (card.frozen) {
      setCard({ frozen: false });

      return;
    }

    const freeze = await AlertDialog.show({
      title: t.freezeTitle,
      text: t.freezeText,
      translate: false,
      buttons: {
        cancelButton: { text: t.cancel, variant: 'primary' },
        confirmButton: {
          text: t.freezeConfirm,
          variant: 'danger',
          closeOnPress: true,
        },
      },
    });
    if (freeze) {
      setCard({ frozen: true });
    }
  };

  const copyNumber = () => copy(everyday.number);
  const limit = t.perDay(formatShort(everyday.limit));

  return (
    <>
      <GroupTitle>{t.settings}</GroupTitle>
      <CommonItemGroup inset>
        <ToggleRow
          testID="freeze"
          title={t.freeze}
          description={t.freezeHint}
          leftIcon={{ name: 'lock' }}
          checked={card.frozen}
          onToggle={toggleFreeze}
        />
        <ToggleRow
          testID="online"
          title={t.online}
          leftIcon={{ name: 'credit-card' }}
          checked={card.online}
          disabled={card.frozen}
          onToggle={online => setCard({ online })}
        />
        <ToggleRow
          testID="contactless"
          title={t.contactless}
          leftIcon={{ name: 'mobile-payment' }}
          checked={card.contactless}
          disabled={card.frozen}
          onToggle={contactless => setCard({ contactless })}
        />
        <ToggleRow
          testID="payment-alerts"
          title={t.alerts}
          leftIcon={{ name: 'notification' }}
          checked
          locked
          lockedLabel={t.required}
        />
      </CommonItemGroup>
      <CommonItemGroup inset>
        <SpokenRow label={`${t.limit}, ${limit}`}>
          <CommonItem
            leftIcon={{ name: 'bill', variant: 'grey-800' }}
            title={<TitleValue title={t.limit} value={limit} />}
          />
        </SpokenRow>
        <SpokenRow
          label={copied ? `${t.copy}, ${t.copied}` : t.copy}
          onActivate={copyNumber}
        >
          <CommonItem
            leftIcon={{
              name: copied ? 'check-circle' : 'copy',
              variant: 'grey-800',
            }}
            title={
              copied ? (
                <TitleValue
                  title={t.copy}
                  value={t.copied}
                  valueLook={{ fontSize: 'sm' }}
                />
              ) : (
                { text: t.copy, fontSize: 'md', fontWeight: 600 }
              )
            }
            onPress={copyNumber}
          />
        </SpokenRow>
      </CommonItemGroup>
    </>
  );
}

/** The cards the person added: the last four digits and the expiry, all the demo keeps. */
function SavedCards() {
  const t = useText().cards;
  const { cards } = useDemo().state;
  if (cards.length === 0) {
    return null;
  }

  return (
    <>
      <GroupTitle>{t.savedCards}</GroupTitle>
      <CommonItemGroup inset>
        {cards.map(card => (
          <SpokenRow
            key={card.id}
            label={`${t.savedCard(card.last4)}, ${t.expiresOn(card.expires)}`}
          >
            <CommonItem
              leftIcon={{ name: 'credit-card', variant: 'grey-800' }}
              title={{
                text: t.savedCard(card.last4),
                fontSize: 'md',
                fontWeight: 600,
              }}
              subTitle={{
                text: t.expiresOn(card.expires),
                fontSize: 'sm',
                fontWeight: 400,
                fontFamily: 'regular',
                marginTop: 2,
                variant: 'neutral-alpha-900',
              }}
            />
          </SpokenRow>
        ))}
      </CommonItemGroup>
    </>
  );
}

/**
 * Cards: the Everyday card and its settings, and below the card the cards added. The plus at the
 * top adds a card in a sheet; once it is added, an alert under the card names its last four digits.
 */
export function CardsScreen() {
  const texts = useText();
  const { card } = useDemo().state;
  const [added, setAdded] = useState<string | null>(null);
  const space = useWalletMenuSpace();

  const openSheet = () => {
    const close = () => Modal.hideModal(ADD_CARD_SHEET);
    Modal.showModal({
      id: ADD_CARD_SHEET,
      height: 'auto',
      backgroundColor: 'white',
      sticksToKeyboard: true,
      onClose: close,
      children: <AddCardSheet onAdded={setAdded} onClose={close} />,
    });
  };

  return (
    // The Container gives the strip under the status bar the colour of the header.
    <Container noPadding backgroundColor="grey-800">
      <Header
        backgroundColor="grey-800"
        paddingHorizontal={8}
        title={texts.screens.Cards}
        leftElement={<BackButton label={texts.cards.back} />}
        rightIcon={{
          name: 'plus',
          alignItemsCenter: true,
          accessibilityLabel: texts.cards.addCard,
          onPress: openSheet,
        }}
      />
      <Content flex={1} scrollEnabled noPadding backgroundColor="grey-100">
        <Item
          flex={0}
          gap={16}
          paddingHorizontal={16}
          paddingTop={20}
          paddingBottom={space}
        >
          <Halves
            first={
              <>
                <EverydayCard frozen={card.frozen} />
                {added && (
                  <Alert
                    size="full"
                    appearance="soft"
                    tone="success"
                    leftIcon={{ name: 'check-circle' }}
                    title={texts.cards.added}
                    text={texts.cards.addedText(added)}
                    onClose={() => setAdded(null)}
                    announce
                  />
                )}
                <SavedCards />
              </>
            }
            second={<CardSettings />}
          />
        </Item>
      </Content>
      <WalletMenu />
      <ScreenStatusBar over="dark" />
    </Container>
  );
}
