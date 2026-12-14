import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  Modal,
  Share,
  Image,
  Alert,
  Vibration,
  useColorScheme,
  Platform,
  SafeAreaView,
  StatusBar
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import * as FileSystem from 'expo-file-system';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import {
  ZIKIRLER,
  DUALAR,
  KAHRAMANLAR,
  GORSEL_HAVUZU,
  HAC_UMRE_DUALARI,
  HAC_UMRE_GORSELLERI
} from './data/icerikler';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const TEMALAR = {
  light: {
    arkaPlan: '#FAF8F5',
    kart: '#FFFFFF',
    anaRenk: '#1B4332',
    altin: '#C59B27',
    metin: '#1F2937',
    ikincilMetin: '#4B5563',
    sinir: '#E5E0D8',
    altMenu: '#FFFFFF',
    rozetArkaPlan: '#ECFDF5',
  },
  dark: {
    arkaPlan: '#0B1612',
    kart: '#12241E',
    anaRenk: '#2D6A4F',
    altin: '#E0B43C',
    metin: '#F3F4F6',
    ikincilMetin: '#9CA3AF',
    sinir: '#1F3A30',
    altMenu: '#0F1F19',
    rozetArkaPlan: '#183329',
  }
};

const YAZI_OLCEKLERI = {
  kucuk: { arapca: 18, metin: 13, satir: 19 },
  normal: { arapca: 21, metin: 14, satir: 21 },
  buyuk: { arapca: 25, metin: 16, satir: 25 },
};

// Çevrimdışı Namaz Vakti & Kıble için Şehir Koordinatları (Enlem, Boylam, Saat Dilimi)
const SEHIRLER = [
  { ad: 'Şanlıurfa', lat: 37.1674, lng: 38.7955, tz: 3 },
  { ad: 'İstanbul', lat: 41.0082, lng: 28.9784, tz: 3 },
  { ad: 'Ankara', lat: 39.9334, lng: 32.8597, tz: 3 },
  { ad: 'İzmir', lat: 38.4237, lng: 27.1428, tz: 3 },
  { ad: 'Malatya', lat: 38.3552, lng: 38.3095, tz: 3 },
  { ad: 'Adıyaman', lat: 37.7648, lng: 38.2786, tz: 3 },
  { ad: 'Gaziantep', lat: 37.0662, lng: 37.3833, tz: 3 },
  { ad: 'Konya', lat: 37.8746, lng: 32.4932, tz: 3 },
  { ad: 'Bursa', lat: 40.1885, lng: 29.0610, tz: 3 },
  { ad: 'Diyarbakır', lat: 37.9144, lng: 40.2306, tz: 3 },
  { ad: 'Erzurum', lat: 39.9000, lng: 41.2700, tz: 3 },
  { ad: 'Trabzon', lat: 41.0027, lng: 39.7168, tz: 3 },
  { ad: 'Antalya', lat: 36.8969, lng: 30.7133, tz: 3 },
  { ad: 'Adana', lat: 37.0000, lng: 35.3213, tz: 3 },
  { ad: 'Kayseri', lat: 38.7312, lng: 35.4787, tz: 3 },
  { ad: 'Mekke-i Mükerreme', lat: 21.4225, lng: 39.8262, tz: 3 },
  { ad: 'Medine-i Münevvere', lat: 24.4672, lng: 39.6111, tz: 3 },
];

// Astronomik Çevrimdışı Namaz Vakitleri & Kıble Hesaplayıcı
function namazVakitleriVeKibleHesapla(date, lat, lng, tz) {
  const rad = Math.PI / 180;
  const deg = 180 / Math.PI;
  const start = new Date(date.getFullYear(), 0, 0);
  const gunNo = Math.floor((date - start) / 86400000);
  const g = (2 * Math.PI / 365.25) * (gunNo - 1);

  const decl =
    0.006918 -
    0.399912 * Math.cos(g) +
    0.070257 * Math.sin(g) -
    0.006758 * Math.cos(2 * g) +
    0.000907 * Math.sin(2 * g);

  const eot =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(g) -
      0.032077 * Math.sin(g) -
      0.014615 * Math.cos(2 * g) -
      0.040849 * Math.sin(2 * g));

  const ogle = 12 + tz - lng / 15 - eot / 60;

  const saatAcisi = (aci) => {
    const cosH =
      (Math.sin(aci * rad) - Math.sin(lat * rad) * Math.sin(decl)) /
      (Math.cos(lat * rad) * Math.cos(decl));
    if (cosH > 1 || cosH < -1) return 0;
    return (Math.acos(cosH) * deg) / 15;
  };

  const ikindiAcisi = Math.atan(1 / (1 + Math.tan(Math.abs(lat * rad - decl)))) * deg;

  const imsak = ogle - saatAcisi(-18);
  const gunes = ogle - saatAcisi(-0.833);
  const ikindi = ogle + saatAcisi(ikindiAcisi);
  const aksam = ogle + saatAcisi(-0.833);
  const yatsi = ogle + saatAcisi(-17);

  const formatSaat = (saatOndalik) => {
    const toplamDk = Math.round(saatOndalik * 60);
    const s = Math.floor(((toplamDk / 60) % 24 + 24) % 24);
    const d = ((toplamDk % 60) + 60) % 60;
    return `${String(s).padStart(2, '0')}:${String(d).padStart(2, '0')}`;
  };

  // Kıble Açısı (Kuzeyden Saat Yönünde)
  const kabeLat = 21.4225 * rad;
  const kabeLng = 39.8262 * rad;
  const dLng = kabeLng - lng * rad;
  const y = Math.sin(dLng);
  const x = Math.cos(lat * rad) * Math.tan(kabeLat) - Math.sin(lat * rad) * Math.cos(dLng);
  const kibleAci = Math.round(((Math.atan2(y, x) * deg) + 360) % 360);

  return {
    vakitler: [
      { ad: 'İmsak', saat: formatSaat(imsak) },
      { ad: 'Güneş', saat: formatSaat(gunes) },
      { ad: 'Öğle', saat: formatSaat(ogle + 0.05) },
      { ad: 'İkindi', saat: formatSaat(ikindi) },
      { ad: 'Akşam', saat: formatSaat(aksam + 0.05) },
      { ad: 'Yatsı', saat: formatSaat(yatsi) },
    ],
    kibleAci,
  };
}

// Hicrî Takvim ve Mübarek Gün Bilgisi
function hicriBilgiAl() {
  try {
    const bugun = new Date();
    const hicriMetin = new Intl.DateTimeFormat('tr-TR-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(bugun);

    const parcalar = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'numeric',
    }).formatToParts(bugun);

    const ay = Number(parcalar.find((p) => p.type === 'month')?.value || 0);
    const gun = Number(parcalar.find((p) => p.type === 'day')?.value || 0);

    let ozelGun = null;
    if (ay === 1 && gun === 10) ozelGun = 'Aşûre Günü';
    else if (ay === 3 && gun === 12) ozelGun = 'Mevlid Kandili';
    else if (ay === 7 && gun <= 7) ozelGun = 'Üç Aylar Başlangıcı & Regâib Haftası';
    else if (ay === 7 && gun === 27) ozelGun = 'Mi’rac Kandili';
    else if (ay === 8 && gun === 15) ozelGun = 'Berat Kandili';
    else if (ay === 9) ozelGun = gun === 27 ? 'Kadir Gecesi' : `Mübarek Ramazan-ı Şerîf (${gun}. Gün)`;
    else if (ay === 10 && gun <= 3) ozelGun = 'Ramazan Bayramı';
    else if (ay === 12 && gun === 9) ozelGun = 'Arefe Günü';
    else if (ay === 12 && gun >= 10 && gun <= 13) ozelGun = 'Kurban Bayramı';
    else if (bugun.getDay() === 5) ozelGun = 'Hayırlı Cumalar';

    return { hicriMetin, ozelGun };
  } catch (e) {
    return { hicriMetin: 'Hicrî Takvim', ozelGun: null };
  }
}

export default function App() {
  const sistemTemasi = useColorScheme();
  const [temaModu, setTemaModu] = useState('auto');
  const aktifTemaAdi = temaModu === 'auto' ? (sistemTemasi || 'light') : temaModu;
  const renkler = TEMALAR[aktifTemaAdi];

  const [yaziBoyutu, setYaziBoyutu] = useState('normal');
  const olcek = YAZI_OLCEKLERI[yaziBoyutu];

  const [aktifSekme, setAktifSekme] = useState('bugun');
  const [favoriler, setFavoriler] = useState([]);
  const [aramaMetni, setAramaMetni] = useState('');
  const [duaBolumu, setDuaBolumu] = useState('peygamber'); // 'peygamber' | 'hac_umre' | 'defterim'
  const [duaFiltre, setDuaFiltre] = useState('tumu');
  const [hacUmreFiltre, setHacUmreFiltre] = useState('tumu');
  const [seciliKahraman, setSeciliKahraman] = useState(null);
  const [kaynakModalVeri, setKaynakModalVeri] = useState(null);
  const [yerelGorseller, setYerelGorseller] = useState({ cennet: {}, tarihi: {}, hacUmre: {} });
  const [onbellekDurumu, setOnbellekDurumu] = useState('Hazır');

  // 1. Zikirmatik Durumları
  const [zikirmatikAcik, setZikirmatikAcik] = useState(false);
  const [aktifZikir, setAktifZikir] = useState({ baslik: 'Serbest Tesbih', okunus: 'Sübhânallâh' });
  const [sayac, setSayac] = useState(0);
  const [hedefSayi, setHedefSayi] = useState(33);
  const [toplamTesbih, setToplamTesbih] = useState(0);

  // 2. Kişisel Dua Defteri / Emanetler
  const [duaNotlari, setDuaNotlari] = useState([]);
  const [yeniKisi, setYeniKisi] = useState('');
  const [yeniDuaNotu, setYeniDuaNotu] = useState('');

  // 3. Seçili Şehir (Namaz Vakitleri & Kıble)
  const [seciliSehirIndex, setSeciliSehirIndex] = useState(0);

  // 4. Görsel Paylaşım Kartı Modalı
  const [paylasKartVeri, setPaylasKartVeri] = useState(null);

  const [bildirimAyarlari, setBildirimAyarlari] = useState({
    zikir: { aktif: true, saat: 9, dakika: 0 },
    dua: { aktif: true, saat: 13, dakika: 0 },
    kahraman: { aktif: true, saat: 20, dakika: 0 },
  });

  const gunIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  const gununZikri = ZIKIRLER[gunIndex % ZIKIRLER.length];
  const gununDuasi = DUALAR[gunIndex % DUALAR.length];
  const gununKahramani = KAHRAMANLAR[gunIndex % KAHRAMANLAR.length];
  const { hicriMetin, ozelGun } = hicriBilgiAl();

  const aktifSehir = SEHIRLER[seciliSehirIndex] || SEHIRLER[0];
  const { vakitler, kibleAci } = namazVakitleriVeKibleHesapla(
    new Date(),
    aktifSehir.lat,
    aktifSehir.lng,
    aktifSehir.tz
  );

  useEffect(() => {
    verileriYukle();
    gorselOnbelleginiGuncelle(false);
    bildirimIzniVeDinleyici();
  }, []);

  const verileriYukle = async () => {
    try {
      const kayitliTema = await AsyncStorage.getItem('temaModu');
      if (kayitliTema) setTemaModu(kayitliTema);

      const kayitliYazi = await AsyncStorage.getItem('yaziBoyutu');
      if (kayitliYazi && YAZI_OLCEKLERI[kayitliYazi]) setYaziBoyutu(kayitliYazi);

      const kayitliFav = await AsyncStorage.getItem('favoriler');
      if (kayitliFav) setFavoriler(JSON.parse(kayitliFav));

      const kayitliBildirim = await AsyncStorage.getItem('bildirimAyarlari');
      if (kayitliBildirim) setBildirimAyarlari(JSON.parse(kayitliBildirim));

      const kayitliToplam = await AsyncStorage.getItem('toplamTesbih');
      if (kayitliToplam) setToplamTesbih(Number(kayitliToplam));

      const kayitliNotlar = await AsyncStorage.getItem('duaNotlari');
      if (kayitliNotlar) setDuaNotlari(JSON.parse(kayitliNotlar));

      const kayitliSehir = await AsyncStorage.getItem('seciliSehirIndex');
      if (kayitliSehir !== null) setSeciliSehirIndex(Number(kayitliSehir));
    } catch (e) {}
  };

  const gorselOnbelleginiGuncelle = async (zorla = false) => {
    try {
      const bugunStr = new Date().toISOString().slice(0, 10);
      const sonGuncelleme = await AsyncStorage.getItem('sonGorselGuncelleme');
      const kayitliYollar = await AsyncStorage.getItem('yerelGorseller');
      if (kayitliYollar) setYerelGorseller(JSON.parse(kayitliYollar));

      if (!zorla && sonGuncelleme === bugunStr) return;

      setOnbellekDurumu('Güncelleniyor...');
      const klasor = FileSystem.documentDirectory + 'gorseller/';
      await FileSystem.makeDirectoryAsync(klasor, { intermediates: true });

      const yeniCennet = {};
      for (let i = 0; i < GORSEL_HAVUZU.cennetManzaralari.length; i++) {
        const hedef = `${klasor}cennet_${i}.jpg`;
        const res = await FileSystem.downloadAsync(GORSEL_HAVUZU.cennetManzaralari[i], hedef);
        if (res.status === 200) yeniCennet[i] = res.uri;
      }

      const yeniTarihi = {};
      for (let i = 0; i < GORSEL_HAVUZU.tarihiSahneler.length; i++) {
        const hedef = `${klasor}tarihi_${i}.jpg`;
        const res = await FileSystem.downloadAsync(GORSEL_HAVUZU.tarihiSahneler[i], hedef);
        if (res.status === 200) yeniTarihi[i] = res.uri;
      }

      const yeniHacUmre = {};
      if (Array.isArray(HAC_UMRE_GORSELLERI)) {
        for (let i = 0; i < HAC_UMRE_GORSELLERI.length; i++) {
          const hedef = `${klasor}hacumre_${i}.jpg`;
          const res = await FileSystem.downloadAsync(HAC_UMRE_GORSELLERI[i], hedef);
          if (res.status === 200) yeniHacUmre[i] = res.uri;
        }
      }

      const guncel = { cennet: yeniCennet, tarihi: yeniTarihi, hacUmre: yeniHacUmre };
      setYerelGorseller(guncel);
      await AsyncStorage.setItem('yerelGorseller', JSON.stringify(guncel));
      await AsyncStorage.setItem('sonGorselGuncelleme', bugunStr);
      setOnbellekDurumu('Güncel');
      if (zorla) {
        Alert.alert('Tamamlandı', 'Çevrimdışı görsel önbelleği başarıyla yenilendi.');
      }
    } catch (e) {
      setOnbellekDurumu('Çevrimdışı Mod');
      if (zorla) {
        Alert.alert('Bilgi', 'İnternet bağlantısı olmadığı için mevcut önbellek korunuyor.');
      }
    }
  };

  const bildirimIzniVeDinleyici = async () => {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status === 'granted') {
      bildirimleriPlanla(bildirimAyarlari);
    }

    const sub = Notifications.addNotificationResponseReceivedListener(response => {
      const tip = response.notification.request.content.data?.tip;
      if (tip === 'zikir') setAktifSekme('zikirler');
      else if (tip === 'dua') setAktifSekme('dualar');
      else if (tip === 'kahraman') {
        setSeciliKahraman(gununKahramani);
        setAktifSekme('kahramanlar');
      }
    });
    return () => sub.remove();
  };

  const bildirimleriPlanla = async (ayarlar) => {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      if (ayarlar.zikir.aktif) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: `Günün Zikri: ${gununZikri.baslik}`,
            body: gununZikri.okunus,
            data: { tip: 'zikir' },
          },
          trigger: { hour: ayarlar.zikir.saat, minute: ayarlar.zikir.dakika, repeats: true },
        });
      }
      if (ayarlar.dua.aktif) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: `Günün Duası (${gununDuasi.peygamber})`,
            body: gununDuasi.anlam,
            data: { tip: 'dua' },
          },
          trigger: { hour: ayarlar.dua.saat, minute: ayarlar.dua.dakika, repeats: true },
        });
      }
      if (ayarlar.kahraman.aktif) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: `Günün İslam Kahramanı: ${gununKahramani.isim}`,
            body: gununKahramani.ozet,
            data: { tip: 'kahraman' },
          },
          trigger: { hour: ayarlar.kahraman.saat, minute: ayarlar.kahraman.dakika, repeats: true },
        });
      }
    } catch (e) {}
  };

  const bildirimDegistir = async (tur, yeniDeger) => {
    const guncel = { ...bildirimAyarlari, [tur]: { ...bildirimAyarlari[tur], ...yeniDeger } };
    setBildirimAyarlari(guncel);
    await AsyncStorage.setItem('bildirimAyarlari', JSON.stringify(guncel));
    bildirimleriPlanla(guncel);
  };

  const saatArtir = (tur) => {
    const yeniSaat = (bildirimAyarlari[tur].saat + 1) % 24;
    bildirimDegistir(tur, { saat: yeniSaat });
  };

  const temaSec = async (yeniTema) => {
    setTemaModu(yeniTema);
    await AsyncStorage.setItem('temaModu', yeniTema);
  };

  const temaDegistir = async () => {
    const siradaki = aktifTemaAdi === 'light' ? 'dark' : 'light';
    temaSec(siradaki);
  };

  const yaziBoyutuSec = async (boyut) => {
    setYaziBoyutu(boyut);
    await AsyncStorage.setItem('yaziBoyutu', boyut);
  };

  const sehirDegistir = async () => {
    const sonraki = (seciliSehirIndex + 1) % SEHIRLER.length;
    setSeciliSehirIndex(sonraki);
    await AsyncStorage.setItem('seciliSehirIndex', String(sonraki));
  };

  // Zikirmatik İşlevleri
  const zikirmatikAc = (zikirObj) => {
    setAktifZikir(zikirObj);
    setSayac(0);
    setZikirmatikAcik(true);
  };

  const tesbihArtir = async () => {
    const yeniSayac = sayac + 1;
    setSayac(yeniSayac);

    const yeniToplam = toplamTesbih + 1;
    setToplamTesbih(yeniToplam);
    await AsyncStorage.setItem('toplamTesbih', String(yeniToplam));

    if (hedefSayi > 0 && yeniSayac === hedefSayi) {
      Vibration.vibrate([0, 120, 80, 120]);
    } else {
      Vibration.vibrate(25);
    }
  };

  // Dua Defteri İşlevleri
  const duaNotuEkle = async () => {
    if (!yeniDuaNotu.trim()) return;
    const yeniKayit = {
      id: String(Date.now()),
      kisi: yeniKisi.trim() || 'Şahsî Niyaz',
      not: yeniDuaNotu.trim(),
      okundu: false,
    };
    const guncel = [yeniKayit, ...duaNotlari];
    setDuaNotlari(guncel);
    setYeniKisi('');
    setYeniDuaNotu('');
    await AsyncStorage.setItem('duaNotlari', JSON.stringify(guncel));
  };

  const duaNotuToggle = async (id) => {
    const guncel = duaNotlari.map((item) =>
      item.id === id ? { ...item, okundu: !item.okundu } : item
    );
    setDuaNotlari(guncel);
    await AsyncStorage.setItem('duaNotlari', JSON.stringify(guncel));
  };

  const duaNotuSil = async (id) => {
    const guncel = duaNotlari.filter((item) => item.id !== id);
    setDuaNotlari(guncel);
    await AsyncStorage.setItem('duaNotlari', JSON.stringify(guncel));
  };

  const favoriToggle = async (id) => {
    const guncel = favoriler.includes(id)
      ? favoriler.filter(item => item !== id)
      : [...favoriler, id];
    setFavoriler(guncel);
    await AsyncStorage.setItem('favoriler', JSON.stringify(guncel));
  };

  const favorileriTemizle = () => {
    Alert.alert(
      'Favorileri Sıfırla',
      'Kaydettiğiniz tüm favori zikir ve dualar silinecek. Onaylıyor musunuz?',
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Sıfırla',
          style: 'destructive',
          onPress: async () => {
            setFavoriler([]);
            await AsyncStorage.removeItem('favoriler');
          }
        }
      ]
    );
  };

  const paylasKartiAc = (baslik, altEtiket, okunus, anlam, gorselUri) => {
    setPaylasKartVeri({ baslik, altEtiket, okunus, anlam, gorselUri });
  };

  const paylasMetniGonder = async (veri) => {
    try {
      const cerceveliMesaj =
        `✨ *${veri.baslik}* (${veri.altEtiket})\n` +
        `━━━━━━━━━━━━━━━━━━\n` +
        `${veri.okunus}\n\n` +
        `"${veri.anlam}"\n` +
        `━━━━━━━━━━━━━━━━━━\n` +
        `📿 Maneviyat Rehberi`;
      await Share.share({ message: cerceveliMesaj });
    } catch (e) {}
  };

  const cennetGorseliAl = (idx) => {
    const gercekIdx = (idx + gunIndex) % GORSEL_HAVUZU.cennetManzaralari.length;
    return yerelGorseller.cennet?.[gercekIdx] || GORSEL_HAVUZU.cennetManzaralari[gercekIdx];
  };

  const tarihiGorselAl = (idx) => {
    const gercekIdx = idx % GORSEL_HAVUZU.tarihiSahneler.length;
    return yerelGorseller.tarihi?.[gercekIdx] || GORSEL_HAVUZU.tarihiSahneler[gercekIdx];
  };

  const hacUmreGorseliAl = (idx) => {
    if (!Array.isArray(HAC_UMRE_GORSELLERI) || HAC_UMRE_GORSELLERI.length === 0) {
      return cennetGorseliAl(idx);
    }
    const gercekIdx = idx % HAC_UMRE_GORSELLERI.length;
    return yerelGorseller.hacUmre?.[gercekIdx] || HAC_UMRE_GORSELLERI[gercekIdx];
  };

  const KaynakYapragiButonu = ({ kaynaklar, baslik }) => (
    <TouchableOpacity
      style={styles.kaynakButon}
      onPress={() => setKaynakModalVeri({ baslik, kaynaklar })}
    >
      <MaterialCommunityIcons name="feather" size={16} color={renkler.altin} />
      <Text style={[styles.kaynakButonYazi, { color: renkler.altin }]}>Kaynakça</Text>
    </TouchableOpacity>
  );

  // 1. BUGÜN SEKMESİ
  const renderBugun = () => (
    <ScrollView contentContainerStyle={styles.icerikBosluk}>
      <View style={styles.ustBar}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.ustAltBaslik, { color: renkler.altin }]}>
            Esselâmü Aleyküm • {hicriMetin}
          </Text>
          <Text style={[styles.anaBaslik, { color: renkler.metin }]}>Günün Manevi Akışı</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity
            style={[styles.temaButonu, { backgroundColor: renkler.kart, borderColor: renkler.sinir }]}
            onPress={() => zikirmatikAc(gununZikri)}
          >
            <MaterialCommunityIcons name="counter" size={20} color={renkler.altin} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.temaButonu, { backgroundColor: renkler.kart, borderColor: renkler.sinir }]}
            onPress={temaDegistir}
          >
            <Ionicons
              name={aktifTemaAdi === 'light' ? 'moon' : 'sunny'}
              size={20}
              color={renkler.altin}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Mübarek Gün / Cuma Rozeti */}
      {ozelGun ? (
        <View style={[styles.ozelGunKart, { backgroundColor: renkler.anaRenk, borderColor: renkler.altin }]}>
          <MaterialCommunityIcons name="crescent-moon" size={18} color="#E0B43C" />
          <Text style={styles.ozelGunYazi}>{ozelGun} Mübarek Olsun</Text>
        </View>
      ) : null}

      {/* Çevrimdışı Namaz Vakitleri ve Kıble Açısı Şeridi */}
      <View style={[styles.kart, { backgroundColor: renkler.kart, borderColor: renkler.sinir, padding: 14 }]}>
        <View style={styles.etiketSatir}>
          <TouchableOpacity onPress={sehirDegistir} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Ionicons name="location" size={15} color={renkler.altin} />
            <Text style={[styles.etiket, { color: renkler.altin }]}>{aktifSehir.ad.toUpperCase()} (DEĞİŞTİR)</Text>
          </TouchableOpacity>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Ionicons name="compass-outline" size={15} color={renkler.anaRenk} />
            <Text style={{ fontSize: 12, fontWeight: '700', color: renkler.anaRenk }}>Kıble: {kibleAci}°</Text>
          </View>
        </View>
        <View style={styles.vakitGrid}>
          {vakitler.map((v) => (
            <View key={v.ad} style={[styles.vakitKutu, { backgroundColor: renkler.rozetArkaPlan }]}>
              <Text style={{ fontSize: 11, color: renkler.ikincilMetin, fontWeight: '600' }}>{v.ad}</Text>
              <Text style={{ fontSize: 13, color: renkler.anaRenk, fontWeight: '800', marginTop: 2 }}>{v.saat}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Günün Zikir Sözü */}
      <View style={[styles.kart, { backgroundColor: renkler.kart, borderColor: renkler.sinir }]}>
        <Image source={{ uri: cennetGorseliAl(0) }} style={styles.kartKapak} />
        <View style={styles.kartIcerik}>
          <View style={styles.etiketSatir}>
            <Text style={[styles.etiket, { color: renkler.altin }]}>GÜNÜN ZİKİR SÖZÜ</Text>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <TouchableOpacity onPress={() => zikirmatikAc(gununZikri)}>
                <MaterialCommunityIcons name="counter" size={20} color={renkler.altin} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => paylasKartiAc(gununZikri.baslik, 'Günün Zikri', gununZikri.okunus, gununZikri.anlam, cennetGorseliAl(0))}
              >
                <Ionicons name="share-social-outline" size={20} color={renkler.anaRenk} />
              </TouchableOpacity>
            </View>
          </View>
          <Text style={[styles.kartBaslik, { color: renkler.metin }]}>{gununZikri.baslik}</Text>
          {gununZikri.arapca ? (
            <Text style={[styles.arapcaMetin, { color: renkler.metin, fontSize: olcek.arapca }]}>{gununZikri.arapca}</Text>
          ) : null}
          <Text style={[styles.okunusMetin, { color: renkler.anaRenk, fontSize: olcek.metin }]}>{gununZikri.okunus}</Text>
          <Text style={[styles.anlamMetin, { color: renkler.ikincilMetin, fontSize: olcek.metin, lineHeight: olcek.satir }]}>
            {gununZikri.anlam}
          </Text>
          <View style={styles.kartAltSatir}>
            <Text style={[styles.faziletKisa, { color: renkler.ikincilMetin }]} numberOfLines={2}>
              {gununZikri.fazilet}
            </Text>
            <KaynakYapragiButonu kaynaklar={gununZikri.kaynaklar} baslik={gununZikri.baslik} />
          </View>
        </View>
      </View>

      {/* Günün Peygamber Duası */}
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => { setDuaBolumu('peygamber'); setAktifSekme('dualar'); }}
        style={[styles.kart, { backgroundColor: renkler.kart, borderColor: renkler.sinir }]}
      >
        <View style={styles.kartIcerik}>
          <Text style={[styles.etiket, { color: renkler.altin }]}>GÜNÜN PEYGAMBER DUASI</Text>
          <Text style={[styles.kartBaslik, { color: renkler.metin }]}>
            {gununDuasi.peygamber} — {gununDuasi.baslik}
          </Text>
          {gununDuasi.arapca ? (
            <Text style={[styles.arapcaMetin, { color: renkler.metin, fontSize: olcek.arapca }]}>{gununDuasi.arapca}</Text>
          ) : null}
          <Text style={[styles.anlamMetin, { color: renkler.ikincilMetin, fontSize: olcek.metin, lineHeight: olcek.satir }]}>
            {gununDuasi.anlam}
          </Text>
          <View style={styles.kartAltSatir}>
            <Text style={{ color: renkler.anaRenk, fontWeight: '600', fontSize: 13 }}>Tüm Dualara Git →</Text>
            <KaynakYapragiButonu kaynaklar={gununDuasi.kaynaklar} baslik={gununDuasi.baslik} />
          </View>
        </View>
      </TouchableOpacity>

      {/* Günün Kahramanı */}
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => { setSeciliKahraman(gununKahramani); setAktifSekme('kahramanlar'); }}
        style={[styles.kart, { backgroundColor: renkler.kart, borderColor: renkler.sinir }]}
      >
        <Image source={{ uri: tarihiGorselAl(gununKahramani.gorselIndex) }} style={styles.kartKapakKucuk} />
        <View style={styles.kartIcerik}>
          <Text style={[styles.etiket, { color: renkler.altin }]}>GÜNÜN İSLAM KAHRAMANI</Text>
          <Text style={[styles.kartBaslik, { color: renkler.metin }]}>{gununKahramani.isim}</Text>
          <Text style={[styles.anlamMetin, { color: renkler.ikincilMetin, fontSize: olcek.metin, lineHeight: olcek.satir }]}>
            {gununKahramani.ozet}
          </Text>
          <View style={styles.kartAltSatir}>
            <Text style={{ color: renkler.anaRenk, fontWeight: '600', fontSize: 13 }}>Hayatını Oku →</Text>
            <KaynakYapragiButonu kaynaklar={gununKahramani.kaynaklar} baslik={gununKahramani.isim} />
          </View>
        </View>
      </TouchableOpacity>
    </ScrollView>
  );

  // 2. ZİKİRLER SEKMESİ
  const renderZikirler = () => (
    <ScrollView contentContainerStyle={styles.icerikBosluk}>
      <View style={styles.ustBar}>
        <Text style={[styles.anaBaslik, { color: renkler.metin }]}>Günlük Zikir Sözleri</Text>
        <TouchableOpacity
          onPress={() => zikirmatikAc({ baslik: 'Serbest Tesbih', okunus: 'Sübhânallâhi ve bi-hamdihî' })}
          style={[styles.tesbihRozetButon, { backgroundColor: renkler.anaRenk }]}
        >
          <MaterialCommunityIcons name="counter" size={16} color="#FFFFFF" />
          <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '700' }}>Zikirmatik ({toplamTesbih})</Text>
        </TouchableOpacity>
      </View>

      {ZIKIRLER.map((zikir) => {
        const fav = favoriler.includes(zikir.id);
        return (
          <View key={zikir.id} style={[styles.kart, { backgroundColor: renkler.kart, borderColor: renkler.sinir }]}>
            <Image source={{ uri: cennetGorseliAl(zikir.gorselIndex) }} style={styles.kartKapakKucuk} />
            <View style={styles.kartIcerik}>
              <View style={styles.etiketSatir}>
                <Text style={[styles.kartBaslik, { color: renkler.metin, flex: 1 }]}>{zikir.baslik}</Text>
                <View style={{ flexDirection: 'row', gap: 12 }}>
                  <TouchableOpacity onPress={() => favoriToggle(zikir.id)}>
                    <Ionicons name={fav ? 'heart' : 'heart-outline'} size={22} color={fav ? '#DC2626' : renkler.ikincilMetin} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => paylasKartiAc(zikir.baslik, 'Zikir Sözü', zikir.okunus, zikir.anlam, cennetGorseliAl(zikir.gorselIndex))}
                  >
                    <Ionicons name="share-social-outline" size={22} color={renkler.anaRenk} />
                  </TouchableOpacity>
                </View>
              </View>
              {zikir.arapca ? (
                <Text style={[styles.arapcaMetin, { color: renkler.metin, fontSize: olcek.arapca }]}>{zikir.arapca}</Text>
              ) : null}
              <Text style={[styles.okunusMetin, { color: renkler.anaRenk, fontSize: olcek.metin }]}>{zikir.okunus}</Text>
              <Text style={[styles.anlamMetin, { color: renkler.ikincilMetin, fontSize: olcek.metin, lineHeight: olcek.satir }]}>
                {zikir.anlam}
              </Text>
              <View style={[styles.faziletKutu, { backgroundColor: renkler.rozetArkaPlan }]}>
                <Text style={[styles.faziletMetin, { color: renkler.metin }]}>{zikir.fazilet}</Text>
              </View>
              <View style={styles.kartAltSatir}>
                <TouchableOpacity
                  onPress={() => zikirmatikAc(zikir)}
                  style={[styles.tesbihMiniButon, { backgroundColor: renkler.rozetArkaPlan }]}
                >
                  <MaterialCommunityIcons name="counter" size={16} color={renkler.anaRenk} />
                  <Text style={{ color: renkler.anaRenk, fontSize: 12, fontWeight: '700' }}>Tesbih Çek</Text>
                </TouchableOpacity>
                <KaynakYapragiButonu kaynaklar={zikir.kaynaklar} baslik={zikir.baslik} />
              </View>
            </View>
          </View>
        );
      })}
    </ScrollView>
  );

  // 3. DUALAR SEKMESİ (Peygamber Duaları + Hac & Umre + Kişisel Dua Defterim)
  const renderDualar = () => {
    const peygamberFiltreli = DUALAR.filter((d) => {
      const aramaUyumu =
        d.baslik.toLowerCase().includes(aramaMetni.toLowerCase()) ||
        d.peygamber.toLowerCase().includes(aramaMetni.toLowerCase()) ||
        d.anlam.toLowerCase().includes(aramaMetni.toLowerCase());
      const favUyumu = duaFiltre === 'tumu' || favoriler.includes(d.id);
      return aramaUyumu && favUyumu;
    });

    const hacUmreListe = Array.isArray(HAC_UMRE_DUALARI) ? HAC_UMRE_DUALARI : [];
    const hacUmreFiltreli = hacUmreListe.filter((d) => {
      const aramaUyumu =
        d.baslik.toLowerCase().includes(aramaMetni.toLowerCase()) ||
        d.altBaslik.toLowerCase().includes(aramaMetni.toLowerCase()) ||
        d.anlam.toLowerCase().includes(aramaMetni.toLowerCase());

      if (!aramaUyumu) return false;
      if (hacUmreFiltre === 'tumu') return true;
      if (hacUmreFiltre === 'favoriler') return favoriler.includes(d.id);
      return d.anaBaslik === hacUmreFiltre;
    });

    return (
      <ScrollView contentContainerStyle={styles.icerikBosluk}>
        <Text style={[styles.anaBaslik, { color: renkler.metin, marginBottom: 12 }]}>
          {duaBolumu === 'peygamber'
            ? 'Peygamber Duaları'
            : duaBolumu === 'hac_umre'
            ? 'Hac & Umre Duaları'
            : 'Dua Defterim & Emanetler'}
        </Text>

        {/* 3'lü Kategori Seçici */}
        <View style={[styles.bolumSeciciKutu, { backgroundColor: renkler.kart, borderColor: renkler.sinir }]}>
          {[
            { id: 'peygamber', ad: 'Peygamber' },
            { id: 'hac_umre', ad: 'Hac & Umre' },
            { id: 'defterim', ad: 'Defterim' },
          ].map((b) => (
            <TouchableOpacity
              key={b.id}
              onPress={() => { setDuaBolumu(b.id); setAramaMetni(''); }}
              style={[
                styles.bolumSeciciButon,
                duaBolumu === b.id && { backgroundColor: renkler.anaRenk }
              ]}
            >
              <Text style={[styles.bolumSeciciYazi, { color: duaBolumu === b.id ? '#FFFFFF' : renkler.metin }]}>
                {b.ad}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {duaBolumu === 'defterim' ? (
          <>
            <View style={[styles.kart, { backgroundColor: renkler.kart, borderColor: renkler.sinir, padding: 16 }]}>
              <Text style={[styles.kartBaslik, { color: renkler.metin }]}>Dua Emaneti veya Özel Niyaz Ekle</Text>
              <TextInput
                placeholder="Kimin için? (Örn: Annem, Ahmet Bey, Şahsî)"
                placeholderTextColor={renkler.ikincilMetin}
                value={yeniKisi}
                onChangeText={setYeniKisi}
                style={[styles.aramaKutusu, { backgroundColor: renkler.arkaPlan, color: renkler.metin, borderColor: renkler.sinir }]}
              />
              <TextInput
                placeholder="Dua notunuzu yazın..."
                placeholderTextColor={renkler.ikincilMetin}
                value={yeniDuaNotu}
                onChangeText={setYeniDuaNotu}
                multiline
                style={[
                  styles.aramaKutusu,
                  { backgroundColor: renkler.arkaPlan, color: renkler.metin, borderColor: renkler.sinir, minHeight: 70, textAlignVertical: 'top' }
                ]}
              />
              <TouchableOpacity
                onPress={duaNotuEkle}
                style={[styles.tamButon, { backgroundColor: renkler.anaRenk }]}
              >
                <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 14 }}>Deftere Kaydet</Text>
              </TouchableOpacity>
            </View>

            {duaNotlari.length === 0 ? (
              <Text style={[styles.anlamMetin, { color: renkler.ikincilMetin, textAlign: 'center', marginTop: 20 }]}>
                Henüz kayıtlı bir dua emanetiniz yok. Hac, umre veya günlük niyazlarınız için yukarıdan ekleyebilirsiniz.
              </Text>
            ) : (
              duaNotlari.map((item) => (
                <View key={item.id} style={[styles.kart, { backgroundColor: renkler.kart, borderColor: renkler.sinir, padding: 14 }]}>
                  <View style={styles.etiketSatir}>
                    <Text style={[styles.etiket, { color: renkler.altin }]}>{item.kisi.toUpperCase()}</Text>
                    <View style={{ flexDirection: 'row', gap: 14 }}>
                      <TouchableOpacity onPress={() => duaNotuToggle(item.id)}>
                        <Ionicons
                          name={item.okundu ? 'checkmark-circle' : 'ellipse-outline'}
                          size={22}
                          color={item.okundu ? renkler.anaRenk : renkler.ikincilMetin}
                        />
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => duaNotuSil(item.id)}>
                        <Ionicons name="trash-outline" size={20} color="#DC2626" />
                      </TouchableOpacity>
                    </View>
                  </View>
                  <Text
                    style={[
                      styles.anlamMetin,
                      {
                        color: renkler.metin,
                        fontSize: olcek.metin,
                        textDecorationLine: item.okundu ? 'line-through' : 'none',
                        opacity: item.okundu ? 0.6 : 1,
                      }
                    ]}
                  >
                    {item.not}
                  </Text>
                </View>
              ))
            )}
          </>
        ) : (
          <>
            <TextInput
              placeholder={duaBolumu === 'peygamber' ? 'Peygamber veya dua ara...' : 'Mekan veya hac/umre duası ara...'}
              placeholderTextColor={renkler.ikincilMetin}
              value={aramaMetni}
              onChangeText={setAramaMetni}
              style={[styles.aramaKutusu, { backgroundColor: renkler.kart, color: renkler.metin, borderColor: renkler.sinir }]}
            />

            {duaBolumu === 'peygamber' ? (
              <>
                <View style={styles.filtreSatiri}>
                  {['tumu', 'favoriler'].map((tip) => (
                    <TouchableOpacity
                      key={tip}
                      onPress={() => setDuaFiltre(tip)}
                      style={[
                        styles.filtreButon,
                        {
                          backgroundColor: duaFiltre === tip ? renkler.anaRenk : renkler.kart,
                          borderColor: renkler.sinir,
                        }
                      ]}
                    >
                      <Text style={{ color: duaFiltre === tip ? '#FFFFFF' : renkler.metin, fontWeight: '600' }}>
                        {tip === 'tumu' ? 'Tümü' : 'Favoriler'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {peygamberFiltreli.map((dua) => {
                  const fav = favoriler.includes(dua.id);
                  return (
                    <View key={dua.id} style={[styles.kart, { backgroundColor: renkler.kart, borderColor: renkler.sinir }]}>
                      <Image source={{ uri: cennetGorseliAl(dua.gorselIndex) }} style={styles.kartKapakKucuk} />
                      <View style={styles.kartIcerik}>
                        <View style={styles.etiketSatir}>
                          <Text style={[styles.etiket, { color: renkler.altin }]}>{dua.peygamber}</Text>
                          <TouchableOpacity onPress={() => favoriToggle(dua.id)}>
                            <Ionicons name={fav ? 'heart' : 'heart-outline'} size={22} color={fav ? '#DC2626' : renkler.ikincilMetin} />
                          </TouchableOpacity>
                        </View>
                        <Text style={[styles.kartBaslik, { color: renkler.metin }]}>{dua.baslik}</Text>
                        {dua.arapca ? (
                          <Text style={[styles.arapcaMetin, { color: renkler.metin, fontSize: olcek.arapca }]}>{dua.arapca}</Text>
                        ) : null}
                        <Text style={[styles.okunusMetin, { color: renkler.anaRenk, fontSize: olcek.metin }]}>{dua.okunus}</Text>
                        <Text style={[styles.anlamMetin, { color: renkler.ikincilMetin, fontSize: olcek.metin, lineHeight: olcek.satir }]}>
                          {dua.anlam}
                        </Text>
                        <View style={styles.kartAltSatir}>
                          <TouchableOpacity
                            onPress={() => paylasKartiAc(dua.baslik, dua.peygamber, dua.okunus, dua.anlam, cennetGorseliAl(dua.gorselIndex))}
                          >
                            <Text style={{ color: renkler.anaRenk, fontSize: 13, fontWeight: '600' }}>Kart Paylaş</Text>
                          </TouchableOpacity>
                          <KaynakYapragiButonu kaynaklar={dua.kaynaklar} baslik={dua.baslik} />
                        </View>
                      </View>
                    </View>
                  );
                })}
              </>
            ) : (
              <>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    {[
                      { id: 'tumu', ad: 'Tümü' },
                      { id: 'Hac Duaları', ad: 'Hac Duaları' },
                      { id: 'Umre Duaları', ad: 'Umre Duaları' },
                      { id: 'favoriler', ad: 'Favoriler' },
                    ].map((tip) => (
                      <TouchableOpacity
                        key={tip.id}
                        onPress={() => setHacUmreFiltre(tip.id)}
                        style={[
                          styles.filtreButon,
                          {
                            backgroundColor: hacUmreFiltre === tip.id ? renkler.anaRenk : renkler.kart,
                            borderColor: renkler.sinir,
                          }
                        ]}
                      >
                        <Text style={{ color: hacUmreFiltre === tip.id ? '#FFFFFF' : renkler.metin, fontWeight: '600' }}>
                          {tip.ad}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>

                {hacUmreFiltreli.map((dua) => {
                  const fav = favoriler.includes(dua.id);
                  return (
                    <View key={dua.id} style={[styles.kart, { backgroundColor: renkler.kart, borderColor: renkler.sinir }]}>
                      <Image source={{ uri: hacUmreGorseliAl(dua.gorselIndex) }} style={styles.kartKapakKucuk} />
                      <View style={styles.kartIcerik}>
                        <View style={styles.etiketSatir}>
                          <Text style={[styles.etiket, { color: renkler.altin }]}>
                            {dua.anaBaslik.toUpperCase()} • {dua.altBaslik.toUpperCase()}
                          </Text>
                          <TouchableOpacity onPress={() => favoriToggle(dua.id)}>
                            <Ionicons name={fav ? 'heart' : 'heart-outline'} size={22} color={fav ? '#DC2626' : renkler.ikincilMetin} />
                          </TouchableOpacity>
                        </View>
                        <Text style={[styles.kartBaslik, { color: renkler.metin }]}>{dua.baslik}</Text>
                        {dua.arapca ? (
                          <Text style={[styles.arapcaMetin, { color: renkler.metin, fontSize: olcek.arapca }]}>{dua.arapca}</Text>
                        ) : null}
                        <Text style={[styles.okunusMetin, { color: renkler.anaRenk, fontSize: olcek.metin }]}>{dua.okunus}</Text>
                        <Text style={[styles.anlamMetin, { color: renkler.ikincilMetin, fontSize: olcek.metin, lineHeight: olcek.satir }]}>
                          {dua.anlam}
                        </Text>
                        {dua.fazilet ? (
                          <View style={[styles.faziletKutu, { backgroundColor: renkler.rozetArkaPlan }]}>
                            <Text style={[styles.faziletMetin, { color: renkler.metin }]}>{dua.fazilet}</Text>
                          </View>
                        ) : null}
                        <View style={styles.kartAltSatir}>
                          <TouchableOpacity
                            onPress={() => paylasKartiAc(dua.baslik, dua.altBaslik, dua.okunus, dua.anlam, hacUmreGorseliAl(dua.gorselIndex))}
                          >
                            <Text style={{ color: renkler.anaRenk, fontSize: 13, fontWeight: '600' }}>Kart Paylaş</Text>
                          </TouchableOpacity>
                          <KaynakYapragiButonu kaynaklar={dua.kaynaklar} baslik={dua.baslik} />
                        </View>
                      </View>
                    </View>
                  );
                })}
              </>
            )}
          </>
        )}
      </ScrollView>
    );
  };

  // 4. KAHRAMANLAR SEKMESİ
  const renderKahramanlar = () => {
    if (seciliKahraman) {
      return (
        <ScrollView contentContainerStyle={styles.icerikBosluk}>
          <TouchableOpacity onPress={() => setSeciliKahraman(null)} style={styles.geriButonu}>
            <Ionicons name="arrow-back" size={22} color={renkler.anaRenk} />
            <Text style={{ color: renkler.anaRenk, fontWeight: '700', marginLeft: 6 }}>Tüm Kahramanlar</Text>
          </TouchableOpacity>
          <View style={[styles.kart, { backgroundColor: renkler.kart, borderColor: renkler.sinir }]}>
            <Image source={{ uri: tarihiGorselAl(seciliKahraman.gorselIndex) }} style={styles.kartKapak} />
            <View style={styles.kartIcerik}>
              <Text style={[styles.etiket, { color: renkler.altin }]}>{seciliKahraman.donem}</Text>
              <Text style={[styles.anaBaslik, { color: renkler.metin, marginTop: 4 }]}>{seciliKahraman.isim}</Text>
              <Text style={[styles.okunusMetin, { color: renkler.anaRenk, marginBottom: 12 }]}>{seciliKahraman.unvan}</Text>
              <Text style={[styles.hikayeMetin, { color: renkler.metin, fontSize: olcek.metin + 1, lineHeight: olcek.satir + 3 }]}>
                {seciliKahraman.hikaye}
              </Text>
              <View style={[styles.kartAltSatir, { marginTop: 18 }]}>
                <TouchableOpacity
                  onPress={() => paylasKartiAc(seciliKahraman.isim, seciliKahraman
