import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '@/core/theme';

export default function IndexRoute() {
  return <View style={styles.blank} />;
}

const styles = StyleSheet.create({
  blank: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
