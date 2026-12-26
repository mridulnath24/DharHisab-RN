import React from 'react';
import {
  NavigationContainer,
} from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import DashboardScreen from '../screens/DashboardScreen';
import CustomerListScreen from '../screens/CustomerListScreen';
import CustomerFormScreen from '../screens/CustomerFormScreen';
import TransactionScreen from '../screens/TransactionScreen';
import HistoryScreen from '../screens/HistoryScreen';

const Stack = createStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#2563eb', elevation: 0 },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: '700', fontSize: 18 },
        }}
      >
        <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'ড্যাশবোর্ড' }} />
        <Stack.Screen name="CustomerList" component={CustomerListScreen} options={{ title: 'কাস্টমার তালিকা' }} />
        <Stack.Screen name="CustomerForm" component={CustomerFormScreen} options={{ title: 'কাস্টমার যোগ করুন' }} />
        <Stack.Screen name="Transaction" component={TransactionScreen} options={{ title: 'লেনদেন যোগ করুন' }} />
        <Stack.Screen name="History" component={HistoryScreen} options={{ title: 'লেনদেনের ইতিহাস' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
