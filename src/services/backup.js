import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

const BACKUP_FILE_NAME = 'dharhisab_backup.json';
const BACKUP_URI = FileSystem.cacheDirectory + BACKUP_FILE_NAME;

export const exportBackup = async (data) => {
  const json = JSON.stringify(
    { version: 1, exportedAt: new Date().toISOString(), data },
    null,
    2
  );
  await FileSystem.writeAsStringAsync(BACKUP_URI, json, {
    encoding: FileSystem.EncodingType.UTF8,
  });
  return BACKUP_URI;
};

export const importBackup = async () => {
  let exists = false;
  try {
    const info = await FileSystem.getInfoAsync(BACKUP_URI);
    exists = !!info.exists;
  } catch (e) {
    exists = false;
  }
  if (!exists) {
    throw new Error('কোনো ব্যাকআপ ফাইল পাওয়া যায়নি।');
  }
  const content = await FileSystem.readAsStringAsync(BACKUP_URI, {
    encoding: FileSystem.EncodingType.UTF8,
  });
  const parsed = JSON.parse(content);
  if (!parsed || !parsed.data) {
    throw new Error('অভ বৈধ ব্যাকআপ ফাইল।');
  }
  return parsed.data;
};

export const shareBackup = async (uri) => {
  await Sharing.shareAsync(uri, {
    mimeType: 'application/json',
    dialogTitle: 'ধার হিসাব ব্যাকআপ শেয়ার করুন',
  });
};

export const getBackupUri = () => BACKUP_URI;

export default { exportBackup, importBackup, shareBackup, getBackupUri };
