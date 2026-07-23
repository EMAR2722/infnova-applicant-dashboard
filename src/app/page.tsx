import { redirect } from 'next/navigation';

export default function Home() {
  // Instant server-side redirect directly to login page
  redirect('/login');
}
