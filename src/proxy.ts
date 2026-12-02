// import { NextResponse } from 'next/server'
// import type { NextRequest } from 'next/server'
// import { auth } from './lib/auth'
// import { headers } from 'next/headers'

// // This function can be marked `async` if using `await` inside
// export async function proxy(request: NextRequest) {


//     const session = await auth.api.getSession({
//         headers: await headers()
//     })


//    const user = session?.user

//    if(!user) { 
//     return NextResponse.redirect(new URL('/signup', request.url))
//      }
// }

// export const config = {
// //   matcher: '/about/:path*',  
//   matcher: ['/checkout', "/dashboard", "/dashboard/orders", "/dashboard/favorites", "/dashboard/profile",
//     "/cart", "/dashboard", "/dashboard/add-item", "/dashboard/my-menu", "/customer-orders",  "/dashboard/subscription", "/dashboard/my-profile",
//      "/dashboard/users",   "/dashboard/menu-approvals",  "/dashboard/transactions",  "/dashboard/settings",

//   ]
// }


import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  const sessionCookie =
    request.cookies.get("better-auth.session_token")?.value ||
    request.cookies.get("__Secure-better-auth.session_token")?.value;

  if (!sessionCookie) {
    return NextResponse.redirect(new URL("/signin", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/checkout",
    "/cart",
    "/dashboard",
    "/dashboard/:path*",
    "/customer-orders",
  ],
};