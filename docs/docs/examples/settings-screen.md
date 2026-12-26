---
sidebar_position: 2
title: Settings Screen Example
description: "A React Native settings screen example with TabWidget navigation, toggle switches, CommonItem lists and confirm dialogs."
---

# Settings Screen Example

A complete settings screen with tab navigation, toggles, and action items.

## Complete Code

```tsx
import React, { useState } from 'react';
import {
  AlertDialog,
  Container,
  Header,
  TabWidget,
  Content,
  CommonItem,
  CommonItemGroup,
  Toggle,
  Item,
  Label,
  Button,
  Notification,
} from '@tansuk/rott-ui';

export default function SettingsScreen({ navigation }) {
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [biometric, setBiometric] = useState(false);

  const handleLogout = () => {
    AlertDialog.show({
      title: 'Confirm Logout',
      text: 'Are you sure you want to sign out?',
      buttons: [
        { text: 'Cancel', variant: 'secondary-outline' },
        {
          text: 'Logout',
          variant: 'danger',
          onPress: () => {
            Notification.success('Logged out successfully');
            navigation.navigate('Login');
          },
        },
      ],
    });
  };

  return (
    <Container noPadding>
      <Header
        title="Settings"
        leftIcon={{ name: 'arrow-left', onPress: () => navigation.goBack(), accessibilityLabel: 'Back' }}
      />
      
      <TabWidget
        titles={['Account', 'Privacy', 'Notifications']}
        tabs={[
          // Account Tab
          <Content paddingTop={16}>
            <CommonItemGroup>
              <CommonItem
                title="Edit Profile"
                subTitle="Update your personal information"
                leftIcon="user"
                showChevron
                onPress={() => navigation.navigate('EditProfile')}
              />
              <CommonItem
                title="Change Password"
                subTitle="Update your password"
                leftIcon="lock"
                showChevron
                onPress={() => navigation.navigate('ChangePassword')}
              />
              <CommonItem
                title="Payment Methods"
                subTitle="Manage your payment methods"
                leftIcon="credit-card"
                showChevron
                onPress={() => navigation.navigate('PaymentMethods')}
              />
            </CommonItemGroup>
            
            <Button
              variant="danger"
              size="full"
              marginHorizontal={24}
              marginTop={32}
              onPress={handleLogout}
            >
              Logout
            </Button>
          </Content>,
          
          // Privacy Tab
          <Content paddingTop={16}>
            <CommonItemGroup>
              <Item 
                row 
                justifyContentSpaceBetween 
                alignItemsCenter
                paddingHorizontal={16}
                paddingVertical={12}
              >
                <Item flex={1}>
                  <Label text="Biometric Login" fontWeight={600} marginBottom={4} />
                  <Label text="Use Face ID or fingerprint" fontSize="sm" variant="grey-800" />
                </Item>
                <Toggle isOn={biometric} onToggleChange={setBiometric} />
              </Item>
              
              <CommonItem
                title="Privacy Policy"
                leftIcon="menu-document-text"
                rightIcon="external-link"
                onPress={() => openPrivacyPolicy()}
              />
              
              <CommonItem
                title="Terms of Service"
                leftIcon="menu-document-text"
                rightIcon="external-link"
                onPress={() => openTerms()}
              />
            </CommonItemGroup>
          </Content>,
          
          // Notifications Tab
          <Content paddingTop={16}>
            <CommonItemGroup>
              <Item 
                row 
                justifyContentSpaceBetween 
                alignItemsCenter
                paddingHorizontal={16}
                paddingVertical={12}
              >
                <Item flex={1}>
                  <Label text="Push Notifications" fontWeight={600} marginBottom={4} />
                  <Label text="Receive push notifications" fontSize="sm" variant="grey-800" />
                </Item>
                <Toggle isOn={notifications} onToggleChange={setNotifications} />
              </Item>
              
              <CommonItem
                title="Email Notifications"
                subTitle="Receive email updates"
                showChevron
                onPress={() => navigation.navigate('EmailSettings')}
              />
              
              <CommonItem
                title="SMS Notifications"
                subTitle="Receive SMS alerts"
                showChevron
                onPress={() => navigation.navigate('SMSSettings')}
              />
            </CommonItemGroup>
          </Content>,
        ]}
      />
    </Container>
  );
}
```

## Features Demonstrated

- ✅ Tab navigation with TabWidget
- ✅ Toggle switches
- ✅ CommonItem lists
- ✅ Confirmation dialogs
- ✅ Navigation integration
- ✅ Organized settings structure

## Try It Out

You can run this example in your project or try it in Expo Snack.
