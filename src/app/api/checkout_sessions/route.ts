// import { NextResponse } from 'next/server'
// import { headers } from 'next/headers'

// import { stripe } from '@/lib/stripe';

// export async function POST() {
//   try {
//     const headersList = await headers()
//     const origin = headersList.get('origin')

//     // Create Checkout Sessions from body params.
//     const session = await stripe.checkout.sessions.create({
//       line_items: [
//         {
//           // Provide the exact Price ID (for example, price_1234) of the product you want to sell
//           price: '{{PRICE_ID}}',
//           quantity: 1,
//         },
//       ],
//       mode: 'payment',
//       success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
//       // Provide a name (for example, hosted_web_0001) to label this Checkout integration and measure its conversion independently
//       integration_identifier: '{{INTEGRATION_ID}}',
//     });
//     return NextResponse.redirect(session.url, as string, 303)
//   } catch (err) {
//     const error = err instanceof Error ? err : new Error(stripe(err))
//     return NextResponse.json(
//       { error: error.message },
//       { status: 500 }
//     )
//   }
// }




import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { stripe } from '@/lib/stripe';

interface CheckoutCartItem {
  name?: string;
  price?: number;
  quantity?: number;
}

export async function POST(req: NextRequest) {
  try {
    const headersList = await headers();
    const origin =
      headersList.get('origin') ||
      process.env.NEXT_PUBLIC_APP_URL;

    const body = await req.json().catch(() => ({}));
    const items: CheckoutCartItem[] = Array.isArray(body?.items) ? body.items : [];

    if (items.length === 0) {
      return NextResponse.json(
        { error: 'Cart items are required' },
        { status: 400 }
      );
    }

    const lineItems = items.map((item) => ({
      price_data: {
        currency: 'usd',
        product_data: {
          name: item.name || 'PizzaHub Order Item',
        },
        unit_amount: Math.max(50, Math.round(Number(item.price || 0) * 100)),
      },
      quantity: Math.max(1, Number(item.quantity || 1)),
    }));

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: body?.customerEmail || undefined,
      line_items: lineItems,
      success_url: `${origin}/checkout?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout?canceled=true`,
    });

    if (!session.url) {
      return NextResponse.json(
        { error: 'Failed to create Stripe checkout URL' },
        { status: 500 }
      );
    }

    return NextResponse.json({ url: session.url, id: session.id });
  } catch (err) {
    const error =
      err instanceof Error
        ? err
        : new Error(typeof err === 'string' ? err : 'Stripe checkout error');
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}