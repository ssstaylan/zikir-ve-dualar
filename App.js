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
  ActivityIndicator,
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
  kucuk: { arapca: 18, metin: 13, satir: 20 },
  normal: { arapca: 21, metin: 14, satir: 22 },
  buyuk: { arapca: 25, metin: 16, satir: 26 },
};

const ISLAM_KAHRAMANLARI = [
  {
    id: 'kah_1',
    isim: 'Hz. Hamza bin Abdülmuttalib (r.a.)',
    unvan: 'Esedullâh • Allah’ın ve Resûlünün Aslanı',
    donem: 'Asr-ı Saâdet (Sahâbe)',
    gorselIndex: 0,
    ozet: 'Müslüman olduğu günden şehadet anına kadar kılıcını yalnızca hakikatin müdafaası için kuşanan, Bedir’in ve Uhud’un sarsılmaz kalesi.',
    hikaye:
      'Mekke’de müşriklerin zulmünün zirveye çıktığı karanlık günlerde, Ebû Cehil’in Peygamber Efendimize (s.a.v.) hakaret ettiğini öğrenen Hz. Hamza, hiç tereddüt etmeden Kâbe avlusuna yürüdü. Müşriklerin elebaşlarının gözleri önünde yayını Ebû Cehil’in başına indirip: "Ben de Muhammed’in dinindeyim, onun söylediklerini söylüyorum; gücünüz yetiyorsa bana engel olun!" diyerek İslam’ı kabul ettiğini haykırdı.\n\n' +
      'Hz. Hamza’nın imanı, o güne kadar gizli ibadet eden ve baskı altında ezilen Müslümanlara büyük bir izzet ve cesaret kazandırdı. Müşrikler artık Resûlullah’a açıktan el uzatamaz oldular. Medine’ye hicretten sonra İslam’ın ilk sancağını o taşıdı. Bedir Gazvesi’nde çarpışma başlamadan önce müşriklerin en namlı üç savaşçısı er dilediğinde, Efendimizin emriyle öne atıldı ve teke tek vuruşmada rakibini yere sererek İslam ordusunun zafer kapısını araladı.\n\n' +
      'Uhud Günü’nde ise iki elinde iki kılıçla düşman saflarını yaran bir fırtına gibi savaştı. Tek gayesi Allah Resûlünü korumak ve tevhid sancağını yüksekte tutmaktı. Vahşî’nin uzaktan attığı mızrakla şehit düştüğünde, Peygamber Efendimiz onu "Şehitlerin Efendisi (Seyyidü’ş-Şühedâ)" unvanıyla müjdeledi. Onun hayatı, gücün ve cesaretin ancak iman ve hakikat yolunda kullanıldığında ebedî bir şerefe dönüşeceğinin en parlak nişanesidir.',
    kaynaklar: [
      { eser: 'es-Sîretü’n-Nebeviyye', yazar: 'İbn Hişâm', detay: 'Bedir ve Uhud Gazveleri Bölümü' },
      { eser: 'Üsdü’l-Gâbe fî Ma’rifeti’s-Sahâbe', yazar: 'İbnü’l-Esîr' }
    ]
  },
  {
    id: 'kah_2',
    isim: 'Osman Gazi (rh.a.)',
    unvan: 'Gâzi-i Nâmdâr • İ’lâ-yı Kelimetullâh Mücahidi',
    donem: 'Osmanlı İslam Kahramanı (1258–1326)',
    gorselIndex: 1,
    ozet: 'Kur’an-ı Kerim’e duyduğu derin hürmetle altı asırlık İslam medeniyetinin temelini atan, adalet ve fütüvvet ahlâkının kurucu önderi.',
    hikaye:
      'Söğüt ve Domaniç yaylalarında İslam’ın gaza ruhuyla yetişen Osman Gazi, hocası Şeyh Edebâli’nin dergâhında Kur’an ve Sünnet edebiyle yoğruldu. Rivayet olunur ki Edebâli’nin misafirhanesinde kaldığı gece, odada bulunan Kur’an-ı Kerim’e hürmetsizlik olmasın diye sabaha kadar uyumayıp ayakta bekledi; bu derin saygısı üzerine kendisine kıyamete kadar sürecek büyük bir İslam hizmetinin müjdesi verildi.\n\n' +
      'Osman Gazi’nin tek gayesi toprak kazanmak değil, Allah’ın adını yüceltmek (İ’lâ-yı Kelimetullâh) ve mazlumlara adalet götürmekti. Pazar yerinde haklı olan gayrimüslim bir tüccarın hakkını kendi tebaasına karşı tereddütsüz koruması, Anadolu’daki halkların gönüllü olarak İslam adaletine sığınmasını sağladı.\n\n' +
      'Vefat ederken oğlu Orhan Gazi’ye bıraktığı şu vasiyet, İslam devlet ahlâkının özüdür: "Oğul! Din işlerini her şeyden üstün tut. Âlimleri koru, adaletten asla ayrılma ve ordunu daima Allah yolunda hazır tut."',
    kaynaklar: [
      { eser: 'Tevârîh-i Âl-i Osmân', yazar: 'Âşıkpaşazâde' },
      { eser: 'Tâcü’t-Tevârîh', yazar: 'Hoca Sâdeddin Efendi' }
    ]
  },
  {
    id: 'kah_3',
    isim: 'Fâtih Sultan Mehmed Han (rh.a.)',
    unvan: 'Ebü’l-Feth • Peygamber Müjdesine Mazhar Sultan',
    donem: 'Osmanlı İslam Kahramanı (1432–1481)',
    gorselIndex: 2,
    ozet: 'Peygamber Efendimizin (s.a.v.) "Ne güzel kumandan, ne güzel ordu" övgüsüne erişen, çağ açıp çağ kapatan âlim ve âdil İslam hükümdarı.',
    hikaye:
      'Henüz çocuk yaşta hocası Akşemseddin’in terbiyesinde Kur’an, hadis, fıkıh, matematik ve mühendislik ilimleriyle yetişen Sultan İkinci Mehmed, kalbine tek bir hedef nakşetmişti: Peygamber Efendimizin (s.a.v.) "İstanbul elbette fethedilecektir; onu fetheden kumandan ne güzel kumandan ve o ordu ne güzel ordudur" hadis-i şerifindeki müjdeye nail olmak.\n\n' +
      'Kuşatma boyunca bizzat en ön saflarda yer aldı, geceleri uyku uyumadan hendekleri ve topları denetledi, zor anlarda hocası Akşemseddin’in duası ve mânevî işaretiyle ordusuna metanet verdi. 29 Mayıs 1453 Salı günü sabah namazını ordusuyla birlikte kılarak nihai hücumu başlattı ve İstanbul’u İslam beldesi haline getirdi. Şehre girdiğinde ilk iş olarak atından inip secdeye kapandı ve yüzüne toprak sürerek Rabbine şükretti.\n\n' +
      'Ayasofya’da toplanan halka can, mal ve inanç hürriyeti teminatı vererek İslam’ın engin hoşgörüsünü gösterdi; Ayasofya’yı camiye çevirip kıyamete kadar vakıf olarak kalması için vakfiyesini hazırlattı. İstanbul’u Sahn-ı Semân medreseleriyle dünyanın en büyük ilim ve irfan merkezine dönüştürdü.',
    kaynaklar: [
      { eser: 'Târîh-i Ebü’l-Feth', yazar: 'Tursun Bey' },
      { eser: 'Tâcü’t-Tevârîh', yazar: 'Hoca Sâdeddin Efendi' }
    ]
  },
  {
    id: 'kah_4',
    isim: 'Yavuz Sultan Selim Han (rh.a.)',
    unvan: 'Hâdimü’l-Haremeyni’ş-Şerîfeyn • Mukaddes Emanetlerin Hâmisi',
    donem: 'Osmanlı İslam Kahramanı (1470–1520)',
    gorselIndex: 3,
    ozet: 'Mekke ve Medine’nin hâkimi değil "hizmetkârı" olmayı en büyük şeref sayan, İslam dünyasını tek sancak altında toplayan büyük sultan.',
    hikaye:
      'Ömrünü İslam dünyasındaki parçalanmışlığı gidermeye ve mukaddes toprakları dış tehditlerden korumaya adayan Yavuz Sultan Selim, sekiz yıllık kısa saltanatına asırlara sığacak İslam hizmetleri sığdırdı. Mercidâbık ve Ridâniye seferleriyle Şam, Kudüs, Mısır ve Hicaz topraklarını Osmanlı himayesine alarak İslam birliğini sağladı.\n\n' +
      'Mısır’ın fethinden sonra hutbede hatip kendisinden "Hâkimü’l-Haremeyn (Mekke ve Medine’nin Hâkimi)" diye bahsedince, Sultan Selim gözyaşları içinde ayağa kalkıp müdahale etti: "Hayır! Hâkimü’l-Haremeyn değil, Hâdimü’l-Haremeyn (Mekke ve Medine’nin Hizmetkârı) deyin!" diyerek üzerindeki değerli kaftanı çıkarıp hatibe hediye etti. Peygamber Efendimizin beldesine hizmetkâr olmayı cihan sultanlığından üstün tuttu.\n\n' +
      'Kudüs’e girdiğinde Mescid-i Aksâ ve Kubbetü’s-Sahra’da şükür namazı kıldı, yüzlerce kandil yaktırarak bölgedeki fakirlere büyük sadakalar dağıttı. Mukaddes Emanetleri İstanbul’a getirerek Topkapı Sarayı’nda kırk hafızın gece gündüz hiç durmadan Kur’an-ı Kerim okuyacağı Hırka-i Saâdet Dairesi’ni kurdu.',
    kaynaklar: [
      { eser: 'Selimnâme', yazar: 'İdrîs-i Bitlisî' },
      { eser: 'Tâcü’t-Tevârîh', yazar: 'Hoca Sâdeddin Efendi' }
    ]
  },
  {
    id: 'kah_5',
    isim: 'Sultan II. Abdülhamid Han (rh.a.)',
    unvan: 'Ulu Hakan • İttihâd-ı İslâm Müdafii',
    donem: 'Osmanlı İslam Kahramanı (1842–1918)',
    gorselIndex: 0,
    ozet: 'En zorlu kuşatma yıllarında dahi Filistin’den tek karış toprak vermeyen, Müslümanların Kâbe’ye ulaşması için Hicaz Demiryolu’nu inşa ettiren sultan.',
    hikaye:
      'İslam dünyasının sömürgeci güçler tarafından kuşatıldığı bir dönemde tahta çıkan Sultan II. Abdülhamid Han, 33 yıl boyunca ümmetin birliği (İttihâd-ı İslâm) ve mukaddes beldelerin korunması için eşsiz bir dirayetle mücadele etti. Siyonist liderlerin Osmanlı’nın tüm dış borçlarını ödeme karşılığında Filistin’den toprak istemeleri üzerine: "Ben bir karış dahi olsa vatan toprağını satmam; zira bu vatan bana değil milletime ve ümmetime aittir" diyerek tarihi red cevabını verdi.\n\n' +
      'Bütün İslam âleminden toplanan bağışlarla İstanbul’dan Medine-i Münevvere’ye kadar uzanan Hicaz Demiryolu’nu inşa ettirdi. Peygamber Efendimizin (s.a.v.) ruhaniyeti rahatsız olmasın diye Medine’ye yaklaşıldığında rayların altına keçe döşetmesi, onun Resûlullah’a olan ince edebinin ve derin muhabbetinin en güzel örneğidir.\n\n' +
      'Hayatı boyunca abdestsiz yere basmayan, devlet evraklarını besmeleyle imzalayan ve tahttan indirildikten sonra dahi sabır ve tevekkülden ayrılmayan vakur bir İslam büyüğü olarak ömrünü tamamladı.',
    kaynaklar: [
      { eser: 'Siyâsî Hâtıratım', yazar: 'Sultan II. Abdülhamid Han' },
      { eser: 'İslam Ansiklopedisi', yazar: 'TDV', detay: 'Abdülhamid II Maddesi' }
    ]
  },
  {
    id: 'kah_6',
    isim: 'Sultan Muhammed Alparslan (rh.a.)',
    unvan: 'Ebü’l-Feth • Anadolu’nun Kapılarını İslam’a Açan Sultan',
    donem: 'Anadolu & Türkiye İslam Tarihi (1029–1072)',
    gorselIndex: 1,
    ozet: 'Malazgirt Ovası’nda beyaz kefenini giyerek ordusuna cuma namazı kıldıran, Anadolu’yu ebedî İslam yurdu haline getiren büyük hükümdar.',
    hikaye:
      'Büyük Selçuklu Devleti’nin ikinci sultanı Muhammed Alparslan, ömrünü İslam beldelerini korumaya, Ehl-i Sünnet inancını ihya etmeye ve Anadolu’yu İslam nuruyla tanıştırmaya adadı. Bağdat’taki Abbâsî Halifesi’nin en büyük hâmisi olarak İslam dünyasının birliğini sağladı.\n\n' +
      '26 Ağustos 1071 Cuma günü, kendisinden katbekat kalabalık Bizans ordusuyla Malazgirt Ovası’nda karşı karşıya geldiğinde, zaferin yalnızca Allah’ın yardımıyla geleceğine olan tam teslimiyetiyle tarihe altın harflerle kazınan o meşhur sahneyi yaşattı. Atından indi, yüzünü toprağa sürerek Rabbine niyazda bulundu. Üzerine beyaz bir elbise giyip atının kuyruğunu kendi eliyle bağladı ve askerlerine şöyle seslendi: "Ey askerlerim! Eğer şehit olursam bu beyaz elbise kefenim olsun. Burada Allah’tan başka bir sultan yoktur; emir ve kader bütünüyle O’nun elindedir. Benimle gelmek isteyenler gelsin, istemeyenler serbestçe geri dönsün."\n\n' +
      'Cuma vaktinde bütün İslam âleminin minberlerinde kendileri için dua edildiğini hatırlatarak ordusuna imam olup cuma namazını kıldırdı ve tekbirlerle hücuma geçti. Esir alınan Bizans İmparatoru Romanos Diogenes’e bile bir hükümdara yakışır merhamet ve alicenaplıkla muamele ederek İslam ahlâkının zirvesini gösterdi.',
    kaynaklar: [
      { eser: 'Ahbârü’d-Devleti’s-Selçukiyye', yazar: 'Sadrüddîn el-Hüseynî' },
      { eser: 'el-Muntazam fî Târîhi’l-Mülûk ve’l-Ümem', yazar: 'İbnü’l-Cevzî' }
    ]
  },
  {
    id: 'kah_7',
    isim: 'Bediüzzaman Said Nursî (rh.a.)',
    unvan: 'Asrın İman Mücahidi • Üstad',
    donem: 'Anadolu & Türkiye İslam Tarihi (1878–1960)',
    gorselIndex: 2,
    ozet: 'Bütün ömrünü iman hakikatlerini ispat etmeye adayan, cephede at sırtında Kur’an tefsiri yazan ve zindanları medreseye çeviren ilim kahramanı.',
    hikaye:
      'Bitlis’in Nurs köyünde dünyaya gelen Said Nursî, genç yaşta gösterdiği olağanüstü ilmi dirayet ve hafıza gücüyle âlimler tarafından "Bediüzzaman (Zamanın Harikası)" unvanıyla anıldı. O, bütün hayatını tek bir gayeye vakfetti: İman esaslarını akıl, ilim ve Kur’an nuruyla ispat ederek ümmetin imanını kurtarmak.\n\n' +
      'Birinci Dünya Savaşı’nda talebelerinden oluşan gönüllü milis alayıyla Kafkas Cephesi’nde ön saflarda çarpıştı. En şiddetli top ateşleri altında dahi ilim ve tefekkürden kopmadı; "İşârâtü’l-İ’câz" adlı Kur’an tefsirini at sırtında, siperlerde kâtibine yazdırdı. Bitlis savunmasında yaralanıp esir düştüğünde bile izzet-i İslâmiyeden asla taviz vermedi; esir kampında işgalci kumandanın önünde ayağa kalkmayarak: "Ben bir Müslüman âlimiyim, imanı olan bir kimse imansız birinin önünde eğilmez" diyerek iman vakârını sergiledi.\n\n' +
      'Hayatının geri kalanında Barla, Kastamonu, Emirdağ ve Isparta’da sürgünler, mahkemeler ve zindanlarla imtihan edildi. Ağır baskılara rağmen kalemiyle Risale-i Nur Külliyatı’nı telif ederek milyonlarca insanın imanının kurtulmasına vesile oldu. Vefat ettiğinde dünyalık olarak yalnızca bir cübbe, bir sarık, bir seccade ve birkaç şahsî eşya bırakarak tam bir istiğna ve zühd örneği sergiledi.',
    kaynaklar: [
      { eser: 'Tarihçe-i Hayat', yazar: 'Bediüzzaman Said Nursî' },
      { eser: 'Mektubat & Lem’alar', yazar: 'Bediüzzaman Said Nursî' }
    ]
  },
  {
    id: 'kah_8',
    isim: 'Sütçü İmam & Nene Hatun (rh.a.)',
    unvan: 'Anadolu’nun İman ve İffet Kahramanları',
    donem: 'Anadolu & Türkiye İslam Tarihi (Millî Mücadele)',
    gorselIndex: 3,
    ozet: 'Ezan, Kur’an ve Müslüman iffetine uzanan ellere karşı "Önce dinim ve namusum" diyerek iman ateşini yakan Anadolu kahramanları.',
    hikaye:
      'Anadolu’nun dört bir yanı işgal altındayken, milletin direnişini ateşleyen kıvılcım doğrudan İslam izzeti ve mukaddesat sevgisiydi. Kahramanmaraş’ta Uzunoluk Camii önünde hamamdan çıkan Müslüman kadınların peçelerine uzanan işgal askerlerine karşı, hayatını süt satarak kazanan mütevazı âlim Sütçü İmam ilk kurşunu sıkarak İslam beldesinde iffete dokunulamayacağını ilan etti. Bu iman kıvılcımı, Ulu Camii’de Rıdvan Hoca’nın "Kalesinde düşman bayrağı dalgalanan bir memlekette cuma namazı kılınmaz!" hutbesiyle birleşerek şehri işgalden kurtardı.\n\n' +
      'Erzurum’da ise Aziziye Tabyası düşman eline geçtiğinde, henüz 20 yaşında bir anne olan Nene Hatun, beşikteki üç aylık evladını Allah’a emanet edip: "Yavrum anasız büyür ama vatansız ve ezansız büyüyemez" diyerek elinde baltayla tabyalara koştu. Onların bu sarsılmaz imanı, vatan sevgisinin imandan geldiğinin en canlı şahididir.',
    kaynaklar: [
      { eser: 'İstiklâl Harbi’nde Maraş ve Erzurum', yazar: 'Genelkurmay Askerî Tarih Arşivi' },
      { eser: 'İslam Ansiklopedisi', yazar: 'TDV', detay: 'Sütçü İmam & Aziziye Savunması' }
    ]
  },
  {
    id: 'kah_9',
    isim: 'Selâhaddîn-i Eyyûbî (rh.a.)',
    unvan: 'Kudüs Fâtihi • Hâdimü’l-Haremeyn',
    donem: 'İslam Tarihi (1137–1193)',
    gorselIndex: 0,
    ozet: '88 yıllık Haçlı esaretinin ardından Mescid-i Aksâ’yı tek damla masum kanı dökmeden İslam’a kavuşturan adalet, ilim ve cihad önderi.',
    hikaye:
      'Tikrit’te dindar ve ilme hürmetkâr bir ailede dünyaya gelen Selâhaddîn-i Eyyûbî, çocukluğundan itibaren Kur’an-ı Kerim, hadis, fıkıh ve tarih ilimleriyle yetişti. O, kılıcından önce gönülleri fetheden bir mümin, ümmetin dağınıklığını birleştirmeyi hayat gayesi edinen bir dava adamıydı. Kudüs’ün Haçlı işgali altında bulunması onun uykularını kaçırıyor; kendisine "Neden hiç gülmüyorsunuz?" diye soranlara: "Mescid-i Aksâ esaret altındayken ben nasıl gülebilirim?" cevabını veriyordu.\n\n' +
      'Önce Mısır ve Şam’daki tefrikaları ortadan kaldırıp İslam birliğini tesis etti; medreseler ve vakıflar kurarak nesilleri ilimle diriltti. 1187 yılında Hittîn Meydanı’nda Haçlı ordularını bozguna uğrattı ve aynı yıl Miraç Gecesi’nin yıldönümünde (27 Receb) Kudüs-i Şerîf’i yeniden İslam beldesi kıldı. Haçlılar 88 yıl önce şehre girdiklerinde on binlerce Müslümanı katletmişken, Sultan Selâhaddîn şehre girdiğinde Peygamber ahlâkıyla genel af ilan etti; fidyesini ödeyemeyen yoksul Hristiyanların fidyesini kendi hazinesinden ödedi.\n\n' +
      'Koca bir İslam coğrafyasına hükmettiği halde vefat ettiğinde şahsî mirası olarak geride yalnızca bir dinar ve kırk yedi dirhem gümüş çıktı; cenaze masrafları bile borç alınarak karşılandı. Bütün servetini Allah yolunda infak eden bu büyük İslam kumandanı, İslam’ın adalet ve merhamet medeniyetini tüm dünyaya ispat etmiştir.',
    kaynaklar: [
      { eser: 'en-Nevâdirü’s-Sultâniyye', yazar: 'Bahâeddin İbn Şeddâd' },
      { eser: 'el-Kâmil fi’t-Târîh', yazar: 'İbnü’l-Esîr' }
    ]
  },
  {
    id: 'kah_10',
    isim: 'Hz. Hâlid bin Velîd (r.a.)',
    unvan: 'Seyfullâh • Allah’ın Kınından Çekilmiş Kılıcı',
    donem: 'Asr-ı Saâdet (Sahâbe)',
    gorselIndex: 1,
    ozet: 'Girdiği hiçbir savaşı kaybetmeyen, kılıcını ve askeri dehasını İslam’ın hizmetine vakfeden ve şehadet özlemiyle yaşayan büyük kumandan.',
    hikaye:
      'Mekke’nin en seçkin süvarilerinden biri olan Hâlid bin Velîd, hakikati arayan samimi bir kalple Medine’ye gelerek Peygamber Efendimizin (s.a.v.) huzurunda şehadet getirdi. İslam’la şereflendikten kısa bir süre sonra Mûte Gazvesi’ne katıldı. Üç büyük kumandan peş peşe şehit düşüp İslam sancağı yere düşmek üzereyken sancağı devraldı; o gün elinde tam dokuz kılıç kırıldı ve üç bin kişilik İslam ordusunu yüz bin kişilik Bizans ordusunun kuşatmasından ustalıkla kurtardı. Efendimiz (s.a.v.) o gün ona "Seyfullâh (Allah’ın Kılıcı)" unvanını verdi.\n\n' +
      'Hz. Ebû Bekir ve Hz. Ömer dönemlerinde hem Irak hem de Şam cephelerinde İslam ordularına komuta etti. Yermük Meydanı’nda kendilerinden dört kat büyük Bizans ordusunu dağıtırken, bir yandan da İslam’ın savaş hukukunu titizlikle uyguladı: "Çocuklara, kadınlara, yaşlılara, ibadethanelerine çekilmiş din adamlarına ve ekili tarlalara asla dokunmayın" emrini ordusuna düstur kıldı.\n\n' +
      'Hz. Ömer (r.a.) tarafından başkomutanlık görevinden alınıp sıradan bir nefer olarak safa geçmesi istendiğinde zerrece nefsine kapılmadan: "Ben Ömer için değil, Ömer’in Rabbi olan Allah için savaşıyorum" diyerek sancağın altında çarpışmaya devam etti. Vücudunda kılıç ve mızrak darbesi almamış bir karış yer kalmadığı halde yatağında vefat ederken gözyaşları içinde Allah yolunda şehit olma arzusunu dile getirmesi, ümmete ihlâs ve teslimiyet dersi olarak miras kaldı.',
    kaynaklar: [
      { eser: 'el-Bidâye ve’n-Nihâye', yazar: 'İbn Kesîr' },
      { eser: 'Siyeru A’lâmi’n-Nübelâ', yazar: 'İmam Zehebî' }
    ]
  },
  {
    id: 'kah_11',
    isim: 'Hz. Mus’ab bin Umeyr (r.a.)',
    unvan: 'İslam’ın İlk Muallimi • Safîrü’l-İslâm',
    donem: 'Asr-ı Saâdet (Sahâbe)',
    gorselIndex: 2,
    ozet: 'Mekke’nin en zengin ve gösterişli hayatını iman uğruna terk eden, tek bir kılıç çekmeden Medine’yi Kur’an ile fetheden tebliğ kahramanı.',
    hikaye:
      'Mekke’nin en varlıklı ailesinin tek evladı olan Mus’ab bin Umeyr, en nadide elbiseleri giyer, geçtiği sokaklarda güzel kokusu kalırdı. Ancak Dârülerkam’da Peygamber Efendimizin (s.a.v.) sohbetini dinleyip kalbine iman nuru düştüğünde, bütün o dünyalık ihtişamı bir anda elinin tersiyle itti. Annesi onu imanından döndürmek için aç bıraktı, hapsetti ve bütün mal varlığından mahrum etti; fakat o: "Allah ve Resûlü bana dünyadan ve içindeki her şeyden daha sevgilidir" diyerek sabretti.\n\n' +
      'Birinci Akabe Biatı’ndan sonra Peygamber Efendimiz onu Medine’ye ilk İslam muallimi olarak gönderdi. Mus’ab (r.a.) orada öyle yumuşak bir dil, öyle derin bir hikmet ve güzel bir ahlâkla Kur’an okudu ki, Medine’nin ileri gelen kabile reisleri birer birer Müslüman oldu ve Medine Hicret’e hazır hale geldi.\n\n' +
      'Uhud Günü’nde İslam sancağını taşırken önce sağ kolu, ardından sol kolu kesildi; sancağı kesik kollarıyla göğsüne bastırarak şehit düştü. Şehit olduğunda üzerinde bedenini tamamen örtecek bir kefen dahi bulunamadı; başı örtülse ayakları açıkta kalıyor, ayakları örtülse başı açılıyordu. Efendimiz (s.a.v.) onun başucunda gözyaşı dökerek: "Mekke’de senden daha güzel giyinen kimse yoktu, bugün ise saçların dağılmış bir hırka içindesin; fakat Allah katında kıyamet günü şahit olacağım ki sen en yüce makamdadasın" buyurdu.',
    kaynaklar: [
      { eser: 'et-Tabakâtü’l-Kübrâ', yazar: 'İbn Sa’d' },
      { eser: 'Sahîh-i Buhârî', yazar: 'İmam Buhârî', detay: 'Menâkıbü’l-Ensâr ve Meğâzî' }
    ]
  },
  {
    id: 'kah_12',
    isim: 'Hz. Bilâl-i Habeşî (r.a.)',
    unvan: 'Müezzin-i Resûl • Tevhid Sabrının Sembolü',
    donem: 'Asr-ı Saâdet (Sahâbe)',
    gorselIndex: 3,
    ozet: 'Mekke’nin kızgın kumları altında göğsüne dev kayalar konulduğu halde "Ehad! Ehad! (Allah birdir)" haykırışıyla küfrü dize getiren sabır abidesi.',
    hikaye:
      'Köle olarak yaşadığı Mekke’de kalbini İslam’a açan ilk yedi kişiden biri olan Hz. Bilâl, efendisi Ümeyye bin Halef tarafından akıl almaz işkencelere maruz bırakıldı. Öğle sıcağında kızgın kumların üzerine sırtüstü yatırılıp göğsüne birkaç adamın zor kaldırabileceği kızgın kayalar konuldu. Müşrikler ondan Lât ve Uzzâ putlarının adını anmasını istedikçe, o kurumuş dudaklarıyla yalnızca "Ehad! Ehad! (Allah birdir, tektir)" diyerek tevhid sancağını ruhunda dalgalandırdı.\n\n' +
      'Hz. Ebû Bekir’in (r.a.) onu satın alıp hürriyetine kavuşturmasının ardından Medine’ye hicret etti ve Peygamber Efendimizin (s.a.v.) emriyle Kâbe’nin ve Mescid-i Nebevî’nin ilk ezanını okuyan şerefli müezzin oldu. Mekke’nin fethinde Kâbe’nin damına çıkıp tevhid ezanını okuduğunda, yıllar önce ona işkence eden müşrikler iman izzetinin karşısında başlarını öne eğdi.\n\n' +
      'Peygamber Efendimizin vefatından sonra ayrılık acısına dayanamayarak Şam’a gitti; ancak yıllar sonra Medine’yi ziyaret ettiğinde sahâbelerin ricasıyla okuduğu sabah ezanı bütün Medine’yi gözyaşlarına boğdu. Onun hayatı, iman karşısında hiçbir zulmün ve zincirin hüküm süremeyeceğinin ebedî belgesidir.',
    kaynaklar: [
      { eser: 'el-İsâbe fî Temyîzi’s-Sahâbe', yazar: 'İbn Hacer el-Askalânî' },
      { eser: 'Siyeru A’lâmi’n-Nübelâ', yazar: 'İmam Zehebî' }
    ]
  },
  {
    id: 'kah_13',
    isim: 'Hz. Nesîbe bint Kâ’b (Ümmü Umâre) (r.anhâ)',
    unvan: 'Uhud’un Zırhlı Mücahidesi',
    donem: 'Asr-ı Saâdet (Sahâbe)',
    gorselIndex: 0,
    ozet: 'Uhud Savaşı’nda Peygamber Efendimizin (s.a.v.) etrafında etten duvar ören ve on iki ağır yara alarak İslam tarihine adını yazdıran kahraman sahâbiye.',
    hikaye:
      'İkinci Akabe Biatı’nda Peygamber Efendimize (s.a.v.) bizzat biat eden iki hanım sahâbeden biri olan Hz. Nesîbe, Uhud Gazvesi’ne yaralı mücahitlere su taşımak ve yaralarını sarmak üzere katılmıştı. Ancak okçuların yerini terk etmesiyle savaşın seyri değişip müşrikler Peygamber Efendimizin etrafını sardığında, elindeki su kırbasını bırakıp yerden bir kılıç ve kalkan aldı.\n\n' +
      'Eşi ve iki oğluyla birlikte Efendimizin (s.a.v.) hemen önünde durarak ok ve kılıç darbelerine göğsünü siper etti. Oğlu yaralandığında bizzat yarasını sarıp: "Kalk yavrum, Resûlullah’ı korumaya devam et!" diyerek ona cesaret verdi. Omzuna aldığı derin kılıç darbesi dahil vücudunda tam on iki yara açıldı.\n\n' +
      'Peygamber Efendimiz (s.a.v.) o gün onun bu eşsiz fedakârlığını görünce: "Uhud Günü sağa da baksam sola da baksam Ümmü Umâre’yi beni savunurken görüyordum. Ey Ümmü Umâre, senin katlandığın şeye kim katlanabilir?" buyurmuş ve kendisi ile ailesinin cennette kendisine komşu olması için dua etmiştir.',
    kaynaklar: [
      { eser: 'et-Tabakâtü’l-Kübrâ', yazar: 'İbn Sa’d', detay: 'Hanım Sahâbeler Bölümü' },
      { eser: 'Üsdü’l-Gâbe', yazar: 'İbnü’l-Esîr' }
    ]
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
    kategori: 'İman & Âhiret',
    soz: 'Dünya bir mezraadır. Mahşer ise bir beyderdir, harmandır. Cennet, Cehennem ise birer mahzendir.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Mesnevî-i Nuriye — Katre', yazar: 'Bediüzzaman Said Nursî' }]
  },
  {
    id: 'vec_4',
    kategori: 'Dua & İbadet',
    soz: 'Dua ubûdiyetin ruhudur ve hâlis bir imanın neticesidir.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Mektubat — Yirmi Dördüncü Mektup', yazar: 'Bediüzzaman Said Nursî' }]
  },
  {
    id: 'vec_5',
    kategori: 'Dua & İbadet',
    soz: 'Dua eden adam bilir ki, birisi var ki onun sesini dinler, derdine derman yetiştirir, ona merhamet eder. Onun kudret eli herşeye yetişir.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Sözler — Yirmi Üçüncü Söz', yazar: 'Bediüzzaman Said Nursî', detay: 'İkinci Mebhas' }]
  },
  {
    id: 'vec_6',
    kategori: 'Dua & İbadet',
    soz: 'Dua bir sırr-ı azîm-i ubûdiyettir. Belki ubûdiyetin ruhu hükmündedir.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Sözler — Yirmi Üçüncü Söz', yazar: 'Bediüzzaman Said Nursî' }]
  },
  {
    id: 'vec_7',
    kategori: 'Dua & İbadet',
    soz: 'Dua ve tevekkül meyelân-ı hayra büyük bir kuvvet verdiği gibi, istiğfar ve tevbe dahi meyelân-ı şerri keser, tecavüzâtını kırar.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Sözler — Yirmi Üçüncü Söz', yazar: 'Bediüzzaman Said Nursî' }]
  },
  {
    id: 'vec_8',
    kategori: 'Dua & İbadet',
    soz: 'İnsan bu âleme ilim ve dua vasıtasıyla tekemmül etmek için gelmiştir.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Sözler — Yirmi Üçüncü Söz', yazar: 'Bediüzzaman Said Nursî', detay: 'İkinci Mebhas' }]
  },
  {
    id: 'vec_9',
    kategori: 'Dua & İbadet',
    soz: 'Namazın mânâsı, Cenâb-ı Hakkı tesbih ve tâzim ve şükürdür.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Sözler — Dokuzuncu Söz', yazar: 'Bediüzzaman Said Nursî', detay: 'Namazın Vakitleri' }]
  },
  {
    id: 'vec_10',
    kategori: 'Dua & İbadet',
    soz: 'Bir tek saat, beş vakit namaza abdestle kâfi gelir.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Sözler — Yirmi Birinci Söz', yazar: 'Bediüzzaman Said Nursî', detay: 'Birinci Makam' }]
  },
  {
    id: 'vec_11',
    kategori: 'Hikmet & Ahlâk',
    soz: 'Allah namına ver, Allah namına al, Allah namına başla, Allah namına işle, vesselâm.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Sözler — Birinci Söz', yazar: 'Bediüzzaman Said Nursî', detay: 'Bismillâh Bahsi' }]
  },
  {
    id: 'vec_12',
    kategori: 'İman & Âhiret',
    soz: 'Dost istersen Allah yeter. Evet, O dost ise her şey dosttur.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Mektubat — Yirmi Üçüncü Mektup', yazar: 'Bediüzzaman Said Nursî' }]
  },
  {
    id: 'vec_13',
    kategori: 'İman & Âhiret',
    soz: 'Dost dostuyla beraber Cennette bulunacaktır.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Mektubat — Yirmi Üçüncü Mektup', yazar: 'Bediüzzaman Said Nursî' }]
  },
  {
    id: 'vec_14',
    kategori: 'İman & Âhiret',
    soz: 'İman, mânevî bir cennetin çekirdeğini taşıyor. Küfür dahi, mânevî bir cehennemin tohumunu saklıyor.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Sözler — İkinci Söz', yazar: 'Bediüzzaman Said Nursî' }]
  },
  {
    id: 'vec_15',
    kategori: 'İman & Âhiret',
    soz: 'Cennet ucuz değil; Cehennem dahi lüzumsuz değil.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Mektubat — Yirminci Mektup', yazar: 'Bediüzzaman Said Nursî' }]
  },
  {
    id: 'vec_16',
    kategori: 'İman & Âhiret',
    soz: 'Kimin için Allah var, ona her şey var. Ve kimin için yoksa, her şey ona yoktur, hiçtir.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Şuâlar — İkinci Şuâ', yazar: 'Bediüzzaman Said Nursî' }]
  },
  {
    id: 'vec_17',
    kategori: 'İman & Âhiret',
    soz: 'İki cihanın ve iki hayatın medar-ı saadeti yalnız imandır.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Emirdağ Lâhikası', yazar: 'Bediüzzaman Said Nursî' }]
  },
  {
    id: 'vec_18',
    kategori: 'İman & Âhiret',
    soz: 'Onu tanıyan ve itaat eden, zindanda dahi olsa bahtiyardır. Onu unutan, saraylarda da olsa zindandadır, bedbahttır.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Mektubat — On Üçüncü Mektup', yazar: 'Bediüzzaman Said Nursî' }]
  },
  {
    id: 'vec_19',
    kategori: 'İman & Âhiret',
    soz: 'İman, insanı insan eder. Belki insanı sultan eder. Öyle ise insanın vazife-i asliyesi iman ve duadır.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Sözler — Yirmi Üçüncü Söz', yazar: 'Bediüzzaman Said Nursî', detay: 'Birinci Mebhas' }]
  },
  {
    id: 'vec_20',
    kategori: 'İman & Âhiret',
    soz: 'Selâmet ve emniyet yalnız İslâmiyette ve imandadır.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Sözler — Dördüncü Söz', yazar: 'Bediüzzaman Said Nursî' }]
  },
  {
    id: 'vec_21',
    kategori: 'İman & Âhiret',
    soz: 'İman hem nurdur, hem kuvvettir. Evet, hakikî imanı elde eden adam, kâinata meydan okuyabilir.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Sözler — Yirmi Üçüncü Söz', yazar: 'Bediüzzaman Said Nursî', detay: 'Birinci Mebhas' }]
  },
  {
    id: 'vec_22',
    kategori: 'Kur’ân & Sünnet',
    soz: 'Kur’ân kalblere kuvvet ve gıdadır, ruhlara şifâdır. Gıdanın tekrarı, kuvveti arttırır.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Sözler — On Dokuzuncu Söz', yazar: 'Bediüzzaman Said Nursî', detay: 'On Dördüncü Reşha' }]
  },
  {
    id: 'vec_23',
    kategori: 'Kur’ân & Sünnet',
    soz: 'Mariz bir asrın, hasta bir unsurun, alîl bir uzvun reçetesi, ittibâ-ı Kur’ân’dır.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Mektubat — Hakikat Çekirdekleri', yazar: 'Bediüzzaman Said Nursî' }]
  },
  {
    id: 'vec_24',
    kategori: 'Kur’ân & Sünnet',
    soz: 'Kur’ân; bütün âlemlerin Rabbi itibarıyla Allah’ın kelâmıdır, hem bütün mevcudatın İlâhı ünvanıyla Allah’ın fermanıdır.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Sözler — On İkinci Söz', yazar: 'Bediüzzaman Said Nursî' }]
  },
  {
    id: 'vec_25',
    kategori: 'Kur’ân & Sünnet',
    soz: 'Kur’ân’ı dinle ve hükmüne mutî ol ve ona yapış ve ahkâmıyla amel et.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Sözler — On İkinci Söz', yazar: 'Bediüzzaman Said Nursî', detay: 'Üçüncü Esas' }]
  },
  {
    id: 'vec_26',
    kategori: 'Kur’ân & Sünnet',
    soz: 'Sünnet-i Seniyye edeptir. Hiçbir meselesi yoktur ki, altında bir nur, bir edep bulunmasın.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Lem’alar — On Birinci Lem’a', yazar: 'Bediüzzaman Said Nursî', detay: 'Mirkatü’s-Sünne' }]
  },
  {
    id: 'vec_27',
    kategori: 'Kur’ân & Sünnet',
    soz: 'Sünnet-i Seniyye, saadet-i dâreynin temel taşıdır ve kemâlâtın madeni ve menbaıdır.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Lem’alar — On Birinci Lem’a', yazar: 'Bediüzzaman Said Nursî' }]
  },
  {
    id: 'vec_28',
    kategori: 'Hikmet & Ahlâk',
    soz: 'San’atlı bir eser, san’atkârı icab eder.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Sözler — Otuz Üçüncü Söz', yazar: 'Bediüzzaman Said Nursî', detay: 'Yirmi İkinci Pencere' }]
  },
  {
    id: 'vec_29',
    kategori: 'Hikmet & Ahlâk',
    soz: 'Kâinatı şenlendiren, bilmüşahede, rahmettir. Ve bu karanlıklı mevcudatı ışıklandıran, bilbedâhe, yine rahmettir.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Şuâlar — İkinci Şuâ', yazar: 'Bediüzzaman Said Nursî' }]
  },
  {
    id: 'vec_30',
    kategori: 'Dua & İbadet',
    soz: 'İbadet, şükürdür. Şükür, Mün’ime edilir; yani nimetleri veren Zâta şükretmek vaciptir.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Mektubat — Yirmi Sekizinci Mektup', yazar: 'Bediüzzaman Said Nursî', detay: 'Beşinci Risale olan Beşinci Mesele' }]
  },
  {
    id: 'vec_31',
    kategori: 'Dua & İbadet',
    soz: 'Şükür nimeti ziyadeleştirir, gaflet ise kaçırır.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Mektubat — Yirmi Sekizinci Mektup', yazar: 'Bediüzzaman Said Nursî', detay: 'Şükür Risalesi' }]
  },
  {
    id: 'vec_32',
    kategori: 'Kur’ân & Sünnet',
    soz: 'Anlaşılmaz bir kitap, muallimsiz olsa, mânâsız bir kâğıttan ibaret kalır.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Sözler — On Birinci Söz', yazar: 'Bediüzzaman Said Nursî' }]
  },
  {
    id: 'vec_33',
    kategori: 'Hikmet & Ahlâk',
    soz: 'Nasıl ateş odunu yer, bitirir; gıybet dahi a’mâl-i salihayı yer, bitirir.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Mektubat — Yirmi İkinci Mektup', yazar: 'Bediüzzaman Said Nursî', detay: 'Uhuvvet Risalesi Hatimesi' }]
  },
  {
    id: 'vec_34',
    kategori: 'Hikmet & Ahlâk',
    soz: 'Sen valideynine hürmet etmezsen, senin evlâdın dahi sana hizmet etmeyecektir.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Mektubat — Yirmi Birinci Mektup', yazar: 'Bediüzzaman Said Nursî', detay: 'İhtiyarlar ve Anne-Baba Hukuku' }]
  },
  {
    id: 'vec_35',
    kategori: 'Hikmet & Ahlâk',
    soz: 'İnsanın en birinci üstadı ve tesirli muallimi, onun validesidir.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Lem’alar — Yirmi Dördüncü Lem’a', yazar: 'Bediüzzaman Said Nursî' }]
  },
  {
    id: 'vec_36',
    kategori: 'Hikmet & Ahlâk',
    soz: 'Pederine isyan eden ve onu rencide eden, insan bozması bir canavardır.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Mektubat — Yirmi Birinci Mektup', yazar: 'Bediüzzaman Said Nursî' }]
  },
  {
    id: 'vec_37',
    kategori: 'İman & Âhiret',
    soz: 'İlimlerin esası, ilimlerin şâhı ve padişahı, imân ilmidir.',
    muellif: 'Bediüzzaman Said Nursî',
    kaynaklar: [{ eser: 'Asâ-yı Mûsâ — Üçüncü Mesele', yazar: 'Bediüzzaman Said Nursî' }]
  },
];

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
    else if (ay === 9) ozelGun = gun === 27 ? 'Kadir Gecesi' : `Ramazan-ı Şerîf • ${gun}. Gün`;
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

  const [bismillahGoster, setBismillahGoster] = useState(true);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  const [yaziBoyutu, setYaziBoyutu] = useState('normal');
  const olcek = YAZI_OLCEKLERI[yaziBoyutu];

  const [arapcaGoster, setArapcaGoster] = useState(true);
  const [anaSayfaGorselSerit, setAnaSayfaGorselSerit] = useState(true);
  const [titresimAktif, setTitresimAktif] = useState(true);
  const [varsayilanHedef, setVarsayilanHedef] = useState(33);
  const [vakitOncesiDk, setVakitOncesiDk] = useState(0);

  const [aktifSekme, setAktifSekme] = useState('bugun');
  const [favoriler, setFavoriler] = useState([]);
  const [aramaMetni, setAramaMetni] = useState('');
  const [vecizeArama, setVecizeArama] = useState('');
  const [vecizeKategori, setVecizeKategori] = useState('Tümü');
  const [kahramanArama, setKahramanArama] = useState('');
  const [kahramanFiltre, setKahramanFiltre] = useState('Tümü');
  const [duaBolumu, setDuaBolumu] = useState('peygamber');
  const [duaFiltre, setDuaFiltre] = useState('tumu');
  const [hacUmreFiltre, setHacUmreFiltre] = useState('tumu');
  const [seciliKahraman, setSeciliKahraman] = useState(null);
  const [kaynakModalVeri, setKaynakModalVeri] = useState(null);
  const [yerelGorseller, setYerelGorseller] = useState({ cennet: {}, tarihi: {}, hacUmre: {} });
  const [onbellekDurumu, setOnbellekDurumu] = useState('Hazır');

  const [vakitlerAcik, setVakitlerAcik] = useState(false);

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
  const [vakitDurumNotu, setVakitDurumNotu] = useState('Diyanet Vakitleri');
  const [vakitYukleniyor, setVakitYukleniyor] = useState(false);

  const [paylasKartVeri, setPaylasKartVeri] = useState(null);

  const [bildirimAyarlari, setBildirimAyarlari] = useState({
    zikir: { aktif: true, saat: 9, dakika: 0 },
    dua: { aktif: true, saat: 13, dakika: 0 },
    kahraman: { aktif: true, saat: 20, dakika: 0 },
  });

  const gunIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  const gununZikri = ZIKIRLER[gunIndex % ZIKIRLER.length];
  const gununDuasi = DUALAR[gunIndex % DUALAR.length];
  const gununVecizesi = VECIZELER[gunIndex % VECIZELER.length];
  const gununKahramani = ISLAM_KAHRAMANLARI[gunIndex % ISLAM_KAHRAMANLARI.length];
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

  const siradakiVakitBul = () => {
    const simdi = new Date();
    const simdiDk = simdi.getHours() * 60 + simdi.getMinutes();
    for (const v of gosterilenVakitler) {
      if (v.saat && v.saat.includes(':')) {
        const [s, d] = v.saat.split(':').map(Number);
        if (s * 60 + d > simdiDk) return v;
      }
    }
    return gosterilenVakitler[0];
  };
  const siradakiVakit = siradakiVakitBul();

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 750,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 750,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 450,
        useNativeDriver: true,
      }).start(() => setBismillahGoster(false));
    }, 2300);

    baslangicYuklemesi();
    gorselOnbelleginiGuncelle(false);
    bildirimIzniVeDinleyici();

    return () => clearTimeout(timer);
  }, []);

  const baslangicYuklemesi = async () => {
    let aktifSehirObj = SEHIRLER[0];
    try {
      const kayitliTema = await AsyncStorage.getItem('temaModu');
      if (kayitliTema) setTemaModu(kayitliTema);

      const kayitliYazi = await AsyncStorage.getItem('yaziBoyutu');
      if (kayitliYazi && YAZI_OLCEKLERI[kayitliYazi]) setYaziBoyutu(kayitliYazi);

      const kayitliArapca = await AsyncStorage.getItem('arapcaGoster');
      if (kayitliArapca !== null) setArapcaGoster(JSON.parse(kayitliArapca));

      const kayitliSerit = await AsyncStorage.getItem('anaSayfaGorselSerit');
      if (kayitliSerit !== null) setAnaSayfaGorselSerit(JSON.parse(kayitliSerit));

      const kayitliTitresim = await AsyncStorage.getItem('titresimAktif');
      if (kayitliTitresim !== null) setTitresimAktif(JSON.parse(kayitliTitresim));

      const kayitliHedef = await AsyncStorage.getItem('varsayilanHedef');
      if (kayitliHedef !== null) {
        setVarsayilanHedef(Number(kayitliHedef));
        setHedefSayi(Number(kayitliHedef));
      }

      const kayitliVakitHatirlatici = await AsyncStorage.getItem('vakitOncesiDk');
      if (kayitliVakitHatirlatici !== null) setVakitOncesiDk(Number(kayitliVakitHatirlatici));

      const kayitliFav = await AsyncStorage.getItem('favoriler');
      if (kayitliFav) setFavoriler(JSON.parse(kayitliFav));

      const kayitliBildirim = await AsyncStorage.getItem('bildirimAyarlari');
      if (kayitliBildirim) setBildirimAyarlari(JSON.parse(kayitliBildirim));

      const kayitliToplam = await AsyncStorage.getItem('toplamTesbih');
      if (kayitliToplam) setToplamTesbih(Number(kayitliToplam));

      const kayitliNotlar = await AsyncStorage.getItem('duaNotlari');
      if (kayitliNotlar) setDuaNotlari(JSON.parse(kayitliNotlar));

      const kayitliSehirStr = await AsyncStorage.getItem('seciliSehirObj');
      if (kayitliSehirStr) {
        aktifSehirObj = JSON.parse(kayitliSehirStr);
        setSeciliSehir(aktifSehirObj);
      }

      const kayitliVakitlerStr = await AsyncStorage.getItem(`diyanet_v2_${aktifSehirObj.apiCity}`);
      if (kayitliVakitlerStr) {
        const parsed = JSON.parse(kayitliVakitlerStr);
        setAylikVakitHaritasi(parsed);
        setVakitDurumNotu(`Diyanet 1 Aylık Önbellek`);
      }
    } catch (e) {}

    diyanetAylikVakitIndir(aktifSehirObj, false);
  };

  const diyanetAylikVakitIndir = async (sehirObj, uyariGoster = false) => {
    setVakitYukleniyor(true);
    try {
      const simdi = new Date();
      const yil = simdi.getFullYear();
      const ay = simdi.getMonth() + 1;
      const sonrakiAy = ay === 12 ? 1 : ay + 1;
      const sonrakiYil = ay === 12 ? yil + 1 : yil;

      const diyanetTune = '0,0,-2,5,4,3,5,0,0';
      const url1 = `https://api.aladhan.com/v1/calendar/${yil}/${ay}?latitude=${sehirObj.lat}&longitude=${sehirObj.lng}&method=13&tune=${diyanetTune}`;
      const url2 = `https://api.aladhan.com/v1/calendar/${sonrakiYil}/${sonrakiAy}?latitude=${sehirObj.lat}&longitude=${sehirObj.lng}&method=13&tune=${diyanetTune}`;

      const [resBuAy, resGelecekAy] = await Promise.all([fetch(url1), fetch(url2)]);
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
        await AsyncStorage.setItem(`diyanet_v2_${sehirObj.apiCity}`, JSON.stringify(yeniHarita));
        setVakitDurumNotu(`Diyanet Resmi • Güncel`);
        if (uyariGoster) {
          Alert.alert('Güncellendi', `${sehirObj.ad} için 1 aylık Diyanet namaz vakitleri güncellendi.`);
        }
      } else {
        throw new Error('Veri boş');
      }
    } catch (e) {
      const kayitliStr = await AsyncStorage.getItem(`diyanet_v2_${sehirObj.apiCity}`);
      if (kayitliStr) {
        const parsed = JSON.parse(kayitliStr);
        setAylikVakitHaritasi(parsed);
        setVakitDurumNotu(`Diyanet Çevrimdışı Önbellek`);
      } else {
        setVakitDurumNotu(`İnternet bekleniyor`);
      }
      if (uyariGoster) {
        Alert.alert('Çevrimdışı Mod', 'İnternet bağlantısı bulunamadı. Cihazdaki kayıtlı vakitler gösteriliyor.');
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

    const kayitliStr = await AsyncStorage.getItem(`diyanet_v2_${sehirObj.apiCity}`);
    if (kayitliStr) {
      setAylikVakitHaritasi(JSON.parse(kayitliStr));
    } else {
      setAylikVakitHaritasi({});
    }
    await diyanetAylikVakitIndir(sehirObj, false);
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

  const testBildirimiGonder = async () => {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '✦ Maneviyat',
          body: `Hayırlı vakitler! ${seciliSehir.ad} için sıradaki vakit: ${siradakiVakit.ad} (${siradakiVakit.saat})`,
        },
        trigger: { seconds: 2 },
      });
      Alert.alert('Test Bildirimi', '2 saniye içinde örnek hatırlatma bildirimi gelecek.');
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

  const yaziBoyutuSec = async (boyut) => {
    setYaziBoyutu(boyut);
    await AsyncStorage.setItem('yaziBoyutu', boyut);
  };

  const arapcaToggle = async (val) => {
    setArapcaGoster(val);
    await AsyncStorage.setItem('arapcaGoster', JSON.stringify(val));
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

  const vakitOncesiSec = async (dk) => {
    setVakitOncesiDk(dk);
    await AsyncStorage.setItem('vakitOncesiDk', String(dk));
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
      ? favoriler.filter(item => item !== id)
      : [...favoriler, id];
    setFavoriler(guncel);
    await AsyncStorage.setItem('favoriler', JSON.stringify(guncel));
  };

  const favorileriTemizle = () => {
    Alert.alert(
      'Favorileri Sıfırla',
      'Kaydettiğiniz tüm favori zikir, dua ve vecizeler silinecek. Onaylıyor musunuz?',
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
        `🪶 *Maneviyat*`;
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
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
    >
      <MaterialCommunityIcons name="feather" size={17} color={renkler.altin} />
    </TouchableOpacity>
  );

  // 1. BUGÜN SEKMESİ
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

      {/* Tek Satırlık Zarif Vakit Şeridi */}
      <View style={[styles.sadeVakitKapsayici, { backgroundColor: renkler.kart, borderColor: renkler.sinir }]}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setVakitlerAcik(!vakitlerAcik)}
          style={styles.sadeVakitOzetSatir}
        >
          <TouchableOpacity
            onPress={() => setSehirModalAcik(true)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
          >
            <Ionicons name="location-outline" size={15} color={renkler.altin} />
            <Text style={{ fontSize: 13, fontWeight: '700', color: renkler.metin }}>
              {seciliSehir.ad}
            </Text>
            <Text style={{ fontSize: 11, color: renkler.altin, fontWeight: '700' }}>▼</Text>
          </TouchableOpacity>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: renkler.anaRenk }}>
              {siradakiVakit.ad} {siradakiVakit.saat}
            </Text>
            <Ionicons
              name={vakitlerAcik ? 'chevron-up' : 'chevron-down'}
              size={16}
              color={renkler.ikincilMetin}
            />
          </View>
        </TouchableOpacity>

        {vakitlerAcik ? (
          <View style={{ marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderColor: renkler.sinir }}>
            <View style={styles.vakitGrid}>
              {gosterilenVakitler.map((v) => (
                <View key={v.ad} style={[styles.vakitKutu, { backgroundColor: renkler.rozetArkaPlan }]}>
                  <Text style={{ fontSize: 10, color: renkler.ikincilMetin, fontWeight: '600' }}>{v.ad}</Text>
                  <Text style={{ fontSize: 12, color: renkler.anaRenk, fontWeight: '800', marginTop: 2 }}>{v.saat}</Text>
                </View>
              ))}
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
              <Text style={{ fontSize: 11, color: renkler.ikincilMetin }}>
                Kıble: {kibleAci}° • {vakitDurumNotu}
              </Text>
              <TouchableOpacity onPress={() => diyanetAylikVakitIndir(seciliSehir, true)}>
                {vakitYukleniyor ? (
                  <ActivityIndicator size="small" color={renkler.altin} />
                ) : (
                  <Text style={{ fontSize: 11, fontWeight: '700', color: renkler.altin }}>Vakitleri Güncelle ↻</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        ) : null}
      </View>

      {/* 1. Günün Zikri Kartı */}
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
              <KaynakYapragiButonu kaynaklar={gununZikri.kaynaklar} baslik={gununZikri.baslik} />
            </View>
          </View>

          <Text style={[styles.sadeKartBaslik, { color: renkler.metin }]}>{gununZikri.baslik}</Text>
          <Text style={[styles.sadeOkunus, { color: renkler.anaRenk, fontSize: olcek.metin }]}>
            {gununZikri.okunus}
          </Text>
          <Text style={[styles.sadeAnlam, { color: renkler.ikincilMetin, fontSize: olcek.metin, lineHeight: olcek.satir }]}>
            {gununZikri.anlam}
          </Text>
        </View>
      </View>

      {/* 2. Günün Vecizesi Kartı */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => setAktifSekme('vecizeler')}
        style={[styles.sadeKart, { backgroundColor: renkler.kart, borderColor: renkler.sinir }]}
      >
        <View style={styles.sadeKartIcerik}>
          <View style={styles.etiketSatir}>
            <Text style={[styles.sadeEtiket, { color: renkler.altin }]}>
              GÜNÜN VECİZESİ • {gununVecizesi.kategori.toUpperCase()}
            </Text>
            <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
              <TouchableOpacity
                onPress={() => paylasKartiAc(gununVecizesi.kategori, gununVecizesi.muellif, '', gununVecizesi.soz, cennetGorseliAl(2))}
              >
                <Ionicons name="share-social-outline" size={18} color={renkler.ikincilMetin} />
              </TouchableOpacity>
              <KaynakYapragiButonu kaynaklar={gununVecizesi.kaynaklar} baslik={gununVecizesi.muellif} />
            </View>
          </View>

          <Text style={[styles.vecizeBugunMetin, { color: renkler.metin, fontSize: olcek.metin + 2, lineHeight: olcek.satir + 4 }]}>
            “{gununVecizesi.soz}”
          </Text>
          <Text style={{ fontSize: 12, fontWeight: '700', color: renkler.anaRenk, marginTop: 8 }}>
            — {gununVecizesi.muellif}
          </Text>
        </View>
      </TouchableOpacity>

      {/* 3. Günün Duası Kartı */}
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
            <KaynakYapragiButonu kaynaklar={gununDuasi.kaynaklar} baslik={gununDuasi.baslik} />
          </View>

          <Text style={[styles.sadeKartBaslik, { color: renkler.metin }]}>{gununDuasi.baslik}</Text>
          <Text
            style={[styles.sadeAnlam, { color: renkler.ikincilMetin, fontSize: olcek.metin, lineHeight: olcek.satir }]}
            numberOfLines={3}
          >
            "{gununDuasi.anlam}"
          </Text>
        </View>
      </TouchableOpacity>

      {/* 4. Günün Şahsiyeti Kartı */}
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
              GÜNÜN İSLAM KAHRAMANI • {gununKahramani.donem.toUpperCase()}
            </Text>
            <KaynakYapragiButonu kaynaklar={gununKahramani.kaynaklar} baslik={gununKahramani.isim} />
          </View>

          <Text style={[styles.sadeKartBaslik, { color: renkler.metin }]}>{gununKahramani.isim}</Text>
          <Text
            style={[styles.sadeAnlam, { color: renkler.ikincilMetin, fontSize: olcek.metin, lineHeight: olcek.satir }]}
            numberOfLines={3}
          >
            {gununKahramani.ozet}
          </Text>
        </View>
      </TouchableOpacity>
    </ScrollView>
  );

  // 2. ZİKİRLER SEKMESİ
  const renderZikirler = () => (
    <ScrollView contentContainerStyle={styles.icerikBosluk}>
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
              {arapcaGoster && zikir.arapca ? (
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
                Henüz kayıtlı bir dua emanetiniz yok.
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
                        {arapcaGoster && dua.arapca ? (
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
                        {arapcaGoster && dua.arapca ? (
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

  // 4. VECİZELER SEKMESİ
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
        <View style={styles.ustBar}>
          <View>
            <Text style={[styles.anaBaslik, { color: renkler.metin }]}>Vecizeler</Text>
            <Text style={{ fontSize: 12, color: renkler.ikincilMetin }}>
              Bediüzzaman Said Nursî • {VECIZELER.length} Hikmetli Söz
            </Text>
          </View>
        </View>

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
                style={[
                  styles.filtreButon,
                  {
                    backgroundColor: vecizeKategori === kat ? renkler.anaRenk : renkler.kart,
                    borderColor: renkler.sinir,
                  }
                ]}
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
            <View key={v.id} style={[styles.sadeKart, { backgroundColor: renkler.kart, borderColor: renkler.sinir }]}>
              <View style={styles.sadeKartIcerik}>
                <View style={styles.etiketSatir}>
                  <Text style={[styles.sadeEtiket, { color: renkler.altin }]}>
                    {v.kategori.toUpperCase()}
                  </Text>
                  <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
                    <TouchableOpacity onPress={() => favoriToggle(v.id)}>
                      <Ionicons name={fav ? 'heart' : 'heart-outline'} size={20} color={fav ? '#DC2626' : renkler.ikincilMetin} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => paylasKartiAc(v.kategori, v.muellif, '', v.soz, cennetGorseliAl(idx))}
                    >
                      <Ionicons name="share-social-outline" size={19} color={renkler.anaRenk} />
                    </TouchableOpacity>
                    <KaynakYapragiButonu kaynaklar={v.kaynaklar} baslik={v.muellif} />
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

  // 5. İSLAM KAHRAMANLARI SEKMESİ (SAHÂBE + OSMANLI + ANADOLU & TÜRKİYE + İSLAM TARİHİ)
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
              <View style={[styles.kartAltSatir, { marginTop: 22, paddingTop: 14, borderTopWidth: 1, borderColor: renkler.sinir }]}>
                <TouchableOpacity
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
                  onPress={() => paylasKartiAc(seciliKahraman.isim, seciliKahraman.unvan, seciliKahraman.donem, seciliKahraman.ozet, tarihiGorselAl(seciliKahraman.gorselIndex))}
                >
                  <Ionicons name="share-social-outline" size={19} color={renkler.anaRenk} />
                  <Text style={{ color: renkler.anaRenk, fontWeight: '700' }}>Hayatını Paylaş</Text>
                </TouchableOpacity>
                <KaynakYapragiButonu kaynaklar={seciliKahraman.kaynaklar} baslik={seciliKahraman.isim} />
              </View>
            </View>
          </View>
        </ScrollView>
      );
    }

    const kahramanKategorileri = ['Tümü', 'Sahâbe', 'Osmanlı', 'Anadolu & Türkiye', 'İslam Tarihi'];
    const filtreliKahramanlar = ISLAM_KAHRAMANLARI.filter((k) => {
      const aramaUyumu =
        k.isim.toLowerCase().includes(kahramanArama.toLowerCase()) ||
        k.unvan.toLowerCase().includes(kahramanArama.toLowerCase()) ||
        k.ozet.toLowerCase().includes(kahramanArama.toLowerCase());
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
        <View style={styles.ustBar}>
          <View>
            <Text style={[styles.anaBaslik, { color: renkler.metin }]}>İslam Kahramanları</Text>
            <Text style={{ fontSize: 12, color: renkler.ikincilMetin }}>
              İman, Cesaret ve Adalet Mücadelesi Veren Şahsiyetler
            </Text>
          </View>
        </View>

        <TextInput
          placeholder="İslam kahramanı veya dönem ara..."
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
                style={[
                  styles.filtreButon,
                  {
                    backgroundColor: kahramanFiltre === kat ? renkler.anaRenk : renkler.kart,
                    borderColor: renkler.sinir,
                  }
                ]}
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
              <Text style={{ fontSize: 12, fontWeight: '600', color: renkler.anaRenk, marginBottom: 6 }}>{k.unvan}</Text>
              <Text style={[styles.anlamMetin, { color: renkler.ikincilMetin, fontSize: olcek.metin, lineHeight: olcek.satir }]}>
                {k.ozet}
              </Text>
              <View style={styles.kartAltSatir}>
                <Text style={{ color: renkler.anaRenk, fontWeight: '700', fontSize: 13 }}>Hayatını ve Mücadelesini Oku →</Text>
                <KaynakYapragiButonu kaynaklar={k.kaynaklar} baslik={k.isim} />
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  };

  // 6. AYARLAR SEKMESİ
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
          <View style={{ flex: 1 }}>
            <Text style={[styles.bildirimAd, { color: renkler.metin }]}>1 Aylık Vakit Tablosu</Text>
            <Text style={{ fontSize: 12, color: renkler.ikincilMetin }}>
              {vakitDurumNotu} ({Object.keys(aylikVakitHaritasi).length} gün)
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => diyanetAylikVakitIndir(seciliSehir, true)}
            style={[styles.saatKutu, { backgroundColor: renkler.rozetArkaPlan }]}
          >
            <Text style={[styles.saatYazi, { color: renkler.anaRenk }]}>Vakitleri Güncelle</Text>
          </TouchableOpacity>
        </View>

        <View style={{ paddingTop: 10, borderTopWidth: 1, borderColor: renkler.sinir }}>
          <Text style={[styles.bildirimAd, { color: renkler.metin, marginBottom: 8 }]}>Vakit Öncesi Hatırlatma Payı</Text>
          <View style={[styles.bolumSeciciKutu, { backgroundColor: renkler.arkaPlan, borderColor: renkler.sinir, marginBottom: 0 }]}>
            {[
              { dk: 0, ad: 'Kapalı' },
              { dk: 15, ad: '15 Dk' },
              { dk: 30, ad: '30 Dk' },
              { dk: 45, ad: '45 Dk' },
            ].map((item) => (
              <TouchableOpacity
                key={item.dk}
                onPress={() => vakitOncesiSec(item.dk)}
                style={[
                  styles.bolumSeciciButon,
                  vakitOncesiDk === item.dk && { backgroundColor: renkler.anaRenk }
                ]}
              >
                <Text style={[styles.bolumSeciciYazi, { color: vakitOncesiDk === item.dk ? '#FFFFFF' : renkler.metin }]}>
                  {item.ad}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      <View style={[styles.kart, { backgroundColor: renkler.kart, borderColor: renkler.sinir, padding: 16 }]}>
        <View style={styles.ayarBaslikSatir}>
          <Ionicons name="color-palette-outline" size={20} color={renkler.altin} />
          <Text style={[styles.kartBaslik, { color: renkler.metin, marginBottom: 0 }]}>Görünüm ve Okuma</Text>
        </View>

        <Text style={{ fontSize: 12, color: renkler.ikincilMetin, marginTop: 4, marginBottom: 6 }}>Renk Teması</Text>
        <View style={[styles.bolumSeciciKutu, { backgroundColor: renkler.arkaPlan, borderColor: renkler.sinir }]}>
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

        <Text style={{ fontSize: 12, color: renkler.ikincilMetin, marginBottom: 6 }}>Metin Ölçeği</Text>
        <View style={[styles.bolumSeciciKutu, { backgroundColor: renkler.arkaPlan, borderColor: renkler.sinir }]}>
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

        <View style={[styles.bildirimSatir, { borderColor: renkler.sinir }]}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Text style={[styles.bildirimAd, { color: renkler.metin }]}>Arapça Hat Metinleri</Text>
            <Text style={{ fontSize: 12, color: renkler.ikincilMetin }}>Zikir ve dua kartlarında orijinal Arapça metni göster</Text>
          </View>
          <Switch
            value={arapcaGoster}
            onValueChange={arapcaToggle}
            trackColor={{ false: '#9CA3AF', true: renkler.anaRenk }}
            thumbColor="#FFFFFF"
          />
        </View>

        <View style={[styles.bildirimSatir, { borderColor: renkler.sinir }]}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Text style={[styles.bildirimAd, { color: renkler.metin }]}>Ana Sayfa Görsel Şeritleri</Text>
            <Text style={{ fontSize: 12, color: renkler.ikincilMetin }}>Bugün sekmesindeki ince manzara şeritlerini göster</Text>
          </View>
          <Switch
            value={anaSayfaGorselSerit}
            onValueChange={seritToggle}
            trackColor={{ false: '#9CA3AF', true: renkler.anaRenk }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>

      <View style={[styles.kart, { backgroundColor: renkler.kart, borderColor: renkler.sinir, padding: 16 }]}>
        <View style={styles.ayarBaslikSatir}>
          <MaterialCommunityIcons name="counter" size={20} color={renkler.altin} />
          <Text style={[styles.kartBaslik, { color: renkler.metin, marginBottom: 0 }]}>Zikirmatik Tercihleri</Text>
        </View>

        <Text style={{ fontSize: 12, color: renkler.ikincilMetin, marginTop: 4, marginBottom: 6 }}>Varsayılan Tesbih Hedefi</Text>
        <View style={[styles.bolumSeciciKutu, { backgroundColor: renkler.arkaPlan, borderColor: renkler.sinir }]}>
          {[
            { h: 33, ad: '33 Tesbih' },
            { h: 99, ad: '99 Tesbih' },
            { h: 0, ad: 'Serbest' },
          ].map((item) => (
            <TouchableOpacity
              key={item.h}
              onPress={() => varsayilanHedefSec(item.h)}
              style={[
                styles.bolumSeciciButon,
                varsayilanHedef === item.h && { backgroundColor: renkler.anaRenk }
              ]}
            >
              <Text style={[styles.bolumSeciciYazi, { color: varsayilanHedef === item.h ? '#FFFFFF' : renkler.metin }]}>
                {item.ad}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={[styles.bildirimSatir, { borderColor: renkler.sinir }]}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Text style={[styles.bildirimAd, { color: renkler.metin }]}>Titreşim Geri Bildirimi</Text>
            <Text style={{ fontSize: 12, color: renkler.ikincilMetin }}>Her dokunuşta ve hedef tamamlandığında titreşim ver</Text>
          </View>
          <Switch
            value={titresimAktif}
            onValueChange={titresimToggle}
            trackColor={{ false: '#9CA3AF', true: renkler.anaRenk }}
            thumbColor="#FFFFFF"
          />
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

        <TouchableOpacity
          onPress={testBildirimiGonder}
          style={[styles.saatKutu, { backgroundColor: renkler.rozetArkaPlan, alignItems: 'center', marginTop: 8, paddingVertical: 9 }]}
        >
          <Text style={[styles.saatYazi, { color: renkler.anaRenk }]}>Test Bildirimi Gönder</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.kart, { backgroundColor: renkler.kart, borderColor: renkler.sinir, padding: 16 }]}>
        <View style={styles.ayarBaslikSatir}>
          <Ionicons name="server-outline" size={20} color={renkler.altin} />
          <Text style={[styles.kartBaslik, { color: renkler.metin, marginBottom: 0 }]}>Veri ve Önbellek</Text>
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

      <View style={{ alignItems: 'center', marginTop: 6, marginBottom: 14 }}>
        <Text style={{ fontSize: 12, fontWeight: '700', color: renkler.altin, fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif' }}>
          ✦ Maneviyat • Sürüm 3.3 ✦
        </Text>
      </View>
    </ScrollView>
  );

  const filtrelenmisSehirler = SEHIRLER.filter((s) =>
    s.ad.toLowerCase().includes(sehirArama.toLowerCase())
  );

  return (
    <SafeAreaView style={[styles.ekran, { backgroundColor: renkler.arkaPlan }]}>
      <StatusBar barStyle={bismillahGoster ? 'light-content' : (aktifTemaAdi === 'light' ? 'dark-content' : 'light-content')} />

      {/* Ana Uygulama Ekranı (Açılışta Silüet Olarak Arka Planda Görünür) */}
      <View style={{ flex: 1 }}>
        {aktifSekme === 'bugun' && renderBugun()}
        {aktifSekme === 'zikirler' && renderZikirler()}
        {aktifSekme === 'dualar' && renderDualar()}
        {aktifSekme === 'vecizeler' && renderVecizeler()}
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

            <TextInput
              placeholder="İl veya kutsal belde adı yazın..."
              placeholderTextColor={renkler.ikincilMetin}
              value={sehirArama}
              onChangeText={setSehirArama}
              style={[styles.aramaKutusu, { backgroundColor: renkler.arkaPlan, color: renkler.metin, borderColor: renkler.sinir, marginTop: 10 }]}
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
                  {paylasKartVeri.okunus ? (
                    <Text style={{ color: '#D1FAE5', fontSize: 13, fontStyle: 'italic', marginBottom: 8 }}>
                      {paylasKartVeri.okunus}
                    </Text>
                  ) : null}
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

      {/* Alt Menü (6 Sekme) */}
      <View style={[styles.altMenu, { backgroundColor: renkler.altMenu, borderColor: renkler.sinir }]}>
        {[
          { id: 'bugun', ad: 'Bugün', ikon: 'sunny-outline' },
          { id: 'zikirler', ad: 'Zikirler', ikon: 'sparkles-outline' },
          { id: 'dualar', ad: 'Dualar', ikon: 'book-outline' },
          { id: 'vecizeler', ad: 'Vecizeler', ikon: 'chatbox-ellipses-outline' },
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
                size={20}
                color={secili ? renkler.altin : renkler.ikincilMetin}
              />
              <Text style={[styles.sekmeYazi, { color: secili ? renkler.altin : renkler.ikincilMetin }]} numberOfLines={1}>
                {sekme.ad}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* AÇILIŞ KATMANI: ARKA PLANDA UYGULAMA SİLÜETİ + ALTTA SADECE ARAPÇA BİSMİLLAH */}
      {bismillahGoster ? (
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setBismillahGoster(false)}
          style={styles.bismillahSiluetKatman}
        >
          <Animated.View
            style={[
              styles.bismillahAltKutu,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <MaterialCommunityIcons name="feather" size={24} color="#E0B43C" style={{ marginBottom: 10 }} />
            <Text style={styles.bismillahSadeceArapca}>بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ</Text>
          </Animated.View>
        </TouchableOpacity>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  ekran: { flex: 1, paddingTop: Platform.OS === 'android' ? 28 : 0 },
  icerikBosluk: { padding: 16, paddingBottom: 32 },
  // Açılış Silüet + Sadece Arapça Bismillah Katmanı
  bismillahSiluetKatman: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10, 26, 19, 0.84)',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingBottom: 68,
    zIndex: 99,
  },
  bismillahAltKutu: {
    width: '100%',
    paddingVertical: 26,
    paddingHorizontal: 20,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#C59B27',
    backgroundColor: 'rgba(19, 51, 38, 0.94)',
    alignItems: 'center',
  },
  bismillahSadeceArapca: {
    fontSize: 32,
    color: '#FFFFFF',
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 50,
  },
  sadeIcerikBosluk: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  sadeUstBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  sadeTarihMetni: { fontSize: 12, fontWeight: '500', marginTop: 2, letterSpacing: 0.3 },
  sadeZikirButon: { width: 42, height: 42, borderRadius: 21, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  sadeVakitKapsayici: { borderRadius: 14, borderWidth: 1, paddingVertical: 11, paddingHorizontal: 14, marginBottom: 18 },
  sadeVakitOzetSatir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sadeKart: { borderRadius: 18, borderWidth: 1, overflow: 'hidden', marginBottom: 16 },
  inceGorselSerit: { width: '100%', height: 75 },
  sadeKartIcerik: { padding: 18 },
  sadeEtiket: { fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  sadeKartBaslik: { fontSize: 18, fontWeight: '700', marginTop: 6, marginBottom: 8 },
  sadeOkunus: { fontStyle: 'italic', marginBottom: 8, lineHeight: 21 },
  sadeAnlam: { lineHeight: 22 },
  vecizeBugunMetin: {
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    fontStyle: 'italic',
    marginTop: 8,
  },
  vecizeListeMetin: {
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginTop: 6,
  },
  ustBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  sanatliMarkaSatir: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sanatliSus: { fontSize: 14, fontWeight: '700' },
  sanatliMarkaBaslik: {
    fontSize: 28,
    fontWeight: '700',
    fontStyle: 'italic',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    letterSpacing: 1.2,
  },
  anaBaslik: { fontSize: 22, fontWeight: '800' },
  vakitGrid: { flexDirection: 'row', justifyContent: 'space-between', gap: 4 },
  vakitKutu: { flex: 1, alignItems: 'center', paddingVertical: 6, borderRadius: 8 },
  kart: { borderRadius: 16, borderWidth: 1, marginBottom: 16, overflow: 'hidden' },
  kartKapak: { width: '100%', height: 155 },
  kartKapakKucuk: { width: '100%', height: 115 },
  kartIcerik: { padding: 16 },
  etiketSatir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  etiket: { fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  kartBaslik: { fontSize: 17, fontWeight: '700', marginBottom: 8 },
  arapcaMetin: { fontSize: 21, textAlign: 'right', lineHeight: 34, marginVertical: 8, fontWeight: '600' },
  okunusMetin: { fontSize: 14, fontStyle: 'italic', marginBottom: 6, lineHeight: 20 },
  anlamMetin: { fontSize: 14, lineHeight: 21 },
  hikayeMetin: { fontSize: 15, lineHeight: 25 },
  faziletKutu: { padding: 10, borderRadius: 10, marginTop: 10 },
  faziletMetin: { fontSize: 13, lineHeight: 19 },
  kartAltSatir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  kaynakButon: { padding: 4, alignItems: 'center', justifyContent: 'center' },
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
  filtreButon: { paddingVertical: 7, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1 },
  geriButonu: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  altMenu: { flexDirection: 'row', borderTopWidth: 1, paddingVertical: 8, paddingHorizontal: 2 },
  sekmeButon: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  sekmeYazi: { fontSize: 9, fontWeight: '700', marginTop: 3 },
  modalArkaPlan: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  modalKutu: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, borderTopWidth: 2 },
  modalBaslikSatir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  kaynakSatir: { paddingVertical: 10, borderTopWidth: 1 },
  kaynakEser: { fontSize: 15, fontWeight: '700', marginBottom: 2 }
});
