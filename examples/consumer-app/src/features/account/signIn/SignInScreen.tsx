import React, { useEffect, useRef } from 'react';

import {
  CommonActions,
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
import { Halves } from '../../../ui/Halves';
import { ScreenStatusBar } from '../../../ui/ScreenStatusBar';
import { StepFooter } from '../../../ui/StepFooter';
import { StepHeader } from '../../../ui/StepHeader';
import { tapsThroughKeyboard } from '../../../ui/tapsThroughKeyboard';
import { useSteps } from '../../../ui/useSteps';
import { today } from '../../../data/person';
import { CodeStep } from './CodeStep';
import {
  canContinue,
  emptyDraft,
  sampleDraft,
  SIGN_IN_STEPS,
  type SignInDraft,
} from './draft';
import { NumberStep } from './NumberStep';
import { ProfileStep } from './ProfileStep';
import { SignInDog } from './SignInDog';

/**
 * Sign in: (1) the number and the terms, (2) the code, (3) the person. It ends on Account.
 *
 * A thin parent, as Send money and Checkout: the step and the draft live in the route's params,
 * where they survive a coat or language change and go with the screen. Opened at a later step,
 * the steps before it hold a sample number, the terms accepted and, for the last step, a code.
 * The halves are the dog and the step's form.
 */
export function SignInScreen() {
  const texts = useText();
  const t = texts.signIn;
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const route = useRoute<RouteProp<RootStackParamList, 'SignIn'>>();
  const steps = useSteps(SIGN_IN_STEPS);
  const { step, done, next, goTo } = steps;
  const { run } = useDemo();

  const kept = route.params?.draft;
  const first = useRef<SignInDraft>(
    kept ?? (step > 1 ? sampleDraft(step) : emptyDraft),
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

  const update = (change: Partial<SignInDraft>) => {
    latest.current = { ...latest.current, ...change };
    navigation.setParams({ draft: latest.current });
  };

  const finished = draft.finished;
  // The step functions are new on every render; the effect below reads the current ones.
  const goToStep = useRef(goTo);
  goToStep.current = goTo;
  // Account is opened once, however often the screen draws on its way out.
  const leaving = useRef(false);
  useEffect(() => {
    if (!done || leaving.current) {
      return;
    }
    if (!finished) {
      // Opened past the last step from outside: nobody signed in, so the last step shows.
      goToStep.current(SIGN_IN_STEPS);

      return;
    }
    leaving.current = true;
    // Signed in: on to Account. Sign in, and an Account from before, leave the stack, so
    // neither the back button nor the swipe leads back into the workflow.
    const state = navigation.getState();
    const routes = state.routes.filter(
      r => r.name !== 'SignIn' && r.name !== 'Account',
    );
    navigation.dispatch(
      CommonActions.reset({
        ...state,
        index: routes.length,
        routes: [...routes, { name: 'Account' }],
      }),
    );
  }, [done, finished, navigation]);

  /** Signs the person in, once, with what the store accepts. */
  const create = () => {
    const current = latest.current;
    const day = today();
    if (!canContinue(SIGN_IN_STEPS, current, day)) {
      return;
    }
    const signed = run({
      type: 'signIn',
      name: current.name,
      phone: current.phone,
      born: current.born,
      news: current.news,
      today: day,
    });
    if (!signed) {
      return;
    }
    update({ finished: true });
    next();
  };

  /** A new code: its wait starts when the code step shows it. */
  const sendCode = () => {
    update({ codeSentAt: null });
    next();
  };

  // On the way to Account the last step stays on screen.
  const shown = Math.min(step, SIGN_IN_STEPS);
  const props = { draft, update };
  const action = [
    { text: t.sendCode, onPress: sendCode },
    { text: t.continue, onPress: next },
    { text: t.create, onPress: create },
  ][shown - 1];

  return (
    // The Container gives the strip under the status bar the colour of the header.
    <Container noPadding backgroundColor="grey-800">
      <StepHeader title={texts.screens.SignIn} steps={steps} />
      {/* Each step's field sits above the buttons of the step. */}
      <Content
        flex={1}
        scrollEnabled
        noPadding
        backgroundColor="white"
        scrollViewProps={tapsThroughKeyboard}
      >
        <Halves
          first={<SignInDog step={shown} />}
          second={
            <Item
              flex={0}
              paddingHorizontal={20}
              paddingTop={24}
              paddingBottom={24}
              gap={16}
            >
              {shown === 1 && <NumberStep {...props} />}
              {shown === 2 && <CodeStep {...props} />}
              {shown === 3 && <ProfileStep {...props} />}
            </Item>
          }
        />
      </Content>
      <StepFooter>
        <Button
          variant="primary"
          size="full"
          disabled={done || !canContinue(shown, draft, today())}
          onPress={action.onPress}
        >
          {action.text}
        </Button>
      </StepFooter>
      <ScreenStatusBar over="dark" />
    </Container>
  );
}
