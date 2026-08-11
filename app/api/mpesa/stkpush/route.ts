import { NextResponse } from 'next/server'
import { stkPush } from '@/lib/mpesa'

type STKRequestBody = {
  phone: string
  amount: number
  orderId: string
}

export async function POST(req: Request) {
  try {
    const body: STKRequestBody =
      await req.json()

    const {
      phone,
      amount,
      orderId,
    } = body

    if (
      !phone ||
      !amount ||
      !orderId
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Missing required fields',
        },
        {
          status: 400,
        }
      )
    }

    const result = await stkPush({
      phone,
      amount,
      orderId,
    })

    const mpesaResponse =
      result.data

    if (
      mpesaResponse.ResponseCode !==
      '0'
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            mpesaResponse.ResponseDescription ||
            'STK Push failed',
          data: mpesaResponse,
        },
        {
          status: 400,
        }
      )
    }

    return NextResponse.json({
      success: true,
      message:
        mpesaResponse.CustomerMessage ||
        'STK Push initiated successfully',
      data: mpesaResponse,
    })
  } catch (error) {
    console.error(
      'STK PUSH ERROR:',
      error
    )

    return NextResponse.json(
      {
        success: false,
        message:
          'Internal server error',
      },
      {
        status: 500,
      }
    )
  }
}













// import { NextResponse } from 'next/server'
// import { stkPush } from '@/lib/mpesa'

// type STKRequestBody = {
//   phone: string
//   amount: number
//   orderId: string
// }

// export async function POST(req: Request) {
//   try {
//     const body: STKRequestBody = await req.json()

//     const { phone, amount, orderId } = body

//     if (!phone || !amount || !orderId) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: 'Missing required fields',
//         },
//         { status: 400 }
//       )
//     }

//     const result = await stkPush({
//       phone,
//       amount,
//       orderId,
//     })

//     // Safaricom successful STK push response
//     if (result.ResponseCode !== '0') {
//       return NextResponse.json(
//         {
//           success: false,
//           message:
//             result.ResponseDescription ||
//             'STK Push failed',
//           data: result,
//         },
//         { status: 400 }
//       )
//     }

//     return NextResponse.json({
//       success: true,
//       message:
//         result.CustomerMessage ||
//         'STK Push sent successfully',
//       data: result,
//     })
//   } catch (error) {
//     console.error('STK PUSH ERROR:', error)

//     return NextResponse.json(
//       {
//         success: false,
//         message: 'Internal server error',
//       },
//       { status: 500 }
//     )
//   }
// }











// import { NextResponse } from 'next/server'
// import { stkPush } from '@/lib/mpesa'

// type STKRequestBody = {
//   phone: string
//   amount: number
//   orderId: string
// }

// export async function POST(req: Request) {
//   try {
//     const body: STKRequestBody = await req.json()

//     const { phone, amount, orderId } = body

//     if (!phone || !amount || !orderId) {
//       return NextResponse.json(
//         { message: 'Missing required fields' },
//         { status: 400 }
//       )
//     }

//     // IMPORTANT:
//     // We send orderId as AccountReference
//     // AND we will match via CheckoutRequestID later (callback fix in next step)

//     const result = await stkPush({
//       phone,
//       amount,
//       orderId,
//     })

//     if (!result.success) {
//       return NextResponse.json(
//         {
//           success: false,
//           message:
//             result.data?.errorMessage ||
//             'STK Push failed',
//           data: result.data,
//         },
//         { status: 400 }
//       )
//     }

//     return NextResponse.json({
//       success: true,
//       message:
//         'STK Push initiated successfully',
//       data: result.data,
//     })
//   } catch (error) {
//     console.error('STK PUSH ERROR:', error)

//     return NextResponse.json(
//       {
//         success: false,
//         message: 'Internal server error',
//       },
//       { status: 500 }
//     )
//   }
// }









// import { NextResponse } from 'next/server'

// type STKRequestBody = {
//   phone: string
//   amount: number
//   orderId: string
// }

// // 🔐 Get Access Token
// async function getAccessToken(): Promise<string> {
//   const auth =
//     Buffer.from(
//       `${process.env.MPESA_CONSUMER_KEY}:${process.env.MPESA_CONSUMER_SECRET}`
//     ).toString('base64')

//   const res = await fetch(
//     'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials',
//     {
//       headers: {
//         Authorization: `Basic ${auth}`,
//       },
//     }
//   )

//   const data: { access_token: string } =
//     await res.json()

//   return data.access_token
// }

// // 📱 Format phone number (2547XXXXXXXX)
// function formatPhone(phone: string): string {
//   if (phone.startsWith('0')) {
//     return '254' + phone.slice(1)
//   }
//   if (phone.startsWith('+')) {
//     return phone.replace('+', '')
//   }
//   return phone
// }

// export async function POST(req: Request) {
//   try {
//     const body: STKRequestBody = await req.json()

//     const { phone, amount, orderId } = body

//     const accessToken = await getAccessToken()

//     const timestamp = new Date()
//       .toISOString()
//       .replace(/[-:TZ.]/g, '')
//       .slice(0, 14)

//     const shortcode = process.env.MPESA_SHORTCODE!
//     const passkey = process.env.MPESA_PASSKEY!

//     const password = Buffer.from(
//       shortcode + passkey + timestamp
//     ).toString('base64')

//     const formattedPhone = formatPhone(phone)

//     const response = await fetch(
//       'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
//       {
//         method: 'POST',
//         headers: {
//           Authorization: `Bearer ${accessToken}`,
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           BusinessShortCode: shortcode,
//           Password: password,
//           Timestamp: timestamp,
//           TransactionType:
//             'CustomerPayBillOnline',
//           Amount: amount,
//           PartyA: formattedPhone,
//           PartyB: shortcode,
//           PhoneNumber: formattedPhone,
//           CallBackURL:
//             process.env.MPESA_CALLBACK_URL,
//           AccountReference: orderId,
//           TransactionDesc: 'Order Payment',
//         }),
//       }
//     )

//     const data = await response.json()

//     console.log('STK PUSH RESPONSE:', data)

//     return NextResponse.json(data)
//   } catch (error: unknown) {
//     console.error('STK PUSH ERROR:', error)

//     return NextResponse.json(
//       { message: 'STK Push failed' },
//       { status: 500 }
//     )
//   }
// }