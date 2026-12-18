import React from 'react';

import { FormContainer, Input, Item, Label } from '@tansuk/rott-ui';

import type { ComponentPage } from '../types';

type Theme = 'light' | 'dark';

interface FormContainerState {
  theme: Theme;
}

/** The fields of the form, as the preview draws them and the code writes them. */
const FIELDS = [
  {
    name: 'email',
    type: 'email',
    label: 'Email',
    placeholder: 'you@mail.com',
  },
  {
    name: 'fullName',
    type: 'default',
    label: 'Full name',
    placeholder: 'Mara Lindqvist',
  },
] as const;

/** The label's colour on each theme: dark on the white form, white on the dark one. */
const labelVariant = (theme: Theme) =>
  theme === 'dark' ? ('white' as const) : ('grey-900' as const);

const codeOf = ({ theme }: FormContainerState) =>
  [
    `<FormContainer theme="${theme}">`,
    ...FIELDS.flatMap(field => [
      '  <Input',
      `    name="${field.name}"`,
      `    type="${field.type}"`,
      `    theme="${theme}"`,
      `    label={{text: '${
        field.label
      }', uppercase: false, variant: '${labelVariant(theme)}'}}`,
      `    placeholder="${field.placeholder}"`,
      '  />',
    ]),
    '</FormContainer>',
  ].join('\n');

/** The form the code describes. The fields keep what is typed themselves. */
function Form({ theme }: FormContainerState) {
  return (
    <FormContainer theme={theme}>
      {FIELDS.map(field => (
        <Input
          key={field.name}
          name={field.name}
          type={field.type}
          theme={theme}
          label={{
            text: field.label,
            uppercase: false,
            variant: labelVariant(theme),
          }}
          placeholder={field.placeholder}
        />
      ))}
    </FormContainer>
  );
}

export const formContainerPage: ComponentPage<FormContainerState> = {
  name: 'FormContainer',
  category: 'Data & utility',
  docs: 'form-container',
  summary: 'Wraps a set of inputs on one surface.',
  keywords: ['form', 'fields'],
  tile: {
    span: 1,
    tone: 'secondary',
    render: () => (
      <Item width={112}>
        <FormContainer theme="dark">
          <Item gap={8} paddingHorizontal={8} paddingVertical={6}>
            {[0, 1].map(field => (
              <Item
                key={field}
                height={16}
                borderRadius={4}
                borderWidth={1}
                borderColor="grey-200"
                backgroundColor="white"
              />
            ))}
          </Item>
        </FormContainer>
      </Item>
    ),
  },
  initial: { theme: 'light' },
  controls: [{ label: 'theme', key: 'theme', values: ['light', 'dark'] }],
  // FormContainer has no width of its own; the row the preview stands in gives it one.
  preview: state => (
    <Item width="100%">
      <Form {...state} />
    </Item>
  ),
  code: codeOf,
  examples: [
    {
      title: 'Dark theme',
      render: () => (
        <FormContainer theme="dark">
          <Input
            name="example-email"
            type="email"
            theme="dark"
            label={{ text: 'Email', uppercase: false, variant: 'white' }}
            placeholder="mara@example.com"
            leftIcon={{ name: 'mail' }}
          />
          <Input
            name="example-password"
            type="password"
            theme="dark"
            label={{ text: 'Password', uppercase: false, variant: 'white' }}
            placeholder="8 characters or more"
          />
        </FormContainer>
      ),
    },
    {
      title: 'In a real screen',
      render: () => (
        <Label flex={0} variant="grey-900" fontSize={15}>
          The delivery step of Checkout is one form: a name, an address and a
          note.
        </Label>
      ),
      open: {
        label: 'Open delivery in Checkout',
        screen: 'Checkout',
        params: { step: 2 },
      },
    },
  ],
};
