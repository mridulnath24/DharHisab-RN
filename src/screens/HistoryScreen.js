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
import { formatMoney, formatDate } from '../utils/helpers';
import { db } from '../services/db';
import * as Sharing from 'expo-sharing';
import * as Linking from 'expo-linking';

export default function HistoryScreen({ navigation, route }) {
  const customerId = route.params?.customerId;
  const [customer, setCustomer] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [balance, setBalance] = useState({ debt: 0, payment: 0, due: 0 });
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      if (customerId) {
        const [c, txs, bal] = await Promise.all([
          db.getCustomer(customerId),
          db.getTransactionsByCustomer(customerId),
          db.getCustomerBalance(customerId),
        ]);
        setCustomer(c);
        setTransactions(txs);
        setBalance(bal);
      }
    } catch (e) {
      Alert.alert(STRINGS.error, e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [customerId]);

  const addTransaction = () => {
    navigation.navigate('Transaction', { customerId });
  };

  const sendReminder = async () => {
    if (!customer) return;
    const phone = customer.phone;
    if (!phone) {
      Alert.alert(STRINGS.error, 'এই কাস্টমারের মোবাইল নম্বর নেই।');
      return;
    }
    const due = balance.due;
    if (due <= 0) {
      Alert.alert(STRINGS.error, 'এই কাস্টমারের কোনো বকি নেই।');
      return;
    }
    const text = encodeURIComponent(
      `আস-salamu alaikum ${customer.name}, আপনার বকি টাকার পরিমাণ ₹${formatMoney(due)}। দয়া করে পরিশোধ করুন। - ${STRINGS.appName}`
    );
    const whatsappUrl = `https://wa.me/${phone}?text=${text}`;
    const smsUrl = `sms:${phone}?body=${text}`;

    Alert.alert(
      'রিমাইন্ডার পাঠান',
      `বকি: ₹${formatMoney(due)}`,
      [
        { text: STRINGS.whatsApp, onPress: () => Linking.openURL(whatsappUrl).catch(() => Alert.alert(STRINGS.error, 'WhatsApp খোলা যায়নি।')) },
        { text: STRINGS.sms, onPress: () => Linking.openURL(smsUrl).catch(() => Alert.alert(STRINGS.error, 'SMS খোলা যায়নি।')) },
        { text: STRINGS.cancel, style: 'cancel' },
      ]
    );
  };

  const shareAsJson = async () => {
    try {
      const data = {
        customer,
        transactions,
        balance,
        exportedAt: new Date().toISOString(),
      };
      const uri = `${encodeURIComponent(JSON.stringify(data))}`;
      // Use a data URL approach via FileSystem would be cleaner; here we share text via a file.
      Alert.alert(STRINGS.error, 'JSON শেয়ার করতে ব্যাকআপ স্ক্রিন ব্যবহার করুন।');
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
        <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>[←]</Text>
        </TouchableOpacity>
        <View style={styles.titleWrap}>
          <Text style={styles.title}>{customer?.name || 'ইতিহাস'}</Text>
          {customer?.phone && <Text style={styles.subtitle}>{customer.phone}</Text>}
        </View>
      </View>

      <View style={styles.balanceBar}>
        <Text style={styles.balanceLabel}>বকি</Text>
        <Text style={[styles.balanceValue, { color: dueStatus(balance.due).color }]}>
          {formatMoney(balance.due)}
        </Text>
      </View>

      <View style={styles.actionsRow}>
        <TouchableOpacity style={styles.actionBtn} onPress={addTransaction}>
          <Text style={styles.actionText}>+ লেনদেন যোগ করুন</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={sendReminder}>
          <Text style={styles.actionText}>রিমাইন্ডার পাঠান</Text>
        </TouchableOpacity>
      </View>

      {transactions.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>{STRINGS.noTransactions}</Text>
        </View>
      ) : (
        <FlatList
          data={transactions}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <View style={styles.badge}>
                <Text style={[styles.badgeText, { color: item.type === 'debt' ? COLORS.danger : COLORS.success }]}>
                  {item.type === 'debt' ? 'ধার দিলাম' : 'জমা পেলাম'}
                </Text>
              </View>
              <View style={styles.info}>
                <Text style={styles.amount}>
                  {item.type === 'debt' ? '+' : '–'}{formatMoney(item.amount)}
                </Text>
                <Text style={styles.date}>{formatDate(item.date)}</Text>
                {item.note && <Text style={styles.note}>{item.note}</Text>}
              </View>
            </View>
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
    alignItems: 'center',
    padding: 14,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  back: { marginRight: 10 },
  backText: { fontSize: 18, color: COLORS.primary },
  titleWrap: { flex: 1 },
  title: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  balanceBar: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    margin: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  balanceLabel: { fontSize: 13, color: COLORS.textSecondary },
  balanceValue: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 12,
    marginBottom: 10,
  },
  actionBtn: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  actionText: { fontSize: 13, fontWeight: '600', color: COLORS.primary },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  emptyText: { fontSize: 14, color: COLORS.textSecondary },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    marginHorizontal: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  badge: {
    backgroundColor: '#f1f5f9',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeText: { fontSize: 12, fontWeight: '700' },
  info: { flex: 1, marginLeft: 10 },
  amount: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  date: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  note: { fontSize: 12, color: COLORS.muted, marginTop: 2, fontStyle: 'italic' },
});
