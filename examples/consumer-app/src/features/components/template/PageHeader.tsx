import React from 'react';

import { Linking } from 'react-native';

import { Icon, Item, Label, Notification, Pressable } from '@tansuk/rott-ui';

import { DOCS } from '../../account/AccountSettings';
import { BackButton } from '../../../ui/BackButton';
import { DISPLAY_TEXT_LIMIT } from '../../../ui/useLargeText';
import { pageToast } from './pageToasts';

/** The page of a component on the docs site, from its path under /docs/components. */
export const docsAddress = (path: string) => `${DOCS}/docs/components/${path}`;

interface PageHeaderProps {
  name: string;
  summary: string;
  /** The path under /docs/components. */
  docs: string;
}

/**
 * The dark top of a component page: the way back and the "Docs" link, the component's name and
 * one sentence. The docs open in the browser, as from Account; if they cannot, a notification
 * gives the address.
 */
export function PageHeader({ name, summary, docs }: PageHeaderProps) {
  const address = docsAddress(docs);

  const openDocs = () => {
    Linking.openURL(address).catch(() =>
      pageToast(
        Notification.warning(
          'The docs did not open',
          `Open ${address.replace(/^https:\/\//, '')} in a browser.`,
        ),
      ),
    );
  };

  return (
    <Item
      testID="page-header"
      flex={0}
      backgroundColor="grey-900"
      paddingHorizontal={20}
      paddingTop={8}
      paddingBottom={20}
    >
      {/* Fills the gap the scroll view shows when it is pulled down past the top. */}
      <Item
        absolute
        top={-600}
        left={0}
        right={0}
        height={600}
        backgroundColor="grey-900"
      />
      <Item
        flex={0}
        row
        alignItemsCenter
        justifyContentSpaceBetween
        marginHorizontal={-12}
      >
        <BackButton label="Back to components" />
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`${name} docs, opens in your browser`}
          flex={0}
          row
          alignItemsCenter
          gap={6}
          height={44}
          paddingHorizontal={12}
          onPress={openDocs}
        >
          <Label flex={0} variant="secondary" fontSize={15} fontFamily="bold">
            Docs
          </Label>
          <Icon
            name="external-link"
            width={16}
            height={16}
            strokeWidth={2}
            variant="secondary"
          />
        </Pressable>
      </Item>
      <Label
        flex={0}
        variant="white"
        fontFamily="display"
        fontSize={44}
        maxFontSizeMultiplier={DISPLAY_TEXT_LIMIT}
        letterSpacing={-1.5}
        marginTop={2}
        accessibilityRole="header"
      >
        {name}
      </Label>
      <Label flex={0} variant="grey-100" fontSize={15} marginTop={6}>
        {summary}
      </Label>
    </Item>
  );
}
