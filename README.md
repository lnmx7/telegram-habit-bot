# Telegram Habit Tracker Bot

> A Telegram bot for building habits: add yours with /newhabit (up to 10), /habits lists them with buttons that log today with one tap and track a streak for each, and /week shows the last 7 days as colored squares. A daily reminder lists the habits you have left at the time you choose (/remind 21:00), and /tz sets your timezone. Built with grammY.

[🌐 Live page / صفحة المشروع](https://ahmadds.qzz.io/w/telegram-habit-bot) · [⬇️ Download / تحميل](https://ahmadds.qzz.io/files/telegram_habit_bot.zip)

**Version:** 1.0.0  
**Language:** JavaScript  
`Telegram` `Bot` `JavaScript` `Node.js` `grammY` `Habits` `Streak` `Reminders` `Productivity`

## 🚀 Setup
1. From Telegram, talk to @BotFather, send /newbot and copy the token
2. Download the project and extract it, then install Node.js (18 or newer) on your PC, or make sure it's on your hosting
3. Copy `.env.example` to `.env` and put the token in `BOT_TOKEN`
4. Open a terminal in the project folder, then install the packages with the {{Install packages command}}
5. Start it with the {{Run command}}
6. Optional: set the default offset from UTC in `TZ_OFFSET` (default 3); each user can change theirs with `/tz`
7. Commands (in the private chat with the bot): `/newhabit` adds a habit, `/habits` logs today, `/week` shows the week, and `/remind 21:00` turns on the daily reminder

```bash
# Install packages command
npm install
# Run command
node index.js
```

## 🚀 طريقة التشغيل
1. من تلجرام كلم @BotFather واكتب /newbot، وانسخ التوكن
2. نزّل المشروع وفك الضغط عنه، وثبّت Node.js (الإصدار 18 أو أحدث) على جهازك أو تأكد إنه مثبت على الاستضافة
3. انسخ ملف `.env.example` إلى `.env` وضع التوكن في `BOT_TOKEN`
4. افتح الـ cmd داخل مجلد المشروع، ثم نزّل الحزم عن طريق {{أمر تثبيت الحزم}}
5. شغّل المشروع عن طريق {{أمر التشغيل}}
6. اختياري: ضع فرق توقيتك الافتراضي عن UTC في `TZ_OFFSET` (الافتراضي 3)، وكل مستخدم يغيّره بنفسه بـ `/tz`
7. الأوامر (بالمحادثة الخاصة مع البوت): `/newhabit` لإضافة عادة، و`/habits` لتسجيل اليوم، و`/week` للأسبوع، و`/remind 21:00` لتفعيل التذكير اليومي

## 📝 بالعربي

**بوت متتبّع العادات لتلجرام**

بوت تلجرام لبناء العادات: تضيف عاداتك بـ /newhabit (حتى 10)، و/habits يعرضها بأزرار تسجّل بضغطة إنجاز اليوم مع حساب السلسلة (Streak) لكل عادة، و/week يعرض آخر 7 أيام بمربعات ملونة. فيه تذكير يومي بالعادات الباقية بالوقت اللي تختاره (/remind 21:00) وتحدد توقيتك بـ /tz. مكتوب بمكتبة grammY.

---
Made with ❤️ — more projects at https://ahmadds.qzz.io

📦 [All versions / كل الإصدارات](https://github.com/lnmx7/telegram-habit-bot/releases)
