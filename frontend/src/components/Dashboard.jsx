import { useState } from 'react';
import { useNavigate } from "react-router-dom";

import './style/dashboard.css'

import Overview from './Overview'
import Transactions from './Transactions'
import Budget from './Budget'
import Accounts from './Accounts'
import Help from './Help'


function Dashboard() {

  const [activeTab, setActiveTab] = useState("overview");

  const API_URL = `http://${window.location.hostname}:5000`;

  const tabs = [
    {
      id: 'overview',
      label: 'Overview',
      icon: '▦',
    },
    {
      id: 'transactions',
      label: 'Transactions',
      icon: '⇄',
    },
    {
      id: 'budget',
      label: 'Budget',
      icon: '◎',
    },
    {
      id: 'accounts',
      label: 'Accounts',
      icon: '◇',
    },
    {
      id: 'help',
      label: 'Help',
      icon: '◇',
    },
  ]

  const activeTabLabel = tabs.find((tab) => tab.id === activeTab)?.label || 'Overview';

  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      const res = await fetch(`${API_URL}/logout`, {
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
          <div className="brand-icon">/|\</div>
          <span className="brand-name">FinTracker</span>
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
              <span className="nav-icon">{tab.icon}</span>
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

        <div className="topbar-actions">

          <button className="icon-button">
            +
          </button>

          <div className="avatar">
            PF
          </div>

        </div>

      </header>


      {/* Main */}

      <main className="main">
        <div className="content">
          {activeTab === 'overview' && <Overview />}
          {activeTab === 'transactions' && <Transactions />}
          {activeTab === 'budget' && <Budget />}
          {activeTab === 'accounts' && <Accounts />}
          {activeTab === 'help' && <Help />}

        </div>

      </main>

    </div>
  )
}

export default Dashboard
