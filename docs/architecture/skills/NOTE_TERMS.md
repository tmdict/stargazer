# Note Terms

The words the [skill notes](../SKILLS.md#commentary-snippets) use in the languages that are not site languages. A new note, or a new translation of one, takes its terms from here, so the same thing has the same name on every page.

Names of heroes, skills, states and stats are always the game's own, read from the skill text of that language (`src/pack/text/skill/<lang>/`). When the game's text for a skill uses a word of its own, a note on that skill uses it too: Galahad's hold is 禁錮 in Traditional Chinese, although the state is 定身 elsewhere, and Gunnar's range is gittata in Italian.

A skill name stands in quotation marks: 「…」 in Traditional Chinese, «…» in Russian and Spanish, « … » in French, „…“ in German, „…” in Polish, "…" in Portuguese, Turkish and Thai. In Italian, Indonesian and Vietnamese it stands without any. In a language that changes the ends of words, the skill name keeps its dictionary form («Первый удар» Сильвины).

A translation has to say what the English says by itself:

- Where a language has no plural, a text about any one of several tiles says so (任一格 in Traditional Chinese).
- The back of the formation is written out where the short word would mean behind that hero (в задних рядах построения in Russian).
- A pronoun that could mean two heroes gives way to the name (l'objectif de Ravian in French).
- Inalcanzable, the game's Spanish for a unit that can't be targeted, also means out of reach, so a note that depends on it adds (no se puede elegir como objetivo).
- The game's Vietnamese for frontmost and rearmost reads as in the nearest upper row and in the farthest back row, so the notes use words of their own.

`npm run notes` compares each translation with its English and prints where a number, a hero or skill name, or the bold opening words differ.

## Traditional Chinese and Russian

| English                        | Traditional Chinese (`zh-tw`)  | Russian (`ru`)                        |
| ------------------------------ | ------------------------------ | ------------------------------------- |
| tile                           | 格子; 格 when counting         | клетка                                |
| hex ID, tile number            | 格子編號                       | номер клетки                          |
| lower / higher ID              | 編號較小 / 較大                | меньший / больший номер               |
| row                            | 行                             | ряд                                   |
| column                         | 列                             | колонка                               |
| ring                           | 圈 (第1圈)                     | кольцо (Кольцо 1)                     |
| symmetrical tile               | 對稱格                         | симметричная клетка                   |
| 180° rotation                  | 旋轉180°                       | поворот на 180°                       |
| board (a drawing)              | 棋盤                           | схема                                 |
| Map I                          | 地圖I                          | карта I                               |
| ally team / enemy team         | 我方 / 敵方                    | ваша команда / команда врага          |
| attacking / defending          | 進攻方 / 防守方                | атакующая / обороняющаяся команда     |
| ally, teammate                 | 友軍, 隊友                     | союзник                               |
| enemy                          | 敵人                           | враг                                  |
| opponent                       | 對手                           | противник                             |
| frontmost / rearmost           | 最前方 / 最後方                | самый передний / самый задний         |
| frontline                      | 前排                           | передняя линия                        |
| unit                           | 角色                           | боевая единица                        |
| when a battle starts           | 戰鬥開始時                     | в начале битвы                        |
| first action                   | 首次行動                       | первое действие                       |
| before any unit acts           | 在任何角色行動之前             | до действий любых боевых единиц       |
| temp buff                      | 非永久增益                     | временное усиление                    |
| temporary stat buff            | 非永久屬性增益                 | временное усиление характеристик      |
| summon (a unit)                | 召喚物                         | призванное существо                   |
| DEF                            | 護甲與魔抗                     | защита                                |
| attack range                   | 普通攻擊距離                   | дальность обычной атаки               |
| Lv. 3 of a skill               | 3級                            | ур. 3                                 |
| teleport / blink, flash        | 傳送 / 閃現                    | телепортация / мгновенное перемещение |
| can't be targeted              | 無法被選中                     | нельзя выбрать целью                  |
| artifact (main and Honor Duel) | 神器 (main), 靈器 (Honor Duel) | артефакт                              |
| Dimensional (faction)          | 虛空                           | из других измерений                   |
| Merlin                         | 梅林                           | магистр                               |

## French, Spanish, Portuguese and Italian

| English                        | French (`fr`)                               | Spanish (`es`)                      | Portuguese (`pt`)                   | Italian (`it`)                         |
| ------------------------------ | ------------------------------------------- | ----------------------------------- | ----------------------------------- | -------------------------------------- |
| tile                           | case                                        | casilla                             | espaço                              | casella                                |
| hex ID, tile number            | numéro de case                              | número de casilla                   | número do espaço                    | numero di casella                      |
| lower / higher ID              | plus petit / plus grand                     | menor / mayor                       | menor / maior                       | più basso / più alto                   |
| row                            | rangée                                      | fila                                | fileira                             | fila                                   |
| column                         | colonne                                     | columna                             | coluna                              | colonna                                |
| ring                           | anneau (Anneau 1)                           | anillo (Anillo 1)                   | anel (Anel 1)                       | anello (Anello 1)                      |
| symmetrical tile               | case symétrique                             | casilla simétrica                   | espaço simétrico                    | casella simmetrica                     |
| 180° rotation                  | rotation de 180°                            | rotación de 180°                    | rotação de 180°                     | rotazione di 180°                      |
| board (a drawing)              | schéma                                      | diagrama                            | tabuleiro                           | schema                                 |
| Map I                          | Carte I                                     | Mapa I                              | Mapa I                              | Mappa I                                |
| ally team / enemy team         | équipe alliée / équipe ennemie              | equipo aliado / equipo enemigo      | equipe aliada / equipe inimiga      | squadra alleata / squadra nemica       |
| attacking / defending          | équipe en attaque / équipe en défense       | equipo atacante / equipo defensor   | equipe atacante / equipe defensora  | squadra in attacco / squadra in difesa |
| ally, teammate                 | allié, coéquipier                           | aliado, compañero de equipo         | aliado, companheiro de equipe       | alleato, compagno di squadra           |
| enemy                          | ennemi                                      | enemigo                             | inimigo                             | nemico                                 |
| opponent                       | adversaire                                  | oponente                            | adversário                          | avversario                             |
| frontmost / rearmost           | le plus en avant / le plus en arrière       | ubicado más adelante / más atrás    | mais à frente / mais ao fundo       | più avanzato / più arretrato           |
| frontline                      | ligne avant                                 | línea delantera                     | linha de frente                     | prima linea                            |
| unit                           | unité                                       | unidad                              | unidade                             | unità                                  |
| when a battle starts           | au début du combat                          | cuando comienza la batalla          | quando uma batalha começa           | a inizio battaglia                     |
| first action                   | première action                             | primera acción                      | primeira ação                       | prima azione                           |
| before any unit acts           | avant que la moindre unité n'agisse         | antes de que actúe cualquier unidad | antes que qualquer unidade aja      | prima che qualsiasi unità agisca       |
| temp buff                      | buff temporaire                             | ventaja temporal                    | incremento temporário               | potenziamento temporaneo               |
| temporary stat buff            | buff temporaire de statistiques             | ventaja temporal de estadísticas    | incremento temporário de atributo   | potenziamento temporaneo ai valori     |
| summon (a unit)                | invocation                                  | invocación                          | invocação                           | evocazione                             |
| DEF                            | DÉF                                         | DEF                                 | DEF                                 | DIF                                    |
| attack range                   | portée d'attaque                            | alcance                             | alcance                             | raggio d'attacco                       |
| Lv. 3 of a skill               | niveau 3                                    | nivel 3                             | Nv. 3, nível 3                      | livello 3                              |
| teleport / blink, flash        | téléportation / se précipiter               | teletransporte                      | teletransporte / surgir ao lado     | teletrasporto / scatto                 |
| can't be targeted              | ne peut pas être ciblé, impossible à cibler | inalcanzable                        | não pode ser alvo, não selecionável | non può essere preso di mira           |
| artifact (main and Honor Duel) | artefact                                    | artefacto                           | artefato                            | manufatto                              |
| Dimensional (faction)          | dimensionnel                                | Dimensionales                       | Dimensionais                        | Dimensionali                           |
| Merlin                         | l'alchimage                                 | la eminencia de la magia            | Merlin                              | Merlin                                 |

## German, Polish and Turkish

| English                        | German (`de`)                           | Polish (`pl`)                                | Turkish (`tr`)                             |
| ------------------------------ | --------------------------------------- | -------------------------------------------- | ------------------------------------------ |
| tile                           | Feld                                    | pole                                         | altıgen                                    |
| hex ID, tile number            | Feldnummer                              | numer pola                                   | altıgen numarası                           |
| lower / higher ID              | niedrigere / höhere                     | niższy / wyższy                              | daha küçük / daha büyük                    |
| row                            | Reihe                                   | rząd                                         | sıra                                       |
| column                         | Spalte                                  | kolumna                                      | sütun                                      |
| ring                           | Ring (Ring 1)                           | pierścień (Pierścień 1)                      | halka (1. halka)                           |
| symmetrical tile               | symmetrisches Feld                      | symetryczne pole                             | simetrik altıgen                           |
| 180° rotation                  | 180°-Drehung                            | obrót o 180°                                 | 180° döndürme                              |
| board (a drawing)              | Abbildung                               | schemat                                      | şema                                       |
| Map I                          | Karte I                                 | Mapa I                                       | Harita I                                   |
| ally team / enemy team         | verbündetes Team / gegnerisches Team    | sojusznicza drużyna / drużyna wroga          | müttefik takım / düşman takım              |
| attacking / defending          | angreifendes Team / verteidigendes Team | drużyna atakująca / drużyna broniąca się     | saldıran takım / savunan takım             |
| ally, teammate                 | Verbündeter                             | sojusznik                                    | müttefik, takım arkadaşı                   |
| enemy                          | Gegner                                  | wróg                                         | düşman                                     |
| opponent                       | Gegner                                  | przeciwnik                                   | rakip                                      |
| frontmost / rearmost           | vorderster / hinterster                 | najbardziej wysunięty do przodu / do tyłu    | en öndeki / en arkadaki                    |
| frontline                      | Frontlinie                              | przednia linia                               | ön saflar                                  |
| unit                           | Einheit                                 | jednostka                                    | birim                                      |
| when a battle starts           | zu Kampfbeginn                          | na początku bitwy                            | savaş başladığında                         |
| first action                   | erste Aktion                            | pierwsze działanie                           | ilk eylem                                  |
| before any unit acts           | bevor irgendeine Einheit handelt        | zanim jakakolwiek jednostka wykona działanie | herhangi bir birim eylemde bulunmadan önce |
| temp buff                      | temporärer Buff                         | tymczasowe wzmocnienie                       | geçici buff                                |
| temporary stat buff            | temporärer Werte-Buff                   | tymczasowe wzmocnienie statystyk             | geçici nitelik buff'ı                      |
| summon (a unit)                | Beschwörung                             | przywołaniec                                 | çağrılmış birim                            |
| DEF                            | VTD                                     | OBR                                          | SAV                                        |
| attack range                   | Reichweite                              | zasięg                                       | menzil                                     |
| Lv. 3 of a skill               | Stufe 3                                 | poz. 3                                       | 3. seviye                                  |
| teleport / blink, flash        | Teleportation                           | teleportacja / doskok                        | ışınlanma                                  |
| can't be targeted              | nicht anvisierbar                       | nie można obrać za cel                       | hedef alınamaz                             |
| artifact (main and Honor Duel) | Artefakt                                | artefakt                                     | eser                                       |
| Dimensional (faction)          | aus anderen Dimensionen                 | z innych wymiarów                            | Boyutsal                                   |
| Merlin                         | Merlin                                  | Merlin                                       | Merlin                                     |

## Indonesian, Vietnamese and Thai

| English                        | Indonesian (`id`)               | Vietnamese (`vi`)                     | Thai (`th`)            |
| ------------------------------ | ------------------------------- | ------------------------------------- | ---------------------- |
| tile                           | petak                           | ô                                     | ช่อง                    |
| hex ID, tile number            | nomor petak                     | số hiệu ô                             | หมายเลขช่อง             |
| lower / higher ID              | lebih kecil / lebih besar       | nhỏ hơn / lớn hơn                     | น้อยกว่า / มากกว่า        |
| row                            | baris                           | hàng                                  | แถว                    |
| column                         | kolom                           | cột                                   | แถวตอน                 |
| ring                           | ring (Ring 1)                   | vòng (Vòng 1)                         | วง (วงที่ 1)             |
| symmetrical tile               | petak simetris                  | ô đối xứng                            | ช่องสมมาตร              |
| 180° rotation                  | rotasi 180°                     | xoay 180°                             | หมุน 180°               |
| board (a drawing)              | gambar                          | sơ đồ                                 | กระดาน                 |
| Map I                          | Peta I                          | Bản Đồ I                              | แผนที่ I                 |
| ally team / enemy team         | tim sekutu / tim musuh          | phe đồng minh / phe địch              | ทีมพันธมิตร / ทีมศัตรู       |
| attacking / defending          | tim penyerang / tim bertahan    | phe tấn công / phe phòng thủ          | ฝ่ายรุก / ฝ่ายรับ          |
| ally, teammate                 | sekutu, rekan setim             | đồng minh, đồng đội                   | พันธมิตร, เพื่อนร่วมทีม      |
| enemy                          | musuh                           | kẻ địch                               | ศัตรู                    |
| opponent                       | lawan                           | đối thủ                               | คู่ต่อสู้                   |
| frontmost / rearmost           | paling depan / paling belakang  | đứng trước cùng / đứng sau cùng       | หน้าสุด / หลังสุด          |
| frontline                      | garis depan                     | tuyến trước                           | แนวหน้า                 |
| unit                           | unit                            | đơn vị                                | ยูนิต                    |
| when a battle starts           | saat pertempuran dimulai        | khi trận chiến bắt đầu                | เมื่อเริ่มต้นการต่อสู้         |
| first action                   | tindakan pertama                | hành động đầu tiên                    | การลงมือครั้งแรก          |
| before any unit acts           | sebelum unit mana pun bertindak | trước khi bất kỳ đơn vị nào hành động | ก่อนที่ยูนิตใดๆ จะลงมือ      |
| temp buff                      | buff sementara                  | hiệu ứng có lợi tạm thời              | บัฟชั่วคราว               |
| temporary stat buff            | buff stat sementara             | hiệu ứng có lợi tạm thời về chỉ số    | บัฟค่าสถานะชั่วคราว        |
| summon (a unit)                | unit panggilan                  | vật triệu hồi                         | ยูนิตที่ถูกเรียกออกมา        |
| DEF                            | DEF                             | DEF                                   | DEF                    |
| attack range                   | jangkauan                       | phạm vi đòn đánh thường               | ระยะการโจมตีธรรมดา      |
| Lv. 3 of a skill               | Lv. 3                           | cấp 3                                 | เลเวล 3                |
| teleport / blink, flash        | teleportasi / melesat           | dịch chuyển                           | เทเลพอร์ต / เคลื่อนที่ฉับพลัน |
| can't be targeted              | tidak dapat ditargetkan         | không thể bị chọn làm mục tiêu        | ถูกเลือกเป็นเป้าหมายไม่ได้   |
| artifact (main and Honor Duel) | Artefak                         | Di Vật                                | อาร์ติแฟกต์               |
| Dimensional (faction)          | Dimensional                     | đến từ chiều không gian khác          | ต่างมิติ                  |
| Merlin                         | Merlin                          | Merlin                                | เมอร์ลิน                 |

## Words the site chose

The skill text has no words for these, so they are the site's choice in every language: tile numbers, rings, the 180° rotation, the drawings, the maps, the attacking and defending team, a teammate as apart from an ally, the frontline, the first action, the level of a skill, the Dimensional faction, and the artifact a team carries. Outside Traditional Chinese, that artifact shares its word with the Honor Duel one, as in English.
