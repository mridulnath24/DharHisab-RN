import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { COLORS, STRINGS } from '../utils/constants';
import { db } from '../services/db';
import { exportBackup, importBackup, shareBackup, getBackupUri } from '../services/backup';
import * as FileSystem from 'expo-file-system';

export default function BackupScreen({ navigation }) {
  const [lastExport, setLastExport] = useState(null);

  const handleExport = async () => {
    try {
      const data = await db.getAllData();
      const uri = await exportBackup(data);
      await shareBackup(uri);
      setLastExport(new Date().toLocaleString('bn-BD'));
      Alert.alert(STRINGS.success, 'ব্যাকআপ রপ্তানি ও শেয়ার করা হলো।');
    } catch (e) {
      Alert.alert(STRINGS.error, e.message);
    }
  };

  const handleImport = async () => {
    const confirmed = await new Promise((res) =>
      Alert.alert(
        'নিশ্চিত হন',
        'আমদানি করলে পুরোনো তথ্য মুছে যাবে। চালিয়ে যান?',
        [
          { text: STRINGS.cancel, style: 'cancel', onPress: () => res(false) },
          { text: 'হ্যাঁ', onPress: () => res(true) },
        ]
      )
    );
    if (!confirmed) return;
    try {
      const data = await importBackup();
      await db.resetDb();
      for (const c of data.customers || []) {
        await db.addCustomer(c);
      }
      for (const t of data.transactions || []) {
        await db.addTransaction(t);
      }
      Alert.alert(STRINGS.success, 'তথ্য আমদানি করা সফল হয়েছে।');
    } catch (e) {
      Alert.alert(STRINGS.error, e.message);
    }
  };

  const checkBackup = async () => {
    try {
      const info = await FileSystem.getInfoAsync(getBackupUri());
      if (info.exists) setLastExport('উপলব্ধ');
    } catch (e) {
      // ignore
    }
  };

  useEffect(() => {
    checkBackup();
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.card}>
        <Text style={styles.title}>{STRINGS.backup}</Text>
        <Text style={styles.subtitle}>
          আপনার সকল কাস্টমার ও লেনদেনের তথ্য JSON ফাইলে রপ্তানি করুন এবং পুনরুদ্ধার করুন।
        </Text>

        <TouchableOpacity style={styles.button} onPress={handleExport}>
          <Text style={styles.buttonText}>📤 {STRINGS.export}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, { backgroundColor: '#fef3c7' }]} onPress={handleImport}>
          <Text style={[styles.buttonText, { color: '#92400e' }]}>📥 {STRINGS.import}</Text>
        </TouchableOpacity>

        {lastExport && (
          <View style={styles.note}>
            <Text style={styles.noteText}>শেষ রপ্তানি: {lastExport}</Text>
          </View>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>নিরাপত্তা</Text>
        <Text style={styles.subtitle}>
          ব্যাকআপ ফোনটির ক্যাশে ডিরেক্টরিতে সংরক্ষিত হয়। দীর্ঘদিনের নিরাপত্তার জন্য শেয়ার করতে নিন।
        </Text>
      </View>

      <View style={styles.spacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  title: { fontSize: 19, fontWeight: '800', color: COLORS.primary, marginBottom: 6 },
  subtitle: { fontSize: 14, color: COLORS.textSecondary, marginBottom: 16, lineHeight: 20 },
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
    marginBottom: 10,
  },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  note: { marginTop: 10 },
  noteText: { fontSize: 13, color: COLORS.muted },
  spacer: { height: 40 },
});
