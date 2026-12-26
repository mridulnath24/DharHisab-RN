import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import DashboardScreen from './screens/DashboardScreen';
import CustomerListScreen from './screens/CustomerListScreen';
import CustomerFormScreen from './screens/CustomerFormScreen';
import TransactionScreen from './screens/TransactionScreen';
import HistoryScreen from './screens/HistoryScreen';
import BackupScreen from './screens/BackupScreen';

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#2563eb', elevation: 0, borderBottomWidth: 0 },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: '700', fontSize: 18 },
        }}
      >
        <Stack.Screen
          name="Dashboard"
          component={DashboardScreen}
          options={{ title: 'ড্যাশবোর্ড' }}
        />
        <Stack.Screen
          name="CustomerList"
          component={CustomerListScreen}
          options={{ title: 'কাস্টমার তালিকা' }}
        />
        <Stack.Screen
          name="CustomerForm"
          component={CustomerFormScreen}
          options={{ title: 'কাস্টমার সম্পাদনা করুন' }}
        />
        <Stack.Screen
          name="Transaction"
          component={TransactionScreen}
          options={{ title: 'লেনদেন যোগ করুন' }}
        />
        <Stack.Screen
          name="History"
          component={HistoryScreen}
          options={{ title: 'লেনদেনের ইতিহাস' }}
        />
        <Stack.Screen
          name="Backup"
          component={BackupScreen}
          options={{ title: 'ব্যাকআপ ও পুনরুদ্ধার' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
