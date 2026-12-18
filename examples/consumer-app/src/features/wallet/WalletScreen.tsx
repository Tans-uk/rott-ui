import React, { useState } from 'react';

import {
  Avatar,
  Button,
  CommonItem,
  CommonItemGroup,
  Container,
  Content,
  Header,
  Icon,
  Item,
  Label,
  Pressable,
  TabWidget,
} from '@tansuk/rott-ui';

import { formatMoney } from '../../data/money';
import type { Transaction } from '../../data/seed';
import { useDemo } from '../../data/store';
import { useText } from '../../i18n/LanguageProvider';
import {
  dayText,
  shownAmount,
  spokenTransaction,
  transactionTitle,
} from '../../i18n/seedTexts';
import { useOpen } from '../../navigation/useOpen';
import { Halves } from '../../ui/Halves';
import { ScreenStatusBar } from '../../ui/ScreenStatusBar';
import { SpokenRow } from '../../ui/SpokenRow';
import { TitleValue } from '../../ui/TitleValue';
import { DISPLAY_TEXT_LIMIT, useLargeText } from '../../ui/useLargeText';
import { InboxButton } from './InboxButton';
import { useWalletMenuSpace, WalletMenu } from './WalletMenu';

/** What the balance shows while it is hidden. */
const HIDDEN = '$•••••';

/** The first half: the balance, a button that hides it, and the two ways on. */
function Balance() {
  const [hidden, setHidden] = useState(false);
  const open = useOpen();
  const t = useText().wallet;
  const { balance } = useDemo().state;
  // With large text the two buttons go one under the other: side by side their words are cut.
  const large = useLargeText();

  return (
    <Item
      flex={0}
      backgroundColor="grey-800"
      paddingHorizontal={24}
      paddingTop={8}
      paddingBottom={24}
    >
      {/* Fills the gap the scroll view shows when it is pulled down past the top. */}
      <Item
        absolute
        top={-600}
        left={0}
        right={0}
        height={600}
        backgroundColor="grey-800"
      />
      <Item flex={0} row alignItemsCenter gap={4}>
        <Label flex={0} variant="white" fontSize={14}>
          {t.totalBalance}
        </Label>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={hidden ? t.showBalance : t.hideBalance}
          flex={0}
          width={44}
          height={44}
          justifyContentCenter
          alignItemsCenter
          onPress={() => setHidden(!hidden)}
        >
          <Icon
            name={hidden ? 'eye-disable' : 'eye'}
            width={20}
            height={20}
            variant="white"
          />
        </Pressable>
      </Item>
      <Label
        flex={0}
        variant="white"
        fontFamily="display"
        fontSize={58}
        maxFontSizeMultiplier={DISPLAY_TEXT_LIMIT}
        letterSpacing={-2.5}
        marginTop={2}
        marginBottom={22}
        numberOfLines={1}
        adjustsFontSizeToFit
        accessibilityLabel={hidden ? t.balanceHidden : undefined}
      >
        {hidden ? HIDDEN : formatMoney(balance)}
      </Label>
      <Item flex={0} row={!large} gap={12}>
        <Item flex={large ? 0 : 1}>
          <Button
            variant="primary"
            size={{ width: 'full', height: 'md' }}
            leftIcon={{
              name: 'money-transfer',
              mode: 'stroke',
              strokeWidth: 1.5,
            }}
            onPress={() => open('SendMoney')}
          >
            {t.sendMoney}
          </Button>
        </Item>
        <Item flex={large ? 0 : 1}>
          <Button
            variant="white"
            size={{ width: 'full', height: 'md' }}
            leftIcon={{ name: 'credit-card' }}
            onPress={() => open('Cards')}
          >
            {t.myCards}
          </Button>
        </Item>
      </Item>
    </Item>
  );
}

/** The second line of a row, and the third for a note, in the row's small grey text. */
function SmallLine({ children }: { children: string }) {
  return (
    <Label
      flex={0}
      variant="neutral-alpha-900"
      fontSize="sm"
      fontWeight={400}
      fontFamily="regular"
      marginTop={2}
    >
      {children}
    </Label>
  );
}

function TransactionRow({ transaction }: { transaction: Transaction }) {
  const texts = useText();
  const title = transactionTitle(texts, transaction);
  const day = dayText(texts, transaction.day);

  return (
    <SpokenRow
      testID={`transaction-${transaction.id}`}
      label={spokenTransaction(texts, transaction)}
    >
      <CommonItem
        paddingVertical={12}
        leftIcon={<Avatar name={title} tone={transaction.tone} size="md" />}
        // The amount beside the name, whole; "Pending" below them, never beside the amount.
        title={
          <TitleValue
            title={title}
            value={shownAmount(transaction)}
            valueLook={{ fontWeight: 700 }}
          />
        }
        // The date, and below it the note the person wrote when they sent the money.
        subTitle={
          transaction.note ? (
            <Item flex={0}>
              <SmallLine>{day}</SmallLine>
              <SmallLine>{transaction.note}</SmallLine>
            </Item>
          ) : (
            {
              text: day,
              fontSize: 'sm',
              fontWeight: 400,
              fontFamily: 'regular',
              marginTop: 2,
              variant: 'neutral-alpha-900',
            }
          )
        }
        badge={
          transaction.pending
            ? { label: texts.wallet.pending, tone: 'warning' }
            : undefined
        }
      />
    </SpokenRow>
  );
}

/** The second half: the transactions, filtered by All, Income or Spending. */
function Transactions() {
  const [filter, setFilter] = useState(0);
  const texts = useText();
  const { transactions } = useDemo().state;
  const space = useWalletMenuSpace();
  const { all, income, spending } = texts.wallet.filter;

  const shown = transactions.filter(
    x => filter === 0 || (filter === 1 ? x.amount > 0 : x.amount < 0),
  );

  return (
    <Item
      flex={0}
      gap={16}
      paddingHorizontal={16}
      paddingTop={20}
      paddingBottom={space}
    >
      <TabWidget
        flex={0}
        variant="segmented"
        titles={[all, income, spending]}
        index={filter}
        onTabChange={setFilter}
      />
      <CommonItemGroup inset>
        {shown.map(x => (
          <TransactionRow key={x.id} transaction={x} />
        ))}
      </CommonItemGroup>
    </Item>
  );
}

/**
 * Wallet home: the total balance, which can be hidden, Send money and My cards, and the
 * transactions filtered by All, Income and Spending. The menu at the bottom leads to the Wallet's
 * other places.
 */
export function WalletScreen() {
  const texts = useText();
  const open = useOpen();

  return (
    // The Container gives the strip under the status bar the colour of the header.
    <Container noPadding backgroundColor="grey-800">
      <Header
        backgroundColor="grey-800"
        paddingHorizontal={8}
        title={texts.screens.Wallet}
        leftIcon={{
          name: 'remove-big',
          width: 22,
          height: 22,
          alignItemsCenter: true,
          accessibilityLabel: texts.wallet.backToApps,
          onPress: () => open('Tabs', { screen: 'Apps' }),
        }}
        rightElement={<InboxButton />}
      />
      <Content flex={1} scrollEnabled noPadding backgroundColor="grey-100">
        <Halves first={<Balance />} second={<Transactions />} />
      </Content>
      <WalletMenu />
      <ScreenStatusBar over="dark" />
    </Container>
  );
}
