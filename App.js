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
  ActivityIndicator,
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
  { ad: 'Şanlıurfa', apiCity: 'Sanliurfa', country: 'Turkey', lat: 37.1674, lng: 38.7955 },
  { ad: 'İstanbul', apiCity: 'Istanbul', country: 'Turkey', lat: 41.0082, lng: 28.9784 },
  { ad: 'Ankara', apiCity: 'Ankara', country: 'Turkey', lat: 39.9334, lng: 32.8597 },
  { ad: 'İzmir', apiCity: 'Izmir', country: 'Turkey', lat: 38.4237, lng: 27.1428 },
  { ad: 'Malatya', apiCity: 'Malatya', country: 'Turkey', lat: 38.3552, lng: 38.3095 },
  { ad: 'Adıyaman', apiCity: 'Adiyaman', country: 'Turkey', lat: 37.7648, lng: 38.2786 },
  { ad: 'Adana', apiCity: 'Adana', country: 'Turkey', lat: 37.0000, lng: 35.3213 },
  { ad: 'Afyonkarahisar', apiCity: 'Afyonkarahisar', country: 'Turkey', lat: 38.7507, lng: 30.5567 },
  { ad: 'Ağrı', apiCity: 'Agri', country: 'Turkey', lat: 39.7191, lng: 43.0503 },
  { ad: 'Aksaray', apiCity: 'Aksaray', country: 'Turkey', lat: 38.3687, lng: 34.0370 },
  { ad: 'Amasya', apiCity: 'Amasya', country: 'Turkey', lat: 40.6499, lng: 35.8353 },
  { ad: 'Antalya', apiCity: 'Antalya', country: 'Turkey', lat: 36.8969, lng: 30.7133 },
  { ad: 'Ardahan', apiCity: 'Ardahan', country: 'Turkey', lat: 41.1105, lng: 42.7022 },
  { ad: 'Artvin', apiCity: 'Artvin', country: 'Turkey', lat: 41.1828, lng: 41.8183 },
  { ad: 'Aydın', apiCity: 'Aydin', country: 'Turkey', lat: 37.8560, lng: 27.8416 },
  { ad: 'Balıkesir', apiCity: 'Balikesir', country: 'Turkey', lat: 39.6484, lng: 27.8826 },
  { ad: 'Bartın', apiCity: 'Bartin', country: 'Turkey', lat: 41.6344, lng: 32.3375 },
  { ad: 'Batman', apiCity: 'Batman', country: 'Turkey', lat: 37.8812, lng: 41.1351 },
  { ad: 'Bayburt', apiCity: 'Bayburt', country: 'Turkey', lat: 40.2552, lng: 40.2249 },
  { ad: 'Bilecik', apiCity: 'Bilecik', country: 'Turkey', lat: 40.0567, lng: 30.0665 },
  { ad: 'Bingöl', apiCity: 'Bingol', country: 'Turkey', lat: 38.8855, lng: 40.4966 },
  { ad: 'Bitlis', apiCity: 'Bitlis', country: 'Turkey', lat: 38.4006, lng: 42.1095 },
  { ad: 'Bolu', apiCity: 'Bolu', country: 'Turkey', lat: 40.7392, lng: 31.6089 },
  { ad: 'Burdur', apiCity: 'Burdur', country: 'Turkey', lat: 37.7203, lng: 30.2908 },
  { ad: 'Bursa', apiCity: 'Bursa', country: 'Turkey', lat: 40.1885, lng: 29.0610 },
  { ad: 'Çanakkale', apiCity: 'Canakkale', country: 'Turkey', lat: 40.1553, lng: 26.4142 },
  { ad: 'Çankırı', apiCity: 'Cankiri', country: 'Turkey', lat: 40.6013, lng: 33.6134 },
  { ad: 'Çorum', apiCity: 'Corum', country: 'Turkey', lat: 40.5506, lng: 34.9556 },
  { ad: 'Denizli', apiCity: 'Denizli', country: 'Turkey', lat: 37.7765, lng: 29.0864 },
  { ad: 'Diyarbakır', apiCity: 'Diyarbakir', country: 'Turkey', lat: 37.9144, lng: 40.2306 },
  { ad: 'Düzce', apiCity: 'Duzce', country: 'Turkey', lat: 40.8438, lng: 31.1565 },
  { ad: 'Edirne', apiCity: 'Edirne', country: 'Turkey', lat: 41.6818, lng: 26.5623 },
  { ad: 'Elazığ', apiCity: 'Elazig', country: 'Turkey', lat: 38.6810, lng: 39.2264 },
  { ad: 'Erzincan', apiCity: 'Erzincan', country: 'Turkey', lat: 39.7500, lng: 39.5000 },
  { ad: 'Erzurum', apiCity: 'Erzurum', country: 'Turkey', lat: 39.9000, lng: 41.2700 },
  { ad: 'Eskişehir', apiCity: 'Eskisehir', country: 'Turkey', lat: 39.7767, lng: 30.5206 },
  { ad: 'Gaziantep', apiCity: 'Gaziantep', country: 'Turkey', lat: 37.0662, lng: 37.3833 },
  { ad: 'Giresun', apiCity: 'Giresun', country: 'Turkey', lat: 40.9128, lng: 38.3895 },
  { ad: 'Gümüşhane', apiCity: 'Gumushane', country: 'Turkey', lat: 40.4386, lng: 39.5086 },
  { ad: 'Hakkâri', apiCity: 'Hakkari', country: 'Turkey', lat: 37.5833, lng: 43.7333 },
  { ad: 'Hatay', apiCity: 'Antakya', country: 'Turkey', lat: 36.2021, lng: 36.1605 },
  { ad: 'Iğdır', apiCity: 'Igdir', country: 'Turkey', lat: 39.9167, lng: 44.0333 },
  { ad: 'Isparta', apiCity: 'Isparta', country: 'Turkey', lat: 37.7648, lng: 30.5566 },
  { ad: 'Kahramanmaraş', apiCity: 'Kahramanmaras', country: 'Turkey', lat: 37.5858, lng: 36.9371 },
  { ad: 'Karabük', apiCity: 'Karabuk', country: 'Turkey', lat: 41.2061, lng: 32.6204 },
  { ad: 'Karaman', apiCity: 'Karaman', country: 'Turkey', lat: 37.1759, lng: 33.2287 },
  { ad: 'Kars', apiCity: 'Kars', country: 'Turkey', lat: 40.6167, lng: 43.1000 },
  { ad: 'Kastamonu', apiCity: 'Kastamonu', country: 'Turkey', lat: 41.3887, lng: 33.7827 },
  { ad: 'Kayseri', apiCity: 'Kayseri', country: 'Turkey', lat: 38.7312, lng: 35.4787 },
  { ad: 'Kırıkkale', apiCity: 'Kirikkale', country: 'Turkey', lat: 39.8468, lng: 33.5153 },
  { ad: 'Kırklareli', apiCity: 'Kirklareli', country: 'Turkey', lat: 41.7333, lng: 27.2167 },
  { ad: 'Kırşehir', apiCity: 'Kirsehir', country: 'Turkey', lat: 39.1425, lng: 34.1709 },
  { ad: 'Kilis', apiCity: 'Kilis', country: 'Turkey', lat: 36.7184, lng: 37.1212 },
  { ad: 'Kocaeli', apiCity: 'Izmit', country: 'Turkey', lat: 40.8533, lng: 29.8815 },
  { ad: 'Konya', apiCity: 'Konya', country: 'Turkey', lat: 37.8746, lng: 32.4932 },
  { ad: 'Kütahya', apiCity: 'Kutahya', country: 'Turkey', lat: 39.4167, lng: 29.9833 },
  { ad: 'Manisa', apiCity: 'Manisa', country: 'Turkey', lat: 38.6191, lng: 27.4289 },
  { ad: 'Mardin', apiCity: 'Mardin', country: 'Turkey', lat: 37.3212, lng: 40.7245 },
  { ad: 'Mersin', apiCity: 'Mersin', country: 'Turkey', lat: 36.8000, lng: 34.6333 },
  { ad: 'Muğla', apiCity: 'Mugla', country: 'Turkey', lat: 37.2153, lng: 28.3636 },
  { ad: 'Muş', apiCity: 'Mus', country: 'Turkey', lat: 38.9462, lng: 41.7539 },
  { ad: 'Nevşehir', apiCity: 'Nevsehir', country: 'Turkey', lat: 38.6939, lng: 34.6857 },
  { ad: 'Niğde', apiCity: 'Nigde', country: 'Turkey', lat: 37.9667, lng: 34.6833 },
  { ad: 'Ordu', apiCity: 'Ordu', country: 'Turkey', lat: 40.9839, lng: 37.8764 },
  { ad: 'Osmaniye', apiCity: 'Osmaniye', country: 'Turkey', lat: 37.0742, lng: 36.2478 },
  { ad: 'Rize', apiCity: 'Rize', country: 'Turkey', lat: 41.0201, lng: 40.5234 },
  { ad: 'Sakarya', apiCity: 'Adapazari', country: 'Turkey', lat: 40.7569, lng: 30.3783 },
  { ad: 'Samsun', apiCity: 'Samsun', country: 'Turkey', lat: 41.2928, lng: 36.3313 },
  { ad: 'Siirt', apiCity: 'Siirt', country: 'Turkey', lat: 37.9333, lng: 41.9500 },
  { ad: 'Sinop', apiCity: 'Sinop', country: 'Turkey', lat: 42.0231, lng: 35.1531 },
  { ad: 'Sivas', apiCity: 'Sivas', country: 'Turkey', lat: 39.7477, lng: 37.0179 },
  { ad: 'Tekirdağ', apiCity: 'Tekirdag', country: 'Turkey', lat: 40.9833, lng: 27.5167 },
  { ad: 'Tokat', apiCity: 'Tokat', country: 'Turkey', lat: 40.3167, lng: 36.5500 },
  { ad: 'Trabzon', apiCity: 'Trabzon', country: 'Turkey', lat: 41.0027, lng: 39.7168 },
  { ad: 'Tunceli', apiCity: 'Tunceli', country: 'Turkey', lat: 39.1079, lng: 39.5401 },
  { ad: 'Uşak', apiCity: 'Usak', country: 'Turkey', lat: 38.6823, lng: 29.4082 },
  { ad: 'Van', apiCity: 'Van', country: 'Turkey', lat: 38.4891, lng: 43.4089 },
  { ad: 'Yalova', apiCity: 'Yalova', country: 'Turkey', lat: 40.6500, lng: 29.2667 },
  { ad: 'Yozgat', apiCity: 'Yozgat', country: 'Turkey', lat: 39.8181, lng: 34.8147 },
  { ad: 'Zonguldak', apiCity: 'Zonguldak', country: 'Turkey', lat: 41.4564, lng: 31.7987 },
  { ad: 'Mekke-i Mükerreme', apiCity: 'Makkah', country: 'Saudi Arabia', lat: 21.4225, lng: 39.8262 },
  { ad: 'Medine-i Münevvere', apiCity: 'Madinah', country: 'Saudi Arabia', lat: 24.4672, lng: 39.6111 },
];

function kibleAcisiHesapla(lat, lng) {
  const rad = Math.PI / 180;
  const deg = 180 / Math.PI;
  const kabeLat = 21.4225 * rad;
  const kabeLng = 39.8262 * rad;
  const dLng = kabeLng - lng * rad;
  const y = Math.sin(dLng);
  const x = Math.cos(lat * rad) * Math.tan(kabeLat) - Math.sin(lat * rad) * Math.cos(dLng);
  return Math.round(((Math.atan2(y, x) * deg) + 360) % 360);
}

function bugunTarihAnahtari(date = new Date()) {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();
  return `${d}-${m}-${y}`;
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

  const [seciliSehir, setSeciliSehir] = useState(SEHIRLER[0]);
  const [sehirModalAcik, setSehirModalAcik] = useState(false);
  const [sehirArama, setSehirArama] = useState('');
  const [aylikVakitHaritasi, setAylikVakitHaritasi] = useState({});
  const [vakitDurumNotu, setVakitDurumNotu] = useState('Diyanet Vakitleri Yükleniyor...');
  const [vakitYukleniyor, setVakitYukleniyor] = useState(false);
  const [otomatikKonumAktif, setOtomatikKonumAktif] = useState(true);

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

  const bugunKey = bugunTarihAnahtari();
  const bugunVakitObj = aylikVakitHaritasi[bugunKey];
  const gosterilenVakitler = [
    { ad: 'İmsak', saat: bugunVakitObj?.Imsak || '--:--' },
    { ad: 'Güneş', saat: bugunVakitObj?.Sunrise || '--:--' },
    { ad: 'Öğle', saat: bugunVakitObj?.Dhuhr || '--:--' },
    { ad: 'İkindi', saat: bugunVakitObj?.Asr || '--:--' },
    { ad: 'Akşam', saat: bugunVakitObj?.Maghrib || '--:--' },
    { ad: 'Yatsı', saat: bugunVakitObj?.Isha || '--:--' },
  ];
  const kibleAci = kibleAcisiHesapla(seciliSehir.lat, seciliSehir.lng);

  useEffect(() => {
    baslangicYuklemesi();
    gorselOnbelleginiGuncelle(false);
    bildirimIzniVeDinleyici();
  }, []);

  const baslangicYuklemesi = async () => {
    let aktifSehirObj = SEHIRLER[0];
    let otoKonum = true;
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

      const kayitliOto = await AsyncStorage.getItem('otomatikKonumAktif');
      if (kayitliOto !== null) {
        otoKonum = JSON.parse(kayitliOto);
        setOtomatikKonumAktif(otoKonum);
      }

      const kayitliSehirStr = await AsyncStorage.getItem('seciliSehirObj');
      if (kayitliSehirStr) {
        aktifSehirObj = JSON.parse(kayitliSehirStr);
        setSeciliSehir(aktifSehirObj);
      }

      const kayitliVakitlerStr = await AsyncStorage.getItem(`diyanet_aylik_${aktifSehirObj.apiCity}`);
      if (kayitliVakitlerStr) {
        const parsed = JSON.parse(kayitliVakitlerStr);
        setAylikVakitHaritasi(parsed);
        setVakitDurumNotu(`Diyanet 1 Aylık Önbellek (${Object.keys(parsed).length} gün)`);
      }
    } catch (e) {}

    if (otoKonum) {
      konumdanSehirBulVeVakitIndir(aktifSehirObj, false);
    } else {
      diyanetAylikVakitIndir(aktifSehirObj, false);
    }
  };

  const konumdanSehirBulVeVakitIndir = async (yedekSehir = seciliSehir, kullaniciIstegi = true) => {
    setVakitYukleniyor(true);
    try {
      const geoRes = await fetch('https://ipwho.is/');
      const geoData = await geoRes.json();

      if (geoData && geoData.success && geoData.latitude && geoData.longitude) {
        let enYakin = SEHIRLER[0];
        let minMesafe = Infinity;
        for (const s of SEHIRLER) {
          const dLat = s.lat - geoData.latitude;
          const dLng = s.lng - geoData.longitude;
          const mesafe = dLat * dLat + dLng * dLng;
          if (mesafe < minMesafe) {
            minMesafe = mesafe;
            enYakin = s;
          }
        }

        setSeciliSehir(enYakin);
        await AsyncStorage.setItem('seciliSehirObj', JSON.stringify(enYakin));
        await diyanetAylikVakitIndir(enYakin, kullaniciIstegi);
        if (kullaniciIstegi) {
          Alert.alert('Konum Güncellendi', `${enYakin.ad} için Diyanet 1 aylık namaz vakitleri indirildi.`);
        }
        setVakitYukleniyor(false);
        return;
      }
    } catch (e) {}

    await diyanetAylikVakitIndir(yedekSehir, kullaniciIstegi);
    setVakitYukleniyor(false);
  };

  const diyanetAylikVakitIndir = async (sehirObj, uyariGoster = false) => {
    setVakitYukleniyor(true);
    try {
      const simdi = new Date();
      const yil = simdi.getFullYear();
      const ay = simdi.getMonth() + 1;
      const sonrakiAy = ay === 12 ? 1 : ay + 1;
      const sonrakiYil = ay === 12 ? yil + 1 : yil;

      const [resBuAy, resGelecekAy] = await Promise.all([
        fetch(`https://api.aladhan.com/v1/calendarByCity/${yil}/${ay}?city=${encodeURIComponent(sehirObj.apiCity)}&country=${encodeURIComponent(sehirObj.country)}&method=13`),
        fetch(`https://api.aladhan.com/v1/calendarByCity/${sonrakiYil}/${sonrakiAy}?city=${encodeURIComponent(sehirObj.apiCity)}&country=${encodeURIComponent(sehirObj.country)}&method=13`)
      ]);

      const jsonBuAy = await resBuAy.json();
      const jsonGelecekAy = await resGelecekAy.json();

      const tumGunler = [
        ...(Array.isArray(jsonBuAy?.data) ? jsonBuAy.data : []),
        ...(Array.isArray(jsonGelecekAy?.data) ? jsonGelecekAy.data : [])
      ];

      if (tumGunler.length > 0) {
        const yeniHarita = {};
        for (const gunItem of tumGunler) {
          const tarihStr = gunItem?.date?.gregorian?.date;
          const t = gunItem?.timings;
          if (tarihStr && t) {
            const temizSaat = (s) => (s ? s.split(' ')[0] : '--:--');
            yeniHarita[tarihStr] = {
              Imsak: temizSaat(t.Imsak),
              Sunrise: temizSaat(t.Sunrise),
              Dhuhr: temizSaat(t.Dhuhr),
              Asr: temizSaat(t.Asr),
              Maghrib: temizSaat(t.Maghrib),
              Isha: temizSaat(t.Isha),
            };
          }
        }

        setAylikVakitHaritasi(yeniHarita);
        await AsyncStorage.setItem(`diyanet_aylik_${sehirObj.apiCity}`, JSON.stringify(yeniHarita));
        setVakitDurumNotu(`Diyanet Resmi • 1 Aylık Vakitler Güncel`);
      } else {
        throw new Error('Veri boş');
      }
    } catch (e) {
      const kayitliStr = await AsyncStorage.getItem(`diyanet_aylik_${sehirObj.apiCity}`);
      if (kayitliStr) {
        const parsed = JSON.parse(kayitliStr);
        setAylikVakitHaritasi(parsed);
        setVakitDurumNotu(`Diyanet Çevrimdışı Önbellek Aktif`);
      } else {
        setVakitDurumNotu(`İnternete bağlanınca Diyanet vakitleri inecek`);
      }
      if (uyariGoster) {
        Alert.alert('Çevrimdışı Mod', 'İnternet bağlantısı bulunamadı. Telefonda kayıtlı 1 aylık Diyanet vakitleri gösteriliyor.');
      }
    } finally {
      setVakitYukleniyor(false);
    }
  };

  const sehirSec = async (sehirObj) => {
    setSeciliSehir(sehirObj);
    setSehirModalAcik(false);
    setSehirArama('');
    await AsyncStorage.setItem('seciliSehirObj', JSON.stringify(sehirObj));

    const kayitliStr = await AsyncStorage.getItem(`diyanet_aylik_${sehirObj.apiCity}`);
    if (kayitliStr) {
      setAylikVakitHaritasi(JSON.parse(kayitliStr));
    }
    await diyanetAylikVakitIndir(sehirObj, false);
  };

  const otomatikKonumToggle = async (val) => {
    setOtomatikKonumAktif(val);
    await AsyncStorage.setItem('otomatikKonumAktif', JSON.stringify(val));
    if (val) {
      konumdanSehirBulVeVakitIndir(seciliSehir, true);
    }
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

  // Sadece Altın Tüy İkonu (Yazısız Zarif Kaynakça Butonu)
  const KaynakYapragiButonu = ({ kaynaklar, baslik }) => (
    <TouchableOpacity
      style={styles.kaynakButon}
      onPress={() => setKaynakModalVeri({ baslik, kaynaklar })}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
    >
      <MaterialCommunityIcons name="feather" size={18} color={renkler.altin} />
    </TouchableOpacity>
  );

  // 1. BUGÜN SEKMESİ
  const renderBugun = () => (
    <ScrollView contentContainerStyle={styles.icerikBosluk}>
      <View style={styles.ustBar}>
        <View style={{ flex: 1 }}>
          <View style={styles.sanatliMarkaSatir}>
            <Text style={[styles.sanatliSus, { color: renkler.altin }]}>✦</Text>
            <Text style={[styles.sanatliMarkaBaslik, { color: renkler.anaRenk }]}>Maneviyat</Text>
            <Text style={[styles.sanatliSus, { color: renkler.altin }]}>✦</Text>
          </View>
          <Text style={[styles.ustAltBaslik, { color: renkler.altin }]}>
            Esselâmü Aleyküm • {hicriMetin}
          </Text>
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

      {/* Diyanet Resmi 1 Aylık Namaz Vakitleri Kartı */}
      <View style={[styles.kart, { backgroundColor: renkler.kart, borderColor: renkler.sinir, padding: 14 }]}>
        <View style={styles.etiketSatir}>
          <TouchableOpacity
            onPress={() => setSehirModalAcik(true)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
          >
            <Ionicons name="location" size={15} color={renkler.altin} />
            <Text style={[styles.etiket, { color: renkler.altin }]}>
              {seciliSehir.ad.toUpperCase()} ▼
            </Text>
          </TouchableOpacity>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <TouchableOpacity
              onPress={() => konumdanSehirBulVeVakitIndir(seciliSehir, true)}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}
            >
              {vakitYukleniyor ? (
                <ActivityIndicator size="small" color={renkler.altin} />
              ) : (
                <Ionicons name="navigate-circle-outline" size={16} color={renkler.anaRenk} />
              )}
              <Text style={{ fontSize: 11, fontWeight: '700', color: renkler.anaRenk }}>Konumdan Bul</Text>
            </TouchableOpacity>
            <Text style={{ fontSize: 11, fontWeight: '700', color: renkler.ikincilMetin }}>Kıble: {kibleAci}°</Text>
          </View>
        </View>

        <View style={styles.vakitGrid}>
          {gosterilenVakitler.map((v) => (
            <View key={v.ad} style={[styles.vakitKutu, { backgroundColor: renkler.rozetArkaPlan }]}>
              <Text style={{ fontSize: 11, color: renkler.ikincilMetin, fontWeight: '600' }}>{v.ad}</Text>
              <Text style={{ fontSize: 13, color: renkler.anaRenk, fontWeight: '800', marginTop: 2 }}>{v.saat}</Text>
            </View>
          ))}
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
          <Text style={{ fontSize: 11, color: renkler.ikincilMetin }}>{vakitDurumNotu}</Text>
          <TouchableOpacity onPress={() => diyanetAylikVakitIndir(seciliSehir, true)}>
            <Text style={{ fontSize: 11, fontWeight: '700', color: renkler.altin }}>Yenile ↻</Text>
          </TouchableOpacity>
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
          <Text style={[styles.kartBaslik, { color: renkler.metin, marginBottom: 0 }]}>Diyanet Namaz Vakitleri</Text>
        </View>

        <View style={[styles.bildirimSatir, { borderColor: renkler.sinir }]}>
          <View>
            <Text style={[styles.bildirimAd, { color: renkler.metin }]}>{seciliSehir.ad}</Text>
            <Text style={{ fontSize: 12, color: renkler.ikincilMetin }}>Kıble Açısı: Kuzeyden {kibleAci}°</Text>
          </View>
          <TouchableOpacity
            onPress={() => setSehirModalAcik(true)}
            style={[styles.saatKutu, { backgroundColor: renkler.rozetArkaPlan }]}
          >
            <Text style={[styles.saatYazi, { color: renkler.anaRenk }]}>Şehir Seç</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.bildirimSatir, { borderColor: renkler.sinir }]}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Text style={[styles.bildirimAd, { color: renkler.metin }]}>Otomatik Konum Güncellemesi</Text>
            <Text style={{ fontSize: 12, color: renkler.ikincilMetin }}>
              İnternet açıldığında konumu algılayıp 1 aylık Diyanet vakitlerini indirir.
            </Text>
          </View>
          <Switch
            value={otomatikKonumAktif}
            onValueChange={otomatikKonumToggle}
            trackColor={{ false: '#9CA3AF', true: renkler.anaRenk }}
            thumbColor="#FFFFFF"
          />
        </View>

        <View style={[styles.bildirimSatir, { borderColor: renkler.sinir }]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.bildirimAd, { color: renkler.metin }]}>1 Aylık Vakit Tablosu</Text>
            <Text style={{ fontSize: 12, color: renkler.ikincilMetin }}>{vakitDurumNotu}</Text>
          </View>
          <TouchableOpacity
            onPress={() => diyanetAylikVakitIndir(seciliSehir, true)}
            style={[styles.saatKutu, { backgroundColor: renkler.rozetArkaPlan }]}
          >
            <Text style={[styles.saatYazi, { color: renkler.anaRenk }]}>Şimdi İndir</Text>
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
    </ScrollView>
  );

  const filtrelenmisSehirler = SEHIRLER.filter((s) =>
    s.ad.toLowerCase().includes(sehirArama.toLowerCase())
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

      {/* ŞEHİR SEÇİM PENCERESİ */}
      <Modal
        visible={sehirModalAcik}
        transparent
        animationType="slide"
        onRequestClose={() => setSehirModalAcik(false)}
      >
        <View style={styles.modalArkaPlan}>
          <View style={[styles.modalKutu, { backgroundColor: renkler.kart, borderColor: renkler.altin, maxHeight: '80%' }]}>
            <View style={styles.modalBaslikSatir}>
              <Text style={[styles.kartBaslik, { color: renkler.metin, marginBottom: 0 }]}>Şehir Seçin</Text>
              <TouchableOpacity onPress={() => setSehirModalAcik(false)}>
                <Ionicons name="close" size={24} color={renkler.ikincilMetin} />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={() => {
                setSehirModalAcik(false);
                konumdanSehirBulVeVakitIndir(seciliSehir, true);
              }}
              style={[styles.tamButon, { backgroundColor: renkler.anaRenk, marginVertical: 10, flexDirection: 'row', gap: 8 }]}
            >
              <Ionicons name="navigate" size={16} color="#FFFFFF" />
              <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 13 }}>Konumumu Otomatik Bul</Text>
            </TouchableOpacity>

            <TextInput
              placeholder="İl veya kutsal belde adı yazın..."
              placeholderTextColor={renkler.ikincilMetin}
              value={sehirArama}
              onChangeText={setSehirArama}
              style={[styles.aramaKutusu, { backgroundColor: renkler.arkaPlan, color: renkler.metin, borderColor: renkler.sinir }]}
            />

            <ScrollView>
              {filtrelenmisSehirler.map((s) => (
                <TouchableOpacity
                  key={s.ad}
                  onPress={() => sehirSec(s)}
                  style={[styles.kaynakSatir, { borderColor: renkler.sinir, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}
                >
                  <Text style={{ fontSize: 15, fontWeight: seciliSehir.ad === s.ad ? '800' : '500', color: seciliSehir.ad === s.ad ? renkler.altin : renkler.metin }}>
                    {s.ad}
                  </Text>
                  {seciliSehir.ad === s.ad ? (
                    <Ionicons name="checkmark-circle" size={20} color={renkler.altin} />
                  ) : null}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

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

      {/* PAYLAŞIM KARTI ÖNİZLEME MODALI */}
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
                    <Text style={{ color: '#E0B43C', fontSize: 11, fontWeight: '800', letterSpacing: 0.6, fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif' }}>
                      Maneviyat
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
  sanatliMarkaSatir: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 },
  sanatliSus: { fontSize: 15, fontWeight: '700' },
  sanatliMarkaBaslik: {
    fontSize: 27,
    fontWeight: '700',
    fontStyle: 'italic',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    letterSpacing: 1.2,
  },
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
  kaynakButon: { padding: 6, alignItems: 'center', justifyContent: 'center' },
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
