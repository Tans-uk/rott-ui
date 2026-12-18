import React from 'react';

import { EmptyState, Notification } from '@tansuk/rott-ui';

import { pageToast } from '../template/pageToasts';
import type { ComponentPage } from '../types';

interface EmptyStateState {
  tone: 'primary' | 'neutral' | 'warning' | 'danger';
  actions: 'both' | 'one' | 'none';
}

/**
 * The title and the description are white unless told otherwise: the library draws them for a
 * dark screen. The preview is light, so both say `variant: 'grey-900'`.
 */
const TITLE = 'No matches';
const DESCRIPTION = 'Try a shorter word or clear the filters.';
const ACTION = 'Clear filters';
const LINK = 'Browse everything';

/** What the buttons would do on a real screen. */
const clear = () =>
  pageToast(Notification.info(ACTION, 'The filters would clear here.'));
const browse = () =>
  pageToast(Notification.info(LINK, 'Every product would show here.'));

export const emptyStatePage: ComponentPage<EmptyStateState> = {
  name: 'EmptyState',
  category: 'Display',
  docs: 'empty-state',
  summary: 'Says why a screen is empty and what to do next.',
  keywords: ['empty', 'no results', 'placeholder'],
  tile: {
    span: 1,
    tone: 'grey-100',
    render: () => (
      <EmptyState
        flex={0}
        icon="search"
        iconSize={48}
        size="inline"
        title={{ text: 'Nothing yet', variant: 'grey-900', fontSize: 'md' }}
      />
    ),
  },
  initial: { tone: 'primary', actions: 'both' },
  controls: [
    {
      label: 'tone',
      key: 'tone',
      values: ['primary', 'neutral', 'warning', 'danger'],
    },
    { label: 'actions', key: 'actions', values: ['both', 'one', 'none'] },
  ],
  preview: ({ tone, actions }) => (
    <EmptyState
      icon="search"
      tone={tone}
      title={{ text: TITLE, variant: 'grey-900' }}
      description={{ text: DESCRIPTION, variant: 'grey-900' }}
      action={actions === 'none' ? undefined : { text: ACTION, onPress: clear }}
      secondaryAction={
        actions === 'both' ? { text: LINK, onPress: browse } : undefined
      }
    />
  ),
  code: ({ tone, actions }) =>
    [
      '<EmptyState',
      '  icon="search"',
      `  tone="${tone}"`,
      `  title={{text: '${TITLE}', variant: 'grey-900'}}`,
      `  description={{text: '${DESCRIPTION}', variant: 'grey-900'}}`,
      ...(actions === 'none'
        ? []
        : [`  action={{text: '${ACTION}', onPress: clear}}`]),
      ...(actions === 'both'
        ? [`  secondaryAction={{text: '${LINK}', onPress: browse}}`]
        : []),
      '/>',
    ].join('\n'),
  setup: [
    'declare function clear(): void;',
    'declare function browse(): void;',
  ].join('\n'),
  examples: [
    {
      title: 'With a bundled image',
      render: () => (
        <EmptyState
          flex={0}
          name="rott-sad"
          width={160}
          height={160}
          title={{
            text: 'Statements are late today',
            variant: 'grey-900',
            fontSize: 'lg',
          }}
        />
      ),
    },
  ],
};
