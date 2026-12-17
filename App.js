import React, { useState, useEffect, useRef } from 'react';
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
  Animated,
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
    arkaPlan: '#FBF9F6',
    kart: '#FFFFFF',
    anaRenk: '#1B4332',
    altin: '#B8891E',
    metin: '#1C1917',
    ikincilMetin: '#57534E',
    sinir: '#EAE5DC',
    altMenu: '#FFFFFF',
    rozetArkaPlan: '#F2F7F4',
  },
  dark: {
    arkaPlan: '#0A120F',
    kart: '#111E19',
    anaRenk: '#347A5B',
    altin: '#D9AF43',
    metin: '#F5F5F4',
    ikincilMetin: '#A8A29E',
    sinir: '#1D332A',
    altMenu: '#0D1713',
    rozetArkaPlan: '#162922',
  }
};

const YAZI_OLCEKLERI = {
  kucuk: { arapca: 20, metin: 13, satir: 20 },
  normal: { arapca: 24, metin: 14, satir: 22 },
  buyuk: { arapca: 28, metin: 16, satir: 26 },
  cokBuyuk: { arapca: 32, metin: 18, satir: 29 },
};

const ARAPCA_RENKLER = [
  { id: 'auto', ad: 'Otomatik', renk: null },
  { id: 'zumrut', ad: 'Zümrüt', renk: '#1B4332' },
  { id: 'altin', ad: 'Altın', renk: '#B8891E' },
  { id: 'lacivert', ad: 'Lacivert', renk: '#1E3A8A' },
  { id: 'bordo', ad: 'Bordo', renk: '#7F1D1D' },
];

const CEVSEN_FAZILETI =
  'Cevşenü’l-Kebîr; Peygamber Efendimizin (s.a.v.) Cebrâil (a.s.) vasıtasıyla aldığı rivayet edilen, Allah’ın (c.c.) bin bir ismini ve sıfatını içeren yüce bir münâcattır. ' +
  '100 bâbdan oluşan bu mübarek dua, İslam âlimleri tarafından asırlardır okunmuş; manevî bir zırh, kalbe huzur, belâlara karşı sığınak ve Allah’a yakınlaşma vesilesi olarak görülmüştür.';

const VARSAYILAN_CEVSEN_BABLARI = [
  {
    id: 'cev_1',
    bab: 1,
    baslik: '1. Bâb',
    arapca:
      'اَللّٰهُمَّ اِنّى اَسْئَلُكَ بِاَسْمَائِكَ: يَا اَللّٰهُ يَا رَحْمٰنُ يَا رَحيمُ يَا عَليمُ يَا حَليمُ يَا عَظيمُ يَا حَكيمُ يَا قَديمُ يَا مُقيمُ يَا كَريمُ. سُبْحَانَكَ يَا لَا اِلٰهَ اِلَّا اَنْتَ الْاَمَانُ الْاَمَانُ خَلِّصْنَا مِنَ النَّارِ.',
    okunus:
      'Allâhümme innî es’elüke bi-esmâike: Yâ Allâh, Yâ Rahmân, Yâ Rahîm, Yâ Alîm, Yâ Halîm, Yâ Azîm, Yâ Hakîm, Yâ Kadîm, Yâ Mukîm, Yâ Kerîm. Sübhâneke yâ lâ ilâhe illâ entel emânül emân hallisnâ minen nâr.',
    anlam:
      'Allah’ım! Şu isimlerin hürmetine Senden istiyorum: Ey Allah, Ey Rahmân, Ey Rahîm, Ey Alîm, Ey Halîm, Ey Azîm, Ey Hakîm, Ey Kadîm, Ey Mukîm, Ey Kerîm! Bütün kusurlardan münezzehsin Sen, Senden başka ilâh yoktur. Aman ver, aman ver; bizi ateşten kurtar!',
    fazilet: 'Cevşenü’l-Kebîr’in açılış bâbıdır. Allah’ın en yüce isimleriyle rahmet ve mağfiret kapısını aralar.'
  },
  {
    id: 'cev_2',
    bab: 2,
    baslik: '2. Bâb',
    arapca:
      'يَا سَيِّدَ السَّادَاتِ، يَا مُجيبَ الدَّعَوَاتِ، يَا رَافِعَ الدَّرَجَاتِ، يَا وَلِىَّ الْحَسَنَاتِ، يَا غَافِرَ الْخَطيـئَاتِ، يَا مُعْطِىَ الْمَسْئَلَاتِ، يَا قَابِلَ التَّوْبَاتِ، يَا سَامِعَ الْاَصْوَاتِ، يَا عَالِمَ الْخَفِيَّاتِ، يَا دَافِعَ الْبَلِيَّاتِ. سُبْحَانَكَ يَا لَا اِلٰهَ اِلَّا اَنْتَ الْاَمَانُ الْاَمَانُ خَلِّصْنَا مِنَ النَّارِ.',
    okunus:
      'Yâ Seyyides sâdât, Yâ Mucîbed daavât, Yâ Râfiad derecât, Yâ Veliyyel hasenât, Yâ Gâfirel hatîât, Yâ Mu’tiyel mes’elât, Yâ Kâbilet tevbât, Yâ Sâmial asvât, Yâ Âlimel hafiyyât, Yâ Dâfial beliyyât. Sübhâneke yâ lâ ilâhe illâ entel emânül emân hallisnâ minen nâr.',
    anlam:
      'Ey efendilerin Efendisi, Ey dualara icabet eden, Ey dereceleri yükselten, Ey iyiliklerin sahibi, Ey hataları bağışlayan, Ey istenenleri veren, Ey tevbeleri kabul eden, Ey sesleri işiten, Ey gizlilikleri bilen, Ey belâları defeden! Senden başka ilâh yoktur, bizi ateşten kurtar!',
    fazilet: 'Duaların kabulü, hataların bağışlanması ve belâlardan korunmak için okunur.'
  },
  {
    id: 'cev_3',
    bab: 3,
    baslik: '3. Bâb',
    arapca:
      'يَا خَيْرَ الْغَافِرينَ، يَا خَيْرَ الْفَاتِحينَ، يَا خَيْرَ النَّاصِرينَ، يَا خَيْرَ الْحَاكِمينَ، يَا خَيْرَ الرَّازِقينَ، يَا خَيْرَ الْوَارِثينَ، يَا خَيْرَ الْحَامِدينَ، يَا خَيْرَ الذَّاكِرينَ، يَا خَيْرَ الْمُنْزِلينَ، يَا خَيْرَ الْمُحْسِنينَ. سُبْحَانَكَ يَا لَا اِلٰهَ اِلَّا اَنْتَ الْاَمَانُ الْاَمَانُ خَلِّصْنَا مِنَ النَّارِ.',
    okunus:
      'Yâ Hayral gâfirîn, Yâ Hayral fâtihîn, Yâ Hayran nâsırîn, Yâ Hayral hâkimîn, Yâ Hayrar râzıkîn, Yâ Hayral vârisîn, Yâ Hayral hâmidîn, Yâ Hayraz zâkirîn, Yâ Hayral münzilîn, Yâ Hayral muhsinîn. Sübhâneke yâ lâ ilâhe illâ entel emânül emân hallisnâ minen nâr.',
    anlam:
      'Ey bağışlayanların en hayırlısı, Ey fethedenlerin en hayırlısı, Ey yardım edenlerin en hayırlısı, Ey hükmedenlerin en hayırlısı, Ey rızık verenlerin en hayırlısı, Ey vârislerin en hayırlısı, Ey hamd edenlerin en hayırlısı, Ey zikredenlerin en hayırlısı, Ey ikram edenlerin en hayırlısı! Senden başka ilâh yoktur, bizi ateşten kurtar!',
    fazilet: 'Rızık bereketi, yardım ve hayırlı kapıların açılması niyetiyle okunur.'
  },
  {
    id: 'cev_100',
    bab: 100,
    baslik: '100. Bâb (Hâtime)',
    arapca:
      'يَا مَنْ هُوَ رَبُّ الْعَرْشِ الْعَظيمِ، يَا مَنْ هُوَ عَالِمُ الْغَيْبِ وَالشَّهَادَةِ، يَا مَنْ هُوَ الْحَىُّ الْقَيُّومُ، يَا مَنْ هُوَ الْاَوَّلُ وَالْاٰخِرُ وَالظَّاهِرُ وَالْبَاطِنُ. سُبْحَانَكَ يَا لَا اِلٰهَ اِلَّا اَنْتَ الْاَمَانُ الْاَمَانُ أَجِرْنَا مِنَ النَّارِ.',
    okunus:
      'Yâ men hüve Rabbül arşil azîm, Yâ men hüve âlimül gaybi veş şehâdeh, Yâ men hüvel Hayyul Kayyûm, Yâ men hüvel Evvelü vel Âhiru vez Zâhiru vel Bâtın. Sübhâneke yâ lâ ilâhe illâ entel emânül emân ecirnâ minen nâr.',
    anlam:
      'Ey yüce Arş’ın Rabbi, Ey görüneni ve görünmeyeni bilen, Ey ezelî ve ebedî diri olan, Ey Evvel, Âhir, Zâhir ve Bâtın olan! Senden başka ilâh yoktur. Aman ver, aman ver; bizi ateşten koru!',
    fazilet: 'Cevşenü’l-Kebîr’in kapanış bâbıdır; tüm duaların mührü ve Rabb’e tam teslimiyet ifadesidir.'
  }
];

const VECIZELER = [
  {
    id: 'vec_1',
    kategori: 'İman & Âhiret',
    soz: 'Madem Allah var, elbette âhiret vardır.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Sözler — Onuncu Söz', yazar: 'Bediüzzaman Said Nursî', detay: 'Haşir Risalesi' }]
  },
  {
    id: 'vec_2',
    kategori: 'İman & Âhiret',
    soz: 'İnsan ebed için halk edilmiş ve ebede gidecektir.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Sözler — Yirmi Üçüncü Söz', yazar: 'Bediüzzaman Said Nursî', detay: 'İman ve İnsan' }]
  },
  {
    id: 'vec_3',
    kategori: 'Dua & İbadet',
    soz: 'Dua ubûdiyetin ruhudur ve hâlis bir imanın neticesidir.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Mektubat — Yirmi Dördüncü Mektup', yazar: 'Bediüzzaman Said Nursî' }]
  },
  {
    id: 'vec_4',
    kategori: 'Dua & İbadet',
    soz: 'Dua eden adam bilir ki, birisi var ki onun sesini dinler, derdine derman yetiştirir, ona merhamet eder.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Sözler — Yirmi Üçüncü Söz', yazar: 'Bediüzzaman Said Nursî' }]
  },
  {
    id: 'vec_5',
    kategori: 'Hikmet & Ahlâk',
    soz: 'Allah namına ver, Allah namına al, Allah namına başla, Allah namına işle, vesselâm.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Sözler — Birinci Söz', yazar: 'Bediüzzaman Said Nursî' }]
  },
  {
    id: 'vec_6',
    kategori: 'İman & Âhiret',
    soz: 'Dost istersen Allah yeter. Evet, O dost ise her şey dosttur.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Mektubat — Yirmi Üçüncü Mektup', yazar: 'Bediüzzaman Said Nursî' }]
  },
  {
    id: 'vec_7',
    kategori: 'İman & Âhiret',
    soz: 'İman, insanı insan eder. Belki insanı sultan eder. Öyle ise insanın vazife-i asliyesi iman ve duadır.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Sözler — Yirmi Üçüncü Söz', yazar: 'Bediüzzaman Said Nursî' }]
  },
  {
    id: 'vec_8',
    kategori: 'Kur’ân & Sünnet',
    soz: 'Kur’ân kalblere kuvvet ve gıdadır, ruhlara şifâdır. Gıdanın tekrarı, kuvveti arttırır.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Sözler — On Dokuzuncu Söz', yazar: 'Bediüzzaman Said Nursî' }]
  },
  {
    id: 'vec_9',
    kategori: 'Kur’ân & Sünnet',
    soz: 'Sünnet-i Seniyye edeptir. Hiçbir meselesi yoktur ki, altında bir nur, bir edep bulunmasın.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Lem’alar — On Birinci Lem’a', yazar: 'Bediüzzaman Said Nursî' }]
  },
  {
    id: 'vec_10',
    kategori: 'Dua & İbadet',
    soz: 'Şükür nimeti ziyadeleştirir, gaflet ise kaçırır.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Mektubat — Yirmi Sekizinci Mektup', yazar: 'Bediüzzaman Said Nursî' }]
  },
];

const ISLAM_KAHRAMANLARI = [
  {
    id: 'kah_1',
    isim: 'Hz. Hamza bin Abdülmuttalib (r.a.)',
    unvan: 'Esedullâh • Allah’ın ve Resûlünün Aslanı',
    donem: 'Asr-ı Saâdet (Sahâbe)',
    gorselIndex: 0,
    ozet: 'Müslüman olduğu günden şehadet anına kadar kılıcını yalnızca hakikatin müdafaası için kuşanan, Bedir’in ve Uhud’un sarsılmaz kalesi.',
    hikaye:
      'Mekke’de müşriklerin zulmünün zirveye çıktığı karanlık günlerde, Ebû Cehil’in Peygamber Efendimize (s.a.v.) hakaret ettiğini öğrenen Hz. Hamza, hiç tereddüt etmeden Kâbe avlusuna yürüdü ve İslam’ı kabul ettiğini haykırdı.\n\n' +
      'Bedir Gazvesi’nde çarpışma başlamadan öne atıldı; Uhud Günü’nde iki elinde iki kılıçla düşman saflarını yardı. Şehit düştüğünde Peygamber Efendimiz onu "Şehitlerin Efendisi (Seyyidü’ş-Şühedâ)" unvanıyla müjdeledi.',
    kaynaklar: [
      { eser: 'es-Sîretü’n-Nebeviyye', yazar: 'İbn Hişâm' },
      { eser: 'Üsdü’l-Gâbe', yazar: 'İbnü’l-Esîr' }
    ]
  },
  {
    id: 'kah_2',
    isim: 'Osman Gazi (rh.a.)',
    unvan: 'Gâzi-i Nâmdâr • İ’lâ-yı Kelimetullâh Mücahidi',
    donem: 'Osmanlı İslam Kahramanı (1258–1326)',
    gorselIndex: 1,
    ozet: 'Kur’an-ı Kerim’e duyduğu derin hürmetle altı asırlık İslam medeniyetinin temelini atan adalet ve fütüvvet önderi.',
    hikaye:
      'Söğüt ve Domaniç yaylalarında İslam’ın gaza ruhuyla yetişen Osman Gazi, hocası Şeyh Edebâli’nin dergâhında Kur’an ve Sünnet edebiyle yoğruldu.\n\n' +
      'Vefat ederken oğlu Orhan Gazi’ye bıraktığı vasiyetinde: "Din işlerini her şeyden üstün tut, âlimleri koru, adaletten asla ayrılma" diyerek devlet ahlâkını miras bıraktı.',
    kaynaklar: [
      { eser: 'Tevârîh-i Âl-i Osmân', yazar: 'Âşıkpaşazâde' }
    ]
  },
  {
    id: 'kah_3',
    isim: 'Fâtih Sultan Mehmed Han (rh.a.)',
    unvan: 'Ebü’l-Feth • Peygamber Müjdesine Mazhar Sultan',
    donem: 'Osmanlı İslam Kahramanı (1432–1481)',
    gorselIndex: 2,
    ozet: 'Peygamber Efendimizin (s.a.v.) "Ne güzel kumandan, ne güzel ordu" övgüsüne erişen âlim ve âdil İslam hükümdarı.',
    hikaye:
      '29 Mayıs 1453 Salı günü sabah namazını ordusuyla birlikte kılarak nihai hücumu başlattı ve İstanbul’u İslam beldesi haline getirdi. Ayasofya’da toplanan halka can, mal ve inanç hürriyeti teminatı vererek İslam’ın engin hoşgörüsünü gösterdi.',
    kaynaklar: [
      { eser: 'Târîh-i Ebü’l-Feth', yazar: 'Tursun Bey' }
    ]
  },
  {
    id: 'kah_4',
    isim: 'Yavuz Sultan Selim Han (rh.a.)',
    unvan: 'Hâdimü’l-Haremeyni’ş-Şerîfeyn',
    donem: 'Osmanlı İslam Kahramanı (1470–1520)',
    gorselIndex: 3,
    ozet: 'Mekke ve Medine’nin hâkimi değil "hizmetkârı" olmayı en büyük şeref sayan büyük sultan.',
    hikaye:
      'Mısır’ın fethinden sonra hutbede kendisinden "Hâkimü’l-Haremeyn" diye bahsedilince gözyaşları içinde ayağa kalkıp: "Hayır! Hâdimü’l-Haremeyn (Mekke ve Medine’nin Hizmetkârı) deyin!" diyerek Resûlullah’ın beldesine olan hürmetini gösterdi.',
    kaynaklar: [
      { eser: 'Selimnâme', yazar: 'İdrîs-i Bitlisî' }
    ]
  },
  {
    id: 'kah_5',
    isim: 'Sultan Muhammed Alparslan (rh.a.)',
    unvan: 'Anadolu’nun Kapılarını İslam’a Açan Sultan',
    donem: 'Anadolu & Türkiye İslam Tarihi (1029–1072)',
    gorselIndex: 1,
    ozet: 'Malazgirt Ovası’nda beyaz kefenini giyerek ordusuna cuma namazı kıldıran büyük hükümdar.',
    hikaye:
      '26 Ağustos 1071 Cuma günü atından inip Rabbine niyazda bulundu ve askerlerine: "Eğer şehit olursam bu beyaz elbise kefenim olsun" diyerek tekbirlerle Anadolu’nun kapılarını İslam’a açtı.',
    kaynaklar: [
      { eser: 'Ahbârü’d-Devleti’s-Selçukiyye', yazar: 'Sadrüddîn el-Hüseynî' }
    ]
  },
  {
    id: 'kah_6',
    isim: 'Bediüzzaman Said Nursî (rh.a.)',
    unvan: 'Asrın İman Mücahidi',
    donem: 'Anadolu & Türkiye İslam Tarihi (1878–1960)',
    gorselIndex: 2,
    ozet: 'Bütün ömrünü iman hakikatlerini ispat etmeye adayan, zindanları medreseye çeviren ilim kahramanı.',
    hikaye:
      'Kafkas Cephesi’nde talebeleriyle ön saflarda çarpıştı, siperlerde Kur’an tefsiri yazdı ve ağır imtihanlara rağmen Risale-i Nur Külliyatı’nı telif ederek milyonlarca insanın imanının kurtulmasına vesile oldu.',
    kaynaklar: [
      { eser: 'Tarihçe-i Hayat', yazar: 'Bediüzzaman Said Nursî' }
    ]
  },
  {
    id: 'kah_7',
    isim: 'Selâhaddîn-i Eyyûbî (rh.a.)',
    unvan: 'Kudüs Fâtihi',
    donem: 'İslam Tarihi (1137–1193)',
    gorselIndex: 0,
    ozet: '88 yıllık Haçlı esaretinin ardından Mescid-i Aksâ’yı İslam’a kavuşturan adalet ve cihad önderi.',
    hikaye:
      '1187 yılında Hittîn Meydanı’nda Haçlı ordularını yendi ve Kudüs-i Şerîf’i yeniden İslam beldesi kıldı. Vefat ettiğinde geride yalnızca bir dinar ve kırk yedi dirhem gümüş bıraktı.',
    kaynaklar: [
      { eser: 'en-Nevâdirü’s-Sultâniyye', yazar: 'Bahâeddin İbn Şeddâd' }
    ]
  },
];

function hicriBilgiAl() {
  try {
    const bugun = new Date();
    const hicriMetin = new Intl.DateTimeFormat('tr-TR-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(bugun);
    const ozelGun = bugun.getDay() === 5 ? 'Hayırlı Cumalar' : null;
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

  // Tam ekran logo + Arapça Bismillah açılış ekranı (2 saniye)
  const [acilisGoster, setAcilisGoster] = useState(true);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const [yaziBoyutu, setYaziBoyutu] = useState('normal');
  const [arapcaRenkId, setArapcaRenkId] = useState('auto');
  const olcek = YAZI_OLCEKLERI[yaziBoyutu] || YAZI_OLCEKLERI.normal;
  const aktifArapcaRengi =
    ARAPCA_RENKLER.find((r) => r.id === arapcaRenkId)?.renk || renkler.metin;

  const [anaSayfaGorselSerit, setAnaSayfaGorselSerit] = useState(true);
  const [titresimAktif, setTitresimAktif] = useState(true);
  const [varsayilanHedef, setVarsayilanHedef] = useState(33);

  const [aktifSekme, setAktifSekme] = useState('bugun');
  const [favoriler, setFavoriler] = useState([]);
  const [aramaMetni, setAramaMetni] = useState('');
  const [vecizeArama, setVecizeArama] = useState('');
  const [vecizeKategori, setVecizeKategori] = useState('Tümü');
  const [cevsenArama, setCevsenArama] = useState('');
  const [kahramanArama, setKahramanArama] = useState('');
  const [kahramanFiltre, setKahramanFiltre] = useState('Tümü');
  const [duaBolumu, setDuaBolumu] = useState('peygamber');
  const [duaFiltre, setDuaFiltre] = useState('tumu');
  const [hacUmreFiltre, setHacUmreFiltre] = useState('tumu');
  const [seciliKahraman, setSeciliKahraman] = useState(null);

  // Sarı Ay ikonu ile açılan Meal + Okunuş + Fazilet modalı
  const [ayModalVeri, setAyModalVeri] = useState(null);
  const [kaynakModalVeri, setKaynakModalVeri] = useState(null);
  const [paylasKartVeri, setPaylasKartVeri] = useState(null);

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

  // Varsayılan olarak kapalı: kullanıcı yalnızca kendi açtığında bildirim planlanır
  const [bildirimAyarlari, setBildirimAyarlari] = useState({
    zikir: { aktif: false, saat: 9, dakika: 0 },
    dua: { aktif: false, saat: 13, dakika: 0 },
    kahraman: { aktif: false, saat: 20, dakika: 0 },
  });

  const gunIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  const gununZikri = ZIKIRLER[gunIndex % ZIKIRLER.length];
  const gununDuasi = DUALAR[gunIndex % DUALAR.length];
  const gununVecizesi = VECIZELER[gunIndex % VECIZELER.length];
  const gununKahramani = ISLAM_KAHRAMANLARI[gunIndex % ISLAM_KAHRAMANLARI.length];
  const { hicriMetin, ozelGun } = hicriBilgiAl();

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 450,
      useNativeDriver: true,
    }).start();

    const timer = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => setAcilisGoster(false));
    }, 2000);

    baslangicYuklemesi();
    gorselOnbelleginiGuncelle(false);

    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const tip = response.notification.request.content.data?.tip;
      if (tip === 'zikir') setAktifSekme('zikirler');
      else if (tip === 'dua') setAktifSekme('dualar');
      else if (tip === 'kahraman') {
        setSeciliKahraman(gununKahramani);
        setAktifSekme('kahramanlar');
      }
    });

    return () => {
      clearTimeout(timer);
      sub.remove();
    };
  }, []);

  const baslangicYuklemesi = async () => {
    try {
      const kayitliTema = await AsyncStorage.getItem('temaModu');
      if (kayitliTema) setTemaModu(kayitliTema);

      const kayitliYazi = await AsyncStorage.getItem('yaziBoyutu');
      if (kayitliYazi && YAZI_OLCEKLERI[kayitliYazi]) setYaziBoyutu(kayitliYazi);

      const kayitliArapcaRenk = await AsyncStorage.getItem('arapcaRenkId');
      if (kayitliArapcaRenk) setArapcaRenkId(kayitliArapcaRenk);

      const kayitliSerit = await AsyncStorage.getItem('anaSayfaGorselSerit');
      if (kayitliSerit !== null) setAnaSayfaGorselSerit(JSON.parse(kayitliSerit));

      const kayitliTitresim = await AsyncStorage.getItem('titresimAktif');
      if (kayitliTitresim !== null) setTitresimAktif(JSON.parse(kayitliTitresim));

      const kayitliHedef = await AsyncStorage.getItem('varsayilanHedef');
      if (kayitliHedef !== null) {
        setVarsayilanHedef(Number(kayitliHedef));
        setHedefSayi(Number(kayitliHedef));
      }

      const kayitliFav = await AsyncStorage.getItem('favoriler');
      if (kayitliFav) setFavoriler(JSON.parse(kayitliFav));

      const kayitliBildirim = await AsyncStorage.getItem('bildirimAyarlari');
      if (kayitliBildirim) setBildirimAyarlari(JSON.parse(kayitliBildirim));

      const kayitliToplam = await AsyncStorage.getItem('toplamTesbih');
      if (kayitliToplam) setToplamTesbih(Number(kayitliToplam));

      const kayitliNotlar = await AsyncStorage.getItem('duaNotlari');
      if (kayitliNotlar) setDuaNotlari(JSON.parse(kayitliNotlar));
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
    }
  };

  // Sadece kullanıcı değiştirdiğinde ve sadece belirlenen saatte tetiklenecek şekilde planlanır
  const bildirimleriYenidenPlanla = async (ayarlar) => {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();

      const herhangiBirAcik = ayarlar.zikir.aktif || ayarlar.dua.aktif || ayarlar.kahraman.aktif;
      if (!herhangiBirAcik) return;

      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') return;

      if (ayarlar.zikir.aktif) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: `Günün Zikri: ${gununZikri.baslik}`,
            body: gununZikri.okunus,
            data: { tip: 'zikir' },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes?.DAILY || 'daily',
            hour: ayarlar.zikir.saat,
            minute: ayarlar.zikir.dakika,
            repeats: true,
          },
        });
      }

      if (ayarlar.dua.aktif) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: `Günün Duası (${gununDuasi.peygamber})`,
            body: gununDuasi.anlam,
            data: { tip: 'dua' },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes?.DAILY || 'daily',
            hour: ayarlar.dua.saat,
            minute: ayarlar.dua.dakika,
            repeats: true,
          },
        });
      }

      if (ayarlar.kahraman.aktif) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: `Günün İslam Kahramanı: ${gununKahramani.isim}`,
            body: gununKahramani.ozet,
            data: { tip: 'kahraman' },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes?.DAILY || 'daily',
            hour: ayarlar.kahraman.saat,
            minute: ayarlar.kahraman.dakika,
            repeats: true,
          },
        });
      }
    } catch (e) {}
  };

  const bildirimDegistir = async (tur, yeniDeger) => {
    const guncel = { ...bildirimAyarlari, [tur]: { ...bildirimAyarlari[tur], ...yeniDeger } };
    setBildirimAyarlari(guncel);
    await AsyncStorage.setItem('bildirimAyarlari', JSON.stringify(guncel));
    await bildirimleriYenidenPlanla(guncel);
  };

  const saatArtir = (tur) => {
    const yeniSaat = (bildirimAyarlari[tur].saat + 1) % 24;
    bildirimDegistir(tur, { saat: yeniSaat });
  };

  const temaSec = async (yeniTema) => {
    setTemaModu(yeniTema);
    await AsyncStorage.setItem('temaModu', yeniTema);
  };

  const yaziBoyutuSec = async (boyut) => {
    setYaziBoyutu(boyut);
    await AsyncStorage.setItem('yaziBoyutu', boyut);
  };

  const arapcaRenkSec = async (id) => {
    setArapcaRenkId(id);
    await AsyncStorage.setItem('arapcaRenkId', id);
  };

  const seritToggle = async (val) => {
    setAnaSayfaGorselSerit(val);
    await AsyncStorage.setItem('anaSayfaGorselSerit', JSON.stringify(val));
  };

  const titresimToggle = async (val) => {
    setTitresimAktif(val);
    await AsyncStorage.setItem('titresimAktif', JSON.stringify(val));
  };

  const varsayilanHedefSec = async (hedef) => {
    setVarsayilanHedef(hedef);
    setHedefSayi(hedef);
    await AsyncStorage.setItem('varsayilanHedef', String(hedef));
  };

  const zikirmatikAc = (zikirObj) => {
    setAktifZikir(zikirObj);
    setHedefSayi(varsayilanHedef);
    setSayac(0);
    setZikirmatikAcik(true);
  };

  const tesbihArtir = async () => {
    const yeniSayac = sayac + 1;
    setSayac(yeniSayac);

    const yeniToplam = toplamTesbih + 1;
    setToplamTesbih(yeniToplam);
    await AsyncStorage.setItem('toplamTesbih', String(yeniToplam));

    if (titresimAktif) {
      if (hedefSayi > 0 && yeniSayac === hedefSayi) {
        Vibration.vibrate([0, 120, 80, 120]);
      } else {
        Vibration.vibrate(25);
      }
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
      ? favoriler.filter((item) => item !== id)
      : [...favoriler, id];
    setFavoriler(guncel);
    await AsyncStorage.setItem('favoriler', JSON.stringify(guncel));
  };

  const favorileriTemizle = () => {
    Alert.alert(
      'Favorileri Sıfırla',
      'Kaydettiğiniz tüm favori içerikler silinecek. Onaylıyor musunuz?',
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
        (veri.okunus ? `${veri.okunus}\n\n` : '') +
        `"${veri.anlam}"\n` +
        `━━━━━━━━━━━━━━━━━━\n` +
        `🌙 *Maneviyat*`;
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

  // Sarı küçük ay ikonu: Okunuş + Meal + Fazilet açar
  const AyDetayButonu = ({ baslik, okunus, anlam, fazilet, kaynaklar }) => (
    <TouchableOpacity
      style={styles.ayButon}
      onPress={() => setAyModalVeri({ baslik, okunus, anlam, fazilet, kaynaklar })}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    >
      <Ionicons name="moon" size={18} color="#EAB308" />
    </TouchableOpacity>
  );

  // 1. BUGÜN SEKMESİ (Namaz vakitleri kaldırıldı)
  const renderBugun = () => (
    <ScrollView contentContainerStyle={styles.sadeIcerikBosluk} showsVerticalScrollIndicator={false}>
      <View style={styles.sadeUstBar}>
        <View>
          <View style={styles.sanatliMarkaSatir}>
            <Text style={[styles.sanatliSus, { color: renkler.altin }]}>✦</Text>
            <Text style={[styles.sanatliMarkaBaslik, { color: renkler.anaRenk }]}>Maneviyat</Text>
            <Text style={[styles.sanatliSus, { color: renkler.altin }]}>✦</Text>
          </View>
          <Text style={[styles.sadeTarihMetni, { color: renkler.ikincilMetin }]}>
            {hicriMetin}{ozelGun ? `  •  ${ozelGun}` : ''}
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.sadeZikirButon, { backgroundColor: renkler.kart, borderColor: renkler.sinir }]}
          onPress={() => zikirmatikAc(gununZikri)}
        >
          <MaterialCommunityIcons name="counter" size={19} color={renkler.altin} />
        </TouchableOpacity>
      </View>

      {/* 1. Günün Zikri */}
      <View style={[styles.sadeKart, { backgroundColor: renkler.kart, borderColor: renkler.sinir }]}>
        {anaSayfaGorselSerit ? (
          <Image source={{ uri: cennetGorseliAl(0) }} style={styles.inceGorselSerit} />
        ) : null}
        <View style={styles.sadeKartIcerik}>
          <View style={styles.etiketSatir}>
            <Text style={[styles.sadeEtiket, { color: renkler.altin }]}>GÜNÜN ZİKRİ</Text>
            <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
              <TouchableOpacity onPress={() => zikirmatikAc(gununZikri)}>
                <MaterialCommunityIcons name="counter" size={18} color={renkler.anaRenk} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => paylasKartiAc(gununZikri.baslik, 'Günün Zikri', gununZikri.okunus, gununZikri.anlam, cennetGorseliAl(0))}
              >
                <Ionicons name="share-social-outline" size={18} color={renkler.ikincilMetin} />
              </TouchableOpacity>
              <AyDetayButonu
                baslik={gununZikri.baslik}
                okunus={gununZikri.okunus}
                anlam={gununZikri.anlam}
                fazilet={gununZikri.fazilet}
                kaynaklar={gununZikri.kaynaklar}
              />
            </View>
          </View>

          <Text style={[styles.sadeKartBaslik, { color: renkler.metin }]}>{gununZikri.baslik}</Text>
          {gununZikri.arapca ? (
            <Text style={[styles.arapcaMetin, { color: aktifArapcaRengi, fontSize: olcek.arapca }]}>
              {gununZikri.arapca}
            </Text>
          ) : null}
        </View>
      </View>

      {/* 2. Günün Duası */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => { setDuaBolumu('peygamber'); setAktifSekme('dualar'); }}
        style={[styles.sadeKart, { backgroundColor: renkler.kart, borderColor: renkler.sinir }]}
      >
        {anaSayfaGorselSerit ? (
          <Image source={{ uri: cennetGorseliAl(gununDuasi.gorselIndex || 1) }} style={styles.inceGorselSerit} />
        ) : null}
        <View style={styles.sadeKartIcerik}>
          <View style={styles.etiketSatir}>
            <Text style={[styles.sadeEtiket, { color: renkler.altin }]}>
              GÜNÜN DUASI • {gununDuasi.peygamber.toUpperCase()}
            </Text>
            <AyDetayButonu
              baslik={gununDuasi.baslik}
              okunus={gununDuasi.okunus}
              anlam={gununDuasi.anlam}
              fazilet={gununDuasi.fazilet}
              kaynaklar={gununDuasi.kaynaklar}
            />
          </View>

          <Text style={[styles.sadeKartBaslik, { color: renkler.metin }]}>{gununDuasi.baslik}</Text>
          {gununDuasi.arapca ? (
            <Text style={[styles.arapcaMetin, { color: aktifArapcaRengi, fontSize: olcek.arapca }]}>
              {gununDuasi.arapca}
            </Text>
          ) : null}
        </View>
      </TouchableOpacity>

      {/* 3. Günün Vecizesi */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => setAktifSekme('vecizeler')}
        style={[styles.sadeKart, { backgroundColor: renkler.kart, borderColor: renkler.sinir }]}
      >
        {anaSayfaGorselSerit ? (
          <Image source={{ uri: cennetGorseliAl(2) }} style={styles.inceGorselSerit} />
        ) : null}
        <View style={styles.sadeKartIcerik}>
          <View style={styles.etiketSatir}>
            <Text style={[styles.sadeEtiket, { color: renkler.altin }]}>
              GÜNÜN VECİZESİ • {gununVecizesi.kategori.toUpperCase()}
            </Text>
            <AyDetayButonu
              baslik={gununVecizesi.muellif}
              anlam={gununVecizesi.soz}
              kaynaklar={gununVecizesi.kaynaklar}
            />
          </View>

          <Text style={[styles.vecizeBugunMetin, { color: renkler.metin, fontSize: olcek.metin + 2, lineHeight: olcek.satir + 4 }]}>
            “{gununVecizesi.soz}”
          </Text>
          <Text style={{ fontSize: 12, fontWeight: '700', color: renkler.anaRenk, marginTop: 8 }}>
            — {gununVecizesi.muellif}
          </Text>
        </View>
      </TouchableOpacity>

      {/* 4. Günün İslam Kahramanı */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => { setSeciliKahraman(gununKahramani); setAktifSekme('kahramanlar'); }}
        style={[styles.sadeKart, { backgroundColor: renkler.kart, borderColor: renkler.sinir }]}
      >
        {anaSayfaGorselSerit ? (
          <Image source={{ uri: tarihiGorselAl(gununKahramani.gorselIndex) }} style={styles.inceGorselSerit} />
        ) : null}
        <View style={styles.sadeKartIcerik}>
          <View style={styles.etiketSatir}>
            <Text style={[styles.sadeEtiket, { color: renkler.altin }]}>
              GÜNÜN İSLAM KAHRAMANI
            </Text>
            <AyDetayButonu
              baslik={gununKahramani.isim}
              anlam={gununKahramani.ozet}
              kaynaklar={gununKahramani.kaynaklar}
            />
          </View>

          <Text style={[styles.sadeKartBaslik, { color: renkler.metin }]}>{gununKahramani.isim}</Text>
          <Text style={[styles.sadeAnlam, { color: renkler.ikincilMetin, fontSize: olcek.metin, lineHeight: olcek.satir }]} numberOfLines={3}>
            {gununKahramani.ozet}
          </Text>
        </View>
      </TouchableOpacity>
    </ScrollView>
  );

  // 2. ZİKİRLER SEKMESİ (Arapça ön planda, meal/okunuş/fazilet sarı ay ikonuyla açılır)
  const renderZikirler = () => (
    <ScrollView contentContainerStyle={styles.icerikBosluk} showsVerticalScrollIndicator={false}>
      <View style={styles.ustBar}>
        <Text style={[styles.anaBaslik, { color: renkler.metin }]}>Günlük Zikirler</Text>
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
                <Text style={[styles.kartBaslik, { color: renkler.metin, flex: 1, marginBottom: 0 }]}>{zikir.baslik}</Text>
                <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                  <TouchableOpacity onPress={() => favoriToggle(zikir.id)}>
                    <Ionicons name={fav ? 'heart' : 'heart-outline'} size={21} color={fav ? '#DC2626' : renkler.ikincilMetin} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => paylasKartiAc(zikir.baslik, 'Zikir', zikir.okunus, zikir.anlam, cennetGorseliAl(zikir.gorselIndex))}
                  >
                    <Ionicons name="share-social-outline" size={20} color={renkler.anaRenk} />
                  </TouchableOpacity>
                  <AyDetayButonu
                    baslik={zikir.baslik}
                    okunus={zikir.okunus}
                    anlam={zikir.anlam}
                    fazilet={zikir.fazilet}
                    kaynaklar={zikir.kaynaklar}
                  />
                </View>
              </View>

              <Text style={[styles.arapcaMetin, { color: aktifArapcaRengi, fontSize: olcek.arapca, marginTop: 12 }]}>
                {zikir.arapca}
              </Text>

              <View style={styles.kartAltSatir}>
                <TouchableOpacity
                  onPress={() => zikirmatikAc(zikir)}
                  style={[styles.tesbihMiniButon, { backgroundColor: renkler.rozetArkaPlan }]}
                >
                  <MaterialCommunityIcons name="counter" size={16} color={renkler.anaRenk} />
                  <Text style={{ color: renkler.anaRenk, fontSize: 12, fontWeight: '700' }}>Tesbih Çek</Text>
                </TouchableOpacity>
                <Text style={{ fontSize: 11, color: renkler.ikincilMetin }}>Meal ve fazilet için 🌙</Text>
              </View>
            </View>
          </View>
        );
      })}
    </ScrollView>
  );

  // 3. DUALAR SEKMESİ (Arapça ön planda, meal/okunuş/fazilet sarı ay ikonuyla açılır)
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
      <ScrollView contentContainerStyle={styles.icerikBosluk} showsVerticalScrollIndicator={false}>
        <Text style={[styles.anaBaslik, { color: renkler.metin, marginBottom: 12 }]}>
          {duaBolumu === 'peygamber'
            ? 'Peygamber Duaları'
            : duaBolumu === 'hac_umre'
            ? 'Hac & Umre Duaları'
            : 'Dua Defterim'}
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
              style={[styles.bolumSeciciButon, duaBolumu === b.id && { backgroundColor: renkler.anaRenk }]}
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
                style={[styles.aramaKutusu, { backgroundColor: renkler.arkaPlan, color: renkler.metin, borderColor: renkler.sinir, minHeight: 70, textAlignVertical: 'top' }]}
              />
              <TouchableOpacity onPress={duaNotuEkle} style={[styles.tamButon, { backgroundColor: renkler.anaRenk }]}>
                <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 14 }}>Deftere Kaydet</Text>
              </TouchableOpacity>
            </View>

            {duaNotlari.map((item) => (
              <View key={item.id} style={[styles.kart, { backgroundColor: renkler.kart, borderColor: renkler.sinir, padding: 14 }]}>
                <View style={styles.etiketSatir}>
                  <Text style={[styles.etiket, { color: renkler.altin }]}>{item.kisi.toUpperCase()}</Text>
                  <View style={{ flexDirection: 'row', gap: 14 }}>
                    <TouchableOpacity onPress={() => duaNotuToggle(item.id)}>
                      <Ionicons name={item.okundu ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={item.okundu ? renkler.anaRenk : renkler.ikincilMetin} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => duaNotuSil(item.id)}>
                      <Ionicons name="trash-outline" size={20} color="#DC2626" />
                    </TouchableOpacity>
                  </View>
                </View>
                <Text style={[styles.anlamMetin, { color: renkler.metin, fontSize: olcek.metin, textDecorationLine: item.okundu ? 'line-through' : 'none', opacity: item.okundu ? 0.6 : 1 }]}>
                  {item.not}
                </Text>
              </View>
            ))}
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
                      style={[styles.filtreButon, { backgroundColor: duaFiltre === tip ? renkler.anaRenk : renkler.kart, borderColor: renkler.sinir }]}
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
                          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                            <TouchableOpacity onPress={() => favoriToggle(dua.id)}>
                              <Ionicons name={fav ? 'heart' : 'heart-outline'} size={21} color={fav ? '#DC2626' : renkler.ikincilMetin} />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => paylasKartiAc(dua.baslik, dua.peygamber, dua.okunus, dua.anlam, cennetGorseliAl(dua.gorselIndex))}>
                              <Ionicons name="share-social-outline" size={20} color={renkler.anaRenk} />
                            </TouchableOpacity>
                            <AyDetayButonu
                              baslik={dua.baslik}
                              okunus={dua.okunus}
                              anlam={dua.anlam}
                              fazilet={dua.fazilet}
                              kaynaklar={dua.kaynaklar}
                            />
                          </View>
                        </View>
                        <Text style={[styles.kartBaslik, { color: renkler.metin }]}>{dua.baslik}</Text>
                        <Text style={[styles.arapcaMetin, { color: aktifArapcaRengi, fontSize: olcek.arapca }]}>{dua.arapca}</Text>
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
                        style={[styles.filtreButon, { backgroundColor: hacUmreFiltre === tip.id ? renkler.anaRenk : renkler.kart, borderColor: renkler.sinir }]}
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
                          <Text style={[styles.etiket, { color: renkler.altin }]}>{dua.altBaslik.toUpperCase()}</Text>
                          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                            <TouchableOpacity onPress={() => favoriToggle(dua.id)}>
                              <Ionicons name={fav ? 'heart' : 'heart-outline'} size={21} color={fav ? '#DC2626' : renkler.ikincilMetin} />
                            </TouchableOpacity>
                            <AyDetayButonu
                              baslik={dua.baslik}
                              okunus={dua.okunus}
                              anlam={dua.anlam}
                              fazilet={dua.fazilet}
                              kaynaklar={dua.kaynaklar}
                            />
                          </View>
                        </View>
                        <Text style={[styles.kartBaslik, { color: renkler.metin }]}>{dua.baslik}</Text>
                        <Text style={[styles.arapcaMetin, { color: aktifArapcaRengi, fontSize: olcek.arapca }]}>{dua.arapca}</Text>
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

  // 4. CEVŞEN SEKMESİ (Arapça bâblar + Fazilet + Sarı Ay ikonuyla meal/okunuş)
  const renderCevsen = () => {
    const filtreliBablar = VARSAYILAN_CEVSEN_BABLARI.filter(
      (b) =>
        b.baslik.toLowerCase().includes(cevsenArama.toLowerCase()) ||
        b.anlam.toLowerCase().includes(cevsenArama.toLowerCase()) ||
        b.okunus.toLowerCase().includes(cevsenArama.toLowerCase())
    );

    return (
      <ScrollView contentContainerStyle={styles.icerikBosluk} showsVerticalScrollIndicator={false}>
        <Text style={[styles.anaBaslik, { color: renkler.metin, marginBottom: 4 }]}>Cevşenü’l-Kebîr</Text>
        <Text style={{ fontSize: 12, color: renkler.ikincilMetin, marginBottom: 12 }}>
          Arapça Bâblar • Meal ve okunuş için sarı ay ikonuna dokunun
        </Text>

        {/* Cevşen'in Fazileti Kartı */}
        <View style={[styles.kart, { backgroundColor: renkler.kart, borderColor: renkler.altin, padding: 16 }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 }}>
            <Ionicons name="moon" size={18} color="#EAB308" />
            <Text style={{ fontSize: 14, fontWeight: '800', color: renkler.altin }}>Cevşen’in Fazileti</Text>
          </View>
          <Text style={[styles.anlamMetin, { color: renkler.metin, fontSize: olcek.metin, lineHeight: olcek.satir }]}>
            {CEVSEN_FAZILETI}
          </Text>
        </View>

        <TextInput
          placeholder="Bâb numarası veya kelime ara..."
          placeholderTextColor={renkler.ikincilMetin}
          value={cevsenArama}
          onChangeText={setCevsenArama}
          style={[styles.aramaKutusu, { backgroundColor: renkler.kart, color: renkler.metin, borderColor: renkler.sinir }]}
        />

        {filtreliBablar.map((b) => {
          const fav = favoriler.includes(b.id);
          return (
            <View key={b.id} style={[styles.sadeKart, { backgroundColor: renkler.kart, borderColor: renkler.sinir }]}>
              <View style={styles.sadeKartIcerik}>
                <View style={styles.etiketSatir}>
                  <Text style={[styles.sadeEtiket, { color: renkler.altin }]}>{b.baslik.toUpperCase()}</Text>
                  <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                    <TouchableOpacity onPress={() => favoriToggle(b.id)}>
                      <Ionicons name={fav ? 'heart' : 'heart-outline'} size={20} color={fav ? '#DC2626' : renkler.ikincilMetin} />
                    </TouchableOpacity>
                    <AyDetayButonu
                      baslik={`Cevşen — ${b.baslik}`}
                      okunus={b.okunus}
                      anlam={b.anlam}
                      fazilet={b.fazilet}
                    />
                  </View>
                </View>

                <Text style={[styles.arapcaMetin, { color: aktifArapcaRengi, fontSize: olcek.arapca, lineHeight: olcek.arapca * 1.75, marginTop: 10 }]}>
                  {b.arapca}
                </Text>
              </View>
            </View>
          );
        })}
      </ScrollView>
    );
  };

  // 5. VECİZELER SEKMESİ (Görsellerle süslendi)
  const renderVecizeler = () => {
    const kategoriler = ['Tümü', 'İman & Âhiret', 'Dua & İbadet', 'Kur’ân & Sünnet', 'Hikmet & Ahlâk', 'Favoriler'];
    const filtreliVecizeler = VECIZELER.filter((v) => {
      const aramaUyumu =
        v.soz.toLowerCase().includes(vecizeArama.toLowerCase()) ||
        v.kategori.toLowerCase().includes(vecizeArama.toLowerCase());
      if (!aramaUyumu) return false;
      if (vecizeKategori === 'Tümü') return true;
      if (vecizeKategori === 'Favoriler') return favoriler.includes(v.id);
      return v.kategori === vecizeKategori;
    });

    return (
      <ScrollView contentContainerStyle={styles.icerikBosluk} showsVerticalScrollIndicator={false}>
        <Text style={[styles.anaBaslik, { color: renkler.metin, marginBottom: 4 }]}>Vecizeler</Text>
        <Text style={{ fontSize: 12, color: renkler.ikincilMetin, marginBottom: 12 }}>
          Bediüzzaman Said Nursî • Hikmetli Sözler
        </Text>

        <TextInput
          placeholder="Vecize veya konu ara..."
          placeholderTextColor={renkler.ikincilMetin}
          value={vecizeArama}
          onChangeText={setVecizeArama}
          style={[styles.aramaKutusu, { backgroundColor: renkler.kart, color: renkler.metin, borderColor: renkler.sinir }]}
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {kategoriler.map((kat) => (
              <TouchableOpacity
                key={kat}
                onPress={() => setVecizeKategori(kat)}
                style={[styles.filtreButon, { backgroundColor: vecizeKategori === kat ? renkler.anaRenk : renkler.kart, borderColor: renkler.sinir }]}
              >
                <Text style={{ color: vecizeKategori === kat ? '#FFFFFF' : renkler.metin, fontWeight: '600', fontSize: 12 }}>
                  {kat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {filtreliVecizeler.map((v, idx) => {
          const fav = favoriler.includes(v.id);
          return (
            <View key={v.id} style={[styles.kart, { backgroundColor: renkler.kart, borderColor: renkler.sinir }]}>
              <Image source={{ uri: cennetGorseliAl(idx) }} style={styles.kartKapakKucuk} />
              <View style={styles.sadeKartIcerik}>
                <View style={styles.etiketSatir}>
                  <Text style={[styles.sadeEtiket, { color: renkler.altin }]}>{v.kategori.toUpperCase()}</Text>
                  <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
                    <TouchableOpacity onPress={() => favoriToggle(v.id)}>
                      <Ionicons name={fav ? 'heart' : 'heart-outline'} size={20} color={fav ? '#DC2626' : renkler.ikincilMetin} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => paylasKartiAc(v.kategori, v.muellif, '', v.soz, cennetGorseliAl(idx))}>
                      <Ionicons name="share-social-outline" size={19} color={renkler.anaRenk} />
                    </TouchableOpacity>
                    <AyDetayButonu baslik={v.muellif} anlam={v.soz} kaynaklar={v.kaynaklar} />
                  </View>
                </View>

                <Text style={[styles.vecizeListeMetin, { color: renkler.metin, fontSize: olcek.metin + 2, lineHeight: olcek.satir + 4 }]}>
                  “{v.soz}”
                </Text>
                <Text style={{ fontSize: 12, fontWeight: '700', color: renkler.anaRenk, marginTop: 10 }}>
                  — {v.muellif}
                </Text>
              </View>
            </View>
          );
        })}
      </ScrollView>
    );
  };

  // 6. KAHRAMANLAR SEKMESİ
  const renderKahramanlar = () => {
    if (seciliKahraman) {
      return (
        <ScrollView contentContainerStyle={styles.icerikBosluk} showsVerticalScrollIndicator={false}>
          <TouchableOpacity onPress={() => setSeciliKahraman(null)} style={styles.geriButonu}>
            <Ionicons name="arrow-back" size={22} color={renkler.anaRenk} />
            <Text style={{ color: renkler.anaRenk, fontWeight: '700', marginLeft: 6 }}>Tüm İslam Kahramanları</Text>
          </TouchableOpacity>
          <View style={[styles.kart, { backgroundColor: renkler.kart, borderColor: renkler.sinir }]}>
            <Image source={{ uri: tarihiGorselAl(seciliKahraman.gorselIndex) }} style={styles.kartKapak} />
            <View style={styles.kartIcerik}>
              <Text style={[styles.etiket, { color: renkler.altin }]}>{seciliKahraman.donem}</Text>
              <Text style={[styles.anaBaslik, { color: renkler.metin, marginTop: 4 }]}>{seciliKahraman.isim}</Text>
              <Text style={[styles.okunusMetin, { color: renkler.anaRenk, marginBottom: 14 }]}>{seciliKahraman.unvan}</Text>
              <Text style={[styles.hikayeMetin, { color: renkler.metin, fontSize: olcek.metin + 1, lineHeight: olcek.satir + 5 }]}>
                {seciliKahraman.hikaye}
              </Text>
            </View>
          </View>
        </ScrollView>
      );
    }

    const kahramanKategorileri = ['Tümü', 'Sahâbe', 'Osmanlı', 'Anadolu & Türkiye', 'İslam Tarihi'];
    const filtreliKahramanlar = ISLAM_KAHRAMANLARI.filter((k) => {
      const aramaUyumu =
        k.isim.toLowerCase().includes(kahramanArama.toLowerCase()) ||
        k.unvan.toLowerCase().includes(kahramanArama.toLowerCase());
      if (!aramaUyumu) return false;
      if (kahramanFiltre === 'Tümü') return true;
      if (kahramanFiltre === 'Sahâbe') return k.donem.includes('Sahâbe');
      if (kahramanFiltre === 'Osmanlı') return k.donem.includes('Osmanlı');
      if (kahramanFiltre === 'Anadolu & Türkiye') return k.donem.includes('Anadolu & Türkiye');
      if (kahramanFiltre === 'İslam Tarihi') return k.donem.startsWith('İslam Tarihi');
      return true;
    });

    return (
      <ScrollView contentContainerStyle={styles.icerikBosluk} showsVerticalScrollIndicator={false}>
        <Text style={[styles.anaBaslik, { color: renkler.metin, marginBottom: 12 }]}>İslam Kahramanları</Text>
        <TextInput
          placeholder="Kahraman veya dönem ara..."
          placeholderTextColor={renkler.ikincilMetin}
          value={kahramanArama}
          onChangeText={setKahramanArama}
          style={[styles.aramaKutusu, { backgroundColor: renkler.kart, color: renkler.metin, borderColor: renkler.sinir }]}
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {kahramanKategorileri.map((kat) => (
              <TouchableOpacity
                key={kat}
                onPress={() => setKahramanFiltre(kat)}
                style={[styles.filtreButon, { backgroundColor: kahramanFiltre === kat ? renkler.anaRenk : renkler.kart, borderColor: renkler.sinir }]}
              >
                <Text style={{ color: kahramanFiltre === kat ? '#FFFFFF' : renkler.metin, fontWeight: '600', fontSize: 12 }}>
                  {kat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {filtreliKahramanlar.map((k) => (
          <TouchableOpacity
            key={k.id}
            activeOpacity={0.9}
            onPress={() => setSeciliKahraman(k)}
            style={[styles.kart, { backgroundColor: renkler.kart, borderColor: renkler.sinir }]}
          >
            <Image source={{ uri: tarihiGorselAl(k.gorselIndex) }} style={styles.kartKapakKucuk} />
            <View style={styles.kartIcerik}>
              <Text style={[styles.etiket, { color: renkler.altin }]}>{k.donem.toUpperCase()}</Text>
              <Text style={[styles.kartBaslik, { color: renkler.metin, marginTop: 2 }]}>{k.isim}</Text>
              <Text style={[styles.anlamMetin, { color: renkler.ikincilMetin, fontSize: olcek.metin, lineHeight: olcek.satir }]}>
                {k.ozet}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  };

  // 7. AYARLAR SEKMESİ (Kapsayıcı ama sade)
  const renderAyarlar = () => (
    <ScrollView contentContainerStyle={styles.icerikBosluk} showsVerticalScrollIndicator={false}>
      <Text style={[styles.anaBaslik, { color: renkler.metin, marginBottom: 14 }]}>Ayarlar</Text>

      {/* Görünüm & Arapça Hat Ayarları */}
      <View style={[styles.kart, { backgroundColor: renkler.kart, borderColor: renkler.sinir, padding: 16 }]}>
        <View style={styles.ayarBaslikSatir}>
          <Ionicons name="color-palette-outline" size={20} color={renkler.altin} />
          <Text style={[styles.kartBaslik, { color: renkler.metin, marginBottom: 0 }]}>Görünüm ve Arapça Yazı Ayarı</Text>
        </View>

        <Text style={styles.ayarAltEtiket}>Renk Teması</Text>
        <View style={[styles.bolumSeciciKutu, { backgroundColor: renkler.arkaPlan, borderColor: renkler.sinir }]}>
          {[
            { id: 'auto', ad: 'Sistem' },
            { id: 'light', ad: 'Gündüz' },
            { id: 'dark', ad: 'Gece' }
          ].map((t) => (
            <TouchableOpacity
              key={t.id}
              onPress={() => temaSec(t.id)}
              style={[styles.bolumSeciciButon, temaModu === t.id && { backgroundColor: renkler.anaRenk }]}
            >
              <Text style={[styles.bolumSeciciYazi, { color: temaModu === t.id ? '#FFFFFF' : renkler.metin }]}>{t.ad}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.ayarAltEtiket}>Arapça & Metin Boyutu</Text>
        <View style={[styles.bolumSeciciKutu, { backgroundColor: renkler.arkaPlan, borderColor: renkler.sinir }]}>
          {[
            { id: 'kucuk', ad: 'Küçük' },
            { id: 'normal', ad: 'Normal' },
            { id: 'buyuk', ad: 'Büyük' },
            { id: 'cokBuyuk', ad: 'Çok Büyük' }
          ].map((b) => (
            <TouchableOpacity
              key={b.id}
              onPress={() => yaziBoyutuSec(b.id)}
              style={[styles.bolumSeciciButon, yaziBoyutu === b.id && { backgroundColor: renkler.anaRenk }]}
            >
              <Text style={[styles.bolumSeciciYazi, { color: yaziBoyutu === b.id ? '#FFFFFF' : renkler.metin, fontSize: 11 }]}>{b.ad}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.ayarAltEtiket}>Arapça Yazı Rengi</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {ARAPCA_RENKLER.map((r) => (
              <TouchableOpacity
                key={r.id}
                onPress={() => arapcaRenkSec(r.id)}
                style={[
                  styles.filtreButon,
                  {
                    backgroundColor: arapcaRenkId === r.id ? renkler.anaRenk : renkler.arkaPlan,
                    borderColor: renkler.sinir,
                  }
                ]}
              >
                <Text style={{ color: arapcaRenkId === r.id ? '#FFFFFF' : (r.renk || renkler.metin), fontWeight: '700', fontSize: 12 }}>
                  {r.ad}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        <View style={[styles.bildirimSatir, { borderColor: renkler.sinir }]}>
          <Text style={[styles.bildirimAd, { color: renkler.metin }]}>Ana Sayfa Görsel Şeritleri</Text>
          <Switch value={anaSayfaGorselSerit} onValueChange={seritToggle} trackColor={{ false: '#9CA3AF', true: renkler.anaRenk }} thumbColor="#FFFFFF" />
        </View>
      </View>

      {/* Zikirmatik */}
      <View style={[styles.kart, { backgroundColor: renkler.kart, borderColor: renkler.sinir, padding: 16 }]}>
        <View style={styles.ayarBaslikSatir}>
          <MaterialCommunityIcons name="counter" size={20} color={renkler.altin} />
          <Text style={[styles.kartBaslik, { color: renkler.metin, marginBottom: 0 }]}>Zikirmatik Tercihleri</Text>
        </View>

        <View style={[styles.bolumSeciciKutu, { backgroundColor: renkler.arkaPlan, borderColor: renkler.sinir, marginTop: 8 }]}>
          {[
            { h: 33, ad: '33 Hedef' },
            { h: 99, ad: '99 Hedef' },
            { h: 0, ad: 'Serbest' },
          ].map((item) => (
            <TouchableOpacity
              key={item.h}
              onPress={() => varsayilanHedefSec(item.h)}
              style={[styles.bolumSeciciButon, varsayilanHedef === item.h && { backgroundColor: renkler.anaRenk }]}
            >
              <Text style={[styles.bolumSeciciYazi, { color: varsayilanHedef === item.h ? '#FFFFFF' : renkler.metin }]}>{item.ad}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={[styles.bildirimSatir, { borderColor: renkler.sinir }]}>
          <Text style={[styles.bildirimAd, { color: renkler.metin }]}>Titreşim Geri Bildirimi</Text>
          <Switch value={titresimAktif} onValueChange={titresimToggle} trackColor={{ false: '#9CA3AF', true: renkler.anaRenk }} thumbColor="#FFFFFF" />
        </View>
      </View>

      {/* Günlük Hatırlatmalar (Sadece saati gelince çalışır) */}
      <View style={[styles.kart, { backgroundColor: renkler.kart, borderColor: renkler.sinir, padding: 16 }]}>
        <View style={styles.ayarBaslikSatir}>
          <Ionicons name="notifications-outline" size={20} color={renkler.altin} />
          <Text style={[styles.kartBaslik, { color: renkler.metin, marginBottom: 0 }]}>Günlük Hatırlatmalar</Text>
        </View>
        <Text style={{ fontSize: 12, color: renkler.ikincilMetin, marginBottom: 8 }}>
          Bildirimler yalnızca açık olduğunda ve seçtiğiniz saatte bir kez gönderilir.
        </Text>
        {[
          { key: 'zikir', ad: 'Günlük Zikir Sözü' },
          { key: 'dua', ad: 'Günün Peygamber Duası' },
          { key: 'kahraman', ad: 'Günün İslam Kahramanı' }
        ].map((item) => (
          <View key={item.key} style={[styles.bildirimSatir, { borderColor: renkler.sinir }]}>
            <Text style={[styles.bildirimAd, { color: renkler.metin }]}>{item.ad}</Text>
            <View style={styles.bildirimKontrol}>
              <TouchableOpacity onPress={() => saatArtir(item.key)} style={[styles.saatKutu, { backgroundColor: renkler.rozetArkaPlan }]}>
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

      {/* Veri & Önbellek */}
      <View style={[styles.kart, { backgroundColor: renkler.kart, borderColor: renkler.sinir, padding: 16 }]}>
        <View style={styles.ayarBaslikSatir}>
          <Ionicons name="server-outline" size={20} color={renkler.altin} />
          <Text style={[styles.kartBaslik, { color: renkler.metin, marginBottom: 0 }]}>Veri ve Önbellek</Text>
        </View>

        <View style={[styles.bildirimSatir, { borderColor: renkler.sinir }]}>
          <View>
            <Text style={[styles.bildirimAd, { color: renkler.metin }]}>Görsel Önbelleği</Text>
            <Text style={{ fontSize: 12, color: renkler.ikincilMetin }}>Durum: {onbellekDurumu}</Text>
          </View>
          <TouchableOpacity onPress={() => gorselOnbelleginiGuncelle(true)} style={[styles.saatKutu, { backgroundColor: renkler.rozetArkaPlan }]}>
            <Text style={[styles.saatYazi, { color: renkler.anaRenk }]}>Yenile</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.bildirimSatir, { borderColor: renkler.sinir }]}>
          <View>
            <Text style={[styles.bildirimAd, { color: renkler.metin }]}>Kayıtlı Favoriler</Text>
            <Text style={{ fontSize: 12, color: renkler.ikincilMetin }}>{favoriler.length} içerik kayıtlı</Text>
          </View>
          <TouchableOpacity onPress={favorileriTemizle} style={[styles.saatKutu, { backgroundColor: '#FEE2E2' }]}>
            <Text style={[styles.saatYazi, { color: '#DC2626' }]}>Sıfırla</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );

  return (
    <SafeAreaView style={[styles.ekran, { backgroundColor: renkler.arkaPlan }]}>
      <StatusBar barStyle={acilisGoster ? 'light-content' : (aktifTemaAdi === 'light' ? 'dark-content' : 'light-content')} />

      <View style={{ flex: 1 }}>
        {aktifSekme === 'bugun' && renderBugun()}
        {aktifSekme === 'zikirler' && renderZikirler()}
        {aktifSekme === 'dualar' && renderDualar()}
        {aktifSekme === 'cevsen' && renderCevsen()}
        {aktifSekme === 'vecizeler' && renderVecizeler()}
        {aktifSekme === 'kahramanlar' && renderKahramanlar()}
        {aktifSekme === 'ayarlar' && renderAyarlar()}
      </View>

      {/* SARI AY İKONU İLE AÇILAN MEAL / OKUNUŞ / FAZİLET PENCERESİ */}
      <Modal
        visible={!!ayModalVeri}
        transparent
        animationType="slide"
        onRequestClose={() => setAyModalVeri(null)}
      >
        <TouchableOpacity style={styles.modalArkaPlan} activeOpacity={1} onPress={() => setAyModalVeri(null)}>
          <View style={[styles.modalKutu, { backgroundColor: renkler.kart, borderColor: '#EAB308' }]}>
            <View style={styles.modalBaslikSatir}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Ionicons name="moon" size={20} color="#EAB308" />
                <Text style={[styles.kartBaslik, { color: renkler.metin, marginBottom: 0 }]}>{ayModalVeri?.baslik}</Text>
              </View>
              <TouchableOpacity onPress={() => setAyModalVeri(null)}>
                <Ionicons name="close" size={24} color={renkler.ikincilMetin} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 420 }}>
              {ayModalVeri?.okunus ? (
                <View style={{ marginTop: 10 }}>
                  <Text style={[styles.etiket, { color: renkler.altin }]}>TÜRKÇE OKUNUŞU</Text>
                  <Text style={[styles.okunusMetin, { color: renkler.anaRenk, marginTop: 4, fontSize: olcek.metin }]}>
                    {ayModalVeri.okunus}
                  </Text>
                </View>
              ) : null}

              {ayModalVeri?.anlam ? (
                <View style={{ marginTop: 12 }}>
                  <Text style={[styles.etiket, { color: renkler.altin }]}>TÜRKÇE MEALİ</Text>
                  <Text style={[styles.anlamMetin, { color: renkler.metin, marginTop: 4, fontSize: olcek.metin, lineHeight: olcek.satir }]}>
                    {ayModalVeri.anlam}
                  </Text>
                </View>
              ) : null}

              {ayModalVeri?.fazilet ? (
                <View style={[styles.faziletKutu, { backgroundColor: renkler.rozetArkaPlan, marginTop: 14 }]}>
                  <Text style={[styles.etiket, { color: renkler.altin, marginBottom: 4 }]}>FAZİLETİ</Text>
                  <Text style={[styles.faziletMetin, { color: renkler.metin }]}>{ayModalVeri.fazilet}</Text>
                </View>
              ) : null}

              {ayModalVeri?.kaynaklar?.length ? (
                <View style={{ marginTop: 14 }}>
                  <Text style={[styles.etiket, { color: renkler.altin, marginBottom: 4 }]}>KAYNAK</Text>
                  {ayModalVeri.kaynaklar.map((k, idx) => (
                    <Text key={idx} style={{ fontSize: 12, color: renkler.ikincilMetin }}>
                      • {k.eser} ({k.yazar})
                    </Text>
                  ))}
                </View>
              ) : null}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* ZİKİRMATİK MODALI */}
      <Modal visible={zikirmatikAcik} transparent animationType="slide" onRequestClose={() => setZikirmatikAcik(false)}>
        <View style={styles.modalArkaPlan}>
          <View style={[styles.modalKutu, { backgroundColor: renkler.kart, borderColor: renkler.altin, alignItems: 'center' }]}>
            <View style={[styles.modalBaslikSatir, { width: '100%' }]}>
              <Text style={[styles.kartBaslik, { color: renkler.metin, marginBottom: 0 }]}>Zikirmatik</Text>
              <TouchableOpacity onPress={() => setZikirmatikAcik(false)}>
                <Ionicons name="close" size={26} color={renkler.ikincilMetin} />
              </TouchableOpacity>
            </View>
            <Text style={[styles.etiket, { color: renkler.altin, marginTop: 6 }]}>{aktifZikir.baslik}</Text>
            <TouchableOpacity activeOpacity={0.85} onPress={tesbihArtir} style={[styles.zikirDaire, { backgroundColor: renkler.anaRenk, borderColor: renkler.altin }]}>
              <Text style={styles.zikirSayiYazi}>{sayac}</Text>
              <Text style={{ color: '#E0B43C', fontSize: 12, fontWeight: '700', marginTop: 4 }}>
                {hedefSayi > 0 ? `Hedef: ${hedefSayi}` : 'Dokun ve Zikret'}
              </Text>
            </TouchableOpacity>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginTop: 14, alignItems: 'center' }}>
              <Text style={{ color: renkler.ikincilMetin, fontSize: 13 }}>Genel Toplam: {toplamTesbih}</Text>
              <TouchableOpacity onPress={() => setSayac(0)} style={[styles.saatKutu, { backgroundColor: renkler.rozetArkaPlan }]}>
                <Text style={[styles.saatYazi, { color: renkler.anaRenk }]}>Sayacı Sıfırla</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* PAYLAŞIM KARTI MODALI */}
      <Modal visible={!!paylasKartVeri} transparent animationType="fade" onRequestClose={() => setPaylasKartVeri(null)}>
        <View style={styles.modalArkaPlan}>
          <View style={[styles.modalKutu, { backgroundColor: renkler.kart, borderColor: renkler.altin }]}>
            <View style={styles.modalBaslikSatir}>
              <Text style={[styles.kartBaslik, { color: renkler.metin, marginBottom: 0 }]}>Paylaşım Kartı</Text>
              <TouchableOpacity onPress={() => setPaylasKartVeri(null)}>
                <Ionicons name="close" size={24} color={renkler.ikincilMetin} />
              </TouchableOpacity>
            </View>
            {paylasKartVeri ? (
              <View style={[styles.paylasOnizlemeKart, { backgroundColor: '#1B4332', borderColor: '#C59B27' }]}>
                <Image source={{ uri: paylasKartVeri.gorselUri }} style={{ width: '100%', height: 100, opacity: 0.85 }} />
                <View style={{ padding: 16 }}>
                  <Text style={{ color: '#E0B43C', fontSize: 11, fontWeight: '800' }}>{paylasKartVeri.altEtiket.toUpperCase()}</Text>
                  <Text style={{ color: '#FFFFFF', fontSize: 17, fontWeight: '800', marginVertical: 6 }}>{paylasKartVeri.baslik}</Text>
                  <Text style={{ color: '#F3F4F6', fontSize: 13, lineHeight: 20 }}>"{paylasKartVeri.anlam}"</Text>
                </View>
              </View>
            ) : null}
            <TouchableOpacity onPress={() => paylasMetniGonder(paylasKartVeri)} style={[styles.tamButon, { backgroundColor: renkler.altin, marginTop: 12 }]}>
              <Text style={{ color: '#1F2937', fontWeight: '800', fontSize: 14 }}>Mesaj / Durum Olarak Paylaş</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ALT MENÜ (7 Sekme) */}
      <View style={[styles.altMenu, { backgroundColor: renkler.altMenu, borderColor: renkler.sinir }]}>
        {[
          { id: 'bugun', ad: 'Bugün', ikon: 'sunny-outline' },
          { id: 'zikirler', ad: 'Zikir', ikon: 'sparkles-outline' },
          { id: 'dualar', ad: 'Dua', ikon: 'book-outline' },
          { id: 'cevsen', ad: 'Cevşen', ikon: 'moon-outline' },
          { id: 'vecizeler', ad: 'Vecize', ikon: 'chatbox-ellipses-outline' },
          { id: 'kahramanlar', ad: 'Tarih', ikon: 'shield-checkmark-outline' },
          { id: 'ayarlar', ad: 'Ayar', ikon: 'settings-outline' },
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
              <Ionicons name={sekme.ikon} size={19} color={secili ? renkler.altin : renkler.ikincilMetin} />
              <Text style={[styles.sekmeYazi, { color: secili ? renkler.altin : renkler.ikincilMetin }]} numberOfLines={1}>
                {sekme.ad}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* TAM EKRAN LOGO + ARAPÇA BİSMİLLAH AÇILIŞ EKRANI (2 SANİYE) */}
      {acilisGoster ? (
        <Animated.View style={[styles.tamEkranAcilis, { opacity: fadeAnim }]}>
          <Image
            source={require('./icon.png')}
            style={styles.tamEkranLogo}
            resizeMode="cover"
          />
          <View style={styles.acilisAltBismillah}>
            <Text style={styles.bismillahSadeceArapca}>بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ</Text>
          </View>
        </Animated.View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  ekran: { flex: 1, paddingTop: Platform.OS === 'android' ? 28 : 0 },
  icerikBosluk: { padding: 16, paddingBottom: 32 },
  tamEkranAcilis: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#0A1A13',
    zIndex: 99,
  },
  tamEkranLogo: {
    width: '100%',
    height: '100%',
  },
  acilisAltBismillah: {
    position: 'absolute',
    bottom: 64,
    left: 20,
    right: 20,
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 18,
    backgroundColor: 'rgba(10, 26, 19, 0.78)',
    borderWidth: 1.5,
    borderColor: '#C59B27',
    alignItems: 'center',
  },
  bismillahSadeceArapca: {
    fontSize: 30,
    color: '#FFFFFF',
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 46,
  },
  sadeIcerikBosluk: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  sadeUstBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  sadeTarihMetni: { fontSize: 12, fontWeight: '500', marginTop: 2 },
  sadeZikirButon: { width: 42, height: 42, borderRadius: 21, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  sadeKart: { borderRadius: 18, borderWidth: 1, overflow: 'hidden', marginBottom: 16 },
  inceGorselSerit: { width: '100%', height: 75 },
  sadeKartIcerik: { padding: 18 },
  sadeEtiket: { fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  sadeKartBaslik: { fontSize: 18, fontWeight: '700', marginTop: 6, marginBottom: 8 },
  sadeAnlam: { lineHeight: 22 },
  vecizeBugunMetin: { fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif', fontStyle: 'italic', marginTop: 8 },
  vecizeListeMetin: { fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif', marginTop: 6 },
  ustBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  sanatliMarkaSatir: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sanatliSus: { fontSize: 14, fontWeight: '700' },
  sanatliMarkaBaslik: { fontSize: 28, fontWeight: '700', fontStyle: 'italic', fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif' },
  anaBaslik: { fontSize: 22, fontWeight: '800' },
  kart: { borderRadius: 16, borderWidth: 1, marginBottom: 16, overflow: 'hidden' },
  kartKapak: { width: '100%', height: 155 },
  kartKapakKucuk: { width: '100%', height: 110 },
  kartIcerik: { padding: 16 },
  etiketSatir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  etiket: { fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  kartBaslik: { fontSize: 17, fontWeight: '700', marginBottom: 8 },
  arapcaMetin: { textAlign: 'right', lineHeight: 38, marginVertical: 6, fontWeight: '600' },
  okunusMetin: { fontStyle: 'italic', marginBottom: 6, lineHeight: 21 },
  anlamMetin: { lineHeight: 22 },
  hikayeMetin: { lineHeight: 25 },
  faziletKutu: { padding: 12, borderRadius: 10 },
  faziletMetin: { fontSize: 13, lineHeight: 20 },
  kartAltSatir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  ayButon: { padding: 4, alignItems: 'center', justifyContent: 'center' },
  tesbihRozetButon: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 7, paddingHorizontal: 12, borderRadius: 20 },
  tesbihMiniButon: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 5, paddingHorizontal: 10, borderRadius: 8 },
  zikirDaire: { width: 175, height: 175, borderRadius: 88, borderWidth: 4, alignItems: 'center', justifyContent: 'center', marginVertical: 8 },
  zikirSayiYazi: { color: '#FFFFFF', fontSize: 44, fontWeight: '800' },
  paylasOnizlemeKart: { borderRadius: 16, borderWidth: 2, overflow: 'hidden', marginTop: 10 },
  tamButon: { paddingVertical: 12, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  ayarBaslikSatir: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  ayarAltEtiket: { fontSize: 12, color: '#78716C', marginTop: 6, marginBottom: 6, fontWeight: '600' },
  bildirimSatir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderTopWidth: 1 },
  bildirimAd: { fontSize: 14, fontWeight: '600' },
  bildirimKontrol: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  saatKutu: { paddingVertical: 5, paddingHorizontal: 10, borderRadius: 8 },
  saatYazi: { fontSize: 13, fontWeight: '700' },
  bolumSeciciKutu: { flexDirection: 'row', borderRadius: 14, borderWidth: 1, padding: 4, marginBottom: 10 },
  bolumSeciciButon: { flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center' },
  bolumSeciciYazi: { fontSize: 12, fontWeight: '700' },
  aramaKutusu: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, marginBottom: 10 },
  filtreSatiri: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  filtreButon: { paddingVertical: 7, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1 },
  geriButonu: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  altMenu: { flexDirection: 'row', borderTopWidth: 1, paddingVertical: 8, paddingHorizontal: 2 },
  sekmeButon: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  sekmeYazi: { fontSize: 9, fontWeight: '700', marginTop: 3 },
  modalArkaPlan: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  modalKutu: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, borderTopWidth: 2 },
  modalBaslikSatir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
});
