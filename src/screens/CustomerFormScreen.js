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
import { COLORS, STRINGS } from '../utils/constants';
import { generateId, nowISO } from '../utils/helpers';
import { db } from '../services/db';

export default function CustomerFormScreen({ navigation, route }) {
  const isEdit = !!route.params?.customerId;
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      db.getCustomer(route.params.customerId).then((c) => {
        if (c) {
          setName(c.name || '');
          setPhone(c.phone || '');
          setNotes(c.notes || '');
        }
      });
    }
  }, [isEdit, route.params?.customerId]);

  const save = async () => {
    if (!name.trim()) {
      Alert.alert(STRINGS.error, STRINGS.enterName);
      return;
    }
    setLoading(true);
    try {
      const customer = {
        id: isEdit ? route.params.customerId : generateId(),
        name: name.trim(),
        phone: phone.trim(),
        notes: notes.trim(),
        created_at: isEdit ? (await db.getCustomer(route.params.customerId))?.created_at || nowISO() : nowISO(),
      };
      if (isEdit) {
        await db.updateCustomer(customer.id, { name: customer.name, phone: customer.phone, notes: customer.notes });
      } else {
        await db.addCustomer(customer);
      }
      Alert.alert(STRINGS.success, STRINGS.saved);
      navigation.goBack();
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
          <Text style={styles.title}>{isEdit ? STRINGS.editCustomer : STRINGS.addCustomer}</Text>
          <Text style={styles.hint}>{STRINGS.required}</Text>

          <Text style={styles.label}>{STRINGS.name}</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder={STRINGS.enterName}
          />

          <Text style={styles.label}>{STRINGS.phone}</Text>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            placeholder={STRINGS.enterPhone}
            keyboardType="phone-pad"
          />

          <Text style={styles.label}>{STRINGS.notes}</Text>
          <TextInput
            style={styles.input}
            value={notes}
            onChangeText={setNotes}
            placeholder="নোট লিখুন (விருப்பமில்லை)"
            multiline
            numberOfLines={3}
          />

          <TouchableOpacity style={styles.button} onPress={save} disabled={loading}>
            <Text style={styles.buttonText}>
              {loading ? 'চলছে...' : isEdit ? STRINGS.save : STRINGS.save}
            </Text>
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
  title: { fontSize: 20, fontWeight: '800', color: COLORS.primary, marginBottom: 4 },
  hint: { fontSize: 12, color: COLORS.muted, marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginTop: 14, marginBottom: 6 },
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
