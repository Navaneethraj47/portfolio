import nodemailer from 'nodemailer'
import { NextRequest, NextResponse } from 'next/server'

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, message } = body

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'Name, email, and message are required.' },
        { status: 400 }
      )
    }

    const toEmail = process.env.CONTACT_EMAIL || 'rajnavaneeth47@gmail.com'
    const fromEmail = process.env.SMTP_FROM || process.env.SMTP_USER

    if (!fromEmail) {
      return NextResponse.json(
        { error: 'SMTP sender email is not configured.' },
        { status: 500 }
      )
    }

    await transporter.sendMail({
      from: fromEmail,
      to: toEmail,
      subject: `New message from ${name} via portfolio site`,
      replyTo: email,
      text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
      html: `
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Message:</strong></p>
        <p>${message.replace(/\n/g, '<br />')}</p>
      `,
    })

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Contact email error:', error)
    return NextResponse.json(
      { error: 'Failed to send contact message. Check server logs.' },
      { status: 500 }
    )
  }
}
