import type { Texts } from './en';

/** The Turkish texts; the type keeps them in step with the English ones. */
export const tr: Texts = {
  screens: {
    Wallet: 'Cüzdan',
    Cards: 'Kartlar',
    SendMoney: 'Para gönder',
    Shop: 'Mağaza',
    Product: 'Ürün',
    Checkout: 'Ödeme',
    SignIn: 'Giriş yap',
    Account: 'Hesap',
    Inbox: 'Gelen kutusu',
  },
  sign: { minus: 'eksi', plus: 'artı' },
  walletMenu: {
    wallet: 'Cüzdan',
    cards: 'Kartlar',
    send: 'Para gönder',
    inbox: 'Mesajlar',
    account: 'Hesap',
  },
  wallet: {
    backToApps: 'Uygulamalara dön',
    inbox: 'Mesajlar',
    inboxUnread: count => `Mesajlar, ${count} okunmamış`,
    totalBalance: 'Toplam bakiye',
    hideBalance: 'Bakiyeyi gizle',
    showBalance: 'Bakiyeyi göster',
    balanceHidden: 'Bakiye gizli',
    sendMoney: 'Para gönder',
    myCards: 'Kartlarım',
    filter: { all: 'Tümü', income: 'Gelen', spending: 'Giden' },
    pending: 'Bekliyor',
  },
  cards: {
    back: 'Geri',
    addCard: 'Kart ekle',
    cardName: 'Günlük',
    frozen: 'Donduruldu',
    cardLabel: (last4, holder, expires) =>
      `Günlük kart, son dört hanesi ${last4}, ${holder}, son kullanma ${expires}`,
    settings: 'Kart ayarları',
    freeze: 'Kartı dondur',
    freezeHint: 'Sen açana kadar tüm ödemeleri durdurur',
    online: 'İnternetten ödeme',
    contactless: 'Temassız ödeme',
    alerts: 'Ödeme bildirimleri',
    required: 'Zorunlu',
    limit: 'Harcama limiti',
    perDay: amount => `Günlük ${amount}`,
    copy: 'Kart numarasını kopyala',
    copied: 'Kopyalandı',
    freezeTitle: 'Kart dondurulsun mu?',
    freezeText: 'Ödemeler ve para çekme işlemleri reddedilecek.',
    cancel: 'Vazgeç',
    freezeConfirm: 'Dondur',
    added: 'Kart eklendi',
    addedText: last4 => `Son dört hanesi ${last4} olan kartın kullanıma hazır.`,
    sheet: {
      number: 'Kart numarası',
      expires: 'Son kullanma',
      cvc: 'CVC',
      add: 'Kartı ekle',
      close: 'Kapat',
    },
  },
  seed: {
    day: {
      now: 'Az önce',
      today: time => `Bugün, ${time}`,
      yesterday: 'Dün',
      date: (day, month) =>
        `${day} ${
          [
            'Ocak',
            'Şubat',
            'Mart',
            'Nisan',
            'Mayıs',
            'Haziran',
            'Temmuz',
            'Ağustos',
            'Eylül',
            'Ekim',
            'Kasım',
            'Aralık',
          ][month - 1]
        }`,
    },
    transaction: {
      transitPass: 'Ulaşım kartı',
      shopOrder: 'Mağaza siparişi',
    },
    contactNote: {
      paidBack: 'Dün borcunu ödedi',
      sharedBill: 'Geçen hafta hesabı bölüştünüz',
      rent: 'Kira, her ay',
      newContact: 'Yeni kişi',
    },
    slot: {
      tomorrowMorning: 'Yarın, 09.00–12.00',
      tomorrowAfternoon: 'Yarın, 14.00–18.00',
      fridayMorning: 'Cuma, 09.00–12.00',
      saturday: 'Cumartesi, 10.00–14.00',
    },
    message: {
      moneyIn: {
        title: 'Jonas sana $40 gönderdi',
        body: 'Cumartesi akşamki yemek için. Tekrar teşekkürler!',
      },
      shipped: {
        title: 'Siparişin kargoya verildi',
        body: 'Deri gezdirme tasması yarın 09.00–12.00 arasında geliyor.',
      },
      billDue: {
        title: 'Son ödeme günü 24 Aralık',
        body: 'City Electric, $62.10. Otomatik ödeme açık.',
      },
      statement: {
        title: 'Hesap özetin hazır',
        body: 'Kasım ayı özetini okuyabilirsin.',
      },
      order: {
        title: 'Siparişin alındı',
        body: (total, slot) => `Toplam ${total}. Teslimat: ${slot}.`,
      },
    },
  },
};
