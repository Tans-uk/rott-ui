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
