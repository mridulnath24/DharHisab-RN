import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { COLORS, STRINGS } from '../utils/constants';
import { formatMoney, dueStatus } from '../utils/helpers';
import { db } from '../services/db';

export default function CustomerListScreen({ navigation }) {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const list = await db.getCustomers();
      const withBalance = await Promise.all(
        list.map(async (c) => {
          const bal = await db.getCustomerBalance(c.id);
          return { ...c, balance: bal };
        })
      );
      setCustomers(withBalance);
    } catch (e) {
      Alert.alert(STRINGS.error, e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id) => {
    const confirmed = await new Promise((res) =>
      Alert.alert(STRINGS.confirmDelete, '', [
        { text: STRINGS.cancel, style: 'cancel', onPress: () => res(false) },
        { text: STRINGS.delete, style: 'destructive', onPress: () => res(true) },
      ])
    );
    if (!confirmed) return;
    try {
      await db.deleteCustomer(id);
      load();
    } catch (e) {
      Alert.alert(STRINGS.error, e.message);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <Text style={styles.loading}>লোড হচ্ছে...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{STRINGS.customers}</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate('CustomerForm')}>
          <Text style={styles.addButtonText}>+ {STRINGS.addCustomer}</Text>
        </TouchableOpacity>
      </View>

      {customers.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>{STRINGS.noCustomers}</Text>
        </View>
      ) : (
        <FlatList
          data={customers}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.row}
              onPress={() => navigation.navigate('History', { customerId: item.id })}
            >
              <View style={styles.info}>
                <Text style={styles.name}>{item.name}</Text>
                {item.phone && <Text style={styles.phone}>{item.phone}</Text>}
                {item.notes && <Text style={styles.notes}>{item.notes}</Text>}
              </View>
              <View style={styles.dueBox}>
                <Text style={[styles.dueValue, { color: dueStatus(item.balance.due).color }]}>
                  {formatMoney(item.balance.due)}
                </Text>
                <Text style={styles.dueLabel}>{dueStatus(item.balance.due).label}</Text>
              </View>
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={(e) => { e.stopPropagation(); handleDelete(item.id); }}
              >
                <Text style={styles.deleteText}>{STRINGS.delete}</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loading: { fontSize: 15, color: COLORS.textSecondary },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: { fontSize: 18, fontWeight: '800', color: COLORS.primary },
  addButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  addButtonText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  emptyTitle: { fontSize: 15, color: COLORS.textSecondary },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    marginHorizontal: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  info: { flex: 1, marginRight: 10 },
  name: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  phone: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  notes: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  dueBox: { alignItems: 'flex-end', minWidth: 90 },
  dueValue: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  dueLabel: { fontSize: 11, color: COLORS.muted, marginTop: 2 },
  deleteBtn: {
    backgroundColor: '#fee2e2',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginLeft: 6,
  },
  deleteText: { color: '#dc2626', fontWeight: '700', fontSize: 12 },
});
