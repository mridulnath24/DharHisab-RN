import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../utils/constants';
import { formatMoney, dueStatus } from '../utils/helpers';

export default function BalanceCard({ label, value, color }) {
  const status = dueStatus(value);
  return (
    <View style={[styles.card, color && { borderLeftWidth: 4, borderLeftColor: color }]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, { color: color || COLORS.text }]}>
        {formatMoney(value)}
      </Text>
      {status && status.label !== 'শূন্য' && (
        <Text style={[styles.caption, { color: status.color }]}>{status.label}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  label: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  value: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  caption: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 2,
  },
});
