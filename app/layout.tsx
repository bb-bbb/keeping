import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Echo English AI',
  description: 'AI 영어 학습 프로그램',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  )
}