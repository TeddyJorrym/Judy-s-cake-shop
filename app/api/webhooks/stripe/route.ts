import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'

import { updateOrderToPaid } from '@/lib/actions/order.actions'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string)

export async function POST(req: NextRequest) {
  const body = await req.text()

  const signature = req.headers.get('stripe-signature')

  if (!signature) {
    return NextResponse.json(
      { message: 'Missing stripe signature' },
      { status: 400 }
    )
  }

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET as string
    )
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : 'Invalid webhook signature',
      },
      { status: 400 }
    )
  }

  if (event.type === 'charge.succeeded') {
    const object = event.data.object as Stripe.Charge

    const orderId = object.metadata?.orderId

    if (!orderId) {
      return NextResponse.json(
        { message: 'Order ID missing from metadata' },
        { status: 400 }
      )
    }

    await updateOrderToPaid({
      orderId,
      paymentResult: {
        id: object.id,
        status: 'COMPLETED',
        email_address: object.billing_details.email || '',
        pricePaid: (object.amount / 100).toFixed(2),
      },
    })

    return NextResponse.json({
      message: 'updateOrderToPaid was successful',
    })
  }

  return NextResponse.json({
    message: 'event is not charge.succeeded',
  })
}




















// import { NextRequest, NextResponse } from 'next/server'
// import Stripe from 'stripe'

// import { updateOrderToPaid } from '@/lib/actions/order.actions'

// const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string)

// export async function POST(req: NextRequest) {
//   const body = await req.text()

//   const signature = req.headers.get('stripe-signature')

//   if (!signature) {
//     return NextResponse.json(
//       { message: 'Missing stripe signature' },
//       { status: 400 }
//     )
//   }

//   let event: Stripe.Event

//   try {
//     event = stripe.webhooks.constructEvent(
//       body,
//       signature,
//       process.env.STRIPE_WEBHOOK_SECRET as string
//     )
//   } catch (error) {
//     return NextResponse.json(
//       {
//         message:
//           error instanceof Error
//             ? error.message
//             : 'Invalid webhook signature',
//       },
//       { status: 400 }
//     )
//   }

//   if (event.type === 'charge.succeeded') {
//     const object = event.data.object as Stripe.Charge

//     const orderId = object.metadata?.orderId

//     if (!orderId) {
//       return NextResponse.json(
//         { message: 'Order ID missing from metadata' },
//         { status: 400 }
//       )
//     }

//     await updateOrderToPaid({
//       orderId,
//       paymentResult: {
//         provider: 'stripe',
//         id: object.id,
//         status: 'COMPLETED',
//         email_address: object.billing_details.email || '',
//         amount: (object.amount / 100).toFixed(2),
//       },
//     })

//     return NextResponse.json({
//       message: 'updateOrderToPaid was successful',
//     })
//   }

//   return NextResponse.json({
//     message: 'event is not charge.succeeded',
//   })
// }











// import { NextRequest, NextResponse } from 'next/server'
// import Stripe from 'stripe'

// import { updateOrderToPaid } from '@/lib/actions/order.actions'

// const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string)

// export async function POST(req: NextRequest) {
//   const event = await stripe.webhooks.constructEvent(
//     await req.text(),
//     req.headers.get('stripe-signature') as string,
//     process.env.STRIPE_WEBHOOK_SECRET as string
//   )
//   if (event.type === 'charge.succeeded') {
//     const { object } = event.data
//     await updateOrderToPaid({
//       orderId: object.metadata.orderId,
//       paymentResult: {
//         id: object.id,
//         status: 'COMPLETED',
//         email_address: object.billing_details.email!,
//         pricePaid: (object.amount / 100).toFixed(),
//       },
//     })
//     return NextResponse.json({
//       message: 'updateOrderToPaid was successful',
//     })
//   }
//   return NextResponse.json({
//     message: 'event is not charge.succeeded',
//   })
// }