import React from 'react';
import dynamic from 'next/dynamic';
import type { IRichTextboxFieldProps } from '../../../theme/form/inputs/richTextbox.js';

const ComponentThemeFormInputRichTextbox = dynamic<IRichTextboxFieldProps>(
  () => import('../../../theme/form/inputs/richTextbox.js').then((module) => ({
    default: module.default as unknown as React.ComponentType<IRichTextboxFieldProps>,
  })),
  { ssr: false }
);

type IComponentProps = {
  isECommerceVariation?: boolean;
  index?: number;
};

const ComponentPagePostAddTabContent = React.memo((props: IComponentProps) => {
  return (
    <div className="row">
      <div className="col-md-12">
        <ComponentThemeFormInputRichTextbox
          name={
            props.isECommerceVariation
              ? `eCommerce.variations.${props.index}.product.contents.0.content`
              : `contents.0.content`
          }
        />
      </div>
    </div>
  );
});

export default ComponentPagePostAddTabContent;
