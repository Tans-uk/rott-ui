import React, { useEffect, useState } from 'react';

import {
  Input,
  Item,
  Label,
  Pressable,
  useTimer,
  type SelectProps,
} from '@tansuk/rott-ui';

import type { ComponentPage } from '../types';

type InputPageType =
  | 'default'
  | 'default multiline'
  | 'email'
  | 'password'
  | 'phone'
  | 'amount'
  | 'numeric'
  | 'creditCard'
  | 'expireDate'
  | 'cvc'
  | 'iban'
  | 'otp'
  | 'pinPassword'
  | 'plateNumber'
  | 'date'
  | 'select'
  | 'multiSelect'
  | 'checkbox'
  | 'toggle'
  | 'statement';

interface InputState {
  type: InputPageType;
  state: 'default' | 'error' | 'disabled';
}

/** The list the select types draw from. The snippet check declares the same list. */
const cities: SelectProps[] = [
  { label: 'Lisbon', value: 'lisbon' },
  { label: 'Oslo', value: 'oslo' },
  { label: 'Istanbul', value: 'istanbul' },
  { label: 'Toronto', value: 'toronto' },
];

/** Each type's label and placeholder. The checkbox has neither; its words are its description. */
const words: Record<InputPageType, { label?: string; placeholder?: string }> = {
  default: { label: 'Full name', placeholder: 'Mara Lindqvist' },
  'default multiline': { label: 'Note', placeholder: 'Leave at the door' },
  email: { label: 'Email', placeholder: 'you@mail.com' },
  password: { label: 'Password', placeholder: 'At least 8 characters' },
  phone: { label: 'Phone' },
  amount: { label: 'Amount' },
  numeric: { label: 'Quantity', placeholder: '0' },
  creditCard: { label: 'Card number' },
  expireDate: { label: 'Expires' },
  cvc: { label: 'CVC' },
  iban: { label: 'IBAN' },
  otp: { label: 'Code' },
  pinPassword: { label: 'PIN' },
  plateNumber: { label: 'Plate' },
  date: { label: 'Date', placeholder: 'Choose a date' },
  select: { label: 'City', placeholder: 'Choose a city' },
  multiSelect: { label: 'Cities', placeholder: 'Choose cities' },
  checkbox: {},
  toggle: { label: 'Monthly summary' },
  statement: { label: 'Note' },
};

const errors: Partial<Record<InputPageType, string>> = {
  email: 'Enter a full email address',
  phone: 'Use ten digits',
  creditCard: 'Check the card number',
  otp: 'That code has expired',
  iban: 'This IBAN is too short',
  amount: 'Over your balance',
};

const errorOf = (type: InputPageType) =>
  errors[type] ?? 'This field is required';

/** The library's own type: "default multiline" is the default type with `multiline`. */
const libraryType = (type: InputPageType) =>
  type === 'default multiline' ? 'default' : type;

/** The props each type needs beyond the shared ones, as they are written in the code. */
function extraLines(type: InputPageType): string[] {
  switch (type) {
    case 'default multiline':
      return ['  multiline'];
    case 'amount':
      return ['  currencyType="USD"'];
    case 'otp':
      return ['  length={6}'];
    case 'date':
      return ['  mode="date"'];
    case 'select':
    case 'multiSelect':
      return ['  list={cities}'];
    case 'checkbox':
      return [
        '  checked={checked}',
        '  onCheckChange={setChecked}',
        '  description="Keep me signed in"',
      ];
    case 'toggle':
      return ['  checked={checked}', '  onToggle={setChecked}'];
    default:
      return [];
  }
}

/** The otp type and the toggle draw their own frame, so they take no border. */
const hasBorder = (type: InputPageType) => type !== 'otp' && type !== 'toggle';

function code({ type, state }: InputState): string {
  const { label, placeholder } = words[type];
  const error =
    state === 'error'
      ? [
          // A code has no blur-then-check step: its error shows at once.
          ...(type === 'otp' ? [] : ['  onBlur={onBlur}', '  touched']),
          `  errorMessage="${errorOf(type)}"`,
        ]
      : [];

  return [
    '<Input',
    `  name="${libraryType(type)}"`,
    `  type="${libraryType(type)}"`,
    ...(label
      ? [`  label={{text: '${label}', uppercase: false, variant: 'grey-900'}}`]
      : []),
    ...(placeholder ? [`  placeholder="${placeholder}"`] : []),
    ...extraLines(type),
    ...(hasBorder(type)
      ? ["  border={{width: 1, radius: 8, variant: 'grey-200'}}"]
      : []),
    ...error,
    ...(state === 'disabled' ? ['  disabled'] : []),
    '/>',
  ].join('\n');
}

const onBlur = () => {};

/**
 * The field the code describes, prop for prop. The checkbox and the toggle keep whether they are
 * on, as a screen would; the text types keep what is typed themselves.
 */
function InputPreview({ type, state }: InputState) {
  const [checked, setChecked] = useState(false);
  const { label, placeholder } = words[type];
  const shared = {
    name: libraryType(type),
    label: label
      ? { text: label, uppercase: false, variant: 'grey-900' as const }
      : undefined,
    placeholder,
    border: hasBorder(type)
      ? { width: 1, radius: 8, variant: 'grey-200' as const }
      : undefined,
    ...(state === 'error'
      ? {
          ...(type === 'otp' ? {} : { onBlur, touched: true }),
          errorMessage: errorOf(type),
        }
      : {}),
    disabled: state === 'disabled' || undefined,
  };

  const field = () => {
    switch (type) {
      case 'default multiline':
        return <Input {...shared} type="default" multiline />;
      case 'amount':
        return <Input {...shared} type="amount" currencyType="USD" />;
      case 'otp':
        return <Input {...shared} type="otp" length={6} />;
      case 'date':
        return <Input {...shared} type="date" mode="date" />;
      case 'select':
        return <Input {...shared} type="select" list={cities} />;
      case 'multiSelect':
        return <Input {...shared} type="multiSelect" list={cities} />;
      case 'checkbox':
        return (
          <Input
            {...shared}
            type="checkbox"
            checked={checked}
            onCheckChange={setChecked}
            description="Keep me signed in"
          />
        );
      case 'toggle':
        return (
          <Input
            {...shared}
            type="toggle"
            checked={checked}
            onToggle={setChecked}
          />
        );
      default:
        return <Input {...shared} type={type} />;
    }
  };

  return (
    <Item flex={0} width="100%">
      {field()}
    </Item>
  );
}

/** Seconds until a new code can be asked for. */
const WAIT = 30;

/**
 * An otp field and the library's `useTimer`: a new code can be asked for once the timer has run
 * out, which starts it again and clears the field.
 */
function CodeWithTimer() {
  const [code, setCode] = useState('');
  const { time, start, restart } = useTimer(WAIT);

  useEffect(() => {
    start();
  }, [start]);

  return (
    <Item flex={0} gap={12}>
      <Label flex={0} variant="grey-900" fontSize={15}>
        The otp type completes by itself on the last digit.
      </Label>
      <Input
        name="example-code"
        type="otp"
        length={6}
        accessibilityLabel="Code"
        value={code}
        onChangeText={setCode}
      />
      {time > 0 ? (
        <Label flex={0} variant="neutral-alpha-900" fontSize={15}>
          {`Send a new code in 0:${String(time).padStart(2, '0')}`}
        </Label>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Send a new code"
          flex={0}
          height={44}
          justifyContentCenter
          onPress={() => {
            setCode('');
            restart();
          }}
        >
          <Label flex={0} variant="primary" fontSize={15} fontFamily="bold">
            Send a new code
          </Label>
        </Pressable>
      )}
    </Item>
  );
}

export const inputPage: ComponentPage<InputState> = {
  name: 'Input',
  category: 'Input',
  docs: 'input',
  summary:
    'One component, nineteen types. Each brings its own keyboard, mask and validation.',
  keywords: [
    'text field',
    'otp',
    'iban',
    'card',
    'password',
    'select',
    'date',
    'checkbox',
    'toggle',
  ],
  tile: {
    span: 2,
    tone: 'grey-900',
    render: () => (
      <Item flex={0} width={240}>
        <Input
          name="tile-email"
          accessibilityLabel="Email"
          type="email"
          leftIcon={{ name: 'mail' }}
          border={{ width: 1, radius: 8, variant: 'grey-200' }}
          defaultValue="you@mail.com"
        />
      </Item>
    ),
  },
  initial: { type: 'email', state: 'default' },
  controls: [
    {
      label: 'type',
      key: 'type',
      values: [
        'default',
        'default multiline',
        'email',
        'password',
        'phone',
        'amount',
        'numeric',
        'creditCard',
        'expireDate',
        'cvc',
        'iban',
        'otp',
        'pinPassword',
        'plateNumber',
        'date',
        'select',
        'multiSelect',
        'checkbox',
        'toggle',
        'statement',
      ],
    },
    { label: 'state', key: 'state', values: ['default', 'error', 'disabled'] },
  ],
  // A new type starts empty, as a new field would.
  preview: state => <InputPreview key={state.type} {...state} />,
  code,
  setup: [
    "import type { SelectProps } from '@tansuk/rott-ui';",
    '',
    'const cities: SelectProps[] = [',
    ...cities.map(
      city => `  { label: '${city.label}', value: '${city.value}' },`,
    ),
    '];',
    'declare const checked: boolean;',
    'declare function setChecked(checked: boolean): void;',
    'declare function onBlur(): void;',
  ].join('\n'),
  examples: [
    {
      title: 'Icons on either side',
      render: () => (
        <Item flex={0} gap={12}>
          <Input
            name="example-search"
            type="default"
            placeholder="Search branches"
            accessibilityLabel="Search branches"
            leftIcon={{ name: 'search' }}
            border={{ width: 1, radius: 8, variant: 'grey-200' }}
          />
          <Input
            name="example-password"
            type="password"
            placeholder="8 characters or more"
            accessibilityLabel="Password"
            leftIcon={{ name: 'lock' }}
            border={{ width: 1, radius: 8, variant: 'grey-200' }}
          />
        </Item>
      ),
    },
    {
      title: 'Card details together',
      render: () => (
        <Item flex={0} gap={12}>
          <Label flex={0} variant="grey-900" fontSize={15}>
            Number, expiry and CVC work as a set in Wallet.
          </Label>
          <Input
            name="example-card"
            type="creditCard"
            label={{
              text: 'Card number',
              uppercase: false,
              variant: 'grey-900',
            }}
            border={{ width: 1, radius: 8, variant: 'grey-200' }}
          />
          <Item flex={0} row gap={12}>
            <Item flex={1}>
              <Input
                name="example-expiry"
                type="expireDate"
                label={{
                  text: 'Expires',
                  uppercase: false,
                  variant: 'grey-900',
                }}
                border={{ width: 1, radius: 8, variant: 'grey-200' }}
              />
            </Item>
            <Item flex={1}>
              <Input
                name="example-cvc"
                type="cvc"
                label={{ text: 'CVC', uppercase: false, variant: 'grey-900' }}
                border={{ width: 1, radius: 8, variant: 'grey-200' }}
              />
            </Item>
          </Item>
        </Item>
      ),
    },
    {
      title: 'Code entry with a timer',
      render: () => <CodeWithTimer />,
    },
  ],
};
