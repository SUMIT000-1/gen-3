import { useState } from "react"

function NotificationBell(){

  const [open,setOpen] = useState(false)

  const notifications =
    JSON.parse(localStorage.getItem("startupnest_notifications")) || []

  const unreadCount = notifications.length

  return(

    <div className="relative">

      <button
        onClick={()=>setOpen(!open)}
        className="text-xl relative"
      >
        🔔

        {unreadCount > 0 && (

          <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs px-1 rounded-full">

            {unreadCount}

          </span>

        )}

      </button>

      {open && (

        <div className="absolute right-0 mt-2 w-80 bg-white shadow-lg rounded-xl border p-4">

          <h3 className="font-semibold mb-4">
            Notifications
          </h3>

          {notifications.length === 0 && (

            <p className="text-gray-500 text-sm">
              No notifications yet
            </p>

          )}

          <div className="flex flex-col gap-3">

            {notifications.map((note,i)=>(

              <div
                key={i}
                className="flex items-center gap-3 bg-gray-100 p-3 rounded-lg"
              >

                <div className="text-lg">🔔</div>

                <div className="text-sm">
                  {note}
                </div>

              </div>

            ))}

          </div>

        </div>

      )}

    </div>

  )

}

export default NotificationBell