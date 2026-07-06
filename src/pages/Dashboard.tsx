import { useAuth } from '@/context/AuthContext'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'

export default function Dashboard() {
  const { user } = useAuth()

  async function handleLogout() {
    await supabase.auth.signOut()
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Kunlik Rejalar</h1>
        <Button variant="outline" onClick={handleLogout}>
          Chiqish
        </Button>
      </div>
      <p className="mt-4 text-muted-foreground">
        Kirgan foydalanuvchi: {user?.email}
      </p>
    </div>
  )
}