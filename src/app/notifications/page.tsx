'use client'

import { useNotifications } from '@/hooks/use-notifications'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Bell, CheckCheck, Trash2, XCircle } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { cn } from '@/lib/utils'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function NotificationsPage() {
  const router = useRouter()
  const { notifications, markAsRead, markAllAsRead, clearAll } = useNotifications()

  const handleNotificationClick = (notificationId: string, link?: string) => {
    markAsRead(notificationId)
    if (link) {
      router.push(link)
    }
  }

  return (
    <div className="container mx-auto max-w-2xl py-8 md:py-12">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-2xl">
            <Bell className="h-6 w-6" />
            Notifications
          </CardTitle>
          <CardDescription>
            Here are your recent updates and alerts.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-6">
            <Button onClick={markAllAsRead} disabled={notifications.every(n => n.read)}>
              <CheckCheck className="mr-2 h-4 w-4" />
              Mark All as Read
            </Button>
            <Button variant="outline" onClick={clearAll} disabled={notifications.length === 0}>
              <Trash2 className="mr-2 h-4 w-4" />
              Clear All
            </Button>
          </div>

          <div className="space-y-4">
            {notifications.length > 0 ? (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={cn(
                    "flex items-start gap-4 rounded-lg border p-4 transition-colors",
                    notification.link && "cursor-pointer hover:bg-muted/50",
                    !notification.read && "bg-primary/5"
                  )}
                  onClick={() => handleNotificationClick(notification.id, notification.link)}
                >
                  {!notification.read && (
                    <div className="h-2.5 w-2.5 rounded-full bg-primary mt-1.5" />
                  )}
                  <div className={cn("flex-1 grid gap-1", notification.read && "pl-5")}>
                    <div className="flex justify-between items-center">
                        <p className="font-semibold">{notification.title}</p>
                        <p className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                        </p>
                    </div>
                    <p className="text-sm text-muted-foreground">{notification.description}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <XCircle className="mx-auto h-12 w-12 mb-4" />
                <h3 className="text-lg font-semibold">No Notifications</h3>
                <p>You're all caught up!</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
