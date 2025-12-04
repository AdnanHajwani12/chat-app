// Very simple in-memory presence tracking

const userSockets = new Map(); // userId -> Set(socketId)

export function addConnection(userId, socketId) {
  if (!userSockets.has(userId)) userSockets.set(userId, new Set());
  userSockets.get(userId).add(socketId);
}

export function removeConnection(userId, socketId) {
  if (!userId || !userSockets.has(userId)) return;
  const set = userSockets.get(userId);
  set.delete(socketId);
  if (set.size === 0) userSockets.delete(userId);
}

export function isOnline(userId) {
  return userSockets.has(userId);
}

export function getOnlineUserIds() {
  return Array.from(userSockets.keys());
}
