import { useState } from 'react';
import { useNavigate } from "react-router-dom";

import './style/dashboard.css'

import Overview from './Overview'
import Transactions from './Transactions'
import Budget from './Budget'
import Categories from './Categories'


function Dashboard() {

  const [activeTab, setActiveTab] = useState("overview");
  
  const tabs = [
    {
      id: 'overview',
      label: 'Overview'
    },
    {
      id: 'transactions',
      label: 'Transactions'
    },
    {
      id: 'budget',
      label: 'Budget'
    },
    {
      id: 'categories',
      label: 'Categories'
    },
  ]

  const activeTabLabel = tabs.find((tab) => tab.id === activeTab)?.label || 'Overview';

  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      const res = await fetch(`/logout`, {
        method: "POST",
        credentials: "include"
      });

      if (res.ok) {
        navigate("/");
      } else {
        console.error("Logout failed");
      }
    } catch (error) {
      console.error("Logout error:", error);
    }
  };
  return (
    <div className="app">

      {/* Sidebar */}

      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">$</div>
          <span className="brand-name">Finance Tracker</span>
        </div>

        <div className="nav-label">
          Workspace
        </div>

        <nav className="nav">

          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`nav-item ${activeTab === tab.id ? 'active' : ''
                }`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>

        <div className="logout-div">
          <button onClick={handleLogout} className="logout-button" >
            Log Out
          </button>
        </div>

      </aside>


      {/* Topbar */}

      <header className="topbar">

        <div className="page-title">
          {activeTabLabel}
        </div>

      </header>


      {/* Main */}

      <main className="main">
        <div className="content">
          {activeTab === 'overview' && <Overview />}
          {activeTab === 'transactions' && <Transactions />}
          {activeTab === 'budget' && <Budget />}
          {activeTab === 'categories' && <Categories />}

        </div>

      </main>

    </div>
  )
}

export default Dashboard
