// "use client";

// import React from "react";
// import Link from "next/link";
// import { XCircle, RotateCcw, ShoppingBag } from "lucide-react";

// const cancelPage = () => {
//   return (
//     <div className="min-h-screen bg-[#FDF8F5] py-14 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
//       <div className="max-w-xl w-full bg-white rounded-3xl border border-gray-100 p-8 sm:p-10 shadow-sm text-center">
//         {/* Cancel Icon */}
//         <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-[#D92323]">
//           <XCircle className="h-10 w-10" />
//         </div>

//         {/* Badge, Heading & Message */}
//         <span className="inline-block rounded-full bg-red-50 px-3.5 py-1 text-xs font-semibold text-[#D92323] mb-3">
//           Payment Canceled
//         </span>

//         <h1 className="text-3xl font-extrabold text-gray-900 mb-3">
//           Checkout Canceled
//         </h1>

//         <p className="text-sm sm:text-base text-gray-600 leading-relaxed mb-7">
//           Your payment was canceled and no charges were made. Your items are
//           still safe, so you can try again whenever you are ready.
//         </p>

//         {/* Action Buttons */}
//         <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
//           <Link
//             href="/checkout"
//             className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#D92323] hover:bg-[#b81d1d] px-6 py-3 text-sm font-semibold text-white transition"
//           >
//             <RotateCcw className="h-4 w-4" />
//             <span>Try Checkout Again</span>
//           </Link>

//           <Link
//             href="/cart"
//             className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-gray-300 hover:bg-gray-50 px-6 py-3 text-sm font-semibold text-gray-700 transition"
//           >
//             <ShoppingBag className="h-4 w-4 text-[#D92323]" />
//             <span>Back to Cart</span>
//           </Link>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default cancelPage;