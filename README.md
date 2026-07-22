# INFNOVA Applicant Dashboard

A comprehensive internship applicant management dashboard built for INFNOVA Technologies' Frontend Internship Practical Challenge.

## Features

- **Authentication**: Secure login/logout with bearer token authentication
- **Dashboard Overview**: Summary statistics showing total applicants, status breakdown, and track distribution
- **Applicant Management**: 
  - Paginated list of all applicants
  - Search by name or email
  - Filter by status, track, and experience level
  - Sort by various fields
- **Applicant Details**: 
  - View comprehensive applicant information
  - Update application status (pending, shortlisted, accepted, rejected)
  - Add and edit internal notes
- **Responsive Design**: Fully responsive interface optimized for both desktop and mobile
- **Error Handling**: Comprehensive error states including loading, empty, error, and expired-session states

## Technologies Used

- **Next.js 16.2.11**: React framework with App Router
- **React 19.2.4**: UI library
- **TypeScript**: Type-safe development
- **Tailwind CSS 4**: Utility-first CSS framework
- **TanStack Query (React Query)**: Data fetching and caching
- **React Hook Form**: Form management
- **Zod**: Schema validation
- **Lucide React**: Icon library

## Architecture

The application follows a modern React architecture with:

- **Client-Side Rendering**: Uses Next.js App Router with client components for interactive features
- **Context API**: Authentication state management using React Context
- **TanStack Query**: Server state management with automatic caching, refetching, and error handling
- **Component-Based Architecture**: Reusable components for UI elements
- **TypeScript**: Full type safety across the application

### Key Directories

- `src/app/`: Next.js App Router pages and layouts
- `src/components/`: Reusable React components
- `src/lib/`: Utility functions, API client, and types
- `src/lib/api.ts`: Centralized API client with error handling
- `src/lib/auth-context.tsx`: Authentication context and provider
- `src/lib/types.ts`: TypeScript type definitions

## Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd infnova-applicant-dashboard
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Open in browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

5. **Login credentials**
   - Email: `admin@infnova.tech`
   - Password: `InternChallenge2026!`

## API Integration

The application integrates with the INFNOVA Intern Challenge API:
- Base URL: `https://infnova-intern.vercel.app/api`
- Authentication: Bearer token (expires after 1 hour)
- Interactive documentation: `/api/docs`

### API Endpoints Used

- `POST /auth/login` - User authentication
- `GET /auth/me` - Get current user
- `POST /auth/logout` - End session
- `GET /applicants` - List applicants with pagination, search, filter, and sort
- `GET /applicants/{id}` - Get applicant details
- `PATCH /applicants/{id}/status` - Update application status
- `PATCH /applicants/{id}/notes` - Update internal notes
- `GET /dashboard/summary` - Get dashboard statistics
- `GET /tracks` - Get available tracks
- `GET /application-statuses` - Get available statuses
- `GET /countries` - Get available countries
- `GET /experience-levels` - Get experience levels
- `POST /session/reset` - Reset sandbox session

## Assumptions Made

1. **Token Storage**: Uses localStorage for token persistence (suitable for this demo; production would use httpOnly cookies)
2. **Session Expiry**: Tokens expire after 1 hour as per API specification
3. **Error Handling**: 401 errors automatically redirect to login page
4. **Responsive Design**: Mobile-first approach with sidebar navigation
5. **State Management**: React Context for auth, TanStack Query for server state
6. **Form Validation**: Client-side validation with Zod schemas

## What Would Be Improved With More Time

1. **Enhanced Authentication**:
   - Implement httpOnly cookie-based token storage for better security
   - Add refresh token mechanism
   - Implement proper session timeout warnings

2. **Performance Optimizations**:
   - Add React.memo for expensive components
   - Implement virtual scrolling for large applicant lists
   - Add image optimization for applicant avatars
   - Implement service worker for offline support

3. **Testing**:
   - Add unit tests with Jest and React Testing Library
   - Add E2E tests with Playwright
   - Add API integration tests

4. **Additional Features**:
   - Export applicant data to CSV/Excel
   - Bulk status updates
   - Email notifications for status changes
   - Advanced analytics and reporting
   - Applicant comparison view
   - Activity audit log

5. **UI/UX Improvements**:
   - Add dark mode support
   - Implement skeleton loading states
   - Add toast notifications for actions
   - Improve accessibility (ARIA labels, keyboard navigation)
   - Add animations and transitions

6. **Code Quality**:
   - Add ESLint and Prettier configurations
   - Implement stricter TypeScript settings
   - Add code coverage reporting
   - Set up CI/CD pipeline

## Build for Production

```bash
npm run build
npm start
```

## Deployment

The application can be deployed to Vercel, Netlify, or any Node.js hosting platform. For Vercel:

```bash
vercel deploy
```

## License

This project was created as part of INFNOVA Technologies' Frontend Internship Practical Challenge.
