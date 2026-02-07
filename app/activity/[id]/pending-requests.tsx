"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { approveRequest, rejectRequest } from "@/lib/actions"
import { Check, X } from "lucide-react"

interface PendingRequest {
  user_id: string
  email: string
  created_at: string
}

interface PendingRequestsProps {
  activityId: string
  requests: PendingRequest[]
}

export function PendingRequests({ activityId, requests: initialRequests }: PendingRequestsProps) {
  const [requests, setRequests] = useState(initialRequests)
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const router = useRouter()

  if (requests.length === 0) return null

  const handleApprove = async (userId: string) => {
    setLoadingId(userId)
    const result = await approveRequest(activityId, userId)
    if (result.success) {
      setRequests((prev) => prev.filter((r) => r.user_id !== userId))
      router.refresh()
    }
    setLoadingId(null)
  }

  const handleReject = async (userId: string) => {
    setLoadingId(userId)
    const result = await rejectRequest(activityId, userId)
    if (result.success) {
      setRequests((prev) => prev.filter((r) => r.user_id !== userId))
      router.refresh()
    }
    setLoadingId(null)
  }

  return (
    <div className="border border-border">
      <div className="p-4 border-b border-border">
        <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
          Solicitudes pendientes ({requests.length})
        </p>
      </div>
      <div className="flex flex-col">
        {requests.map((req) => (
          <div
            key={req.user_id}
            className="flex items-center justify-between gap-3 p-4 border-b border-border last:border-b-0"
          >
            <div className="flex-1 min-w-0">
              <p className="text-sm text-foreground truncate">{req.email}</p>
              <p className="text-[10px] text-muted-foreground">
                {new Date(req.created_at).toLocaleDateString("es-AR", {
                  day: "numeric",
                  month: "short",
                })}
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              <Button
                size="sm"
                onClick={() => handleApprove(req.user_id)}
                disabled={loadingId === req.user_id}
                className="h-8 w-8 p-0"
              >
                <Check className="w-3.5 h-3.5" />
                <span className="sr-only">Aprobar</span>
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleReject(req.user_id)}
                disabled={loadingId === req.user_id}
                className="h-8 w-8 p-0 bg-transparent"
              >
                <X className="w-3.5 h-3.5" />
                <span className="sr-only">Rechazar</span>
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
