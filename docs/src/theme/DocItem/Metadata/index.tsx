import React, {type ReactNode} from 'react';

import {useDoc} from '@docusaurus/plugin-content-docs/client';
import {PageMetadata} from '@docusaurus/theme-common';
import {translate} from '@docusaurus/Translate';
import type {WrapperProps} from '@docusaurus/types';
import type MetadataType from '@theme/DocItem/Metadata';
import Metadata from '@theme-original/DocItem/Metadata';

type Props = WrapperProps<typeof MetadataType>;

/**
 * Component pages get a `<title>` that says what they are about in a search result.
 * The frontmatter `title` stays the component's name, because it also drives the
 * sidebar, the breadcrumbs and the pagination.
 */
export default function MetadataWrapper(props: Props): ReactNode {
  const {metadata} = useDoc();
  const isComponentPage =
    metadata.id.startsWith('components/') && metadata.id !== 'components/overview';

  return (
    <>
      <Metadata {...props} />
      {isComponentPage && (
        <PageMetadata
          title={translate(
            {id: 'seo.componentTitle', message: '{name} component, React Native'},
            {name: metadata.title},
          )}
        />
      )}
    </>
  );
}
