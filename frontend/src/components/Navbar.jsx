import { Bell, Search } from 'lucide-react';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {

  const { user } = useContext(AuthContext);

  return (

    <div
      className="
        bg-white border-b border-slate-200
        px-6 py-4 flex items-center justify-between
      "
    >

      {/* Search */}
      <div className="relative w-full max-w-md">

        <Search
          className="
            absolute left-3 top-1/2
            -translate-y-1/2
            text-slate-400
            w-5 h-5
          "
        />

        <input
          type="text"
          placeholder="Search..."
          className="
            w-full pl-10 pr-4 py-2.5
            rounded-xl border border-slate-200
            focus:outline-none
            focus:ring-2 focus:ring-blue-500
            bg-slate-50
          "
        />

      </div>

      {/* Right Side */}
      <div className="flex items-center gap-4">

        {/* Notification */}
        <button
          className="
            relative p-2 rounded-xl
            hover:bg-slate-100
            transition-colors
          "
        >

          <Bell className="w-5 h-5 text-slate-600" />

          <span
            className="
              absolute top-1 right-1
              w-2 h-2 rounded-full
              bg-red-500
            "
          />

        </button>

        {/* User */}
        <div className="flex items-center gap-3">

          <div
            className="
              w-10 h-10 rounded-full
              bg-blue-600 text-white
              flex items-center justify-center
              font-bold text-sm
            "
          >

            {user?.name?.charAt(0) || 'U'}

          </div>

          <div className="hidden sm:block">

            <p className="text-sm font-semibold text-slate-900">

              {user?.name || 'User'}

            </p>

            <p className="text-xs text-slate-500">

              Full Stack Developer

            </p>

          </div>

        </div>

      </div>

    </div>

  );

};

export default Navbar;