import React, { useLayoutEffect, useRef } from 'react';

import {
  StackActions,
  useNavigation,
  useRoute,
  type NavigationProp,
  type ParamListBase,
  type RouteProp,
} from '@react-navigation/native';
import { Button, Container, Content } from '@tansuk/rott-ui';

import { formatMoney } from '../../../data/money';
import { cartTotals, useDemo } from '../../../data/store';
import { useText } from '../../../i18n/LanguageProvider';
import type { RootStackParamList } from '../../../navigation/types';
import { useOpen } from '../../../navigation/useOpen';
import { emptyCard } from '../../../ui/CardFields';
import { ResultView } from '../../../ui/ResultView';
import { ScreenStatusBar } from '../../../ui/ScreenStatusBar';
import { StepFooter } from '../../../ui/StepFooter';
import { StepHeader } from '../../../ui/StepHeader';
import { tapsThroughKeyboard } from '../../../ui/tapsThroughKeyboard';
import { useSteps } from '../../../ui/useSteps';
import { CartStep } from './CartStep';
import { CheckoutProblem } from './CheckoutProblem';
import { DeliveryStep } from './DeliveryStep';
import {
  brokenStep,
  canContinue,
  CHECKOUT_STEPS,
  savedCardOf,
  startDraft,
  type CheckoutDraft,
} from './draft';
import { PaymentStep } from './PaymentStep';
import type { DraftChange } from './stepProps';

/**
 * Checkout: (1) the cart, (2) the delivery, (3) the payment, then the result.
 *
 * A thin parent, as Send money: the step and the draft live in the route's params, where they
 * survive a coat or language change and go with the screen; the cart is the store's. Opened at a
 * later step from outside, an empty cart is filled with the lead and the bowl. The order is placed
 * once, when Pay is pressed, and only if the store accepts it.
 */
export function CheckoutScreen() {
  const texts = useText();
  const t = texts.checkout;
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const open = useOpen();
  const route = useRoute<RouteProp<RootStackParamList, 'Checkout'>>();
  const steps = useSteps(CHECKOUT_STEPS);
  const { step, done, next, goTo } = steps;
  const { state, run, read } = useDemo();

  const kept = route.params?.draft;
  const first = useRef<CheckoutDraft>(kept ?? startDraft(state.user));
  const draft = kept ?? first.current;
  // Changes in one go, before the screen draws again, build on each other.
  const latest = useRef(draft);
  latest.current = draft;

  // A checkout opened at a later step from outside has something to pay for, and keeps its
  // values when the person goes back. A layout effect, so the sample cart is there before
  // anything is drawn. Opened at the result, it shows an order already placed: nothing is
  // ordered and the cart is left as it is.
  useLayoutEffect(() => {
    if (!kept) {
      if (step > 1 && !done) {
        run({ type: 'sampleCart' });
      }
      navigation.setParams({ draft: first.current });
    }
    // Only when the screen first opens: later the draft is kept and the cart is the person's.
  }, []);

  const update = (change: DraftChange) => {
    const values =
      typeof change === 'function' ? change(latest.current) : change;
    latest.current = { ...latest.current, ...values };
    navigation.setParams({ draft: latest.current });
  };

  /**
   * Places the order, once. Whether the wallet can pay (enough money, a card that is not frozen) is
   * decided by the store on its newest data: if the order was not placed, the person stays on the
   * payment, which then says why.
   */
  const pay = () => {
    const current = latest.current;
    // Every step complete and not paid yet, on the newest cart; the balance and a frozen card are
    // the store's call.
    const now = {
      cart: read().cart,
      balance: Number.MAX_SAFE_INTEGER,
      frozen: false,
      cards: read().cards,
    };
    if (!canContinue(CHECKOUT_STEPS, current, now)) {
      return;
    }
    const saved = savedCardOf(current.pay);
    const placed = run(
      saved !== null
        ? { type: 'placeOrder', pay: 'saved', card: saved, slot: current.slot }
        : {
            type: 'placeOrder',
            pay: current.pay as 'wallet' | 'card',
            slot: current.slot,
          },
    );
    if (!placed) {
      return;
    }
    // The card is not kept once it has paid.
    update({ paid: true, card: emptyCard });
    next();
  };

  /** Back to the Shop, without Checkout or a product page staying in the stack. */
  const toShop = () => {
    const inStack = navigation.getState()?.routes.some(r => r.name === 'Shop');
    navigation.dispatch(
      inStack ? StackActions.popTo('Shop') : StackActions.replace('Shop'),
    );
  };

  const shopState = {
    cart: state.cart,
    balance: state.balance,
    frozen: state.card.frozen,
    cards: state.cards,
  };
  const { total } = cartTotals(state.cart);
  // Opened from outside at a later step with an empty cart: until the sample cart arrives, the
  // steps are not drawn, so nothing shows or announces an empty cart for that one render.
  const waiting = !kept && step > 1 && !done && state.cart.length === 0;
  const broken =
    step > 1 && !waiting ? brokenStep(step, draft, shopState) : null;
  const props = { draft, update };
  const action = [
    { text: t.continue, onPress: next },
    { text: t.continue, onPress: next },
    { text: t.pay(formatMoney(total)), onPress: pay },
  ][step - 1];

  return (
    // The Container gives the strip under the status bar the colour of the header.
    <Container noPadding backgroundColor="grey-800">
      <StepHeader title={texts.screens.Checkout} steps={steps} />
      {done ? (
        <ResultView
          title={t.placed}
          text={t.arrives(texts.seed.slotInSentence[draft.slot])}
          primary={{ text: t.backToShop, onPress: toShop }}
          secondary={{
            text: t.apps,
            onPress: () => open('Tabs', { screen: 'Apps' }),
          }}
          about={draft}
        />
      ) : (
        <>
          <Content
            flex={1}
            scrollEnabled
            noPadding
            paddingHorizontal={16}
            paddingTop={20}
            paddingBottom={24}
            gap={16}
            backgroundColor="grey-100"
            // The delivery and payment fields sit above choices and buttons to tap.
            scrollViewProps={tapsThroughKeyboard}
          >
            {broken !== null && (
              <CheckoutProblem broken={broken} onFix={goTo} />
            )}
            {!waiting && step === 1 && <CartStep onShop={toShop} />}
            {!waiting && step === 2 && <DeliveryStep {...props} />}
            {!waiting && step === 3 && <PaymentStep {...props} />}
          </Content>
          <StepFooter>
            <Button
              variant="primary"
              size="full"
              disabled={waiting || !canContinue(step, draft, shopState)}
              onPress={action.onPress}
            >
              {action.text}
            </Button>
          </StepFooter>
        </>
      )}
      <ScreenStatusBar over="dark" />
    </Container>
  );
}
