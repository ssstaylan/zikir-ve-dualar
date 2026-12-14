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
  const [duaBolumu, setDuaBolumu] = useState('peygamber');
  const [duaFiltre, setDuaFiltre] = useState('tumu');
  const [hacUmreFiltre, setHacUmreFiltre] = useState('tumu');
  const [seciliKahraman, setSeciliKahraman] = useState(null);
  const [kaynakModalVeri, setKaynakModalVeri] = useState(null);
  const [yerelGorseller, setYerelGorseller] = useState({ cennet: {}, tarihi: {}, hacUmre: {} });
  const [onbellekDurumu, setOnbellekDurumu] = useState('Hazır');

  const [zikirmatikAcik, setZikirmatikAcik] = useState(false);
  const [aktifZikir, setAktifZikir] = useState({ baslik: 'Serbest Tesbih', okunus: 'Sübhânallâh' });
  const [sayac, setSayac] = useState(0);
  const [hedefSayi, setHedefSayi] = useState(33);
  const [toplamTesbih, setToplamTesbih] = useState(0);

  const [duaNotlari, setDuaNotlari] = useState([]);
  const [yeniKisi, setYeniKisi] = useState('');
  const [yeniDuaNotu, setYeniDuaNotu] = useState('');

  const [seciliSehirIndex, setSeciliSehirIndex] = useState(0);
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
        `🪶 *Maneviyat* • Günlük Zikir, Dua & İslam Tarihi`;
      await Share.share({
        title: `Maneviyat — ${veri.baslik}`,
        message: cerceveliMesaj,
      });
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

      {ozelGun ? (
        <View style={[styles.ozelGunKart, { backgroundColor: renkler.anaRenk, borderColor: renkler.altin }]}>
          <MaterialCommunityIcons name="crescent-moon" size={18} color="#E0B43C" />
          <Text style={styles.ozelGunYazi}>{ozelGun} Mübarek Olsun</Text>
        </View>
      ) : null}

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

  // 3. DUALAR SEKMESİ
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
                            style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
                            onPress={() => paylasKartiAc(dua.baslik, dua.peygamber, dua.okunus, dua.anlam, cennetGorseliAl(dua.gorselIndex))}
                          >
                            <Ionicons name="share-social-outline" size={18} color={renkler.anaRenk} />
                            <Text style={{ color: renkler.anaRenk, fontSize: 13, fontWeight: '600' }}>Paylaş</Text>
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
                            style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
                            onPress={() => paylasKartiAc(dua.baslik, dua.altBaslik, dua.okunus, dua.anlam, hacUmreGorseliAl(dua.gorselIndex))}
                          >
                            <Ionicons name="share-social-outline" size={18} color={renkler.anaRenk} />
                            <Text style={{ color: renkler.anaRenk, fontSize: 13, fontWeight: '600' }}>Paylaş</Text>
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
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
                  onPress={() => paylasKartiAc(seciliKahraman.isim, seciliKahraman.unvan, seciliKahraman.donem, seciliKahraman.ozet, tarihiGorselAl(seciliKahraman.gorselIndex))}
                >
                  <Ionicons name="share-social-outline" size={18} color={renkler.anaRenk} />
                  <Text style={{ color: renkler.anaRenk, fontWeight: '600' }}>Paylaş</Text>
                </TouchableOpacity>
                <KaynakYapragiButonu kaynaklar={seciliKahraman.kaynaklar} baslik={seciliKahraman.isim} />
              </View>
            </View>
          </View>
        </ScrollView>
      );
    }

    return (
      <ScrollView contentContainerStyle={styles.icerikBosluk}>
        <Text style={[styles.anaBaslik, { color: renkler.metin, marginBottom: 14 }]}>İslam Kahramanları</Text>
        {KAHRAMANLAR.map((k) => (
          <TouchableOpacity
            key={k.id}
            activeOpacity={0.9}
            onPress={() => setSeciliKahraman(k)}
            style={[styles.kart, { backgroundColor: renkler.kart, borderColor: renkler.sinir }]}
          >
            <Image source={{ uri: tarihiGorselAl(k.gorselIndex) }} style={styles.kartKapak} />
            <View style={styles.kartIcerik}>
              <Text style={[styles.etiket, { color: renkler.altin }]}>{k.unvan} • {k.donem}</Text>
              <Text style={[styles.kartBaslik, { color: renkler.metin }]}>{k.isim}</Text>
              <Text style={[styles.anlamMetin, { color: renkler.ikincilMetin, fontSize: olcek.metin, lineHeight: olcek.satir }]}>
                {k.ozet}
              </Text>
              <View style={styles.kartAltSatir}>
                <Text style={{ color: renkler.anaRenk, fontWeight: '700', fontSize: 13 }}>Tamamını Oku →</Text>
                <KaynakYapragiButonu kaynaklar={k.kaynaklar} baslik={k.isim} />
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  };

  // 5. AYARLAR SEKMESİ
  const renderAyarlar = () => (
    <ScrollView contentContainerStyle={styles.icerikBosluk}>
      <Text style={[styles.anaBaslik, { color: renkler.metin, marginBottom: 14 }]}>Ayarlar</Text>

      <View style={[styles.kart, { backgroundColor: renkler.kart, borderColor: renkler.sinir, padding: 16 }]}>
        <View style={styles.ayarBaslikSatir}>
          <Ionicons name="compass-outline" size={20} color={renkler.altin} />
          <Text style={[styles.kartBaslik, { color: renkler.metin, marginBottom: 0 }]}>Şehir ve Kıble Konumu</Text>
        </View>
        <View style={[styles.bildirimSatir, { borderColor: renkler.sinir }]}>
          <View>
            <Text style={[styles.bildirimAd, { color: renkler.metin }]}>{aktifSehir.ad}</Text>
            <Text style={{ fontSize: 12, color: renkler.ikincilMetin }}>Kıble Açısı: Kuzeyden {kibleAci}°</Text>
          </View>
          <TouchableOpacity
            onPress={sehirDegistir}
            style={[styles.saatKutu, { backgroundColor: renkler.rozetArkaPlan }]}
          >
            <Text style={[styles.saatYazi, { color: renkler.anaRenk }]}>Şehir Değiştir</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.kart, { backgroundColor: renkler.kart, borderColor: renkler.sinir, padding: 16 }]}>
        <View style={styles.ayarBaslikSatir}>
          <Ionicons name="color-palette-outline" size={20} color={renkler.altin} />
          <Text style={[styles.kartBaslik, { color: renkler.metin, marginBottom: 0 }]}>Görünüm Teması</Text>
        </View>
        <View style={[styles.bolumSeciciKutu, { backgroundColor: renkler.arkaPlan, borderColor: renkler.sinir, marginBottom: 0, marginTop: 8 }]}>
          {[
            { id: 'auto', ad: 'Sistem' },
            { id: 'light', ad: 'Gündüz' },
            { id: 'dark', ad: 'Gece' }
          ].map((t) => (
            <TouchableOpacity
              key={t.id}
              onPress={() => temaSec(t.id)}
              style={[
                styles.bolumSeciciButon,
                temaModu === t.id && { backgroundColor: renkler.anaRenk }
              ]}
            >
              <Text style={[styles.bolumSeciciYazi, { color: temaModu === t.id ? '#FFFFFF' : renkler.metin }]}>
                {t.ad}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={[styles.kart, { backgroundColor: renkler.kart, borderColor: renkler.sinir, padding: 16 }]}>
        <View style={styles.ayarBaslikSatir}>
          <Ionicons name="text-outline" size={20} color={renkler.altin} />
          <Text style={[styles.kartBaslik, { color: renkler.metin, marginBottom: 0 }]}>Yazı Boyutu</Text>
        </View>
        <View style={[styles.bolumSeciciKutu, { backgroundColor: renkler.arkaPlan, borderColor: renkler.sinir, marginBottom: 0, marginTop: 8 }]}>
          {[
            { id: 'kucuk', ad: 'Küçük' },
            { id: 'normal', ad: 'Normal' },
            { id: 'buyuk', ad: 'Büyük' }
          ].map((b) => (
            <TouchableOpacity
              key={b.id}
              onPress={() => yaziBoyutuSec(b.id)}
              style={[
                styles.bolumSeciciButon,
                yaziBoyutu === b.id && { backgroundColor: renkler.anaRenk }
              ]}
            >
              <Text style={[styles.bolumSeciciYazi, { color: yaziBoyutu === b.id ? '#FFFFFF' : renkler.metin }]}>
                {b.ad}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={[styles.kart, { backgroundColor: renkler.kart, borderColor: renkler.sinir, padding: 16 }]}>
        <View style={styles.ayarBaslikSatir}>
          <Ionicons name="notifications-outline" size={20} color={renkler.altin} />
          <Text style={[styles.kartBaslik, { color: renkler.metin, marginBottom: 0 }]}>Günlük Hatırlatmalar</Text>
        </View>
        {[
          { key: 'zikir', ad: 'Günlük Zikir Sözü' },
          { key: 'dua', ad: 'Günün Peygamber Duası' },
          { key: 'kahraman', ad: 'Günün İslam Kahramanı' }
        ].map((item) => (
          <View key={item.key} style={[styles.bildirimSatir, { borderColor: renkler.sinir }]}>
            <Text style={[styles.bildirimAd, { color: renkler.metin }]}>{item.ad}</Text>
            <View style={styles.bildirimKontrol}>
              <TouchableOpacity
                onPress={() => saatArtir(item.key)}
                style={[styles.saatKutu, { backgroundColor: renkler.rozetArkaPlan }]}
              >
                <Text style={[styles.saatYazi, { color: renkler.anaRenk }]}>
                  {String(bildirimAyarlari[item.key].saat).padStart(2, '0')}:00
                </Text>
              </TouchableOpacity>
              <Switch
                value={bildirimAyarlari[item.key].aktif}
                onValueChange={(val) => bildirimDegistir(item.key, { aktif: val })}
                trackColor={{ false: '#9CA3AF', true: renkler.anaRenk }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        ))}
      </View>

      <View style={[styles.kart, { backgroundColor: renkler.kart, borderColor: renkler.sinir, padding: 16 }]}>
        <View style={styles.ayarBaslikSatir}>
          <Ionicons name="server-outline" size={20} color={renkler.altin} />
          <Text style={[styles.kartBaslik, { color: renkler.metin, marginBottom: 0 }]}>Veri ve Zikir İstatistiği</Text>
        </View>

        <View style={[styles.bildirimSatir, { borderColor: renkler.sinir }]}>
          <View>
            <Text style={[styles.bildirimAd, { color: renkler.metin }]}>Toplam Çekilen Tesbih</Text>
            <Text style={{ fontSize: 12, color: renkler.ikincilMetin }}>{toplamTesbih} zikir kaydedildi</Text>
          </View>
          <TouchableOpacity
            onPress={() => zikirmatikAc({ baslik: 'Serbest Tesbih', okunus: 'Sübhânallâh' })}
            style={[styles.saatKutu, { backgroundColor: renkler.rozetArkaPlan }]}
          >
            <Text style={[styles.saatYazi, { color: renkler.anaRenk }]}>Zikirmatik Aç</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.bildirimSatir, { borderColor: renkler.sinir }]}>
          <View>
            <Text style={[styles.bildirimAd, { color: renkler.metin }]}>Çevrimdışı Görsel Havuzu</Text>
            <Text style={{ fontSize: 12, color: renkler.ikincilMetin }}>Durum: {onbellekDurumu}</Text>
          </View>
          <TouchableOpacity
            onPress={() => gorselOnbelleginiGuncelle(true)}
            style={[styles.saatKutu, { backgroundColor: renkler.rozetArkaPlan }]}
          >
            <Text style={[styles.saatYazi, { color: renkler.anaRenk }]}>Yenile</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.bildirimSatir, { borderColor: renkler.sinir }]}>
          <View>
            <Text style={[styles.bildirimAd, { color: renkler.metin }]}>Kayıtlı Favoriler</Text>
            <Text style={{ fontSize: 12, color: renkler.ikincilMetin }}>{favoriler.length} içerik kayıtlı</Text>
          </View>
          <TouchableOpacity
            onPress={favorileriTemizle}
            style={[styles.saatKutu, { backgroundColor: '#FEE2E2' }]}
          >
            <Text style={[styles.saatYazi, { color: '#DC2626' }]}>Sıfırla</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.kart, { backgroundColor: renkler.kart, borderColor: renkler.sinir, padding: 16 }]}>
        <View style={styles.ayarBaslikSatir}>
          <MaterialCommunityIcons name="feather" size={20} color={renkler.altin} />
          <Text style={[styles.kartBaslik, { color: renkler.metin, marginBottom: 0 }]}>Uygulama Bilgisi</Text>
        </View>
        <Text style={[styles.anlamMetin, { color: renkler.ikincilMetin }]}>
          Hicrî takvim, çevrimdışı namaz vakitleri, kıble açısı, titreşimli Zikirmatik, kişisel dua defteri ve 80 kaynaklı içerik cihazınızda tamamen çevrimdışı çalışır.
        </Text>
        <Text style={[styles.etiket, { color: renkler.altin, marginTop: 10 }]}>
          SÜRÜM 2.5 • TAM ÇEVRİMDIŞI KÜLLİYAT
        </Text>
      </View>
    </ScrollView>
  );

  return (
    <SafeAreaView style={[styles.ekran, { backgroundColor: renkler.arkaPlan }]}>
      <StatusBar barStyle={aktifTemaAdi === 'light' ? 'dark-content' : 'light-content'} />

      <View style={{ flex: 1 }}>
        {aktifSekme === 'bugun' && renderBugun()}
        {aktifSekme === 'zikirler' && renderZikirler()}
        {aktifSekme === 'dualar' && renderDualar()}
        {aktifSekme === 'kahramanlar' && renderKahramanlar()}
        {aktifSekme === 'ayarlar' && renderAyarlar()}
      </View>

      {/* ZİKİRMATİK MODAL PENCERESİ */}
      <Modal
        visible={zikirmatikAcik}
        transparent
        animationType="slide"
        onRequestClose={() => setZikirmatikAcik(false)}
      >
        <View style={styles.modalArkaPlan}>
          <View style={[styles.modalKutu, { backgroundColor: renkler.kart, borderColor: renkler.altin, alignItems: 'center' }]}>
            <View style={[styles.modalBaslikSatir, { width: '100%' }]}>
              <Text style={[styles.kartBaslik, { color: renkler.metin, marginBottom: 0 }]}>Zikirmatik</Text>
              <TouchableOpacity onPress={() => setZikirmatikAcik(false)}>
                <Ionicons name="close" size={26} color={renkler.ikincilMetin} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.etiket, { color: renkler.altin, marginTop: 6 }]}>{aktifZikir.baslik}</Text>
            <Text style={[styles.okunusMetin, { color: renkler.metin, textAlign: 'center', marginVertical: 6 }]}>
              {aktifZikir.okunus}
            </Text>

            <View style={{ flexDirection: 'row', gap: 10, marginVertical: 10 }}>
              {[33, 99, 0].map((h) => (
                <TouchableOpacity
                  key={h}
                  onPress={() => { setHedefSayi(h); setSayac(0); }}
                  style={[
                    styles.filtreButon,
                    {
                      backgroundColor: hedefSayi === h ? renkler.anaRenk : renkler.arkaPlan,
                      borderColor: renkler.sinir,
                    }
                  ]}
                >
                  <Text style={{ color: hedefSayi === h ? '#FFFFFF' : renkler.metin, fontWeight: '700' }}>
                    {h === 0 ? 'Serbest' : `${h} Hedef`}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={tesbihArtir}
              style={[styles.zikirDaire, { backgroundColor: renkler.anaRenk, borderColor: renkler.altin }]}
            >
              <Text style={styles.zikirSayiYazi}>{sayac}</Text>
              <Text style={{ color: '#E0B43C', fontSize: 12, fontWeight: '700', marginTop: 4 }}>
                {hedefSayi > 0 ? `Hedef: ${hedefSayi}` : 'Dokun ve Zikret'}
              </Text>
            </TouchableOpacity>

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginTop: 14, alignItems: 'center' }}>
              <Text style={{ color: renkler.ikincilMetin, fontSize: 13 }}>Genel Toplam: {toplamTesbih}</Text>
              <TouchableOpacity
                onPress={() => setSayac(0)}
                style={[styles.saatKutu, { backgroundColor: renkler.rozetArkaPlan }]}
              >
                <Text style={[styles.saatYazi, { color: renkler.anaRenk }]}>Sayacı Sıfırla</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* PAYLAŞIM KARTI ÖNİZLEME MODALI (ALTIN TÜY ROZETLİ) */}
      <Modal
        visible={!!paylasKartVeri}
        transparent
        animationType="fade"
        onRequestClose={() => setPaylasKartVeri(null)}
      >
        <View style={styles.modalArkaPlan}>
          <View style={[styles.modalKutu, { backgroundColor: renkler.kart, borderColor: renkler.altin }]}>
            <View style={styles.modalBaslikSatir}>
              <Text style={[styles.kartBaslik, { color: renkler.metin, marginBottom: 0 }]}>Manevi Paylaşım Kartı</Text>
              <TouchableOpacity onPress={() => setPaylasKartVeri(null)}>
                <Ionicons name="close" size={24} color={renkler.ikincilMetin} />
              </TouchableOpacity>
            </View>

            {paylasKartVeri ? (
              <View style={[styles.paylasOnizlemeKart, { backgroundColor: '#1B4332', borderColor: '#C59B27' }]}>
                <Image source={{ uri: paylasKartVeri.gorselUri }} style={{ width: '100%', height: 110, opacity: 0.85 }} />
                <View style={{ padding: 16 }}>
                  <Text style={{ color: '#E0B43C', fontSize: 11, fontWeight: '800', letterSpacing: 1 }}>
                    {paylasKartVeri.altEtiket.toUpperCase()}
                  </Text>
                  <Text style={{ color: '#FFFFFF', fontSize: 17, fontWeight: '800', marginVertical: 6 }}>
                    {paylasKartVeri.baslik}
                  </Text>
                  <Text style={{ color: '#D1FAE5', fontSize: 13, fontStyle: 'italic', marginBottom: 8 }}>
                    {paylasKartVeri.okunus}
                  </Text>
                  <Text style={{ color: '#F3F4F6', fontSize: 13, lineHeight: 20 }}>
                    "{paylasKartVeri.anlam}"
                  </Text>

                  <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    alignSelf: 'flex-end',
                    gap: 6,
                    marginTop: 14,
                    paddingVertical: 4,
                    paddingHorizontal: 10,
                    borderRadius: 12,
                    backgroundColor: 'rgba(197, 155, 39, 0.18)',
                    borderWidth: 1,
                    borderColor: '#C59B27'
                  }}>
                    <MaterialCommunityIcons name="feather" size={14} color="#E0B43C" />
                    <Text style={{ color: '#E0B43C', fontSize: 11, fontWeight: '800', letterSpacing: 0.6 }}>
                      MANEVİYAT
                    </Text>
                  </View>
                </View>
              </View>
            ) : null}

            <TouchableOpacity
              onPress={() => paylasMetniGonder(paylasKartVeri)}
              style={[styles.tamButon, { backgroundColor: renkler.altin, marginTop: 12 }]}
            >
              <Text style={{ color: '#1F2937', fontWeight: '800', fontSize: 14 }}>Mesaj / Durum Olarak Paylaş</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Kaynakça Alt Penceresi */}
      <Modal
        visible={!!kaynakModalVeri}
        transparent
        animationType="slide"
        onRequestClose={() => setKaynakModalVeri(null)}
      >
        <TouchableOpacity
          style={styles.modalArkaPlan}
          activeOpacity={1}
          onPress={() => setKaynakModalVeri(null)}
        >
          <View style={[styles.modalKutu, { backgroundColor: renkler.kart, borderColor: renkler.altin }]}>
            <View style={styles.modalBaslikSatir}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <MaterialCommunityIcons name="feather" size={20} color={renkler.altin} />
                <Text style={[styles.kartBaslik, { color: renkler.metin, marginBottom: 0 }]}>Kaynakça</Text>
              </View>
              <TouchableOpacity onPress={() => setKaynakModalVeri(null)}>
                <Ionicons name="close" size={24} color={renkler.ikincilMetin} />
              </TouchableOpacity>
            </View>
            <Text style={[styles.okunusMetin, { color: renkler.altin, marginBottom: 12 }]}>
              {kaynakModalVeri?.baslik}
            </Text>
            {kaynakModalVeri?.kaynaklar.map((k, idx) => (
              <View key={idx} style={[styles.kaynakSatir, { borderColor: renkler.sinir }]}>
                <Text style={[styles.kaynakEser, { color: renkler.metin }]}>{k.eser}</Text>
                <Text style={[styles.anlamMetin, { color: renkler.ikincilMetin }]}>Müellif / Yazar: {k.yazar}</Text>
                {k.detay ? <Text style={[styles.anlamMetin, { color: renkler.anaRenk }]}>{k.detay}</Text> : null}
              </View>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Alt Menü (5 Sekme) */}
      <View style={[styles.altMenu, { backgroundColor: renkler.altMenu, borderColor: renkler.sinir }]}>
        {[
          { id: 'bugun', ad: 'Bugün', ikon: 'sunny-outline' },
          { id: 'zikirler', ad: 'Zikirler', ikon: 'sparkles-outline' },
          { id: 'dualar', ad: 'Dualar', ikon: 'book-outline' },
          { id: 'kahramanlar', ad: 'Kahramanlar', ikon: 'shield-checkmark-outline' },
          { id: 'ayarlar', ad: 'Ayarlar', ikon: 'settings-outline' },
        ].map((sekme) => {
          const secili = aktifSekme === sekme.id;
          return (
            <TouchableOpacity
              key={sekme.id}
              style={styles.sekmeButon}
              onPress={() => {
                setSeciliKahraman(null);
                setAktifSekme(sekme.id);
              }}
            >
              <Ionicons
                name={sekme.ikon}
                size={21}
                color={secili ? renkler.altin : renkler.ikincilMetin}
              />
              <Text style={[styles.sekmeYazi, { color: secili ? renkler.altin : renkler.ikincilMetin }]}>
                {sekme.ad}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  ekran: { flex: 1, paddingTop: Platform.OS === 'android' ? 28 : 0 },
  icerikBosluk: { padding: 16, paddingBottom: 32 },
  ustBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  ustAltBaslik: { fontSize: 12, fontWeight: '700', letterSpacing: 0.4 },
  anaBaslik: { fontSize: 22, fontWeight: '800' },
  temaButonu: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  ozelGunKart: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 12, borderWidth: 1, marginBottom: 14 },
  ozelGunYazi: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  vakitGrid: { flexDirection: 'row', justifyContent: 'space-between', gap: 4, marginTop: 6 },
  vakitKutu: { flex: 1, alignItems: 'center', paddingVertical: 7, borderRadius: 10 },
  kart: { borderRadius: 16, borderWidth: 1, marginBottom: 16, overflow: 'hidden' },
  kartKapak: { width: '100%', height: 155 },
  kartKapakKucuk: { width: '100%', height: 115 },
  kartIcerik: { padding: 16 },
  etiketSatir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  etiket: { fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  kartBaslik: { fontSize: 17, fontWeight: '700', marginBottom: 8 },
  arapcaMetin: { fontSize: 21, textAlign: 'right', lineHeight: 34, marginVertical: 8, fontWeight: '600' },
  okunusMetin: { fontSize: 14, fontStyle: 'italic', marginBottom: 6, lineHeight: 20 },
  anlamMetin: { fontSize: 14, lineHeight: 21 },
  hikayeMetin: { fontSize: 15, lineHeight: 24 },
  faziletKisa: { fontSize: 12, flex: 1, marginRight: 8 },
  faziletKutu: { padding: 10, borderRadius: 10, marginTop: 10 },
  faziletMetin: { fontSize: 13, lineHeight: 19 },
  kartAltSatir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  kaynakButon: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 4, paddingHorizontal: 8 },
  kaynakButonYazi: { fontSize: 12, fontWeight: '700' },
  tesbihRozetButon: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 7, paddingHorizontal: 12, borderRadius: 20 },
  tesbihMiniButon: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 5, paddingHorizontal: 10, borderRadius: 8 },
  zikirDaire: { width: 175, height: 175, borderRadius: 88, borderWidth: 4, alignItems: 'center', justifyContent: 'center', marginVertical: 8 },
  zikirSayiYazi: { color: '#FFFFFF', fontSize: 44, fontWeight: '800' },
  paylasOnizlemeKart: { borderRadius: 16, borderWidth: 2, overflow: 'hidden', marginTop: 10 },
  tamButon: { paddingVertical: 12, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  ayarBaslikSatir: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  bildirimSatir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderTopWidth: 1 },
  bildirimAd: { fontSize: 14, fontWeight: '600' },
  bildirimKontrol: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  saatKutu: { paddingVertical: 5, paddingHorizontal: 10, borderRadius: 8 },
  saatYazi: { fontSize: 13, fontWeight: '700' },
  bolumSeciciKutu: { flexDirection: 'row', borderRadius: 14, borderWidth: 1, padding: 4, marginBottom: 12 },
  bolumSeciciButon: { flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: 'center' },
  bolumSeciciYazi: { fontSize: 13, fontWeight: '700' },
  aramaKutusu: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, marginBottom: 10 },
  filtreSatiri: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  filtreButon: { paddingVertical: 7, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1 },
  geriButonu: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  altMenu: { flexDirection: 'row', borderTopWidth: 1, paddingVertical: 8 },
  sekmeButon: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  sekmeYazi: { fontSize: 10, fontWeight: '700', marginTop: 3 },
  modalArkaPlan: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  modalKutu: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, borderTopWidth: 2 },
  modalBaslikSatir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  kaynakSatir: { paddingVertical: 10, borderTopWidth: 1 },
  kaynakEser: { fontSize: 15, fontWeight: '700', marginBottom: 2 }
});
