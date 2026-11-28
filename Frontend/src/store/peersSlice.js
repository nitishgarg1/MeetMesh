import { createSlice } from "@reduxjs/toolkit";

const peersSlice = createSlice({
  name: "peers",
  initialState: { ids: [] },
  reducers: {
    addPeer: (state, { payload: peerId }) => {
      if (!state.ids.includes(peerId)) state.ids.push(peerId);
    },
    removePeer: (state, { payload: peerId }) => {
      state.ids = state.ids.filter((id) => id !== peerId);
    },
    resetPeers: (state) => {
      state.ids = [];
    },
  },
});

export const { addPeer, removePeer, resetPeers } = peersSlice.actions;
export default peersSlice.reducer;