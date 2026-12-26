---
sidebar_position: 3
title: Ürün Listesi Örneği
description: "Arama, filtre modal'ı, pull-to-refresh, skeleton yükleme ve empty state içeren bir React Native ürün listesi örneği."
---

# Ürün Listesi Örneği

Arama, filtreler ve pull-to-refresh içeren eksiksiz bir ürün listesi.

## Tam Kod {#complete-code}

```tsx
import React, { useState, useEffect } from 'react';
import {
  Container,
  Header,
  Content,
  List,
  Input,
  CommonItem,
  Button,
  Item,
  Modal,
  Notification,
  Skeleton,
} from '@tansuk/rott-ui';

type Product = {
  id: string;
  name: string;
  price: number;
  description: string;
};

const FILTERS_MODAL_ID = 1;

export default function ProductListScreen({ navigation }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    filterProducts(searchQuery);
  }, [searchQuery, products]);

  const loadProducts = async () => {
    setIsLoading(true);
    try {
      const data = await fetchProducts();
      setProducts(data);
      setFilteredProducts(data);
    } catch (error) {
      Notification.danger('Failed to load products');
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadProducts();
    setRefreshing(false);
  };

  const filterProducts = (query) => {
    if (!query) {
      setFilteredProducts(products);
      return;
    }
    
    const filtered = products.filter(p =>
      p.name.toLowerCase().includes(query.toLowerCase())
    );
    setFilteredProducts(filtered);
  };

  const showFilters = () => {
    Modal.showModal({
      id: FILTERS_MODAL_ID,
      height: 70,
      slideToClose: true,
      header: { title: 'Filters' },
      children: (
        <Content paddingHorizontal={24}>
          <Input 
            name="minPrice" 
            type="amount" 
            label="Min Price" 
            marginBottom={16}
          />
          <Input 
            name="maxPrice" 
            type="amount" 
            label="Max Price" 
            marginBottom={16}
          />
          <Input 
            name="category" 
            type="select" 
            label="Category"
            list={[
              { label: 'All', value: 'all' },
              { label: 'Electronics', value: 'electronics' },
              { label: 'Clothing', value: 'clothing' },
            ]}
            marginBottom={24}
          />
          <Button 
            variant="primary" 
            size="full"
            onPress={() => {
              applyFilters();
              Modal.hideModal(FILTERS_MODAL_ID);
            }}
          >
            Apply Filters
          </Button>
        </Content>
      ),
    });
  };

  return (
    <Container noPadding>
      <Header
        title="Products"
        leftIcon={{ name: 'burgermenu', onPress: () => navigation.openDrawer(), accessibilityLabel: 'Menu' }}
        rightIcon={{ name: 'notification', onPress: () => navigation.navigate('Notifications'), accessibilityLabel: 'Notifications' }}
      />
      
      <Content flex={1} noPadding>
        <Item paddingHorizontal={16} paddingVertical={12}>
          <Item row>
            <Input
              name="search"
              type="default"
              placeholder="Search products..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              flex={1}
              marginRight={8}
            />
            <Button
              variant="primary-outline"
              leftIcon={{ name: 'filter', width: 20, height: 20 }}
              onPress={showFilters}
            >
              Filters
            </Button>
          </Item>
        </Item>
        
        <List
          data={filteredProducts}
          renderItem={({ item }) => (
            <CommonItem
              title={item.name}
              subTitle={`$${item.price}`}
              description={item.description}
              showChevron
              onPress={() => navigation.navigate('ProductDetails', { id: item.id })}
            />
          )}
          isLoading={isLoading}
          listSkeletonItem={
            <Item paddingHorizontal={16} paddingVertical={16} gap={8}>
              <Skeleton show width={280} height={20} />
              <Skeleton show width={140} height={16} />
              <Skeleton show width={210} height={14} />
            </Item>
          }
          skeletonCount={5}
          emptyState={{
            icon: 'search',
            title: 'No Products Found',
            description: 'Try adjusting your search or filters',
          }}
          refreshing={refreshing}
          onRefresh={onRefresh}
          estimatedItemSize={80}
        />
      </Content>
    </Container>
  );
}
```

## Gösterilen Özellikler {#features-demonstrated}

- ✅ Arama işlevi
- ✅ Filtre modal'ı
- ✅ Pull-to-refresh
- ✅ Skeleton ile yükleme state'leri
- ✅ Empty state
- ✅ FlashList ile liste
- ✅ Navigation entegrasyonu

## Deneyin {#try-it-out}

Bu örneği kendi projenizde çalıştırabilir veya Expo Snack'te deneyebilirsiniz.
