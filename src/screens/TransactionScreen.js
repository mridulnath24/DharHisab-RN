import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { COLORS, STRINGS, TRANSACTION_TYPES } from '../utils/constants';
import { generateId, nowISO, formatMoney } from '../utils/helpers';
import { db } from '../services/db';

export default function TransactionScreen({ navigation, route }) {
  const customerId = route.params?.customerId;
  const [customers, setCustomers] = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState(customerId || '');
  const [type, setType] = useState(TRANSACTION_TYPES.DEBT);
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const list = await db.getCustomers();
        setCustomers(list);
        if (!selectedCustomerId && list.length > 0) setSelectedCustomerId(list[0].id);
      } catch (e) {
        Alert.alert(STRINGS.error, e.message);
      }
    };
    load();
  }, []);

  const typeLabel = type === TRANSACTION_TYPES.DEBT ? STRINGS.cashOut : STRINGS.cashIn;

  const save = async () => {
    if (!selectedCustomerId) {
      Alert.alert(STRINGS.error, STRINGS.selectCustomer);
      return;
    }
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) {
      Alert.alert(STRINGS.error, STRINGS.enterAmount);
      return;
    }
    setLoading(true);
    try {
      await db.addTransaction({
        id: generateId(),
        customer_id: selectedCustomerId,
        type,
        amount: amt,
        date,
        note: note.trim(),
        created_at: nowISO(),
      });
      Alert.alert(STRINGS.success, STRINGS.saved);
      if (customerId) {
        navigation.goBack();
      } else {
        navigation.navigate('History', { customerId: selectedCustomerId });
      }
    } catch (e) {
      Alert.alert(STRINGS.error, e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.title}>নতুন লেনদেন</Text>

          <Text style={styles.label}>{STRINGS.customer}</Text>
          <View style={styles.selectRow}>
            <TouchableOpacity style={[styles.pill, selectedCustomerId === '' && styles.pillActive]} onPress={() => setSelectedCustomerId('')}>
              <Text style={[styles.pillText, selectedCustomerId === '' && { color: COLORS.primary, fontWeight: '700' }]}>সব কাস্টমার</Text>
            </TouchableOpacity>
            {customers.map((c) => (
              <TouchableOpacity
                key={c.id}
                style={[styles.pill, selectedCustomerId === c.id && styles.pillActive]}
                onPress={() => setSelectedCustomerId(c.id)}
              >
                <Text style={[styles.pillText, selectedCustomerId === c.id && { color: COLORS.primary, fontWeight: '700' }]}>
                  {c.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>{STRINGS.type}</Text>
          <View style={styles.typeRow}>
            <TouchableOpacity style={[styles.pill, type === TRANSACTION_TYPES.DEBT && styles.pillActive]} onPress={() => setType(TRANSACTION_TYPES.DEBT)}>
              <Text style={[styles.pillText, type === TRANSACTION_TYPES.DEBT && { color: COLORS.primary, fontWeight: '700' }]}>{STRINGS.cashOut}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.pill, type === TRANSACTION_TYPES.PAYMENT && styles.pillActive]} onPress={() => setType(TRANSACTION_TYPES.PAYMENT)}>
              <Text style={[styles.pillText, type === TRANSACTION_TYPES.PAYMENT && { color: COLORS.primary, fontWeight: '700' }]}>{STRINGS.cashIn}</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>{STRINGS.amount}</Text>
          <TextInput
            style={styles.input}
            value={amount}
            onChangeText={setAmount}
            placeholder={STRINGS.enterAmount}
            keyboardType="numeric"
          />

          <Text style={styles.label}>{STRINGS.date}</Text>
          <TextInput
            style={styles.input}
            value={date}
            onChangeText={setDate}
            placeholder="YYYY-MM-DD"
          />

          <Text style={styles.label}>{STRINGS.notes}</Text>
          <TextInput
            style={styles.input}
            value={note}
            onChangeText={setNote}
            placeholder="নোট লিখুন"
            multiline
            numberOfLines={2}
          />

          <TouchableOpacity style={styles.button} onPress={save} disabled={loading}>
            <Text style={styles.buttonText}>{loading ? 'চলছে...' : STRINGS.save}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { padding: 16 },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 18, borderWidth: 1, borderColor: COLORS.border },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.primary, marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginTop: 14, marginBottom: 6 },
  selectRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  pill: {
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginRight: 6,
  },
  pillActive: { backgroundColor: '#dbeafe', borderColor: COLORS.primary },
  pillText: { fontSize: 14, color: COLORS.textSecondary },
  typeRow: { flexDirection: 'row', gap: 8 },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.text,
    minHeight: 48,
  },
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
