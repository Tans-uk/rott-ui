import React, { useLayoutEffect, useRef, useState } from 'react';

import { Input, Item, Label, Pressable, useTimer } from '@tansuk/rott-ui';

import { useText } from '../i18n/LanguageProvider';
import { fieldLabel } from './fieldLabel';

/** Digits in a code. */
export const CODE_LENGTH = 6;
/** Seconds until a new code can be sent. */
const WAIT = 90;

/**
 * Whole seconds of the wait still to go for a code sent at `sentAt`: none once it ran out, and
 * never more than the whole wait, even when the phone's clock has moved back since.
 */
const leftOf = (sentAt: number) =>
  Math.min(WAIT, Math.max(0, WAIT - Math.floor((Date.now() - sentAt) / 1000)));

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

interface CodeEntryProps {
  /** Called with the code once its sixth digit is typed. */
  onComplete?: (code: string) => void;
  /** The code so far, for a screen that keeps it; without it the field keeps its own. */
  value?: string;
  onChangeText?: (code: string) => void;
  /** Where the code went, in place of "We sent a six-digit code to your phone." */
  sent?: string;
  /**
   * When the code was sent (`Date.now()`), for a screen that keeps it, so the wait for a new
   * code goes on after a remount. Without it the wait starts now, and `onSent` reports when.
   */
  sentAt?: number | null;
  /** Called with the moment a code is sent: when this first shows without one, and on a resend. */
  onSent?: (at: number) => void;
}

/**
 * A six-digit code: the library's code field, a note that any six digits work, and a 90-second
 * timer, after which a new code can be sent. Sending one starts the timer again and clears the
 * field. The timer is the library's `useTimer`, which stops when this goes away; it counts from
 * `sentAt`, so a remount (a coat or language change) goes on with the same wait.
 */
export function CodeEntry({
  onComplete,
  value,
  onChangeText,
  sent,
  sentAt,
  onSent,
}: CodeEntryProps) {
  const t = useText().code;
  const [own, setOwn] = useState('');
  const code = value ?? own;
  const { time, start, restart, reset, setTime } = useTimer(WAIT);
  // What the screen kept when this appeared; the wait then counts on its own. Set before the
  // first paint, so a remount never shows a full wait for a moment.
  const opening = useRef({ sentAt, onSent });

  useLayoutEffect(() => {
    const kept = opening.current.sentAt;
    if (kept === undefined || kept === null) {
      opening.current.onSent?.(Date.now());
      start();

      return;
    }
    const left = leftOf(kept);
    if (left > 0) {
      setTime(left);
      start();
    } else {
      reset();
    }
  }, [start, setTime, reset]);

  const change = (next: string) => {
    setOwn(next);
    onChangeText?.(next);
  };

  const resend = () => {
    change('');
    onSent?.(Date.now());
    restart();
  };

  return (
    <Item flex={0} gap={16}>
      <Label flex={0} variant="grey-900" fontSize={16}>
        {`${sent ?? t.sent} ${t.anyDigits}`}
      </Label>
      <Input
        name="code"
        type="otp"
        length={CODE_LENGTH}
        label={fieldLabel(t.label)}
        accessibilityLabel={t.label}
        value={code}
        onChangeText={change}
        onComplete={onComplete}
      />
      <Item
        flex={0}
        row
        alignItemsCenter
        justifyContentSpaceBetween
        minHeight={44}
      >
        {time > 0 ? (
          <>
            <Label
              flex={0}
              variant="grey-900"
              fontSize={14}
              accessibilityLabel={t.left(Math.floor(time / 60), time % 60)}
            >
              {t.newCodeIn}
            </Label>
            <Label
              flex={0}
              variant="grey-900"
              fontSize={18}
              fontFamily="bold"
              importantForAccessibility="no"
              accessibilityElementsHidden
            >
              {clock(time)}
            </Label>
          </>
        ) : (
          <>
            <Label flex={0} variant="grey-900" fontSize={14}>
              {t.noCode}
            </Label>
            <Pressable
              flex={0}
              minHeight={44}
              justifyContentCenter
              accessibilityRole="button"
              accessibilityLabel={t.resend}
              onPress={resend}
            >
              <Label flex={0} variant="primary" fontSize={14} fontFamily="bold">
                {t.resend}
              </Label>
            </Pressable>
          </>
        )}
      </Item>
    </Item>
  );
}
