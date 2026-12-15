import { IFormFieldError } from '@components/theme/form';
import { selectTranslation } from '@redux/features/translationSlice';
import { useAppSelector } from '@redux/hooks';
import { I18Util } from '@utils/i18.util';
import { ObjectUtil } from '@utils/object.util';
import dynamic from 'next/dynamic';
import React from 'react';
import { Controller, Control } from 'react-hook-form';
import type { IRichTextboxProps } from '../../../elements/inputs/richTextbox.js';
import type { IJodit } from 'jodit/esm/types/jodit';

const ComponentInputRichTextbox = dynamic<IRichTextboxProps & React.RefAttributes<IJodit>>(
  () => import('@components/elements/inputs/richTextbox.tsx').then((module) => ({
    default: module.default as unknown as React.ComponentType<IRichTextboxProps & React.RefAttributes<IJodit>>,
  })),
  { ssr: false }
);

export type IRichTextboxFieldProps = {
  title?: string;
  name: string;
  control?: Control<any>;
  required?: boolean;
};

const ComponentThemeFormInputRichTextbox = React.memo(
  (props: IRichTextboxFieldProps) => {
    const t = useAppSelector(selectTranslation);

    return (
      <Controller
        name={props.name}
        control={props.control}
        rules={{ required: props.required }}
        render={({ field, formState }) => {
          let hasAnError = false;
          let errorText = '';

          if (formState.submitCount > 0) {
            const error = ObjectUtil.getWithKey<IFormFieldError>(
              formState.errors,
              props.name
            );

            if (error) {
              error.title = props.title;
              hasAnError = true;
              errorText = error.type
                ? t(I18Util.getFormInputErrorText(error.type), [
                    props.title ?? '',
                  ])
                : (error.message?.toString() ?? '');
            }
          }

          return (
            <ComponentInputRichTextbox
              {...field}
              ref={(e) => field.ref(e)}
              onChange={(newValue) => field.onChange(newValue)}
              hasAnError={hasAnError}
              errorText={hasAnError ? errorText : undefined}
            />
          );
        }}
      />
    );
  }
);

export default ComponentThemeFormInputRichTextbox;
