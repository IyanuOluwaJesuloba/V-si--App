/**
 * Vīsiō Text component
 * All text in the app renders through this component so typography
 * stays consistent and easy to change globally.
 */
import React from 'react';
import { Text as RNText, type TextProps, type TextStyle } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Typography } from '../../constants/theme';

type Variant =
  | 'display'
  | 'h1' | 'h2' | 'h3' | 'h4'
  | 'body' | 'bodySmall'
  | 'caption' | 'micro'
  | 'overline';

type Props = TextProps & {
  variant?: Variant;
  color?: string;
  align?: TextStyle['textAlign'];
  italic?: boolean;
  /** Use serif (Cormorant Garamond) instead of default sans */
  serif?: boolean;
  /** Weight override within the chosen family */
  weight?: 'regular' | 'medium' | 'semibold';
};

const variantStyles: Record<Variant, TextStyle> = {
  display: {
    fontSize: Typography.display,
    lineHeight: Typography.displayLineHeight,
    letterSpacing: Typography.displayLetterSpacing,
    fontFamily: Typography.fontSerifSemiBold,
  },
  h1: {
    fontSize: Typography.h1,
    lineHeight: Typography.h1LineHeight,
    letterSpacing: Typography.headingLetterSpacing,
    fontFamily: Typography.fontSerifSemiBold,
  },
  h2: {
    fontSize: Typography.h2,
    lineHeight: Typography.h2LineHeight,
    letterSpacing: Typography.headingLetterSpacing,
    fontFamily: Typography.fontSerifMedium,
  },
  h3: {
    fontSize: Typography.h3,
    lineHeight: Typography.h3LineHeight,
    letterSpacing: Typography.headingLetterSpacing,
    fontFamily: Typography.fontSerifMedium,
  },
  h4: {
    fontSize: Typography.h4,
    lineHeight: Typography.bodyLineHeight,
    letterSpacing: Typography.bodyLetterSpacing,
    fontFamily: Typography.fontSansSemiBold,
  },
  body: {
    fontSize: Typography.body,
    lineHeight: Typography.bodyLineHeight,
    letterSpacing: Typography.bodyLetterSpacing,
    fontFamily: Typography.fontSans,
  },
  bodySmall: {
    fontSize: Typography.bodySmall,
    lineHeight: Typography.bodySmallLineHeight,
    letterSpacing: Typography.bodyLetterSpacing,
    fontFamily: Typography.fontSans,
  },
  caption: {
    fontSize: Typography.caption,
    lineHeight: Typography.captionLineHeight,
    letterSpacing: Typography.captionLetterSpacing,
    fontFamily: Typography.fontSans,
  },
  micro: {
    fontSize: Typography.micro,
    lineHeight: 14,
    letterSpacing: Typography.overlineLetterSpacing,
    fontFamily: Typography.fontSansSemiBold,
  },
  overline: {
    fontSize: Typography.caption,
    lineHeight: Typography.captionLineHeight,
    letterSpacing: Typography.overlineLetterSpacing,
    fontFamily: Typography.fontSansSemiBold,
    textTransform: 'uppercase',
  },
};

export function VText({
  variant = 'body',
  color,
  align,
  italic,
  serif,
  weight,
  style,
  ...rest
}: Props) {
  const { colors } = useTheme();

  const base = variantStyles[variant];

  // Font family override
  let fontFamily = base.fontFamily as string;
  if (serif) {
    fontFamily =
      weight === 'semibold' ? Typography.fontSerifSemiBold
      : weight === 'medium' ? Typography.fontSerifMedium
      : italic ? Typography.fontSerifItalic
      : Typography.fontSerif;
  } else if (weight) {
    fontFamily =
      weight === 'semibold' ? Typography.fontSansSemiBold
      : weight === 'medium' ? Typography.fontSansMedium
      : Typography.fontSans;
  }

  if (italic && fontFamily === Typography.fontSerif) {
    fontFamily = Typography.fontSerifItalic;
  }

  return (
    <RNText
      style={[
        base,
        {
          fontFamily,
          color: color ?? colors.text,
          textAlign: align,
        },
        style,
      ]}
      {...rest}
    />
  );
}
