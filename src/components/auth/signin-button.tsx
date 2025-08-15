'use client'

import { signIn, signOut, useSession } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { User, LogOut } from 'lucide-react'

export function SignInButton() {
  const { data: session, status } = useSession()

  if (status === 'loading') {
    return (
      <Button variant="outline" disabled>
        Loading...
      </Button>
    )
  }

  if (session) {
    return (
      <div className="flex items-center space-x-4">
        <span className="text-sm text-muted-foreground">
          {session.user?.name || session.user?.email}
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => signOut()}
          className="flex items-center space-x-2"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign out</span>
        </Button>
      </div>
    )
  }

  return (
    <Button onClick={() => signIn()} className="flex items-center space-x-2">
      <User className="h-4 w-4" />
      <span>Sign in</span>
    </Button>
  )
}
