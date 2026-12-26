import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS } from '../utils/constants';
import { formatMoney, formatDate } from '../utils/helpers';

export default function CustomerListItem({ customer, balance, onPress }) {
  const status = dueStatus(balance.due);
  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <View style={styles.body}>
        <View style={styles.left}>
          <Text style={styles.name}>{customer.name}</Text>
          {customer.phone && (
            <Text style={styles.phone}>{customer.phone}</Text>
          )}
        </View>
        <View style={styles.right}>
          <Text style={[styles.balance, { color: status.color }]}>
            {formatMoney(balance.due)}
          </Text>
          <Text style={styles.status}>{status.label}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 2,
  },
  body: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  left: { flex: 1 },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  phone: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  right: { alignItems: 'flex-end', minWidth: 110 },
  balance: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
  },
  status: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 2,
    textTransform: 'uppercase',
  },
});
