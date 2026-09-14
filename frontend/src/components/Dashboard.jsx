import './dashboard.css'

function Dashboard() {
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

          <a href="#" className="nav-item active">
            <span className="nav-icon">▦</span>
            <span>Overview</span>
          </a>

          <a href="#" className="nav-item">
            <span className="nav-icon">⇄</span>
            <span>Transactions</span>
          </a>

          <a href="#" className="nav-item">
            <span className="nav-icon">◎</span>
            <span>Budget</span>
          </a>

          <a href="#" className="nav-item">
            <span className="nav-icon">◇</span>
            <span>Accounts</span>
          </a>

          <a href="#" className="nav-item">
            <span className="nav-icon">◇</span>
            <span>Help</span>
          </a>

        </nav>

      </aside>


      {/* Topbar */}

      <header className="topbar">

        <div className="page-title">
          Overview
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

          <div className="heading">
            <h1>Financial Overview</h1>
            <p>September 2026 · Financial snapshot</p>
          </div>


          {/* Stat Cards */}

          <section className="stats">

            <div className="card stat-card">
              <div className="stat-label">
                Total Income
              </div>

              <div className="stat-value">
                $13,100
              </div>

              <div className="stat-meta">
                Sep 2026
              </div>
            </div>


            <div className="card stat-card">
              <div className="stat-label">
                Total Expenses
              </div>

              <div className="stat-value">
                $7,900
              </div>

              <div className="stat-meta">
                Sep 2026
              </div>
            </div>


            <div className="card stat-card">
              <div className="stat-label">
                Net Savings
              </div>

              <div className="stat-value">
                $5,200
              </div>

              <div className="stat-meta">
                39.7% savings rate
              </div>
            </div>


            <div className="card stat-card">
              <div className="stat-label">
                Net Worth
              </div>

              <div className="stat-value">
                $308,770
              </div>

              <div className="stat-meta">
                +$4,210 this month
              </div>
            </div>

          </section>


          {/* Dashboard Content */}

          <section className="dashboard-grid">


            {/* Chart */}

            <div className="card panel">

              <div className="panel-header">
                <div>
                  <h2 className="panel-title">
                    Income vs Expenses
                  </h2>

                  <div className="panel-subtitle">
                    Monthly comparison
                  </div>
                </div>
              </div>


              <div className="chart">

                <div className="chart-grid">
                  <div className="chart-line"></div>
                  <div className="chart-line"></div>
                  <div className="chart-line"></div>
                  <div className="chart-line"></div>
                  <div className="chart-line"></div>
                </div>

                <div className="bars">

                  <div className="bar" style={{ height: '48%' }}></div>
                  <div className="bar" style={{ height: '56%' }}></div>
                  <div className="bar" style={{ height: '43%' }}></div>
                  <div className="bar" style={{ height: '67%' }}></div>
                  <div className="bar" style={{ height: '74%' }}></div>
                  <div className="bar" style={{ height: '61%' }}></div>
                  <div className="bar" style={{ height: '82%' }}></div>
                  <div className="bar" style={{ height: '72%' }}></div>
                  <div className="bar" style={{ height: '90%' }}></div>

                </div>

              </div>

              <div className="chart-labels">
                <span>Jan</span>
                <span>Feb</span>
                <span>Mar</span>
                <span>Apr</span>
                <span>May</span>
                <span>Jun</span>
                <span>Jul</span>
                <span>Aug</span>
                <span>Sep</span>
              </div>

            </div>


            {/* Breakdown */}

            <div className="card panel">

              <div className="panel-header">
                <div>
                  <h2 className="panel-title">
                    Spending Breakdown
                  </h2>

                  <div className="panel-subtitle">
                    September 2026
                  </div>
                </div>
              </div>


              <div className="breakdown">

                <div className="donut"></div>

                <div className="breakdown-list">

                  <div className="breakdown-item">
                    <div className="breakdown-name">
                      <span className="dot"></span>
                      Housing
                    </div>
                    <span className="breakdown-value">$2,400</span>
                  </div>

                  <div className="breakdown-item">
                    <div className="breakdown-name">
                      <span className="dot"></span>
                      Food
                    </div>
                    <span className="breakdown-value">$1,100</span>
                  </div>

                  <div className="breakdown-item">
                    <div className="breakdown-name">
                      <span className="dot"></span>
                      Transport
                    </div>
                    <span className="breakdown-value">$680</span>
                  </div>

                  <div className="breakdown-item">
                    <div className="breakdown-name">
                      <span className="dot"></span>
                      Healthcare
                    </div>
                    <span className="breakdown-value">$420</span>
                  </div>

                  <div className="breakdown-item">
                    <div className="breakdown-name">
                      <span className="dot"></span>
                      Entertainment
                    </div>
                    <span className="breakdown-value">$310</span>
                  </div>

                  <div className="breakdown-item">
                    <div className="breakdown-name">
                      <span className="dot"></span>
                      Other
                    </div>
                    <span className="breakdown-value">$990</span>
                  </div>

                </div>

              </div>

            </div>

          </section>

        </div>

      </main>

    </div>
  )
}

export default Dashboard
