# ⏳ Chronos - Real-time Collaborative Kanban App

Chronos is a highly interactive, real-time Kanban application built with Next.js 15, Supabase, and Tailwind CSS. It features a bold Neo-Brutalist design, granular role-based access control, and seamless drag-and-drop functionality for managing projects and tasks efficiently.

## ✨ Features

- **Real-time Synchronization:** Instant updates across all connected clients powered by Supabase Realtime.
- **Drag-and-Drop Interface:** Smooth and performant task management using `@dnd-kit`.
- **Role-Based Access Control (RBAC):** Granular permissions for defining exactly what team members can see and do (Admin, Editor, Viewer).
- **Optimistic UI Updates:** Instant UI feedback while data syncs in the background using React Query.
- **Neo-Brutalist Design Stack:** A bold, striking aesthetic implemented with Tailwind CSS and Framer Motion for fluid micro-animations.
- **Secure Authentication:** Complete user auth flow backed by Supabase.
- **Dark & Light Mode:** Seamless theme switching.

## 🛠 Tech Stack

- **Framework:** [Next.js 15 (App Router)](https://nextjs.org/) + [React 19](https://react.dev/)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **Backend/Database:** [Supabase](https://supabase.com/) (PostgreSQL, Realtime, Auth)
- **State Management:** [Zustand](https://github.com/pmndrs/zustand) & [TanStack Query](https://tanstack.com/query/v5)
- **Drag & Drop:** [@dnd-kit](https://dndkit.com/)
- **Animations:** [Framer Motion](https://motion.dev/)
- **Icons:** [Lucide React](https://lucide.dev/)

## 🚀 Getting Started

### Prerequisites

- Node.js (v18.17.0 or higher)
- npm, yarn, pnpm or bun
- A [Supabase](https://supabase.com) Project

### 1. Clone the repository

```bash
git clone https://github.com/your-username/chronos.git
cd chronos
```

*(If you are deploying the `project_management_sys` folder directly, adjust the folder path accordingly).*

### 2. Install dependencies

```bash
npm install
```

### 3. Environment Variables

Create a `.env.local` file in the root directory and add your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Database Setup

Ensure you've run the provided Supabase migrations located in `supabase/migrations/` to construct the necessary tables, policies (RLS), and triggers.

```bash
# Example if using Supabase CLI
supabase db push
```

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! 

## 📄 License

This project is licensed under the MIT License.
