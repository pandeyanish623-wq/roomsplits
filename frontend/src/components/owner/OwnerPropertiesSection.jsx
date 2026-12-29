import { Link } from "react-router-dom";
import { BedDouble, Building2, CheckCircle2, Plus, X } from "lucide-react";
import Button, { getButtonClasses } from "../ui/Button";
import ReflectiveSheenCard from "../ui/ReflectiveSheen";
import { EmptyState, LoadingState } from "../common/StateFeedback";

export default function OwnerPropertiesSection({
  properties,
  canListProperty,
  activePropertyForRooms,
  onOpenRooms,
  onCloseRooms,
  rooms,
  roomsLoading,
  roomForm,
  onRoomFormChange,
  onAddRoom,
  editingRoomId,
  editRoomValues,
  onEditRoomValuesChange,
  onStartEditRoom,
  onCancelEditRoom,
  onSaveRoomEdit,
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-bold text-[#590907]">My Properties</h2>
      {properties.length === 0 ? (
        <EmptyState
          title="No properties listed yet"
          description={
            canListProperty
              ? "Click 'Add Property' above to submit your PG or Hostel."
              : "Complete your KYC first to unlock property listing."
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {properties.map((prop) => (
            <ReflectiveSheenCard
              key={prop._id}
              className="rounded-2xl p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="rs-property-card-title flex items-center gap-2 font-bold text-[#2B1D1B]">
                    <Building2 className="h-4 w-4 text-[#590907]" />
                    {prop.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#6B5B58]">
                    {prop.category} &bull; {prop.address?.locality},{" "}
                    {prop.address?.city}
                  </p>
                  <p className="mt-1 text-xs text-[#5C4D4B] tabular-nums">
                    Rent: ₹{prop.minRent || 0} - ₹{prop.maxRent || 0} &bull;{" "}
                    {prop.totalAvailableBeds || 0} beds open
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E8D2B5]/60 px-2.5 py-0.5 text-[11px] font-semibold text-[#590907]">
                  <CheckCircle2 className="h-3 w-3" />
                  {prop.listingStatus}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-[#E8D2B5]/60 pt-3">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => onOpenRooms(prop)}
                  className="min-h-[44px] sm:min-h-0 border-[#590907] text-[#590907] hover:bg-[#590907] hover:text-white"
                >
                  <BedDouble className="h-3.5 w-3.5" />
                  Manage Rooms &amp; Beds
                </Button>
                {prop.listingStatus === "Published" && (
                  <Link
                    to={`/properties/${prop._id}`}
                    className={getButtonClasses({
                      variant: "secondary",
                      size: "sm",
                      className: "min-h-[44px] sm:min-h-0 border-[#E8D2B5] text-[#6B5B58]",
                    })}
                  >
                    View Public Page
                  </Link>
                )}
              </div>
            </ReflectiveSheenCard>
          ))}
        </div>
      )}

      {/* Room & Bed Inventory Drawer */}
      {activePropertyForRooms && (
        <div className="rounded-2xl border border-[#590907]/30 bg-white p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="flex items-center gap-2 text-base font-bold text-[#590907]">
                <BedDouble className="h-5 w-5" />
                Rooms &amp; Beds — {activePropertyForRooms.name}
              </h3>
              <p className="text-xs text-[#6B5B58]">
                Add room configurations or update bed availability and monthly
                rent.
              </p>
            </div>
            <Button
              type="button"
              variant="icon"
              size="sm"
              onClick={onCloseRooms}
              aria-label="Close room manager"
              className="bg-transparent text-[#6B5B58] hover:bg-[#FAF7F2]"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {roomsLoading ? (
            <LoadingState message="Loading rooms..." />
          ) : rooms.length === 0 ? (
            <EmptyState title="No rooms configured yet" />
          ) : (
            <div className="space-y-3">
              {rooms.map((room) => (
                <div
                  key={room._id}
                  className="rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] p-4"
                >
                  {editingRoomId === room._id ? (
                    <div className="grid gap-3 sm:grid-cols-5 items-end">
                      <div>
                        <label htmlFor={`edit-total-beds-${room._id}`} className="block text-[11px] font-semibold">
                          Total Beds
                        </label>
                        <input
                          id={`edit-total-beds-${room._id}`}
                          type="number"
                          min={1}
                          value={editRoomValues.totalBeds}
                          onChange={(e) =>
                            onEditRoomValuesChange({
                              ...editRoomValues,
                              totalBeds: e.target.value,
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-[#E8D2B5] bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label htmlFor={`edit-avail-beds-${room._id}`} className="block text-[11px] font-semibold">
                          Available Beds
                        </label>
                        <input
                          id={`edit-avail-beds-${room._id}`}
                          type="number"
                          min={0}
                          value={editRoomValues.availableBeds}
                          onChange={(e) =>
                            onEditRoomValuesChange({
                              ...editRoomValues,
                              availableBeds: e.target.value,
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-[#E8D2B5] bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label htmlFor={`edit-rent-${room._id}`} className="block text-[11px] font-semibold">
                          Rent (₹/mo)
                        </label>
                        <input
                          id={`edit-rent-${room._id}`}
                          type="number"
                          min={500}
                          value={editRoomValues.monthlyRent}
                          onChange={(e) =>
                            onEditRoomValuesChange({
                              ...editRoomValues,
                              monthlyRent: e.target.value,
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-[#E8D2B5] bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label htmlFor={`edit-deposit-${room._id}`} className="block text-[11px] font-semibold">
                          Deposit (₹)
                        </label>
                        <input
                          id={`edit-deposit-${room._id}`}
                          type="number"
                          min={0}
                          value={editRoomValues.securityDeposit}
                          onChange={(e) =>
                            onEditRoomValuesChange({
                              ...editRoomValues,
                              securityDeposit: e.target.value,
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-[#E8D2B5] bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          onClick={() => onSaveRoomEdit(room._id)}
                          className="min-h-[44px] sm:min-h-0 bg-emerald-700 hover:bg-emerald-800"
                        >
                          Save
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={onCancelEditRoom}
                          className="min-h-[44px] sm:min-h-0 border-[#E8D2B5] text-[#6B5B58]"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                      <div>
                        <p className="font-bold text-[#2B1D1B]">
                          {room.roomType}
                          {room.label ? ` (${room.label})` : ""}
                        </p>
                        <p className="text-xs text-[#6B5B58] tabular-nums">
                          Beds: {room.availableBeds} / {room.totalBeds} open
                          &bull; Rent: ₹{room.monthlyRent}/mo &bull; Deposit: ₹
                          {room.securityDeposit || 0}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => onStartEditRoom(room)}
                        className="min-h-[44px] sm:min-h-0 self-start border-[#E8D2B5] text-[#590907] hover:bg-[#E8D2B5]/30"
                      >
                        Edit Availability / Rent
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Add New Room Form */}
          <form
            onSubmit={onAddRoom}
            className="rounded-xl border border-[#E8D2B5] bg-[#FAF7F2]/60 p-4 space-y-3"
          >
            <h4 className="text-xs font-bold uppercase tracking-wide text-[#590907]">
              Add Another Room Type
            </h4>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="new-room-type" className="block text-[11px] font-semibold">
                  Room Type
                </label>
                <input
                  id="new-room-type"
                  type="text"
                  required
                  value={roomForm.roomType}
                  onChange={(e) =>
                    onRoomFormChange({ ...roomForm, roomType: e.target.value })
                  }
                  placeholder="e.g. Single, Triple Sharing"
                  className="mt-1 w-full rounded-lg border border-[#E8D2B5] bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label htmlFor="new-room-label" className="block text-[11px] font-semibold">
                  Label (optional)
                </label>
                <input
                  id="new-room-label"
                  type="text"
                  value={roomForm.label}
                  onChange={(e) =>
                    onRoomFormChange({ ...roomForm, label: e.target.value })
                  }
                  placeholder="e.g. Wing A"
                  className="mt-1 w-full rounded-lg border border-[#E8D2B5] bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label htmlFor="new-room-rent" className="block text-[11px] font-semibold">
                  Monthly Rent (₹)
                </label>
                <input
                  id="new-room-rent"
                  type="number"
                  min={500}
                  required
                  value={roomForm.monthlyRent}
                  onChange={(e) =>
                    onRoomFormChange({
                      ...roomForm,
                      monthlyRent: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-[#E8D2B5] bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label htmlFor="new-room-deposit" className="block text-[11px] font-semibold">
                  Security Deposit (₹)
                </label>
                <input
                  id="new-room-deposit"
                  type="number"
                  min={0}
                  required
                  value={roomForm.securityDeposit}
                  onChange={(e) =>
                    onRoomFormChange({
                      ...roomForm,
                      securityDeposit: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-[#E8D2B5] bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label htmlFor="new-room-total-beds" className="block text-[11px] font-semibold">
                  Total Beds
                </label>
                <input
                  id="new-room-total-beds"
                  type="number"
                  min={1}
                  required
                  value={roomForm.totalBeds}
                  onChange={(e) =>
                    onRoomFormChange({ ...roomForm, totalBeds: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-[#E8D2B5] bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label htmlFor="new-room-avail-beds" className="block text-[11px] font-semibold">
                  Available Beds
                </label>
                <input
                  id="new-room-avail-beds"
                  type="number"
                  min={0}
                  required
                  value={roomForm.availableBeds}
                  onChange={(e) =>
                    onRoomFormChange({
                      ...roomForm,
                      availableBeds: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-[#E8D2B5] bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-[#2B1D1B]">
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={roomForm.isAc}
                  onChange={(e) =>
                    onRoomFormChange({ ...roomForm, isAc: e.target.checked })
                  }
                  className="accent-[#590907]"
                />
                AC Room
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={roomForm.hasAttachedBathroom}
                  onChange={(e) =>
                    onRoomFormChange({
                      ...roomForm,
                      hasAttachedBathroom: e.target.checked,
                    })
                  }
                  className="accent-[#590907]"
                />
                Attached Bathroom
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={roomForm.isFurnished}
                  onChange={(e) =>
                    onRoomFormChange({
                      ...roomForm,
                      isFurnished: e.target.checked,
                    })
                  }
                  className="accent-[#590907]"
                />
                Furnished
              </label>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="sm"
              className="min-h-[44px] sm:min-h-0"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Room
            </Button>
          </form>
        </div>
      )}
    </section>
  );
}
