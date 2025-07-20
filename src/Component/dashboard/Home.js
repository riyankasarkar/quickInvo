import React, { useEffect, useState } from 'react';
import { db, auth } from '../../firebase';
import { collection, getDocs } from 'firebase/firestore';
import './dashboard.css';
import Chart from 'chart.js/auto';

const Home = () => {
  const [totalAmount, setTotalAmount] = useState(0);
  const [totalInvoices, setTotalInvoices] = useState(0);
  const [thisMonthTotal, setThisMonthTotal] = useState(0);
  const [recentInvoices, setRecentInvoices] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);

  useEffect(() => {
    getDashboardData();
  }, []);

  useEffect(() => {
    if (monthlyData.length > 0) {
      renderChart();
    }
  }, [monthlyData]);

  const getDashboardData = async () => {
    const user = auth.currentUser;
    if (!user) return;

    const invoiceRef = collection(db, 'users', user.uid, 'invoices');
    const snapshot = await getDocs(invoiceRef);

    let total = 0;
    let monthlyTotal = 0;
    const monthMap = new Array(12).fill(0);

    const now = new Date();
    const thisMonth = now.getMonth();
    const recent = [];

    snapshot.forEach((doc) => {
      const data = doc.data();
      const date = data.date?.toDate?.() || new Date(); // fallback if date is missing or not a Timestamp
      total += data.total || 0;

      if (date.getMonth() === thisMonth) {
        monthlyTotal += data.total || 0;
      }

      monthMap[date.getMonth()] += data.total || 0;

      recent.push({
        ...data,
        id: doc.id,
        formattedDate: date.toLocaleDateString(),
      });
    });

    setTotalAmount(total);
    setTotalInvoices(snapshot.size);
    setThisMonthTotal(monthlyTotal);
    setMonthlyData(monthMap);
    setRecentInvoices(recent.sort((a, b) => b.date?.seconds - a.date?.seconds).slice(0, 5));
  };

  const renderChart = () => {
    const chartElement = document.getElementById('monthChart');
    if (!chartElement) return;

    new Chart(chartElement, {
      type: 'bar',
      data: {
        labels: [
          'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
          'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
        ],
        datasets: [{
          label: 'Month-wise Collection',
          data: monthlyData,
          backgroundColor: '#32466b',
        }],
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: false },
        },
        scales: {
          y: { beginAtZero: true },
        },
      },
    });
  };

  return (
    <div className="home-dashboard">
      <div className="stats-cards">
        <div className="card-box">
          <h3>Rs {totalAmount.toLocaleString()}</h3>
          <p>Overall Payment Done</p>
        </div>
        <div className="card-box">
          <h3>{totalInvoices}</h3>
          <p>Total Invoices</p>
        </div>
        <div className="card-box">
          <h3>Rs {thisMonthTotal.toLocaleString()}</h3>
          <p>This Month</p>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="chart-container">
          <canvas id="monthChart"></canvas>
        </div>

        <div className="recent-invoices">
          <h4>Recent Invoices</h4>
          <table className="recent-invoice-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {recentInvoices.map(inv => (
                <tr key={inv.id}>
                  <td>{inv.to}</td>
                  <td>{inv.formattedDate}</td>
                  <td>Rs {inv.total?.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Home;
