import { NavLink } from 'react-router-dom';

import {
  LayoutDashboard,
  FileText,
  MessageSquare,
  Code,
  User,
  LogOut
} from 'lucide-react';

const Sidebar = () => {

  const menuItems = [

    {
      name: 'Dashboard',
      path: '/dashboard',
      icon: LayoutDashboard
    },

    {
      name: 'Resume Analyzer',
      path: '/resume-analyzer',
      icon: FileText
    },

    {
      name: 'AI Interview',
      path: '/interview',
      icon: MessageSquare
    },

    {
      name: 'Coding Challenges',
      path: '/coding-challenge',
      icon: Code
    },

    {
      name: 'Profile',
      path: '/profile',
      icon: User
    }

  ];

  return (

    <div className="w-64 min-h-screen bg-slate-900 text-white flex flex-col">

      {/* Logo */}
      <div className="px-6 py-6 border-b border-slate-800">

        <h1 className="text-2xl font-bold tracking-tight text-white">

          AI Prep

        </h1>

        <p className="text-sm text-slate-400 mt-1">

          Interview Platform

        </p>

      </div>

      {/* Menu */}
      <nav className="flex-1 px-4 py-6 space-y-2">

        {menuItems.map((item) => (

          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>

              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
              
              ${isActive
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`
            }
          >

            <item.icon className="w-5 h-5" />

            <span className="font-medium">

              {item.name}

            </span>

          </NavLink>

        ))}

      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-slate-800">

        <button
          className="
            w-full flex items-center gap-3
            px-4 py-3 rounded-xl
            text-slate-300
            hover:bg-red-500/10
            hover:text-red-400
            transition-all duration-200
          "
        >

          <LogOut className="w-5 h-5" />

          <span className="font-medium">

            Logout

          </span>

        </button>

      </div>

    </div>

  );

};

export default Sidebar;