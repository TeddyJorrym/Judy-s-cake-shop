'use server'

import { signIn, signOut } from '@/auth'
import db from '@/db/drizzle'
import { users } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { hashSync } from 'bcrypt-ts-edge'

import {
  signInFormSchema,
  signUpFormSchema,
  updateProfileSchema,
  updateUserSchema,
  shippingAddressSchema,
} from '../validator'

import { formatError } from '../utils'
import { isRedirectError } from 'next/dist/client/components/redirect-error'

/* ----------------------
   TYPES (IMPORTANT FIX)
---------------------- */
type ActionState = {
  success: boolean
  message: string
}

/* ----------------------
   SIGN UP
---------------------- */
export async function signUp(
  _: unknown,
  formData: FormData
): Promise<ActionState> {
  try {
    const data = signUpFormSchema.parse({
      name: formData.get('name'),
      email: formData.get('email'),
      password: formData.get('password'),
      confirmPassword: formData.get('confirmPassword'),
    })

    const existing = await db.query.users.findFirst({
      where: eq(users.email, data.email),
    })

    if (existing) {
      return { success: false, message: 'Email already exists' }
    }

    await db.insert(users).values({
      id: crypto.randomUUID(),
      name: data.name,
      email: data.email,
      password: hashSync(data.password, 10),
    })

    await signIn('credentials', {
      email: data.email,
      password: data.password,
    })

    return { success: true, message: 'Account created successfully' }
  } catch (error) {
    if (isRedirectError(error)) throw error
    return { success: false, message: formatError(error) }
  }
}

/* ----------------------
   SIGN IN (FIXED)
---------------------- */
export async function signInWithCredentials(
  _: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const data = signInFormSchema.parse({
      email: formData.get('email'),
      password: formData.get('password'),
    })

    await signIn('credentials', data)

    return {
      success: true,
      message: 'Signed in successfully',
    }
  } catch (error) {
    return {
      success: false,
      message: formatError(error),
    }
  }
}

/* ----------------------
   EMAIL SIGN IN
---------------------- */
export async function SignInWithEmail(
  _: unknown,
  formData: FormData
): Promise<ActionState> {
  const email = formData.get('email')

  if (!email) {
    return { success: false, message: 'Email required' }
  }

  await signIn('email', { email: email.toString() })

  return { success: true, message: 'Email sent' }
}

/* ----------------------
   GOOGLE SIGN IN
---------------------- */
export async function SignInWithGoogle(): Promise<void> {
  await signIn('google')
}

/* ----------------------
   SIGN OUT
---------------------- */
export const SignOut = async () => {
  await signOut({ redirectTo: '/' })
}

/* ----------------------
   GET USER
---------------------- */
export async function getUserById(userId: string) {
  const user = await db.query.users.findFirst({
    where: eq(users.id, userId),
  })

  if (!user) throw new Error('User not found')

  return user
}

/* ----------------------
   UPDATE PROFILE
---------------------- */
export async function updateProfile(
  data: unknown
): Promise<ActionState> {
  try {
    const parsed = updateProfileSchema.parse(data)

    await db
      .update(users)
      .set({
        name: parsed.name,
        email: parsed.email,
      })
      .where(eq(users.email, parsed.email))

    return { success: true, message: 'Profile updated' }
  } catch (error) {
    return { success: false, message: formatError(error) }
  }
}

/* ----------------------
   UPDATE USER (ADMIN)
---------------------- */
export async function updateUser(data: unknown): Promise<ActionState> {
  try {
    const parsed = updateUserSchema.parse(data)

    await db
      .update(users)
      .set({
        name: parsed.name,
        role: parsed.role,
      })
      .where(eq(users.id, parsed.id))

    return { success: true, message: 'User updated successfully' }
  } catch (error) {
    return { success: false, message: formatError(error) }
  }
}

/* ----------------------
   UPDATE ADDRESS
---------------------- */
export async function updateUserAddress(
  data: unknown
): Promise<ActionState> {
  try {
    const parsed = shippingAddressSchema.parse(data)

    const session = await import('@/auth').then((m) => m.auth())
    const userId = session?.user?.id

    if (!userId) {
      return { success: false, message: 'Not authenticated' }
    }

    await db
      .update(users)
      .set({ address: parsed })
      .where(eq(users.id, userId))

    return { success: true, message: 'Address updated' }
  } catch (error) {
    return { success: false, message: formatError(error) }
  }
}

/* ----------------------
   UPDATE PAYMENT METHOD
---------------------- */
export async function updateUserPaymentMethod(
  data: { type: string }
): Promise<ActionState> {
  try {
    const session = await import('@/auth').then((m) => m.auth())
    const userId = session?.user?.id

    if (!userId) {
      return { success: false, message: 'Not authenticated' }
    }

    await db
      .update(users)
      .set({ paymentMethod: data.type })
      .where(eq(users.id, userId))

    return { success: true, message: 'Payment method updated' }
  } catch (error) {
    return { success: false, message: formatError(error) }
  }
}

/* ----------------------
   ADMIN USERS
---------------------- */
export async function getAllUsers({ page = 1 }: { page: number }) {
  const limit = 10
  const offset = (page - 1) * limit

  const data = await db.query.users.findMany({
    limit,
    offset,
  })

  const total = await db.query.users.findMany()

  return {
    data,
    totalPages: Math.ceil(total.length / limit),
  }
}








// 'use server'

// import { signIn, signOut } from '@/auth'
// import db from '@/db/drizzle'
// import { users } from '@/db/schema'
// // import { carts } from '@/db/schema'
// import { eq } from 'drizzle-orm'
// import { hashSync } from 'bcrypt-ts-edge'

// import {
//   signInFormSchema,
//   signUpFormSchema,
//   updateProfileSchema,
//   updateUserSchema,
//   shippingAddressSchema,
// } from '../validator'

// import { formatError } from '../utils'
// import { isRedirectError } from 'next/dist/client/components/redirect-error'

// // ----------------------
// // SIGN UP
// // ----------------------
// export async function signUp(_: unknown, formData: FormData) {
//   try {
//     const data = signUpFormSchema.parse({
//       name: formData.get('name'),
//       email: formData.get('email'),
//       password: formData.get('password'),
//       confirmPassword: formData.get('confirmPassword'),
//     })

//     const existing = await db.query.users.findFirst({
//       where: eq(users.email, data.email),
//     })

//     if (existing) {
//       return { success: false, message: 'Email already exists' }
//     }

//     await db.insert(users).values({
//       id: crypto.randomUUID(),
//       name: data.name,
//       email: data.email,
//       password: hashSync(data.password, 10),
//     })

//     await signIn('credentials', {
//       email: data.email,
//       password: data.password,
//     })

//     return { success: true, message: 'Account created successfully' }
//   } catch (error) {
//     if (isRedirectError(error)) throw error
//     return { success: false, message: formatError(error) }
//   }
// }

// // ----------------------
// // SIGN IN (credentials form action)
// // ----------------------
// export async function signInWithCredentials(formData: FormData) {
//   const data = signInFormSchema.parse({
//     email: formData.get('email'),
//     password: formData.get('password'),
//   })

//   await signIn('credentials', data)
// }

// // ----------------------
// // PLACEHOLDERS FOR UI COMPATIBILITY
// // ----------------------

// // Email sign-in (if you use email provider form)
// export async function SignInWithEmail(_: unknown, formData: FormData) {
//   const email = formData.get('email')

//   if (!email) {
//     return { success: false, message: 'Email required' }
//   }

//   // NextAuth email provider handles actual flow
//   await signIn('email', { email: email.toString() })

//   return { success: true, message: 'Email sent' }
// }

// // Google sign-in
// export async function SignInWithGoogle() {
//   await signIn('google')
// }

// // ----------------------
// // SIGN OUT
// // ----------------------
// export const SignOut = async () => {
//   await signOut({ redirectTo: '/' })
// }

// // ----------------------
// // USER FETCH
// // ----------------------
// export async function getUserById(userId: string) {
//   const user = await db.query.users.findFirst({
//     where: eq(users.id, userId),
//   })

//   if (!user) throw new Error('User not found')

//   return user
// }

// // ----------------------
// // UPDATE PROFILE (FIXED)
// // ----------------------
// export async function updateProfile(data: unknown) {
//   try {
//     const parsed = updateProfileSchema.parse(data)

//     await db
//       .update(users)
//       .set({
//         name: parsed.name,
//         email: parsed.email,
//       })
//       .where(eq(users.email, parsed.email))

//     return { success: true, message: 'Profile updated' }
//   } catch (error) {
//     return { success: false, message: formatError(error) }
//   }
// }

// // ----------------------
// // UPDATE USER (ADMIN)
// // ----------------------
// export async function updateUser(data: unknown) {
//   try {
//     const parsed = updateUserSchema.parse(data)

//     await db
//       .update(users)
//       .set({
//         name: parsed.name,
//         role: parsed.role,
//       })
//       .where(eq(users.id, parsed.id))

//     return { success: true, message: 'User updated successfully' }
//   } catch (error) {
//     return { success: false, message: formatError(error) }
//   }
// }

// // ----------------------
// // UPDATE ADDRESS
// // ----------------------
// export async function updateUserAddress(data: unknown) {
//   try {
//     const parsed = shippingAddressSchema.parse(data)

//     const session = await import('@/auth').then((m) => m.auth())
//     const userId = session?.user?.id

//     if (!userId) {
//       return { success: false, message: 'Not authenticated' }
//     }

//     await db
//       .update(users)
//       .set({
//         address: parsed,
//       })
//       .where(eq(users.id, userId))

//     return { success: true, message: 'Address updated' }
//   } catch (error) {
//     return { success: false, message: formatError(error) }
//   }
// }

// // ----------------------
// // UPDATE PAYMENT METHOD
// // ----------------------
// export async function updateUserPaymentMethod(data: { type: string }) {
//   try {
//     const session = await import('@/auth').then((m) => m.auth())
//     const userId = session?.user?.id

//     if (!userId) {
//       return { success: false, message: 'Not authenticated' }
//     }

//     await db
//       .update(users)
//       .set({
//         paymentMethod: data.type,
//       })
//       .where(eq(users.id, userId))

//     return { success: true, message: 'Payment method updated' }
//   } catch (error) {
//     return { success: false, message: formatError(error) }
//   }
// }

// // ----------------------
// // ADMIN: GET ALL USERS
// // ----------------------
// export async function getAllUsers({ page = 1 }: { page: number }) {
//   const limit = 10
//   const offset = (page - 1) * limit

//   const data = await db.query.users.findMany({
//     limit,
//     offset,
//   })

//   const total = await db.query.users.findMany()

//   return {
//     data,
//     totalPages: Math.ceil(total.length / limit),
//   }
// }
















// 'use server'

// import { signIn, signOut } from '@/auth'

// import { hashSync } from 'bcrypt-ts-edge'
// import db from '@/db/drizzle'
// import { users } from '@/db/schema'
// import { eq } from 'drizzle-orm'

// import { signInFormSchema, signUpFormSchema } from '../validator'
// import { formatError } from '../utils'
// import { isRedirectError } from 'next/dist/client/components/redirect-error'

// // ----------------------
// // SIGN UP (FIXED)
// // ----------------------
// export async function signUp(_: unknown, formData: FormData) {
//   try {
//     const data = signUpFormSchema.parse({
//       name: formData.get('name'),
//       email: formData.get('email'),
//       password: formData.get('password'),
//       confirmPassword: formData.get('confirmPassword'),
//     })

//     const existing = await db.query.users.findFirst({
//       where: eq(users.email, data.email),
//     })

//     if (existing) {
//       return {
//         success: false,
//         message: 'Email already exists',
//       }
//     }

//     // ❗ IMPORTANT FIX:
//     // Let DB defaults handle role + timestamps
//     await db.insert(users).values({
//       id: crypto.randomUUID(),
//       name: data.name,
//       email: data.email,
//       password: hashSync(data.password, 10),
//     })

//     await signIn('credentials', {
//       email: data.email,
//       password: data.password,
//     })

//     return {
//       success: true,
//       message: 'Account created successfully',
//     }
//   } catch (error) {
//     if (isRedirectError(error)) throw error

//     return {
//       success: false,
//       message: formatError(error),
//     }
//   }
// }

// // ----------------------
// // SIGN IN
// // ----------------------
// export async function signInWithCredentials(
//   _: unknown,
//   formData: FormData
// ) {
//   try {
//     const data = signInFormSchema.parse({
//       email: formData.get('email'),
//       password: formData.get('password'),
//     })

//     await signIn('credentials', data)

//     return {
//       success: true,
//       message: 'Signed in',
//     }
//   } catch {
//     return {
//       success: false,
//       message: 'Invalid credentials',
//     }
//   }
// }

// // ----------------------
// // SIGN OUT (FIXED)
// // ----------------------
// export const SignOut = async () => {
//   await signOut({
//     redirectTo: '/', // IMPORTANT FIX FOR NEXTAUTH v5 behavior
//   })
// }

// // ----------------------
// // USER FETCH (KEEP ONLY USED)
// // ----------------------
// export async function getUserById(userId: string) {
//   const user = await db.query.users.findFirst({
//     where: eq(users.id, userId),
//   })

//   if (!user) throw new Error('User not found')

//   return user
// }













// 'use server'

// import { isRedirectError } from 'next/dist/client/components/redirect-error'

// import { auth, signIn, signOut } from '@/auth'

// import {
//   paymentMethodSchema,
//   shippingAddressSchema,
//   signInFormSchema,
//   signUpFormSchema,
//   updateUserSchema,
// } from '../validator'

// import { formatError } from '../utils'

// import { hashSync } from 'bcrypt-ts-edge'

// import db from '@/db/drizzle'

// import { users } from '@/db/schema'

// import { ShippingAddress } from '@/types'

// import { count, desc, eq } from 'drizzle-orm'

// import { revalidatePath } from 'next/cache'

// import { z } from 'zod'

// import { PAGE_SIZE } from '../constants'

// // USER
// export async function signUp(
//   prevState: unknown,
//   formData: FormData
// ) {
//   try {
//     const user = signUpFormSchema.parse({
//       name: formData.get('name'),
//       email: formData.get('email'),
//       confirmPassword: formData.get('confirmPassword'),
//       password: formData.get('password'),
//     })

//     const values = {
//       id: crypto.randomUUID(),
//       ...user,
//       password: hashSync(user.password, 10),
//     }

//     await db.insert(users).values(values)

//     await signIn('credentials', {
//       email: user.email,
//       password: user.password,
//     })

//     return {
//       success: true,
//       message: 'User created successfully',
//     }
//   } catch (error) {
//     if (isRedirectError(error)) {
//       throw error
//     }

//     return {
//       success: false,
//       message: formatError(error).includes(
//         'duplicate key value violates unique constraint "user_email_idx"'
//       )
//         ? 'Email is already exist'
//         : formatError(error),
//     }
//   }
// }

// export async function signInWithCredentials(
//   prevState: unknown,
//   formData: FormData
// ) {
//   try {
//     const user = signInFormSchema.parse({
//       email: formData.get('email'),
//       password: formData.get('password'),
//     })

//     await signIn('credentials', user)

//     return {
//       success: true,
//       message: 'Sign in successfully',
//     }
//   } catch (error) {
//     if (isRedirectError(error)) {
//       throw error
//     }

//     return {
//       success: false,
//       message: 'Invalid email or password',
//     }
//   }
// }

// export const SignInWithEmail = async (
//   formData: FormData
// ) => {
//   await signIn('email', {
//     email: formData.get('email'),
//   })
// }

// export const SignInWithGoogle = async () => {
//   await signIn('google')
// }

// export const SignOut = async () => {
//   await signOut()
// }

// // GET
// export async function getAllUsers({
//   limit = PAGE_SIZE,
//   page,
// }: {
//   limit?: number
//   page: number
// }) {
//   const data = await db.query.users.findMany({
//     orderBy: [desc(users.createdAt)],
//     limit,
//     offset: (page - 1) * limit,
//   })

//   const dataCount = await db
//     .select({ count: count() })
//     .from(users)

//   return {
//     data,
//     totalPages: Math.ceil(dataCount[0].count / limit),
//   }
// }

// export async function getUserById(userId: string) {
//   const user = await db.query.users.findFirst({
//     where: (users, { eq }) => eq(users.id, userId),
//   })

//   if (!user) {
//     throw new Error('User not found')
//   }

//   return user
// }

// // DELETE
// export async function deleteUser(id: string) {
//   try {
//     await db.delete(users).where(eq(users.id, id))

//     revalidatePath('/admin/users')

//     return {
//       success: true,
//       message: 'User deleted successfully',
//     }
//   } catch (error) {
//     return {
//       success: false,
//       message: formatError(error),
//     }
//   }
// }

// // UPDATE
// export async function updateUser(
//   user: z.infer<typeof updateUserSchema>
// ) {
//   try {
//     await db
//       .update(users)
//       .set({
//         name: user.name,
//         role: user.role,
//       })
//       .where(eq(users.id, user.id))

//     revalidatePath('/admin/users')

//     return {
//       success: true,
//       message: 'User updated successfully',
//     }
//   } catch (error) {
//     return {
//       success: false,
//       message: formatError(error),
//     }
//   }
// }

// export async function updateUserAddress(
//   data: ShippingAddress
// ) {
//   try {
//     const session = await auth()

//     if (!session?.user?.id) {
//       throw new Error('User not found')
//     }

//     const currentUser = await db.query.users.findFirst({
//       where: (users, { eq }) => eq(users.id, session.user.id),
//     })

//     if (!currentUser) {
//       throw new Error('User not found')
//     }

//     const address = shippingAddressSchema.parse(data)

//     await db
//       .update(users)
//       .set({ address })
//       .where(eq(users.id, currentUser.id))

//     revalidatePath('/place-order')

//     return {
//       success: true,
//       message: 'User updated successfully',
//     }
//   } catch (error) {
//     return {
//       success: false,
//       message: formatError(error),
//     }
//   }
// }

// export async function updateUserPaymentMethod(
//   data: z.infer<typeof paymentMethodSchema>
// ) {
//   try {
//     const session = await auth()

//     if (!session?.user?.id) {
//       throw new Error('User not found')
//     }

//     const currentUser = await db.query.users.findFirst({
//       where: (users, { eq }) => eq(users.id, session.user.id),
//     })

//     if (!currentUser) {
//       throw new Error('User not found')
//     }

//     const paymentMethod = paymentMethodSchema.parse(data)

//     await db
//       .update(users)
//       .set({
//         paymentMethod: paymentMethod.type,
//       })
//       .where(eq(users.id, currentUser.id))

//     revalidatePath('/place-order')

//     return {
//       success: true,
//       message: 'User updated successfully',
//     }
//   } catch (error) {
//     return {
//       success: false,
//       message: formatError(error),
//     }
//   }
// }

// export async function updateProfile(user: {
//   name: string
//   email: string
// }) {
//   try {
//     const session = await auth()

//     if (!session?.user?.id) {
//       throw new Error('User not found')
//     }

//     const currentUser = await db.query.users.findFirst({
//       where: (users, { eq }) => eq(users.id, session.user.id),
//     })

//     if (!currentUser) {
//       throw new Error('User not found')
//     }

//     await db
//       .update(users)
//       .set({
//         name: user.name,
//       })
//       .where(eq(users.id, currentUser.id))

//     return {
//       success: true,
//       message: 'User updated successfully',
//     }
//   } catch (error) {
//     return {
//       success: false,
//       message: formatError(error),
//     }
//   }
// }










// 'use server'

// import { isRedirectError } from 'next/dist/client/components/redirect-error'

// import { auth, signIn, signOut } from '@/auth'

// import {
//   paymentMethodSchema,
//   shippingAddressSchema,
//   signInFormSchema,
//   signUpFormSchema,
//   updateUserSchema,
// } from '../validator'

// import { formatError } from '../utils'

// import { hashSync } from 'bcrypt-ts-edge'

// import db from '@/db/drizzle'

// import { users } from '@/db/schema'

// import { ShippingAddress } from '@/types'

// import { count, desc, eq } from 'drizzle-orm'

// import { revalidatePath } from 'next/cache'

// import { z } from 'zod'

// import { PAGE_SIZE } from '../constants'

// // USER
// export async function signUp(
//   prevState: unknown,
//   formData: FormData
// ) {
//   try {
//     const user = signUpFormSchema.parse({
//       name: formData.get('name'),
//       email: formData.get('email'),
//       confirmPassword: formData.get('confirmPassword'),
//       password: formData.get('password'),
//     })

//     const values = {
//       id: crypto.randomUUID(),
//       ...user,
//       password: hashSync(user.password, 10),
//     }

//     await db.insert(users).values(values)

//     await signIn('credentials', {
//       email: user.email,
//       password: user.password,
//     })

//     return {
//       success: true,
//       message: 'User created successfully',
//     }
//   } catch (error) {
//     if (isRedirectError(error)) {
//       throw error
//     }

//     return {
//       success: false,
//       message: formatError(error).includes(
//         'duplicate key value violates unique constraint "user_email_idx"'
//       )
//         ? 'Email is already exist'
//         : formatError(error),
//     }
//   }
// }

// export async function signInWithCredentials(
//   prevState: unknown,
//   formData: FormData
// ) {
//   try {
//     const user = signInFormSchema.parse({
//       email: formData.get('email'),
//       password: formData.get('password'),
//     })

//     await signIn('credentials', user)

//     return {
//       success: true,
//       message: 'Sign in successfully',
//     }
//   } catch (error) {
//     if (isRedirectError(error)) {
//       throw error
//     }

//     return {
//       success: false,
//       message: 'Invalid email or password',
//     }
//   }
// }

// export const SignInWithEmail = async (
//   formData: Record<string, string>
// ) => {
//   await signIn('email', formData)
// }

// export const SignInWithGoogle = async () => {
//   await signIn('google')
// }

// export const SignOut = async () => {
//   await signOut()
// }

// // GET
// export async function getAllUsers({
//   limit = PAGE_SIZE,
//   page,
// }: {
//   limit?: number
//   page: number
// }) {
//   const data = await db.query.users.findMany({
//     orderBy: [desc(users.createdAt)],
//     limit,
//     offset: (page - 1) * limit,
//   })

//   const dataCount = await db
//     .select({ count: count() })
//     .from(users)

//   return {
//     data,
//     totalPages: Math.ceil(dataCount[0].count / limit),
//   }
// }

// export async function getUserById(userId: string) {
//   const user = await db.query.users.findFirst({
//     where: (users, { eq }) => eq(users.id, userId),
//   })

//   if (!user) {
//     throw new Error('User not found')
//   }

//   return user
// }

// // DELETE
// export async function deleteUser(id: string) {
//   try {
//     await db.delete(users).where(eq(users.id, id))

//     revalidatePath('/admin/users')

//     return {
//       success: true,
//       message: 'User deleted successfully',
//     }
//   } catch (error) {
//     return {
//       success: false,
//       message: formatError(error),
//     }
//   }
// }

// // UPDATE
// export async function updateUser(
//   user: z.infer<typeof updateUserSchema>
// ) {
//   try {
//     await db
//       .update(users)
//       .set({
//         name: user.name,
//         role: user.role,
//       })
//       .where(eq(users.id, user.id))

//     revalidatePath('/admin/users')

//     return {
//       success: true,
//       message: 'User updated successfully',
//     }
//   } catch (error) {
//     return {
//       success: false,
//       message: formatError(error),
//     }
//   }
// }

// export async function updateUserAddress(
//   data: ShippingAddress
// ) {
//   try {
//     const session = await auth()

//     if (!session?.user?.id) {
//       throw new Error('User not found')
//     }

//     const currentUser = await db.query.users.findFirst({
//       where: (users, { eq }) => eq(users.id, session.user.id),
//     })

//     if (!currentUser) {
//       throw new Error('User not found')
//     }

//     const address = shippingAddressSchema.parse(data)

//     await db
//       .update(users)
//       .set({ address })
//       .where(eq(users.id, currentUser.id))

//     revalidatePath('/place-order')

//     return {
//       success: true,
//       message: 'User updated successfully',
//     }
//   } catch (error) {
//     return {
//       success: false,
//       message: formatError(error),
//     }
//   }
// }

// export async function updateUserPaymentMethod(
//   data: z.infer<typeof paymentMethodSchema>
// ) {
//   try {
//     const session = await auth()

//     if (!session?.user?.id) {
//       throw new Error('User not found')
//     }

//     const currentUser = await db.query.users.findFirst({
//       where: (users, { eq }) => eq(users.id, session.user.id),
//     })

//     if (!currentUser) {
//       throw new Error('User not found')
//     }

//     const paymentMethod = paymentMethodSchema.parse(data)

//     await db
//       .update(users)
//       .set({
//         paymentMethod: paymentMethod.type,
//       })
//       .where(eq(users.id, currentUser.id))

//     revalidatePath('/place-order')

//     return {
//       success: true,
//       message: 'User updated successfully',
//     }
//   } catch (error) {
//     return {
//       success: false,
//       message: formatError(error),
//     }
//   }
// }

// export async function updateProfile(user: {
//   name: string
//   email: string
// }) {
//   try {
//     const session = await auth()

//     if (!session?.user?.id) {
//       throw new Error('User not found')
//     }

//     const currentUser = await db.query.users.findFirst({
//       where: (users, { eq }) => eq(users.id, session.user.id),
//     })

//     if (!currentUser) {
//       throw new Error('User not found')
//     }

//     await db
//       .update(users)
//       .set({
//         name: user.name,
//       })
//       .where(eq(users.id, currentUser.id))

//     return {
//       success: true,
//       message: 'User updated successfully',
//     }
//   } catch (error) {
//     return {
//       success: false,
//       message: formatError(error),
//     }
//   }
// }
















// 'use server'

// import { isRedirectError } from 'next/dist/client/components/redirect'

// import { auth, signIn, signOut } from '@/auth'
// import {
//   paymentMethodSchema,
//   shippingAddressSchema,
//   signInFormSchema,
//   signUpFormSchema,
//   updateUserSchema,
// } from '../validator'
// import { formatError } from '../utils'
// import { hashSync } from 'bcrypt-ts-edge'
// import db from '@/db/drizzle'
// import { users } from '@/db/schema'
// import { ShippingAddress } from '@/types'
// import { count, desc, eq } from 'drizzle-orm'
// import { revalidatePath } from 'next/cache'
// import { z } from 'zod'
// import { PAGE_SIZE } from '../constants'

// // USER
// export async function signUp(prevState: unknown, formData: FormData) {
//   try {
//     const user = signUpFormSchema.parse({
//       name: formData.get('name'),
//       email: formData.get('email'),
//       confirmPassword: formData.get('confirmPassword'),
//       password: formData.get('password'),
//     })
//     const values = {
//       id: crypto.randomUUID(),
//       ...user,
//       password: hashSync(user.password, 10),
//     }
//     await db.insert(users).values(values)
//     await signIn('credentials', {
//       email: user.email,
//       password: user.password,
//     })
//     return { success: true, message: 'User created successfully' }
//   } catch (error) {
//     if (isRedirectError(error)) {
//       throw error
//     }
//     return {
//       success: false,
//       message: formatError(error).includes(
//         'duplicate key value violates unique constraint "user_email_idx"'
//       )
//         ? 'Email is already exist'
//         : formatError(error),
//     }
//   }
// }
// export async function signInWithCredentials(
//   prevState: unknown,
//   formData: FormData
// ) {
//   try {
//     const user = signInFormSchema.parse({
//       email: formData.get('email'),
//       password: formData.get('password'),
//     })
//     await signIn('credentials', user)
//     return { success: true, message: 'Sign in successfully' }
//   } catch (error) {
//     if (isRedirectError(error)) {
//       throw error
//     }
//     return { success: false, message: 'Invalid email or password' }
//   }
// }

// export const SignInWithEmail = async (formData: any) => {
//   await signIn('email', formData)
// }

// export const SignInWithGoogle = async () => {
//   await signIn('google')
// }

// export const SignOut = async () => {
//   await signOut()
// }
// // GET
// export async function getAllUsers({
//   limit = PAGE_SIZE,
//   page,
// }: {
//   limit?: number
//   page: number
// }) {
//   const data = await db.query.users.findMany({
//     orderBy: [desc(users.createdAt)],
//     limit,
//     offset: (page - 1) * limit,
//   })
//   const dataCount = await db.select({ count: count() }).from(users)
//   return {
//     data,
//     totalPages: Math.ceil(dataCount[0].count / limit),
//   }
// }

// export async function getUserById(userId: string) {
//   const user = await db.query.users.findFirst({
//     where: (users, { eq }) => eq(users.id, userId),
//   })
//   if (!user) throw new Error('User not found')
//   return user
// }

// // DELETE

// export async function deleteUser(id: string) {
//   try {
//     await db.delete(users).where(eq(users.id, id))
//     revalidatePath('/admin/users')
//     return {
//       success: true,
//       message: 'User deleted successfully',
//     }
//   } catch (error) {
//     return { success: false, message: formatError(error) }
//   }
// }

// // UPDATE
// export async function updateUser(user: z.infer<typeof updateUserSchema>) {
//   try {
//     await db
//       .update(users)
//       .set({
//         name: user.name,
//         role: user.role,
//       })
//       .where(eq(users.id, user.id))
//     revalidatePath('/admin/users')
//     return {
//       success: true,
//       message: 'User updated successfully',
//     }
//   } catch (error) {
//     return { success: false, message: formatError(error) }
//   }
// }
// export async function updateUserAddress(data: ShippingAddress) {
//   try {
//     const session = await auth()
//     const currentUser = await db.query.users.findFirst({
//       where: (users, { eq }) => eq(users.id, session?.user.id!),
//     })
//     if (!currentUser) throw new Error('User not found')

//     const address = shippingAddressSchema.parse(data)
//     await db.update(users).set({ address }).where(eq(users.id, currentUser.id))
//     revalidatePath('/place-order')
//     return {
//       success: true,
//       message: 'User updated successfully',
//     }
//   } catch (error) {
//     return { success: false, message: formatError(error) }
//   }
// }

// export async function updateUserPaymentMethod(
//   data: z.infer<typeof paymentMethodSchema>
// ) {
//   try {
//     const session = await auth()
//     const currentUser = await db.query.users.findFirst({
//       where: (users, { eq }) => eq(users.id, session?.user.id!),
//     })
//     if (!currentUser) throw new Error('User not found')
//     const paymentMethod = paymentMethodSchema.parse(data)
//     await db
//       .update(users)
//       .set({ paymentMethod: paymentMethod.type })
//       .where(eq(users.id, currentUser.id))
//     revalidatePath('/place-order')
//     return {
//       success: true,
//       message: 'User updated successfully',
//     }
//   } catch (error) {
//     return { success: false, message: formatError(error) }
//   }
// }

// export async function updateProfile(user: { name: string; email: string }) {
//   try {
//     const session = await auth()
//     const currentUser = await db.query.users.findFirst({
//       where: (users, { eq }) => eq(users.id, session?.user.id!),
//     })
//     if (!currentUser) throw new Error('User not found')
//     await db
//       .update(users)
//       .set({
//         name: user.name,
//       })
//       .where(eq(users.id, currentUser.id))

//     return {
//       success: true,
//       message: 'User updated successfully',
//     }
//   } catch (error) {
//     return { success: false, message: formatError(error) }
//   }
// }




// 'use server'

// import { isRedirectError } from 'next/dist/client/components/redirect-error'

// import {
//   auth,
//   signIn,
//   signOut,
// } from '@/auth'

// import {
//   paymentMethodSchema,
//   shippingAddressSchema,
//   signInFormSchema,
//   signUpFormSchema,
// } from '../validator'

// import { formatError } from '../utils'

// import { hashSync } from 'bcrypt-ts-edge'

// import db from '@/db/drizzle'

// import { users } from '@/db/schema'

// import { ShippingAddress } from '@/types'

// import { eq } from 'drizzle-orm'

// import { revalidatePath } from 'next/cache'

// import z from 'zod'

// // USER
// export async function signUp(
//   prevState: unknown,
//   formData: FormData
// ) {
//   try {
//     const user = signUpFormSchema.parse({
//       name: formData.get('name'),
//       email: formData.get('email'),
//       confirmPassword:
//         formData.get('confirmPassword'),
//       password: formData.get('password'),
//     })

//     const values = {
//       id: crypto.randomUUID(),
//       ...user,
//       password: hashSync(user.password, 10),
//     }

//     await db.insert(users).values(values)

//     await signIn('credentials', {
//       email: user.email,
//       password: user.password,
//     })

//     return {
//       success: true,
//       message: 'User created successfully',
//     }
//   } catch (error) {
//     if (isRedirectError(error)) {
//       throw error
//     }

//     return {
//       success: false,
//       message: formatError(error).includes(
//         'duplicate key value violates unique constraint "user_email_idx"'
//       )
//         ? 'Email already exists'
//         : formatError(error),
//     }
//   }
// }

// export async function signInWithCredentials(
//   prevState: {
//     success: boolean
//     message: string
//   },
//   formData: FormData
// ) {
//   try {
//     const user = signInFormSchema.parse({
//       email: String(formData.get('email')),
//       password: String(
//         formData.get('password')
//       ),
//     })

//     const callbackUrl =
//       String(formData.get('callbackUrl')) ||
//       '/'

//     await signIn('credentials', {
//       email: user.email,
//       password: user.password,
//       redirectTo: callbackUrl,
//     })

//     return {
//       success: true,
//       message: 'Signed in successfully',
//     }
//   } catch (error) {
//     if (isRedirectError(error)) {
//       throw error
//     }

//     return {
//       success: false,
//       message: 'Invalid email or password',
//     }
//   }
// }

// export const SignOut = async () => {
//   await signOut({
//     redirectTo: '/',
//   })
// }

// export async function getUserById(
//   userId: string
// ) {
//   const user = await db.query.users.findFirst({
//     where: (users, { eq }) =>
//       eq(users.id, userId),
//   })

//   if (!user) {
//     throw new Error('User not found')
//   }

//   return user
// }

// export async function updateUserAddress(
//   data: ShippingAddress
// ) {
//   try {
//     const session = await auth()

//     if (!session?.user?.id) {
//       throw new Error('Unauthorized')
//     }

//     const currentUser =
//       await db.query.users.findFirst({
//         where: (users, { eq }) =>
//           eq(
//             users.id,
//             session.user.id as string
//           ),
//       })

//     if (!currentUser) {
//       throw new Error('User not found')
//     }

//     const address =
//       shippingAddressSchema.parse(data)

//     await db
//       .update(users)
//       .set({ address })
//       .where(
//         eq(
//           users.id,
//           currentUser.id
//         )
//       )

//     revalidatePath('/place-order')

//     return {
//       success: true,
//       message: 'User updated successfully',
//     }
//   } catch (error) {
//     return {
//       success: false,
//       message: formatError(error),
//     }
//   }
// }

// export async function updateUserPaymentMethod(
//   data: z.infer<
//     typeof paymentMethodSchema
//   >
// ) {
//   try {
//     const session = await auth()

//     if (!session?.user?.id) {
//       throw new Error('Unauthorized')
//     }

//     const currentUser =
//       await db.query.users.findFirst({
//         where: (users, { eq }) =>
//           eq(
//             users.id,
//             session.user.id as string
//           ),
//       })

//     if (!currentUser) {
//       throw new Error('User not found')
//     }

//     const paymentMethod =
//       paymentMethodSchema.parse(data)

//     await db
//       .update(users)
//       .set({
//         paymentMethod:
//           paymentMethod.type,
//       })
//       .where(
//         eq(
//           users.id,
//           currentUser.id
//         )
//       )

//     revalidatePath('/place-order')

//     return {
//       success: true,
//       message:
//         'Payment method updated successfully',
//     }
//   } catch (error) {
//     return {
//       success: false,
//       message: formatError(error),
//     }
//   }
// }

// export async function updateProfile(user: { name: string; email: string }) {
//   try {
//     const session = await auth()
//     const currentUser = await db.query.users.findFirst({
//       where: (users, { eq }) => eq(users.id, session?.user.id!),
//     })
//     if (!currentUser) throw new Error('User not found')
//     await db
//       .update(users)
//       .set({
//         name: user.name,
//       })
//       .where(and(eq(users.id, currentUser.id)))

//     return {
//       success: true,
//       message: 'User updated successfully',
//     }
//   } catch (error) {
//     return { success: false, message: formatError(error) }
//   }
// }



// 'use server'

// import { isRedirectError } from 'next/dist/client/components/redirect-error'

// import {
//   auth,
//   signIn,
//   signOut,
// } from '@/auth'

// import {
//   paymentMethodSchema,
//   shippingAddressSchema,
//   signInFormSchema,
//   signUpFormSchema,
// } from '../validator'

// import { formatError } from '../utils'

// import { hashSync } from 'bcrypt-ts-edge'

// import db from '@/db/drizzle'

// import { users } from '@/db/schema'

// import { ShippingAddress } from '@/types'

// import { eq } from 'drizzle-orm'

// import { revalidatePath } from 'next/cache'

// import z from 'zod'

// // USER
// export async function signUp(
//   prevState: unknown,
//   formData: FormData
// ) {
//   try {
//     const user = signUpFormSchema.parse({
//       name: formData.get('name'),
//       email: formData.get('email'),
//       confirmPassword:
//         formData.get('confirmPassword'),
//       password: formData.get('password'),
//     })

//     const values = {
//       id: crypto.randomUUID(),
//       ...user,
//       password: hashSync(user.password, 10),
//     }

//     await db.insert(users).values(values)

//     await signIn('credentials', {
//       email: user.email,
//       password: user.password,
//     })

//     return {
//       success: true,
//       message: 'User created successfully',
//     }
//   } catch (error) {
//     if (isRedirectError(error)) {
//       throw error
//     }

//     return {
//       success: false,
//       message: formatError(error).includes(
//         'duplicate key value violates unique constraint "user_email_idx"'
//       )
//         ? 'Email already exists'
//         : formatError(error),
//     }
//   }
// }

// export async function signInWithCredentials(
//   prevState: {
//     success: boolean
//     message: string
//   },
//   formData: FormData
// ) {
//   try {
//     const user = signInFormSchema.parse({
//       email: String(formData.get('email')),
//       password: String(
//         formData.get('password')
//       ),
//     })

//     const callbackUrl =
//       String(formData.get('callbackUrl')) ||
//       '/'

//     await signIn('credentials', {
//       email: user.email,
//       password: user.password,
//       redirectTo: callbackUrl,
//     })

//     return {
//       success: true,
//       message: 'Signed in successfully',
//     }
//   } catch (error) {
//     if (isRedirectError(error)) {
//       throw error
//     }

//     return {
//       success: false,
//       message: 'Invalid email or password',
//     }
//   }
// }

// export const SignOut = async () => {
//   await signOut({
//     redirectTo: '/',
//   })
// }

// export async function getUserById(
//   userId: string
// ) {
//   const user = await db.query.users.findFirst({
//     where: (users, { eq }) =>
//       eq(users.id, userId),
//   })

//   if (!user) {
//     throw new Error('User not found')
//   }

//   return user
// }

// export async function updateUserAddress(
//   data: ShippingAddress
// ) {
//   try {
//     const session = await auth()

//     if (!session?.user?.id) {
//       throw new Error('Unauthorized')
//     }

//     const currentUser =
//       await db.query.users.findFirst({
//         where: (users, { eq }) =>
//           eq(users.id, session.user.id),
//       })

//     if (!currentUser) {
//       throw new Error('User not found')
//     }

//     const address =
//       shippingAddressSchema.parse(data)

//     await db
//       .update(users)
//       .set({ address })
//       .where(eq(users.id, currentUser.id))

//     revalidatePath('/place-order')

//     return {
//       success: true,
//       message: 'User updated successfully',
//     }
//   } catch (error) {
//     return {
//       success: false,
//       message: formatError(error),
//     }
//   }
// }

// export async function updateUserPaymentMethod(
//   data: z.infer<
//     typeof paymentMethodSchema
//   >
// ) {
//   try {
//     const session = await auth()

//     if (!session?.user?.id) {
//       throw new Error('Unauthorized')
//     }

//     const currentUser =
//       await db.query.users.findFirst({
//         where: (users, { eq }) =>
//           eq(users.id, session.user.id),
//       })

//     if (!currentUser) {
//       throw new Error('User not found')
//     }

//     const paymentMethod =
//       paymentMethodSchema.parse(data)

//     await db
//       .update(users)
//       .set({
//         paymentMethod:
//           paymentMethod.type,
//       })
//       .where(
//         eq(users.id, currentUser.id)
//       )

//     revalidatePath('/place-order')

//     return {
//       success: true,
//       message:
//         'Payment method updated successfully',
//     }
//   } catch (error) {
//     return {
//       success: false,
//       message: formatError(error),
//     }
//   }
// }













// 'use server'

// import { isRedirectError } from 'next/dist/client/components/redirect-error'

// import {
//   auth,
//   signIn,
//   signOut,
// } from '@/auth'

// import {
//   paymentMethodSchema,
//   shippingAddressSchema,
//   signInFormSchema,
//   signUpFormSchema,
// } from '../validator'

// import { formatError } from '../utils'

// import { hashSync } from 'bcrypt-ts-edge'

// import db from '@/db/drizzle'

// import { users } from '@/db/schema'

// import { ShippingAddress } from '@/types'

// import { eq } from 'drizzle-orm'

// import { revalidatePath } from 'next/cache'
// import z from 'zod'

// // USER
// export async function signUp(
//   prevState: unknown,
//   formData: FormData
// ) {
//   try {
//     const user = signUpFormSchema.parse({
//       name: formData.get('name'),
//       email: formData.get('email'),
//       confirmPassword:
//         formData.get('confirmPassword'),
//       password: formData.get('password'),
//     })

//     const values = {
//       id: crypto.randomUUID(),
//       ...user,
//       password: hashSync(user.password, 10),
//     }

//     await db.insert(users).values(values)

//     await signIn('credentials', {
//       email: user.email,
//       password: user.password,
//     })

//     return {
//       success: true,
//       message: 'User created successfully',
//     }
//   } catch (error) {
//     if (isRedirectError(error)) {
//       throw error
//     }

//     return {
//       success: false,
//       message: formatError(error).includes(
//         'duplicate key value violates unique constraint "user_email_idx"'
//       )
//         ? 'Email already exists'
//         : formatError(error),
//     }
//   }
// }

// export async function signInWithCredentials(
//   prevState: {
//     success: boolean
//     message: string
//   },
//   formData: FormData
// ) {
//   try {
//     const user = signInFormSchema.parse({
//       email: String(formData.get('email')),
//       password: String(
//         formData.get('password')
//       ),
//     })

//     const callbackUrl =
//       String(formData.get('callbackUrl')) ||
//       '/'

//     await signIn('credentials', {
//       email: user.email,
//       password: user.password,
//       redirectTo: callbackUrl,
//     })

//     return {
//       success: true,
//       message: 'Signed in successfully',
//     }
//   } catch (error) {
//     if (isRedirectError(error)) {
//       throw error
//     }

//     return {
//       success: false,
//       message: 'Invalid email or password',
//     }
//   }
// }

// export const SignOut = async () => {
//   await signOut({
//     redirectTo: '/',
//   })
// }

// export async function getUserById(
//   userId: string
// ) {
//   const user = await db.query.users.findFirst({
//     where: (users, { eq }) =>
//       eq(users.id, userId),
//   })

//   if (!user) {
//     throw new Error('User not found')
//   }

//   return user
// }

// export async function updateUserAddress(
//   data: ShippingAddress
// ) {
//   try {
//     const session = await auth()

//     if (!session?.user?.id) {
//       throw new Error('Unauthorized')
//     }

//     const currentUser =
//       await db.query.users.findFirst({
//         where: (users, { eq }) =>
//           eq(users.id, session.user.id),
//       })

//     if (!currentUser) {
//       throw new Error('User not found')
//     }

//     const address =
//       shippingAddressSchema.parse(data)

//     await db
//       .update(users)
//       .set({ address })
//       .where(eq(users.id, currentUser.id))

//     revalidatePath('/place-order')

//     return {
//       success: true,
//       message: 'User updated successfully',
//     }
//   } catch (error) {
//     return {
//       success: false,
//       message: formatError(error),
//     }
//   }
// }

// export async function updateUserPaymentMethod(
//   data: z.infer<typeof paymentMethodSchema>
// ) {
//   try {
//     const session = await auth()
//     const currentUser = await db.query.users.findFirst({
//       where: (users, { eq }) => eq(users.id, session?.user.id!),
//     })
//     if (!currentUser) throw new Error('User not found')
//     const paymentMethod = paymentMethodSchema.parse(data)
//     await db
//       .update(users)
//       .set({ paymentMethod: paymentMethod.type })
//       .where(eq(users.id, currentUser.id))
//     // revalidatePath('/place-order')
//     return {
//       success: true,
//       message: 'User updated successfully',
//     }
//   } catch (error) {
//     return { success: false, message: formatError(error) }
//   }
// }






// 'use server'

// import { isRedirectError } from 'next/dist/client/components/redirect'

// import { signIn, signOut } from '@/auth'
// import { signInFormSchema } from '../validator'

// export async function signInWithCredentials(
//   prevState: unknown,
//   formData: FormData
// ) {
//   try {
//     const user = signInFormSchema.parse({
//       email: formData.get('email'),
//       password: formData.get('password'),
//     })
//     await signIn('credentials', user)
//     return { success: true, message: 'Sig in successfully' }
//   } catch (error) {
//     if (isRedirectError(error)) {
//       throw error
//     }
//     return { success: false, message: 'Invalid email or password' }
//   }
// }

// export const SignOut = async () => {
//   await signOut()
// }