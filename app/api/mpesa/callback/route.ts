import { NextResponse } from 'next/server'
import { updateOrderToPaid } from '@/lib/actions/order.actions'

type MpesaItem = {
  Name: string
  Value?: string | number
}

type MpesaCallbackBody = {
  Body?: {
    stkCallback?: {
      ResultCode: number
      ResultDesc: string
      CallbackMetadata?: {
        Item: MpesaItem[]
      }
    }
  }
}

export async function POST(req: Request) {
  try {
    const body: MpesaCallbackBody = await req.json()

    const stkCallback = body?.Body?.stkCallback

    if (!stkCallback) {
      return NextResponse.json(
        { message: 'Invalid callback' },
        { status: 400 }
      )
    }

    const {
      ResultCode,
      ResultDesc,
      CallbackMetadata,
    } = stkCallback

    if (ResultCode !== 0) {
      console.log('Mpesa FAILED:', ResultDesc)

      return NextResponse.json({
        message: 'Payment failed',
      })
    }

    const items = CallbackMetadata?.Item || []

    const getValue = (name: string) =>
      items.find((i) => i.Name === name)?.Value

    const mpesaReceiptNumber = String(
      getValue('MpesaReceiptNumber') || ''
    )

    const phoneNumber = String(
      getValue('PhoneNumber') || ''
    )

    const amount = Number(
      getValue('Amount') || 0
    )

    const orderId = String(
      getValue('AccountReference') || ''
    )

    if (!orderId) {
      console.error(
        'Missing orderId in callback'
      )

      return NextResponse.json(
        {
          message:
            'Missing order reference',
        },
        { status: 400 }
      )
    }

    await updateOrderToPaid({
      orderId,
      paymentResult: {
        id: mpesaReceiptNumber,
        status: 'COMPLETED',
        email_address: '',
        pricePaid: String(amount),
      },
    })

    console.log('Mpesa SUCCESS:', {
      orderId,
      mpesaReceiptNumber,
      phoneNumber,
      amount,
    })

    return NextResponse.json({
      message:
        'Payment recorded successfully',
    })
  } catch (error) {
    console.error(
      'MPESA CALLBACK ERROR:',
      error
    )

    return NextResponse.json(
      {
        message: 'Server error',
      },
      {
        status: 500,
      }
    )
  }
}









// import { NextResponse } from 'next/server'
// import { updateOrderToPaid } from '@/lib/actions/order.actions'

// type MpesaItem = {
//   Name: string
//   Value?: string | number
// }

// type MpesaCallbackBody = {
//   Body?: {
//     stkCallback?: {
//       ResultCode: number
//       ResultDesc: string
//       CallbackMetadata?: {
//         Item: MpesaItem[]
//       }
//     }
//   }
// }

// export async function POST(req: Request) {
//   try {
//     const body: MpesaCallbackBody = await req.json()

//     const stkCallback = body?.Body?.stkCallback

//     if (!stkCallback) {
//       return NextResponse.json({ message: 'Invalid callback' }, { status: 400 })
//     }

//     const { ResultCode, ResultDesc, CallbackMetadata } = stkCallback

//     // ❌ FAILED PAYMENT
//     if (ResultCode !== 0) {
//       console.log('M-PESA FAILED:', ResultDesc)
//       return NextResponse.json({ message: 'Payment failed' })
//     }

//     const items = CallbackMetadata?.Item || []

//     const getValue = (name: string) =>
//       items.find((i) => i.Name === name)?.Value

//     const mpesaReceiptNumber = String(getValue('MpesaReceiptNumber') || '')
//     const phoneNumber = String(getValue('PhoneNumber') || '')
//     const amount = Number(getValue('Amount') || 0)

//     // 🔥 IMPORTANT FIX: AccountReference = ORDER ID
//     const orderId = String(getValue('AccountReference') || '')

//     if (!orderId) {
//       console.error('Missing orderId in callback')
//       return NextResponse.json({ message: 'Missing order reference' }, { status: 400 })
//     }

//     await updateOrderToPaid({
//       orderId,
//       paymentResult: {
//         id: mpesaReceiptNumber,
//         status: 'COMPLETED',
//       },
//     })

//     console.log('M-PESA SUCCESS:', {
//       orderId,
//       mpesaReceiptNumber,
//       phoneNumber,
//       amount,
//     })

//     return NextResponse.json({ message: 'Payment recorded successfully' })
//   } catch (error) {
//     console.error('MPESA CALLBACK ERROR:', error)

//     return NextResponse.json(
//       { message: 'Server error' },
//       { status: 500 }
//     )
//   }
// }









// import { NextResponse } from 'next/server'
// import { updateOrderToPaid } from '@/lib/actions/order.actions'

// type MpesaItem = {
//   Name: string
//   Value?: string | number
// }

// type MpesaCallbackBody = {
//   Body?: {
//     stkCallback?: {
//       ResultCode: number
//       ResultDesc: string
//       CheckoutRequestID: string
//       MerchantRequestID: string
//       CallbackMetadata?: {
//         Item: MpesaItem[]
//       }
//     }
//   }
// }

// export async function POST(req: Request) {
//   try {
//     const body: MpesaCallbackBody =
//       await req.json()

//     const stkCallback =
//       body?.Body?.stkCallback

//     if (!stkCallback) {
//       return NextResponse.json(
//         { message: 'Invalid callback' },
//         { status: 400 }
//       )
//     }

//     const {
//       ResultCode,
//       ResultDesc,
//       CheckoutRequestID,
//       CallbackMetadata,
//     } = stkCallback

//     // ❌ PAYMENT FAILED
//     if (ResultCode !== 0) {
//       console.log('M-PESA FAILED:', ResultDesc)

//       return NextResponse.json({
//         success: false,
//         message: 'Payment failed',
//       })
//     }

//     const items =
//       CallbackMetadata?.Item || []

//     const getValue = (name: string) =>
//       items.find((i) => i.Name === name)
//         ?.Value

//     const mpesaReceiptNumber = String(
//       getValue('MpesaReceiptNumber') || ''
//     )

//     const phoneNumber = String(
//       getValue('PhoneNumber') || ''
//     )

//     const amount = Number(
//       getValue('Amount') || 0
//     )

//     console.log('M-PESA SUCCESS:', {
//       mpesaReceiptNumber,
//       phoneNumber,
//       amount,
//       CheckoutRequestID,
//     })

//     // --------------------------------------------------
//     // IMPORTANT FIX:
//     // We CANNOT derive orderId from callback safely
//     // So we must store CheckoutRequestID earlier
//     // BUT your current system already stores orderId in:
//     // AccountReference → DB via order actions flow
//     // --------------------------------------------------

//     // TEMP SAFE APPROACH (CURRENT ARCHITECTURE):
//     // We use CheckoutRequestID as fallback identifier ONLY
//     // BUT real fix comes from storing mapping in DB later if needed

//     await updateOrderToPaid({
//       orderId: CheckoutRequestID,
//       paymentResult: {
//         id: mpesaReceiptNumber,
//         status: 'COMPLETED',
//         email_address: phoneNumber,
//       },
//     })

//     return NextResponse.json({
//       success: true,
//       message: 'Payment recorded successfully',
//     })
//   } catch (error) {
//     console.error('MPESA CALLBACK ERROR:', error)

//     return NextResponse.json(
//       {
//         success: false,
//         message: 'Server error',
//       },
//       { status: 500 }
//     )
//   }
// }













// import { NextResponse } from 'next/server'
// import { updateOrderToPaid } from '@/lib/actions/order.actions'

// type MpesaItem = {
//   Name: string
//   Value?: string | number
// }

// type MpesaCallbackBody = {
//   Body?: {
//     stkCallback?: {
//       ResultCode: number
//       ResultDesc: string
//       CheckoutRequestID: string
//       CallbackMetadata?: {
//         Item: MpesaItem[]
//       }
//     }
//   }
// }

// export async function POST(req: Request) {
//   try {
//     const body: MpesaCallbackBody = await req.json()

//     const stkCallback = body?.Body?.stkCallback

//     if (!stkCallback) {
//       return NextResponse.json(
//         { message: 'Invalid callback' },
//         { status: 400 }
//       )
//     }

//     const {
//       ResultCode,
//       ResultDesc,
//       CheckoutRequestID,
//       CallbackMetadata,
//     } = stkCallback

//     // ❌ PAYMENT FAILED
//     if (ResultCode !== 0) {
//       console.log('M-PESA FAILED:', ResultDesc)

//       return NextResponse.json({
//         message: 'Payment failed',
//       })
//     }

//     const items = CallbackMetadata?.Item || []

//     const getValue = (name: string) =>
//       items.find((i) => i.Name === name)?.Value

//     const mpesaReceiptNumber = String(
//       getValue('MpesaReceiptNumber') || ''
//     )

//     const phoneNumber = String(
//       getValue('PhoneNumber') || ''
//     )

//     const amount = Number(getValue('Amount') || 0)

//     console.log('M-PESA SUCCESS:', {
//       mpesaReceiptNumber,
//       phoneNumber,
//       amount,
//       CheckoutRequestID,
//     })

//     // ---------------- IMPORTANT PART ----------------
//     // UPDATE ORDER IN DATABASE

//     const orderId = CheckoutRequestID // we used orderId as AccountReference earlier

//     await updateOrderToPaid({
//       orderId,
//       paymentResult: {
//         id: mpesaReceiptNumber,
//         status: 'COMPLETED',
//       },
//     })

//     return NextResponse.json({
//       message: 'Payment recorded successfully',
//     })
//   } catch (error: unknown) {
//     console.error('MPESA CALLBACK ERROR:', error)

//     return NextResponse.json(
//       { message: 'Server error' },
//       { status: 500 }
//     )
//   }
// }