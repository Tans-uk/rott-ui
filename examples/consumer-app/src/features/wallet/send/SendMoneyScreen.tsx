import React, { useEffect, useRef } from 'react';

import {
  StackActions,
  useNavigation,
  useRoute,
  type NavigationProp,
  type ParamListBase,
  type RouteProp,
} from '@react-navigation/native';
import { Button, Container, Content, Item } from '@tansuk/rott-ui';

import { useDemo } from '../../../data/store';
import { useText } from '../../../i18n/LanguageProvider';
import type { RootStackParamList } from '../../../navigation/types';
import { FrozenCardAlert } from '../../../ui/FrozenCardAlert';
import { ScreenStatusBar } from '../../../ui/ScreenStatusBar';
import { StepFooter } from '../../../ui/StepFooter';
import { StepHeader } from '../../../ui/StepHeader';
import { tapsThroughKeyboard } from '../../../ui/tapsThroughKeyboard';
import { useSteps } from '../../../ui/useSteps';
import { AmountStep } from './AmountStep';
import { CodeStep } from './CodeStep';
import {
  brokenStep,
  canContinue,
  checkAmount,
  emptyDraft,
  recipient,
  sampleDraft,
  SEND_STEPS,
  type SendDraft,
} from './draft';
import { RecipientStep } from './RecipientStep';
import { ResultStep } from './ResultStep';
import { ReviewStep } from './ReviewStep';
import { StepProblem } from './StepProblem';

/**
 * Send money: (1) who, (2) how much, (3) review, (4) the code, then the result.
 *
 * A thin parent: the step and the draft live in the route's params, where they survive a coat or
 * language change and go with the screen; each step is drawn from the draft alone. Opened at a
 * later step, the steps before it are filled with Jonas Okafor and $40.00. The money moves once,
 * when the code is confirmed.
 */
export function SendMoneyScreen() {
  const texts = useText();
  const t = texts.send;
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const route = useRoute<RouteProp<RootStackParamList, 'SendMoney'>>();
  const steps = useSteps(SEND_STEPS);
  const { step, done, next, restart, goTo } = steps;
  const { state, run } = useDemo();

  const kept = route.params?.draft;
  const first = useRef<SendDraft>(
    kept ?? (step > 1 ? sampleDraft : emptyDraft),
  );
  const draft = kept ?? first.current;
  // Changes in one go, before the screen draws again, build on each other.
  const latest = useRef(draft);
  latest.current = draft;

  // A workflow opened at a later step keeps its filled-in values when the person goes back. The
  // newest draft, as a step may have changed it already: the code step's effects run first.
  useEffect(() => {
    if (!kept && first.current !== emptyDraft) {
      navigation.setParams({ draft: latest.current });
    }
  }, [kept, navigation]);

  const update = (change: Partial<SendDraft>) => {
    latest.current = { ...latest.current, ...change };
    navigation.setParams({ draft: latest.current });
  };

  /**
   * Moves the money, once. Whether there is enough, and whether the card is frozen, is decided by
   * the store on its newest data, not on what this screen last drew: if the money did not move,
   * the person stays on the code step, which then says why.
   */
  const confirm = () => {
    const current = latest.current;
    const amount = checkAmount(current, Number.MAX_SAFE_INTEGER);
    if (
      !canContinue(4, current, Number.MAX_SAFE_INTEGER) ||
      amount.kind !== 'fine'
    ) {
      return;
    }

    const moved = run({
      type: 'sendMoney',
      to: recipient(current),
      amount: amount.cents,
      note: current.note,
      favourite: current.favourite,
    });
    if (!moved) {
      return;
    }
    update({ sent: true });
    next();
  };

  /** A new code: its wait starts when the code step shows it. */
  const sendCode = () => {
    update({ codeSentAt: null });
    next();
  };

  const again = () => {
    latest.current = emptyDraft;
    navigation.setParams({ draft: emptyDraft });
    restart();
  };

  /** Back to the Wallet, without this screen staying in the stack. */
  const finish = () => {
    const inStack = navigation
      .getState()
      ?.routes.some(r => r.name === 'Wallet');
    navigation.dispatch(
      inStack ? StackActions.popTo('Wallet') : StackActions.replace('Wallet'),
    );
  };

  const props = { draft, update };
  // On the review and the code: an earlier step whose values no longer hold, such as an amount
  // the balance cannot cover any more.
  const broken = step > 2 ? brokenStep(step, draft, state.balance) : null;
  // From the review on, the money goes from the Everyday card, which declines while it is frozen.
  const frozen = step > 2 && state.card.frozen;
  const action = [
    { text: t.continue, onPress: next },
    { text: t.continue, onPress: next },
    { text: t.send, onPress: sendCode },
    { text: t.confirm, onPress: confirm },
  ][step - 1];

  return (
    // The Container gives the strip under the status bar the colour of the header.
    <Container noPadding backgroundColor="grey-800">
      <StepHeader title={texts.screens.SendMoney} steps={steps} />
      {done ? (
        <ResultStep draft={draft} onDone={finish} onAgain={again} />
      ) : (
        <>
          {/* The side space is inside the scroll view, so rows such as the quick amounts can
              reach the screen's edges. */}
          {/* The steps' fields sit above contacts, quick amounts and buttons to tap. */}
          <Content
            flex={1}
            scrollEnabled
            noPadding
            backgroundColor="grey-100"
            scrollViewProps={tapsThroughKeyboard}
          >
            <Item
              flex={0}
              paddingHorizontal={16}
              paddingTop={20}
              paddingBottom={24}
              gap={16}
            >
              {broken !== null && (
                <StepProblem broken={broken} draft={draft} onFix={goTo} />
              )}
              {frozen && <FrozenCardAlert text="frozenSend" />}
              {step === 1 && <RecipientStep {...props} />}
              {step === 2 && <AmountStep {...props} />}
              {step === 3 && <ReviewStep {...props} />}
              {step === 4 && <CodeStep {...props} />}
            </Item>
          </Content>
          <StepFooter>
            <Button
              variant="primary"
              size="full"
              disabled={frozen || !canContinue(step, draft, state.balance)}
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
