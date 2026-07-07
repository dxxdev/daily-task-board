# 📋 Kunlik Rejalar (Daily Task Board)

Oddiy va tez ishlaydigan kunlik vazifalar boshqaruvchisi. Har bir foydalanuvchi o'zining shaxsiy, xavfsiz akkountiga ega bo'lib, vazifalarni ikki ustun ("Bugungi rejalar" va "Bajarildi") orasida sudrab (drag-and-drop) ko'chirishi mumkin.

## ✨ Xususiyatlar

- 🔐 Xavfsiz autentifikatsiya (ro'yxatdan o'tish, kirish, chiqish)
- 🔒 Har bir foydalanuvchi faqat o'z vazifalarini ko'radi (Row Level Security)
- 🗂️ 2 ustunli board: **Bugungi rejalar** / **Bajarildi**
- 🖱️ Drag-and-drop orqali vazifalarni ustunlar orasida va ustun ichida ko'chirish
- ⚡ Optimistic UI — o'zgarishlar darhol ko'rinadi, server bilan fonda sinxronlanadi
- ☁️ Barcha ma'lumotlar bulutda (Supabase PostgreSQL) saqlanadi — istalgan qurilmadan kirish mumkin

## 🛠️ Texnologiyalar

| Texnologiya | Vazifasi |
|---|---|
| [React](https://react.dev) + [Vite](https://vitejs.dev) | Frontend asosi |
| [TypeScript](https://www.typescriptlang.org) | Tip xavfsizligi |
| [Tailwind CSS](https://tailwindcss.com) | Stillashtirish |
| [shadcn/ui](https://ui.shadcn.com) | UI komponentlari |
| [@dnd-kit](https://dndkit.com) | Drag-and-drop mexanikasi |
| [React Router](https://reactrouter.com) | Sahifalar navigatsiyasi |
| [Supabase](https://supabase.com) | Auth + PostgreSQL baza + RLS |

## 📁 Loyiha strukturasi

```
src/
├── components/
│   ├── auth/           # ProtectedRoute
│   ├── board/          # TaskBoard, Column, TaskCard, AddTaskForm
│   └── ui/             # shadcn/ui komponentlari
├── context/
│   └── AuthContext.tsx # Auth holatini boshqarish
├── lib/
│   ├── supabase.ts     # Supabase client
│   └── utils.ts
├── pages/
│   ├── Login.tsx
│   ├── Register.tsx
│   └── Dashboard.tsx
├── types/
│   └── task.ts
└── App.tsx             # Routing
```

## 🚀 Loyihani ishga tushirish

### 1. Repozitoriyani klonlash

```bash
git clone <repo-url>
cd daily-task-board
```

### 2. Kutubxonalarni o'rnatish

```bash
npm install
```

### 3. Muhit o'zgaruvchilarini sozlash

Loyiha ildizida `.env` fayl yarating:

```env
VITE_SUPABASE_URL=https://sizning-loyihangiz.supabase.co
VITE_SUPABASE_ANON_KEY=sizning-anon-key-ingiz
```

Qiymatlarni **Supabase Dashboard → Project Settings → API** bo'limidan olishingiz mumkin.

### 4. Supabase bazasini sozlash

Supabase **SQL Editor**'da quyidagi skriptni ishga tushiring:

```sql
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  status text not null default 'todo' check (status in ('todo', 'done')),
  position float8 not null default 0,
  created_at timestamptz not null default now()
);

create index tasks_user_id_idx on public.tasks(user_id);

alter table public.tasks enable row level security;

create policy "Users can view own tasks"
on public.tasks for select using (auth.uid() = user_id);

create policy "Users can insert own tasks"
on public.tasks for insert with check (auth.uid() = user_id);

create policy "Users can update own tasks"
on public.tasks for update using (auth.uid() = user_id);

create policy "Users can delete own tasks"
on public.tasks for delete using (auth.uid() = user_id);
```

### 5. Loyihani ishga tushirish

```bash
npm run dev
```

Brauzerda oching: [http://localhost:5173](http://localhost:5173)

## 🔑 Autentifikatsiya haqida eslatma

Standart holatda Supabase yangi foydalanuvchilardan email tasdiqlashni talab qiladi. Development bosqichida buni tezlashtirish uchun:

**Supabase Dashboard → Authentication → Sign In / Providers → Email** bo'limida **"Confirm email"**ni o'chirib qo'yishingiz mumkin (production'da qayta yoqish tavsiya etiladi).

## 📐 Arxitektura qisqacha

- **Auth**: `AuthContext` Supabase sessiyasini kuzatib boradi va `useAuth()` hook orqali butun ilova bo'ylab mavjud qiladi. `ProtectedRoute` tizimga kirmagan foydalanuvchilarni `/login`ga yo'naltiradi.
- **Xavfsizlik**: Ma'lumotlar bazasi darajasidagi RLS policy'lar `auth.uid() = user_id` shartiga asoslanadi — frontend kodidan qat'iy nazar, foydalanuvchi faqat o'z yozuvlarini ko'ra/o'zgartira oladi.
- **Drag-and-drop**: `onDragEnd` hodisasida local state avval yangilanadi (Optimistic UI), so'ng fonda Supabase'ga so'rov yuboriladi. Xato yuz berganda oldingi holatga **rollback** qilinadi va foydalanuvchiga xabar (toast) ko'rsatiladi.

## 📄 Litsenziya

Shaxsiy/o'quv loyihasi.