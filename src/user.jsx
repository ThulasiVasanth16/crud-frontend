import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import axios from "axios";

export default function Users() {
  const BASE_URL = "https://crud-backend-yfyo.onrender.com";
  const [users, setUsers] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    age: "",
  });
  const [originalData, setOriginalData] = useState(null);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  // READ
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${BASE_URL}/users`);
      setUsers(res.data);
    } catch (err) {
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  // INPUT CHANGE
  const onInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // CREATE & UPDATE
  const onSubmit = async (e) => {
    e.preventDefault();

    if (!editId) {
      const exists = users.some(
        (user) => user.email.toLowerCase() === formData.email.toLowerCase()
      );

      if (exists) {
        toast.error("User already exists with this email !!!");
        return;
      }
    }
    if (editId && JSON.stringify(formData) === JSON.stringify(originalData)) {
      toast("No changes to update !!!");
      return;
    }

    const toastId = toast.loading("Processing...");

    try {
      if (editId) {
        await axios.put(`${BASE_URL}/users/${editId}`, formData);
        toast.success("User updated successfully", { id: toastId });
        setEditId(null);
        setOriginalData(null);
      } else {
        await axios.post(`${BASE_URL}/users`, formData);
        toast.success("User added successfully", { id: toastId });
      }

      setFormData({ name: "", email: "", age: "" });
      fetchUsers();
    } catch {
      toast.error("Something went wrong", { id: toastId });
    }
  };

  // DELETE
  const deleteUser = async (id) => {
    if (editId) {
      toast.error("Finish editing before deleting !!!");
      return;
    }

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this user?"
    );

    if (!confirmDelete) return;
    const toastId = toast.loading("Deleting...");

    try {
      await axios.delete(`${BASE_URL}/users/${id}`);
      toast.success("User deleted", { id: toastId });
      fetchUsers();
    } catch {
      toast.error("Delete failed", { id: toastId });
    }
  };

  // LOAD DATA FOR UPDATE
  const editUser = (user) => {
    setEditId(user.id);
    setFormData({
      name: user.name,
      email: user.email,
      age: user.age,
    });
    setOriginalData({
      name: user.name,
      email: user.email,
      age: user.age,
    });
  };

  //FILTER LOGIC
  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase()) ||
      user.age?.toString().includes(search)
  );

  //SORTING

  const sortedUsers = [...filteredUsers].sort((a, b) => {
    const sortMap = {
      "name-asc": a.name.localeCompare(b.name),
      "name-desc": b.name.localeCompare(a.name),
      "age-asc": a.age - b.age,
      "age-desc": b.age - a.age,
    };

    return sortMap[sortBy] || 0;
  });

  // PAGINATION
  const usersPerPage = 5;
  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = sortedUsers.slice(indexOfFirstUser, indexOfLastUser);

  return (
    <>
      <div className='min-h-screen  bg-gray-900/95 p-6 flex items-center justify-center'>
        <div className=' w-full max-w-5xl bg-gray-900/95 text-gray-100 border border-gray-700 rounded-2xl shadow-xl p-8'>
          <h1 className='  text-3xl font-semibold text-center mb-8 tracking-wide text-gray-100'>
            User Management
          </h1>
          <div className='flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6'>
            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setCurrentPage(1);
              }}
              className='bg-gray-800 border border-gray-700 text-gray-200 text-sm p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 cursor-pointer'
            >
              <option value=''>Sort By</option>
              <option value='name-asc'>Name (A–Z)</option>
              <option value='name-desc'>Name (Z–A)</option>
              <option value='age-asc'>Age (Low - High)</option>
              <option value='age-desc'>Age (High - Low)</option>
            </select>
            {/* Search */}
            <input
              type='text'
              placeholder='Search by name or email...'
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className='bg-gray-800 border border-gray-700 text-gray-200 text-sm p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 '
            />
          </div>
          <form
            onSubmit={onSubmit}
            className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6'
          >
            <input
              type='text'
              name='name'
              placeholder='Name'
              value={formData.name}
              onChange={onInputChange}
              className=' bg-gray-800 border border-gray-700 text-gray-200 placeholder-gray-400 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500'
              required
            />

            <input
              type='email'
              name='email'
              placeholder='Email'
              value={formData.email}
              onChange={onInputChange}
              className=' bg-gray-800 border border-gray-700 text-gray-200 placeholder-gray-400  p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500'
              required
            />

            <input
              type='number'
              name='age'
              placeholder='Age'
              value={formData.age}
              onChange={onInputChange}
              className=' bg-gray-800 border border-gray-700  text-gray-200 placeholder-gray-400 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500'
            />
            <button
              className={`${
                editId
                  ? "bg-slate-500 hover:bg-slate-600"
                  : "bg-slate-600 hover:bg-slate-700"
              } text-white px-5 py-2.5 rounded-lg transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer`}
            >
              {editId ? "Update User" : "Add User"}
            </button>
          </form>
          {loading && (
            <div className='flex justify-center my-6'>
              <div className='animate-spin h-8 w-8 border-4 border-slate-500 border-t-transparent rounded-full'></div>
            </div>
          )}

          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
            {currentUsers.map((user) => (
              <div
                key={user.id}
                className='bg-white/6 backdrop-blur-lg border border-white/30 rounded-xl p-5 shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-2xl'
              >
                {/* Name */}
                <h2 className='text-xl font-bold text-white mb-1'>
                  {user.name}
                </h2>

                {/* Email */}
                <p className='text-sm text-sky-200 mb-2'>{user.email}</p>

                {/* Age badge */}
                <span className='inline-block mb-4 px-3 py-1 text-sm rounded-full bg-sky-500/30 text-sky-100'>
                  Age: {user.age}
                </span>

                {/* Actions */}
                <div className='flex gap-3'>
                  <button
                    onClick={() => editUser(user)}
                    className=' flex-1 bg-[#005407] hover:bg-[#08440d] text-white py-2 rounded-lg transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer'
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => deleteUser(user.id)}
                    disabled={editId !== null}
                    className='flex-1 bg-[#800009] hover:bg-[#6a181e] text-white py-2 rounded-lg transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer'
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
          {filteredUsers.length > 0 && (
            <div className='flex justify-center gap-4 mt-6'>
              <button
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                className='px-4 py-2 bg-gray-500 rounded transition-all duration-200 hover:bg-gray-600 hover:scale-105 active:scale-95 disabled:opacity-50 cursor-pointer'
              >
                Prev
              </button>

              <span className='px-4 py-2 font-semibold'>{currentPage}</span>

              <button
                onClick={() =>
                  setCurrentPage((p) =>
                    indexOfLastUser < filteredUsers.length ? p + 1 : p
                  )
                }
                disabled={indexOfLastUser >= filteredUsers.length}
                className='px-4 py-2 bg-gray-500 rounded transition-all duration-200 hover:bg-gray-600 hover:scale-105 active:scale-95 disabled:opacity-50 cursor-pointer'
              >
                Next
              </button>
            </div>
          )}
          {!loading && filteredUsers.length === 0 && (
            <p className='text-center text-gray-500 mt-6 text-lg'>
              No users found
            </p>
          )}
        </div>
      </div>
    </>
  );
}
