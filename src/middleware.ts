
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { auth } from '@/lib/firebase-admin';
import { getUserProfileOnce } from './lib/user-service';

const i18n = {
    locales: ['en', 'sw', 'es', 'fr', 'de'],
    defaultLocale: 'en',
};

// This function can be marked `async` if using `await` inside
export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // --- i18n Routing ---
    // Check if the pathname is missing a locale
    const pathnameIsMissingLocale = i18n.locales.every(
        (locale) => !pathname.startsWith(`/${locale}/`) && pathname !== `/${locale}`
    );

    // Redirect if there is no locale
    if (pathnameIsMissingLocale) {
        const locale = i18n.defaultLocale;
        return NextResponse.redirect(
            new URL(`/${locale}${pathname.startsWith('/') ? '' : '/'}${pathname}`, request.url)
        );
    }
    
    // If the path is just the locale (e.g., /fr), redirect to the localized homepage with a trailing slash
    const pathLocale = pathname.split('/')[1];
    if (i18n.locales.includes(pathLocale) && pathname === `/${pathLocale}`) {
        return NextResponse.redirect(new URL(`${pathname}/`, request.url));
    }


    // --- Admin Panel Protection ---
    if (request.nextUrl.pathname.endsWith('/admin')) {
        const session = request.cookies.get('session')?.value;
        if (!session) {
            return NextResponse.redirect(new URL('/login', request.url));
        }

        try {
            const decodedToken = await auth.verifySessionCookie(session, true);
            const userProfile = await getUserProfileOnce(decodedToken.uid);

            if (userProfile?.role !== 'admin') {
                // Not an admin, redirect to home
                 return NextResponse.redirect(new URL('/', request.url));
            }
            // User is an admin, allow access
            return NextResponse.next();
        } catch (error) {
            console.error("Session verification failed:", error);
            // Invalid session, redirect to login
            return NextResponse.redirect(new URL('/login', request.url));
        }
    }
    
    return NextResponse.next()
}
 
// See "Matching Paths" below to learn more
export const config = {
  matcher: [
    // Skip all internal paths (_next) and static files
    '/((?!api|_next/static|_next/image|assets|favicon.ico|sw.js).*)',
  ],
}
