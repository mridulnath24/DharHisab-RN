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

export default function DashboardScreen({ navigation }) {
  const [stats, setStats] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const [dashboard, list] = await Promise.all([
        db.getDashboardStats(),
        db.getCustomers(),
      ]);
      const withBalance = await Promise.all(
        list.map(async (c) => {
          const bal = await db.getCustomerBalance(c.id);
          return { ...c, balance: bal };
        })
      );
      setStats(dashboard);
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
        <Text style={styles.appName}>{STRINGS.appName}</Text>
        <Text style={styles.subtitle}>{STRINGS.dashboard}</Text>
      </View>

      <View style={styles.statsRow}>
        <StatCard
          label={STRINGS.totalReceivable}
          value={stats.totalReceivable}
          color="#dc2626"
        />
        <StatCard
          label={STRINGS.totalReceived}
          value={stats.totalReceived}
          color="#15803d"
        />
        <StatCard label={STRINGS.netDue} value={stats.netDue} color="#2563eb" />
      </View>

      <View style={styles.section}>
        <TouchableOpacity
          style={styles.sectionHeader}
          onPress={() => navigation.navigate('CustomerList')}
        >
          <Text style={styles.sectionTitle}>{STRINGS.customers}</Text>
          <Text style={styles.sectionArrow}>▶</Text>
        </TouchableOpacity>
        {customers.length === 0 ? (
          <Text style={styles.empty}>
            এখনো কোনো কাস্টমার নেই। কাস্টমার যোগ করুন।
          </Text>
        ) : (
          <FlatList
            data={customers}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.customerRow}
                onPress={() => navigation.navigate('History', { customerId: item.id })}
              >
                <View style={styles.customerInfo}>
                  <Text style={styles.customerName}>{item.name}</Text>
                  {item.phone && <Text style={styles.customerPhone}>{item.phone}</Text>}
                </View>
                <View style={styles.customerDue}>
                  <Text style={[styles.dueValue, { color: dueStatus(item.balance.due).color }]}>
                    {formatMoney(item.balance.due)}
                  </Text>
                  <Text style={styles.dueLabel}>{dueStatus(item.balance.due).label}</Text>
                </View>
              </TouchableOpacity>
            )}
          />
        )}
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('CustomerForm')}
        >
          <Text style={styles.addButtonText}>+ {STRINGS.addCustomer}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function StatCard({ label, value, color }) {
  return (
    <View style={[styles.card, { borderLeftColor: color }]}>
      <Text style={styles.cardLabel}>{label}</Text>
      <Text style={[styles.cardValue, { color }]}>{formatMoney(value)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loading: { fontSize: 15, color: COLORS.textSecondary },
  header: { padding: 16, marginBottom: 8 },
  appName: { fontSize: 20, fontWeight: '800', color: COLORS.primary },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  statsRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 12, marginBottom: 12 },
  card: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderLeftWidth: 4,
  },
  cardLabel: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 4 },
  cardValue: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  section: { paddingHorizontal: 12 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  sectionArrow: { fontSize: 14, color: COLORS.primary, fontWeight: '700' },
  empty: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', paddingVertical: 30 },
  customerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  customerInfo: { flex: 1 },
  customerName: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  customerPhone: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  customerDue: { alignItems: 'flex-end', minWidth: 90 },
  dueValue: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  dueLabel: { fontSize: 11, color: COLORS.muted, marginTop: 2 },
  actions: { padding: 14 },
  addButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  addButtonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
