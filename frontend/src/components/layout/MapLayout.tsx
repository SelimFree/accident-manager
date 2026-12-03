import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { X } from 'lucide-react'
import AccidentMap from '@/features/map/components/AccidentMap'
import { Button } from '@/components/ui/button'

export default function MapLayout() {
  const location = useLocation()
  const navigate = useNavigate()

  const isPanelOpen = location.pathname !== '/'

  return (
    <div className="relative h-full w-full overflow-hidden">
      <AccidentMap />

      <aside
        aria-hidden={!isPanelOpen}
        className={`absolute top-0 right-0 bottom-0 z-1100 flex w-full flex-col border-l border-slate-200 bg-white shadow-2xl transition-transform duration-300 ease-in-out sm:w-115 lg:w-135 ${
          isPanelOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/')}
            title="Close panel"
            className="h-8 w-8"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <Outlet />
        </div>
      </aside>
    </div>
  )
}