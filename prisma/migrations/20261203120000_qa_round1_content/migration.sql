-- QA round 1 content fixes. Each statement only touches rows that still hold the original
-- placeholder or seed values, so anything the team already edited in admin is left alone.

-- BUG-016: the doctors directory shipped with invented sample doctors (+1 555 numbers).
DELETE FROM "Doctor"
WHERE "id" IN ('d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8')
  AND "phone" LIKE '+1 555 %';

-- BUG-011: articles carried a placeholder reviewer. The app hides "Reviewed by" until a real
-- name, qualification and date are set.
UPDATE "Article"
SET "reviewerName" = '', "reviewerQualification" = '', "reviewedOn" = NULL
WHERE "reviewerName" = 'Sample reviewer'
  AND "reviewerQualification" = 'Placeholder until medical review';

-- BUG-012: week 42's average length was shorter than week 41's.
UPDATE "PregnancyWeek" SET "lengthCm" = 51.9 WHERE "week" = 42 AND "lengthCm" = 51.5;

-- BUG-008: size comparisons the app can show a picture for.

UPDATE "PregnancyWeek" SET "size" = 'a grape' WHERE "week" = 8 AND "size" = 'a raspberry' AND "imageUrl" IS NULL;

UPDATE "PregnancyWeek" SET "size" = 'a chestnut' WHERE "week" = 11 AND "size" = 'a fig' AND "imageUrl" IS NULL;

UPDATE "PregnancyWeek" SET "size" = 'a kiwi' WHERE "week" = 12 AND "size" = 'a lime' AND "imageUrl" IS NULL;

UPDATE "PregnancyWeek" SET "size" = 'an ear of corn' WHERE "week" = 22 AND "size" = 'a papaya' AND "imageUrl" IS NULL;

UPDATE "PregnancyWeek" SET "size" = 'a head of broccoli' WHERE "week" = 25 AND "size" = 'a cauliflower' AND "imageUrl" IS NULL;

UPDATE "PregnancyWeek" SET "size" = 'a large pumpkin' WHERE "week" = 42 AND "size" = 'a jackfruit' AND "imageUrl" IS NULL;


-- BUG-004: the legal documents were empty or placeholder text. Draft text for the team (and a
-- lawyer) to review; documents already written in admin are not touched.

INSERT INTO "LegalDocument" ("id", "title", "body", "createdAt", "updatedAt")
VALUES ('terms', 'Terms of Use', '# 1. About these terms

These terms apply when you use the Maternity app. By creating an account or using the app, you agree to them. If you don''t agree, please don''t use the app.

# 2. What Maternity is

Maternity helps you follow your pregnancy and your baby''s first months: weekly information, articles, reminders, and logs such as weight, blood pressure, symptoms, kicks, feeds and diapers. It gives general information only. It is not a medical service and does not diagnose, treat or monitor any condition. The Medical Disclaimer is part of these terms.

# 3. Who can use it

You must be at least 18 years old, or an adult where you live, to create an account. The app is for your own personal, non-commercial use.

# 4. Your account

Use an email address you can reach and keep your password private. You are responsible for what happens in your account. If you think someone else has used it, change your password and contact us.

# 5. Your information

What you enter stays yours. You allow us to store and use it only to run the app for you, as the Privacy Policy explains. You can change or delete your entries in the app, and delete your whole account from Settings at any time.

# 6. Using the app fairly

Please don''t misuse Maternity: don''t try to get into other people''s accounts or our systems, don''t interfere with the service, don''t copy or resell its content, and don''t use it for anything unlawful.

# 7. Our content and the doctors directory

The articles, weekly updates, tips and other content in the app belong to us or to those who licensed them to us. You may read them for your own use. Doctors and clinics in the directory are independent: we don''t employ them and aren''t responsible for their care, availability or fees.

# 8. Reminders and notifications

Appointment and medicine reminders are set on your phone, so they depend on your phone''s settings, permissions and battery saving. They can arrive late or not at all. Don''t rely on the app alone for medicines or care that must happen on time.

# 9. Availability and changes

We work to keep Maternity running and accurate, but we can''t promise it will always be available, free of errors or up to date. We may change, pause or stop features. When we change these terms, the date at the top changes, and for important changes we''ll tell you in the app. Using the app after a change means you accept it.

# 10. Limits of our responsibility

The app is provided as it is. As far as the law allows, we aren''t responsible for loss or harm that comes from using or relying on it, including decisions about your health or your baby''s health. Nothing in these terms takes away rights you have by law that can''t be limited.

# 11. Ending your use

You can stop using the app and delete your account at any time. We may suspend or close an account that breaks these terms or puts other people at risk.

# 12. Contact

Questions about these terms? Use Contact support in the app''s Settings.', NOW(), NOW())
ON CONFLICT ("id") DO NOTHING;

UPDATE "LegalDocument" SET "body" = '# 1. About these terms

These terms apply when you use the Maternity app. By creating an account or using the app, you agree to them. If you don''t agree, please don''t use the app.

# 2. What Maternity is

Maternity helps you follow your pregnancy and your baby''s first months: weekly information, articles, reminders, and logs such as weight, blood pressure, symptoms, kicks, feeds and diapers. It gives general information only. It is not a medical service and does not diagnose, treat or monitor any condition. The Medical Disclaimer is part of these terms.

# 3. Who can use it

You must be at least 18 years old, or an adult where you live, to create an account. The app is for your own personal, non-commercial use.

# 4. Your account

Use an email address you can reach and keep your password private. You are responsible for what happens in your account. If you think someone else has used it, change your password and contact us.

# 5. Your information

What you enter stays yours. You allow us to store and use it only to run the app for you, as the Privacy Policy explains. You can change or delete your entries in the app, and delete your whole account from Settings at any time.

# 6. Using the app fairly

Please don''t misuse Maternity: don''t try to get into other people''s accounts or our systems, don''t interfere with the service, don''t copy or resell its content, and don''t use it for anything unlawful.

# 7. Our content and the doctors directory

The articles, weekly updates, tips and other content in the app belong to us or to those who licensed them to us. You may read them for your own use. Doctors and clinics in the directory are independent: we don''t employ them and aren''t responsible for their care, availability or fees.

# 8. Reminders and notifications

Appointment and medicine reminders are set on your phone, so they depend on your phone''s settings, permissions and battery saving. They can arrive late or not at all. Don''t rely on the app alone for medicines or care that must happen on time.

# 9. Availability and changes

We work to keep Maternity running and accurate, but we can''t promise it will always be available, free of errors or up to date. We may change, pause or stop features. When we change these terms, the date at the top changes, and for important changes we''ll tell you in the app. Using the app after a change means you accept it.

# 10. Limits of our responsibility

The app is provided as it is. As far as the law allows, we aren''t responsible for loss or harm that comes from using or relying on it, including decisions about your health or your baby''s health. Nothing in these terms takes away rights you have by law that can''t be limited.

# 11. Ending your use

You can stop using the app and delete your account at any time. We may suspend or close an account that breaks these terms or puts other people at risk.

# 12. Contact

Questions about these terms? Use Contact support in the app''s Settings.', "updatedAt" = NOW()
WHERE "id" = 'terms' AND ("body" = '' OR "body" = 'This is placeholder text. The final Terms of Use are written by the Maternity team and published from the admin panel before launch.

By using Maternity you agree to use it for your own personal information, and to keep your login details private.');

INSERT INTO "LegalDocument" ("id", "title", "body", "createdAt", "updatedAt")
VALUES ('privacy', 'Privacy Policy', '# In short

Your pregnancy and baby records are private. We use them only to run the app for you. We don''t sell your information, show ads or use your records for marketing. The team that manages the app''s content can''t see your health records.

# What we collect

• Account: your email address and password. The password is stored only as a secure hash, never as plain text.
• Profile: your name, due date, phone number (optional), profile photo and emergency contacts; after the birth, your baby''s name, birth date and photo.
• What you log: weights, blood pressure, symptoms, notes, kick counts, appointments, medicines and doses, feeds, diapers, baby weights, checklist ticks and saved articles.
• Settings: your weight unit, notification choices, and when you accepted these documents.
• Your phone''s notification token, so we can send the notifications you turned on.

We don''t collect your location, your contacts or anything from other apps.

# How we use it

To keep your records safe and the same on any phone you log in to; to show the right week, reminders and articles; to send the notifications you turned on; to email you a link when you ask to reset your password; to answer you when you contact support; and to keep the service secure and working.

# How we protect it

Everything travels between the app and our servers encrypted (HTTPS). Your notes, symptom notes, appointment notes and emergency contacts are also encrypted in our database. Only the people who run the servers can reach them, and only to keep the service working.

# Services we use

Trusted providers help us run the app and handle data only on our behalf: Vercel and Neon (servers and database), Cloudinary (photos), Resend (password reset emails), Google Firebase Cloud Messaging (notifications) and Google Places (place suggestions; it receives the text you type into an appointment''s location). Some of them store data in other countries, under their own security and privacy commitments.

# When we share it

We don''t sell or rent your information, and we don''t share it for advertising. We share it only with the providers above, when you ask us to, or when the law requires it. Calling an emergency contact or a doctor happens directly from your phone.

# How long we keep it

We keep your information while you have an account. When you delete your account in Settings, your profile, records and photos are deleted from our database and photo storage straight away. Copies in server backups are removed when those backups expire.

# Your choices and rights

You can see and change your information in the app, turn notifications off in Settings, and delete your account at any time. To ask for a copy of your information or anything else about your privacy, contact support. Depending on where you live, you may have other rights too, such as complaining to your data protection authority.

# Children

Maternity is for adults. Information about your baby is added by you, as the parent, and is protected like the rest of your records.

# Changes and contact

When we change this policy, the date at the top changes, and for important changes we''ll tell you in the app. Questions? Use Contact support in the app''s Settings.', NOW(), NOW())
ON CONFLICT ("id") DO NOTHING;

UPDATE "LegalDocument" SET "body" = '# In short

Your pregnancy and baby records are private. We use them only to run the app for you. We don''t sell your information, show ads or use your records for marketing. The team that manages the app''s content can''t see your health records.

# What we collect

• Account: your email address and password. The password is stored only as a secure hash, never as plain text.
• Profile: your name, due date, phone number (optional), profile photo and emergency contacts; after the birth, your baby''s name, birth date and photo.
• What you log: weights, blood pressure, symptoms, notes, kick counts, appointments, medicines and doses, feeds, diapers, baby weights, checklist ticks and saved articles.
• Settings: your weight unit, notification choices, and when you accepted these documents.
• Your phone''s notification token, so we can send the notifications you turned on.

We don''t collect your location, your contacts or anything from other apps.

# How we use it

To keep your records safe and the same on any phone you log in to; to show the right week, reminders and articles; to send the notifications you turned on; to email you a link when you ask to reset your password; to answer you when you contact support; and to keep the service secure and working.

# How we protect it

Everything travels between the app and our servers encrypted (HTTPS). Your notes, symptom notes, appointment notes and emergency contacts are also encrypted in our database. Only the people who run the servers can reach them, and only to keep the service working.

# Services we use

Trusted providers help us run the app and handle data only on our behalf: Vercel and Neon (servers and database), Cloudinary (photos), Resend (password reset emails), Google Firebase Cloud Messaging (notifications) and Google Places (place suggestions; it receives the text you type into an appointment''s location). Some of them store data in other countries, under their own security and privacy commitments.

# When we share it

We don''t sell or rent your information, and we don''t share it for advertising. We share it only with the providers above, when you ask us to, or when the law requires it. Calling an emergency contact or a doctor happens directly from your phone.

# How long we keep it

We keep your information while you have an account. When you delete your account in Settings, your profile, records and photos are deleted from our database and photo storage straight away. Copies in server backups are removed when those backups expire.

# Your choices and rights

You can see and change your information in the app, turn notifications off in Settings, and delete your account at any time. To ask for a copy of your information or anything else about your privacy, contact support. Depending on where you live, you may have other rights too, such as complaining to your data protection authority.

# Children

Maternity is for adults. Information about your baby is added by you, as the parent, and is protected like the rest of your records.

# Changes and contact

When we change this policy, the date at the top changes, and for important changes we''ll tell you in the app. Questions? Use Contact support in the app''s Settings.', "updatedAt" = NOW()
WHERE "id" = 'privacy' AND ("body" = '' OR "body" = 'This is placeholder text. The final Privacy Policy is written by the Maternity team and published from the admin panel before launch.

Your health records, such as your logs and notes, are private to you. The admin team cannot see them.

You can delete your account and all of your data at any time from Settings.');

INSERT INTO "LegalDocument" ("id", "title", "body", "createdAt", "updatedAt")
VALUES ('disclaimer', 'Medical disclaimer', 'Maternity gives general information about pregnancy and the first months after birth. It is not medical advice, and it does not replace your doctor, midwife or other healthcare professional.

Always follow the advice of your care team. Do not delay getting care, or ignore professional advice, because of something you read in the app.

If you think you or your baby may need urgent help, call your local emergency number or go to the nearest hospital straight away.

Due dates, baby sizes and weekly changes are averages. Every pregnancy and every baby is different.

Readings you log, such as blood pressure or weight, and the labels the app shows for them, are a guide only. The app does not monitor you or alert your care team; share your readings with them at your check-ups.

Reminders depend on your phone''s settings and can arrive late or not at all. Doctors in the directory are independent of Maternity, so please check their details and suitability yourself.', NOW(), NOW())
ON CONFLICT ("id") DO NOTHING;

UPDATE "LegalDocument" SET "body" = 'Maternity gives general information about pregnancy and the first months after birth. It is not medical advice, and it does not replace your doctor, midwife or other healthcare professional.

Always follow the advice of your care team. Do not delay getting care, or ignore professional advice, because of something you read in the app.

If you think you or your baby may need urgent help, call your local emergency number or go to the nearest hospital straight away.

Due dates, baby sizes and weekly changes are averages. Every pregnancy and every baby is different.

Readings you log, such as blood pressure or weight, and the labels the app shows for them, are a guide only. The app does not monitor you or alert your care team; share your readings with them at your check-ups.

Reminders depend on your phone''s settings and can arrive late or not at all. Doctors in the directory are independent of Maternity, so please check their details and suitability yourself.', "updatedAt" = NOW()
WHERE "id" = 'disclaimer' AND ("body" = '' OR "body" = 'Maternity gives general information about pregnancy and the first months after birth. It is not medical advice, and it does not replace your doctor, midwife or other healthcare professional.

Always follow the advice of your care team. Do not delay getting care, or ignore professional advice, because of something you read in the app.

If you think you or your baby may need urgent help, call your local emergency number or go to the nearest hospital straight away.

Due dates, baby sizes and weekly changes are averages. Every pregnancy is different.');
