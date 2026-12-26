import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS } from '../utils/constants';
import { formatMoney, formatDate } from '../utils/helpers';

export default function TransactionListItem({ transaction }) {
  const isDebt = transaction.type === 'debt';
  const sign = isDebt ? '+' : '–';
  const color = isDebt ? COLORS.danger : COLORS.success;
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <View style={styles.badge}>
          <Text style={[styles.badgeText, { color }]}>
            {isDebt ? 'ধার দিলাম' : 'জমা পেলাম'}
          </Text>
        </View>
        <Text style={styles.amount}>{sign}{formatMoney(transaction.amount)}</Text>
      </View>
      <View style={styles.meta}>
        <Text style={styles.date}>{formatDate(transaction.date)}</Text>
        {transaction.note && (
          <Text style={styles.note}>{transaction.note}</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  badge: {
    backgroundColor: '#f1f5f9',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  amount: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  meta: { flexDirection: 'row', gap: 10 },
  date: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  note: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
  },
});
