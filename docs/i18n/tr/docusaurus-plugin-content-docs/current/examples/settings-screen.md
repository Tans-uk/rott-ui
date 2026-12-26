---
sidebar_position: 2
title: Ayarlar Ekranı Örneği
description: "TabWidget ile tab navigation, toggle'lar, CommonItem listeleri ve onay dialog'ları içeren React Native ayarlar ekranı örneği."
---

# Ayarlar Ekranı Örneği

Tab navigation, toggle'lar ve aksiyon öğeleri içeren eksiksiz bir ayarlar ekranı.

## Tam Kod {#complete-code}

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
          // Hesap tab'ı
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
          
          // Gizlilik tab'ı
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
          
          // Bildirimler tab'ı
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

## Gösterilen Özellikler {#features-demonstrated}

- ✅ TabWidget ile tab navigation
- ✅ Toggle switch'leri
- ✅ CommonItem listeleri
- ✅ Onay dialog'ları
- ✅ Navigation entegrasyonu
- ✅ Düzenli ayar yapısı

## Deneyin {#try-it-out}

Bu örneği kendi projenizde çalıştırabilir veya Expo Snack'te deneyebilirsiniz.
