-- PostgreSQL seed for the primary bimbel database.
-- Default sample password for seeded users: password123

BEGIN;

INSERT INTO branches (id, code, name, city, timezone) VALUES
  ('11111111-1111-4111-8111-111111111111', 'JKT-ONLINE', 'Bimbel Online Jakarta', 'Jakarta', 'Asia/Jakarta'),
  ('11111111-1111-4111-8111-111111111112', 'BDG-01', 'Bimbel Bandung Dago', 'Bandung', 'Asia/Jakarta')
ON CONFLICT (id) DO UPDATE SET
  code = EXCLUDED.code,
  name = EXCLUDED.name,
  city = EXCLUDED.city,
  timezone = EXCLUDED.timezone;

INSERT INTO roles (id, name) VALUES
  (1, 'STUDENT'),
  (2, 'PARENT'),
  (3, 'ADMIN'),
  (4, 'TEACHER')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;

INSERT INTO users (id, email, phone, password_hash, status) VALUES
  ('22222222-2222-4222-8222-222222222201', 'admin@bimbel.local', '+6281200000001', '$2a$10$8Z5yONedrb/wnLyoF5homOY/x6hrTjg/Up5cLtTUDjs3bn0aEvewG', 'active'),
  ('22222222-2222-4222-8222-222222222202', 'teacher@bimbel.local', '+6281200000002', '$2a$10$8Z5yONedrb/wnLyoF5homOY/x6hrTjg/Up5cLtTUDjs3bn0aEvewG', 'active'),
  ('22222222-2222-4222-8222-222222222203', 'parent@bimbel.local', '+6281200000003', '$2a$10$8Z5yONedrb/wnLyoF5homOY/x6hrTjg/Up5cLtTUDjs3bn0aEvewG', 'active'),
  ('22222222-2222-4222-8222-222222222204', 'student@bimbel.local', '+6281200000004', '$2a$10$8Z5yONedrb/wnLyoF5homOY/x6hrTjg/Up5cLtTUDjs3bn0aEvewG', 'active')
ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  phone = EXCLUDED.phone,
  password_hash = EXCLUDED.password_hash,
  status = EXCLUDED.status;

INSERT INTO user_roles (user_id, role_id) VALUES
  ('22222222-2222-4222-8222-222222222201', 3),
  ('22222222-2222-4222-8222-222222222202', 4),
  ('22222222-2222-4222-8222-222222222203', 2),
  ('22222222-2222-4222-8222-222222222204', 1)
ON CONFLICT (user_id, role_id) DO NOTHING;

INSERT INTO parent_student (parent_user_id, student_user_id, relation) VALUES
  ('22222222-2222-4222-8222-222222222203', '22222222-2222-4222-8222-222222222204', 'parent')
ON CONFLICT (parent_user_id, student_user_id) DO UPDATE SET relation = EXCLUDED.relation;

INSERT INTO subjects (id, code, name) VALUES
  (1, 'MATH', 'Matematika'),
  (2, 'PHYSICS', 'Fisika'),
  (3, 'CODING', 'Coding'),
  (4, 'ENGLISH', 'Bahasa Inggris'),
  (5, 'CHEM', 'Kimia')
ON CONFLICT (id) DO UPDATE SET
  code = EXCLUDED.code,
  name = EXCLUDED.name;

INSERT INTO grades (id, level, number) VALUES
  (1, 'SD', 1),
  (2, 'SD', 2),
  (3, 'SD', 3),
  (4, 'SD', 4),
  (5, 'SD', 5),
  (6, 'SD', 6),
  (7, 'SMP', 7),
  (8, 'SMP', 8),
  (9, 'SMP', 9),
  (10, 'SMA', 10),
  (11, 'SMA', 11),
  (12, 'SMA', 12)
ON CONFLICT (id) DO UPDATE SET
  level = EXCLUDED.level,
  number = EXCLUDED.number;

INSERT INTO courses (id, subject_id, grade_id, title, version, is_active) VALUES
  ('33333333-3333-4333-8333-333333333301', 1, 7, 'Matematika SMP Kelas 7', 1, true),
  ('33333333-3333-4333-8333-333333333302', 3, 7, 'Coding Dasar SMP Kelas 7', 1, true),
  ('33333333-3333-4333-8333-333333333303', 4, 10, 'Bahasa Inggris SMA Kelas 10', 1, true)
ON CONFLICT (id) DO UPDATE SET
  subject_id = EXCLUDED.subject_id,
  grade_id = EXCLUDED.grade_id,
  title = EXCLUDED.title,
  version = EXCLUDED.version,
  is_active = EXCLUDED.is_active;

INSERT INTO modules (id, course_id, module_index, title, description) VALUES
  ('44444444-4444-4444-8444-444444444401', '33333333-3333-4333-8333-333333333301', 1, 'Bilangan dan Operasi', 'Dasar bilangan bulat, pecahan, dan operasi hitung.'),
  ('44444444-4444-4444-8444-444444444402', '33333333-3333-4333-8333-333333333301', 2, 'Aljabar Dasar', 'Variabel, persamaan linear, dan pola bilangan.'),
  ('44444444-4444-4444-8444-444444444403', '33333333-3333-4333-8333-333333333302', 1, 'Logika Pemrograman', 'Urutan, kondisi, perulangan, dan fungsi sederhana.')
ON CONFLICT (id) DO UPDATE SET
  course_id = EXCLUDED.course_id,
  module_index = EXCLUDED.module_index,
  title = EXCLUDED.title,
  description = EXCLUDED.description;

INSERT INTO lessons (id, module_id, lesson_index, title, content_type, duration_minutes, content_ref) VALUES
  ('55555555-5555-4555-8555-555555555501', '44444444-4444-4444-8444-444444444401', 1, 'Bilangan Bulat', 'video', 45, '{"url":"/content/math/smp7/bilangan-bulat.mp4"}'::jsonb),
  ('55555555-5555-4555-8555-555555555502', '44444444-4444-4444-8444-444444444402', 1, 'Persamaan Linear Satu Variabel', 'reading', 35, '{"url":"/content/math/smp7/persamaan-linear"}'::jsonb),
  ('55555555-5555-4555-8555-555555555503', '44444444-4444-4444-8444-444444444403', 1, 'Algoritma Sehari-hari', 'live', 60, '{"meeting":"https://meet.example.local/coding-smp7"}'::jsonb)
ON CONFLICT (id) DO UPDATE SET
  module_id = EXCLUDED.module_id,
  lesson_index = EXCLUDED.lesson_index,
  title = EXCLUDED.title,
  content_type = EXCLUDED.content_type,
  duration_minutes = EXCLUDED.duration_minutes,
  content_ref = EXCLUDED.content_ref;

INSERT INTO quizzes (id, lesson_id, module_id, type, title, time_limit_sec, max_attempts, is_published) VALUES
  ('66666666-6666-4666-8666-666666666601', null, '44444444-4444-4444-8444-444444444401', 'pretest', 'Pretest Bilangan dan Operasi', 900, 2, true),
  ('66666666-6666-4666-8666-666666666602', '55555555-5555-4555-8555-555555555502', null, 'practice', 'Latihan Persamaan Linear', 1200, 3, true)
ON CONFLICT (id) DO UPDATE SET
  lesson_id = EXCLUDED.lesson_id,
  module_id = EXCLUDED.module_id,
  type = EXCLUDED.type,
  title = EXCLUDED.title,
  time_limit_sec = EXCLUDED.time_limit_sec,
  max_attempts = EXCLUDED.max_attempts,
  is_published = EXCLUDED.is_published;

INSERT INTO questions (id, quiz_id, type, stem, explanation, difficulty, points, position) VALUES
  ('77777777-7777-4777-8777-777777777701', '66666666-6666-4666-8666-666666666601', 'mcq', 'Hasil dari -3 + 8 adalah ...', 'Tambahkan 8 ke -3 sehingga hasilnya 5.', 1, 1, 1),
  ('77777777-7777-4777-8777-777777777702', '66666666-6666-4666-8666-666666666601', 'multi_select', 'Manakah bilangan prima?', 'Bilangan prima hanya punya dua faktor: 1 dan dirinya sendiri.', 2, 2, 2),
  ('77777777-7777-4777-8777-777777777703', '66666666-6666-4666-8666-666666666602', 'mcq', 'Jika x + 2 = 7, maka nilai x adalah ...', 'Kurangi kedua sisi dengan 2.', 1, 1, 1)
ON CONFLICT (id) DO UPDATE SET
  quiz_id = EXCLUDED.quiz_id,
  type = EXCLUDED.type,
  stem = EXCLUDED.stem,
  explanation = EXCLUDED.explanation,
  difficulty = EXCLUDED.difficulty,
  points = EXCLUDED.points,
  position = EXCLUDED.position;

INSERT INTO question_choices (id, question_id, label, text, is_correct, position) VALUES
  ('88888888-8888-4888-8888-888888888801', '77777777-7777-4777-8777-777777777701', 'A', '5', true, 1),
  ('88888888-8888-4888-8888-888888888802', '77777777-7777-4777-8777-777777777701', 'B', '4', false, 2),
  ('88888888-8888-4888-8888-888888888803', '77777777-7777-4777-8777-777777777701', 'C', '-5', false, 3),
  ('88888888-8888-4888-8888-888888888804', '77777777-7777-4777-8777-777777777702', 'A', '2', true, 1),
  ('88888888-8888-4888-8888-888888888805', '77777777-7777-4777-8777-777777777702', 'B', '3', true, 2),
  ('88888888-8888-4888-8888-888888888806', '77777777-7777-4777-8777-777777777702', 'C', '4', false, 3),
  ('88888888-8888-4888-8888-888888888807', '77777777-7777-4777-8777-777777777703', 'A', '5', true, 1),
  ('88888888-8888-4888-8888-888888888808', '77777777-7777-4777-8777-777777777703', 'B', '7', false, 2),
  ('88888888-8888-4888-8888-888888888809', '77777777-7777-4777-8777-777777777703', 'C', '9', false, 3)
ON CONFLICT (id) DO UPDATE SET
  question_id = EXCLUDED.question_id,
  label = EXCLUDED.label,
  text = EXCLUDED.text,
  is_correct = EXCLUDED.is_correct,
  position = EXCLUDED.position;

INSERT INTO topics (id, subject_id, code, name) VALUES
  ('99999999-9999-4999-8999-999999999901', 1, 'NUMBER', 'Bilangan'),
  ('99999999-9999-4999-8999-999999999902', 1, 'ALGEBRA', 'Aljabar'),
  ('99999999-9999-4999-8999-999999999903', 3, 'LOGIC', 'Logika Pemrograman'),
  ('99999999-9999-4999-8999-999999999904', 4, 'GRAMMAR', 'Grammar')
ON CONFLICT (id) DO UPDATE SET
  subject_id = EXCLUDED.subject_id,
  code = EXCLUDED.code,
  name = EXCLUDED.name;

INSERT INTO question_topics (question_id, topic_id, weight) VALUES
  ('77777777-7777-4777-8777-777777777701', '99999999-9999-4999-8999-999999999901', 1.000),
  ('77777777-7777-4777-8777-777777777702', '99999999-9999-4999-8999-999999999901', 1.000),
  ('77777777-7777-4777-8777-777777777703', '99999999-9999-4999-8999-999999999902', 1.000)
ON CONFLICT (question_id, topic_id) DO UPDATE SET weight = EXCLUDED.weight;

INSERT INTO cohorts (id, course_id, branch_id, name, delivery_mode, start_date, end_date, teacher_user_id, timezone, status) VALUES
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa01', '33333333-3333-4333-8333-333333333301', '11111111-1111-4111-8111-111111111111', 'SMP 7 Math Online Batch 1', 'ONLINE', '2026-05-01', '2026-08-31', '22222222-2222-4222-8222-222222222202', 'Asia/Jakarta', 'active')
ON CONFLICT (id) DO UPDATE SET
  course_id = EXCLUDED.course_id,
  branch_id = EXCLUDED.branch_id,
  name = EXCLUDED.name,
  delivery_mode = EXCLUDED.delivery_mode,
  start_date = EXCLUDED.start_date,
  end_date = EXCLUDED.end_date,
  teacher_user_id = EXCLUDED.teacher_user_id,
  timezone = EXCLUDED.timezone,
  status = EXCLUDED.status;

INSERT INTO enrollments (id, cohort_id, student_user_id, status) VALUES
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb01', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa01', '22222222-2222-4222-8222-222222222204', 'active')
ON CONFLICT (id) DO UPDATE SET
  cohort_id = EXCLUDED.cohort_id,
  student_user_id = EXCLUDED.student_user_id,
  status = EXCLUDED.status;

INSERT INTO cohort_schedule (id, cohort_id, lesson_id, scheduled_at, meeting_no, status) VALUES
  ('cccccccc-cccc-4ccc-8ccc-cccccccccc01', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa01', '55555555-5555-4555-8555-555555555501', '2026-05-08 19:00:00+07', 1, 'scheduled'),
  ('cccccccc-cccc-4ccc-8ccc-cccccccccc02', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa01', '55555555-5555-4555-8555-555555555502', '2026-05-15 19:00:00+07', 2, 'scheduled')
ON CONFLICT (id) DO UPDATE SET
  cohort_id = EXCLUDED.cohort_id,
  lesson_id = EXCLUDED.lesson_id,
  scheduled_at = EXCLUDED.scheduled_at,
  meeting_no = EXCLUDED.meeting_no,
  status = EXCLUDED.status;

INSERT INTO attempts (id, student_user_id, quiz_id, finished_at, status, score_points, score_percent) VALUES
  ('dddddddd-dddd-4ddd-8ddd-dddddddddd01', '22222222-2222-4222-8222-222222222204', '66666666-6666-4666-8666-666666666601', '2026-05-07 20:30:00+07', 'graded', 3, 100)
ON CONFLICT (id) DO UPDATE SET
  student_user_id = EXCLUDED.student_user_id,
  quiz_id = EXCLUDED.quiz_id,
  finished_at = EXCLUDED.finished_at,
  status = EXCLUDED.status,
  score_points = EXCLUDED.score_points,
  score_percent = EXCLUDED.score_percent;

INSERT INTO attempt_answers (id, attempt_id, question_id, chosen_choice_id, is_correct, points_awarded) VALUES
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeee01', 'dddddddd-dddd-4ddd-8ddd-dddddddddd01', '77777777-7777-4777-8777-777777777701', '88888888-8888-4888-8888-888888888801', true, 1),
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeee02', 'dddddddd-dddd-4ddd-8ddd-dddddddddd01', '77777777-7777-4777-8777-777777777702', '88888888-8888-4888-8888-888888888804', true, 2)
ON CONFLICT (id) DO UPDATE SET
  attempt_id = EXCLUDED.attempt_id,
  question_id = EXCLUDED.question_id,
  chosen_choice_id = EXCLUDED.chosen_choice_id,
  is_correct = EXCLUDED.is_correct,
  points_awarded = EXCLUDED.points_awarded;

INSERT INTO lesson_progress (student_user_id, lesson_id, status, started_at, completed_at, last_position_sec) VALUES
  ('22222222-2222-4222-8222-222222222204', '55555555-5555-4555-8555-555555555501', 'completed', '2026-05-07 19:00:00+07', '2026-05-07 19:45:00+07', 2700),
  ('22222222-2222-4222-8222-222222222204', '55555555-5555-4555-8555-555555555502', 'in_progress', '2026-05-07 20:00:00+07', null, 600)
ON CONFLICT (student_user_id, lesson_id) DO UPDATE SET
  status = EXCLUDED.status,
  started_at = EXCLUDED.started_at,
  completed_at = EXCLUDED.completed_at,
  last_position_sec = EXCLUDED.last_position_sec;

INSERT INTO topic_mastery (student_user_id, topic_id, mastery_score, evidence_count) VALUES
  ('22222222-2222-4222-8222-222222222204', '99999999-9999-4999-8999-999999999901', 0.750, 2),
  ('22222222-2222-4222-8222-222222222204', '99999999-9999-4999-8999-999999999902', 0.600, 1)
ON CONFLICT (student_user_id, topic_id) DO UPDATE SET
  mastery_score = EXCLUDED.mastery_score,
  evidence_count = EXCLUDED.evidence_count;

INSERT INTO plans (id, code, name, level, is_active) VALUES
  ('123e4567-e89b-42d3-a456-426614174001', 'SMP_MATH_ONLINE', 'Paket Matematika SMP Online', 'SMP', true),
  ('123e4567-e89b-42d3-a456-426614174002', 'CODING_STARTER', 'Paket Coding Starter', null, true)
ON CONFLICT (id) DO UPDATE SET
  code = EXCLUDED.code,
  name = EXCLUDED.name,
  level = EXCLUDED.level,
  is_active = EXCLUDED.is_active;

INSERT INTO plan_courses (plan_id, course_id, access_type, starts_offset_days, expires_after_days, attempt_limit) VALUES
  ('123e4567-e89b-42d3-a456-426614174001', '33333333-3333-4333-8333-333333333301', 'full', 0, null, null),
  ('123e4567-e89b-42d3-a456-426614174002', '33333333-3333-4333-8333-333333333302', 'full', 0, null, null)
ON CONFLICT (plan_id, course_id) DO UPDATE SET
  access_type = EXCLUDED.access_type,
  starts_offset_days = EXCLUDED.starts_offset_days,
  expires_after_days = EXCLUDED.expires_after_days,
  attempt_limit = EXCLUDED.attempt_limit;

INSERT INTO plan_prices (id, plan_id, branch_id, delivery_mode, billing_period_months, currency, price_cents, seat_included, is_active, effective_from) VALUES
  ('223e4567-e89b-42d3-a456-426614174001', '123e4567-e89b-42d3-a456-426614174001', null, 'ONLINE', 1, 'IDR', 25000000, 1, true, '2026-01-01'),
  ('223e4567-e89b-42d3-a456-426614174002', '123e4567-e89b-42d3-a456-426614174001', '11111111-1111-4111-8111-111111111112', 'OFFLINE', 1, 'IDR', 35000000, 1, true, '2026-01-01'),
  ('223e4567-e89b-42d3-a456-426614174003', '123e4567-e89b-42d3-a456-426614174002', null, 'ONLINE', 1, 'IDR', 30000000, 1, true, '2026-01-01')
ON CONFLICT (id) DO UPDATE SET
  plan_id = EXCLUDED.plan_id,
  branch_id = EXCLUDED.branch_id,
  delivery_mode = EXCLUDED.delivery_mode,
  billing_period_months = EXCLUDED.billing_period_months,
  currency = EXCLUDED.currency,
  price_cents = EXCLUDED.price_cents,
  seat_included = EXCLUDED.seat_included,
  is_active = EXCLUDED.is_active,
  effective_from = EXCLUDED.effective_from;

INSERT INTO subscriptions (id, user_id, status, starts_at, ends_at, branch_id) VALUES
  ('323e4567-e89b-42d3-a456-426614174001', '22222222-2222-4222-8222-222222222203', 'active', '2026-05-01 00:00:00+07', '2026-06-01 00:00:00+07', '11111111-1111-4111-8111-111111111111')
ON CONFLICT (id) DO UPDATE SET
  user_id = EXCLUDED.user_id,
  status = EXCLUDED.status,
  starts_at = EXCLUDED.starts_at,
  ends_at = EXCLUDED.ends_at,
  branch_id = EXCLUDED.branch_id;

INSERT INTO subscription_items (id, subscription_id, plan_price_id, quantity, seat_count, unit_price_cents, currency) VALUES
  ('423e4567-e89b-42d3-a456-426614174001', '323e4567-e89b-42d3-a456-426614174001', '223e4567-e89b-42d3-a456-426614174001', 1, 1, 25000000, 'IDR')
ON CONFLICT (id) DO UPDATE SET
  subscription_id = EXCLUDED.subscription_id,
  plan_price_id = EXCLUDED.plan_price_id,
  quantity = EXCLUDED.quantity,
  seat_count = EXCLUDED.seat_count,
  unit_price_cents = EXCLUDED.unit_price_cents,
  currency = EXCLUDED.currency;

INSERT INTO subscription_seats (id, subscription_item_id, student_user_id, seat_no) VALUES
  ('523e4567-e89b-42d3-a456-426614174001', '423e4567-e89b-42d3-a456-426614174001', '22222222-2222-4222-8222-222222222204', 1)
ON CONFLICT (id) DO UPDATE SET
  subscription_item_id = EXCLUDED.subscription_item_id,
  student_user_id = EXCLUDED.student_user_id,
  seat_no = EXCLUDED.seat_no;

INSERT INTO addons (id, code, name, type, is_active) VALUES
  ('623e4567-e89b-42d3-a456-426614174001', 'EXTRA_SEAT', 'Extra Student Seat', 'seat', true),
  ('623e4567-e89b-42d3-a456-426614174002', 'PRIVATE_SESSION', 'Private Session', 'service', true),
  ('623e4567-e89b-42d3-a456-426614174003', 'WORKBOOK', 'Printed Workbook', 'material', true)
ON CONFLICT (id) DO UPDATE SET
  code = EXCLUDED.code,
  name = EXCLUDED.name,
  type = EXCLUDED.type,
  is_active = EXCLUDED.is_active;

INSERT INTO addon_prices (id, addon_id, branch_id, delivery_mode, billing_period_months, price_cents, currency, is_one_time, is_active, effective_from) VALUES
  ('723e4567-e89b-42d3-a456-426614174001', '623e4567-e89b-42d3-a456-426614174001', null, 'ONLINE', 1, 10000000, 'IDR', false, true, '2026-01-01'),
  ('723e4567-e89b-42d3-a456-426614174002', '623e4567-e89b-42d3-a456-426614174002', null, null, null, 15000000, 'IDR', true, true, '2026-01-01')
ON CONFLICT (id) DO UPDATE SET
  addon_id = EXCLUDED.addon_id,
  branch_id = EXCLUDED.branch_id,
  delivery_mode = EXCLUDED.delivery_mode,
  billing_period_months = EXCLUDED.billing_period_months,
  price_cents = EXCLUDED.price_cents,
  currency = EXCLUDED.currency,
  is_one_time = EXCLUDED.is_one_time,
  is_active = EXCLUDED.is_active,
  effective_from = EXCLUDED.effective_from;

INSERT INTO subscription_item_addons (id, subscription_item_id, addon_price_id, quantity, unit_price_cents, currency) VALUES
  ('823e4567-e89b-42d3-a456-426614174001', '423e4567-e89b-42d3-a456-426614174001', '723e4567-e89b-42d3-a456-426614174002', 1, 15000000, 'IDR')
ON CONFLICT (id) DO UPDATE SET
  subscription_item_id = EXCLUDED.subscription_item_id,
  addon_price_id = EXCLUDED.addon_price_id,
  quantity = EXCLUDED.quantity,
  unit_price_cents = EXCLUDED.unit_price_cents,
  currency = EXCLUDED.currency;

INSERT INTO promotions (id, code, name, discount_type, discount_value, currency, starts_at, ends_at, max_redemptions, max_redemptions_per_user, is_stackable, is_active) VALUES
  ('923e4567-e89b-42d3-a456-426614174001', 'WELCOME10', 'Welcome 10 Percent', 'percent', 10.000, null, '2026-01-01 00:00:00+07', '2026-12-31 23:59:59+07', 1000, 1, false, true),
  ('923e4567-e89b-42d3-a456-426614174002', 'SMP50K', 'SMP Discount 50K', 'fixed', 5000000.000, 'IDR', '2026-01-01 00:00:00+07', '2026-12-31 23:59:59+07', 500, 1, false, true)
ON CONFLICT (id) DO UPDATE SET
  code = EXCLUDED.code,
  name = EXCLUDED.name,
  discount_type = EXCLUDED.discount_type,
  discount_value = EXCLUDED.discount_value,
  currency = EXCLUDED.currency,
  starts_at = EXCLUDED.starts_at,
  ends_at = EXCLUDED.ends_at,
  max_redemptions = EXCLUDED.max_redemptions,
  max_redemptions_per_user = EXCLUDED.max_redemptions_per_user,
  is_stackable = EXCLUDED.is_stackable,
  is_active = EXCLUDED.is_active;

INSERT INTO promotion_rules (id, promotion_id, rule_type, plan_id, branch_id, level, delivery_mode, min_months) VALUES
  ('a23e4567-e89b-42d3-a456-426614174001', '923e4567-e89b-42d3-a456-426614174001', 'first_time_user', null, null, null, null, null),
  ('a23e4567-e89b-42d3-a456-426614174002', '923e4567-e89b-42d3-a456-426614174002', 'level', null, null, 'SMP', null, null)
ON CONFLICT (id) DO UPDATE SET
  promotion_id = EXCLUDED.promotion_id,
  rule_type = EXCLUDED.rule_type,
  plan_id = EXCLUDED.plan_id,
  branch_id = EXCLUDED.branch_id,
  level = EXCLUDED.level,
  delivery_mode = EXCLUDED.delivery_mode,
  min_months = EXCLUDED.min_months;

INSERT INTO promotion_redemptions (id, promotion_id, user_id, subscription_id, redeemed_at)
SELECT 'b23e4567-e89b-42d3-a456-426614174001', '923e4567-e89b-42d3-a456-426614174001', '22222222-2222-4222-8222-222222222203', '323e4567-e89b-42d3-a456-426614174001', '2026-05-01 00:10:00+07'
WHERE NOT EXISTS (
  SELECT 1 FROM promotion_redemptions WHERE id = 'b23e4567-e89b-42d3-a456-426614174001'
);

UPDATE promotion_redemptions SET
  promotion_id = '923e4567-e89b-42d3-a456-426614174001',
  user_id = '22222222-2222-4222-8222-222222222203',
  subscription_id = '323e4567-e89b-42d3-a456-426614174001',
  redeemed_at = '2026-05-01 00:10:00+07'
WHERE id = 'b23e4567-e89b-42d3-a456-426614174001';

INSERT INTO subscription_discounts (id, subscription_item_id, promotion_id, discount_cents, currency) VALUES
  ('c23e4567-e89b-42d3-a456-426614174001', '423e4567-e89b-42d3-a456-426614174001', '923e4567-e89b-42d3-a456-426614174001', 2500000, 'IDR')
ON CONFLICT (id) DO UPDATE SET
  subscription_item_id = EXCLUDED.subscription_item_id,
  promotion_id = EXCLUDED.promotion_id,
  discount_cents = EXCLUDED.discount_cents,
  currency = EXCLUDED.currency;

INSERT INTO landing_sections (id, key, content, is_active) VALUES
  ('d23e4567-e89b-42d3-a456-426614174001', 'hero', '{"headline":"Belajar terarah untuk nilai yang lebih stabil","cta":"Mulai konsultasi","badges":["Online","Offline","Hybrid"]}'::jsonb, true),
  ('d23e4567-e89b-42d3-a456-426614174002', 'pricing_notes', '{"notes":["Harga dapat berbeda per cabang","Paket dapat ditambah private session"]}'::jsonb, true)
ON CONFLICT (id) DO UPDATE SET
  key = EXCLUDED.key,
  content = EXCLUDED.content,
  is_active = EXCLUDED.is_active;

INSERT INTO faqs (id, level, delivery_mode, question, answer, position, is_active) VALUES
  ('e23e4567-e89b-42d3-a456-426614174001', 'SMP', 'ONLINE', 'Apakah kelas online direkam?', 'Ya, rekaman tersedia untuk siswa aktif.', 1, true),
  ('e23e4567-e89b-42d3-a456-426614174002', null, null, 'Apakah bisa tambah seat siswa?', 'Bisa, gunakan add-on Extra Student Seat jika paket mendukung.', 2, true)
ON CONFLICT (id) DO UPDATE SET
  level = EXCLUDED.level,
  delivery_mode = EXCLUDED.delivery_mode,
  question = EXCLUDED.question,
  answer = EXCLUDED.answer,
  position = EXCLUDED.position,
  is_active = EXCLUDED.is_active;

INSERT INTO testimonials (id, level, delivery_mode, subject_id, name, role, text, rating, is_active) VALUES
  ('f23e4567-e89b-42d3-a456-426614174001', 'SMP', 'ONLINE', 1, 'Ibu Rina', 'Parent', 'Anak saya jadi lebih rutin latihan dan percaya diri.', 5, true),
  ('f23e4567-e89b-42d3-a456-426614174002', 'SMP', 'ONLINE', 3, 'Dimas', 'Student', 'Kelas codingnya mudah diikuti dari awal.', 5, true)
ON CONFLICT (id) DO UPDATE SET
  level = EXCLUDED.level,
  delivery_mode = EXCLUDED.delivery_mode,
  subject_id = EXCLUDED.subject_id,
  name = EXCLUDED.name,
  role = EXCLUDED.role,
  text = EXCLUDED.text,
  rating = EXCLUDED.rating,
  is_active = EXCLUDED.is_active;

INSERT INTO public_stats (key, value) VALUES
  ('students_active', '1240'),
  ('parent_satisfaction', '96%'),
  ('completion_rate', '88%')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

INSERT INTO landing_events (id, session_id, user_id, event, props, occurred_at) VALUES
  ('a1111111-1111-4111-8111-111111111101', 'seed-session-001', null, 'landing_view', '{"source":"seed"}'::jsonb, '2026-05-07 20:00:00+07'),
  ('a1111111-1111-4111-8111-111111111102', 'seed-session-001', '22222222-2222-4222-8222-222222222203', 'plan_click', '{"plan":"SMP_MATH_ONLINE"}'::jsonb, '2026-05-07 20:05:00+07')
ON CONFLICT (id) DO UPDATE SET
  session_id = EXCLUDED.session_id,
  user_id = EXCLUDED.user_id,
  event = EXCLUDED.event,
  props = EXCLUDED.props,
  occurred_at = EXCLUDED.occurred_at;

INSERT INTO experiments (id, key, is_active, variants) VALUES
  ('b1111111-1111-4111-8111-111111111101', 'landing_hero_v1', true, '{"A":{"headline":"Belajar terarah"},"B":{"headline":"Naik kelas dengan ritme belajar"}}'::jsonb)
ON CONFLICT (id) DO UPDATE SET
  key = EXCLUDED.key,
  is_active = EXCLUDED.is_active,
  variants = EXCLUDED.variants;

INSERT INTO experiment_assignments (id, experiment_id, session_id, user_id, variant) VALUES
  ('c1111111-1111-4111-8111-111111111101', 'b1111111-1111-4111-8111-111111111101', 'seed-session-001', null, 'A')
ON CONFLICT (id) DO UPDATE SET
  experiment_id = EXCLUDED.experiment_id,
  session_id = EXCLUDED.session_id,
  user_id = EXCLUDED.user_id,
  variant = EXCLUDED.variant;

SELECT setval(pg_get_serial_sequence('roles', 'id'), COALESCE((SELECT MAX(id) FROM roles), 1), true);
SELECT setval(pg_get_serial_sequence('subjects', 'id'), COALESCE((SELECT MAX(id) FROM subjects), 1), true);
SELECT setval(pg_get_serial_sequence('grades', 'id'), COALESCE((SELECT MAX(id) FROM grades), 1), true);

COMMIT;
