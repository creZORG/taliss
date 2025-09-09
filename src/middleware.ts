
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { auth } from '@/lib/firebase-admin';
import { getUserProfileOnce } from './lib/user-service';

const i18n = {
    locales: ['en', 'sw', 'es', 'fr', 'de'],
    defaultLocale: 'en',
};

const handleI18nRouting = (request: NextRequest) => {
    if (!i18n) return;

    const { pathname } = request.nextUrl;
    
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

    // If the path is just the locale (e.g., /fr), redirect to the localized homepage
    if (i18n.locales.includes(pathname.substring(1))) {
        return NextResponse.redirect(new URL(`${pathname}/`, request.url));
    }
}


// This function can be marked `async` if using `await` inside
export async function middleware(request: NextRequest) {
    const session = request.cookies.get('session')?.value;

    const i18nResponse = handleI18nRouting(request);
    if(i18nResponse) return i18nResponse;


    if (request.nextUrl.pathname.endsWith('/admin')) {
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
    // Skip all internal paths (_next)
    '/((?!_next|api|.*\\..*).*)',
    // Optional: only run on root (/) URL
    // '/'
  ],
}
