import React, { useEffect, useState } from 'react';

import { Input, Item, Label, Pressable, useTimer } from '@tansuk/rott-ui';

import { useText } from '../i18n/LanguageProvider';
import { fieldLabel } from './fieldLabel';

/** Digits in a code. */
export const CODE_LENGTH = 6;
/** Seconds until a new code can be sent. */
const WAIT = 90;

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
}

/**
 * A six-digit code: the library's code field, a note that any six digits work, and a 90-second
 * timer, after which a new code can be sent. Sending one starts the timer again and clears the
 * field. The timer is the library's `useTimer`, which stops when this goes away.
 */
export function CodeEntry({
  onComplete,
  value,
  onChangeText,
  sent,
}: CodeEntryProps) {
  const t = useText().code;
  const [own, setOwn] = useState('');
  const code = value ?? own;
  const { time, start, restart } = useTimer(WAIT);

  useEffect(() => {
    start();
  }, [start]);

  const change = (next: string) => {
    setOwn(next);
    onChangeText?.(next);
  };

  const resend = () => {
    change('');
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
