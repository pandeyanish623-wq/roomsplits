import { BedDouble } from "lucide-react";
import Button from "../ui/Button";
import DatePickerField from "../ui/DatePickerField";

export default function PropertyRoomOptions({
  rooms,
  userRole,
  selectedRoomForBooking,
  onSelectRoom,
  onCancelBooking,
  moveInDate,
  onMoveInDateChange,
  stayDurationMonths,
  onStayDurationChange,
  bookingMessage,
  bookingError,
  onApplyToBook,
}) {
  return (
    <div className="rounded-2xl border border-[#E8D2B5] bg-white p-6 space-y-4">
      <h2 className="flex items-center gap-2 text-lg font-bold text-[#590907]">
        <BedDouble className="h-5 w-5" />
        Room Options &amp; Pricing
      </h2>

      {rooms.length === 0 ? (
        <p className="text-sm text-[#6B5B58]">
          Room inventory details will be updated by the owner.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {rooms.map((room) => (
            <div
              key={room._id}
              className="rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] p-4 space-y-2"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-[#2B1D1B]">{room.roomType}</h3>
                <span className="text-xs font-semibold text-[#1E6F43] tabular-nums">
                  {room.availableBeds} / {room.totalBeds} beds open
                </span>
              </div>
              <p className="text-lg font-extrabold text-[#590907] tabular-nums">
                ₹{Number(room.monthlyRent).toLocaleString("en-IN")}
                <span className="text-xs font-normal text-[#6B5B58]">
                  {" "}
                  / month
                </span>
              </p>
              <p className="text-xs text-[#6B5B58] tabular-nums">
                Security Deposit: ₹
                {Number(room.securityDeposit || 0).toLocaleString("en-IN")}
              </p>
              {userRole === "tenant" && room.availableBeds > 0 && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => onSelectRoom(room)}
                  className="mt-2 min-h-[44px] sm:min-h-0 w-full border-[#590907] text-[#590907] hover:bg-[#590907] hover:text-white"
                >
                  Apply to Book
                </Button>
              )}
            </div>
          ))}
        </div>
      )}

      {bookingMessage && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
          {bookingMessage}
        </div>
      )}
      {bookingError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
        >
          {bookingError}
        </div>
      )}

      {selectedRoomForBooking && (
        <form
          onSubmit={onApplyToBook}
          className="rounded-xl border border-[#590907]/30 bg-[#E8D2B5]/30 p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#590907]">
              Apply for {selectedRoomForBooking.roomType}
            </h3>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onCancelBooking}
              className="min-h-[44px] sm:min-h-0 text-xs text-[#6B5B58]"
            >
              Cancel
            </Button>
          </div>
          <p className="text-xs text-[#5C4D4B]">
            Initial booking payment on Owner invitation: 1st month rent (₹
            {selectedRoomForBooking.monthlyRent}) + security deposit (₹
            {selectedRoomForBooking.securityDeposit}).
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="booking-move-in-date" className="block text-xs font-semibold">
                Move-in Date
              </label>
              <DatePickerField
                id="booking-move-in-date"
                required
                value={moveInDate}
                onChange={onMoveInDateChange}
                className="bg-white"
              />
            </div>
            <div>
              <label htmlFor="booking-stay-duration" className="block text-xs font-semibold">
                Stay Duration (months)
              </label>
              <input
                id="booking-stay-duration"
                type="number"
                min={1}
                max={36}
                required
                value={stayDurationMonths}
                onChange={(e) => onStayDurationChange(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E8D2B5] bg-white px-3 py-1.5 text-xs"
              />
            </div>
          </div>
          <Button type="submit" variant="primary" size="sm" className="min-h-[44px] sm:min-h-0">
            Submit Booking Request
          </Button>
        </form>
      )}
    </div>
  );
}
