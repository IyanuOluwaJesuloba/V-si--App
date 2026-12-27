import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Colors } from '../../constants/theme';

type Props = { width?: number | string; style?: object };

export function GoldDivider({ width = 48, style }: Props) {
  return (
    <View
      style={[
        styles.line,
        { width: width as number },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  line: {
    height: 1,
    backgroundColor: Colors.gold,
    opacity: 0.6,
  },
});
