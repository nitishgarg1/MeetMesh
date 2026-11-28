import { configureStore } from "@reduxjs/toolkit";
import peersReducer from "./peersSlice";

export const store = configureStore({
  reducer: { peers: peersReducer },
});