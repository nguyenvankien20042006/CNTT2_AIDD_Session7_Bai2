export const MIN_MINUTES = 15;
export const DEFAULT_MAX_MINUTES = 120;
export const SPECIAL_ROOM_LIMITS = {
  'Phòng Mai': {maxMinutes: 240, label: '4 giờ'},
};

const toMinutes = (time) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

/**
 * Returns the duration limit config ({ maxMinutes, label }) for a room.
 */
export function getDurationLimit(roomName) {
  return SPECIAL_ROOM_LIMITS[roomName] || {maxMinutes: DEFAULT_MAX_MINUTES, label: '2 giờ'};
}

/**
 * Validates booking duration against the minimum and room-specific maximum limit.
 */
export function checkDuration(startTime, endTime, roomName) {
  const length = toMinutes(endTime) - toMinutes(startTime);
  if (length < MIN_MINUTES) return 'Mỗi lịch cần dài ít nhất 15 phút';
  const {maxMinutes, label} = getDurationLimit(roomName);
  if (length > maxMinutes) {
    return roomName === 'Phòng Mai'
      ? `Mỗi lịch tại Phòng Mai dài tối đa ${label}`
      : `Mỗi lịch dài tối đa ${label}`;
  }
  return null;
}
