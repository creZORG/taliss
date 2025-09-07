
'use client' 

import { Button } from '@/components/ui/button'
import Header from '@/components/layout/Header'
import { AlertTriangle } from 'lucide-react'
 
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
     <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex flex-1 flex-col items-center justify-center bg-background px-4 text-center">
            <div className="flex flex-col items-center gap-4">
                <AlertTriangle className="h-24 w-24 text-destructive" />
                <h2 className="text-2xl font-semibold">Something went wrong!</h2>
                <p className="max-w-md text-muted-foreground">
                    We're sorry, but an unexpected error occurred. You can try to refresh the page or go back home.
                </p>
                <Button onClick={() => reset()} className="mt-4">
                    Try again
                </Button>
            </div>
        </main>
    </div>
  )
}
