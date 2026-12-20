# VoteSure – Online Election Management Platform

VoteSure is a web-based election management and electronic voting platform built to make election organization, voter management, vote submission, and result publishing easier and more transparent.

The platform provides separate experiences for Organizers and Voters, with Supabase handling authentication and database operations.

## Features

### 1. Authentication and User Roles
- User registration and login.
- Separate Organizer and Voter account roles.
- Role information stored in the Supabase `profiles` table.
- Role-based dashboard navigation.

### 2. Organizer Dashboard
- Create and manage elections.
- Configure election descriptions and voting schedules.
- Manage election positions.
- Add, update, and remove candidates.
- Manage eligible voters using their email addresses.
- Approve voters for specific elections.
- Monitor election information.

### 3. Voter Dashboard
- View available elections.
- View election positions and candidates.
- Select candidates and submit votes.
- Voting restricted to approved eligible voters.
- Voting available only during the configured election period.

### 4. Secure Voting
- Vote submission through the Supabase `cast_vote` database function.
- Prevention of duplicate voting for the same election position.
- Vote receipt generation.
- Receipt verification through `verify_vote_receipt`.
- Direct access to vote records restricted through database permissions.

### 5. Election Results
- Display election results.
- Seal results to keep them hidden.
- Release results when the Organizer is ready.
- Results retrieved through a controlled database function.

### 6. Settings and User Interface
- Dedicated Settings page.
- Blue and white user interface.
- Responsive dashboard layout.
- Navigation between platform sections.

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | Frontend framework |
| React | User interface |
| TypeScript | Type-safe development |
| Tailwind CSS | Styling |
| Supabase | Authentication and database |
| PostgreSQL | Database management |
| Lucide React | Icons |
| Vercel | Deployment and hosting |
| Git and GitHub | Version control |

## Project Structure

```text
devatrix-week-3-election-platform/
│
├── public/
│
├── src/
│   ├── app/
│   │   ├── page.tsx
│   │   ├── auth/
│   │   ├── organizer/
│   │   │   └── results/
│   │   ├── voter/
│   │   └── settings/
│   │
│   ├── components/
│   │   └── EligibleVoters.tsx
│   │
│   └── lib/
│       └── supabase.ts
│
├── .env.local
├── package.json
├── tsconfig.json
└── README.md
```

## Database Structure

VoteSure uses Supabase PostgreSQL.

Main database tables:

- `profiles` – Stores user profiles and account roles.
- `elections` – Stores election information and schedules.
- `positions` – Stores positions within elections.
- `candidates` – Stores candidate information.
- `eligible_voters` – Stores approved voter email addresses.
- `votes` – Stores submitted vote records and receipt hashes.

Important database functions:

- `handle_new_user()` – Creates a profile when a new account is registered.
- `cast_vote()` – Validates and processes vote submissions.
- `verify_vote_receipt()` – Verifies vote receipts.
- `get_election_results()` – Retrieves authorized election results.
- `get_public_election_stats()` – Provides aggregate homepage statistics.

Row Level Security (RLS) and database permissions are used to protect application data.

## Installation and Local Development

### Prerequisites

- Node.js
- npm
- Git
- Supabase account

### 1. Clone the repository

```bash
git clone https://github.com/ilyaskhan-18-8-2002/devatrix-week-3-election-platform.git
```

### 2. Open the project

```bash
cd devatrix-week-3-election-platform
```

### 3. Install dependencies

```bash
npm install
```

On Windows PowerShell, use:

```powershell
npm.cmd install
```

### 4. Configure environment variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

Replace the placeholder values with your Supabase project credentials.

Never commit `.env.local` or expose secret keys.

### 5. Start the development server

```powershell
npm.cmd run dev
```

Open:

http://localhost:3000

## Application Routes

| Route | Description |
|---|---|
| `/` | Homepage |
| `/auth` | Login and Signup |
| `/organizer` | Organizer Dashboard |
| `/settings` | Settings |
| `/voter` | Voter Dashboard |
| `/organizer/results` | Election Results |

## Deployment

VoteSure can be deployed using Vercel.

1. Push the project to GitHub.
2. Sign in to Vercel.
3. Import the GitHub repository.
4. Configure the required Supabase environment variables.
5. Deploy the application.
6. Configure the Supabase authentication redirect URLs to match the deployed domain.
7. Test login, signup, election management, voting, and results on the deployed website.

**Important:** The Supabase database tables, triggers, functions, RLS policies, and permissions must also be configured in the Supabase project. Deploying the frontend alone does not create the database structure.

## Testing Checklist

- [ ] Homepage loads successfully.
- [ ] Organizer signup and login work.
- [ ] Voter signup and login work.
- [ ] Organizer can create and manage elections.
- [ ] Organizer can manage positions and candidates.
- [ ] Organizer can approve eligible voters.
- [ ] Voters can view eligible elections.
- [ ] Voting works during the election period.
- [ ] Duplicate voting is prevented.
- [ ] Vote receipt verification works.
- [ ] Results can be sealed and released.
- [ ] Settings page works.
- [ ] Mobile and tablet layouts are checked.

## Repository

GitHub: https://github.com/ilyaskhan-18-8-2002/devatrix-week-3-election-platform

## Project

**Name:** VoteSure – Online Election Management Platform

**Framework:** Next.js and React

**Database:** Supabase PostgreSQL

**Language:** TypeScript