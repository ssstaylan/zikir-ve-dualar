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

export default function App() {
  const sistemTemasi = useColorScheme();
  const [temaModu, setTemaModu] = useState('auto'); // 'auto' | 'light' | 'dark'
  const aktifTemaAdi = temaModu === 'auto' ? (sistemTemasi || 'light') : temaModu;
  const renkler = TEMALAR[aktifTemaAdi];

  const [aktifSekme, setAktifSekme] = useState('bugun');
  const [favoriler, setFavoriler] = useState([]);
  const [aramaMetni, setAramaMetni] = useState('');
  const [duaBolumu, setDuaBolumu] = useState('peygamber'); // 'peygamber' | 'hac_umre'
  const [duaFiltre, setDuaFiltre] = useState('tumu');
  const [hacUmreFiltre, setHacUmreFiltre] = useState('tumu'); // 'tumu' | 'Hac Duaları' | 'Umre Duaları' | 'favoriler'
  const [seciliKahraman, setSeciliKahraman] = useState(null);
  const [kaynakModalVeri, setKaynakModalVeri] = useState(null);
  const [yerelGorseller, setYerelGorseller] = useState({ cennet: {}, tarihi: {}, hacUmre: {} });

  // Bildirim durumları
  const [bildirimAyarlari, setBildirimAyarlari] = useState({
    zikir: { aktif: true, saat: 9, dakika: 0 },
    dua: { aktif: true, saat: 13, dakika: 0 },
    kahraman: { aktif: true, saat: 20, dakika: 0 },
  });

  // Günün indeksini hesapla
  const gunIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  const gununZikri = ZIKIRLER[gunIndex % ZIKIRLER.length];
  const gununDuasi = DUALAR[gunIndex % DUALAR.length];
  const gununKahramani = KAHRAMANLAR[gunIndex % KAHRAMANLAR.length];

  useEffect(() => {
    verileriYukle();
    gorselOnbelleginiGuncelle();
    bildirimIzniVeDinleyici();
  }, []);

  const verileriYukle = async () => {
    try {
      const kayitliTema = await AsyncStorage.getItem('temaModu');
      if (kayitliTema) setTemaModu(kayitliTema);

      const kayitliFav = await AsyncStorage.getItem('favoriler');
      if (kayitliFav) setFavoriler(JSON.parse(kayitliFav));

      const kayitliBildirim = await AsyncStorage.getItem('bildirimAyarlari');
      if (kayitliBildirim) setBildirimAyarlari(JSON.parse(kayitliBildirim));
    } catch (e) {}
  };

  const gorselOnbelleginiGuncelle = async () => {
    try {
      const bugunStr = new Date().toISOString().slice(0, 10);
      const sonGuncelleme = await AsyncStorage.getItem('sonGorselGuncelleme');
      const kayitliYollar = await AsyncStorage.getItem('yerelGorseller');
      if (kayitliYollar) setYerelGorseller(JSON.parse(kayitliYollar));

      if (sonGuncelleme === bugunStr) return;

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
    } catch (e) {
      // İnternet yoksa sessizce mevcut önbellek veya uzak URL kullanılır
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

  const temaDegistir = async () => {
    const siradaki = aktifTemaAdi === 'light' ? 'dark' : 'light';
    setTemaModu(siradaki);
    await AsyncStorage.setItem('temaModu', siradaki);
  };

  const favoriToggle = async (id) => {
    const guncel = favoriler.includes(id)
      ? favoriler.filter(item => item !== id)
      : [...favoriler, id];
    setFavoriler(guncel);
    await AsyncStorage.setItem('favoriler', JSON.stringify(guncel));
  };

  const paylas = async (baslik, metin) => {
    try {
      await Share.share({ message: `${baslik}\n\n${metin}` });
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
      <MaterialCommunityIcons name="file-document-outline" size={18} color={renkler.altin} />
      <Text style={[styles.kaynakButonYazi, { color: renkler.altin }]}>Kaynakça</Text>
    </TouchableOpacity>
  );

  // 1. BUGÜN SEKMESİ
  const renderBugun = () => (
    <ScrollView contentContainerStyle={styles.icerikBosluk}>
      <View style={styles.ustBar}>
        <View>
          <Text style={[styles.ustAltBaslik, { color: renkler.altin }]}>Esselâmü Aleyküm</Text>
          <Text style={[styles.anaBaslik, { color: renkler.metin }]}>Günün Manevi Akışı</Text>
        </View>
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

      {/* Günün Zikir Sözü */}
      <View style={[styles.kart, { backgroundColor: renkler.kart, borderColor: renkler.sinir }]}>
        <Image source={{ uri: cennetGorseliAl(0) }} style={styles.kartKapak} />
        <View style={styles.kartIcerik}>
          <View style={styles.etiketSatir}>
            <Text style={[styles.etiket, { color: renkler.altin }]}>GÜNÜN ZİKİR SÖZÜ</Text>
            <TouchableOpacity
              onPress={() => paylas(gununZikri.baslik, `${gununZikri.arapca}\n${gununZikri.okunus}\n${gununZikri.anlam}`)}
            >
              <Ionicons name="share-social-outline" size={20} color={renkler.anaRenk} />
            </TouchableOpacity>
          </View>
          <Text style={[styles.kartBaslik, { color: renkler.metin }]}>{gununZikri.baslik}</Text>
          <Text style={[styles.arapcaMetin, { color: renkler.metin }]}>{gununZikri.arapca}</Text>
          <Text style={[styles.okunusMetin, { color: renkler.anaRenk }]}>{gununZikri.okunus}</Text>
          <Text style={[styles.anlamMetin, { color: renkler.ikincilMetin }]}>{gununZikri.anlam}</Text>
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
          <Text style={[styles.arapcaMetin, { color: renkler.metin }]}>{gununDuasi.arapca}</Text>
          <Text style={[styles.anlamMetin, { color: renkler.ikincilMetin }]}>{gununDuasi.anlam}</Text>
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
          <Text style={[styles.anlamMetin, { color: renkler.ikincilMetin }]}>{gununKahramani.ozet}</Text>
          <View style={styles.kartAltSatir}>
            <Text style={{ color: renkler.anaRenk, fontWeight: '600', fontSize: 13 }}>Hayatını Oku →</Text>
            <KaynakYapragiButonu kaynaklar={gununKahramani.kaynaklar} baslik={gununKahramani.isim} />
          </View>
        </View>
      </TouchableOpacity>

      {/* Üç Ayrı Günlük Bildirim Ayarı */}
      <View style={[styles.kart, { backgroundColor: renkler.kart, borderColor: renkler.sinir, padding: 16 }]}>
        <Text style={[styles.kartBaslik, { color: renkler.metin, marginBottom: 4 }]}>Günlük Hatırlatma Bildirimleri</Text>
        <Text style={[styles.anlamMetin, { color: renkler.ikincilMetin, marginBottom: 12 }]}>
          Saat kutusuna dokunarak bildirim saatini değiştirebilirsiniz.
        </Text>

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
    </ScrollView>
  );

  // 2. ZİKİRLER SEKMESİ
  const renderZikirler = () => (
    <ScrollView contentContainerStyle={styles.icerikBosluk}>
      <Text style={[styles.anaBaslik, { color: renkler.metin, marginBottom: 14 }]}>Günlük Zikir Sözleri</Text>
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
                  <TouchableOpacity onPress={() => paylas(zikir.baslik, `${zikir.arapca}\n${zikir.okunus}\n${zikir.anlam}`)}>
                    <Ionicons name="share-social-outline" size={22} color={renkler.anaRenk} />
                  </TouchableOpacity>
                </View>
              </View>
              <Text style={[styles.arapcaMetin, { color: renkler.metin }]}>{zikir.arapca}</Text>
              <Text style={[styles.okunusMetin, { color: renkler.anaRenk }]}>{zikir.okunus}</Text>
              <Text style={[styles.anlamMetin, { color: renkler.ikincilMetin }]}>{zikir.anlam}</Text>
              <View style={[styles.faziletKutu, { backgroundColor: renkler.rozetArkaPlan }]}>
                <Text style={[styles.faziletMetin, { color: renkler.metin }]}>{zikir.fazilet}</Text>
              </View>
              <View style={styles.kartAltSatir}>
                <View />
                <KaynakYapragiButonu kaynaklar={zikir.kaynaklar} baslik={zikir.baslik} />
              </View>
            </View>
          </View>
        );
      })}
    </ScrollView>
  );

  // 3. DUALAR SEKMESİ (Peygamber Duaları + Hac & Umre)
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
          {duaBolumu === 'peygamber' ? 'Peygamber Duaları' : 'Hac & Umre Duaları'}
        </Text>

        {/* Üst Ana Kategori Geçişi: Peygamber Duaları / Hac & Umre */}
        <View style={[styles.bolumSeciciKutu, { backgroundColor: renkler.kart, borderColor: renkler.sinir }]}>
          <TouchableOpacity
            onPress={() => { setDuaBolumu('peygamber'); setAramaMetni(''); }}
            style={[
              styles.bolumSeciciButon,
              duaBolumu === 'peygamber' && { backgroundColor: renkler.anaRenk }
            ]}
          >
            <Text style={[styles.bolumSeciciYazi, { color: duaBolumu === 'peygamber' ? '#FFFFFF' : renkler.metin }]}>
              Peygamber Duaları
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => { setDuaBolumu('hac_umre'); setAramaMetni(''); }}
            style={[
              styles.bolumSeciciButon,
              duaBolumu === 'hac_umre' && { backgroundColor: renkler.anaRenk }
            ]}
          >
            <Text style={[styles.bolumSeciciYazi, { color: duaBolumu === 'hac_umre' ? '#FFFFFF' : renkler.metin }]}>
              Hac & Umre
            </Text>
          </TouchableOpacity>
        </View>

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
                    <Text style={[styles.arapcaMetin, { color: renkler.metin }]}>{dua.arapca}</Text>
                    <Text style={[styles.okunusMetin, { color: renkler.anaRenk }]}>{dua.okunus}</Text>
                    <Text style={[styles.anlamMetin, { color: renkler.ikincilMetin }]}>{dua.anlam}</Text>
                    <View style={styles.kartAltSatir}>
                      <TouchableOpacity onPress={() => paylas(dua.baslik, `${dua.arapca}\n${dua.okunus}\n${dua.anlam}`)}>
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
            {/* Hac & Umre Alt Filtreleri: Tümü | Hac Duaları | Umre Duaları | Favoriler */}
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
              const paylasMetni = [dua.arapca, dua.okunus, dua.anlam].filter(Boolean).join('\n');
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
                      <Text style={[styles.arapcaMetin, { color: renkler.metin }]}>{dua.arapca}</Text>
                    ) : null}
                    <Text style={[styles.okunusMetin, { color: renkler.anaRenk }]}>{dua.okunus}</Text>
                    <Text style={[styles.anlamMetin, { color: renkler.ikincilMetin }]}>{dua.anlam}</Text>
                    {dua.fazilet ? (
                      <View style={[styles.faziletKutu, { backgroundColor: renkler.rozetArkaPlan }]}>
                        <Text style={[styles.faziletMetin, { color: renkler.metin }]}>{dua.fazilet}</Text>
                      </View>
                    ) : null}
                    <View style={styles.kartAltSatir}>
                      <TouchableOpacity onPress={() => paylas(dua.baslik, paylasMetni)}>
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
              <Text style={[styles.hikayeMetin, { color: renkler.metin }]}>{seciliKahraman.hikaye}</Text>
              <View style={[styles.kartAltSatir, { marginTop: 18 }]}>
                <TouchableOpacity onPress={() => paylas(seciliKahraman.isim, seciliKahraman.hikaye)}>
                  <Text style={{ color: renkler.anaRenk, fontWeight: '600' }}>Biyografiyi Paylaş</Text>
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
              <Text style={[styles.anlamMetin, { color: renkler.ikincilMetin }]}>{k.ozet}</Text>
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

  return (
    <SafeAreaView style={[styles.ekran, { backgroundColor: renkler.arkaPlan }]}>
      <StatusBar barStyle={aktifTemaAdi === 'light' ? 'dark-content' : 'light-content'} />

      <View style={{ flex: 1 }}>
        {aktifSekme === 'bugun' && renderBugun()}
        {aktifSekme === 'zikirler' && renderZikirler()}
        {aktifSekme === 'dualar' && renderDualar()}
        {aktifSekme === 'kahramanlar' && renderKahramanlar()}
      </View>

      {/* Kaynakça Alt Penceresi (Bottom Sheet Modal) */}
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
                <MaterialCommunityIcons name="file-document-outline" size={22} color={renkler.altin} />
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

      {/* Alt Menü (4 Sekme) */}
      <View style={[styles.altMenu, { backgroundColor: renkler.altMenu, borderColor: renkler.sinir }]}>
        {[
          { id: 'bugun', ad: 'Bugün', ikon: 'sunny-outline' },
          { id: 'zikirler', ad: 'Zikirler', ikon: 'sparkles-outline' },
          { id: 'dualar', ad: 'Dualar', ikon: 'book-outline' },
          { id: 'kahramanlar', ad: 'Kahramanlar', ikon: 'shield-checkmark-outline' },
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
                size={22}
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
  ustBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  ustAltBaslik: { fontSize: 13, fontWeight: '700', letterSpacing: 0.5 },
  anaBaslik: { fontSize: 22, fontWeight: '800' },
  temaButonu: { width: 42, height: 42, borderRadius: 21, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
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
  sekmeYazi: { fontSize: 11, fontWeight: '700', marginTop: 3 },
  modalArkaPlan: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  modalKutu: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, borderTopWidth: 2 },
  modalBaslikSatir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  kaynakSatir: { paddingVertical: 10, borderTopWidth: 1 },
  kaynakEser: { fontSize: 15, fontWeight: '700', marginBottom: 2 }
});
