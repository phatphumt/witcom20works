import { NextRequest, NextResponse } from 'next/server'

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  const studentId = request.cookies.get('student_id')?.value
  const isAdmin = request.cookies.get('is_admin')?.value === 'true'

  if (pathname === '/') {
    if (!studentId) return NextResponse.redirect(new URL('/login', request.url))
  }

  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    if (!isAdmin) return NextResponse.redirect(new URL('/admin/login', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/', '/admin/:path*'],
}
