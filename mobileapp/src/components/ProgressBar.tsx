import React from 'react';
import { StyleSheet, View } from 'react-native';

interface ProgressBarProps {
  percent: number;
  color?: string;
  testID?: string;
}

/** Shows progress from 0 to 100 as a horizontal bar. */
export const ProgressBar: React.FC<ProgressBarProps> = ({
  percent,
  color = '#0F766E',
  testID = 'progress-bar',
}) => {
  const boundedPercent = Math.max(0, Math.min(100, percent));

  return (
    <View style={styles.container} testID={testID}>
      <View
        testID={`${testID}-fill`}
        style={[
          styles.fill,
          {
            width: `${boundedPercent}%`,
            backgroundColor: color,
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 10,
    borderRadius: 999,
    backgroundColor: '#E5E7EB',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
});
