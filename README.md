# Challenge KG

**Сына • Өс • Жетиш** — челлендж-платформа: колдонуучулар күнүмдүк challenge'дерге кошулуп, streak жыйып, XP табат жана достору менен сынашат.

React + TypeScript + Vite (frontend), Firebase (Auth, Firestore, Storage, Hosting).

## 1. Долбоорду локалдуу иштетүү

```bash
npm install
cp .env.example .env.local   # Firebase конфигин толтуруңуз (2-бөлүм)
npm run dev
```

## 2. Firebase долбоорун орнотуу

1. [Firebase Console](https://console.firebase.google.com) → **Add project** → долбоор түзүңүз.
2. **Build → Authentication → Sign-in method**: `Email/Password` жана `Google` провайдерлерин иштетиңиз.
3. **Build → Firestore Database**: базаны production же test режиминде түзүңүз (эрежелерди 5-бөлүмдө деплой кыласыз).
4. **Build → Storage**: Storage'ди иштетиңиз.
5. **Project settings → General → Your apps → Web app (</>)**: жаңы web app кошуп, `firebaseConfig` маанилерин алыңыз да `.env.local` файлына коюңуз (`.env.example` шаблонун караңыз).

Firebase config клиентте ачык болот (бул сыр эмес) — чыныгы уруксат Firestore/Storage Security Rules аркылуу берилет.

## 3. Долбоордун түзүлүшү

```
src/
├── components/       # Layout (Navbar, BottomNav, route guards), challenge card, UI states/badges
├── pages/             # Ар бир экран (Landing, Dashboard, Challenges, Profile, Admin, ...)
├── services/          # firebase.ts + Firestore/Storage/Auth менен иштеген функциялар
├── context/           # AuthContext — учурдагы колдонуучу жана session
├── types/             # Firestore коллекцияларынын TypeScript типтери
├── utils/              # Validation, gamification (XP/streak/level) эсептөөлөрү
```

## 4. Gamification эрежелери (`src/utils/gamification.ts`)

- Бир күндүк тапшырманы аткаргандан кийин: **+10 XP**.
- Ар бир 7 күндүк streak үчүн: **+20 XP бонус**.
- Деңгээл: `level = floor(points / 100) + 1`.
- Streak бир күн өткөрүп жиберилсе (24 сааттан ашык), Dashboard/Challenge Detail ачылганда автоматтык түрдө 0го түшөт (`reconcileStreakBreak`). Продакшндо муну **Cloud Scheduler + Cloud Function** менен күн сайын серверде да текшерүү сунушталат, анткени колдонуучу колдонмону ачпай коюшу мүмкүн.

## 5. Firestore / Storage Security Rules жана индекстерди деплой кылуу

```bash
npm install -g firebase-tools   # эгер орнотулбаса
firebase login
firebase use --add                     # долбооруңузду тандаңыз
firebase deploy --only firestore:rules,firestore:indexes,storage
```

Эрежелер (`firestore.rules`, `storage.rules`) төмөнкүлөрдү камсыз кылат:

- Ар бир колдонуучу **өз** профилин гана өзгөртө алат; `role` талаасын өзү жогорулата албайт.
- `participations/{userId_challengeId}` жана `progress/{id}` жазуулары ээси тарабынан гана түзүлөт/өзгөртүлөт.
- `progress` документтери түзүлгөндөн кийин өзгөртүлбөйт (тарых бурмаланбайт).
- Admin routes/жазуулар `users/{uid}.role == 'admin'` талап кылат.

## 6. Биринчи admin колдонуучуну белгилөө

Коопсуздук эрежелери колдонуучуга өзүн admin кылууга уруксат бербейт (туура эмес мыйзамдуу себеп менен). Биринчи adminди Firebase Console'дон кол менен коюңуз:

**Firestore Database → users → {сиздин uid} → `role` талаасын `"admin"` кылып өзгөртүңүз.**

Ошондон кийин ошол колдонуучу `/admin` бетинде башка колдонуучуларды admin кыла алат (Admin Panel → Колдонуучулар табы).

## 7. `achievements` коллекциясын толтуруу

Achievement документтери Firebase Console'дон же Admin SDK менен кол менен кошулат (клиент жазбайт). `requirement` талаасы машина окуй турган форматта:

| requirement    | Мааниси                              |
|----------------|----------------------------------------|
| `streak:7`     | Эң узун streak ≥ 7 болгондо ачылат     |
| `points:500`   | XP ≥ 500 болгондо ачылат               |
| `challenges:3` | 3 challenge аяктаганда ачылат          |
| `level:5`      | 5-деңгээлге жеткенде ачылат            |

Мисал документ (`achievements/{id}`):

```json
{
  "title": "От алоолонду",
  "description": "7 күндүк streak жыйдыңыз",
  "icon": "🔥",
  "requirement": "streak:7"
}
```

## 8. Deploy (Firebase Hosting)

```bash
npm run build
firebase deploy --only hosting
```

`firebase.json` SPA үчүн `rewrites` орнотулган (бардык маршрут `index.html`ге багытталат).

## 9. Кийинки этаптар (MVP'ден кийин)

- **Push notifications (FCM)**: учурда билдирүүлөр Firestore'до гана сакталат (in-app). FCM кошуу үчүн service worker + VAPID key + Cloud Function (жаңы `notifications` документи түзүлгөндө push жиберүү) талап кылынат.
- **Follow / Friends leaderboard**: профилде `followersCount`/`followingCount` талаалары даяр, бирок толук follow-graph (subcollection же `follows/{id}`) азырынча ишке ашырылган жок.
- **Streak reset Cloud Function**: жогорудагы 4-бөлүмдү караңыз.
- Sponsored/Premium challenge, corporate challenge — монетизация функциялары (13-14-бөлүм) кийинки версияда.
