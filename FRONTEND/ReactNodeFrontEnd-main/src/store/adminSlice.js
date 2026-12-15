import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "@/lib/api";

const initialState = {
  users: [],
  specialties: [],
  appointments: [],
  isLoading: false,
  error: null,
};

export const fetchUsers = createAsyncThunk("admin/fetchUsers", async (_, { rejectWithValue }) => {
  try {
    const res = await api.get("/admin/users");
    console.log("Fetched users:", res.data);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Failed to fetch users");
  }
});

export const blockUnblockUser = createAsyncThunk("admin/blockUnblock", async (id, { rejectWithValue }) => {
  try {
    const res = await api.patch(`/admin/users/${id}/block`);
    return { id, message: res.data.message };
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Failed to update user");
  }
});

export const approveDoctor = createAsyncThunk("admin/approveDoctor", async (id, { rejectWithValue }) => {
  try {
    await api.patch(`/admin/doctors/${id}/approve`);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Failed to approve doctor");
  }
});

export const fetchSpecialties = createAsyncThunk("admin/fetchSpecialties", async (_, { rejectWithValue }) => {
  try {
    const res = await api.get("/admin/specialties");
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Failed to fetch specialties");
  }
});

export const createSpecialty = createAsyncThunk("admin/createSpecialty", async (data, { rejectWithValue }) => {
  try {
    const res = await api.post("/admin/specialties", data);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Failed to create specialty");
  }
});

export const updateSpecialty = createAsyncThunk("admin/updateSpecialty", async ({ id, data }, { rejectWithValue }) => {
  try {
    const res = await api.put(`/admin/specialties/${id}`, data);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Failed to update specialty");
  }
});

export const deleteSpecialty = createAsyncThunk("admin/deleteSpecialty", async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/admin/specialties/${id}`);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Failed to delete specialty");
  }
});

export const fetchAppointments = createAsyncThunk("admin/fetchAppointments", async (_, { rejectWithValue }) => {
  try {
    const res = await api.get("/admin/appointments");
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Failed to fetch appointments");
  }
});

const adminSlice = createSlice({
  name: "admin",
  initialState,
  reducers: {
    clearAdminError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => { state.isLoading = true; })
      .addCase(fetchUsers.fulfilled, (state, action) => { state.isLoading = false; state.users = action.payload; })
      .addCase(fetchUsers.rejected, (state, action) => { state.isLoading = false; state.error = action.payload; })
      .addCase(blockUnblockUser.fulfilled, (state, action) => {
        const user = state.users.find((u) => u._id === action.payload.id);
        if (user) user.isBlocked = !user.isBlocked;
      })
      .addCase(approveDoctor.fulfilled, (state, action) => {
        const doc = state.users.find((u) => u._id === action.payload);
        if (doc) doc.isApproved = true;
      })
      .addCase(fetchSpecialties.pending, (state) => { state.isLoading = true; })
      .addCase(fetchSpecialties.fulfilled, (state, action) => { state.isLoading = false; state.specialties = action.payload; })
      .addCase(fetchSpecialties.rejected, (state, action) => { state.isLoading = false; state.error = action.payload; })
      .addCase(createSpecialty.fulfilled, (state, action) => { state.specialties.push(action.payload); })
      .addCase(updateSpecialty.fulfilled, (state, action) => {
        const idx = state.specialties.findIndex((s) => s._id === action.payload._id);
        if (idx !== -1) state.specialties[idx] = action.payload;
      })
      .addCase(deleteSpecialty.fulfilled, (state, action) => {
        state.specialties = state.specialties.filter((s) => s._id !== action.payload);
      })
      .addCase(fetchAppointments.pending, (state) => { state.isLoading = true; })
      .addCase(fetchAppointments.fulfilled, (state, action) => { state.isLoading = false; state.appointments = action.payload; })
      .addCase(fetchAppointments.rejected, (state, action) => { state.isLoading = false; state.error = action.payload; });
  },
});

export const { clearAdminError } = adminSlice.actions;
export default adminSlice.reducer;
