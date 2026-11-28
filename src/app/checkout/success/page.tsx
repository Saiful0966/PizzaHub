// "use client";

// import React, { Suspense } from "react";
// import Link from "next/link";
// import { useSearchParams } from "next/navigation";
// import { CheckCircle2, ArrowRight, UtensilsCrossed, Receipt } from "lucide-react";

// function CheckOutSuccessContent() {
//   const searchParams = useSearchParams();
//   const sessionId = searchParams.get("session_id");

//   return (
//     <div className="min-h-screen bg-[#FDF8F5] py-14 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
//       <div className="max-w-xl w-full bg-white rounded-3xl border border-gray-100 p-8 sm:p-10 shadow-sm text-center">
//         {/* Success Icon */}
//         <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-[#D92323]">
//           <CheckCircle2 className="h-10 w-10" />
//         </div>

//         {/* Heading & Message */}
//         <span className="inline-block rounded-full bg-red-50 px-3.5 py-1 text-xs font-semibold text-[#D92323] mb-3">
//           Payment Successful
//         </span>

//         <h1 className="text-3xl font-extrabold text-gray-900 mb-3">
//           Checkout Successful!
//         </h1>

//         <p className="text-sm sm:text-base text-gray-600 leading-relaxed mb-6">
//           Thank you for your purchase. Your payment has been received and your
//           fresh pizza order is being prepared.
//         </p>

//         {/* Optional Stripe Session Reference */}
//         {sessionId && (
//           <div className="mb-7 rounded-2xl bg-[#FDF8F5] border border-red-100/80 px-4 py-3 text-left">
//             <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 mb-1">
//               <Receipt className="h-3.5 w-3.5 text-[#D92323]" />
//               <span>Transaction Session ID</span>
//             </div>
//             <p className="text-xs font-mono text-gray-800 break-all">
//               {sessionId}
//             </p>
//           </div>
//         )}

//         {/* Action Buttons */}
//         <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
//           <Link
//             href="/dashboard"
//             className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#D92323] hover:bg-[#b81d1d] px-6 py-3 text-sm font-semibold text-white transition"
//           >
//             <span>Go to Dashboard</span>
//             <ArrowRight className="h-4 w-4" />
//           </Link>

//           <Link
//             href="/browse-menu"
//             className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-gray-300 hover:bg-gray-50 px-6 py-3 text-sm font-semibold text-gray-700 transition"
//           >
//             <UtensilsCrossed className="h-4 w-4 text-[#D92323]" />
//             <span>Browse More Menu</span>
//           </Link>
//         </div>
//       </div>
//     </div>
//   );
// }

// const CheckOutSuccessPage = () => {
//   return (
//     <Suspense
//       fallback={
//         <div className="min-h-screen bg-[#FDF8F5] py-14 px-4 flex items-center justify-center text-sm text-gray-500">
//           Loading confirmation...
//         </div>
//       }
//     >
//       <CheckOutSuccessContent />
//     </Suspense>
//   );
// };

// export default CheckOutSuccessPage;