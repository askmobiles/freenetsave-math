// Search list for the box on the math home page: every unit and lesson, built from the pages themselves.
import { searchIndex } from '../lib/nav';
export function GET() {
  return new Response(JSON.stringify(searchIndex()), { headers: { 'Content-Type': 'application/json' } });
}
