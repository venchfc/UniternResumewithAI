import './ResumeHelper.css'

export const metadata = {
  title: 'AI Resume Builder',
  description: 'Create professional resumes with AI assistance',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
