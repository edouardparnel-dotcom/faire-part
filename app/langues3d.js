// Traduction des scènes 3D : ce qui est gravé sur les objets (canevas) et l'interface. Chargé seulement si l'invité lit une autre langue que le français.
// Ordre des colonnes : en es pt ht it de nl tr ar zh vi sw yo
import { traduire, RTL } from './langues.js?v=14';
const COL = ['en', 'es', 'pt', 'ht', 'it', 'de', 'nl', 'tr', 'ar', 'zh', 'vi', 'sw', 'yo'];
const D = {
  'Mariage': ['Wedding', 'Boda', 'Casamento', 'Maryaj', 'Matrimonio', 'Hochzeit', 'Bruiloft', 'Düğün', 'حفل زفاف', '婚礼', 'Lễ cưới', 'Harusi', 'Ìgbéyàwó'],
  'Mariage de': ['The wedding of', 'La boda de', 'O casamento de', 'Maryaj', 'Il matrimonio di', 'Die Hochzeit von', 'De bruiloft van', 'Düğün', 'حفل زفاف', '婚礼', 'Lễ cưới', 'Harusi ya', 'Ìgbéyàwó'],
  'Le programme': ['The day', 'El programa', 'O programa', 'Pwogram nan', 'Il programma', 'Das Programm', 'Het programma', 'Program', 'البرنامج', '当日流程', 'Chương trình', 'Ratiba', 'Ètò ọjọ́ náà'],
  'Le lieu': ['The venue', 'El lugar', 'O local', 'Kote a', 'Il luogo', 'Der Ort', 'De locatie', 'Mekân', 'المكان', '地点', 'Địa điểm', 'Mahali', 'Ibi ayẹyẹ'],
  'Le Grand Jour': ['The big day', 'El gran día', 'O grande dia', 'Gwo jou a', 'Il grande giorno', 'Der große Tag', 'De grote dag', 'Büyük gün', 'اليوم الكبير', '大喜之日', 'Ngày trọng đại', 'Siku kuu', 'Ọjọ́ ńlá'],
  'La tenue': ['Dress code', 'La vestimenta', 'O traje', 'Rad yo', 'L’abito', 'Kleidung', 'Kleding', 'Kıyafet', 'اللباس', '着装', 'Trang phục', 'Mavazi', 'Aṣọ'],
  'Messieurs': ['Gentlemen', 'Caballeros', 'Senhores', 'Mesye', 'Signori', 'Herren', 'Heren', 'Beyler', 'الرجال', '男士', 'Quý ông', 'Wanaume', 'Ọkùnrin'],
  'Mesdames': ['Ladies', 'Damas', 'Senhoras', 'Medam', 'Signore', 'Damen', 'Dames', 'Hanımlar', 'السيدات', '女士', 'Quý bà', 'Wanawake', 'Obìnrin'],
  'Il reste': ['Only', 'Faltan', 'Faltam', 'Rete', 'Mancano', 'Noch', 'Nog', 'Kalan', 'بقي', '还有', 'Còn', 'Zimebaki', 'Ó ku'],
  'Jours': ['days', 'días', 'dias', 'jou', 'giorni', 'Tage', 'dagen', 'gün', 'يوم', '天', 'ngày', 'siku', 'ọjọ́'],
  'Heures': ['hours', 'horas', 'horas', 'èdtan', 'ore', 'Std.', 'uur', 'saat', 'ساعة', '小时', 'giờ', 'saa', 'wákàtí'],
  'Min': ['min', 'min', 'min', 'min', 'min', 'Min.', 'min', 'dk', 'دقيقة', '分', 'phút', 'dak', 'ìṣẹ́jú'],
  'Minutes': ['minutes', 'minutos', 'minutos', 'minit', 'minuti', 'Minuten', 'minuten', 'dakika', 'دقيقة', '分钟', 'phút', 'dakika', 'ìṣẹ́jú'],
  'avant le grand jour': ['until the big day', 'para el gran día', 'para o grande dia', 'anvan gwo jou a', 'al grande giorno', 'bis zum großen Tag', 'tot de grote dag', 'büyük güne', 'على اليوم الكبير', '迎来大喜之日', 'đến ngày trọng đại', 'kabla ya siku kuu', 'sí ọjọ́ ńlá'],
  'avant le': ['until', 'para el', 'para', 'anvan', 'al', 'bis zum', 'tot', 'tarihe', 'حتى', '距离', 'đến ngày', 'hadi', 'títí di'],
  'Votre réponse': ['Your reply', 'Su respuesta', 'A sua resposta', 'Repons ou', 'La vostra risposta', 'Ihre Antwort', 'Uw antwoord', 'Yanıtınız', 'ردّكم', '您的回复', 'Hồi âm', 'Jibu lako', 'Ìdáhùn yín'],
  'Merci de répondre': ['Kindly reply', 'Responda, por favor', 'Responda, por favor', 'Tanpri reponn', 'Vi preghiamo di rispondere', 'Bitte antworten Sie', 'Graag uw antwoord', 'Lütfen yanıtlayın', 'نرجو الردّ', '敬请回复', 'Xin vui lòng trả lời', 'Tafadhali jibu', 'Ẹ jọ̀wọ́ ẹ dáhùn'],
  'Touchez la flèche': ['Tap the arrow', 'Toque la flecha', 'Toque na seta', 'Touche flèch la', 'Toccate la freccia', 'Tippen Sie auf den Pfeil', 'Tik op de pijl', 'Oka dokunun', 'المسوا السهم', '点击箭头', 'Chạm vào mũi tên', 'Gusa mshale', 'Tẹ ọfà náà'],
  'Touchez « Suivant »': ['Tap “Next”', 'Toque «Siguiente»', 'Toque em «Seguinte»', 'Touche « Swivan »', 'Toccate «Avanti»', 'Tippen Sie auf „Weiter“', 'Tik op ‘Volgende’', '“İleri”ye dokunun', 'المسوا «التالي»', '点击“下一步”', 'Chạm “Tiếp”', 'Gusa “Endelea”', 'Tẹ “Tẹ̀síwájú”'],
  'Suivant': ['Next', 'Siguiente', 'Seguinte', 'Swivan', 'Avanti', 'Weiter', 'Volgende', 'İleri', 'التالي', '下一步', 'Tiếp', 'Endelea', 'Tẹ̀síwájú'],
  'Précédent': ['Back', 'Anterior', 'Anterior', 'Anvan', 'Indietro', 'Zurück', 'Vorige', 'Geri', 'السابق', '上一步', 'Quay lại', 'Rudi', 'Padà'],
  'Passer': ['Skip', 'Saltar', 'Saltar', 'Sote', 'Salta', 'Überspringen', 'Overslaan', 'Geç', 'تخطٍّ', '跳过', 'Bỏ qua', 'Ruka', 'Fò ó'],
  'Rejouer': ['Play again', 'Volver a jugar', 'Jogar de novo', 'Rejwe', 'Rigioca', 'Noch einmal', 'Opnieuw', 'Yeniden', 'إعادة', '重玩', 'Chơi lại', 'Cheza tena', 'Tún ṣe'],
  'Découvrir l’invitation': ['See the invitation', 'Ver la invitación', 'Ver o convite', 'Gade envitasyon an', 'Scoprite l’invito', 'Einladung ansehen', 'Bekijk de uitnodiging', 'Davetiyeyi gör', 'اكتشفوا الدعوة', '查看请柬', 'Xem thiệp mời', 'Tazama mwaliko', 'Wo ìwé ìpè'],
  'Ouvrir directement l’invitation': ['Open the invitation now', 'Abrir la invitación', 'Abrir o convite', 'Louvri envitasyon an', 'Aprite subito l’invito', 'Einladung direkt öffnen', 'Open de uitnodiging', 'Davetiyeyi aç', 'افتحوا الدعوة', '直接打开请柬', 'Mở thiệp mời', 'Fungua mwaliko', 'Ṣí ìwé ìpè'],
  'Revoir': ['See again', 'Volver a ver', 'Ver de novo', 'Gade ankò', 'Rivedi', 'Noch einmal ansehen', 'Bekijk opnieuw', 'Tekrar gör', 'شاهدوا مجددًا', '再看一次', 'Xem lại', 'Tazama tena', 'Tún wò ó'],
  'Je serai présent·e': ['I will be there', 'Asistiré', 'Estarei presente', 'M ap la', 'Ci sarò', 'Ich komme gern', 'Ik ben erbij', 'Geleceğim', 'سأحضر', '我会出席', 'Tôi sẽ đến', 'Nitakuwepo', 'Màá wà níbẹ̀'],
  'Je ne pourrai pas venir': ['I cannot come', 'No podré asistir', 'Não poderei ir', 'M pap ka vini', 'Non potrò venire', 'Ich kann leider nicht', 'Ik kan niet komen', 'Gelemeyeceğim', 'لن أتمكن من الحضور', '我无法出席', 'Tôi không thể đến', 'Sitaweza kuja', 'Mi ò ní lè wá'],
  'Préciser ma réponse': ['Add details', 'Completar mi respuesta', 'Completar a resposta', 'Bay plis detay', 'Precisa la risposta', 'Antwort ergänzen', 'Antwoord aanvullen', 'Yanıtımı ayrıntılandır', 'تفاصيل ردّي', '补充回复', 'Bổ sung hồi âm', 'Ongeza maelezo', 'Fi àlàyé kún un'],
  'Répondre à l’invitation': ['Reply to the invitation', 'Responder a la invitación', 'Responder ao convite', 'Reponn envitasyon an', 'Rispondi all’invito', 'Auf die Einladung antworten', 'Beantwoord de uitnodiging', 'Davetiyeyi yanıtla', 'الردّ على الدعوة', '回复请柬', 'Trả lời thiệp mời', 'Jibu mwaliko', 'Dáhùn ìpè náà'],
  'Ajouter à mon agenda': ['Add to my calendar', 'Añadir a mi calendario', 'Adicionar ao calendário', 'Mete l nan ajanda m', 'Aggiungi al calendario', 'In den Kalender', 'Zet in mijn agenda', 'Takvimime ekle', 'أضف إلى تقويمي', '添加到日历', 'Thêm vào lịch', 'Weka kwenye kalenda', 'Fi sí kàlẹ́ńdà mi'],
  'Voir le plan': ['See the map', 'Ver el mapa', 'Ver o mapa', 'Gade kat la', 'Vedi la mappa', 'Karte ansehen', 'Bekijk de kaart', 'Haritayı gör', 'عرض الخريطة', '查看地图', 'Xem bản đồ', 'Tazama ramani', 'Wo máàpù'],
  'Un instant…': ['One moment…', 'Un momento…', 'Um momento…', 'Yon ti moman…', 'Un attimo…', 'Einen Moment…', 'Een moment…', 'Bir dakika…', 'لحظة…', '请稍候…', 'Xin chờ…', 'Subiri kidogo…', 'Ẹ dúró díẹ̀…'],
  'Bonjour': ['Hello', 'Hola', 'Olá', 'Bonjou', 'Ciao', 'Hallo', 'Hallo', 'Merhaba', 'مرحبًا', '您好', 'Xin chào', 'Habari', 'Ẹ káàbọ̀'],
  'Votre présence est notée': ['We have noted that you are coming', 'Su asistencia está confirmada', 'A sua presença está confirmada', 'Nou note w ap vini', 'La vostra presenza è confermata', 'Ihre Zusage ist notiert', 'Uw komst is genoteerd', 'Katılımınız kaydedildi', 'تم تسجيل حضوركم', '已登记您将出席', 'Đã ghi nhận bạn sẽ đến', 'Tumepokea kuwa utakuja', 'A ti gbọ́ pé ẹ ń bọ̀'],
  'votre réponse est notée. Vous nous manquerez': ['your reply is noted. We will miss you', 'su respuesta está registrada. Le echaremos de menos', 'a sua resposta está registada. Vamos sentir a sua falta', 'nou note repons ou. W ap manke nou', 'la vostra risposta è registrata. Ci mancherete', 'Ihre Antwort ist notiert. Sie werden uns fehlen', 'uw antwoord is genoteerd. We zullen u missen', 'yanıtınız kaydedildi. Sizi özleyeceğiz', 'تم تسجيل ردّكم. سنفتقدكم', '已登记您的回复，我们会想念您', 'đã ghi nhận hồi âm. Chúng tôi sẽ nhớ bạn', 'jibu lako limepokelewa. Tutakukosa', 'a ti gba ìdáhùn yín. Àárò yín yóò sọ wá'],
  'Merci': ['Thank you', 'Gracias', 'Obrigado', 'Mèsi', 'Grazie', 'Danke', 'Dank u', 'Teşekkürler', 'شكرًا', '谢谢', 'Cảm ơn', 'Asante', 'Ẹ ṣé'],
  'Merci d’être dans notre vie': ['Thank you for being in our lives', 'Gracias por estar en nuestra vida', 'Obrigado por fazerem parte da nossa vida', 'Mèsi paske w nan lavi nou', 'Grazie di essere nella nostra vita', 'Danke, dass ihr in unserem Leben seid', 'Dank dat jullie in ons leven zijn', 'Hayatımızda olduğunuz için teşekkürler', 'شكرًا لوجودكم في حياتنا', '感谢有您在我们的生命中', 'Cảm ơn vì đã ở trong cuộc đời chúng tôi', 'Asante kwa kuwa katika maisha yetu', 'Ẹ ṣé tí ẹ wà nínú ayé wa'],
  'Votre photo souvenir, dans le cadre du mariage': ['Your souvenir photo, framed for the wedding', 'Su foto de recuerdo, con el marco de la boda', 'A sua foto de recordação, com a moldura do casamento', 'Foto souvni ou, nan ankadreman maryaj la', 'La vostra foto ricordo, con la cornice del matrimonio', 'Ihr Erinnerungsfoto im Hochzeitsrahmen', 'Uw souvenirfoto in het kader van de bruiloft', 'Düğün çerçevesinde hatıra fotoğrafınız', 'صورتكم التذكارية بإطار الزفاف', '婚礼相框纪念照', 'Ảnh kỷ niệm trong khung cưới', 'Picha yako ya kumbukumbu, kwenye fremu ya harusi', 'Fọ́tò ìrántí yín'],
  'Prendre une photo': ['Take a photo', 'Hacer una foto', 'Tirar uma foto', 'Pran yon foto', 'Scatta una foto', 'Foto aufnehmen', 'Foto maken', 'Fotoğraf çek', 'التقاط صورة', '拍照', 'Chụp ảnh', 'Piga picha', 'Ya fọ́tò'],
  'Galerie': ['Gallery', 'Galería', 'Galeria', 'Galri', 'Galleria', 'Galerie', 'Galerij', 'Galeri', 'المعرض', '相册', 'Thư viện', 'Matunzio', 'Àwọn fọ́tò'],
  'Non merci': ['No thank you', 'No, gracias', 'Não, obrigado', 'Non mèsi', 'No, grazie', 'Nein danke', 'Nee, dank u', 'Hayır, teşekkürler', 'لا، شكرًا', '不用了', 'Không, cảm ơn', 'Hapana, asante', 'Rárá, ẹ ṣé'],
  'Annuler': ['Cancel', 'Cancelar', 'Cancelar', 'Anile', 'Annulla', 'Abbrechen', 'Annuleren', 'İptal', 'إلغاء', '取消', 'Hủy', 'Ghairi', 'Fagi lé e'],
  'Déclencher': ['Take', 'Disparar', 'Disparar', 'Pran l', 'Scatta', 'Auslösen', 'Nemen', 'Çek', 'التقاط', '拍摄', 'Chụp', 'Piga', 'Yà á'],
  'Votre prénom': ['Your first name', 'Su nombre', 'O seu nome', 'Non ou', 'Il vostro nome', 'Ihr Vorname', 'Uw voornaam', 'Adınız', 'اسمكم', '您的名字', 'Tên của bạn', 'Jina lako', 'Orúkọ yín'],
  'Votre photo et votre prénom sont envoyés aux mariés.': ['Your photo and first name are sent to the couple.', 'Su foto y su nombre se envían a los novios.', 'A sua foto e o seu nome são enviados aos noivos.', 'Foto ou ak non ou ale jwenn mesye dam yo.', 'La vostra foto e il vostro nome sono inviati agli sposi.', 'Ihr Foto und Ihr Vorname werden dem Brautpaar geschickt.', 'Uw foto en voornaam worden naar het bruidspaar gestuurd.', 'Fotoğrafınız ve adınız çifte gönderilir.', 'تُرسل صورتكم واسمكم إلى العروسين.', '您的照片和名字将发送给新人。', 'Ảnh và tên của bạn được gửi đến cô dâu chú rể.', 'Picha na jina lako vinatumwa kwa maharusi.', 'A ó fi fọ́tò àti orúkọ yín ránṣẹ́ sí tọkọtaya.'],
  'Cérémonie': ['Ceremony', 'Ceremonia', 'Cerimónia', 'Seremoni', 'Cerimonia', 'Trauung', 'Ceremonie', 'Nikâh', 'مراسم الزفاف', '仪式', 'Nghi lễ', 'Sherehe ya ndoa', 'Ayẹyẹ ìgbéyàwó'],
  'Vin d’honneur': ['Drinks reception', 'Cóctel de bienvenida', 'Cocktail de boas-vindas', 'Resepsyon', 'Aperitivo', 'Sektempfang', 'Borrel', 'Kokteyl', 'حفل استقبال', '迎宾酒会', 'Tiệc rượu nhẹ', 'Vinywaji vya makaribisho', 'Ìkíni káàbọ̀'],
  'Cocktail': ['Cocktails', 'Cóctel', 'Cocktail', 'Koktèl', 'Cocktail', 'Cocktail', 'Cocktail', 'Kokteyl', 'كوكتيل', '鸡尾酒会', 'Tiệc cocktail', 'Kokteli', 'Kọ́kítéèlì'],
  'Dîner': ['Dinner', 'Cena', 'Jantar', 'Dine', 'Cena', 'Abendessen', 'Diner', 'Akşam yemeği', 'العشاء', '晚宴', 'Tiệc tối', 'Chakula cha jioni', 'Oúnjẹ alẹ́'],
  'Première danse': ['First dance', 'Primer baile', 'Primeira dança', 'Premye dans', 'Primo ballo', 'Eröffnungstanz', 'Openingsdans', 'İlk dans', 'الرقصة الأولى', '第一支舞', 'Điệu nhảy đầu tiên', 'Dansi ya kwanza', 'Ijó àkọ́kọ́'],
  'Soirée dansante': ['Dancing', 'Baile', 'Baile', 'Fèt ak dans', 'Festa danzante', 'Tanz', 'Dansfeest', 'Dans', 'سهرة راقصة', '舞会', 'Khiêu vũ', 'Muziki na dansi', 'Ijó'],
  'Gâteau des mariés': ['Wedding cake', 'Tarta nupcial', 'Bolo de casamento', 'Gato maryaj la', 'Torta nuziale', 'Hochzeitstorte', 'Bruidstaart', 'Düğün pastası', 'كعكة الزفاف', '婚礼蛋糕', 'Bánh cưới', 'Keki ya harusi', 'Àkàrà ìgbéyàwó'],
};
D['Merci de nous répondre'] = D['Merci de répondre'];
D['Gardez de la place pour le gâteau'] = ['Save room for the cake', 'Dejen sitio para la tarta', 'Guardem espaço para o bolo', 'Kite plas pou gato a', 'Lasciate spazio per la torta', 'Lasst noch Platz für die Torte', 'Bewaar een plekje voor de taart', 'Pastaya yer bırakın', 'اتركوا مكانًا للكعكة', '记得给蛋糕留点肚子', 'Nhớ chừa bụng cho bánh cưới', 'Acheni nafasi ya keki', 'Ẹ fi ààyè sílẹ̀ fún àkàrà'];
D['La première danse vous attend'] = ['The first dance awaits you', 'El primer baile les espera', 'A primeira dança espera por vocês', 'Premye dans lan ap tann ou', 'Il primo ballo vi aspetta', 'Der erste Tanz wartet auf euch', 'De eerste dans wacht op jullie', 'İlk dans sizi bekliyor', 'الرقصة الأولى بانتظاركم', '第一支舞等着您', 'Điệu nhảy đầu tiên đang chờ bạn', 'Dansi ya kwanza inakusubiri', 'Ijó àkọ́kọ́ ń dúró dè yín'];
D['On a hâte de vous serrer dans nos bras'] = ['We can’t wait to hug you', 'Estamos deseando abrazarles', 'Mal podemos esperar para vos abraçar', 'Nou prese pran w nan bra nou', 'Non vediamo l’ora di abbracciarvi', 'Wir freuen uns darauf, euch zu umarmen', 'We kunnen niet wachten om jullie te omhelzen', 'Size sarılmak için sabırsızlanıyoruz', 'نتشوّق إلى معانقتكم', '好想快点拥抱您', 'Chúng tôi nóng lòng được ôm bạn', 'Tunatamani kukukumbatia', 'Ara ń yá wa láti gbá yín mọ́ra'];
D['Partager'] = ['Share', 'Compartir', 'Partilhar', 'Pataje', 'Condividi', 'Teilen', 'Delen', 'Paylaş', 'مشاركة', '分享', 'Chia sẻ', 'Shiriki', 'Pín in'];
D['Fermer'] = ['Close', 'Cerrar', 'Fechar', 'Fèmen', 'Chiudi', 'Schließen', 'Sluiten', 'Kapat', 'إغلاق', '关闭', 'Đóng', 'Funga', 'Tì í'];
D['Autre photo'] = ['Another photo', 'Otra foto', 'Outra foto', 'Yon lòt foto', 'Un’altra foto', 'Anderes Foto', 'Andere foto', 'Başka fotoğraf', 'صورة أخرى', '换一张', 'Ảnh khác', 'Picha nyingine', 'Fọ́tò mìíràn'];
// L'histoire des trois trouvailles (anglais, espagnol, portugais) ; dans les autres langues, une simple coche : le geste raconte
const RECITS = {
  'On jette l’ancre': ['We drop anchor', 'Echamos el ancla', 'Lançamos a âncora'], 'L’étoile montre le chemin': ['The star shows the way', 'La estrella muestra el camino', 'A estrela mostra o caminho'], 'La perle ouvre le coquillage': ['The pearl opens the shell', 'La perla abre la concha', 'A pérola abre a concha'],
  'Un vœu part sur l’eau': ['A wish sets sail', 'Un deseo parte sobre el agua', 'Um desejo parte sobre a água'], 'Le lotus s’ouvre': ['The lotus opens', 'El loto se abre', 'O lótus abre-se'], 'La lanterne emporte le vœu': ['The lantern carries the wish', 'El farol se lleva el deseo', 'A lanterna leva o desejo'],
  'Une rose pour la rencontre': ['A rose for the first meeting', 'Una rosa para el encuentro', 'Uma rosa para o encontro'], 'Une bague pour la demande': ['A ring for the proposal', 'Un anillo para la pedida', 'Um anel para o pedido'], 'La clé ouvre le coffret': ['The key opens the box', 'La llave abre el cofre', 'A chave abre o cofre'],
  'On allume la torche': ['We light the torch', 'Encendemos la antorcha', 'Acendemos a tocha'], 'On lève la coupe': ['We raise the cup', 'Alzamos la copa', 'Erguemos a taça'], 'Le sceau scelle la promesse': ['The seal binds the promise', 'El sello guarda la promesa', 'O selo guarda a promessa'],
  'On éclaire l’entrée': ['We light the entrance', 'Iluminamos la entrada', 'Iluminamos a entrada'], 'Une orange de bienvenue': ['An orange to welcome you', 'Una naranja de bienvenida', 'Uma laranja de boas-vindas'], 'La fleur d’oranger parfume l’eau': ['Orange blossom scents the water', 'El azahar perfuma el agua', 'A flor de laranjeira perfuma a água'],
  'Le tambour appelle la famille': ['The drum calls the family', 'El tambor llama a la familia', 'O tambor chama a família'], 'Une fleur pour grand-mère': ['A flower for grandmother', 'Una flor para la abuela', 'Uma flor para a avó'], 'La lampe éclaire sa porte': ['The lamp lights her door', 'La lámpara ilumina su puerta', 'A lâmpada ilumina a sua porta'],
  'Un chapeau pour le soleil': ['A hat for the sun', 'Un sombrero para el sol', 'Um chapéu para o sol'], 'De l’eau pour la lavande': ['Water for the lavender', 'Agua para la lavanda', 'Água para a lavanda'], 'Un bouquet pour les mariés': ['A bouquet for the couple', 'Un ramo para los novios', 'Um ramo para os noivos'],
  'Un message arrive par la mer': ['A message comes by sea', 'Un mensaje llega por mar', 'Uma mensagem chega pelo mar'], 'Un coco pour l’accueil': ['A coconut to welcome you', 'Un coco de bienvenida', 'Um coco de boas-vindas'], 'Le lambi appelle le voilier': ['The conch calls the sailboat', 'La caracola llama al velero', 'O búzio chama o veleiro'],
  'Une lumière dans la neige': ['A light in the snow', 'Una luz en la nieve', 'Uma luz na neve'], 'Une pomme de pin pour le feu': ['A pine cone for the fire', 'Una piña para el fuego', 'Uma pinha para o fogo'], 'La cloche fait tomber la neige': ['The bell shakes off the snow', 'La campana hace caer la nieve', 'O sino faz cair a neve'],
  'Le ticket du premier rendez-vous': ['The ticket from the first date', 'El billete de la primera cita', 'O bilhete do primeiro encontro'], 'Deux cafés en terrasse': ['Two coffees on the terrace', 'Dos cafés en la terraza', 'Dois cafés na esplanada'], 'Un cadenas pour toujours': ['A padlock for ever', 'Un candado para siempre', 'Um cadeado para sempre'],
  'La cola pour la demande': ['Kola nuts for the proposal', 'La cola para la pedida', 'A cola para o pedido'], 'La kora appelle les familles': ['The kora calls the families', 'La kora llama a las familias', 'A corá chama as famílias'], 'L’eau de bienvenue': ['The water of welcome', 'El agua de bienvenida', 'A água de boas-vindas'],
  "Une lettre nouée pour vous": ["A knotted letter for you", "Una carta anudada para ti", "Uma carta com laço para ti"], "Trois coupes, une promesse": ["Three cups, one promise", "Tres copas, una promesa", "Três taças, uma promessa"], "Le bambou frappe, tout s’ouvre": ["The bamboo knocks, all opens", "El bambú golpea, todo se abre", "O bambu bate, tudo se abre"],
  "Vos souliers sur la pierre": ["Your shoes on the stone", "Tus zapatos sobre la piedra", "Os seus sapatos na pedra"], "Des pétales pour la sortie": ["Petals for the way out", "Pétalos para la salida", "Pétalas para a saída"], "C’est l’heure, tout s’ouvre": ["It is time, the doors open", "Es la hora, todo se abre", "Está na hora, tudo se abre"],
  "Un masque pour le bal": ["A mask for the ball", "Una máscara para el baile", "Uma máscara para o baile"], "Le violon joue pour vous": ["The violin plays for you", "El violín toca para ustedes", "O violino toca para vocês"], "Trois coups, le rideau s’ouvre": ["Three knocks, the curtain opens", "Tres golpes, se abre el telón", "Três pancadas, abre-se a cortina"],
  "Les gâteaux de la maison": ["The family’s own pastries", "Los dulces de la casa", "Os doces da casa"], "L’eau de rose pour vous": ["Rose water for you", "Agua de rosas para ti", "Água de rosas para ti"], "Le bijou de la mariée": ["The bride’s jewel", "La joya de la novia", "A joia da noiva"],
  "Le vélo du premier jour": ["The bicycle from day one", "La bici del primer día", "A bicicleta do primeiro dia"], "Le thé au lotus": ["Lotus tea for you", "Té de loto para ti", "Chá de lótus para ti"], "Un coup de gong, entrez": ["One gong, come on in", "Un golpe de gong, pasen", "Um toque de gongo, entrem"],
  "Les invités arrivent": ["The guests are arriving", "Llegan los invitados", "Os convidados estão a chegar"], "Le parfum de la maison": ["The scent of the house", "El perfume de la casa", "O perfume da casa"], "Un bissap, et c’est ouvert": ["A glass of bissap, and it opens", "Un bissap y se abre", "Um bissap e abre-se"],
  "Le groom vous salue": ["The bellhop salutes you", "El botones os saluda", "O paquete saúda-vos"], "Un nuage de parfum": ["A cloud of perfume", "Una nube de perfume", "Uma nuvem de perfume"], "Appelez l’ascenseur": ["Call the lift", "Llama al ascensor", "Chama o elevador"],
  "Le thé des parents": ["Tea for the parents", "El té de los padres", "O chá dos pais"], "Une union toute douce": ["A sweet union", "Una unión muy dulce", "Uma união bem doce"], "Les pétards, et c’est ouvert": ["Firecrackers, and it opens", "Petardos, y se abre", "Foguetes, e abre-se"],
  'Le café du matin': ['Morning coffee', 'El café de la mañana', 'O café da manhã'], 'La radio joue votre chanson': ['The radio plays your song', 'La radio toca vuestra canción', 'O rádio toca a vossa canção'], 'La manivelle ouvre les volets': ['The crank opens the shutters', 'La manivela abre los postigos', 'A manivela abre as persianas'],
  'Les œillets du matin': ['Marigolds picked at dawn', 'Las flores de la mañana', 'As flores da manhã'], 'Les bracelets de la mariée': ['The bride’s bangles', 'Las pulseras de la novia', 'As pulseiras da noiva'], 'Le cordon ouvre le rideau': ['The cord opens the curtain', 'El cordón abre la cortina', 'O cordão abre a cortina'],
  'Un appel : c’est ce soir': ['A call: it’s tonight', 'Una llamada: es esta noche', 'Uma chamada: é esta noite'], 'Le champagne coule': ['The champagne flows', 'Corre el champán', 'O champanhe corre'], 'La trompette ouvre le bal': ['The trumpet opens the ball', 'La trompeta abre el baile', 'A trompete abre o baile'],
  'Une bougie dans la nuit': ['A candle in the night', 'Una vela en la noche', 'Uma vela na noite'], 'Un peu d’eau pour la fleur': ['A little water for the flower', 'Un poco de agua para la flor', 'Um pouco de água para a flor'], 'L’orchidée fleurit': ['The orchid blooms', 'La orquídea florece', 'A orquídea floresce'],
};
for (const [k, v] of Object.entries(RECITS)) D[k] = COL.map((_, i) => v[i] || '✓');
const AVANT = { en: 'by {}', es: 'antes del {}', pt: 'até {}', ht: 'anvan {}', it: 'entro il {}', de: 'bis zum {}', nl: 'vóór {}', tr: '{} tarihine kadar', ar: 'قبل {}', zh: '请于 {} 前', vi: 'trước {}', sw: 'kabla ya {}', yo: 'kí ó tó di {}' };

// propres : les traductions écrites par les mariés dans leur espace ([{ f: 'texte français', t: 'traduction' }])
export function traducteur3D(lg, propres = []) {
  const c = COL.indexOf(lg); if (c < 0) return x => x;
  const table = new Map(), net = x => x.replace(/'/g, '’').replace(/\s+/g, ' ').trim();
  for (const [k, v] of Object.entries(D)) { table.set(net(k), v[c]); table.set(net(k).toLocaleUpperCase('fr'), v[c].toLocaleUpperCase(lg)); table.set(net(k).toLocaleLowerCase('fr'), table.get(net(k).toLocaleLowerCase('fr')) || v[c]); }
  for (const p of propres) if (p?.f && p?.t) { table.set(net(p.f), p.t); table.set(net(p.f).toLocaleUpperCase('fr'), p.t.toLocaleUpperCase(lg)); }
  const mot = k => table.get(k);
  return texte => {
    if (typeof texte !== 'string' || !/[a-zàâéèêëîïôûùç]/i.test(texte)) return texte;
    const t = net(texte); let m; if (table.has(t)) return table.get(t);
    if ((m = /^avant le ([\d · .\/]+)$/i.exec(t))) return `${mot('avant le')} ${m[1]}`;   // compte à rebours : « … jours avant le 15 · 04 »
    if ((m = /^avant le (.+)$/i.exec(t))) { const a = AVANT[lg].replace('{}', m[1]); return t === t.toUpperCase() ? a.toLocaleUpperCase(lg) : a; }
    if ((m = /^(.+) Y SERA$/.exec(t))) return m[1] + ' ♥';
    if (/^Envoi aux mariés/.test(t)) return mot('Un instant…');
    if (/^Envoyée à .+ ✓/.test(t)) return '✓ ' + mot('Votre présence est notée');
    if ((m = /^Encore (\d+) · /.exec(t))) return `${m[1]} · ${mot('Touchez la flèche')}`;
    if (/^Revoir /.test(t)) return mot('Revoir');
    if ((m = /^Bonjour (.+)$/.exec(t))) return `${mot('Bonjour')} ${m[1]}`;
    if ((m = /^Merci( .+?)? ! Votre présence est notée$/.exec(t))) return `${mot('Merci')}${m[1] || ''} ! ${mot('Votre présence est notée')}`;
    if ((m = /^Merci( .+?)?, votre réponse est notée\. Vous nous manquerez$/.exec(t))) return `${mot('Merci')}${m[1] || ''}, ${mot('votre réponse est notée. Vous nous manquerez')}`;
    if ((m = /^📸 (.+)$/u.exec(t)) && mot(m[1])) return '📸 ' + mot(m[1]);
    const g = traduire(lg, texte); return g !== texte ? g : texte;
  };
}
// Installe la traduction : gravure sur les objets, puis tous les textes de la page, y compris ceux qui arrivent plus tard
export function installer3D(lg, propres = []) {
  const t = traducteur3D(lg, propres), pr = CanvasRenderingContext2D.prototype, sansEspace = RTL.includes(lg);
  for (const n of ['fillText', 'strokeText', 'measureText']) { const f = pr[n]; pr[n] = function (x, ...r) { const y = t(x), e = this.letterSpacing, colle = sansEspace && /[\u0600-\u06ff]/.test(y); if (colle) this.letterSpacing = '0px'; const v = f.call(this, y, ...r); if (colle) this.letterSpacing = e; return v; }; }
  document.documentElement.lang = lg; { const c = document.getElementById('consigne'); if (c) c.dir = 'auto'; }
  const noeud = n => { const a = n.nodeValue, s = a.trim(); if (!s) return; const b = t(s); if (b !== s) n.nodeValue = a.replace(s, b); };
  const visiter = r => { if (r.nodeType === 3) return noeud(r); if (r.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(r.tagName)) return; const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); const L = []; while (w.nextNode()) if (!/^(SCRIPT|STYLE)$/.test(w.currentNode.parentNode.tagName)) L.push(w.currentNode); L.forEach(noeud); for (const e of [r, ...r.querySelectorAll('[placeholder]')]) if (e.placeholder) { const b = t(e.placeholder); if (b !== e.placeholder) e.placeholder = b; } };
  const charge = document.querySelector('#chargement p'); if (charge) charge.textContent = t('Un instant…');
  visiter(document.body);
  new MutationObserver(l => { for (const m of l) { if (m.type === 'characterData') noeud(m.target); else m.addedNodes.forEach(visiter); } }).observe(document.body, { childList: true, characterData: true, subtree: true });
  return t;
}
