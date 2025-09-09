
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const i18n = {
    locales: ['en', 'sw', 'es', 'fr', 'de'],
    defaultLocale: 'en',
};

// This function can be marked `async` if using `await` inside
export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // --- i18n Routing ---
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
    // Note: Full verification is now handled on the page/layout level
    // The middleware just does a basic check for the session cookie.
    if (request.nextUrl.pathname.startsWith('/admin')) {
        const session = request.cookies.get('session')?.value;
        if (!session) {
            // Redirect to login but preserve the original destination
            const url = request.nextUrl.clone()
            url.pathname = '/login'
            return NextResponse.redirect(url)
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
