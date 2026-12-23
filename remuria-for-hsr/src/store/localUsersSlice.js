import { createSlice } from '@reduxjs/toolkit';

const LOCAL_STORAGE_KEY = "localUsers:RE:MURIA:HSR:";
const LOCAL_STORE_USER_COUNT = 15

function loadFromLocalStorage(){
  try {
    const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
    const parsed = JSON.parse(stored);
    // Entries without a UID were saved by mistake during maintenance
    return Array.isArray(parsed) ? parsed.filter(user => user?.uid) : [];
  } catch {
    return [];
  }
};

function saveToLocalStorage(users){
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(users));
};

const localUsersSlice = createSlice({
  name: 'localUsers',
  initialState: loadFromLocalStorage(),
  reducers: {
    addOrReplaceUser: (state, action) => {
      const user = action.payload;
      if (!user?.uid) return state;
      const filtered = state.filter(u => u.uid !== user.uid);
      const updated = [...filtered, user].slice(-1 * LOCAL_STORE_USER_COUNT);
      saveToLocalStorage(updated);
      return updated;
    },

    // Newer data for a player who is already in the list, without moving them
    updateUser: (state, action) => {
      const updated = state.map(u => u.uid === action.payload.uid ? action.payload : u);
      saveToLocalStorage(updated);
      return updated;
    },

    removeUser: (state, action) => {
      const uid = action.payload;
      const filtered = state.filter(u => u.uid !== uid);
      const updated = [...filtered].slice(-1 * LOCAL_STORE_USER_COUNT); 
      saveToLocalStorage(updated);
      return updated;
    }
  }
});

export const { addOrReplaceUser, updateUser, removeUser } = localUsersSlice.actions;
export default localUsersSlice.reducer;
