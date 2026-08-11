import axios from 'axios'

async function getAccessToken() {
  const consumerKey =
    process.env.MPESA_CONSUMER_KEY!

  const consumerSecret =
    process.env.MPESA_CONSUMER_SECRET!

  const auth = Buffer.from(
    `${consumerKey}:${consumerSecret}`
  ).toString('base64')

  const response = await axios.get(
    'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials',
    {
      headers: {
        Authorization: `Basic ${auth}`,
      },
    }
  )

  return response.data.access_token as string
}

function formatPhone(phone: string) {
  if (!phone) return phone

  phone = phone.trim()

  if (phone.startsWith('+254')) {
    return phone.substring(1)
  }

  if (phone.startsWith('0')) {
    return `254${phone.substring(1)}`
  }

  if (phone.startsWith('254')) {
    return phone
  }

  return phone
}

export async function stkPush({
  phone,
  amount,
  orderId,
}: {
  phone: string
  amount: number
  orderId: string
}) {
  const token =
    await getAccessToken()

  const shortcode =
    process.env.MPESA_SHORTCODE!

  const passkey =
    process.env.MPESA_PASSKEY!

  const callbackUrl =
    process.env.MPESA_CALLBACK_URL!

  const timestamp = new Date()
    .toISOString()
    .replace(/[-T:.Z]/g, '')
    .slice(0, 14)

  const password = Buffer.from(
    `${shortcode}${passkey}${timestamp}`
  ).toString('base64')

  const payload = {
    BusinessShortCode: shortcode,
    Password: password,
    Timestamp: timestamp,
    TransactionType:
      'CustomerPayBillOnline',
    Amount: Math.round(amount),
    PartyA: formatPhone(phone),
    PartyB: shortcode,
    PhoneNumber: formatPhone(phone),
    CallBackURL: callbackUrl,
    AccountReference: orderId,
    TransactionDesc: `Order ${orderId}`,
  }

  const response = await axios.post(
    'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
    payload,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type':
          'application/json',
      },
    }
  )

  return {
    success: true,
    data: response.data,
  }
}










// import axios from 'axios'

// async function getAccessToken() {
//   const consumerKey =
//     process.env.MPESA_CONSUMER_KEY!

//   const consumerSecret =
//     process.env.MPESA_CONSUMER_SECRET!

//   const auth = Buffer.from(
//     `${consumerKey}:${consumerSecret}`
//   ).toString('base64')

//   const response = await axios.get(
//     'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials',
//     {
//       headers: {
//         Authorization: `Basic ${auth}`,
//       },
//     }
//   )

//   return response.data
//     .access_token as string
// }

// function formatPhone(phone: string) {
//   if (!phone) return phone

//   phone = phone.trim()

//   if (phone.startsWith('+254')) {
//     return phone.substring(1)
//   }

//   if (phone.startsWith('0')) {
//     return `254${phone.substring(1)}`
//   }

//   if (phone.startsWith('254')) {
//     return phone
//   }

//   return phone
// }

// export async function stkPush({
//   phone,
//   amount,
//   orderId,
// }: {
//   phone: string
//   amount: number
//   orderId: string
// }) {
//   const token =
//     await getAccessToken()

//   const shortcode =
//     process.env.MPESA_SHORTCODE!

//   const passkey =
//     process.env.MPESA_PASSKEY!

//   const callbackUrl =
//     process.env.MPESA_CALLBACK_URL!

//   const timestamp = new Date()
//     .toISOString()
//     .replace(/[-T:.Z]/g, '')
//     .slice(0, 14)

//   const password = Buffer.from(
//     `${shortcode}${passkey}${timestamp}`
//   ).toString('base64')

//   const payload = {
//     BusinessShortCode: shortcode,
//     Password: password,
//     Timestamp: timestamp,
//     TransactionType:
//       'CustomerPayBillOnline',
//     Amount: Math.round(amount),
//     PartyA: formatPhone(phone),
//     PartyB: shortcode,
//     PhoneNumber: formatPhone(phone),
//     CallBackURL: callbackUrl,
//     AccountReference: orderId,
//     TransactionDesc: `Order ${orderId}`,
//   }

//   const response = await axios.post(
//     'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
//     payload,
//     {
//       headers: {
//         Authorization: `Bearer ${token}`,
//         'Content-Type':
//           'application/json',
//       },
//     }
//   )

//   return {
//     success: true,
//     data: response.data,
//   }
// }












// import axios from 'axios'

// async function getAccessToken() {
//   const consumerKey =
//     process.env.MPESA_CONSUMER_KEY!

//   const consumerSecret =
//     process.env.MPESA_CONSUMER_SECRET!

//   const auth = Buffer.from(
//     `${consumerKey}:${consumerSecret}`
//   ).toString('base64')

//   const response = await axios.get(
//     'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials',
//     {
//       headers: {
//         Authorization: `Basic ${auth}`,
//       },
//     }
//   )

//   return response.data.access_token as string
// }

// function formatPhone(phone: string) {
//   if (!phone) return phone

//   phone = phone.trim()

//   if (phone.startsWith('0')) {
//     return `+254${phone.substring(1)}`
//   }

//   if (phone.startsWith('+')) {
//     return phone.substring(1)
//   }

//   return phone
// }

// export async function stkPush({
//   phone,
//   amount,
//   orderId,
// }: {
//   phone: string
//   amount: number
//   orderId: string
// }) {
//   const token = await getAccessToken()

//   const shortcode =
//     process.env.MPESA_SHORTCODE!

//   const passkey =
//     process.env.MPESA_PASSKEY!

//   const callbackUrl =
//     process.env.MPESA_CALLBACK_URL!

//   const timestamp = new Date()
//     .toISOString()
//     .replace(/[-T:.Z]/g, '')
//     .slice(0, 14)

//   const password = Buffer.from(
//     `${shortcode}${passkey}${timestamp}`
//   ).toString('base64')

//   const payload = {
//     BusinessShortCode: shortcode,
//     Password: password,
//     Timestamp: timestamp,
//     TransactionType:
//       'CustomerPayBillOnline',
//     Amount: Math.round(amount),
//     PartyA: formatPhone(phone),
//     PartyB: shortcode,
//     PhoneNumber: formatPhone(phone),
//     CallBackURL: callbackUrl,
//     AccountReference: orderId,
//     TransactionDesc: `Order ${orderId}`,
//   }

//   const response = await axios.post(
//     'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
//     payload,
//     {
//       headers: {
//         Authorization: `Bearer ${token}`,
//         'Content-Type':
//           'application/json',
//       },
//     }
//   )

//   return response.data
// }



















// import axios from 'axios'

// async function getAccessToken() {
//   const consumerKey = process.env.MPESA_CONSUMER_KEY!
//   const consumerSecret = process.env.MPESA_CONSUMER_SECRET!

//   const auth = Buffer.from(
//     `${consumerKey}:${consumerSecret}`
//   ).toString('base64')

//   const response = await axios.get(
//     'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials',
//     {
//       headers: {
//         Authorization: `Basic ${auth}`,
//       },
//     }
//   )

//   return response.data.access_token as string
// }

// function formatPhone(phone: string) {
//   if (!phone) return phone

//   phone = phone.trim()

//   if (phone.startsWith('0')) return '254' + phone.substring(1)
//   if (phone.startsWith('+')) return phone.substring(1)

//   return phone
// }

// export async function stkPush({
//   phone,
//   amount,
//   orderId,
// }: {
//   phone: string
//   amount: number
//   orderId: string
// }) {
//   const token = await getAccessToken()

//   const shortcode = process.env.MPESA_SHORTCODE!
//   const passkey = process.env.MPESA_PASSKEY!
//   const callbackUrl = process.env.MPESA_CALLBACK_URL!

//   const timestamp = new Date()
//     .toISOString()
//     .replace(/[-T:.Z]/g, '')
//     .slice(0, 14)

//   const password = Buffer.from(
//     `${shortcode}${passkey}${timestamp}`
//   ).toString('base64')

//   const payload = {
//     BusinessShortCode: shortcode,
//     Password: password,
//     Timestamp: timestamp,
//     TransactionType: 'CustomerPayBillOnline',
//     Amount: Math.round(amount),
//     PartyA: formatPhone(phone),
//     PartyB: shortcode,
//     PhoneNumber: formatPhone(phone),
//     CallBackURL: callbackUrl,
//     AccountReference: orderId,
//     TransactionDesc: `Order ${orderId}`,
//   }

//   const response = await axios.post(
//     'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
//     payload,
//     {
//       headers: {
//         Authorization: `Bearer ${token}`,
//         'Content-Type': 'application/json',
//       },
//     }
//   )

//   return response.data
// }











// import axios from 'axios'

// const baseUrl =
//   'https://sandbox.safaricom.co.ke'

// // ---------------- ACCESS TOKEN ----------------
// async function getAccessToken() {
//   const consumerKey =
//     process.env.MPESA_CONSUMER_KEY!

//   const consumerSecret =
//     process.env.MPESA_CONSUMER_SECRET!

//   const auth = Buffer.from(
//     `${consumerKey}:${consumerSecret}`
//   ).toString('base64')

//   const response = await axios.get(
//     `${baseUrl}/oauth/v1/generate?grant_type=client_credentials`,
//     {
//       headers: {
//         Authorization: `Basic ${auth}`,
//       },
//     }
//   )

//   return response.data.access_token as string
// }

// // ---------------- FORMAT PHONE ----------------
// export function formatPhone(
//   phone: string
// ) {
//   let formatted = phone.trim()

//   if (formatted.startsWith('0')) {
//     formatted =
//       '254' + formatted.substring(1)
//   }

//   if (formatted.startsWith('+')) {
//     formatted = formatted.substring(1)
//   }

//   return formatted
// }

// // ---------------- TIMESTAMP ----------------
// function getTimestamp() {
//   return new Date()
//     .toISOString()
//     .replace(/[-T:.Z]/g, '')
//     .slice(0, 14)
// }

// // ---------------- PASSWORD ----------------
// function generatePassword(
//   shortcode: string,
//   passkey: string,
//   timestamp: string
// ) {
//   return Buffer.from(
//     `${shortcode}${passkey}${timestamp}`
//   ).toString('base64')
// }

// // ---------------- STK PUSH ----------------
// export async function stkPush({
//   phone,
//   amount,
//   orderId,
// }: {
//   phone: string
//   amount: number
//   orderId: string
// }) {
//   const token = await getAccessToken()

//   const shortcode =
//     process.env.MPESA_SHORTCODE!

//   const passkey =
//     process.env.MPESA_PASSKEY!

//   const callbackUrl =
//     process.env.MPESA_CALLBACK_URL!

//   const timestamp = getTimestamp()

//   const password = generatePassword(
//     shortcode,
//     passkey,
//     timestamp
//   )

//   const formattedPhone =
//     formatPhone(phone)

//   const payload = {
//     BusinessShortCode: shortcode,

//     Password: password,

//     Timestamp: timestamp,

//     TransactionType:
//       'CustomerPayBillOnline',

//     Amount: Math.round(amount),

//     PartyA: formattedPhone,

//     PartyB: shortcode,

//     PhoneNumber: formattedPhone,

//     CallBackURL: callbackUrl,

//     AccountReference: orderId,

//     TransactionDesc: `Order ${orderId}`,
//   }

//   const response = await axios.post(
//     `${baseUrl}/mpesa/stkpush/v1/processrequest`,
//     payload,
//     {
//       headers: {
//         Authorization: `Bearer ${token}`,
//         'Content-Type': 'application/json',
//       },
//     }
//   )

//   return {
//     success:
//       response.data.ResponseCode === '0',

//     data: response.data,
//   }
// }



















// import axios from 'axios'

// // M-Pesa OAuth token (required before every request)
// async function getAccessToken() {
//   const consumerKey = process.env.MPESA_CONSUMER_KEY!
//   const consumerSecret = process.env.MPESA_CONSUMER_SECRET!

//   const auth = Buffer.from(
//     `${consumerKey}:${consumerSecret}`
//   ).toString('base64')

//   const response = await axios.get(
//     'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials',
//     {
//       headers: {
//         Authorization: `Basic ${auth}`,
//       },
//     }
//   )

//   return response.data.access_token as string
// }

// // Format phone number to 2547XXXXXXXX
// function formatPhone(phone: string) {
//   if (phone.startsWith('0')) {
//     return '254' + phone.substring(1)
//   }

//   if (phone.startsWith('+')) {
//     return phone.substring(1)
//   }

//   return phone
// }

// // STK Push (this triggers the phone popup)
// export async function stkPush({
//   phone,
//   amount,
//   orderId,
// }: {
//   phone: string
//   amount: number
//   orderId: string
// }) {
//   const token = await getAccessToken()

//   const shortcode = process.env.MPESA_SHORTCODE!
//   const passkey = process.env.MPESA_PASSKEY!
//   const callbackUrl = process.env.MPESA_CALLBACK_URL!

//   const timestamp = new Date()
//     .toISOString()
//     .replace(/[-T:.Z]/g, '')
//     .slice(0, 14)

//   const password = Buffer.from(
//     `${shortcode}${passkey}${timestamp}`
//   ).toString('base64')

//   const payload = {
//     BusinessShortCode: shortcode,
//     Password: password,
//     Timestamp: timestamp,
//     TransactionType: 'CustomerPayBillOnline',
//     Amount: Math.round(amount),
//     PartyA: formatPhone(phone),
//     PartyB: shortcode,
//     PhoneNumber: formatPhone(phone),
//     CallBackURL: callbackUrl,
//     AccountReference: orderId,
//     TransactionDesc: `Order ${orderId}`,
//   }

//   const response = await axios.post(
//     'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
//     payload,
//     {
//       headers: {
//         Authorization: `Bearer ${token}`,
//         'Content-Type': 'application/json',
//       },
//     }
//   )

//   return response.data
// }